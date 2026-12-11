import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Crown, Home, KeyRound, LogOut, RotateCcw, Search, ShieldCheck, Users } from 'lucide-react'
import { useStore, type Role } from '../store'
import { Button, Modal, Select, cn } from './ui'
import { progressOf } from '../lib/progress'

export const ROLES: { role: Role; label: string; desc: string; path: string; icon: typeof Home; tone: string }[] = [
  { role: 'tamu', label: 'Tamu (katalog)', desc: 'Hanya melihat katalog kamar, tanpa akun', path: '/cari', icon: Search, tone: 'bg-butter text-butter-ink' },
  { role: 'penghuni', label: 'Penghuni', desc: 'Akun untuk booking, status, lalu menu penghuni setelah check-in', path: '/penghuni', icon: KeyRound, tone: 'bg-sage text-sage-ink' },
  { role: 'penjaga', label: 'Penjaga Kost', desc: 'Kelola kamar, pendaftaran, tiket di cabang', path: '/penjaga', icon: ShieldCheck, tone: 'bg-sky text-sky-ink' },
  { role: 'owner', label: 'Owner', desc: 'Dashboard & laporan keuangan semua cabang', path: '/owner', icon: Crown, tone: 'bg-primary-soft text-primary' },
]

export default function RoleSwitcher() {
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const nav = useNavigate()
  const { pathname } = useLocation()
  const s = useStore()
  if (pathname === '/') return null
  const current = pathname.startsWith('/masuk') ? ROLES[1] : ROLES.find(r => pathname.startsWith(r.path))
  const stageOf = (id: string) => { const p = progressOf(s, id)!; return p.isResident ? `${s.rooms.find(r => r.id === p.tenant!.roomId)?.number} · penghuni` : p.booking ? p.title : p.queue.length ? 'peminat' : 'baru' }
  const users = [...s.users].sort((a, b) => a.name.localeCompare(b.name))
  const go = (r: (typeof ROLES)[number]) => { s.setRole(r.role); if (r.role === 'tamu') s.setUser(null); setOpen(false); nav(r.path) }
  const onMobileShell = pathname.startsWith('/cari') || pathname.startsWith('/penghuni') || pathname.startsWith('/masuk')

  return <>
    <button onClick={() => setOpen(true)} aria-label="Ganti peran demo"
      className={cn('fixed z-40 right-3 flex items-center justify-center gap-2 h-11 min-w-11 px-3 lg:pl-3 lg:pr-4 rounded-full bg-ink text-white text-[13px] font-semibold shadow-[0_10px_30px_-10px_rgba(61,17,48,.6)] hover:bg-black',
        onMobileShell ? 'bottom-24 sm:bottom-6 sm:pr-4' : 'bottom-[76px] lg:bottom-6')}>
      <Users size={16} /><span className={onMobileShell ? 'hidden sm:inline' : 'hidden lg:inline'}>Demo: {current?.label ?? 'Pilih peran'}</span>
    </button>
    <Modal open={open} onClose={() => setOpen(false)} title="Mode demo">
      <p className="text-[13.5px] text-ink-2 mt-0 mb-4">Pindah peran kapan saja. Data tersimpan di browser ini dan terhubung antar peran.</p>
      <div className="flex flex-col gap-2">
        {ROLES.map(r => <button key={r.role} onClick={() => go(r)} className={cn('flex items-center gap-3 p-3 rounded-2xl border text-left transition', current?.role === r.role ? 'border-primary bg-primary-soft/60' : 'border-line hover:bg-mist')}>
          <span className={cn('size-10 rounded-xl grid place-items-center', r.tone)}><r.icon size={18} /></span>
          <span className="flex-1 min-w-0"><span className="block font-semibold text-[14px]">{r.label}</span><span className="block text-[12.5px] text-ink-2">{r.desc}</span></span>
        </button>)}
      </div>
      <div className="grid gap-3 mt-5">
        <label className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold">Akun penghuni yang dipakai</span>
          <Select value={s.session.userId ?? ''} onChange={e => { s.setUser(e.target.value || null); if (e.target.value) { s.setRole('penghuni'); setOpen(false); nav('/penghuni') } }}>
            <option value="">Belum masuk (tamu)</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name} · {stageOf(u.id)}</option>)}
          </Select>
        </label>
        <label className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold">Cabang Penjaga Kost</span>
          <Select value={s.session.guardBranchId} onChange={e => s.setGuardBranch(e.target.value)}>
            {s.branches.map(b => <option key={b.id} value={b.id}>{b.name} · {b.area}</option>)}
          </Select>
        </label>
      </div>
      <div className="flex gap-2 mt-5 mb-2">
        <Button variant="outline" size="sm" onClick={() => { setOpen(false); nav('/') }}><Home size={15} />Halaman awal</Button>
        <Button variant="danger" size="sm" onClick={() => setConfirm(true)}><RotateCcw size={15} />Reset data demo</Button>
      </div>
    </Modal>
    <Modal open={confirm} onClose={() => setConfirm(false)} title="Reset data demo?"
      footer={<><Button variant="ghost" onClick={() => setConfirm(false)}>Batal</Button><Button variant="danger" onClick={() => { s.resetDemo(); setConfirm(false); setOpen(false); s.toast({ title: 'Data demo dikembalikan ke awal' }) }}>Reset</Button></>}>
      <p className="text-[14px] text-ink-2 m-0">Semua booking, pembayaran, dan tiket yang dibuat selama demo akan dihapus, lalu data contoh dimuat ulang.</p>
    </Modal>
  </>
}
