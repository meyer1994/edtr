import type { Peer } from 'crossws'
import * as decoding from 'lib0/decoding'
import * as encoding from 'lib0/encoding'
import * as awarenessProtocol from 'y-protocols/awareness'
import * as syncProtocol from 'y-protocols/sync'
import * as Y from 'yjs'

enum MessageType {
  Sync = 0,
  Awareness = 1,
  QueryAwareness = 3,
}

interface Room {
  name: string
  doc: Y.Doc
  awareness: awarenessProtocol.Awareness
  // awareness client ids owned by each peer, removed when the peer disconnects
  peers: Map<Peer, Set<number>>
}

interface AwarenessChanges {
  added: number[]
  updated: number[]
  removed: number[]
}

const rooms = new Map<string, Room>()

const broadcast = (room: Room, buf: Uint8Array) => {
  for (const peer of room.peers.keys()) peer.send(buf)
}

const awarenessMessage = (awareness: awarenessProtocol.Awareness, clients: number[]) => {
  const encoder = encoding.createEncoder()
  encoding.writeVarUint(encoder, MessageType.Awareness)
  encoding.writeVarUint8Array(encoder, awarenessProtocol.encodeAwarenessUpdate(awareness, clients))
  return encoding.toUint8Array(encoder)
}

const getRoom = (name: string): Room => {
  const existing = rooms.get(name)
  if (existing) return existing

  const doc = new Y.Doc()
  const awareness = new awarenessProtocol.Awareness(doc)
  awareness.setLocalState(null)
  const room: Room = { name, doc, awareness, peers: new Map() }

  // echoed back to the sender too: clients use it to confirm their updates reached the server
  doc.on('update', (update: Uint8Array) => {
    const encoder = encoding.createEncoder()
    encoding.writeVarUint(encoder, MessageType.Sync)
    syncProtocol.writeUpdate(encoder, update)
    broadcast(room, encoding.toUint8Array(encoder))
  })

  awareness.on('update', ({ added, updated, removed }: AwarenessChanges, origin: unknown) => {
    const owned = room.peers.get(origin as Peer)
    if (owned) {
      for (const id of [...added, ...updated]) owned.add(id)
      for (const id of removed) owned.delete(id)
    }
    broadcast(room, awarenessMessage(awareness, [...added, ...updated, ...removed]))
  })

  rooms.set(name, room)
  return room
}

const roomOf = (peer: Peer) => rooms.get(peer.context.room as string)

export default defineWebSocketHandler({
  open(peer) {
    const name = decodeURIComponent(new URL(peer.request.url).pathname.split('/').pop() ?? '')
    peer.context.room = name
    const room = getRoom(name)
    room.peers.set(peer, new Set())

    const encoder = encoding.createEncoder()
    encoding.writeVarUint(encoder, MessageType.Sync)
    syncProtocol.writeSyncStep1(encoder, room.doc)
    peer.send(encoding.toUint8Array(encoder))

    const clients = [...room.awareness.getStates().keys()]
    if (clients.length > 0) peer.send(awarenessMessage(room.awareness, clients))
  },

  message(peer, message) {
    const room = roomOf(peer)
    if (!room) return

    const decoder = decoding.createDecoder(message.uint8Array())
    switch (decoding.readVarUint(decoder)) {
      case MessageType.Sync: {
        const encoder = encoding.createEncoder()
        encoding.writeVarUint(encoder, MessageType.Sync)
        // replies to step 1 with step 2; applies step 2 / updates to the doc with the peer as origin
        syncProtocol.readSyncMessage(decoder, encoder, room.doc, peer)
        if (encoding.length(encoder) > 1) peer.send(encoding.toUint8Array(encoder))
        break
      }
      case MessageType.Awareness:
        awarenessProtocol.applyAwarenessUpdate(room.awareness, decoding.readVarUint8Array(decoder), peer)
        break
      case MessageType.QueryAwareness:
        peer.send(awarenessMessage(room.awareness, [...room.awareness.getStates().keys()]))
        break
    }
  },

  close(peer) {
    const room = roomOf(peer)
    if (!room) return

    const owned = room.peers.get(peer)
    room.peers.delete(peer)
    if (owned?.size) awarenessProtocol.removeAwarenessStates(room.awareness, [...owned], null)

    if (room.peers.size === 0) {
      room.awareness.destroy()
      room.doc.destroy()
      rooms.delete(room.name)
    }
  },

  error(peer, error) {
    console.error('[ws] error', peer.id, error)
  },
})
