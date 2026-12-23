import { useState } from 'react'
import { Camera, Check, Wrench } from 'lucide-react'
import { feedbackState, type Ticket, type TicketCategory } from '../../data/types'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { Badge, Button, Card, Empty, Field, Input, TICKET_STATUS, Tabs, Textarea, cn } from '../../components/ui'
import { relTime, tglJam } from '../../lib/format'
import { useTenant } from './shared'
import TicketFeedback from './TicketFeedback'

const CATS: TicketCategory[] = ['AC', 'Listrik', 'Air/Pipa', 'Furnitur', 'Internet', 'Lainnya']
const FLOW = ['menunggu', 'diterima', 'dikerjakan', 'selesai'] as const

export default function TenantReport() {
  const { s, tenant, room, tickets } = useTenant()
  const [tab, setTab] = useState<'baru' | 'saya'>(tickets.some(t => feedbackState(t) === 'menunggu') ? 'saya' : 'baru')
  const [f, setF] = useState({ category: 'AC' as TicketCategory, title: '', desc: '', priority: 'Sedang' as Ticket['priority'] })
  const [photo, setPhoto] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const [open, setOpen] = useState<string | null>(null)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (f.title.trim().length < 4) { setErr('Tulis judul singkat, mis. "AC tidak dingin".'); return }
    s.createTicket({ roomId: room.id, tenantId: tenant.id, ...f, hasPhoto: !!photo, by: tenant.name })
    s.toast({ title: 'Laporan terkirim', body: 'Penjaga Kost cabang Anda sudah menerima notifikasi.' })
    setF({ category: 'AC', title: '', desc: '', priority: 'Sedang' }); setPhoto(null); setErr(''); setTab('saya')
  }

  return <MobileShell nav="auto">
    <TopBar title="Lapor kerusakan" />
    <div className="px-5 flex flex-col gap-4 pb-6">
      <Tabs value={tab} onChange={setTab} className="self-center" items={[{ value: 'baru', label: 'Lapor baru' }, { value: 'saya', label: `Laporan saya (${tickets.length})` }]} />
      {tab === 'baru' ? <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2"><span className="text-[13px] font-semibold">Kategori</span>
          <div className="flex flex-wrap gap-2">{CATS.map(c => <button type="button" key={c} onClick={() => setF({ ...f, category: c })} className={cn('h-10 px-4 rounded-full border text-[13px] font-semibold', f.category === c ? 'bg-primary text-white border-primary' : 'bg-white border-line')}>{c}</button>)}</div>
        </div>
        <Field label="Judul" error={err}><Input id="tk-title" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="Mis. AC tidak dingin" /></Field>
        <Field label="Deskripsi"><Textarea id="tk-desc" value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} placeholder="Sejak kapan, seberapa parah, kapan bisa dicek…" /></Field>
        <div className="flex flex-col gap-2"><span className="text-[13px] font-semibold">Tingkat urgensi</span>
          <div className="grid grid-cols-3 gap-2">{(['Rendah', 'Sedang', 'Tinggi'] as const).map(p => <button type="button" key={p} onClick={() => setF({ ...f, priority: p })} className={cn('h-11 rounded-2xl border text-[13px] font-semibold', f.priority === p ? (p === 'Tinggi' ? 'bg-rose border-rose text-rose-ink' : 'bg-primary-soft border-primary text-primary') : 'bg-white border-line')}>{p}</button>)}</div>
        </div>
        <label className="rounded-3xl border-2 border-dashed border-line bg-white p-4 flex items-center gap-3 cursor-pointer">
          <input id="tk-photo" type="file" accept="image/*" className="sr-only" onChange={e => { const file = e.target.files?.[0]; if (file) setPhoto(URL.createObjectURL(file)) }} />
          {photo ? <img src={photo} alt="Foto kerusakan" className="size-16 rounded-2xl object-cover" /> : <span className="size-16 rounded-2xl bg-primary-soft text-primary grid place-items-center"><Camera size={22} /></span>}
          <span className="text-[13px]"><span className="block font-semibold">{photo ? 'Foto terlampir' : 'Tambah foto'}</span><span className="text-ink-2">Membantu penjaga menyiapkan alat dan sparepart</span></span>
        </label>
        <Card className="p-3 text-[12.5px] text-ink-2">Kamar <b className="text-ink">{room.number}</b> · laporan langsung masuk ke Penjaga Kost yang bertugas.</Card>
        <Button type="submit" size="lg" block>Kirim laporan</Button>
      </form> : <div className="flex flex-col gap-3">
        {tickets.length === 0 && <Empty icon={<Wrench />} title="Belum ada laporan" />}
        {tickets.map(t => {
          const idx = t.status === 'terkendala' ? 2 : FLOW.indexOf(t.status as typeof FLOW[number])
          return <Card key={t.id} className="p-4 flex flex-col gap-3">
            <button onClick={() => setOpen(open === t.id ? null : t.id)} className="flex items-start gap-3 text-left">
              <div className="flex-1 min-w-0"><div className="font-semibold text-[14px]">{t.title}</div><div className="text-[12px] text-ink-2">{t.number} · {t.category} · {relTime(t.createdAt)}</div></div>
              <Badge tone={TICKET_STATUS[t.status].tone}>{TICKET_STATUS[t.status].label}</Badge>
            </button>
            <div className="flex items-center gap-1">{FLOW.map((st, i) => <div key={st} className="flex-1 flex flex-col gap-1"><span className={cn('h-1.5 rounded-full', i <= idx ? (t.status === 'terkendala' && i === 2 ? 'bg-[#F0A982]' : 'bg-primary') : 'bg-line')} /><span className="text-[10.5px] text-ink-3 font-semibold">{TICKET_STATUS[st].label}</span></div>)}</div>
            <TicketFeedback t={t} />
            {open === t.id && <ol className="m-0 p-0 list-none flex flex-col gap-2 border-t border-line pt-3 animate-pop">
              {[...t.updates].reverse().map((u, i) => <li key={i} className="flex gap-2 text-[12.5px]"><Check size={14} className="text-primary mt-0.5 shrink-0" /><span><b>{TICKET_STATUS[u.status].label}</b> · {u.note}<br /><span className="text-ink-3">{tglJam(u.at)} · {u.by}</span></span></li>)}
            </ol>}
          </Card>
        })}
      </div>}
    </div>
  </MobileShell>
}
