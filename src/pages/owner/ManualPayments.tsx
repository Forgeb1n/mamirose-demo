import { useState } from 'react'
import { useStore } from '../../store'
import { amountDue, type ManualPayment } from '../../data/types'
import { Button, Card, Input, Modal, SectionTitle, Tabs } from '../../components/ui'
import { rupiah, tglJam } from '../../lib/format'

/** Bukti transfer/tunai yang menunggu verifikasi Owner. */
export default function ManualPayments() {
  const s = useStore()
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [view, setView] = useState<ManualPayment | null>(null)
  const ob = s.session.ownerBranch
  const list = s.manualPayments.filter(m => m.status === 'menunggu' && (ob === 'all' || m.branchId === ob))
  if (!list.length) return null
  const decide = (id: string, approve: boolean) => { s.decideManualPayment(id, approve, notes[id] ?? ''); s.toast({ title: approve ? 'Pembayaran diverifikasi' : 'Bukti ditolak', body: approve ? 'Invoice diperbarui dan jurnal dibuat.' : 'Penghuni diminta mengunggah ulang.' }) }
  return <Card className="p-5 mb-5">
    <SectionTitle title={`Verifikasi pembayaran (${list.length})`} className="mb-3" />
    {list.map(m => {
      const inv = s.invoices.find(i => i.id === m.invoiceId)!, t = s.tenants.find(x => x.id === m.tenantId)!
      return <div key={m.id} className="py-3 border-t border-line first:border-0 flex flex-col lg:flex-row lg:items-center gap-3">
        <button onClick={() => setView(m)} aria-label={`Lihat bukti ${t.name}`} className="shrink-0"><img src={m.proof} alt="" className="size-16 rounded-2xl object-cover border border-line" /></button>
        <div className="flex-1 min-w-0 text-[13px]">
          <div className="font-semibold text-[14px]">{t.name} · {rupiah(m.amount)} · {m.method}</div>
          <div className="text-ink-2">{inv.number} · dikirim {tglJam(m.createdAt)}</div>
          {m.note && <div className="text-ink-2 break-words">{m.note}</div>}
        </div>
        <div className="flex gap-2 items-center flex-wrap">
          <Input aria-label={`Catatan untuk ${t.name}`} placeholder="Catatan (opsional)" value={notes[m.id] ?? ''} onChange={e => setNotes({ ...notes, [m.id]: e.target.value })} className="h-10 w-full sm:w-52" />
          <Button size="sm" variant="danger" onClick={() => decide(m.id, false)}>Tolak</Button>
          <Button size="sm" onClick={() => decide(m.id, true)}>Terima</Button>
        </div>
      </div>
    })}
    <Modal open={!!view} onClose={() => setView(null)} title="Bukti pembayaran">{view && <img src={view.proof} alt="Bukti pembayaran" className="w-full rounded-2xl" />}</Modal>
  </Card>
}

/** Owner mencatat sendiri pembayaran yang sudah diterima (mis. tunai di tempat). */
export function RecordPayment({ invoiceId, onClose }: { invoiceId: string | null; onClose: () => void }) {
  const s = useStore()
  const [method, setMethod] = useState<ManualPayment['method']>('Tunai')
  const inv = s.invoices.find(i => i.id === invoiceId)
  const save = () => { s.payInvoice(inv!.id, method); s.toast({ title: 'Pembayaran dicatat', body: `${inv!.number} · ${method}` }); onClose() }
  return <Modal open={!!inv} onClose={onClose} title="Catat pembayaran manual" footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button onClick={save}>Catat sudah diterima</Button></>}>
    {inv && <div className="flex flex-col gap-3">
      <div className="text-[13.5px]"><b>{s.tenants.find(t => t.id === inv.tenantId)?.name}</b> · {inv.number}<div className="text-[22px] font-extrabold tnum">{rupiah(amountDue(inv))}</div></div>
      <Tabs value={method} onChange={setMethod} className="self-center" items={[{ value: 'Tunai', label: 'Tunai' }, { value: 'Transfer Bank', label: 'Transfer bank' }]} />
      <div className="text-[12.5px] text-ink-2">Pastikan uang sudah diterima. Jurnal langsung dibuat dan tidak bisa dihapus.</div>
    </div>}
  </Modal>
}
