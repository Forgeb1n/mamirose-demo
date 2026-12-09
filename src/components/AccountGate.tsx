import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useStore } from '../store'

/**
 * Penjaga halaman akun.
 * user     = cukup sudah punya akun (login)
 * approved = sudah disetujui Penjaga (calon penghuni dengan kontrak, atau penghuni)
 * resident = sudah check-in, menu penghuni penuh
 */
export default function AccountGate({ need, children }: { need: 'user' | 'approved' | 'resident'; children: ReactNode }) {
  const s = useStore()
  const { pathname, search } = useLocation()
  const uid = s.session.userId
  if (!uid || !s.users.some(u => u.id === uid)) return <Navigate to={`/masuk?next=${encodeURIComponent(pathname + search)}`} replace />
  const t = s.tenants.find(x => (x.userId ?? x.id) === uid && x.status !== 'keluar')
  if (need === 'approved' && !t) return <Navigate to="/penghuni" replace />
  if (need === 'resident' && t?.status !== 'aktif') return <Navigate to="/penghuni" replace />
  return <>{children}</>
}
