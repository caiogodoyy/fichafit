import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'

// Reordenação por arraste com pointer events (o drag-and-drop nativo não funciona com toque no iOS).

const EDGE_TOP = 150 // abaixo do cabeçalho e das abas
const EDGE_BOTTOM = 80
const SCROLL_STEP = 8

interface Drag { from: number; to: number; dy: number; height: number }

export function useDragReorder(onMove: (from: number, to: number) => void) {
  const [drag, setDrag] = useState<Drag | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const stop = useRef<(commit: boolean) => void>(null)
  const pointerY = useRef(0)

  useEffect(() => () => stop.current?.(false), [])

  const start = (from: number, e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || stop.current || !listRef.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    // Posições no documento, medidas antes de qualquer deslocamento
    const rows = Array.from(listRef.current.children, (el) => {
      const r = el.getBoundingClientRect()
      return { top: r.top + window.scrollY, height: r.height }
    })
    const me = rows[from]
    const last = rows[rows.length - 1]
    const startY = e.clientY + window.scrollY
    pointerY.current = e.clientY
    let to = from
    let frame = 0

    const tick = () => {
      const y = pointerY.current
      if (y < EDGE_TOP) window.scrollBy(0, -SCROLL_STEP)
      else if (y > window.innerHeight - EDGE_BOTTOM) window.scrollBy(0, SCROLL_STEP)
      const dy = Math.min(last.top + last.height - me.top - me.height, Math.max(rows[0].top - me.top, y + window.scrollY - startY))
      // A borda da linha arrastada precisa passar do meio da vizinha
      to = from
      rows.forEach((r, i) => {
        const mid = r.top + r.height / 2
        if (i > from && me.top + me.height + dy > mid) to = Math.max(to, i)
        if (i < from && me.top + dy < mid) to = Math.min(to, i)
      })
      setDrag((d) => (d && d.dy === dy && d.to === to ? d : { from, to, dy, height: me.height }))
      frame = requestAnimationFrame(tick)
    }

    stop.current = (commit) => {
      cancelAnimationFrame(frame)
      stop.current = null
      setDrag(null)
      if (commit && to !== from) onMove(from, to)
    }
    tick()
  }

  const handleProps = (i: number) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => start(i, e),
    onPointerMove: (e: PointerEvent<HTMLElement>) => { pointerY.current = e.clientY },
    onPointerUp: () => stop.current?.(true),
    onPointerCancel: () => stop.current?.(false),
  })

  const itemStyle = (i: number): CSSProperties | undefined => {
    if (!drag) return undefined
    const { from, to, dy, height } = drag
    const shift = i === from ? dy : i > from && i <= to ? -height : i < from && i >= to ? height : 0
    return { transform: `translateY(${shift}px)` }
  }

  return { drag, listRef, handleProps, itemStyle }
}
