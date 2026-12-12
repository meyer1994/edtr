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

  const onResizeStart = (e: PointerEvent) => {
    if (!el.value) return
    const startX = e.clientX
    const startY = e.clientY
    const startW = el.value.offsetWidth
    const startH = el.value.offsetHeight
    resizing.value = true

    const move = (ev: PointerEvent) => {
      size.value = {
        width: Math.max(80, Math.round(startW + ev.clientX - startX)),
        height: opts.height ? Math.max(80, Math.round(startH + ev.clientY - startY)) : null,
      }
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      resizing.value = false
      props.updateAttributes(opts.height ? size.value : { width: size.value.width })
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  return { el, style, resizing, onResizeStart }
}
