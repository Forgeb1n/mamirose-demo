import { useLocation } from 'react-router-dom'
import { useStore } from '../store'
import { Select } from '../components/ui'
import { onDuty } from '../pages/tenant/shared'

/**
 * Halaman operasional (denah, pendaftaran, penghuni, tagihan, tiket) dipakai bersama
 * oleh Penjaga Kost (satu cabang) dan Owner (semua cabang atau cabang pilihan).
 * `scope(x)` dipakai untuk menyaring data sesuai cabang yang sedang dilihat.
 */
export function useGuard() {
  const s = useStore()
  const { pathname } = useLocation()
  const isOwner = pathname.startsWith('/owner')
  const ob = s.session.ownerBranch
  const all = isOwner && ob === 'all'
  const branchId = isOwner ? (all ? s.branches[0].id : ob) : s.session.guardBranchId
  const real = s.branches.find(b => b.id === branchId)!
  const branch = all ? { ...real, name: 'Semua cabang' } : real
  const scope = (x: { branchId: string }) => all || x.branchId === branchId
  const duty = onDuty(s.staff.filter(g => g.branchId === branchId))
  const me = isOwner ? { ...duty, name: 'Hendra Wijaya (Owner)' } : duty
  const branchShort = (id: string) => s.branches.find(b => b.id === id)?.name.replace('Kost ', '') ?? ''
  // Nominal tagihan hanya untuk Owner; deposit mengikuti setelan per kost.
  const seesDeposit = (id: string) => isOwner || s.branches.find(b => b.id === id)?.guardSeesDeposit !== false
  return { s, branchId, branch, me, scope, isOwner, all, branchShort, seesDeposit }
}

export function BranchFilter() {
  const s = useStore()
  return <Select aria-label="Filter cabang" value={s.session.ownerBranch} onChange={e => s.setOwnerBranch(e.target.value)} className="w-52 h-11">
    <option value="all">Semua cabang</option>
    {s.branches.map(b => <option key={b.id} value={b.id}>{b.name} · {b.area}</option>)}
  </Select>
}

/** Filter cabang di kepala halaman, hanya tampil untuk Owner di layar laptop. */
export function OwnerFilter() {
  const { pathname } = useLocation()
  if (!pathname.startsWith('/owner')) return null
  return <div className="hidden lg:block"><BranchFilter /></div>
}
