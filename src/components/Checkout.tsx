import { useEffect, useState } from 'react'
import { Check, ChevronRight, Copy, Loader2, ShieldCheck, Smartphone, Timer } from 'lucide-react'
import type { PayMethod } from '../data/types'
import { rupiah, tglJam } from '../lib/format'
import { paperIdFee } from '../lib/ledger'
import { QrArt } from './art'
import { Button, Card, cn } from './ui'

const GROUPS: { title: string; items: { m: PayMethod; label: string; sub: string; color: string }[] }[] = [
  { title: 'QRIS', items: [{ m: 'QRIS', label: 'QRIS', sub: 'Scan dari aplikasi bank atau e-wallet apa pun', color: 'bg-ink text-white' }] },
  { title: 'Virtual Account', items: [
    { m: 'Virtual Account BCA', label: 'BCA Virtual Account', sub: 'Transfer via m-BCA, KlikBCA, ATM', color: 'bg-[#0060AF] text-white' },
    { m: 'Virtual Account Mandiri', label: 'Mandiri Virtual Account', sub: 'Livin\' by Mandiri, ATM', color: 'bg-[#F2B84B] text-ink' },
    { m: 'Virtual Account BNI', label: 'BNI Virtual Account', sub: 'BNI Mobile, ATM', color: 'bg-[#F37021] text-white' },
  ] },
  { title: 'E-wallet', items: [
    { m: 'OVO', label: 'OVO', sub: 'Notifikasi dikirim ke aplikasi OVO', color: 'bg-[#4C3494] text-white' },
    { m: 'DANA', label: 'DANA', sub: 'Diarahkan ke aplikasi DANA', color: 'bg-[#118EEA] text-white' },
    { m: 'ShopeePay', label: 'ShopeePay', sub: 'Diarahkan ke aplikasi Shopee', color: 'bg-[#EE4D2D] text-white' },
  ] },
]

