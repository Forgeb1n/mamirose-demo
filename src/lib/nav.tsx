import { ClipboardList, LogIn, Search, User } from 'lucide-react'
import { useStore } from '../store'
import { TENANT_NAV } from '../pages/tenant/shared'
import type { NavItem } from '../layouts/MobileShell'

export const GUEST_NAV: NavItem[] = [
  { to: '/cari', label: 'Katalog', icon: Search, end: true },
  { to: '/masuk', label: 'Masuk', icon: LogIn },
]
export const CANDIDATE_NAV: NavItem[] = [
  { to: '/cari', label: 'Katalog', icon: Search, end: true },
  { to: '/penghuni', label: 'Status', icon: ClipboardList, end: true },
  { to: '/penghuni/akun', label: 'Akun', icon: User },
]

/** Menu bawah mengikuti keadaan akun: tamu, calon penghuni (belum check-in), atau penghuni aktif. */
export function useNavItems(): NavItem[] {
  const s = useStore()
  const u = s.session.userId
  if (!u) return GUEST_NAV
  return s.tenants.some(t => (t.userId ?? t.id) === u && t.status === 'aktif') ? TENANT_NAV : CANDIDATE_NAV
}
