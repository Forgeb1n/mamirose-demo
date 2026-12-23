import { amountDue, outstanding } from '../../data/types'
import PayPlan from './PayPlan'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Receipt } from 'lucide-react'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { Badge, Button, Card, Empty, Tabs, cn } from '../../components/ui'
import { bulanTahun, rupiah, tgl, tglJam } from '../../lib/format'
import { useTenant } from './shared'

export default function TenantBills() {
  const nav = useNavigate()
  const { s, invoices } = useTenant()
  const waiting = (id: string) => s.manualPayments.some(m => m.invoiceId === id && m.status === 'menunggu')
  const [tab, setTab] = useState<'belum' | 'riwayat'>(invoices.some(i => i.status === 'belum_bayar') ? 'belum' : 'riwayat')
  const [open, setOpen] = useState<string | null>(null)
  const list = invoices.filter(i => tab === 'belum' ? i.status === 'belum_bayar' : i.status === 'lunas')
  const today = new Date().toISOString().slice(0, 10)
  return <MobileShell nav="auto">
    <TopBar title="Tagihan" />
    <div className="px-5 flex flex-col gap-4 pb-6">
      <Tabs value={tab} onChange={setTab} className="self-center" items={[{ value: 'belum', label: `Belum dibayar (${invoices.filter(i => i.status === 'belum_bayar').length})` }, { value: 'riwayat', label: 'Riwayat' }]} />
      {list.length === 0 && <Empty icon={<Receipt />} title={tab === 'belum' ? 'Tidak ada tagihan tertunda' : 'Belum ada riwayat'} body="Tagihan baru terbit otomatis setiap tanggal 1 sesuai kontrak." />}
      {list.map(i => {
        const late = i.status === 'belum_bayar' && i.dueDate < today
        return <Card key={i.id} className="overflow-hidden">
          <button onClick={() => setOpen(open === i.id ? null : i.id)} className="w-full p-4 flex items-center gap-3 text-left">
            <span className={cn('size-11 shrink-0 rounded-2xl grid place-items-center', i.status === 'lunas' ? 'bg-sage text-sage-ink' : late ? 'bg-rose text-rose-ink' : 'bg-butter text-butter-ink')}><Receipt size={18} /></span>
            <span className="flex-1 min-w-0"><span className="block font-semibold text-[14px]">{i.kind === 'pelunasan' ? 'Pelunasan & deposit' : i.kind === 'deposit' ? 'Tambahan deposit' : `Sewa ${bulanTahun(i.period)}`}</span><span className="block text-[12px] text-ink-2">{i.number}</span><Badge tone={i.status === 'lunas' ? 'sage' : late ? 'rose' : 'butter'} className="mt-1.5">{i.status === 'lunas' ? 'Lunas' : late ? 'Terlambat' : `Jatuh tempo ${tgl(i.dueDate)}`}</Badge></span>
            <span className="shrink-0 font-bold text-[14px] tnum whitespace-nowrap">{rupiah(i.status === 'lunas' ? i.total : outstanding(i))}</span>
            <ChevronDown size={16} className={cn('text-ink-3 transition', open === i.id && 'rotate-180')} />
          </button>
          {open === i.id && <div className="px-4 pb-4 flex flex-col gap-2 border-t border-line pt-3 animate-pop">
            {i.lines.map((l, k) => <div key={k} className="flex justify-between gap-3 text-[13px]"><span className="text-ink-2">{l.desc}</span><span className="tnum font-medium whitespace-nowrap">{rupiah(l.amount)}</span></div>)}
            <div className="flex justify-between text-[14px] font-bold border-t border-dashed border-line pt-2"><span>Total</span><span className="tnum">{rupiah(i.total)}</span></div>
            {i.installments && i.installments.map((x, k) => <div key={k} className="flex justify-between gap-3 text-[12.5px] rounded-xl bg-mist px-3 py-2"><span>Cicilan {k + 1} · {x.paidAt ? `dibayar ${tgl(x.paidAt)}` : `jatuh tempo ${tgl(x.dueDate)}`}</span><span className="tnum font-semibold">{rupiah(x.amount)}{x.paidAt && ' ✓'}</span></div>)}
            {i.status === 'lunas' ? <div className="text-[12px] text-ink-2">Dibayar {tglJam(i.paidAt!)} via {i.method}</div> : <>
              {waiting(i.id) ? <div className="rounded-2xl bg-butter/50 text-[12.5px] p-3">Bukti pembayaran sedang diverifikasi Owner.</div> : <Button block onClick={() => nav(`/penghuni/bayar/${i.id}`)}>Bayar {rupiah(amountDue(i))}</Button>}
              {i.kind === 'bulanan' && <PayPlan inv={i} />}
            </>}
          </div>}
        </Card>
      })}
    </div>
  </MobileShell>
}
