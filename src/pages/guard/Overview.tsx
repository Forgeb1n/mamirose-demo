import { Link } from 'react-router-dom'
import { AlertTriangle, BedDouble, ChevronRight, Receipt, UserCheck, Wrench } from 'lucide-react'
import { PageHeader } from '../../layouts/PanelShell'
import { Avatar, Badge, Card, ROOM_STATUS, SectionTitle, Stat, TICKET_STATUS } from '../../components/ui'
import { addDays, iso, period, relTime, rupiah, tgl, tglPanjang } from '../../lib/format'
import { useGuard } from './Layout'

export default function GuardOverview() {
  const { s, branchId, branch, me } = useGuard()
  const rooms = s.rooms.filter(r => r.branchId === branchId)
  const occ = rooms.filter(r => r.status === 'terisi').length
  const pend = s.bookings.filter(b => b.branchId === branchId && b.status === 'dp_lunas' && b.registration)
  const tickets = s.tickets.filter(t => t.branchId === branchId && t.status !== 'selesai').sort((a, b) => (a.priority === 'Tinggi' ? -1 : 1) - (b.priority === 'Tinggi' ? -1 : 1) || a.createdAt.localeCompare(b.createdAt))
  const p = period(new Date()), today = new Date().toISOString().slice(0, 10)
  const unpaid = s.invoices.filter(i => i.branchId === branchId && i.status === 'belum_bayar')
  const late = unpaid.filter(i => i.dueDate < today)
  const outReqs = s.checkoutRequests.filter(r => r.branchId === branchId && r.status === 'diajukan').sort((a, b) => a.plannedDate.localeCompare(b.plannedDate))
  const waitingCheckIn = s.tenants.filter(t => t.branchId === branchId && t.status === 'calon')
  const soon = iso(addDays(new Date(), 7))
  const h = new Date().getHours()
  const greet = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 19 ? 'Selamat sore' : 'Selamat malam'
  const name = (id: string) => s.tenants.find(t => t.id === id)?.name ?? ''
  const roomNo = (id: string) => s.rooms.find(r => r.id === id)?.number ?? ''

  return <>
    <PageHeader title={`${greet}, ${me.name.split(' ').slice(0, 2).join(' ')}`} desc={`${branch.name} · ${branch.address} · ${tglPanjang(new Date())}`} />
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      <Stat highlight="lav" label="Okupansi" value={`${Math.round(occ / rooms.length * 100)}%`} sub={`${occ} dari ${rooms.length} kamar terisi`} icon={<BedDouble size={16} />} />
      <Stat label="Pendaftaran menunggu" value={pend.length} sub={pend.length ? 'Perlu diverifikasi' : 'Semua sudah diproses'} tone={pend.length ? 'warn' : 'up'} icon={<UserCheck size={16} />} />
      <Stat label="Tiket aktif" value={tickets.length} sub={`${tickets.filter(t => t.priority === 'Tinggi').length} prioritas tinggi`} tone="warn" icon={<Wrench size={16} />} />
      <Stat highlight="dark" label={`Tagihan belum dibayar`} value={unpaid.length} sub={`${rupiah(unpaid.reduce((a, i) => a + i.total, 0))} · ${late.length} terlambat`} icon={<Receipt size={16} />} />
    </div>
    <div className="grid lg:grid-cols-[1.3fr_1fr] gap-5">
      <div className="flex flex-col gap-5">
        <Card className="p-5">
          <SectionTitle title="Pendaftaran menunggu verifikasi" action={<Link to="/penjaga/pendaftaran" className="text-[13px] font-semibold text-primary">Lihat semua</Link>} className="mb-3" />
          {pend.length === 0 ? <p className="text-[13.5px] text-ink-2 m-0">Tidak ada pendaftaran baru.</p> : pend.map(b => <Link key={b.id} to="/penjaga/pendaftaran" className="flex items-center gap-3 py-3 border-t border-line first:border-0">
            <Avatar name={b.name} size={40} tone="butter" /><div className="flex-1 min-w-0"><div className="font-semibold text-[14px]">{b.name}</div><div className="text-[12.5px] text-ink-2">Kamar {roomNo(b.roomId)} · DP {rupiah(b.dpAmount)} lunas · {relTime(b.registration!.submittedAt)}</div></div><ChevronRight size={18} className="text-ink-3" /></Link>)}
        </Card>
        <Card className="p-5">
          <SectionTitle title="Pengajuan checkout" action={<Link to="/penjaga/penghuni" className="text-[13px] font-semibold text-primary">Lihat semua</Link>} className="mb-3" />
          {outReqs.length === 0 ? <p className="text-[13.5px] text-ink-2 m-0">Tidak ada penghuni yang mengajukan checkout.</p> : outReqs.map(r => { const t = s.tenants.find(x => x.id === r.tenantId)!, urgent = r.plannedDate <= soon
            return <Link key={r.id} to={`/penjaga/penghuni?proses=${r.contractId}`} className="flex items-center gap-3 py-3 border-t border-line first:border-0">
              <Avatar name={t.name} size={40} tone="peach" /><div className="flex-1 min-w-0"><div className="font-semibold text-[14px]">{t.name}</div><div className="text-[12.5px] text-ink-2">Kamar {roomNo(t.roomId)} · keluar {tgl(r.plannedDate)}</div><div className="text-[12.5px] text-ink-2 break-words">Alasan: {r.reason}</div></div>
              {urgent ? <Badge tone="peach">Segera</Badge> : <Badge tone="gray">Dijadwalkan</Badge>}<ChevronRight size={18} className="text-ink-3 shrink-0" /></Link> })}
        </Card>
        {waitingCheckIn.length > 0 && <Card className="p-5">
          <SectionTitle title="Menunggu check-in" action={<Link to="/penjaga/penghuni" className="text-[13px] font-semibold text-primary">Lihat semua</Link>} className="mb-3" />
          {waitingCheckIn.map(t => { const c = s.contracts.find(x => x.tenantId === t.id && x.status !== 'selesai'); const paid = c?.status === 'aktif' && c.depositStatus === 'ditahan'
            return <Link key={t.id} to={`/penjaga/penghuni?checkin=${c?.id}`} className="flex items-center gap-3 py-3 border-t border-line first:border-0">
              <Avatar name={t.name} size={40} tone="sage" /><div className="flex-1 min-w-0"><div className="font-semibold text-[14px]">{t.name}</div><div className="text-[12.5px] text-ink-2">Kamar {roomNo(t.roomId)} · masuk {tgl(t.joinedAt)}</div></div>
              <Badge tone={paid ? 'sage' : 'butter'}>{paid ? 'Siap check-in' : 'Belum lunas'}</Badge><ChevronRight size={18} className="text-ink-3 shrink-0" /></Link> })}
        </Card>}
        <Card className="p-5">
          <SectionTitle title="Tiket perlu tindakan" action={<Link to="/penjaga/tiket" className="text-[13px] font-semibold text-primary">Kelola tiket</Link>} className="mb-3" />
          {tickets.slice(0, 6).map(t => <div key={t.id} className="flex items-center gap-3 py-3 border-t border-line first:border-0">
            <span className={`size-2.5 rounded-full shrink-0 ${t.priority === 'Tinggi' ? 'bg-rose-ink' : t.priority === 'Sedang' ? 'bg-[#F0A982]' : 'bg-ink-3'}`} />
            <div className="flex-1 min-w-0"><div className="font-semibold text-[14px] truncate"><span className="text-ink-2 font-medium">Kamar {roomNo(t.roomId)}</span> · {t.title}</div><div className="text-[12.5px] text-ink-2">{t.number} · {t.category} · {relTime(t.createdAt)}</div></div>
            <Badge tone={TICKET_STATUS[t.status].tone}>{TICKET_STATUS[t.status].label}</Badge>
          </div>)}
        </Card>
      </div>
      <div className="flex flex-col gap-5">
        <Card className="p-5">
          <SectionTitle title="Status kamar" action={<Link to="/penjaga/kamar" className="text-[13px] font-semibold text-primary">Denah</Link>} className="mb-4" />
          <div className="flex h-3 rounded-full overflow-hidden mb-4">{(['terisi', 'dipesan', 'hold', 'kosong', 'perbaikan'] as const).map(st => { const n = rooms.filter(r => r.status === st).length; return n ? <span key={st} className={ROOM_STATUS[st].swatch.split(' ')[0]} style={{ width: `${n / rooms.length * 100}%` }} /> : null })}</div>
          <div className="grid grid-cols-2 gap-2">{(['terisi', 'kosong', 'dipesan', 'hold', 'perbaikan'] as const).map(st => <div key={st} className="flex items-center justify-between rounded-2xl bg-mist px-3 py-2.5"><Badge tone={ROOM_STATUS[st].tone} dot>{ROOM_STATUS[st].label}</Badge><span className="font-bold tnum">{rooms.filter(r => r.status === st).length}</span></div>)}</div>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Tagihan terlambat" action={<Link to="/penjaga/tagihan" className="text-[13px] font-semibold text-primary">Tagihan</Link>} className="mb-3" />
          {late.length === 0 ? <p className="text-[13.5px] text-ink-2 m-0">Tidak ada tagihan terlambat.</p> : late.slice(0, 5).map(i => <div key={i.id} className="flex items-center gap-3 py-2.5 border-t border-line first:border-0">
            <AlertTriangle size={16} className="text-rose-ink shrink-0" /><div className="flex-1 min-w-0"><div className="text-[13.5px] font-semibold truncate">{name(i.tenantId)}</div><div className="text-[12px] text-ink-2">{i.number} · jatuh tempo {tglPanjang(i.dueDate)}</div></div><span className="text-[13px] font-bold tnum">{rupiah(i.total)}</span></div>)}
        </Card>
        <Card className="p-5">
          <SectionTitle title="Jadwal shift hari ini" className="mb-3" />
          {s.staff.filter(g => g.branchId === branchId).map(g => <div key={g.id} className="flex items-center gap-3 py-2.5 border-t border-line first:border-0">
            <Avatar name={g.name} size={36} tone={g.id === me.id ? 'lav' : 'gray'} /><div className="flex-1"><div className="text-[13.5px] font-semibold">{g.name}</div><div className="text-[12px] text-ink-2">{g.shift} · {g.hours}</div></div>{g.id === me.id && <Badge tone="sage" dot>Bertugas</Badge>}</div>)}
        </Card>
      </div>
    </div>
    <div className="hidden">{p}</div>
  </>
}