function Countdown({ until }: { until: string }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const ms = Math.max(0, new Date(until).getTime() - now)
  const h = Math.floor(ms / 3600e3), m = Math.floor(ms % 3600e3 / 60e3), s = Math.floor(ms % 60e3 / 1e3)
  return <span className="tnum">{String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</span>
}

export default function Checkout({ amount, reference, merchant, items, expiresAt, onPaid }: {
  amount: number; reference: string; merchant: string; items: { desc: string; amount: number }[]; expiresAt?: string; onPaid: (m: PayMethod) => void
}) {
  const [method, setMethod] = useState<PayMethod | null>(null)
  const [stage, setStage] = useState<'choose' | 'pay' | 'processing' | 'done'>('choose')
  const [copied, setCopied] = useState(false)
  const va = method?.includes('BCA') ? '70012' : method?.includes('Mandiri') ? '88608' : '98829'
  const vaNo = `${va} ${reference.replace(/\D/g, '').padStart(6, '0').slice(-6)} 0812`

  const simulate = () => {
    setStage('processing')
    setTimeout(() => { setStage('done'); setTimeout(() => onPaid(method!), 1100) }, 1500)
  }

  return <div className="flex flex-col gap-4">
    <Card className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#2D6BE4] bg-[#EAF1FF] rounded-full px-2.5 py-1"><ShieldCheck size={13} />Paper.id · Mode simulasi</span>
        {expiresAt && <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-peach-ink"><Timer size={13} />Bayar dalam <Countdown until={expiresAt} /></span>}
      </div>
      <div>
        <div className="text-[12.5px] text-ink-2">{merchant} · {reference}</div>
        <div className="text-[30px] font-extrabold tracking-tight tnum">{rupiah(amount)}</div>
      </div>
      <div className="flex flex-col gap-1.5 border-t border-dashed border-line pt-3">
        {items.map((it, i) => <div key={i} className="flex justify-between gap-3 text-[13px]"><span className="text-ink-2">{it.desc}</span><span className={cn('tnum font-medium whitespace-nowrap', it.amount < 0 && 'text-sage-ink')}>{rupiah(it.amount)}</span></div>)}
      </div>
      {expiresAt && <div className="text-[12px] text-ink-3">Batas bayar {tglJam(expiresAt)}</div>}
    </Card>

    {stage === 'choose' && <div className="flex flex-col gap-4">
      {GROUPS.map(g => <div key={g.title} className="flex flex-col gap-2">
        <div className="text-[13px] font-bold text-ink-2 px-1">{g.title}</div>
        <Card className="divide-y divide-line overflow-hidden">
          {g.items.map(it => <button key={it.m} onClick={() => { setMethod(it.m); setStage('pay') }} className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-mist">
            <span className={cn('h-8 min-w-12 px-2 rounded-lg grid place-items-center text-[11px] font-extrabold', it.color)}>{it.label.split(' ')[0]}</span>
            <span className="flex-1 min-w-0"><span className="block text-[14px] font-semibold">{it.label}</span><span className="block text-[12px] text-ink-2 truncate">{it.sub}</span></span>
            <ChevronRight size={18} className="text-ink-3" />
          </button>)}
        </Card>
      </div>)}
    </div>}

    {stage !== 'choose' && method && <Card className="p-5 flex flex-col items-center gap-4 text-center animate-pop">
      {stage === 'done' ? <>
        <span className="size-16 rounded-full bg-sage text-sage-ink grid place-items-center"><Check size={32} strokeWidth={3} /></span>
        <div><div className="font-bold text-[17px]">Pembayaran berhasil</div><div className="text-[13px] text-ink-2">Webhook Paper.id diterima, status diperbarui otomatis.</div></div>
      </> : stage === 'processing' ? <>
        <Loader2 size={40} className="animate-spin text-primary" />
        <div><div className="font-bold">Menunggu konfirmasi Paper.id…</div><div className="text-[13px] text-ink-2">Biasanya hanya beberapa detik.</div></div>
      </> : <>
        <div className="text-[14px] font-bold">{method}</div>
        {method === 'QRIS' && <div className="p-3 rounded-2xl border border-line"><QrArt seed={reference + amount} size={190} /></div>}
        {method.startsWith('Virtual') && <div className="w-full flex flex-col gap-2">
          <div className="text-[12.5px] text-ink-2">Nomor Virtual Account</div>
          <div className="flex items-center justify-center gap-2 text-[22px] font-extrabold tnum tracking-wide">{vaNo}
            <button onClick={() => { navigator.clipboard?.writeText(vaNo.replace(/\s/g, '')).catch(() => {}); setCopied(true) }} aria-label="Salin nomor VA" className="size-9 rounded-full bg-mist grid place-items-center text-ink-2">{copied ? <Check size={16} /> : <Copy size={16} />}</button>
          </div>
          <ol className="text-left text-[12.5px] text-ink-2 m-0 pl-5 flex flex-col gap-1"><li>Buka m-banking, pilih Transfer ke Virtual Account.</li><li>Masukkan nomor di atas, nominal otomatis muncul.</li><li>Konfirmasi dengan PIN. Status lunas langsung terupdate.</li></ol>
        </div>}
        {['OVO', 'DANA', 'ShopeePay'].includes(method) && <div className="flex flex-col items-center gap-2 text-[13px] text-ink-2"><Smartphone size={36} className="text-primary" />Permintaan pembayaran dikirim ke aplikasi {method}. Buka aplikasi untuk menyetujui.</div>}
        <div className="text-[12px] text-ink-3">Fee {method} (contoh): {rupiah(paperIdFee(method, amount))} · dicatat otomatis sebagai beban</div>
        <div className="w-full flex flex-col gap-2">
          <Button block size="lg" onClick={simulate}>Simulasikan pembayaran berhasil</Button>
          <Button block variant="ghost" onClick={() => setStage('choose')}>Ganti metode</Button>
        </div>
      </>}
    </Card>}
  </div>
}
