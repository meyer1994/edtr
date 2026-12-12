<script setup lang="ts">
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/vue-3'
import JResizeHandles from './JResizeHandles.vue'

const { $trpc } = useNuxtApp()
const props = defineProps<NodeViewProps>()
const { el, size, style, resizing, onResizeStart } = useNodeResize(props, { height: true })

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
      class="group relative h-96 w-full max-w-full"
      :style="style"
    >
      <embed
        :src="data.url"
        type="application/pdf"
        class="h-full w-full"
        :class="{ 'pointer-events-none': resizing }"
      >
      <JResizeHandles
        height
        :selected="selected"
        :resizing="resizing"
        :size="size"
        @start="onResizeStart"
      />
    </div>
  </NodeViewWrapper>
</template>
