import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, MoreHorizontal, type LucideIcon } from 'lucide-react'
import { useStore } from '../store'
import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { Logo } from '../components/art'
import { Avatar, cn } from '../components/ui'

export interface PanelNav { to: string; label: string; icon: LucideIcon; end?: boolean; badge?: number; /** judul kelompok menu di sidebar (tampil sebelum item ini) */ section?: string; /** label pendek di menu bawah HP */ short?: string; /** di HP masuk ke menu "Lainnya" */ more?: boolean }

/** Keluar dari aplikasi: kembali ke halaman awal tanpa peran. */
function useLogout() {
  const s = useStore(), nav = useNavigate()
  return () => { s.setRole(null); s.setUser(null); nav('/') }
}

export function PanelShell({ nav, user, subtitle, topRight }: { nav: PanelNav[]; user: { name: string; role: string }; subtitle: string; topRight?: ReactNode }) {
  const logout = useLogout()
  return <div className="min-h-full lg:flex bg-mist">
    <aside className="hidden lg:flex fixed inset-y-3 left-3 w-[248px] flex-col rounded-[28px] bg-ink text-white p-4 gap-3">
      <div className="px-1"><Logo light /><div className="text-[11.5px] text-white/50 mt-1 ml-[46px]">{subtitle}</div></div>
      <nav className="flex flex-col gap-1 flex-1 min-h-0 overflow-y-auto no-scrollbar -mx-1 px-1" aria-label="Menu panel">
        {nav.map(n => <Fragment key={n.to}>
          {n.section && <div className="px-3.5 pt-2 pb-0.5 text-[10px] font-bold uppercase tracking-[.08em] text-white/35">{n.section}</div>}
          <NavLink to={n.to} end={n.end} className={({ isActive }) => cn('flex items-center gap-3 h-9 px-3.5 rounded-xl text-[13.5px] font-medium transition shrink-0', isActive ? 'bg-lav text-ink font-semibold' : 'text-white/70 hover:bg-white/10 hover:text-white')}>
            <n.icon size={17} /><span className="flex-1">{n.label}</span>
            {!!n.badge && <span className="min-w-5 h-5 px-1.5 rounded-full bg-peach text-peach-ink text-[11px] font-bold grid place-items-center">{n.badge}</span>}
          </NavLink>
        </Fragment>)}
      </nav>
      <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 shrink-0">
        <Avatar name={user.name} size={38} />
        <div className="min-w-0 flex-1"><div className="text-[13.5px] font-semibold truncate">{user.name}</div><div className="text-[12px] text-white/50 truncate">{user.role}</div></div>
        <button onClick={logout} aria-label="Keluar" title="Keluar" className="size-9 shrink-0 rounded-xl grid place-items-center text-white/70 hover:bg-white/10 hover:text-white"><LogOut size={17} /></button>
      </div>
    </aside>
    <div className="flex-1 lg:ml-[264px] min-w-0">
      <header className="lg:hidden sticky top-0 z-20 bg-mist/90 backdrop-blur flex items-center justify-between px-4 h-16 border-b border-line">
        <Logo size={32} />{topRight}
      </header>
      <main className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-28 lg:pb-10 max-w-[1320px]">
        <Outlet />
      </main>
    </div>
    <MobileNav nav={nav} />
  </div>
}

export function PageHeader({ title, desc, right }: { title: string; desc?: string; right?: ReactNode }) {
  // Di desktop judul menempel di atas saat halaman di-scroll; latar meluas menutupi padding <main>.
  return <div className="flex flex-wrap items-end justify-between gap-4 mb-6 lg:sticky lg:top-0 lg:z-20 lg:-mx-8 lg:px-8 lg:-mt-8 lg:pt-8 lg:pb-5 lg:bg-mist/90 lg:backdrop-blur-md lg:border-b lg:border-line/70">
    <div><h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight m-0">{title}</h1>{desc && <p className="text-ink-2 text-[14.5px] mt-1 mb-0">{desc}</p>}</div>
    {right && <div className="flex flex-wrap items-center gap-2 max-w-full min-w-0">{right}</div>}
  </div>
}

/** Menu bawah di HP: maksimal 4 menu utama + "Lainnya" (lembar dari bawah) supaya tidak terpotong. */
function MobileNav({ nav }: { nav: PanelNav[] }) {
  const logout = useLogout()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  const main = nav.filter(n => !n.more), rest = nav.filter(n => n.more)
  const restActive = rest.some(n => pathname.startsWith(n.to))
  const restBadge = rest.reduce((a, n) => a + (n.badge ?? 0), 0)
  const item = 'flex-1 min-w-0 flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] font-semibold relative'
  const badge = (b?: number) => !!b && <span className="absolute top-1.5 left-[calc(50%+4px)] min-w-4 h-4 px-1 rounded-full bg-peach text-peach-ink text-[10px] font-bold grid place-items-center">{b}</span>
  return <>
    {open && <div className="lg:hidden fixed inset-0 z-40 bg-[#1F1D2B]/40" onClick={() => setOpen(false)}>
      <div className="absolute bottom-0 inset-x-0 bg-white rounded-t-[28px] p-4 pb-[calc(16px+env(safe-area-inset-bottom))] animate-pop" onClick={e => e.stopPropagation()}>
        <div className="w-10 h-1 rounded-full bg-line mx-auto mb-3" />
        <div className="grid grid-cols-1 gap-1">{rest.map(n => <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cn('flex items-center gap-3 h-12 px-4 rounded-2xl text-[14.5px] font-semibold', isActive ? 'bg-primary-soft text-primary' : 'text-ink hover:bg-mist')}>
          <n.icon size={19} /><span className="flex-1">{n.label}</span>{!!n.badge && <span className="min-w-5 h-5 px-1.5 rounded-full bg-peach text-peach-ink text-[11px] font-bold grid place-items-center">{n.badge}</span>}
        </NavLink>)}</div>
        <button onClick={logout} className="mt-2 w-full flex items-center gap-3 h-12 px-4 rounded-2xl text-[14.5px] font-semibold text-rose-ink hover:bg-rose/40 border-t border-line"><LogOut size={19} />Keluar</button>
      </div>
    </div>}
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-line flex pb-[env(safe-area-inset-bottom)]" aria-label="Menu panel">
      {main.map(n => <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cn(item, isActive ? 'text-primary' : 'text-ink-3')}>
        <n.icon size={20} /><span className="truncate max-w-full px-1">{n.short ?? n.label}</span>{badge(n.badge)}
      </NavLink>)}
      {<button onClick={() => setOpen(v => !v)} className={cn(item, restActive || open ? 'text-primary' : 'text-ink-3')} aria-expanded={open}>
        <MoreHorizontal size={20} /><span>Lainnya</span>{badge(restBadge)}
      </button>}
    </nav>
  </>
}
