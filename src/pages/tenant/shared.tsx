import { Home, Receipt, Wrench, FileSignature, User } from 'lucide-react'
import { useStore } from '../../store'
import type { NavItem } from '../../layouts/MobileShell'

export const TENANT_NAV: NavItem[] = [
  { to: '/penghuni', label: 'Beranda', icon: Home, end: true },
  { to: '/penghuni/tagihan', label: 'Tagihan', icon: Receipt },
  { to: '/penghuni/lapor', label: 'Lapor', icon: Wrench },
  { to: '/penghuni/kontrak', label: 'Kontrak', icon: FileSignature },
  { to: '/penghuni/profil', label: 'Profil', icon: User },
]

export function useTenant() {
  const s = useStore()
  const tenant = s.tenants.find(t => (t.userId ?? t.id) === s.session.userId && t.status !== 'keluar')!
  const room = s.rooms.find(r => r.id === tenant.roomId)!
  const type = s.roomTypes.find(t => t.id === room.typeId)!
  const branch = s.branches.find(b => b.id === tenant.branchId)!
  const contract = s.contracts.filter(c => c.tenantId === tenant.id).sort((a, b) => b.start.localeCompare(a.start))[0]
  const invoices = s.invoices.filter(i => i.tenantId === tenant.id).sort((a, b) => b.issueDate.localeCompare(a.issueDate))
  const tickets = s.tickets.filter(t => t.tenantId === tenant.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const guards = s.staff.filter(g => g.branchId === tenant.branchId && g.active)
  const announcements = s.announcements.filter(a => a.branchId === 'all' || a.branchId === tenant.branchId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const read = s.announcementRead[tenant.id] ?? []
  const unread = announcements.filter(a => !read.includes(a.id))
  return { s, tenant, room, type, branch, contract, invoices, tickets, guards, announcements, unread, read }
}

export function onDuty<T extends { shift: string }>(guards: T[]) {
  const h = new Date().getHours()
  const shift = h >= 6 && h < 14 ? 'Pagi' : h >= 14 && h < 22 ? 'Siang' : 'Malam'
  return guards.find(g => g.shift === shift) ?? guards[0]
}
export const waLink = (phone: string) => `https://wa.me/62${phone.replace(/\D/g, '').replace(/^0/, '')}`
