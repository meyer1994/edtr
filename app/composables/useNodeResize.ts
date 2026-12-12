import type { NodeViewProps } from '@tiptap/vue-3'

type Size = { width: number | null, height: number | null }

// Drag-to-resize for TipTap node views. Tracks size locally while dragging
// and commits it to the node's `width`/`height` attrs on release (one undo step).
export const useNodeResize = (props: NodeViewProps, opts: { height?: boolean } = {}) => {
  const el = ref<HTMLElement | null>(null)
  const resizing = ref(false)
  const size = ref<Size>({ width: props.node.attrs.width, height: props.node.attrs.height ?? null })

  watch(() => props.node.attrs, (a) => {
    if (!resizing.value) size.value = { width: a.width, height: a.height ?? null }
  })

  const style = computed(() => ({
    width: size.value.width ? `${size.value.width}px` : undefined,
    height: opts.height && size.value.height ? `${size.value.height}px` : undefined,
  }))

  let start = { x: 0, y: 0, w: 0, h: 0 }

  const onResizeStart = (e: PointerEvent) => {
    if (!el.value) return
    start = { x: e.clientX, y: e.clientY, w: el.value.offsetWidth, h: el.value.offsetHeight }
    resizing.value = true
  }

  // registered once in setup; removed automatically when the node view unmounts
  useEventListener(window, 'pointermove', (e: PointerEvent) => {
    if (!resizing.value) return
    size.value = {
      width: Math.max(80, Math.round(start.w + e.clientX - start.x)),
      height: opts.height ? Math.max(80, Math.round(start.h + e.clientY - start.y)) : null,
    }
  })

  useEventListener(window, 'pointerup', () => {
    if (!resizing.value) return
    resizing.value = false
    props.updateAttributes(opts.height ? size.value : { width: size.value.width })
  })

  return { el, style, resizing, onResizeStart }
}
