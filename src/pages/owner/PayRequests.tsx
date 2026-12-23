import { useState } from 'react'
import { useStore } from '../../store'
import { outstanding } from '../../data/types'
import { Button, Card, Input, SectionTitle } from '../../components/ui'
import { bulanTahun, rupiah, tgl } from '../../lib/format'
import { installmentPlan, lastPeriod } from '../../lib/payplan'

/** Permintaan mundur jatuh tempo / cicilan yang menunggu keputusan Owner. */
export default function PayRequests() {
  const s = useStore()
  const [notes, setNotes] = useState<Record<string, string>>({})
  const ob = s.session.ownerBranch
  const list = s.payRequests.filter(r => r.status === 'diajukan' && (ob === 'all' || r.branchId === ob))
  if (!list.length) return null
  const decide = (id: string, approve: boolean) => { s.decidePayRequest(id, approve, notes[id] ?? ''); s.toast({ title: approve ? 'Permintaan disetujui' : 'Permintaan ditolak', body: 'Penghuni menerima notifikasi.' }) }
  return <Card className="p-5 mb-5">
    <SectionTitle title={`Menunggu persetujuan (${list.length})`} className="mb-3" />
    {list.map(r => {
      const inv = s.invoices.find(i => i.id === r.invoiceId)!, t = s.tenants.find(x => x.id === r.tenantId)!
      const room = s.rooms.find(x => x.id === t.roomId)?.number
      return <div key={r.id} className="py-3 border-t border-line first:border-0 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex-1 min-w-0 text-[13px]">
          <div className="font-semibold text-[14px]">{t.name} · kamar {room} · {r.kind === 'cicil' ? `cicil ${r.count}×` : 'mundur jatuh tempo'}</div>
          <div className="text-ink-2">{inv.number} · {rupiah(outstanding(inv))} · jatuh tempo {tgl(inv.dueDate)}</div>
          <div className="text-ink-2">{r.kind === 'cicil' ? installmentPlan(inv, r.count!).map(x => `${tgl(x.dueDate)}: ${rupiah(x.amount)}`).join(' · ') : <>Jatuh tempo baru: <b className="text-ink">{tgl(r.newDueDate!)}</b></>}</div>
          <div className="text-ink-2">Berlaku: <b className="text-ink">{r.months === 3 ? `bulan ini s.d. tagihan ${bulanTahun(lastPeriod(inv, 3))}` : 'hanya tagihan ini'}</b></div>
          <div className="text-ink-2 break-words">Alasan: {r.reason}</div>
        </div>
        <div className="flex gap-2 items-center flex-wrap">
          <Input aria-label={`Catatan untuk ${t.name}`} placeholder="Catatan (opsional)" value={notes[r.id] ?? ''} onChange={e => setNotes({ ...notes, [r.id]: e.target.value })} className="h-10 w-full sm:w-52" />
          <Button size="sm" variant="danger" onClick={() => decide(r.id, false)}>Tolak</Button>
          <Button size="sm" onClick={() => decide(r.id, true)}>Setujui</Button>
        </div>
      </div>
    })}
  </Card>
}
