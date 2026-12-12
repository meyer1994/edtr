import type { CommandProps, NodeViewRenderer } from '@tiptap/core'
import { Extension, Node, mergeAttributes } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import JAINode from './JAI.vue'
import JAIChatNode from './JAIChat.vue'
import JAIInputNode from './JAIInput.vue'
import JAudioNode from './JAudio.vue'
import JAudioUploadNode from './JAudioUpload.vue'
import JImageNode from './JImage.vue'
import JImageUploadNode from './JImageUpload.vue'
import JPdfNode from './JPdf.client.vue'
import JPdfUploadNode from './JPdfUpload.vue'
import JPlaceholderNode from './JPlaceholder.vue'
import JVideoNode from './JVideo.vue'
import JVideoUploadNode from './JVideoUpload.vue'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    jImageUpload: {
      insertJImageUpload: () => ReturnType
    }
    jImage: {
      insertJImage: (options: { imageId: string }) => ReturnType
    }
    jAudioUpload: {
      insertJAudioUpload: () => ReturnType
    }
    jAudio: {
      insertJAudio: (options: { audioId: string }) => ReturnType
    }
    jPdfUpload: {
      insertJPdfUpload: () => ReturnType
    }
    jPdf: {
      insertJPdf: (options: { pdfId: string }) => ReturnType
    }
    jVideoUpload: {
      insertJVideoUpload: () => ReturnType
    }
    jVideo: {
      insertJVideo: (options: { videoId: string }) => ReturnType
    }
    jPlaceholder: {
      insertJPlaceholder: () => ReturnType
    }
    jAiChat: {
      insertJAiChat: (options: { chatId: string }) => ReturnType
    }
    jAiInput: {
      insertJAiInput: () => ReturnType
    }
    jAi: {
      insertJAi: (options: { aiId: string }) => ReturnType
    }
  }
}

export const JImageUpload = Node.create({
  name: 'jImageUpload',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {}
  },
  parseHTML() {
    return [{ tag: 'div[data-type="j-image-upload"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'j-image-upload' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JImageUploadNode)
  },
  addCommands() {
    return {
      insertJImageUpload: () => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name })
      },
    }
  },
})

export const JImage = Node.create({
  name: 'jImage',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      imageId: { default: null as string | null },
      width: { default: null as number | null },
    }
  },
  parseHTML() {
    return [{ tag: 'img[data-type="j-image"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['img', mergeAttributes(HTMLAttributes, { 'data-type': 'j-image' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JImageNode)
  },
  addCommands() {
    return {
      insertJImage: ({ imageId }: { imageId: string }) => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name, attrs: { imageId } })
      },
    }
  },
})

type Attrs = {
  id: string
}

export const JAudioUpload = Node.create({
  name: 'jAudioUpload',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {}
  },
  parseHTML() {
    return [{ tag: 'div[data-type="j-audio-upload"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'j-audio-upload' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JAudioUploadNode)
  },
  addCommands() {
    return {
      insertJAudioUpload: () => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name })
      },
    }
  },
})

export const JAudio = Node.create({
  name: 'jAudio',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      audioId: { default: null as string | null },
    }
  },
  parseHTML() {
    return [{ tag: 'audio[data-type="j-audio"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['audio', mergeAttributes(HTMLAttributes, { 'data-type': 'j-audio' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JAudioNode)
  },
  addCommands() {
    return {
      insertJAudio: ({ audioId }: { audioId: string }) => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name, attrs: { audioId } })
      },
    }
  },
})

export const JPdfUpload = Node.create({
  name: 'jPdfUpload',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {}
  },
  parseHTML() {
    return [{ tag: 'div[data-type="j-pdf-upload"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'j-pdf-upload' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JPdfUploadNode)
  },
  addCommands() {
    return {
      insertJPdfUpload: () => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name })
      },
    }
  },
})

