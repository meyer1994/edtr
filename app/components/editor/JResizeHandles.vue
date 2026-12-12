<script setup lang="ts">
import type { ResizeAxis } from '~/composables/useNodeResize'

// Resize handles for J* node views. Place inside a `group relative` wrapper:
// handles fade in on hover/selection; a size badge shows while dragging.
const props = defineProps<{
  height?: boolean
  selected?: boolean
  resizing?: boolean
  size?: { width: number | null, height: number | null }
}>()

const emit = defineEmits<{ start: [e: PointerEvent, axis: ResizeAxis] }>()

const visible = computed(() => props.selected || props.resizing)
</script>

<template>
  <div
    contenteditable="false"
    class="pointer-events-none absolute inset-0 rounded-md ring-2 ring-primary/60 transition-opacity"
    :class="visible ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'"
  >
    <!-- right edge -->
    <div
      class="touch-none pointer-events-auto absolute top-1/2 -right-1.5 h-10 max-h-[50%] w-3 -translate-y-1/2 cursor-ew-resize rounded-full border-2 border-default bg-primary shadow-md hover:scale-110 transition-transform"
      @pointerdown.prevent.stop="e => emit('start', e, 'x')"
    />

    <template v-if="height">
      <!-- bottom edge -->
      <div
        class="touch-none pointer-events-auto absolute -bottom-1.5 left-1/2 h-3 w-10 max-w-[50%] -translate-x-1/2 cursor-ns-resize rounded-full border-2 border-default bg-primary shadow-md hover:scale-110 transition-transform"
        @pointerdown.prevent.stop="e => emit('start', e, 'y')"
      />
      <!-- corner -->
      <div
        class="touch-none pointer-events-auto absolute -right-1.5 -bottom-1.5 size-3.5 cursor-nwse-resize rounded-full border-2 border-default bg-primary shadow-md hover:scale-125 transition-transform"
        @pointerdown.prevent.stop="e => emit('start', e, 'xy')"
      />
    </template>

    <!-- size badge -->
    <UBadge
      v-if="resizing && size?.width"
      color="neutral"
      variant="solid"
      size="sm"
      class="absolute top-2 right-2 font-mono tabular-nums"
      :label="height && size.height ? `${size.width} × ${size.height}` : `${size.width}px`"
    />
  </div>
</template>
