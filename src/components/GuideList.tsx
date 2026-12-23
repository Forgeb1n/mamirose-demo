import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Search, SearchX } from 'lucide-react'
import { GUIDE, type GuideRole } from '../data/guide'
import { Card, Empty, Input, cn } from './ui'
import Shots from './Shots'

export default function GuideList({ role }: { role: GuideRole }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string | null>(GUIDE[role][0].title)
  // Semua kata harus ada di judul, langkah, atau catatan
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const list = GUIDE[role].filter(g => { const text = [g.title, ...g.steps, g.note].join(' ').toLowerCase(); return words.every(w => text.includes(w)) })

  return <div className="flex flex-col gap-3 max-w-2xl">
    <div className="relative">
      <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" />
      <Input type="search" aria-label="Cari panduan" placeholder="Cari panduan, mis. cicil atau pajak" value={query} onChange={e => setQuery(e.target.value)} className="!pl-11" />
    </div>
    {list.length === 0 && <Card><Empty icon={<SearchX />} title="Tidak ditemukan" body="Coba kata lain yang lebih pendek." /></Card>}
    {list.map(g => <Card key={g.title} className="overflow-hidden">
      <button onClick={() => setOpen(open === g.title ? null : g.title)} aria-expanded={open === g.title} className="w-full flex items-center justify-between gap-3 p-4 text-left font-bold text-[14.5px]">{g.title}<ChevronDown size={18} className={cn('shrink-0 text-ink-3 transition', open === g.title && 'rotate-180')} /></button>
      {open === g.title && <div className="px-4 pb-4 flex flex-col gap-3 border-t border-line pt-3 text-[13.5px]">
        <ol className="m-0 pl-5 list-decimal flex flex-col gap-1.5">{g.steps.map(x => <li key={x}>{x}</li>)}</ol>
        {g.shots && <Shots shots={g.shots} />}
        {g.note && <div className="rounded-2xl bg-mist p-3 text-[12.5px] text-ink-2">{g.note}</div>}
        {g.to && <Link to={g.to} className="font-semibold text-primary text-[13px]">Buka halamannya</Link>}
      </div>}
    </Card>)}
  </div>
}