export const JPdf = Node.create({
  name: 'jPdf',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      pdfId: { default: null as string | null },
      width: { default: null as number | null },
      height: { default: null as number | null },
    }
  },
  parseHTML() {
    return [{ tag: 'div[data-type="j-pdf"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'j-pdf' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JPdfNode)
  },
  addCommands() {
    return {
      insertJPdf: ({ pdfId }: { pdfId: string }) => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name, attrs: { pdfId } })
      },
    }
  },
})

export const JVideoUpload = Node.create({
  name: 'jVideoUpload',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {}
  },
  parseHTML() {
    return [{ tag: 'div[data-type="j-video-upload"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'j-video-upload' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JVideoUploadNode)
  },
  addCommands() {
    return {
      insertJVideoUpload: () => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name })
      },
    }
  },
})

export const JVideo = Node.create({
  name: 'jVideo',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      videoId: { default: null as string | null },
      width: { default: null as number | null },
    }
  },
  parseHTML() {
    return [{ tag: 'video[data-type="j-video"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['video', mergeAttributes(HTMLAttributes, { 'data-type': 'j-video' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JVideoNode)
  },
  addCommands() {
    return {
      insertJVideo: ({ videoId }: { videoId: string }) => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name, attrs: { videoId } })
      },
    }
  },
})

export const JPlaceholder = Node.create({
  name: 'jPlaceholder',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {}
  },
  parseHTML() {
    return [{ tag: 'div[data-type="j-placeholder"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'j-placeholder' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JPlaceholderNode)
  },
  addCommands() {
    return {
      insertJPlaceholder: () => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name })
      },
    }
  },
})

export const JAiChat = Node.create({
  name: 'jAiChat',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      chatId: { default: null as string | null },
    }
  },
  parseHTML() {
    return [{ tag: 'div[data-type="j-ai-chat"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'j-ai-chat' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JAIChatNode)
  },
  addCommands() {
    return {
      insertJAiChat: ({ chatId }: { chatId: string | null }) => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name, attrs: { chatId } })
      },
    }
  },
})

export const JAiInput = Node.create({
  name: 'jAiInput',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {}
  },
  parseHTML() {
    return [{ tag: 'div[data-type="j-ai-input"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'j-ai-input' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JAIInputNode)
  },
  addCommands() {
    return {
      insertJAiInput: () => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name })
      },
    }
  },
})

export const JAi = Node.create({
  name: 'jAi',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      aiId: { default: null as string | null },
    }
  },
  parseHTML() {
    return [{ tag: 'div[data-type="j-ai"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'j-ai' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JAINode, { trackNodeViewPosition: true })
  },
  addCommands() {
    return {
      insertJAi: ({ aiId }: { aiId: string }) => ({ commands }: CommandProps) => {
        return commands.insertContent({ type: this.name, attrs: { aiId } })
      },
    }
  },
})

export const JGlobalAttrs = (attrs: Attrs) => Extension.create({
  name: 'jGlobalAttrs',
  addGlobalAttributes() {
    return [{ types: 'nodes', attributes: { id: { default: attrs.id } } }]
  },
})

type Upload = (file: File) => Promise<{ id: string }>

// uploads dropped/pasted image files and inserts a jImage node; ignores other
// files, and only claims the event when every file is image so other *Drop
// extensions still see mixed drops
export const JImageDrop = (upload: Upload) => Extension.create({
  name: 'jImageDrop',
  addProseMirrorPlugins() {
    const editor = this.editor

    const insert = (all: File[], pos?: number) => {
      const files = all.filter(f => f.type.startsWith('image/'))
      for (const file of files) {
        upload(file).then(({ id }) => {
          const content = { type: 'jImage', attrs: { imageId: id } }
          if (pos === undefined) editor.chain().focus().insertContent(content).run()
          else editor.chain().focus().insertContentAt(pos, content).run()
        }).catch(console.error)
      }
      return files.length > 0 && files.length === all.length
    }

    return [
      new Plugin({
        key: new PluginKey('jImageDrop'),
        props: {
          handleDrop: (view, event) => {
            const files = Array.from(event.dataTransfer?.files ?? [])
            if (!files.length) return false
            const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
            return insert(files, pos)
          },
          handlePaste: (_view, event) => {
            const files = Array.from(event.clipboardData?.files ?? [])
            if (!files.length) return false
            return insert(files)
          },
        },
      }),
    ]
  },
})

