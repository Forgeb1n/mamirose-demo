import { useState } from 'react'
import { useStore } from '../../store'
import type { Invoice } from '../../data/types'
import { Button, Field, Input, Tabs, Textarea } from '../../components/ui'
import { bulanTahun, rupiah, tgl } from '../../lib/format'
import { deferRange, installmentPlan, lastPeriod } from '../../lib/payplan'

// Pilihan selebar kartu dan sama rata, supaya tidak terpotong di layar HP
const FULL = '!flex w-full [&>button]:flex-1 [&>button]:px-2'

/** Pengajuan mundur jatuh tempo atau cicilan untuk satu invoice bulanan. */
export default function PayPlan({ inv }: { inv: Invoice }) {
  const s = useStore()
  const reqs = s.payRequests.filter(r => r.invoiceId === inv.id)
  const last = reqs[reqs.length - 1]
  const range = deferRange(inv)
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<'mundur' | 'cicil'>('mundur')
  const [date, setDate] = useState(range.min)
  const [count, setCount] = useState<'2' | '3'>('2')
  const [reason, setReason] = useState('')
  const [months, setMonths] = useState<'1' | '3'>('1')
  const valid = !!reason.trim() && (kind === 'cicil' || (date >= range.min && date <= range.max))

  if (last?.status === 'diajukan') return <div className="rounded-2xl bg-butter/50 p-3 flex flex-col gap-2 text-[12.5px]">
    <span>Permintaan {last.kind === 'cicil' ? `cicilan ${last.count}×` : `mundur ke ${tgl(last.newDueDate!)}`} {last.months === 3 && `, berlaku s.d. tagihan ${bulanTahun(lastPeriod(inv, 3))}`} menunggu persetujuan Owner. Jatuh tempo belum berubah.</span>
    <Button size="sm" variant="outline" onClick={() => s.cancelPayRequest(last.id)}>Batalkan permintaan</Button>
  </div>
  if (!last && inv.originalDueDate) return <div className="text-[12px] text-ink-2">Jadwal mengikuti persetujuan Owner sebelumnya.</div>
  if (last?.status === 'disetujui') return <div className="text-[12px] text-ink-2">{last.kind === 'cicil' ? 'Cicilan' : 'Jatuh tempo baru'} disetujui Owner{last.months === 3 && `, berlaku s.d. tagihan ${bulanTahun(lastPeriod(inv, 3))}`}.{last.ownerNote && ` Catatan: ${last.ownerNote}`}</div>
  return <>
    {last?.status === 'ditolak' && <div className="text-[12px] text-rose-ink">Permintaan sebelumnya ditolak.{last.ownerNote && ` Catatan: ${last.ownerNote}`}</div>}
    {!open ? <Button block variant="outline" onClick={() => setOpen(true)}>Minta mundur / cicil</Button> : <div className="rounded-2xl border border-line p-3 flex flex-col gap-3">
      <Tabs value={kind} onChange={setKind} className={FULL} items={[{ value: 'mundur', label: 'Mundur jatuh tempo' }, { value: 'cicil', label: 'Cicil' }]} />
      {kind === 'mundur' ? <Field label="Jatuh tempo baru" hint={`${date ? tgl(date) + ' · ' : ''}paling lambat ${tgl(range.max)}`}><Input id={`pp-date-${inv.id}`} type="date" value={date} min={range.min} max={range.max} onChange={e => setDate(e.target.value)} /></Field>
        : <>
          <Tabs value={count} onChange={setCount} className={FULL} items={[{ value: '2', label: '2 kali' }, { value: '3', label: '3 kali' }]} />
          {installmentPlan(inv, Number(count) as 2 | 3).map((x, k) => <div key={k} className="flex justify-between text-[12.5px]"><span className="text-ink-2">Cicilan {k + 1} · {tgl(x.dueDate)}</span><span className="tnum font-semibold">{rupiah(x.amount)}</span></div>)}
        </>}
      <div className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold">Berlaku untuk</span>
        <Tabs value={months} onChange={setMonths} className={FULL} items={[{ value: '1', label: 'Bulan ini saja' }, { value: '3', label: '3 bulan' }]} />
        {months === '3' && <span className="text-[12px] text-ink-2">Bulan ini dan 2 bulan berikutnya, sampai tagihan {bulanTahun(lastPeriod(inv, 3))}, {kind === 'cicil' ? `dicicil ${count}× tiap bulan` : 'diundur dengan jumlah hari yang sama'}.</span>}
      </div>
      <Field label="Alasan"><Textarea id={`pp-why-${inv.id}`} value={reason} onChange={e => setReason(e.target.value)} placeholder="Mis. gaji terlambat cair" /></Field>
      <div className="text-[12px] text-ink-2">Tanggal terbit tagihan tidak berubah.</div>
      <div className="flex gap-2"><Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
        <Button size="sm" className="flex-1" disabled={!valid} onClick={() => { s.requestPayPlan({ invoiceId: inv.id, kind, newDueDate: kind === 'mundur' ? date : undefined, count: kind === 'cicil' ? Number(count) as 2 | 3 : undefined, months: Number(months) as 1 | 3, reason: reason.trim() }); setOpen(false); s.toast({ title: 'Permintaan terkirim', body: 'Menunggu persetujuan Owner.' }) }}>Kirim permintaan</Button></div>
    </div>}
  </>
}
