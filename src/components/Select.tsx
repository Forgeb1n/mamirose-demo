import { Children, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'
import clsx from 'clsx'

interface Props { value?: string; onChange?: (e: { target: { value: string } }) => void; children: ReactNode; id?: string; className?: string; disabled?: boolean; 'aria-label'?: string }

const text = (n: ReactNode) => Children.toArray(n).join('')

/** Pengganti <select>: daftar pilihan bawaan browser tidak bisa dibulatkan. Pemakaiannya sama, anaknya tetap <option>. */
export function Select({ value, onChange, children, id, className, disabled, ...p }: Props) {
  const options = Children.toArray(children).filter(isValidElement).map(o => {
    const x = o.props as { value?: string; children?: ReactNode }
    return { value: String(x.value ?? text(x.children)), label: text(x.children) }
  })
  const selected = Math.max(0, options.findIndex(o => o.value === value))
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState<CSSProperties>({})
  const btn = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const listId = useId()

  // Daftar dipasang di body agar tidak terpotong modal atau kartu; dibuka ke atas bila ruang di bawah sempit
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const r = btn.current!.getBoundingClientRect()
      const below = window.innerHeight - r.bottom - 16, up = below < 220 && r.top > below
      const width = Math.min(Math.max(r.width, 220), window.innerWidth - 16)
      setPos({ width, left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)), maxHeight: Math.min(288, up ? r.top - 16 : below), ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }) })
    }
    place()
    window.addEventListener('scroll', place, true); window.addEventListener('resize', place)
    return () => { window.removeEventListener('scroll', place, true); window.removeEventListener('resize', place) }
  }, [open])
  useEffect(() => { if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' }) }, [open, active, pos])

  const show = () => { setActive(selected); setOpen(true) }
  const pick = (i: number) => { setOpen(false); if (options[i] && options[i].value !== value) onChange?.({ target: { value: options[i].value } }) }
  const onKey = (e: KeyboardEvent) => {
    if (!open) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show() } return }
    const move: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: options.length - 1 }
    if (e.key in move) { e.preventDefault(); setActive(Math.max(0, Math.min(options.length - 1, move[e.key]))) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(active) }
    // Escape hanya menutup daftar, bukan modal di belakangnya
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false) }
    else if (e.key === 'Tab') setOpen(false)
  }

  return <>
    <button ref={btn} type="button" id={id} role="combobox" aria-label={p['aria-label']} aria-expanded={open} aria-controls={listId} aria-activedescendant={open ? `${listId}-${active}` : undefined} disabled={disabled}
      onClick={() => open ? setOpen(false) : show()} onKeyDown={onKey} onBlur={() => setOpen(false)}
      className={clsx('rounded-2xl border bg-white px-4 text-[14px] text-ink text-left font-normal inline-flex items-center justify-between gap-2 min-w-0 outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary-soft transition disabled:opacity-50',
        open ? 'border-primary ring-4 ring-primary-soft' : 'border-line', !/(^|\s)w-/.test(className ?? '') && 'w-full', !/(^|\s)h-/.test(className ?? '') && 'h-12', className)}>
      <span className="truncate">{options[selected]?.label}</span>
      <ChevronDown size={17} className={clsx('shrink-0 text-ink-2 transition', open && 'rotate-180')} />
    </button>
    {open && createPortal(<ul ref={list} id={listId} role="listbox" style={pos} onMouseDown={e => e.preventDefault()} onClick={e => e.stopPropagation()}
      className="fixed z-[70] m-0 p-1.5 list-none rounded-3xl border border-line bg-white shadow-[0_18px_40px_-16px_rgba(59,42,51,.35)] overflow-y-auto animate-pop">
      {options.map((o, i) => <li key={o.value} id={`${listId}-${i}`} role="option" aria-selected={o.value === value} onMouseEnter={() => setActive(i)} onClick={() => pick(i)}
        className={clsx('rounded-2xl px-3 py-2.5 flex items-center justify-between gap-3 text-[13.5px] cursor-pointer', i === active && 'bg-mist', o.value === value && 'font-semibold !bg-primary-soft text-primary')}>
        <span className="min-w-0 break-words">{o.label}</span>{o.value === value && <Check size={16} className="shrink-0" />}
      </li>)}
    </ul>, document.body)}
  </>
}
