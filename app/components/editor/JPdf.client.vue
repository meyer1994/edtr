<script setup lang="ts">
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/vue-3'

const { $trpc } = useNuxtApp()
const props = defineProps<NodeViewProps>()
const { el, style, resizing, onResizeStart } = useNodeResize(props, { height: true })

const { data, status } = useAsyncData(`pdf-${props.node.attrs.pdfId}`,
  async () => await $trpc.files.get.query({ id: props.node.attrs.pdfId }),
  { server: false },
)
</script>

<template>
  <NodeViewWrapper>
    <USkeleton
      v-if="status !== 'success' || !data"
      class="h-96 w-full"
    />
    <div
      v-else
      ref="el"
      class="relative h-96 w-full max-w-full"
      :style="style"
    >
      <embed
        :src="data.url"
        type="application/pdf"
        class="h-full w-full"
        :class="{ 'pointer-events-none': resizing }"
      >
      <div
        v-if="selected"
        class="absolute right-0 bottom-0 size-3 bg-primary cursor-se-resize"
        contenteditable="false"
        @pointerdown.prevent="onResizeStart"
      />
    </div>
  </NodeViewWrapper>
</template>
