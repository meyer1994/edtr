<script setup lang="ts">
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/vue-3'

const { $trpc } = useNuxtApp()
const props = defineProps<NodeViewProps>()

const { data, status } = useAsyncData(`video-${props.node.attrs.videoId}`,
  async () => await $trpc.files.get.query({ id: props.node.attrs.videoId }))
</script>

<template>
  <NodeViewWrapper>
    <video
      v-if="status === 'success' && data"
      :src="data.url"
      :title="`${data.key} (${data.size} bytes)`"
      controls
      class="w-full"
    />
    <USkeleton
      v-else
      class="h-12 w-full"
    />
  </NodeViewWrapper>
</template>
