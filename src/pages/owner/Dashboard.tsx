import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BedDouble, BellRing, ChevronRight, Clock, Receipt, TrendingUp, Wrench } from 'lucide-react'
import { useStore } from '../../store'
import { PageHeader } from '../../layouts/PanelShell'
import { Avatar, Badge, Card, SectionTitle, Stat, Table, TICKET_STATUS } from '../../components/ui'
import { addDays, blnPendek, bulanTahun, iso, num, period, relTime, rupiah, rupiahShort, tgl } from '../../lib/format'
import { inBranch, lastPeriods, maintenanceCostSeries, occupancySeries, responseHours, revenueByType, revenueSeries } from '../../lib/reports'
import type { RoomStatus, TicketCategory, TicketStatus } from '../../data/types'
import { BranchFilter } from './Layout'
import { C, ChartTip, SERIES, axisProps } from './charts'

const ROOM_COLORS: Record<RoomStatus, string> = { terisi: C.primary, kosong: C.yellow, perbaikan: C.orange, dipesan: C.blue, hold: C.magenta }
const ROOM_LABEL: Record<RoomStatus, string> = { terisi: 'Terisi', kosong: 'Kosong', perbaikan: 'Perbaikan', dipesan: 'Dipesan', hold: 'Di-hold' }
const TK_COLORS: Record<TicketStatus, string> = { selesai: C.aqua, dikerjakan: C.primary, diterima: C.blue, terkendala: C.orange, menunggu: C.magenta }
const CATS: TicketCategory[] = ['AC', 'Listrik', 'Air/Pipa', 'Furnitur', 'Internet', 'Lainnya']
const jt = (v: number) => (v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })

function Donut({ data, center, sub }: { data: { name: string; value: number; color: string }[]; center: string; sub: string }) {
  const shown = data.filter(d => d.value > 0)
  return <div className="flex flex-wrap items-center gap-6">
    <div className="relative size-44 shrink-0">
      <ResponsiveContainer><PieChart><Pie data={shown} dataKey="value" innerRadius={56} outerRadius={84} paddingAngle={2} stroke="#fff" strokeWidth={2} isAnimationActive={false}>
        {shown.map(d => <Cell key={d.name} fill={d.color} />)}</Pie><Tooltip content={<ChartTip fmt={v => `${num(v)}`} />} /></PieChart></ResponsiveContainer>
      <div className="absolute inset-0 grid place-items-center text-center pointer-events-none"><div><div className="text-[26px] font-extrabold tnum leading-none">{center}</div><div className="text-[11.5px] text-ink-2 mt-1">{sub}</div></div></div>
    </div>
    <ul className="m-0 p-0 list-none flex flex-col gap-2 min-w-36">{data.map(d => <li key={d.name} className="flex items-center gap-2 text-[13px]"><span className="size-2.5 rounded-sm" style={{ background: d.color }} /><span className="flex-1 text-ink-2">{d.name}</span><span className="font-bold tnum">{d.value}</span></li>)}</ul>
  </div>
}

