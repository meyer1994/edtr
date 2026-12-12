<script setup lang="ts">
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/vue-3'
import JResizeHandles from './JResizeHandles.vue'

const { $trpc } = useNuxtApp()
const props = defineProps<NodeViewProps>()
const { el, size, style, resizing, onResizeStart } = useNodeResize(props)

const { data, status } = useAsyncData(`video-${props.node.attrs.videoId}`,
  async () => await $trpc.files.get.query({ id: props.node.attrs.videoId }))
</script>

<template>
  <NodeViewWrapper>
    <div
      v-if="status === 'success' && data"
      ref="el"
      class="group relative max-w-full"
      :style="style"
    >
      <video
        :src="data.url"
        :title="`${data.key} (${data.size} bytes)`"
        controls
        class="w-full"
        :class="{ 'pointer-events-none': resizing }"
      />
      <JResizeHandles
        :selected="selected"
        :resizing="resizing"
        :size="size"
        @start="onResizeStart"
      />
    </div>
    <USkeleton
      v-else
      class="h-12 w-full"
    />
  </NodeViewWrapper>
</template>
