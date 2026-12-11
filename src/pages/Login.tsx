import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { useStore } from '../store'
import { MobileShell } from '../layouts/MobileShell'
import { Logo } from '../components/art'
import { Button, Card, Field, Input, Tabs } from '../components/ui'
import { progressOf } from '../lib/progress'

const digits = (p: string) => p.replace(/\D/g, '')

export default function Login() {
  const s = useStore()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const next = sp.get('next') || '/penghuni'
  const [tab, setTab] = useState<'masuk' | 'daftar'>(sp.get('daftar') ? 'daftar' : 'masuk')
  const [f, setF] = useState({ name: '', phone: '', email: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [code, setCode] = useState('')
  const [otp, setOtp] = useState('')
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })

  const enter = (userId: string, to = next) => { s.setUser(userId); s.setRole('penghuni'); nav(to, { replace: true }) }

  const sendOtp = () => {
    const er: Record<string, string> = {}
    const exists = s.users.find(u => digits(u.phone) === digits(f.phone))
    if (tab === 'daftar') {
      if (f.name.trim().length < 3) er.name = 'Tulis nama lengkap.'
      if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Format email belum benar.'
      if (digits(f.phone).length >= 10 && exists) er.phone = 'Nomor ini sudah terdaftar. Silakan masuk.'
    } else if (digits(f.phone).length >= 10 && !exists) er.phone = 'Nomor belum terdaftar. Buat akun dulu di tab Daftar.'
    if (digits(f.phone).length < 10) er.phone = 'Nomor HP minimal 10 digit.'
    setErr(er)
    if (Object.keys(er).length) return
    const c = String(Math.floor(100000 + Math.random() * 900000))
    setCode(c); setOtp('')
    s.toast({ title: `WhatsApp ke ${f.phone}`, body: `Kode OTP Mami Rose: ${c}. Berlaku 5 menit. (simulasi)`, tone: 'info' })
  }
  const verify = () => {
    if (otp !== code) { setErr({ otp: 'Kode OTP salah.' }); return }
    if (tab === 'daftar') { const id = s.register(f); s.toast({ title: 'Akun berhasil dibuat', body: 'Sekarang Anda bisa booking kamar dan memantau statusnya di sini.' }); enter(id) }
    else enter(s.users.find(u => digits(u.phone) === digits(f.phone))!.id)
  }

  const demo = [
    s.tenants.find(t => t.id === s.demoTenantId)?.userId ?? s.demoTenantId,
    s.users.find(u => u.name === 'Rangga Mahendra')?.id, s.users.find(u => u.name === 'Dimas Aryo Pratama')?.id, s.users.find(u => u.name === 'Nabila Zahra')?.id,
  ].filter((x): x is string => !!x).map(id => progressOf(s, id)).filter(<T,>(x: T | null): x is T => !!x)

  return <MobileShell bg="bg-white">
    <div className="px-5 pt-6 pb-8 flex flex-col gap-5">
      <div className="flex items-center justify-between"><button onClick={() => nav('/cari')} aria-label="Kembali ke katalog" className="size-10 rounded-full bg-white border border-line grid place-items-center"><ArrowLeft size={18} /></button><Logo size={30} /><span className="size-10" /></div>
      <div><h1 className="text-[24px] font-extrabold m-0">{tab === 'masuk' ? 'Masuk ke akun' : 'Buat akun'}</h1>
        <p className="text-[13.5px] text-ink-2 mt-1 mb-0">{sp.get('next')?.startsWith('/cari/') ? 'Untuk booking kamar, Anda perlu akun dulu. Status DP, persetujuan, dan minat kamar semua dipantau dari akun ini.' : 'Satu akun untuk booking, memantau status, sampai menjadi penghuni.'}</p></div>
      <Tabs value={tab} onChange={v => { setTab(v as 'masuk' | 'daftar'); setErr({}); setCode('') }} items={[{ value: 'masuk', label: 'Masuk' }, { value: 'daftar', label: 'Daftar' }]} />
      {!code ? <div className="flex flex-col gap-4">
        {tab === 'daftar' && <Field label="Nama lengkap" error={err.name}><Input id="lg-name" value={f.name} onChange={set('name')} autoComplete="name" /></Field>}
        <Field label="Nomor WhatsApp" hint="Kode OTP dikirim ke sini" error={err.phone}><Input id="lg-phone" value={f.phone} onChange={set('phone')} placeholder="08xx-xxxx-xxxx" inputMode="tel" autoComplete="tel" /></Field>
        {tab === 'daftar' && <Field label="Email" error={err.email}><Input id="lg-email" value={f.email} onChange={set('email')} type="email" autoComplete="email" /></Field>}
        <Button size="lg" block onClick={sendOtp}>Kirim kode OTP</Button>
      </div> : <Card className="p-5 flex flex-col gap-4">
        <div className="flex items-center gap-2 text-[13.5px]"><ShieldCheck size={18} className="text-primary" />Kode 6 digit dikirim ke <b>{f.phone}</b></div>
        <Input autoFocus id="lg-otp" aria-label="Kode OTP" value={otp} onChange={e => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setErr({}) }} inputMode="numeric" maxLength={6} placeholder="••••••" className="text-center text-[22px] font-bold tracking-[0.4em] tnum" />
        {err.otp && <div className="text-[12.5px] text-rose-ink">{err.otp}</div>}
        <Button size="lg" block disabled={otp.length < 6} onClick={verify}>{tab === 'daftar' ? 'Verifikasi & buat akun' : 'Masuk'}</Button>
        <button onClick={() => setCode('')} className="text-[13px] font-semibold text-primary">Ganti nomor</button>
      </Card>}
      <Card className="p-4 flex flex-col gap-2.5 bg-mist border-transparent">
        <div className="text-[12.5px] font-bold text-ink-2">Masuk cepat (khusus demo)</div>
        {demo.map(p => <button key={p.user.id} onClick={() => enter(p.user.id, '/penghuni')} className="flex items-center gap-3 rounded-2xl bg-white border border-line p-3 text-left hover:border-primary">
          <span className="flex-1 min-w-0"><span className="block font-semibold text-[14px] truncate">{p.user.name}</span><span className="block text-[12px] text-ink-2">{p.isResident ? 'Penghuni aktif' : p.booking ? p.title : p.queue.length ? 'Menunggu kamar kosong' : 'Akun baru'}</span></span>
          <span className="text-[12px] font-semibold text-primary">Masuk</span></button>)}
      </Card>
    </div>
  </MobileShell>
}
