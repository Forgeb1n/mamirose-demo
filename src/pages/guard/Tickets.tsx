import { useState } from 'react'
import { Camera, Check, Clock } from 'lucide-react'
import { feedbackState, type TicketStatus } from '../../data/types'
import { PageHeader } from '../../layouts/PanelShell'
import { Badge, Button, Card, Field, Input, Modal, TICKET_STATUS, Tabs, Textarea, cn } from '../../components/ui'
import { relTime, rupiah, tglJam } from '../../lib/format'
import { OwnerFilter, useGuard } from '../../lib/scope'

const COLS: TicketStatus[] = ['menunggu', 'diterima', 'dikerjakan', 'terkendala']
const NEXT: Record<TicketStatus, TicketStatus[]> = { menunggu: ['diterima'], diterima: ['dikerjakan'], dikerjakan: ['selesai', 'terkendala'], terkendala: ['dikerjakan', 'selesai'], selesai: [] }

export default function GuardTickets() {
  const { s, branch, scope, all, isOwner, me, branchShort } = useGuard()
  const [view, setView] = useState<'aktif' | 'selesai'>('aktif')
  const [sel, setSel] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [cost, setCost] = useState(0)
  const tickets = s.tickets.filter(scope).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const t = s.tickets.find(x => x.id === sel)
  const roomNo = (id: string) => s.rooms.find(r => r.id === id)?.number
  const tenantName = (id?: string) => s.tenants.find(x => x.id === id)?.name

  const act = (st: TicketStatus) => {
    s.updateTicket(t!.id, st, note || TICKET_STATUS[st].label, me.name, st === 'selesai' ? cost : undefined)
    s.toast({ title: `Tiket ${t!.number}: ${TICKET_STATUS[st].label}`, body: st === 'selesai' && cost ? `Biaya ${rupiah(cost)} dicatat ke jurnal beban perbaikan ${t!.category}.` : 'Penghuni menerima notifikasi status.' })
    setNote(''); setCost(0); if (st === 'selesai') setSel(null)
  }
  const card = (x: typeof tickets[number]) => <button key={x.id} onClick={() => { setSel(x.id); setNote(''); setCost(0) }} className="w-full text-left bg-white rounded-2xl border border-line p-3.5 flex flex-col gap-2 hover:border-primary transition">
    <div className="flex items-center justify-between gap-2"><span className="text-[12px] font-semibold text-ink-2">{x.number}</span>
      <Badge tone={x.priority === 'Tinggi' ? 'rose' : x.priority === 'Sedang' ? 'peach' : 'gray'}>{x.priority}</Badge></div>
    <div className="font-semibold text-[14px] leading-snug">{x.title}</div>
    <div className="flex items-center justify-between text-[12px] text-ink-2"><span>{all && branchShort(x.branchId) + ' · '}Kamar {roomNo(x.roomId)} · {x.category}</span><span className="flex items-center gap-1"><Clock size={12} />{relTime(x.createdAt)}</span></div>
  </button>

  return <>
    <PageHeader title="Tiket maintenance" desc={isOwner ? `Pantau dan tangani laporan kerusakan · ${branch.name}` : `Laporan kerusakan ${branch.name}, dikerjakan langsung oleh Penjaga Kost`} right={<><OwnerFilter /><Tabs value={view} onChange={setView} items={[{ value: 'aktif', label: `Aktif (${tickets.filter(x => x.status !== 'selesai').length})` }, { value: 'selesai', label: 'Selesai' }]} /></>} />
    {view === 'aktif' ? <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
      {COLS.map(c => { const list = tickets.filter(x => x.status === c); return <div key={c} className="rounded-3xl bg-white/60 border border-line p-3 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1"><Badge tone={TICKET_STATUS[c].tone} dot>{TICKET_STATUS[c].label}</Badge><span className="text-[13px] font-bold text-ink-2">{list.length}</span></div>
        {list.map(card)}{list.length === 0 && <div className="text-[12.5px] text-ink-3 text-center py-6">Kosong</div>}
      </div> })}
    </div> : <Card className="divide-y divide-line">
      {tickets.filter(x => x.status === 'selesai').slice(0, 40).map(x => <button key={x.id} onClick={() => setSel(x.id)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-mist/60">
        <Check size={16} className="text-sage-ink" /><span className="flex-1 min-w-0 text-[13.5px] truncate"><b>{x.title}</b> · Kamar {roomNo(x.roomId)} · {x.category}</span>
        {x.feedback ? <Badge tone="butter">★ {x.feedback.rating}</Badge> : feedbackState(x) === 'menunggu' ? <Badge tone="gray">Menunggu penilaian</Badge> : null}<span className="text-[12.5px] text-ink-2">{tglJam(x.doneAt!)}</span><span className="w-28 text-right tnum font-semibold text-[13.5px]">{x.cost ? rupiah(x.cost) : 'Tanpa biaya'}</span></button>)}
    </Card>}
    <Modal open={!!t} onClose={() => setSel(null)} title={t ? `${t.number} · Kamar ${roomNo(t.roomId)}` : ''} wide>
      {t && <div className="grid sm:grid-cols-[1.2fr_1fr] gap-5">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2"><Badge tone={TICKET_STATUS[t.status].tone} dot>{TICKET_STATUS[t.status].label}</Badge><Badge tone="gray">{t.category}</Badge><Badge tone={t.priority === 'Tinggi' ? 'rose' : 'gray'}>Prioritas {t.priority}</Badge></div>
          <div className="font-bold text-[17px]">{t.title}</div>
          <p className="text-[13.5px] text-ink-2 m-0">{t.desc}</p>
          <div className="text-[12.5px] text-ink-2">Pelapor: {tenantName(t.tenantId) ?? 'Penjaga Kost'} · {tglJam(t.createdAt)}</div>
          {t.hasPhoto && <div className="rounded-2xl bg-mist border border-line h-28 grid place-items-center text-ink-3 text-[12.5px]"><span className="flex items-center gap-2"><Camera size={16} />Foto dari penghuni</span></div>}
          {t.status !== 'selesai' && <div className="flex flex-col gap-3 border-t border-line pt-3">
            <Field label="Catatan update"><Textarea id="tk-note" value={note} onChange={e => setNote(e.target.value)} placeholder="Mis. sudah dicek, perlu ganti kapasitor" className="min-h-20" /></Field>
            {NEXT[t.status].includes('selesai') && <Field label="Biaya perbaikan (Rp)" hint="Masuk otomatis ke jurnal beban perbaikan"><Input id="tk-cost" type="number" step={5000} min={0} value={cost} onChange={e => setCost(Number(e.target.value))} /></Field>}
            <div className="flex flex-wrap gap-2">{NEXT[t.status].map(n => <Button key={n} variant={n === 'selesai' ? 'primary' : n === 'terkendala' ? 'danger' : 'soft'} onClick={() => act(n)}>{n === 'selesai' ? 'Tandai selesai' : n === 'terkendala' ? 'Terkendala' : n === 'diterima' ? 'Terima laporan' : 'Mulai kerjakan'}</Button>)}</div>
          </div>}
          {t.status === 'selesai' && <Card className="p-3 bg-sage/40 border-transparent text-[13px]">Selesai {tglJam(t.doneAt!)} · biaya {t.cost ? rupiah(t.cost) : 'Rp 0'} · oleh {t.handledBy}
            {feedbackState(t) && <div className="mt-1">{t.feedback ? <>Penilaian penghuni: <b>{t.feedback.rating}/5</b>{t.feedback.comment && ` · ${t.feedback.comment}`}</> : feedbackState(t) === 'menunggu' ? 'Menunggu penilaian penghuni.' : 'Ditutup otomatis, tidak ada respons.'}</div>}</Card>}
        </div>
        <div><div className="font-bold text-[14px] mb-3">Riwayat</div>
          <ol className="m-0 p-0 list-none flex flex-col">{[...t.updates].reverse().map((u, i, arr) => <li key={i} className="flex gap-3">
            <div className="flex flex-col items-center"><span className={cn('size-3 rounded-full mt-1', i === 0 ? 'bg-primary' : 'bg-line')} />{i < arr.length - 1 && <span className="w-px flex-1 bg-line my-1" />}</div>
            <div className="pb-4 text-[13px]"><div className="font-semibold">{TICKET_STATUS[u.status].label}</div><div className="text-ink-2">{u.note}</div><div className="text-[11.5px] text-ink-3">{tglJam(u.at)} · {u.by}</div></div>
          </li>)}</ol>
        </div>
      </div>}
    </Modal>
  </>
}
