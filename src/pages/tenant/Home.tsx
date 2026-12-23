import { Link, useNavigate } from 'react-router-dom'
import { amountDue, feedbackState, isOpenCheckout } from '../../data/types'
import { CircleHelp, ArrowLeftRight, MessageSquareWarning, Bell, ChevronRight, FileSignature, DoorOpen, MessageCircle, Megaphone, Phone, Receipt, ShieldCheck, Wrench } from 'lucide-react'
import { MobileShell } from '../../layouts/MobileShell'
import { RoomArt } from '../../components/art'
import { Avatar, Badge, Button, Card, TICKET_STATUS } from '../../components/ui'
import { relTime, rupiah, tglPanjang } from '../../lib/format'
import { onDuty, useTenant, waLink } from './shared'

export default function TenantHome() {
  const nav = useNavigate()
  const { s, tenant, room, type, branch, contract, invoices, tickets, guards, announcements, unread } = useTenant()
  const unpaid = invoices.filter(i => i.status === 'belum_bayar').sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const next = unpaid[0]
  const overdue = next && next.dueDate < new Date().toISOString().slice(0, 10)
  const guard = onDuty(guards)
  const checkoutReq = s.checkoutRequests.find(r => r.tenantId === tenant.id && isOpenCheckout(r))
  const first = tenant.name.split(' ')[0]

  return <MobileShell nav="auto">
    <div className="px-5 pt-6 flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Avatar name={tenant.name} size={46} />
        <div className="flex-1 min-w-0"><div className="text-[12.5px] text-ink-2">Selamat datang,</div><div className="font-bold text-[17px] truncate">Halo, {first}</div></div>
        <Link to="/penghuni/panduan" className="size-11 rounded-full bg-white border border-line grid place-items-center" aria-label="Panduan"><CircleHelp size={19} /></Link>
        <Link to="/penghuni/info" className="size-11 rounded-full bg-white border border-line grid place-items-center relative" aria-label={`Pengumuman${unread.length ? `, ${unread.length} baru` : ''}`}><Bell size={19} />{unread.length > 0 && <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-ink text-white text-[11px] font-bold grid place-items-center">{unread.length}</span>}</Link>
      </div>

      <div className="rounded-[28px] bg-primary text-white p-5 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 size-40 rounded-full bg-white/10" />
        <div className="text-[12.5px] text-white/75">{branch.name} · {branch.area}</div>
        <div className="text-[24px] font-extrabold mt-0.5">Kamar {room.number}</div>
        <div className="flex gap-2 mt-2"><Badge className="bg-white/15 text-white">{type.name}</Badge><Badge className="bg-white/15 text-white">Lantai {room.floor}</Badge></div>
        {contract && <div className="text-[12.5px] text-white/80 mt-3">Menyewa sejak {tglPanjang(contract.start)}</div>}
      </div>

      {announcements[0] && <Link to="/penghuni/info" className="rounded-[24px] bg-white border border-line p-4 flex items-center gap-3">
        <span className="size-11 shrink-0 rounded-2xl bg-primary-soft text-primary grid place-items-center"><Megaphone size={19} /></span>
        <span className="flex-1 min-w-0"><span className="flex items-center gap-2 text-[12px] text-ink-2">Pengumuman{unread.length > 0 && <Badge tone="dark">{unread.length} baru</Badge>}</span><span className="block font-bold text-[14px] truncate">{announcements[0].title}</span></span>
        <ChevronRight size={18} className="shrink-0" />
      </Link>}

      {contract?.status === 'menunggu_persetujuan' && <Link to="/penghuni/kontrak" className="rounded-[24px] bg-butter p-4 flex items-center gap-3 animate-pop">
        <span className="size-11 rounded-2xl bg-white/70 grid place-items-center text-butter-ink"><FileSignature size={20} /></span>
        <span className="flex-1"><span className="block font-bold text-[14px]">Kontrak menunggu persetujuan Anda</span><span className="block text-[12.5px] text-butter-ink">Setujui dengan OTP, lalu lunasi pembayaran awal</span></span>
        <ChevronRight size={18} />
      </Link>}

      {s.warnings.filter(w => w.tenantId === tenant.id && !w.readAt).map(w => <div key={w.id} className="rounded-[24px] bg-rose p-4 flex flex-col gap-2 animate-pop">
        <div className="flex items-center gap-2 font-bold text-[14px] text-rose-ink"><MessageSquareWarning size={18} />Teguran: {w.subject}</div>
        <div className="text-[13px] break-words">{w.message}</div>
        <div className="flex items-center justify-between gap-2"><span className="text-[11.5px] text-ink-2">{relTime(w.createdAt)} · {w.by}</span><Button size="sm" variant="outline" onClick={() => s.readWarning(w.id)}>Saya mengerti</Button></div>
      </div>)}

      {checkoutReq && <Link to="/penghuni/checkout" className="rounded-[24px] bg-peach p-4 flex items-center gap-3">
        <span className="size-11 rounded-2xl bg-white/70 grid place-items-center text-peach-ink"><DoorOpen size={20} /></span>
        <span className="flex-1"><span className="block font-bold text-[14px]">Checkout diajukan</span><span className="block text-[12.5px] text-peach-ink">Rencana keluar {tglPanjang(checkoutReq.plannedDate)}</span></span>
        <ChevronRight size={18} />
      </Link>}

      {next ? <Card className="p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between"><span className="text-[13px] font-semibold text-ink-2">{next.kind === 'pelunasan' ? 'Pelunasan & deposit' : next.kind === 'deposit' ? 'Tambahan deposit' : 'Tagihan berikutnya'}</span><Badge tone={overdue ? 'rose' : 'butter'} dot>{overdue ? 'Lewat jatuh tempo' : 'Belum dibayar'}</Badge></div>
        <div className="text-[28px] font-extrabold tracking-tight tnum">{rupiah(amountDue(next))}</div>
        <div className="text-[12.5px] text-ink-2">{next.number}{next.installments && ` · cicilan ${next.installments.filter(x => x.paidAt).length + 1}/${next.installments.length}`} · jatuh tempo {tglPanjang(next.dueDate)}</div>
        <Button block onClick={() => nav(`/penghuni/bayar/${next.id}`)}>Bayar sekarang</Button>
      </Card> : <Card className="p-5 flex items-center gap-3"><span className="size-11 rounded-2xl bg-sage text-sage-ink grid place-items-center"><Receipt size={20} /></span><div><div className="font-bold text-[14px]">Semua tagihan lunas</div><div className="text-[12.5px] text-ink-2">Terima kasih sudah membayar tepat waktu.</div></div></Card>}

      <div className="grid grid-cols-5 gap-2">
        {[{ to: '/penghuni/tagihan', label: 'Tagihan', icon: Receipt, tone: 'bg-primary-soft text-primary' }, { to: '/penghuni/lapor', label: 'Lapor', icon: Wrench, tone: 'bg-peach text-peach-ink' }, { to: '/penghuni/kontrak', label: 'Kontrak', icon: FileSignature, tone: 'bg-sky text-sky-ink' }, { to: '/penghuni/pindah', label: 'Pindah', icon: ArrowLeftRight, tone: 'bg-butter text-butter-ink' }, { to: '/penghuni/checkout', label: 'Checkout', icon: DoorOpen, tone: 'bg-sage text-sage-ink' }].map(a =>
          <Link key={a.label} to={a.to} className="flex flex-col items-center gap-2"><span className={`size-14 rounded-[20px] grid place-items-center ${a.tone}`}><a.icon size={22} /></span><span className="text-[12px] font-semibold">{a.label}</span></Link>)}
      </div>

      {guard && <Card className="p-4 flex items-center gap-3">
        <Avatar name={guard.name} size={46} tone="sky" />
        <div className="flex-1 min-w-0"><div className="text-[12px] text-ink-2 flex items-center gap-1"><ShieldCheck size={13} className="text-sage-ink" />Penjaga bertugas · shift {guard.shift}</div><div className="font-bold text-[14.5px] truncate">{guard.name}</div><div className="text-[12.5px] text-primary font-semibold tnum">{guard.phone}</div></div>
        <a href={`tel:${guard.phone.replace(/\D/g, '')}`} aria-label="Telepon penjaga" className="size-11 rounded-full bg-primary text-white grid place-items-center"><Phone size={18} /></a>
        <a href={waLink(guard.phone)} target="_blank" rel="noreferrer" aria-label="WhatsApp penjaga" className="size-11 rounded-full bg-sage text-sage-ink grid place-items-center"><MessageCircle size={18} /></a>
      </Card>}

      <div className="flex items-center justify-between"><h2 className="text-[17px] font-bold m-0">Laporan saya</h2><Link to="/penghuni/lapor" className="text-[13px] font-semibold text-primary">Lihat semua</Link></div>
      <div className="flex flex-col gap-3 pb-4">
        {tickets.slice(0, 3).map(t => <Card key={t.id} className="p-4 flex items-center gap-3">
          <span className="size-11 rounded-2xl bg-peach/70 text-peach-ink grid place-items-center"><Wrench size={18} /></span>
          <div className="flex-1 min-w-0"><div className="font-semibold text-[14px] truncate">{t.title}</div><div className="text-[12px] text-ink-2">{t.number} · {relTime(t.createdAt)}</div></div>
          {feedbackState(t) === 'menunggu' ? <Link to="/penghuni/lapor"><Badge tone="butter">Beri penilaian</Badge></Link> : <Badge tone={TICKET_STATUS[t.status].tone}>{TICKET_STATUS[t.status].label}</Badge>}
        </Card>)}
        {tickets.length === 0 && <Card className="p-4 flex gap-3 items-center"><RoomArt type={type.name} className="w-16 rounded-xl" /><div className="text-[13px] text-ink-2">Belum ada laporan. Ada yang rusak di kamar? Laporkan dari menu Lapor.</div></Card>}
      </div>
    </div>
  </MobileShell>
}
