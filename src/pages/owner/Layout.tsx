import { LayoutDashboard, FileBarChart, BookOpenText, ListTree, Percent, BedDouble, ShieldCheck, LayoutGrid, UserCheck, Users, Receipt, Wrench, Megaphone, BellRing, ArrowLeftRight, ShieldBan, CircleHelp, History } from 'lucide-react'
import { isOpenCheckout, isOpenTransfer } from '../../data/types'
import { useStore } from '../../store'
import { PanelShell } from '../../layouts/PanelShell'
import { BranchFilter } from '../../lib/scope'

export { BranchFilter }

export default function OwnerLayout() {
  const s = useStore()
  const ob = s.session.ownerBranch
  const inScope = (x: { branchId: string }) => ob === 'all' || x.branchId === ob
  const pending = s.bookings.filter(b => inScope(b) && b.status === 'dp_lunas' && b.registration).length
  const waiting = s.queue.filter(q => inScope(q) && q.status === 'menunggu').length
  const outReq = s.checkoutRequests.filter(r => inScope(r) && isOpenCheckout(r)).length
  const payReq = s.payRequests.filter(r => inScope(r) && r.status === 'diajukan').length + s.manualPayments.filter(m => inScope(m) && m.status === 'menunggu').length
  const moves = s.transfers.filter(r => inScope(r) && isOpenTransfer(r)).length
  const waitCheckIn = s.tenants.filter(t => inScope(t) && t.status === 'calon').length
  const open = s.tickets.filter(t => inScope(t) && t.status !== 'selesai').length
  return <PanelShell subtitle="Owner · akses penuh" user={{ name: 'Hendra Wijaya', role: 'Owner' }} topRight={<BranchFilter />}
    nav={[
      { to: '/owner', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { section: 'Operasional', to: '/owner/denah', label: 'Denah Kamar', short: 'Denah', icon: LayoutGrid, more: true },
      { to: '/owner/antrean', label: 'Peminat Kamar', short: 'Peminat', icon: BellRing, badge: waiting, more: true },
      { to: '/owner/pendaftaran', label: 'Pendaftaran', icon: UserCheck, badge: pending + outReq + waitCheckIn + moves, more: true },
      { to: '/owner/penghuni', label: 'Penghuni', icon: Users, more: true },
      { to: '/owner/tagihan', label: 'Tagihan', icon: Receipt, badge: payReq, more: true },
      { to: '/owner/tiket', label: 'Tiket', short: 'Tiket', icon: Wrench, badge: open },
      { to: '/owner/pengumuman', label: 'Pengumuman', icon: Megaphone, more: true },
      { to: '/owner/panduan', label: 'Panduan', icon: CircleHelp, more: true },
      { section: 'Keuangan', to: '/owner/laporan', label: 'Laporan Keuangan', short: 'Laporan', icon: FileBarChart },
      { to: '/owner/transaksi', label: 'Transaksi', short: 'Transaksi', icon: ArrowLeftRight, more: true },
      { to: '/owner/jurnal', label: 'Jurnal', icon: BookOpenText, more: true },
      { to: '/owner/coa', label: 'Daftar Akun (COA)', icon: ListTree, more: true },
      { to: '/owner/pajak', label: 'Master Pajak', icon: Percent, more: true },
      { to: '/owner/daftar-hitam', label: 'Daftar Hitam', icon: ShieldBan, more: true },
      { section: 'Pengaturan', to: '/owner/kamar', label: 'Tipe Kamar & Harga', icon: BedDouble, more: true },
      { to: '/owner/penjaga', label: 'Penjaga Kost', icon: ShieldCheck, more: true },
      { to: '/owner/versi', label: 'Riwayat Versi', icon: History, more: true },
    ]} />
}
