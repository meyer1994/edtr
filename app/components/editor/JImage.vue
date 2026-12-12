<script setup lang="ts">
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/vue-3'

const { $trpc } = useNuxtApp()
const props = defineProps<NodeViewProps>()
const { el, style, onResizeStart } = useNodeResize(props)

const { data, status } = useAsyncData(`image-${props.node.attrs.imageId}`,
  async () => await $trpc.files.get.query({ id: props.node.attrs.imageId }))
</script>

<template>
  <NodeViewWrapper>
    <USkeleton v-if="status !== 'success'" />
    <div
      v-if="status === 'success' && data"
      ref="el"
      class="relative inline-block max-w-full"
      :style="style"
    >
      <NuxtImg
        :key="data.key"
        :src="data.url"
        :alt="data.key"
        :title="`${data.key} (${data.size} bytes)`"
        class="w-full m-0"
      />
      <div
        v-if="selected"
        class="absolute right-0 bottom-0 size-3 bg-primary cursor-se-resize"
        contenteditable="false"
        @pointerdown.prevent="onResizeStart"
      />
    </div>
  </NodeViewWrapper>
</template>
