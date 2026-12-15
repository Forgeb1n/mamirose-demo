import clsx from 'clsx'
import { X, CheckCircle2, Info, AlertTriangle } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { useStore } from '../store'
import type { RoomStatus, TicketStatus } from '../data/types'
import { initials } from '../lib/format'

export const cn = clsx

type Variant = 'primary' | 'soft' | 'ghost' | 'outline' | 'dark' | 'danger'
export function Button({ variant = 'primary', size = 'md', className, block, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg'; block?: boolean }) {
  return <button {...p} className={cn(
    'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap',
    size === 'sm' && 'h-9 px-4 text-[13px]', size === 'md' && 'h-11 px-5 text-sm', size === 'lg' && 'h-14 px-6 text-[15px]',
    variant === 'primary' && 'bg-primary text-white hover:bg-primary-600 shadow-[0_8px_20px_-8px_rgba(142,51,80,.7)]',
    variant === 'soft' && 'bg-[#E2C4D0] text-primary-600 hover:bg-[#D8B5C4]',
    variant === 'ghost' && 'text-ink hover:bg-[#E9E7EA]',
    variant === 'outline' && 'border border-[#B9AFB6] bg-white text-ink hover:bg-mist',
    variant === 'dark' && 'bg-ink text-white hover:bg-black',
    variant === 'danger' && 'bg-rose text-rose-ink hover:brightness-95',
    block && 'w-full', className)} />
}

export function Card({ className, children, ...p }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return <div {...p} className={cn('bg-white rounded-3xl border border-line', className)}>{children}</div>
}

type Tone = 'lav' | 'sage' | 'peach' | 'butter' | 'sky' | 'rose' | 'gray' | 'dark'
const TONES: Record<Tone, string> = {
  lav: 'bg-primary-soft text-primary', sage: 'bg-sage text-sage-ink', peach: 'bg-peach text-peach-ink', butter: 'bg-butter text-butter-ink',
  sky: 'bg-sky text-sky-ink', rose: 'bg-rose text-rose-ink', gray: 'bg-mist text-ink-2 border border-line', dark: 'bg-ink text-white',
}
export function Badge({ tone = 'gray', children, className, dot }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap', TONES[tone], className)}>
    {dot && <span className="size-1.5 rounded-full bg-current" />}{children}</span>
}

export const ROOM_STATUS: Record<RoomStatus, { label: string; tone: Tone; swatch: string }> = {
  terisi: { label: 'Terisi', tone: 'sage', swatch: 'bg-sage border-[#B4D8C4] text-sage-ink' },
  kosong: { label: 'Kosong', tone: 'butter', swatch: 'bg-butter border-[#EADB9A] text-butter-ink' },
  hold: { label: 'Di-hold', tone: 'lav', swatch: 'bg-primary-soft border-[#D4CDF7] text-primary' },
  dipesan: { label: 'Dipesan', tone: 'sky', swatch: 'bg-sky border-[#B5CFE6] text-sky-ink' },
  perbaikan: { label: 'Perbaikan', tone: 'peach', swatch: 'bg-peach border-[#EDBEA6] text-peach-ink' },
}
export const TICKET_STATUS: Record<TicketStatus, { label: string; tone: Tone }> = {
  menunggu: { label: 'Menunggu', tone: 'rose' }, diterima: { label: 'Diterima', tone: 'sky' }, dikerjakan: { label: 'Dikerjakan', tone: 'lav' },
  terkendala: { label: 'Terkendala', tone: 'peach' }, selesai: { label: 'Selesai', tone: 'sage' },
}

export function Avatar({ name, size = 40, tone = 'lav' }: { name: string; size?: number; tone?: Tone }) {
  return <span className={cn('inline-grid place-items-center rounded-full font-bold shrink-0', TONES[tone])} style={{ width: size, height: size, fontSize: size * 0.36 }}>{initials(name.replace(/^(Bpk\.|Ibu)\s/, ''))}</span>
}

export function Field({ label, hint, children, error }: { label: string; hint?: string; children: ReactNode; error?: string }) {
  return <label className="flex flex-col gap-1.5">
    <span className="text-[13px] font-semibold text-ink">{label}</span>
    {children}
    {error ? <span className="text-[12px] text-rose-ink">{error}</span> : hint && <span className="text-[12px] text-ink-3">{hint}</span>}
  </label>
}
const base = 'rounded-2xl border border-line bg-white px-4 text-[14px] text-ink placeholder:text-ink-3 outline-none focus:border-primary focus:ring-4 focus:ring-primary-soft transition'
const inputCls = (c?: string) => cn(base, !/(^|\s)w-/.test(c ?? '') && 'w-full', !/(^|\s)h-/.test(c ?? '') && 'h-12')
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cn(inputCls(p.className), p.className)} />
export const Select = ({ children, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cn(inputCls(p.className), 'appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%236E5463%27 stroke-width=%272%27%3E%3Cpath d=%27m4 6 4 4 4-4%27/%3E%3C/svg%3E")] bg-[right_14px_center] bg-no-repeat pr-10', p.className)}>{children}</select>
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cn(base, 'w-full h-auto min-h-24 py-3', p.className)} />

export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1F1D2B]/40 backdrop-blur-[2px] p-0 sm:p-6" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()} className={cn('animate-pop bg-white w-full rounded-t-[28px] sm:rounded-[28px] max-h-[92vh] flex flex-col', wide ? 'sm:max-w-2xl' : 'sm:max-w-md')}>
      <div className="flex items-center justify-between px-6 pt-5 pb-3">
        <h3 className="text-[17px] font-bold">{title}</h3>
        <button onClick={onClose} aria-label="Tutup" className="size-9 grid place-items-center rounded-full hover:bg-mist text-ink-2"><X size={18} /></button>
      </div>
      <div className="px-6 pb-4 overflow-y-auto">{children}</div>
      {footer && <div className="px-6 py-4 border-t border-line flex gap-3 justify-end">{footer}</div>}
    </div>
  </div>
}

