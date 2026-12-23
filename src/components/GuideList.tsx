import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { GUIDE, type GuideRole } from '../data/guide'
import { Card, cn } from './ui'

export default function GuideList({ role }: { role: GuideRole }) {
  const [open, setOpen] = useState(0)
  return <div className="flex flex-col gap-3 max-w-2xl">
    {GUIDE[role].map((g, i) => <Card key={g.title} className="overflow-hidden">
      <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="w-full flex items-center justify-between gap-3 p-4 text-left font-bold text-[14.5px]">{g.title}<ChevronDown size={18} className={cn('shrink-0 text-ink-3 transition', open === i && 'rotate-180')} /></button>
      {open === i && <div className="px-4 pb-4 flex flex-col gap-3 border-t border-line pt-3 text-[13.5px]">
        <ol className="m-0 pl-5 list-decimal flex flex-col gap-1.5">{g.steps.map(x => <li key={x}>{x}</li>)}</ol>
        {g.note && <div className="rounded-2xl bg-mist p-3 text-[12.5px] text-ink-2">{g.note}</div>}
        {g.to && <Link to={g.to} className="font-semibold text-primary text-[13px]">Buka halamannya</Link>}
      </div>}
    </Card>)}
  </div>
}