export default function OwnerDashboard() {
  const s = useStore()
  const branch = s.session.ownerBranch
  const f = inBranch(branch)
  const periods = useMemo(() => lastPeriods(6), [])
  const cur = period(new Date()), prev = periods[4]
  const rooms = s.rooms.filter(f)
  const rev = useMemo(() => revenueSeries(s.journals, s.accounts, branch, periods), [s.journals, s.accounts, branch, periods])
  const occ = useMemo(() => occupancySeries(s.rooms, s.invoices, branch, periods), [s.rooms, s.invoices, branch, periods])
  const mcost = useMemo(() => maintenanceCostSeries(s.journals, branch, periods), [s.journals, branch, periods])
  const byType = useMemo(() => revenueByType(s.invoices, s.roomTypes, s.rooms, branch, cur), [s.invoices, s.roomTypes, s.rooms, branch, cur])
  const revNow = rev[5].value, revPrev = rev[4].value
  const growth = revPrev ? (revNow - revPrev) / revPrev * 100 : 0
  const occN = rooms.filter(r => r.status === 'terisi').length
  const empty = rooms.filter(r => r.status === 'kosong').length
  const tickets = s.tickets.filter(f)
  const open = tickets.filter(t => t.status !== 'selesai')
  const tkMonth = tickets.filter(t => t.createdAt.slice(0, 7) === cur)
  const tkPrevOpen = tickets.filter(t => t.createdAt.slice(0, 7) === prev).length
  const resp = tkMonth.map(responseHours).filter((x): x is number => x !== null)
  const avgResp = resp.length ? resp.reduce((a, b) => a + b, 0) / resp.length : 0
  const today = new Date().toISOString().slice(0, 10)
  const piutang = s.invoices.filter(i => f(i) && i.status === 'belum_bayar')

  const statusData = (Object.keys(ROOM_LABEL) as RoomStatus[]).map(st => ({ name: ROOM_LABEL[st], value: rooms.filter(r => r.status === st).length, color: ROOM_COLORS[st] }))
  const tkStatus = (['selesai', 'dikerjakan', 'diterima', 'terkendala', 'menunggu'] as TicketStatus[]).map(st => ({ name: TICKET_STATUS[st].label, value: tkMonth.filter(t => t.status === st).length, color: TK_COLORS[st] }))
  const tkCat = CATS.map(c => ({ cat: c, n: tkMonth.filter(t => t.category === c).length })).sort((a, b) => b.n - a.n)
  const costCat = CATS.map((c, i) => ({ name: c, value: tickets.filter(t => t.status === 'selesai' && t.doneAt?.slice(0, 7) === cur && t.category === c).reduce((a, t) => a + t.cost, 0), color: SERIES[i] }))
  const typeRows = (['VIP', 'Deluxe', 'Standard'] as const).map(n => {
    const types = s.roomTypes.filter(t => f(t) && t.name === n)
    const rs = s.rooms.filter(r => types.some(t => t.id === r.typeId))
    return { n, units: rs.length, occ: rs.filter(r => r.status === 'terisi').length, price: types.map(t => t.price), rev: byType[n] }
  })
  const branchRows = s.branches.map(b => {
    const rs = s.rooms.filter(r => r.branchId === b.id)
    return { b, occ: rs.filter(r => r.status === 'terisi').length, total: rs.length, rev: revenueSeries(s.journals, s.accounts, b.id, [cur])[0].value, open: s.tickets.filter(t => t.branchId === b.id && t.status !== 'selesai').length, ar: s.invoices.filter(i => i.branchId === b.id && i.status === 'belum_bayar').reduce((a, i) => a + i.total, 0) }
  })
  // Hal yang perlu ditindaklanjuti Penjaga di semua cabang (atau cabang terpilih)
  const outReqs = s.checkoutRequests.filter(r => f(r) && r.status === 'diajukan').sort((a, b) => a.plannedDate.localeCompare(b.plannedDate))
  const waitingCheckIn = s.tenants.filter(t => f(t) && t.status === 'calon')
  const queueWait = s.queue.filter(q => f(q) && (q.status === 'menunggu' || q.status === 'ditawarkan'))
  const soon = iso(addDays(new Date(), 7))
  const bShort = (id: string) => branch === 'all' ? `${s.branches.find(b => b.id === id)?.name.replace('Kost ', '')} · ` : ''
  const roomNo = (id: string) => s.rooms.find(r => r.id === id)?.number ?? ''
  const priority = open.filter(t => t.priority === 'Tinggi' || t.status === 'terkendala').slice(0, 4)

  return <>
    <PageHeader title="Dashboard" desc={`Ringkasan ${branch === 'all' ? 'semua cabang' : s.branches.find(b => b.id === branch)?.name} · ${bulanTahun(cur)}`} right={<div className="hidden lg:block"><BranchFilter /></div>} />
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
      <Stat highlight="lav" label="Pendapatan bulan ini" value={rupiahShort(revNow)} sub={`${growth >= 0 ? '+' : ''}${growth.toFixed(1).replace('.', ',')}% vs ${blnPendek(prev)}`} icon={<TrendingUp size={16} />} />
      <Stat label="Tingkat okupansi" value={`${Math.round(occN / rooms.length * 100)}%`} sub={`${occN} dari ${rooms.length} kamar`} tone="up" icon={<BedDouble size={16} />} />
      <Stat label="Kamar kosong" value={`${empty} kamar`} sub={`${rooms.filter(r => r.status === 'perbaikan').length} dalam perbaikan`} tone="warn" icon={<BedDouble size={16} />} />
      <Stat highlight="dark" label="Tiket maintenance aktif" value={`${open.length} tiket`} sub={`${tkMonth.length} tiket bulan ini · ${tkPrevOpen} bulan lalu`} icon={<Wrench size={16} />} />
    </div>

    <div className="grid lg:grid-cols-3 gap-5 mb-5">
      <Card className="p-5">
        <SectionTitle title="Pengajuan checkout" action={<Link to="/owner/penghuni" className="text-[13px] font-semibold text-primary">Lihat semua</Link>} className="mb-3" />
        {outReqs.length === 0 ? <p className="text-[13.5px] text-ink-2 m-0">Tidak ada pengajuan checkout.</p> : outReqs.slice(0, 5).map(r => { const t = s.tenants.find(x => x.id === r.tenantId)!
          return <Link key={r.id} to={`/owner/penghuni?proses=${r.contractId}`} className="flex items-center gap-3 py-2.5 border-t border-line first:border-0">
            <Avatar name={t.name} size={36} tone="peach" /><div className="flex-1 min-w-0"><div className="font-semibold text-[13.5px] truncate">{t.name}</div><div className="text-[12px] text-ink-2 truncate">{bShort(r.branchId)}Kamar {roomNo(t.roomId)} · keluar {tgl(r.plannedDate)}</div></div>
            {r.plannedDate <= soon ? <Badge tone="peach">Segera</Badge> : <ChevronRight size={16} className="text-ink-3 shrink-0" />}</Link> })}
      </Card>
      <Card className="p-5">
        <SectionTitle title="Menunggu check-in" action={<Link to="/owner/penghuni" className="text-[13px] font-semibold text-primary">Lihat semua</Link>} className="mb-3" />
        {waitingCheckIn.length === 0 ? <p className="text-[13.5px] text-ink-2 m-0">Tidak ada yang menunggu check-in.</p> : waitingCheckIn.slice(0, 5).map(t => { const c = s.contracts.find(x => x.tenantId === t.id && x.status !== 'selesai'); const paid = c?.status === 'aktif' && c.depositStatus === 'ditahan'
          return <Link key={t.id} to={`/owner/penghuni?checkin=${c?.id}`} className="flex items-center gap-3 py-2.5 border-t border-line first:border-0">
            <Avatar name={t.name} size={36} tone="sage" /><div className="flex-1 min-w-0"><div className="font-semibold text-[13.5px] truncate">{t.name}</div><div className="text-[12px] text-ink-2 truncate">{bShort(t.branchId)}Kamar {roomNo(t.roomId)} · masuk {tgl(t.joinedAt)}</div></div>
            <Badge tone={paid ? 'sage' : 'butter'}>{paid ? 'Siap' : 'Belum lunas'}</Badge></Link> })}
      </Card>
      <Card className="p-5">
        <SectionTitle title="Antrean kamar" action={<Link to="/owner/antrean" className="text-[13px] font-semibold text-primary">Lihat semua</Link>} className="mb-3" />
        {queueWait.length === 0 ? <p className="text-[13.5px] text-ink-2 m-0">Tidak ada antrean.</p> : <>
          <div className="flex items-center gap-2 mb-2 text-[13px] text-ink-2"><BellRing size={15} className="text-butter-ink" /><b className="text-ink">{queueWait.length}</b> orang menunggu{queueWait.some(q => q.status === 'ditawarkan') && <> · <b className="text-ink">{queueWait.filter(q => q.status === 'ditawarkan').length}</b> sudah ditawari kamar</>}</div>
          {queueWait.slice(0, 4).map(q => <Link key={q.id} to="/owner/antrean" className="flex items-center gap-3 py-2.5 border-t border-line">
            <Avatar name={q.name} size={36} tone={q.status === 'ditawarkan' ? 'sage' : 'butter'} /><div className="flex-1 min-w-0"><div className="font-semibold text-[13.5px] truncate">{q.name}</div><div className="text-[12px] text-ink-2 truncate">{bShort(q.branchId)}{s.roomTypes.find(t => t.id === q.typeId)?.name} · {q.code}</div></div>
            <Badge tone={q.status === 'ditawarkan' ? 'sage' : 'butter'}>{q.status === 'ditawarkan' ? 'Ditawari' : 'Menunggu'}</Badge></Link>)}</>}
      </Card>
    </div>

    <div className="grid lg:grid-cols-[1fr_1.6fr] gap-5 mb-5">
      <Card className="p-5"><SectionTitle title="Status kamar" className="mb-4" /><Donut data={statusData} center={`${rooms.length}`} sub="kamar" /></Card>
      <Card className="p-5">
        <SectionTitle title="Tren pendapatan 6 bulan" action={<span className="text-[12.5px] text-ink-2">Rp juta, basis akrual</span>} className="mb-2" />
        <div className="h-60"><ResponsiveContainer><BarChart data={rev.map(r => ({ ...r, label: blnPendek(r.period) }))} margin={{ top: 22, right: 4, left: -16, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={C.grid} /><XAxis dataKey="label" {...axisProps} /><YAxis {...axisProps} tickFormatter={v => jt(v)} />
          <Tooltip cursor={{ fill: '#FAF6F5' }} content={<ChartTip fmt={rupiah} />} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false}>
            {rev.map(r => <Cell key={r.period} fill={r.period === cur ? C.ink : C.primary} />)}
            <LabelList dataKey="value" position="top" formatter={(v: number) => jt(v)} style={{ fill: '#6E5463', fontSize: 12, fontWeight: 600 }} />
          </Bar></BarChart></ResponsiveContainer></div>
      </Card>
    </div>

    <div className="grid lg:grid-cols-2 gap-5 mb-5">
      <Card className="p-5">
        <SectionTitle title={`Pendapatan sewa per tipe kamar · ${blnPendek(cur)}`} className="mb-2" />
        <div className="h-44"><ResponsiveContainer><BarChart layout="vertical" data={typeRows.map(r => ({ name: r.n, value: r.rev }))} margin={{ top: 0, right: 48, left: 8, bottom: 0 }}>
          <CartesianGrid horizontal={false} stroke={C.grid} /><XAxis type="number" {...axisProps} tickFormatter={v => jt(v)} /><YAxis type="category" dataKey="name" {...axisProps} width={70} />
          <Tooltip cursor={{ fill: '#FAF6F5' }} content={<ChartTip fmt={rupiah} />} />
          <Bar dataKey="value" fill={C.primary} radius={[0, 4, 4, 0]} maxBarSize={28} isAnimationActive={false}><LabelList dataKey="value" position="right" formatter={(v: number) => jt(v) + ' jt'} style={{ fill: '#6E5463', fontSize: 12, fontWeight: 600 }} /></Bar>
        </BarChart></ResponsiveContainer></div>
        <Table className="mt-3" head={['Tipe', 'Unit', 'Terisi', 'Harga / bulan']}>
          {typeRows.map(r => <tr key={r.n}><td className="font-semibold">{r.n}</td><td>{r.units}</td><td>{r.occ} <span className="text-ink-3">({r.units ? Math.round(r.occ / r.units * 100) : 0}%)</span></td><td>{r.price.length > 1 ? `${rupiahShort(Math.min(...r.price))} – ${rupiahShort(Math.max(...r.price))}` : rupiahShort(r.price[0] ?? 0)}</td></tr>)}
        </Table>
      </Card>
      <Card className="p-5">
        <SectionTitle title="Tren okupansi 6 bulan" action={<span className="text-[12.5px] text-ink-2">% kamar ditagih</span>} className="mb-2" />
        <div className="h-60"><ResponsiveContainer><LineChart data={occ.map(o => ({ ...o, label: blnPendek(o.period) }))} margin={{ top: 22, right: 16, left: -20, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={C.grid} /><XAxis dataKey="label" {...axisProps} /><YAxis {...axisProps} domain={[(m: number) => Math.max(0, Math.floor(m / 10) * 10 - 10), 100]} tickFormatter={v => v + '%'} />
          <Tooltip content={<ChartTip fmt={v => v + '%'} />} />
          <Line dataKey="pct" stroke={C.primary} strokeWidth={2} dot={{ r: 4, fill: C.primary, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false}>
            <LabelList dataKey="pct" position="top" formatter={(v: number) => v + '%'} style={{ fill: '#6E5463', fontSize: 12, fontWeight: 600 }} />
          </Line></LineChart></ResponsiveContainer></div>
        {branch === 'all' && <Table className="mt-3" head={['Cabang', 'Okupansi', 'Pendapatan', 'Piutang', 'Tiket aktif']}>
          {branchRows.map(r => <tr key={r.b.id}><td className="font-semibold">{r.b.name}</td><td>{Math.round(r.occ / r.total * 100)}%</td><td>{rupiahShort(r.rev)}</td><td>{rupiahShort(r.ar)}</td><td>{r.open}</td></tr>)}
        </Table>}
      </Card>
    </div>

    <SectionTitle title="Tiket & perbaikan" className="mb-3" />
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
      <Stat label="Total tiket bulan ini" value={tkMonth.length} icon={<Wrench size={16} />} />
      <Stat label="Selesai" value={tkMonth.filter(t => t.status === 'selesai').length} tone="up" sub={`${tkMonth.length ? Math.round(tkMonth.filter(t => t.status === 'selesai').length / tkMonth.length * 100) : 0}% tuntas`} />
      <Stat label="Dalam proses" value={tkMonth.filter(t => t.status !== 'selesai').length} tone="warn" sub={`${open.filter(t => t.status === 'terkendala').length} terkendala`} />
      <Stat label="Rata-rata respon" value={`${avgResp.toFixed(1).replace('.', ',')} jam`} sub="dari laporan ke diterima" icon={<Clock size={16} />} />
    </div>
    <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5 mb-5">
      <Card className="p-5">
        <SectionTitle title={`Tiket per kategori · ${blnPendek(cur)}`} className="mb-2" />
        <div className="h-60"><ResponsiveContainer><BarChart data={tkCat} margin={{ top: 22, right: 4, left: -24, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={C.grid} /><XAxis dataKey="cat" {...axisProps} /><YAxis {...axisProps} allowDecimals={false} />
          <Tooltip cursor={{ fill: '#FAF6F5' }} content={<ChartTip fmt={v => `${v} tiket`} />} />
          <Bar dataKey="n" fill={C.primary} radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false}><LabelList dataKey="n" position="top" style={{ fill: '#6E5463', fontSize: 12, fontWeight: 600 }} /></Bar>
        </BarChart></ResponsiveContainer></div>
      </Card>
      <div className="flex flex-col gap-5">
        <Card className="p-5"><SectionTitle title="Status tiket bulan ini" className="mb-3" /><Donut data={tkStatus} center={`${tkMonth.length}`} sub="tiket" /></Card>
        <Card className="p-5"><SectionTitle title="Prioritas perlu tindakan" className="mb-2" />
          {priority.length === 0 ? <p className="text-[13px] text-ink-2 m-0">Tidak ada.</p> : priority.map(t => <div key={t.id} className="flex items-start gap-3 py-2 border-t border-line first:border-0 text-[13px]">
            <span className="size-2 rounded-full bg-rose-ink mt-1.5 shrink-0" /><span className="flex-1"><b>{s.branches.find(b => b.id === t.branchId)?.name.replace('Kost ', '')} · Kamar {s.rooms.find(r => r.id === t.roomId)?.number}</b> {t.title} <span className="text-ink-3">· {relTime(t.createdAt)}</span></span><Badge tone={TICKET_STATUS[t.status].tone}>{TICKET_STATUS[t.status].label}</Badge></div>)}
        </Card>
      </div>
    </div>

    <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5 mb-5">
      <Card className="p-5">
        <SectionTitle title="Biaya maintenance 6 bulan" action={<span className="text-[12.5px] text-ink-2">Rp ribu</span>} className="mb-2" />
        <div className="h-60"><ResponsiveContainer><LineChart data={mcost.map(m => ({ ...m, label: blnPendek(m.period) }))} margin={{ top: 22, right: 16, left: -8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={C.grid} /><XAxis dataKey="label" {...axisProps} /><YAxis {...axisProps} tickFormatter={v => num(Math.round(v / 1000))} />
          <Tooltip content={<ChartTip fmt={rupiah} />} />
          <Line dataKey="value" stroke={C.orange} strokeWidth={2} dot={{ r: 4, fill: C.orange, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false}>
            <LabelList dataKey="value" position="top" formatter={(v: number) => num(Math.round(v / 1000))} style={{ fill: '#6E5463', fontSize: 12, fontWeight: 600 }} />
          </Line></LineChart></ResponsiveContainer></div>
        <div className="font-bold text-[14px] mt-4 mb-1">Jadwal perawatan preventif</div>
        <Table head={['Area', 'Jenis perawatan', 'Jadwal berikutnya']}>
          {[['Seluruh AC', 'Cuci & isi freon', 12], ['Tandon air', 'Pembersihan tandon', 18], ['Panel listrik', 'Pemeriksaan rutin', 24], ['Pompa air', 'Servis & ganti seal', 33]].map(([a, j, d]) => <tr key={a as string}><td className="font-semibold">{a}</td><td>{j}</td><td>{tgl(new Date(Date.now() + (d as number) * 864e5))}</td></tr>)}
        </Table>
      </Card>
      <Card className="p-5">
        <SectionTitle title={`Biaya per kategori · ${blnPendek(cur)}`} className="mb-3" />
        <Donut data={costCat.map(c => ({ ...c, value: Math.round(c.value / 1000) }))} center={rupiahShort(costCat.reduce((a, c) => a + c.value, 0)).replace('Rp ', '')} sub="total (Rp)" />
        <p className="text-[12px] text-ink-3 mt-3 mb-0">Angka legenda dalam ribu rupiah. Diambil dari jurnal beban perbaikan per kategori.</p>
        <div className="mt-5 rounded-2xl bg-mist p-4 flex items-center gap-3"><Receipt size={18} className="text-primary" /><div className="text-[13px]"><b>Piutang berjalan {rupiah(piutang.reduce((a, i) => a + i.total, 0))}</b><br /><span className="text-ink-2">{piutang.length} invoice · {piutang.filter(i => i.dueDate < today).length} lewat jatuh tempo</span></div></div>
      </Card>
    </div>
  </>
}
