import { useState } from 'react'
import { Check, CalendarDays, DoorOpen, Info } from 'lucide-react'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { Badge, Button, Card, Field, Textarea, Input } from '../../components/ui'
import { addDays, iso, rupiah, tglPanjang } from '../../lib/format'
import { useTenant } from './shared'

const STEPS = ['Diajukan', 'Inspeksi kamar', 'Deposit kembali']

export default function TenantCheckout() {
  const { s, tenant, room, contract } = useTenant()
  const reqs = s.checkoutRequests.filter(r => r.tenantId === tenant.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const cur = reqs[0] && reqs[0].status !== 'dibatalkan' ? reqs[0] : undefined
  const [date, setDate] = useState(iso(addDays(new Date(), 30)))
  const [reason, setReason] = useState('')
  const [agree, setAgree] = useState(false)
  const unpaid = s.invoices.filter(i => i.tenantId === tenant.id && i.status === 'belum_bayar')
  const step = !cur ? -1 : cur.status === 'selesai' ? 3 : cur.status === 'menunggu_owner' ? 2 : 1

  const submit = () => {
    s.requestCheckout(tenant.id, date, reason.trim() || '-')
    s.toast({ title: 'Pengajuan checkout terkirim', body: 'Penjaga & pengelola sudah dikabari lewat WhatsApp dan notifikasi aplikasi.' })
  }

  return <MobileShell nav="auto">
    <TopBar title="Checkout" back="/penghuni" />
    <div className="px-5 flex flex-col gap-4 pb-6">
      <Card className="p-4 flex items-center gap-3">
        <span className="size-11 rounded-2xl bg-peach text-peach-ink grid place-items-center"><DoorOpen size={20} /></span>
        <div className="flex-1 min-w-0"><div className="font-bold text-[14.5px]">Kamar {room.number}</div><div className="text-[12.5px] text-ink-2">Sewa bulanan sejak {tglPanjang(tenant.joinedAt)}, tanpa batas durasi</div></div>
      </Card>

      {cur ? <>
        <Card className="p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between"><div className="font-bold text-[15px]">Status checkout</div><Badge tone={cur.status === 'selesai' ? 'sage' : 'butter'} dot>{cur.status === 'selesai' ? 'Selesai' : 'Menunggu proses'}</Badge></div>
          <ol className="m-0 p-0 list-none flex flex-col gap-3">
            {STEPS.map((l, i) => { const done = i < step; return <li key={l} className="flex items-center gap-3 text-[13.5px]">
              <span className={`size-7 rounded-full grid place-items-center text-[12px] font-bold ${done ? 'bg-sage text-sage-ink' : i === step ? 'bg-primary text-white' : 'bg-mist text-ink-3'}`}>{done ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
              <span className={done || i === step ? 'font-semibold' : 'text-ink-3'}>{l}</span></li> })}
          </ol>
          <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-[13px] m-0 border-t border-line pt-3">
            <dt className="text-ink-2">Rencana keluar</dt><dd className="m-0 font-semibold">{tglPanjang(cur.plannedDate)}</dd>
            <dt className="text-ink-2">Alasan</dt><dd className="m-0 font-semibold">{cur.reason}</dd>
          </dl>
          {cur.deposit && <div className="rounded-2xl bg-mist p-4 flex flex-col gap-1.5 text-[13.5px]">
            <div className="flex justify-between"><span className="text-ink-2">Deposit ditahan</span><span className="tnum font-semibold">{rupiah(cur.deposit.held)}</span></div>
            <div className="flex justify-between"><span className="text-ink-2">Potongan kerusakan</span><span className="tnum font-semibold">{rupiah(-cur.deposit.deduction)}</span></div>
            <div className="flex justify-between font-bold border-t border-line pt-2"><span>Dikembalikan</span><span className="tnum text-primary">{rupiah(cur.deposit.returned)}</span></div>
            {cur.deposit.note && <div className="text-[12.5px] text-ink-2">Catatan: {cur.deposit.note}</div>}
          </div>}
          {cur.status === 'diajukan' && <Button variant="outline" block onClick={() => s.cancelCheckoutRequest(cur.id)}>Batalkan pengajuan</Button>}
        </Card>
        {cur.status === 'diajukan' && <div className="flex gap-2 text-[12.5px] text-ink-2 bg-sky/50 rounded-2xl p-3"><Info size={16} className="shrink-0 text-sky-ink mt-0.5" />Pada tanggal keluar, Penjaga akan memeriksa kamar bersama Anda. Deposit dikembalikan setelah pemeriksaan, dikurangi biaya kerusakan bila ada.</div>}
      </> : <Card className="p-5 flex flex-col gap-4">
        <div><div className="font-bold text-[15px]">Ajukan checkout</div><div className="text-[12.5px] text-ink-2">Beri tahu pengelola kapan Anda akan meninggalkan kamar.</div></div>
        <Field label="Rencana tanggal keluar"><div className="relative"><Input id="co-date" type="date" value={date} min={iso(new Date())} onChange={e => setDate(e.target.value)} /><CalendarDays size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" /></div></Field>
        <Field label="Alasan (opsional)"><Textarea id="co-reason" value={reason} onChange={e => setReason(e.target.value)} placeholder="Mis. pindah kerja, lulus kuliah" /></Field>
        <ul className="m-0 pl-5 text-[12.5px] text-ink-2 flex flex-col gap-1">
          <li>Tidak ada batas minimal pemberitahuan.</li>
          <li>Tagihan bulan berjalan tetap penuh.</li>
          <li>Deposit {contract ? rupiah(contract.deposit) : ''} tidak hangus; dikembalikan setelah pemeriksaan kamar.</li>
        </ul>
        {unpaid.length > 0 && <div className="rounded-2xl bg-rose/50 text-rose-ink text-[12.5px] p-3">Masih ada {unpaid.length} tagihan belum dibayar. Sebaiknya dilunasi sebelum tanggal keluar.</div>}
        <label className="flex gap-3 items-start text-[13px]"><input id="co-agree" type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="mt-0.5 size-5 accent-[#8E3350]" /><span>Saya paham ketentuan di atas dan ingin mengajukan checkout.</span></label>
        <Button block size="lg" disabled={!agree || !date} onClick={submit}>Ajukan checkout</Button>
      </Card>}
    </div>
  </MobileShell>
}
