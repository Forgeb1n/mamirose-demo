import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { BatteryFull, ChevronLeft, Signal, Wifi, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '../components/ui'
import { useNavItems } from '../lib/nav'

export interface NavItem { to: string; label: string; icon: LucideIcon; end?: boolean }

/** Bingkai aplikasi mobile. Di desktop tampil sebagai HP di tengah layar:
 *  halaman tidak ikut bergerak, yang di-scroll hanya isi di dalam HP.
 *  transform pada bingkai membuat elemen `fixed` (nav bawah, modal) menempel ke bingkai, bukan ke jendela. */
export function MobileShell({ children, nav, footer, bg = 'bg-mist' }: { children: ReactNode; nav?: NavItem[] | 'auto'; footer?: ReactNode; bg?: string }) {
  const auto = useNavItems()
  const items = nav === 'auto' ? auto : nav
  const scroller = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  useEffect(() => { scroller.current?.scrollTo(0, 0) }, [pathname])
  return <div className="min-h-full sm:h-dvh sm:overflow-hidden sm:flex sm:items-center sm:justify-center sm:p-6 sm:bg-[radial-gradient(circle_at_20%_10%,#F6ECEF,transparent_45%),radial-gradient(circle_at_85%_80%,#E3F1EA,transparent_40%)]">
    <div className={cn('relative mx-auto w-full sm:w-[393px] min-h-dvh sm:min-h-0 sm:h-[min(812px,100%)] sm:rounded-[44px] sm:border-[9px] sm:border-ink sm:shadow-[0_30px_80px_-30px_rgba(61,17,48,.45)] sm:overflow-hidden sm:[transform:translateZ(0)] flex flex-col', bg)}>
      <div className="hidden sm:flex shrink-0 h-9 items-center justify-between px-7 text-[12.5px] font-semibold text-ink relative z-40" aria-hidden>
        <span className="tnum">09.41</span>
        <span className="absolute left-1/2 -translate-x-1/2 top-2 w-24 h-6 rounded-full bg-ink" />
        <span className="flex items-center gap-1.5"><Signal size={14} /><Wifi size={14} /><BatteryFull size={16} /></span>
      </div>
      <div ref={scroller} className={cn('flex-1 sm:overflow-y-auto sm:overscroll-contain no-scrollbar', (items || footer) && 'pb-28')}>{children}</div>
      {footer && <div className="fixed bottom-0 left-0 right-0 z-30 px-5 pb-5 pt-3 bg-white border-t border-line shadow-[0_-12px_30px_-18px_rgba(61,17,48,.25)]">{footer}</div>}
      {items && <nav className="fixed bottom-4 left-4 right-4 z-30 bg-white/95 backdrop-blur rounded-full border border-line shadow-[0_16px_40px_-16px_rgba(61,17,48,.35)] flex items-center justify-between px-2 py-2" aria-label="Navigasi utama">
        {items.map(n => <NavLink key={n.to} to={n.to} end={n.end} aria-label={n.label} className={({ isActive }) => cn('flex items-center gap-2 h-11 rounded-full text-[13px] font-semibold transition', isActive ? 'bg-primary text-white px-4' : 'text-ink-3 px-3 hover:text-ink')}>
          {({ isActive }) => <><n.icon size={19} />{isActive && <span>{n.label}</span>}</>}
        </NavLink>)}
      </nav>}
    </div>
  </div>
}

export function TopBar({ title, back, right, transparent }: { title?: ReactNode; back?: string | true; right?: ReactNode; transparent?: boolean }) {
  const nav = useNavigate()
  return <header className={cn('sticky top-0 z-20 flex items-center gap-3 px-5 h-16', transparent ? '' : 'bg-mist/90 backdrop-blur')}>
    {back ? <button onClick={() => (back === true ? nav(-1) : nav(back))} aria-label="Kembali" className="size-10 shrink-0 rounded-full bg-white border border-line grid place-items-center shadow-sm"><ChevronLeft size={20} /></button> : <span className="size-10 shrink-0" aria-hidden />}
    <div className="flex-1 min-w-0 text-[16px] font-bold truncate text-center">{title}</div>
    <div className="size-10 shrink-0 flex items-center justify-end">{right}</div>
  </header>
}
