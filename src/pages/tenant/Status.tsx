import { Link, useNavigate } from 'react-router-dom'
import { BellRing, Check, Clock, Search, ShieldCheck, Smartphone, X } from 'lucide-react'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { RoomArt } from '../../components/art'
import { Badge, Button, Card, cn } from '../../components/ui'
import { relTime, rupiah, tglJam, tglPanjang } from '../../lib/format'
import { useStore } from '../../store'
import { STEPS, progressOf } from '../../lib/progress'

/** Beranda untuk akun yang belum check-in: menampilkan tahap pendaftaran, antrean, dan notifikasi. */
export default function CandidateStatus() {
  const s = useStore()
  const nav = useNavigate()
  const p = progressOf(s, s.session.userId!)!
  const { booking: b, contract, invoice, current, failed, queue } = p
  const t = b && s.roomTypes.find(x => x.id === b.typeId), br = b && s.branches.find(x => x.id === b.branchId), room = b && s.rooms.find(r => r.id === b.roomId)
  const notes = s.outbox.filter(o => o.userId === p.user.id && o.channel === 'push').slice(0, 6)
  const first = p.user.name.split(' ')[0]

  const cta = !b || (b.status === 'ditolak') ? { label: 'Cari kamar', go: () => nav('/cari') }
    : b.status === 'menunggu_bayar' ? { label: `Bayar DP ${rupiah(b.dpAmount)}`, go: () => nav(`/cari/bayar/${b.id}`) }
    : b.status === 'dp_lunas' && !b.registration ? { label: 'Lengkapi data diri', go: () => nav(`/cari/daftar/${b.id}`) }
    : contract?.status === 'menunggu_persetujuan' ? { label: 'Buka kontrak & setujui', go: () => nav('/penghuni/kontrak') }
    : invoice ? { label: `Bayar pelunasan ${rupiah(invoice.total)}`, go: () => nav(`/penghuni/bayar/${invoice.id}`) } : null

  return <MobileShell nav="auto">
    <TopBar title="Status pendaftaran" />
    <div className="px-5 flex flex-col gap-4 pb-6">
      <div className="text-[13px] text-ink-2">Halo, <b className="text-ink">{first}</b>. Pantau tahap Anda sampai check-in di sini.</div>

      <section aria-label="Notifikasi" className="flex flex-col gap-2">
        <h2 className="text-[16px] font-bold m-0 flex items-center gap-2"><BellRing size={16} className="text-butter-ink" />Notifikasi</h2>
        <Card className="divide-y divide-line">
          {notes.length === 0 && <div className="p-4 text-[13px] text-ink-2">Belum ada notifikasi. Info persetujuan, kamar yang Anda minati, dan pembayaran akan muncul di sini dan dikirim lewat email.</div>}
          {notes.map(o => <div key={o.id} className="p-4 flex gap-3 items-start"><span className="size-9 shrink-0 rounded-full bg-primary-soft grid place-items-center"><img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="Mami Rose" className="w-5 h-auto" /></span>
            <div className="flex-1 min-w-0 text-[13px]"><div className="font-semibold">{o.title}</div><div className="text-ink-2">{o.body}</div></div><span className="text-[11.5px] text-ink-3 shrink-0">{relTime(o.createdAt)}</span></div>)}
        </Card>
      </section>

      <Card className={cn('p-5 flex flex-col gap-3', failed && 'bg-rose/40 border-transparent')}>
        <div className="flex items-center justify-between"><span className="text-[12.5px] font-semibold text-ink-2">Tahap Anda saat ini</span>{!failed && b && <Badge tone="butter" dot>{Math.min(current + 1, 7)} dari 7</Badge>}</div>
        <div className="text-[20px] font-extrabold leading-tight">{p.title}</div>
        <div className="text-[13px] text-ink-2">{p.hint}</div>
        {cta && <Button size="lg" block onClick={cta.go}>{cta.label}</Button>}
      </Card>

      {b && t && br && room && <Card className="p-3 flex gap-3 items-center">
        <RoomArt type={t.name} className="w-20 h-auto rounded-2xl shrink-0" />
        <div className="min-w-0 flex-1"><div className="font-bold text-[14.5px]">Kamar {t.name} · {room.number}</div><div className="text-[12px] text-ink-2">{br.name} · masuk {tglPanjang(b.moveIn)}</div><div className="mt-1 flex items-center gap-2"><Badge tone={b.status === 'ditolak' ? 'rose' : 'lav'}>{b.code}</Badge><span className="text-[11.5px] text-ink-3 tnum">DP {rupiah(b.dpAmount)}</span></div></div>
      </Card>}

      {(b || p.tenant) && <Card className="p-5">
        <div className="font-bold text-[14.5px] mb-3">Perjalanan menuju penghuni</div>
        <ol className="m-0 p-0 list-none flex flex-col">
          {STEPS.map((st, i) => {
            const state = i === 0 || i < current ? 'done' : i === current ? (failed ? 'fail' : 'now') : 'todo'
            const sub = state === 'fail' ? (b?.rejectReason ?? 'Ditolak')
              : state === 'now' ? 'Sedang berjalan'
              : state === 'todo' ? 'Belum dimulai'
              : i === 0 ? `Dibuat ${tglPanjang(p.user.createdAt)}`
              : i === 1 ? (b?.paidAt ? `${rupiah(b.dpAmount)} via ${b.payMethod}` : 'Selesai')
              : i === 2 ? (b?.registration ? `Dikirim ${tglJam(b.registration.submittedAt)}` : 'Selesai')
              : i === 3 ? 'Disetujui Penjaga Kost'
              : i === 4 ? (contract?.consent ? `Disetujui ${tglJam(contract.consent.at)}` : 'Selesai')
              : i === 5 ? 'Lunas, deposit ditahan'
              : p.tenant?.checkedInAt ? `Check-in ${tglJam(p.tenant.checkedInAt)}` : 'Selesai'
            const last = i === STEPS.length - 1
            return <li key={st.key} className="relative min-h-16 pl-12 flex flex-col justify-center">
              <span className={cn('absolute left-0 top-1/2 -translate-y-1/2 size-9 rounded-full grid place-items-center z-10', state === 'done' ? 'bg-primary text-white' : state === 'now' ? 'bg-butter text-butter-ink' : state === 'fail' ? 'bg-rose text-rose-ink' : 'bg-mist text-ink-3 border border-line')}>
                {state === 'done' ? <Check size={17} strokeWidth={3} /> : state === 'fail' ? <X size={17} /> : state === 'now' ? <Clock size={16} /> : <span className="text-[13px] font-bold">{i + 1}</span>}</span>
              {!last && <span aria-hidden className={cn('absolute left-[17px] w-0.5 rounded-full', state === 'done' ? 'bg-primary' : 'bg-line')} style={{ top: 'calc(50% + 22px)', height: 'calc(100% - 44px)' }} />}
              <div className={cn('font-semibold text-[14px] leading-tight', state === 'todo' && 'text-ink-3')}>{st.label}</div>
              <div className={cn('text-[12.5px] leading-snug mt-0.5', state === 'fail' ? 'text-rose-ink' : state === 'todo' ? 'text-ink-3' : 'text-ink-2')}>{sub}</div>
            </li> })}
        </ol>
      </Card>}

      {queue.filter(q => q.status === 'menunggu').map(q => { const qt = s.roomTypes.find(x => x.id === q.typeId)!, qb = s.branches.find(x => x.id === q.branchId)!
        const avail = s.rooms.filter(r => r.typeId === q.typeId && r.status === 'kosong').length
        return <Card key={q.id} className={cn('p-4 flex flex-col gap-2', avail > 0 && 'bg-sage/40 border-transparent')}>
          <div className="flex items-center gap-2 font-bold text-[14.5px]"><BellRing size={16} className="text-butter-ink" />Minat kamar {qt.name}</div>
          <div className="text-[12.5px] text-ink-2">{qb.name} · {qb.area}</div>
          {avail > 0 ? <>
            <div className="text-[13px]">Ada <b>{avail}</b> kamar kosong. Kamar tidak ditahan, siapa yang bayar DP lebih dulu yang dapat.</div>
            <Link to={`/cari/booking/${qt.id}`}><Button block>Booking sekarang</Button></Link></>
            : <div className="text-[12.5px] text-ink-2">Anda akan dikabari lewat aplikasi dan email begitu ada kamar kosong.</div>}
          <button onClick={() => s.cancelQueue(q.id)} className="self-start text-[12.5px] font-semibold text-rose-ink">Hapus dari daftar minat</button>
        </Card> })}

      {!b && !p.tenant && queue.length === 0 && <Card className="p-5 flex flex-col items-center gap-3 text-center"><span className="size-12 rounded-full bg-primary-soft text-primary grid place-items-center"><Search size={20} /></span><div className="font-bold">Belum ada booking</div><div className="text-[13px] text-ink-2">Pilih kamar di katalog, bayar DP, dan statusnya akan muncul di sini.</div><Link to="/cari"><Button>Lihat katalog</Button></Link></Card>}

      {b?.status === 'dp_lunas' && b.registration && <Card className="p-4 flex flex-col gap-3 bg-sky/50 border-transparent">
        <div className="flex gap-2 text-[13px]"><ShieldCheck size={18} className="text-sky-ink shrink-0" /><span><b>Langkah demo:</b> buka sebagai Penjaga {br?.name} untuk menyetujui pendaftaran ini.</span></div>
        <Button variant="dark" onClick={() => { s.setRole('penjaga'); s.setGuardBranch(b.branchId); nav('/penjaga/pendaftaran') }}>Buka sebagai Penjaga Kost</Button>
      </Card>}
      {p.tenant && !invoice && contract?.status === 'aktif' && <Card className="p-4 flex flex-col gap-3 bg-sky/50 border-transparent">
        <div className="flex gap-2 text-[13px]"><ShieldCheck size={18} className="text-sky-ink shrink-0" /><span><b>Langkah demo:</b> Penjaga melakukan check-in dari menu Penghuni. Setelah itu menu penghuni penuh terbuka di akun ini.</span></div>
        <Button variant="dark" onClick={() => { s.setRole('penjaga'); s.setGuardBranch(p.tenant!.branchId); nav('/penjaga/penghuni') }}>Buka sebagai Penjaga Kost</Button>
      </Card>}

      <div className="flex items-center gap-2 text-[12px] text-ink-3"><Smartphone size={14} />Notifikasi juga dikirim ke email Anda.</div>
    </div>
  </MobileShell>
}
