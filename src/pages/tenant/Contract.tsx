import { Fragment, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BadgeCheck, Download, FileSignature, ShieldCheck } from 'lucide-react'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { Badge, Button, Card, Empty, Modal } from '../../components/ui'
import { rupiah, tglJam, tglPanjang } from '../../lib/format'
import { useTenant } from './shared'

const RULES = [
  'Sewa dibayar paling lambat tanggal 10 setiap bulan melalui aplikasi Mami Rose.',
  'Keterlambatan lebih dari 7 hari dikenakan denda sesuai pengaturan pengelola.',
  'Deposit jaminan dikembalikan saat checkout setelah pemeriksaan kamar, dikurangi biaya kerusakan bila ada.',
  'Tamu menginap wajib dilaporkan ke Penjaga Kost.',
  'Sewa berlaku bulanan tanpa batas durasi. Penghuni dapat berhenti kapan saja dengan mengajukan checkout lewat menu Checkout di aplikasi.',
  'Tagihan bulan berjalan tetap dibayar penuh. Deposit tidak hangus dan dikembalikan setelah pemeriksaan kamar.',
]

export default function TenantContract() {
  const nav = useNavigate()
  const { s, tenant, room, type, branch, contract, invoices } = useTenant()
  const [agree, setAgree] = useState(false)
  const [otpOpen, setOtpOpen] = useState(false)
  const [code, setCode] = useState('')
  const [otp, setOtp] = useState('')
  const [err, setErr] = useState('')
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  if (!contract) return <MobileShell nav="auto"><TopBar title="Kontrak" /><Empty icon={<FileSignature />} title="Belum ada kontrak" /></MobileShell>
  const pending = contract.status === 'menunggu_persetujuan'

  const sendOtp = () => {
    const c = String(Math.floor(100000 + Math.random() * 900000))
    setCode(c); setOtp(''); setErr(''); setOtpOpen(true)
    s.toast({ title: `SMS ke ${tenant.phone}`, body: `Kode OTP Mami Rose: ${c}. Berlaku 5 menit. (simulasi)`, tone: 'info' })
    setTimeout(() => inputs.current[0]?.focus(), 50)
  }
  const verify = () => {
    if (otp !== code) { setErr('Kode OTP salah. Periksa SMS dan coba lagi.'); return }
    s.signContract(contract.id); setOtpOpen(false)
    s.toast({ title: 'Kontrak disetujui secara digital', body: 'Bukti persetujuan tersimpan. Lanjutkan pelunasan.' })
    const inv = invoices.find(i => i.kind === 'pelunasan' && i.status === 'belum_bayar')
    if (inv) nav(`/penghuni/bayar/${inv.id}`)
  }
  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1)
    const arr = otp.padEnd(6, ' ').split(''); arr[i] = d || ' '
    const next = arr.join('').trimEnd(); setOtp(next.replace(/ /g, '')); setErr('')
    if (d && i < 5) inputs.current[i + 1]?.focus()
  }

  return <MobileShell nav="auto">
    <TopBar title="Kontrak sewa" />
    <div className="px-5 flex flex-col gap-4 pb-6">
      <Card className="p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2"><div className="font-extrabold text-[15px] tracking-wide">SURAT PERJANJIAN SEWA</div><Badge tone={pending ? 'butter' : contract.status === 'aktif' ? 'sage' : 'gray'} dot>{pending ? 'Menunggu persetujuan' : contract.status === 'aktif' ? 'Aktif' : 'Selesai'}</Badge></div>
        <div className="text-[12px] text-ink-2 -mt-2">{contract.number}</div>
        <dl className="grid grid-cols-[110px_1fr] gap-y-2.5 text-[13.5px] m-0">
          {[['Penyewa', tenant.name], ['Pengelola', `${branch.name}`], ['Kamar', `${room.number} · Tipe ${type.name}`], ['Mulai', tglPanjang(contract.start)], ['Durasi', 'Bulanan, tanpa batas waktu'], ['Tarif / bulan', rupiah(contract.monthlyRent)], ['Biaya layanan', rupiah(contract.serviceFee) + ' / bulan'], ['Deposit', rupiah(contract.deposit)]].map(([k, v]) =>
            <Fragment key={k}><dt className="text-ink-2">{k}</dt><dd className="m-0 font-semibold">{v}</dd></Fragment>)}
        </dl>
        <div className="border-t border-line pt-3">
          <div className="font-bold text-[13.5px] mb-2">Ketentuan</div>
          <ol className="m-0 pl-5 text-[13px] text-ink-2 flex flex-col gap-1.5">{RULES.map(r => <li key={r}>{r}</li>)}</ol>
        </div>
        {contract.consent && <div className="rounded-2xl bg-[#F3EEE6] p-4 flex gap-3">
          <span className="size-10 shrink-0 rounded-full bg-[#C08A4A] text-white grid place-items-center"><BadgeCheck size={20} /></span>
          <div className="text-[12.5px] text-ink-2"><div className="font-bold text-ink text-[13.5px]">Disetujui secara digital</div>
            {tglJam(contract.consent.at)} · OTP ke {contract.consent.phone}<br />IP {contract.consent.ip} · {contract.consent.device}<br /><span className="font-mono text-[11px]">hash {contract.consent.docHash}</span></div>
        </div>}
      </Card>
      {pending ? <Card className="p-4 flex flex-col gap-3">
        <label className="flex gap-3 items-start text-[13px]"><input id="ct-agree" type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="mt-0.5 size-5 accent-[#8E3350]" /><span>Saya sudah membaca dan menyetujui seluruh isi perjanjian sewa di atas.</span></label>
        <Button block size="lg" disabled={!agree} onClick={sendOtp}><ShieldCheck size={18} />Setujui dengan OTP</Button>
      </Card> : <Button variant="outline" block onClick={() => s.toast({ title: 'PDF kontrak', body: 'Di versi produksi, PDF bertanda persetujuan diunduh dari sini.', tone: 'info' })}><Download size={17} />Unduh PDF kontrak</Button>}
    </div>
    <Modal open={otpOpen} onClose={() => setOtpOpen(false)} title="Masukkan kode OTP">
      <p className="text-[13.5px] text-ink-2 mt-0">Kode 6 digit dikirim ke <b>{tenant.phone}</b>.</p>
      <div className="flex gap-2 justify-center my-4">
        {Array.from({ length: 6 }).map((_, i) => <input key={i} ref={el => { inputs.current[i] = el }} id={`otp-${i}`} aria-label={`Digit OTP ${i + 1}`} inputMode="numeric" value={otp[i] ?? ''}
          onChange={e => setDigit(i, e.target.value)} onKeyDown={e => { if (e.key === 'Backspace' && !otp[i] && i > 0) inputs.current[i - 1]?.focus() }}
          className="size-12 text-center text-[20px] font-bold rounded-2xl border border-line focus:border-primary outline-none focus:ring-4 focus:ring-primary-soft tnum" />)}
      </div>
      {err && <div className="text-[12.5px] text-rose-ink text-center mb-2">{err}</div>}
      <Button block size="lg" disabled={otp.length < 6} onClick={verify}>Verifikasi & setujui kontrak</Button>
      <button onClick={sendOtp} className="block mx-auto mt-3 mb-2 text-[13px] font-semibold text-primary">Kirim ulang kode</button>
    </Modal>
  </MobileShell>
}
