<script setup lang="ts">
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/vue-3'
import JResizeHandles from './JResizeHandles.vue'

const { $trpc } = useNuxtApp()
const props = defineProps<NodeViewProps>()
const { el, size, style, resizing, onResizeStart } = useNodeResize(props)

const { data, status } = useAsyncData(`image-${props.node.attrs.imageId}`,
  async () => await $trpc.files.get.query({ id: props.node.attrs.imageId }))
</script>

<template>
  <NodeViewWrapper>
    <USkeleton v-if="status !== 'success'" />
    <div
      v-if="status === 'success' && data"
      ref="el"
      class="group relative inline-block max-w-full"
      :style="style"
    >
      <NuxtImg
        :key="data.key"
        :src="data.url"
        :alt="data.key"
        :title="`${data.key} (${data.size} bytes)`"
        class="w-full m-0"
      />
      <JResizeHandles
        :selected="selected"
        :resizing="resizing"
        :size="size"
        @start="onResizeStart"
      />
    </div>
  </NodeViewWrapper>
</template>
