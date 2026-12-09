import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CalendarDays, Info } from 'lucide-react'
import { useStore } from '../../store'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { RoomArt } from '../../components/art'
import { Button, Card, Field, Input } from '../../components/ui'
import { addDays, iso, rupiah, tglPanjang } from '../../lib/format'

export default function BookingForm() {
  const { typeId } = useParams()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const s = useStore()
  const t = s.roomTypes.find(x => x.id === typeId)!
  const b = s.branches.find(x => x.id === t.branchId)!
  const loc = useLocation()
  const user = s.users.find(u => u.id === s.session.userId)
  const [f, setF] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', email: user?.email ?? '', moveIn: iso(addDays(new Date(), 7)) })
  const [err, setErr] = useState<Record<string, string>>({})
  const dp = Math.round(t.price * t.dpPercent / 100)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  const queued = s.queue.find(q => q.id === sp.get('antrean') && q.status === 'ditawarkan')
  const fillDemo = () => setF(queued ? { ...f, name: queued.name, phone: queued.phone, email: queued.email } : { ...f, name: 'Aulia Rahma Putri', phone: '0812-5566-7788', email: 'aulia.rahma@mail.com' })

  if (!user) return <Navigate to={`/masuk?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 3) er.name = 'Tulis nama lengkap sesuai KTP.'
    if (f.phone.replace(/\D/g, '').length < 10) er.phone = 'Nomor HP minimal 10 digit, untuk OTP kontrak.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Format email belum benar, contoh nama@mail.com.'
    setErr(er)
    if (Object.keys(er).length) return
    const id = s.createBooking({ typeId: t.id, ...f, queueId: queued?.id })
    if (!id) { s.toast({ title: 'Kamar tipe ini baru saja penuh', body: 'Silakan pilih tipe atau cabang lain.', tone: 'warn' }); return }
    nav(`/cari/bayar/${id}`, { replace: true })
  }

  return <MobileShell>
    <TopBar title="Booking kamar" back />
    <form onSubmit={submit} className="px-5 flex flex-col gap-5 pb-8">
      <Card className="p-3 flex gap-3 items-center">
        <RoomArt type={t.name} className="w-24 h-auto rounded-2xl" />
        <div className="min-w-0"><div className="font-bold">Kamar {t.name}</div><div className="text-[12.5px] text-ink-2">{b.name} · {b.area}</div><div className="text-[14px] font-bold text-primary tnum mt-1">{rupiah(t.price)}<span className="text-[12px] text-ink-2 font-medium">/bln</span></div></div>
      </Card>
      <div className="flex items-center justify-between"><h2 className="text-[16px] font-bold m-0">Data pemesan</h2><button type="button" onClick={fillDemo} className="text-[12.5px] font-semibold text-primary">Isi contoh</button></div>
      <Field label="Nama lengkap" error={err.name}><Input id="bk-name" value={f.name} onChange={set('name')} placeholder="Sesuai KTP" autoComplete="name" /></Field>
      <Field label="Nomor HP (WhatsApp)" hint="Dipakai untuk OTP saat menyetujui kontrak" error={err.phone}><Input id="bk-phone" value={f.phone} onChange={set('phone')} placeholder="08xx-xxxx-xxxx" inputMode="tel" autoComplete="tel" /></Field>
      <Field label="Email" hint="Invoice dan pengingat dikirim ke sini" error={err.email}><Input id="bk-email" value={f.email} onChange={set('email')} placeholder="nama@mail.com" type="email" autoComplete="email" /></Field>
      <Field label="Rencana tanggal masuk"><div className="relative"><Input id="bk-date" type="date" value={f.moveIn} min={iso(addDays(new Date(), 2))} onChange={set('moveIn')} /><CalendarDays size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" /></div></Field>
      <div className="flex gap-2 text-[12.5px] text-ink-2 bg-sage/50 rounded-2xl p-3"><Info size={16} className="shrink-0 text-sage-ink" />Sewa bulanan tanpa durasi kontrak. Anda bisa mengajukan checkout kapan saja lewat aplikasi.</div>
      <Card className="p-4 flex flex-col gap-2">
        <div className="flex justify-between text-[13px]"><span className="text-ink-2">Mulai sewa</span><span className="font-semibold">{tglPanjang(f.moveIn)}</span></div>
        <div className="flex justify-between text-[13px]"><span className="text-ink-2">Masa sewa</span><span className="font-semibold">Bulanan, tanpa durasi</span></div>
        <div className="flex justify-between text-[15px] border-t border-line pt-2 mt-1"><span className="font-bold">DP dibayar sekarang</span><span className="font-extrabold text-primary tnum">{rupiah(dp)}</span></div>
      </Card>
      <div className="flex gap-2 text-[12.5px] text-ink-2 bg-butter/60 rounded-2xl p-3"><Info size={16} className="shrink-0 text-butter-ink" />{queued ? 'Kamar yang ditawarkan dari antrean Anda sudah di-hold.' : `Setelah booking, satu kamar ${t.name} langsung di-hold untuk Anda selama 24 jam sambil menunggu DP.`}</div>
      <Button type="submit" size="lg" block>Lanjut bayar DP {rupiah(dp)}</Button>
    </form>
  </MobileShell>
}
