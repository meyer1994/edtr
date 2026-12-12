<script setup lang="ts">
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/vue-3'
import type { UIMessage } from 'ai'
import { uuidv7 } from 'uuidv7'

const { $trpc } = useNuxtApp()
const props = defineProps<NodeViewProps>()
const chatId = props.node.attrs.chatId ?? uuidv7()
props.updateAttributes({ chatId })

const { data, refresh } = useAsyncData(
  async () => await $trpc.chat.list.query({ chatId }))

const messages = computed<UIMessage[]>(() => {
  return data.value?.map(message => ({
    id: message.id,
    role: message.role,
    parts: [{ type: 'text', text: message.text }],
  })) ?? []
})

const input = ref('')
const { execute: send, status } = useAsyncData(async () => {
  await $trpc.chat.ask.mutate({ chatId, text: input.value })
  await refresh()
  input.value = ''
}, { immediate: false, server: false })
</script>

<template>
  <NodeViewWrapper>
    <div class="p-2 bg-muted/50 rounded-md hover:bg-muted/70 transition-colors">
      <UEmpty
        v-if="!messages.length"
        icon="i-lucide-bot"
        title="Ask me anything"
        description="Messages in this chat are saved with the document."
        size="sm"
        variant="naked"
      />
      <UChatMessages
        v-else
        :compact="true"
        :loading="status === 'pending'"
        :auto-scroll="true"
        :status="
          status === 'success' ? 'ready'
          : status === 'idle' ? 'ready'
            : status === 'error' ? 'error'
              : 'submitted'"
        :messages="messages"
        class="h-min-32 h-max-96 overflow-y-auto p-2"
      />

      <UChatPrompt
        v-model="input"
        placeholder="Type a message…"
        :loading="status === 'pending'"
        :disabled="status === 'pending'"
        @submit="async () => await send()"
      >
        <UChatPromptSubmit />
      </UChatPrompt>
    </div>
  </NodeViewWrapper>
</template>
