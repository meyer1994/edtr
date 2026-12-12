<script setup lang="ts">
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/vue-3'

const { $trpc } = useNuxtApp()
const props = defineProps<NodeViewProps>()
const { el, style, resizing, onResizeStart } = useNodeResize(props)

const { data, status } = useAsyncData(`video-${props.node.attrs.videoId}`,
  async () => await $trpc.files.get.query({ id: props.node.attrs.videoId }))
</script>

<template>
  <NodeViewWrapper>
    <div
      v-if="status === 'success' && data"
      ref="el"
      class="relative max-w-full"
      :style="style"
    >
      <video
        :src="data.url"
        :title="`${data.key} (${data.size} bytes)`"
        controls
        class="w-full"
        :class="{ 'pointer-events-none': resizing }"
      />
      <div
        v-if="selected"
        class="absolute right-0 bottom-0 size-3 bg-primary cursor-se-resize"
        contenteditable="false"
        @pointerdown.prevent="onResizeStart"
      />
    </div>
    <USkeleton
      v-else
      class="h-12 w-full"
    />
  </NodeViewWrapper>
</template>
