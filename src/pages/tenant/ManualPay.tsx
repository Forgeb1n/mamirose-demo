import { useState } from 'react'
import { Camera } from 'lucide-react'
import { useStore } from '../../store'
import { amountDue, type Invoice, type ManualPayment } from '../../data/types'
import { Button, Card, Field, Input, Tabs } from '../../components/ui'
import { rupiah } from '../../lib/format'

/** Perkecil foto bukti supaya muat di penyimpanan browser */
const shrink = (file: File) => new Promise<string>((done, fail) => {
  const url = URL.createObjectURL(file), img = new Image()
  img.onload = () => {
    const k = Math.min(1, 700 / Math.max(img.width, img.height)), c = document.createElement('canvas')
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    URL.revokeObjectURL(url); done(c.toDataURL('image/jpeg', 0.7))
  }
  img.onerror = () => { URL.revokeObjectURL(url); fail() }
  img.src = url
})

/** Bayar lewat transfer atau tunai: unggah bukti, lalu menunggu verifikasi Owner. */
export default function ManualPay({ inv, onSent }: { inv: Invoice; onSent: () => void }) {
  const s = useStore()
  const last = s.manualPayments.filter(m => m.invoiceId === inv.id).slice(-1)[0]
  const [open, setOpen] = useState(false)
  const [method, setMethod] = useState<ManualPayment['method']>('Transfer Bank')
  const [proof, setProof] = useState('')
  const [note, setNote] = useState('')
  const pick = async (file?: File) => { if (!file) return; try { setProof(await shrink(file)) } catch { s.toast({ title: 'Berkas bukan gambar', tone: 'warn' }) } }

  return <div className="flex flex-col gap-2">
    {last?.status === 'ditolak' && <div className="rounded-2xl bg-rose/60 text-rose-ink text-[12.5px] p-3">Bukti sebelumnya ditolak.{last.ownerNote && ` ${last.ownerNote}`}</div>}
    {!open ? <Button block variant="outline" onClick={() => setOpen(true)}>Sudah transfer / bayar tunai</Button> : <Card className="p-4 flex flex-col gap-3">
      <div className="font-bold text-[14px]">Bayar manual · {rupiah(amountDue(inv))}</div>
      <Tabs value={method} onChange={setMethod} className="self-center" items={[{ value: 'Transfer Bank', label: 'Transfer bank' }, { value: 'Tunai', label: 'Tunai' }]} />
      <label className="rounded-3xl border-2 border-dashed border-line p-3 flex items-center gap-3 cursor-pointer">
        <input type="file" accept="image/*" className="sr-only" onChange={e => pick(e.target.files?.[0])} />
        {proof ? <img src={proof} alt="Bukti pembayaran" className="size-16 rounded-2xl object-cover" /> : <span className="size-16 rounded-2xl bg-primary-soft text-primary grid place-items-center"><Camera size={22} /></span>}
        <span className="text-[13px]"><span className="block font-semibold">{proof ? 'Bukti terlampir' : 'Unggah bukti'}</span><span className="text-ink-2">{method === 'Tunai' ? 'Foto kuitansi' : 'Struk atau tangkapan layar transfer'}</span></span>
      </label>
      <Field label="Catatan (opsional)"><Input id="mp-note" value={note} onChange={e => setNote(e.target.value)} placeholder={method === 'Tunai' ? 'Diserahkan kepada siapa' : 'Nama pemilik rekening'} /></Field>
      <div className="flex gap-2"><Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
        <Button size="sm" className="flex-1" disabled={!proof} onClick={() => { s.submitManualPayment({ invoiceId: inv.id, method, proof, note: note.trim() }); s.toast({ title: 'Bukti terkirim', body: 'Tagihan lunas setelah diverifikasi Owner.' }); onSent() }}>Kirim bukti</Button></div>
    </Card>}
  </div>
}
