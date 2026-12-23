import { amountDue } from '../../data/types'
import { rupiah } from '../../lib/format'
import { useNavigate, useParams } from 'react-router-dom'
import { FileSignature } from 'lucide-react'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import Checkout from '../../components/Checkout'
import { Button, Card } from '../../components/ui'
import { useTenant } from './shared'
import ManualPay from './ManualPay'

export default function TenantPay() {
  const { invoiceId } = useParams()
  const nav = useNavigate()
  const { s, tenant, contract, branch, room } = useTenant()
  const inv = s.invoices.find(i => i.id === invoiceId)
  if (!inv) return null
  const needSign = inv.kind === 'pelunasan' && contract?.status === 'menunggu_persetujuan'
  const part = inv.installments ? inv.installments.filter(x => x.paidAt).length + 1 : 0
  return <MobileShell>
    <TopBar title="Pembayaran" back={tenant.status === 'aktif' ? '/penghuni/tagihan' : '/penghuni'} />
    <div className="px-5 pb-8">
      {inv.status === 'lunas' ? <div className="text-center py-10 text-ink-2">Tagihan ini sudah lunas.</div>
        : needSign ? <Card className="p-5 flex flex-col gap-3 items-center text-center">
          <span className="size-14 rounded-full bg-butter text-butter-ink grid place-items-center"><FileSignature /></span>
          <div className="font-bold">Setujui kontrak terlebih dahulu</div>
          <p className="text-[13px] text-ink-2 m-0">Pelunasan dan deposit dibayar setelah kontrak sewa Anda disetujui dengan OTP.</p>
          <Button onClick={() => nav('/penghuni/kontrak')}>Buka kontrak</Button>
        </Card>
        : s.manualPayments.some(m => m.invoiceId === inv.id && m.status === 'menunggu') ? <div className="text-center py-10 text-[13.5px] text-ink-2">Bukti pembayaran Anda sedang diverifikasi Owner.</div>
        : <><Checkout amount={amountDue(inv)} reference={inv.number} merchant={`${branch.name}`} items={part ? [{ desc: `Cicilan ${part} dari ${inv.installments!.length} · total ${rupiah(inv.total)}`, amount: amountDue(inv) }] : inv.lines}
          onPaid={m => {
            s.payInvoice(inv.id, m)
            s.toast({ title: 'Pembayaran diterima', body: inv.kind === 'pelunasan' ? `Kamar ${room.number} sudah aman untuk Anda. Tinggal check-in dengan Penjaga Kost saat tanggal masuk.` : part && part < inv.installments!.length ? `Cicilan ${part} dari ${inv.installments!.length} diterima.` : `${inv.number} lunas.` })
            nav('/penghuni', { replace: true })
          }} /><div className="mt-4"><ManualPay inv={inv} onSent={() => nav('/penghuni', { replace: true })} /></div></>}
    </div>
  </MobileShell>
}
