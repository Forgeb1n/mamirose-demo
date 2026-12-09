import { useRef } from 'react'
import type { MouseEvent, PointerEvent } from 'react'

/**
 * Daftar horizontal bisa digeser dengan mouse (drag) di laptop, seperti swipe di HP.
 * Pemakaian: const drag = useDragScroll(); <div {...drag} className="overflow-x-auto ...">
 * Klik setelah menggeser dibatalkan supaya kartu tidak ikut terbuka.
 */
export function useDragScroll<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null)
  const moved = useRef(false)

  const onPointerDown = (e: PointerEvent<T>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = e.currentTarget
    const startX = e.clientX, startLeft = el.scrollLeft
    moved.current = false
    const move = (ev: globalThis.PointerEvent) => {
      const dx = ev.clientX - startX
      if (!moved.current && Math.abs(dx) > 5) { moved.current = true; el.style.scrollSnapType = 'none'; el.style.cursor = 'grabbing' }
      if (moved.current) el.scrollLeft = startLeft - dx
    }
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up)
      el.style.cursor = ''
      if (!moved.current) return
      // Berhenti pas di kartu terdekat, lalu aktifkan lagi snap bawaan.
      const kids = Array.from(el.children) as HTMLElement[]
      const first = kids[0]?.offsetLeft ?? 0
      const target = kids.map(k => k.offsetLeft - first).reduce((best, x) => Math.abs(x - el.scrollLeft) < Math.abs(best - el.scrollLeft) ? x : best, 0)
      el.scrollTo({ left: target, behavior: 'smooth' })
      setTimeout(() => { el.style.scrollSnapType = '' }, 450)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }
  const onClickCapture = (e: MouseEvent<T>) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false } }
  const onDragStart = (e: MouseEvent<T>) => e.preventDefault()

  return { ref, onPointerDown, onClickCapture, onDragStart }
}
