import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import type { Room, RoomType } from '../../data/types'
import { cn } from '../../components/ui'
import { rupiah } from '../../lib/format'

/** Dropdown kamar kosong. Buatan sendiri karena daftar <select> bawaan browser tidak bisa dibulatkan. */
export default function RoomPicker({ rooms, types, value, onChange }: { rooms: Room[]; types: RoomType[]; value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const typeOf = (r: Room) => types.find(t => t.id === r.typeId)!
  const cur = rooms.find(r => r.id === value)
  return <div className="flex flex-col gap-2" onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
    <span id="tr-room-label" className="text-[13px] font-semibold">Pindah ke kamar</span>
    <button type="button" aria-labelledby="tr-room-label tr-room-value" aria-expanded={open} onClick={() => setOpen(!open)}
      className={cn('h-12 rounded-2xl border bg-white px-4 flex items-center justify-between gap-3 text-[14px] text-left transition', open ? 'border-primary ring-4 ring-primary-soft' : 'border-line')}>
      <span id="tr-room-value" className={cn('truncate', !cur && 'text-ink-3')}>{cur ? `Kamar ${cur.number} · ${typeOf(cur).name}` : 'Pilih kamar kosong'}</span>
      <ChevronDown size={18} className={cn('shrink-0 text-ink-2 transition', open && 'rotate-180')} />
    </button>
    {open && <ul role="listbox" aria-labelledby="tr-room-label" className="m-0 p-1.5 list-none rounded-3xl border border-line bg-white shadow-lg max-h-72 overflow-y-auto flex flex-col gap-1 animate-pop">
      {rooms.map(r => { const t = typeOf(r), on = r.id === value
        return <li key={r.id} role="option" aria-selected={on}>
          <button type="button" onClick={() => { onChange(r.id); setOpen(false) }} className={cn('w-full rounded-2xl px-3 py-2.5 flex items-center gap-3 text-left', on ? 'bg-primary-soft' : 'hover:bg-mist')}>
            <span className="size-11 shrink-0 rounded-2xl bg-mist grid place-items-center font-extrabold tnum text-[14px]">{r.number}</span>
            <span className="flex-1 min-w-0"><span className="block font-semibold text-[13.5px]">{t.name}</span><span className="block text-[12px] text-ink-2">Lantai {r.floor} · {rupiah(t.price)}/bln</span></span>
            {on && <Check size={17} className="shrink-0 text-primary" />}
          </button></li> })}
    </ul>}
  </div>
}
