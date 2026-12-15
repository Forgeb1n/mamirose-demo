import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, FileImage, Upload } from 'lucide-react'
import { useStore } from '../../store'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { Button, Card, Field, Input, cn } from '../../components/ui'

export default function Registration() {
  const { bookingId } = useParams()
  const nav = useNavigate()
  const s = useStore()
  const b = s.bookings.find(x => x.id === bookingId)!
  const [f, setF] = useState({ name: b.name, phone: b.phone, email: b.email, nik: '', job: '', emergencyName: '', emergencyPhone: '' })
  const [ktp, setKtp] = useState<{ name: string; url: string } | null>(null)
  const [agree, setAgree] = useState(false)
  const [err, setErr] = useState<Record<string, string>>({})
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  const fillDemo = () => { setF({ ...f, nik: '3174056708990002', job: 'Karyawan swasta', emergencyName: 'Siti Rahma (Ibu)', emergencyPhone: '0813-2244-6688' }); if (!ktp) setKtp({ name: 'ktp-contoh.jpg', url: '' }); setAgree(true) }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.nik.replace(/\D/g, '').length !== 16) er.nik = 'NIK terdiri dari 16 digit angka.'
    if (!f.job.trim()) er.job = 'Isi pekerjaan atau status (mis. mahasiswa).'
    if (!f.emergencyName.trim()) er.emergencyName = 'Isi nama kontak darurat.'
    if (f.emergencyPhone.replace(/\D/g, '').length < 10) er.emergencyPhone = 'Nomor kontak darurat minimal 10 digit.'
    if (!ktp) er.ktp = 'Unggah foto KTP untuk verifikasi.'
    if (!agree) er.agree = 'Setujui kebijakan privasi untuk melanjutkan.'
    setErr(er)
    if (Object.keys(er).length) return
    s.submitRegistration(b.id, { ...f, ktpFileName: ktp!.name })
    s.toast({ title: 'Data pendaftaran terkirim', body: 'Penjaga Kost akan memverifikasi data Anda.' })
    nav('/penghuni', { replace: true })
  }

  return <MobileShell>
    <TopBar title="Pendaftaran penghuni" back="/penghuni" />
    <form onSubmit={submit} className="px-5 pb-8 flex flex-col gap-5">
      <div className="rounded-3xl bg-sage/70 p-4 flex gap-3 items-center"><CheckCircle2 className="text-sage-ink shrink-0" /><div className="text-[13.5px]"><b>DP diterima.</b> Lengkapi data diri agar Penjaga Kost dapat memverifikasi dan menerbitkan kontrak.</div></div>
      <div className="flex items-center justify-between"><h2 className="text-[16px] font-bold m-0">Data diri</h2><button type="button" onClick={fillDemo} className="text-[12.5px] font-semibold text-primary">Isi contoh</button></div>
      <Field label="Nama lengkap"><Input id="rg-name" value={f.name} onChange={set('name')} /></Field>
      <Field label="NIK" error={err.nik}><Input id="rg-nik" value={f.nik} onChange={set('nik')} inputMode="numeric" maxLength={16} placeholder="16 digit sesuai KTP" /></Field>
      <Field label="Pekerjaan / status" error={err.job}><Input id="rg-job" value={f.job} onChange={set('job')} placeholder="Karyawan, mahasiswa, …" /></Field>
      <div className="grid grid-cols-1 gap-4">
        <Field label="Nomor HP"><Input id="rg-phone" value={f.phone} onChange={set('phone')} /></Field>
        <Field label="Email"><Input id="rg-email" value={f.email} onChange={set('email')} /></Field>
      </div>
      <h2 className="text-[16px] font-bold m-0">Kontak darurat</h2>
      <Field label="Nama & hubungan" error={err.emergencyName}><Input id="rg-ename" value={f.emergencyName} onChange={set('emergencyName')} placeholder="Mis. Budi Santoso (Ayah)" /></Field>
      <Field label="Nomor HP" error={err.emergencyPhone}><Input id="rg-ephone" value={f.emergencyPhone} onChange={set('emergencyPhone')} inputMode="tel" /></Field>
      <h2 className="text-[16px] font-bold m-0">Dokumen identitas</h2>
      <label className={cn('rounded-3xl border-2 border-dashed p-5 flex flex-col items-center gap-2 text-center cursor-pointer', err.ktp ? 'border-rose-ink/40 bg-rose/20' : 'border-line bg-white')}>
        <input id="rg-ktp" type="file" accept="image/*" className="sr-only" onChange={e => { const file = e.target.files?.[0]; if (file) setKtp({ name: file.name, url: URL.createObjectURL(file) }) }} />
        {ktp ? <>{ktp.url ? <img src={ktp.url} alt="Pratinjau KTP" className="max-h-40 rounded-xl" /> : <FileImage size={32} className="text-primary" />}<span className="text-[13px] font-semibold">{ktp.name}</span><span className="text-[12px] text-primary">Ganti foto</span></>
          : <><span className="size-12 rounded-full bg-primary-soft text-primary grid place-items-center"><Upload size={20} /></span><span className="text-[14px] font-semibold">Unggah foto KTP</span><span className="text-[12px] text-ink-2">Disimpan privat, hanya bisa dilihat Penjaga Kost dan Owner</span></>}
      </label>
      {err.ktp && <span className="text-[12px] text-rose-ink -mt-3">{err.ktp}</span>}
      <Card className="p-4">
        <label className="flex gap-3 items-start text-[13px] text-ink-2">
          <input id="rg-agree" type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="mt-0.5 size-5 accent-[#8E3350]" />
          <span>Saya menyetujui pengolahan data pribadi sesuai kebijakan privasi Mami Rose (UU No. 27/2022).</span>
        </label>
        {err.agree && <div className="text-[12px] text-rose-ink mt-2">{err.agree}</div>}
      </Card>
      <Button type="submit" size="lg" block>Kirim untuk verifikasi</Button>
    </form>
  </MobileShell>
}
