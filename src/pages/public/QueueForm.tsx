import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { BellRing } from 'lucide-react'
import { useStore } from '../../store'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { RoomArt } from '../../components/art'
import { Button, Card, Field, Input } from '../../components/ui'
import { rupiah } from '../../lib/format'

export default function QueueForm() {
  const { typeId } = useParams()
  const nav = useNavigate()
  const s = useStore()
  const t = s.roomTypes.find(x => x.id === typeId)
  const loc = useLocation()
  const user = s.users.find(u => u.id === s.session.userId)
  const [f, setF] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', email: user?.email ?? '' })
  const [err, setErr] = useState<Record<string, string>>({})
  if (!t) return null
  if (!user) return <Navigate to={`/masuk?next=${encodeURIComponent(loc.pathname)}`} replace />
  const b = s.branches.find(x => x.id === t.branchId)!
  const watching = s.queue.filter(q => q.typeId === t.id && q.status === 'menunggu').length
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 3) er.name = 'Tulis nama lengkap.'
    if (f.phone.replace(/\D/g, '').length < 10) er.phone = 'Nomor WhatsApp minimal 10 digit.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Format email belum benar.'
    setErr(er)
    if (Object.keys(er).length) return
    s.joinQueue({ typeId: t.id, ...f })
    s.toast({ title: 'Minat kamar tercatat', body: 'Kami kabari lewat notifikasi aplikasi & email saat kamar kosong.' })
    nav('/penghuni', { replace: true })
  }

  return <MobileShell>
    <TopBar title="Daftar minat kamar" back />
    <form onSubmit={submit} className="px-5 flex flex-col gap-5 pb-8">
      <Card className="p-3 flex gap-3 items-center">
        <RoomArt type={t.name} className="w-24 h-auto rounded-2xl" />
        <div className="min-w-0"><div className="font-bold">Kamar {t.name}</div><div className="text-[12.5px] text-ink-2">{b.name} · {b.area}</div><div className="text-[14px] font-bold text-primary tnum mt-1">{rupiah(t.price)}<span className="text-[12px] text-ink-2 font-medium">/bln</span></div></div>
      </Card>
      <div className="flex gap-2 text-[12.5px] text-ink bg-butter/60 rounded-2xl p-3"><BellRing size={16} className="shrink-0 text-butter-ink mt-0.5" />Kamar tipe ini sedang penuh. Daftarkan minat Anda, dan Anda akan dikabari lewat notifikasi aplikasi dan email begitu ada yang kosong. Tidak ada nomor urut: semua peminat dikabari bersamaan, dan siapa yang booking dengan DP lebih dulu yang mendapat kamar. Saat ini ada <b>{watching}</b> peminat lain.</div>
      <Field label="Nama lengkap" error={err.name}><Input id="q-name" value={f.name} onChange={set('name')} autoComplete="name" /></Field>
      <Field label="Nomor HP (WhatsApp)" hint="Untuk kontak dan OTP kontrak" error={err.phone}><Input id="q-phone" value={f.phone} onChange={set('phone')} placeholder="08xx-xxxx-xxxx" inputMode="tel" autoComplete="tel" /></Field>
      <Field label="Email" hint="Pemberitahuan kamar kosong dikirim ke sini" error={err.email}><Input id="q-email" value={f.email} onChange={set('email')} type="email" autoComplete="email" /></Field>
      <Button type="submit" size="lg" block>Daftarkan minat</Button>
      <div className="text-[12px] text-ink-3 text-center">Gratis dan tidak mengikat. Anda bisa membatalkannya kapan saja.</div>
    </form>
  </MobileShell>
}