export function Tabs<T extends string>({ value, onChange, items, className }: { value: T; onChange: (v: T) => void; items: { value: T; label: ReactNode }[]; className?: string }) {
  return <div role="tablist" className={cn('inline-flex p-1 rounded-full bg-mist border border-line gap-1 overflow-x-auto no-scrollbar max-w-full', className)}>
    {items.map(it => <button key={it.value} role="tab" aria-selected={value === it.value} onClick={() => onChange(it.value)}
      className={cn('h-9 px-4 rounded-full text-[13px] font-semibold whitespace-nowrap transition', value === it.value ? 'bg-white text-ink shadow-sm' : 'text-ink-2 hover:text-ink')}>{it.label}</button>)}
  </div>
}

export function Stat({ label, value, sub, tone, highlight, icon }: { label: string; value: ReactNode; sub?: ReactNode; tone?: 'up' | 'down' | 'warn'; highlight?: 'lav' | 'dark'; icon?: ReactNode }) {
  return <div className={cn('rounded-3xl p-5 flex flex-col gap-2 min-w-0', highlight === 'lav' ? 'bg-primary text-white' : highlight === 'dark' ? 'bg-ink text-white' : 'bg-white border border-line')}>
    <div className="flex items-center justify-between gap-2">
      <span className={cn('text-[13px] font-medium', highlight ? 'text-white/75' : 'text-ink-2')}>{label}</span>
      {icon && <span className={cn('size-8 rounded-full grid place-items-center', highlight ? 'bg-white/15' : 'bg-mist text-ink-2')}>{icon}</span>}
    </div>
    <div className="text-[22px] sm:text-[28px] leading-tight font-extrabold tracking-tight tnum truncate">{value}</div>
    {sub && <div className={cn('text-[12.5px] font-semibold', highlight ? 'text-white/80' : tone === 'up' ? 'text-sage-ink' : tone === 'down' ? 'text-rose-ink' : tone === 'warn' ? 'text-peach-ink' : 'text-ink-2')}>{sub}</div>}
  </div>
}

export function Empty({ icon, title, body, action }: { icon: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center text-center gap-3 py-12 px-6">
    <span className="size-14 rounded-full bg-primary-soft text-primary grid place-items-center">{icon}</span>
    <div className="font-bold">{title}</div>
    {body && <p className="text-[13.5px] text-ink-2 max-w-xs m-0">{body}</p>}
    {action}
  </div>
}

export function SectionTitle({ title, action, className }: { title: ReactNode; action?: ReactNode; className?: string }) {
  return <div className={cn('flex items-center justify-between gap-3', className)}>
    <h2 className="text-[17px] font-bold m-0">{title}</h2>{action}
  </div>
}

export function Toaster() {
  const toasts = useStore(s => s.toasts), dismiss = useStore(s => s.dismiss)
  return <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 w-[min(92vw,380px)]" aria-live="polite">
    {toasts.map(t => <div key={t.id} className="animate-pop bg-ink text-white rounded-2xl px-4 py-3 shadow-xl flex gap-3 items-start">
      <span className={cn('mt-0.5', t.tone === 'warn' ? 'text-peach' : t.tone === 'info' ? 'text-sky' : 'text-sage')}>{t.tone === 'warn' ? <AlertTriangle size={18} /> : t.tone === 'info' ? <Info size={18} /> : <CheckCircle2 size={18} />}</span>
      <div className="flex-1 min-w-0"><div className="text-[14px] font-semibold">{t.title}</div>{t.body && <div className="text-[12.5px] text-white/70 mt-0.5">{t.body}</div>}</div>
      <button onClick={() => dismiss(t.id)} aria-label="Tutup notifikasi" className="text-white/60 hover:text-white"><X size={16} /></button>
    </div>)}
  </div>
}

export function Table({ head, children, className }: { head: ReactNode[]; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  // Label kolom untuk tampilan kartu di HP (lihat .table-cards di index.css).
  useLayoutEffect(() => {
    ref.current?.querySelectorAll('tbody > tr').forEach(tr => Array.from(tr.children).forEach((td, i) => {
      const h = head[i]; if ((td as HTMLTableCellElement).colSpan > 1 || typeof h !== 'string' || !h) return
      ;(td as HTMLElement).dataset.label = h
    }))
  })
  return <div ref={ref} className={cn('overflow-x-auto table-cards', className)}>
    <table className="w-full text-[13.5px] tnum border-collapse">
      <thead><tr>{head.map((h, i) => <th key={i} className="text-left font-semibold text-[12px] text-ink-3 uppercase tracking-wide px-4 py-3 border-b border-line whitespace-nowrap">{h}</th>)}</tr></thead>
      <tbody className="[&>tr>td]:px-4 [&>tr>td]:py-3 [&>tr>td]:border-b [&>tr>td]:border-line [&>tr:last-child>td]:border-0">{children}</tbody>
    </table>
  </div>
}

export function Progress({ value, tone = 'primary' }: { value: number; tone?: 'primary' | 'sage' | 'peach' }) {
  return <div className="h-2 rounded-full bg-mist overflow-hidden"><div className={cn('h-full rounded-full', tone === 'primary' ? 'bg-primary' : tone === 'sage' ? 'bg-[#7CC4A0]' : 'bg-[#F0A982]')} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>
}
