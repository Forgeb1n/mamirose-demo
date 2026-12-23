import { LayoutGrid, BedDouble, UserCheck, Users, Receipt, Wrench, Megaphone, BellRing, CircleHelp } from 'lucide-react'
import { useStore } from '../../store'
import { PanelShell } from '../../layouts/PanelShell'
import { Badge } from '../../components/ui'
import { useGuard } from '../../lib/scope'

export { useGuard } from '../../lib/scope'

export default function GuardLayout() {
  const { s, branchId, branch, me } = useGuard()
  const pending = s.bookings.filter(b => b.branchId === branchId && b.status === 'dp_lunas' && b.registration).length
  const waiting = s.queue.filter(q => q.branchId === branchId && q.status === 'menunggu').length
  const outReq = s.checkoutRequests.filter(r => r.branchId === branchId && r.status === 'diajukan').length
  const moves = s.transfers.filter(r => r.branchId === branchId && r.status === 'diajukan').length
  const waitCheckIn = s.tenants.filter(t => t.branchId === branchId && t.status === 'calon').length
  const open = s.tickets.filter(t => t.branchId === branchId && t.status !== 'selesai').length
  return <PanelShell subtitle={`Penjaga Kost · ${branch.name}`} user={{ name: me.name, role: `Shift ${me.shift} · ${branch.area}` }} topRight={<Badge tone="sky">{branch.name}</Badge>}
    nav={[
      { to: '/penjaga', label: 'Ringkasan', icon: LayoutGrid, end: true },
      { to: '/penjaga/kamar', label: 'Denah Kamar', short: 'Denah', icon: BedDouble },
      { to: '/penjaga/antrean', label: 'Peminat Kamar', short: 'Peminat', icon: BellRing, badge: waiting, more: true },
      { to: '/penjaga/pendaftaran', label: 'Pendaftaran', icon: UserCheck, badge: pending + outReq + waitCheckIn + moves, more: true },
      { to: '/penjaga/penghuni', label: 'Penghuni', icon: Users, more: true },
      { to: '/penjaga/tagihan', label: 'Tagihan', icon: Receipt, more: true },
      { to: '/penjaga/tiket', label: 'Tiket', icon: Wrench, badge: open },
      { to: '/penjaga/pengumuman', label: 'Pengumuman', icon: Megaphone, more: true },
      { to: '/penjaga/panduan', label: 'Panduan', icon: CircleHelp, more: true },
    ]} />
}