// uploads dropped/pasted audio files and inserts a jAudio node; ignores other
// files, and only claims the event when every file is audio so other *Drop
// extensions still see mixed drops
export const JAudioDrop = (upload: Upload) => Extension.create({
  name: 'jAudioDrop',
  addProseMirrorPlugins() {
    const editor = this.editor

    const insert = (all: File[], pos?: number) => {
      const files = all.filter(f => f.type.startsWith('audio/'))
      for (const file of files) {
        upload(file).then(({ id }) => {
          const content = { type: 'jAudio', attrs: { audioId: id } }
          if (pos === undefined) editor.chain().focus().insertContent(content).run()
          else editor.chain().focus().insertContentAt(pos, content).run()
        }).catch(console.error)
      }
      return files.length > 0 && files.length === all.length
    }

    return [
      new Plugin({
        key: new PluginKey('jAudioDrop'),
        props: {
          handleDrop: (view, event) => {
            const files = Array.from(event.dataTransfer?.files ?? [])
            if (!files.length) return false
            const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
            return insert(files, pos)
          },
          handlePaste: (_view, event) => {
            const files = Array.from(event.clipboardData?.files ?? [])
            if (!files.length) return false
            return insert(files)
          },
        },
      }),
    ]
  },
})

// uploads dropped/pasted video files and inserts a jVideo node; ignores other
// files, and only claims the event when every file is video so other *Drop
// extensions still see mixed drops
export const JVideoDrop = (upload: Upload) => Extension.create({
  name: 'jVideoDrop',
  addProseMirrorPlugins() {
    const editor = this.editor

    const insert = (all: File[], pos?: number) => {
      const files = all.filter(f => f.type.startsWith('video/'))
      for (const file of files) {
        upload(file).then(({ id }) => {
          const content = { type: 'jVideo', attrs: { videoId: id } }
          if (pos === undefined) editor.chain().focus().insertContent(content).run()
          else editor.chain().focus().insertContentAt(pos, content).run()
        }).catch(console.error)
      }
      return files.length > 0 && files.length === all.length
    }

    return [
      new Plugin({
        key: new PluginKey('jVideoDrop'),
        props: {
          handleDrop: (view, event) => {
            const files = Array.from(event.dataTransfer?.files ?? [])
            if (!files.length) return false
            const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
            return insert(files, pos)
          },
          handlePaste: (_view, event) => {
            const files = Array.from(event.clipboardData?.files ?? [])
            if (!files.length) return false
            return insert(files)
          },
        },
      }),
    ]
  },
})

// uploads dropped/pasted PDF files and inserts a jPdf node; ignores other
// files, and only claims the event when every file is PDF so other *Drop
// extensions still see mixed drops
export const JPdfDrop = (upload: Upload) => Extension.create({
  name: 'jPdfDrop',
  addProseMirrorPlugins() {
    const editor = this.editor

    const insert = (all: File[], pos?: number) => {
      const files = all.filter(f => f.type === 'application/pdf')
      for (const file of files) {
        upload(file).then(({ id }) => {
          const content = { type: 'jPdf', attrs: { pdfId: id } }
          if (pos === undefined) editor.chain().focus().insertContent(content).run()
          else editor.chain().focus().insertContentAt(pos, content).run()
        }).catch(console.error)
      }
      return files.length > 0 && files.length === all.length
    }

    return [
      new Plugin({
        key: new PluginKey('jPdfDrop'),
        props: {
          handleDrop: (view, event) => {
            const files = Array.from(event.dataTransfer?.files ?? [])
            if (!files.length) return false
            const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
            return insert(files, pos)
          },
          handlePaste: (_view, event) => {
            const files = Array.from(event.clipboardData?.files ?? [])
            if (!files.length) return false
            return insert(files)
          },
        },
      }),
    ]
  },
})
