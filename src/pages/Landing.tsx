import { useNavigate } from 'react-router-dom'
import { ArrowRight, MapPin, Star } from 'lucide-react'
import { useStore } from '../store'
import { BuildingArt, Logo } from '../components/art'
import { ROLES } from '../components/RoleSwitcher'
import { cn } from '../components/ui'

export default function Landing() {
  const nav = useNavigate()
  const s = useStore()
  const total = s.rooms.length, occ = s.rooms.filter(r => r.status === 'terisi').length
  return <div className="min-h-full bg-[radial-gradient(circle_at_10%_0%,#F6ECEF,transparent_40%),radial-gradient(circle_at_100%_100%,#E3F1EA,transparent_45%)]">
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12 flex flex-col gap-10">
      <header className="flex items-center justify-between gap-3">
        <Logo />
        <span className="shrink-0 whitespace-nowrap text-[12px] sm:text-[12.5px] font-semibold text-ink-2 bg-white/80 border border-line rounded-full px-3 py-1.5"><span className="sm:hidden">Demo · data contoh</span><span className="hidden sm:inline">Prototype demo · data contoh</span></span>
      </header>

      <section className="grid lg:grid-cols-[1.1fr_1fr] gap-8 items-center">
        <div className="flex flex-col gap-5">
          <h1 className="text-[38px] sm:text-[54px] leading-[1.05] font-extrabold tracking-tight m-0 text-balance">Kelola semua cabang kos dari <span className="text-primary">satu aplikasi</span>.</h1>
          <p className="text-[16px] sm:text-[17px] text-ink-2 m-0 max-w-[52ch]">Booking dengan DP, kontrak digital, tagihan otomatis via Paper.id, tiket perbaikan, sampai laporan keuangan, semuanya saling terhubung.</p>
          <div className="flex flex-wrap gap-2">
            {[`${s.branches.length} cabang`, `${total} kamar`, `${Math.round(occ / total * 100)}% terisi`].map(t => <span key={t} className="text-[13px] font-semibold bg-white border border-line rounded-full px-3 py-1.5">{t}</span>)}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {s.branches.map((b, i) => <div key={b.id} className={cn('rounded-[26px] overflow-hidden bg-white border border-line shadow-sm', i === 1 && 'translate-y-6')}>
            <BuildingArt tint={b.tint} floors={b.floors} className="w-full h-auto block" />
            <div className="p-3">
              <div className="font-bold text-[13.5px] truncate">{b.name}</div>
              <div className="text-[11.5px] text-ink-2 flex items-center gap-1"><MapPin size={11} />{b.area}</div>
              <div className="text-[11.5px] font-semibold flex items-center gap-1 mt-1"><Star size={11} className="fill-[#F2B84B] text-[#F2B84B]" />{b.rating}</div>
            </div>
          </div>)}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-[20px] font-bold m-0">Coba sebagai</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ROLES.map(r => <button key={r.role} onClick={() => { s.setRole(r.role); if (r.role === 'tamu') s.setUser(null); nav(r.path) }}
            className="group text-left bg-white border border-line rounded-[26px] p-5 flex flex-col gap-4 hover:border-primary hover:shadow-[0_20px_40px_-24px_rgba(142,51,80,.6)] transition">
            <span className={cn('size-12 rounded-2xl grid place-items-center', r.tone)}><r.icon size={22} /></span>
            <span className="flex flex-col gap-1">
              <span className="font-bold text-[16px]">{r.label}</span>
              <span className="text-[13.5px] text-ink-2">{r.desc}</span>
            </span>
            <span className="mt-auto inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-primary">Masuk <ArrowRight size={16} className="group-hover:translate-x-0.5 transition" /></span>
          </button>)}
        </div>
        <p className="text-[13px] text-ink-3 m-0">Alur yang disarankan: lihat katalog sebagai Tamu, buat akun dan booking sebagai Penghuni, setujui pendaftaran dan lakukan check-in sebagai Penjaga Kost, lalu lihat jurnal dan laporan sebagai Owner.</p>
      </section>
    </div>
  </div>
}
