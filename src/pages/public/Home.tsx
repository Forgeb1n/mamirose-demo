import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronDown, MapPin, Search, SlidersHorizontal, Star, Wifi, Snowflake, Bath } from 'lucide-react'
import { useStore } from '../../store'
import { MobileShell } from '../../layouts/MobileShell'
import { BuildingArt, RoomArt } from '../../components/art'
import { NotifBell } from '../../components/NotifBell'
import { Badge, cn } from '../../components/ui'
import { rupiah, rupiahShort } from '../../lib/format'
import { useCatalogRooms } from '../../lib/blacklist'
import { useDragScroll } from '../../lib/dragScroll'

export default function PublicHome() {
  const s = useStore()
  const nav = useNavigate()
  const rooms = useCatalogRooms()
  const [params, setParams] = useSearchParams()
  const typeScroll = useDragScroll()
  const branchId = params.get('cabang') ?? 'b1'
  const [q, setQ] = useState('')
  const [pickBranch, setPickBranch] = useState(false)
  const branch = s.branches.find(b => b.id === branchId)!
  const types = s.roomTypes.filter(t => t.branchId === branchId)
  const avail = (typeId: string) => rooms.filter(r => r.typeId === typeId && r.status === 'kosong').length
  const filtered = useMemo(() => types.filter(t => !q || (t.name + ' ' + t.facilities.join(' ')).toLowerCase().includes(q.toLowerCase())), [types, q])

  return <MobileShell nav="auto">
    <div className="px-5 pt-6 flex flex-col gap-5">
      <div className="flex items-start justify-between">
        <button onClick={() => setPickBranch(v => !v)} className="text-left">
          <div className="text-[12.5px] text-ink-2">Lokasi kos</div>
          <div className="flex items-center gap-1.5 font-bold text-[16px]"><MapPin size={17} className="text-primary" />{branch.name}, {branch.area}<ChevronDown size={16} className={cn('transition', pickBranch && 'rotate-180')} /></div>
        </button>
        <div className="flex gap-2">
          {s.session.userId ? <NotifBell /> : null}
        </div>
      </div>
      {pickBranch && <div className="flex flex-col gap-2 animate-pop">
        {s.branches.map(b => <button key={b.id} onClick={() => { setParams({ cabang: b.id }); setPickBranch(false) }} className={cn('flex items-center gap-3 p-2.5 rounded-2xl border bg-white text-left', b.id === branchId ? 'border-primary' : 'border-line')}>
          <BuildingArt tint={b.tint} floors={b.floors} className="w-16 h-11 rounded-xl" />
          <span className="flex-1"><span className="block font-semibold text-[14px]">{b.name}</span><span className="block text-[12px] text-ink-2">{b.area}, {b.city}</span></span>
          <span className="text-[12px] font-semibold text-sage-ink">{rooms.filter(r => r.branchId === b.id && r.status === 'kosong').length} kosong</span>
        </button>)}
      </div>}

      <div className="flex gap-2">
        <label className="flex-1 flex items-center gap-2 h-12 rounded-full bg-white border border-line px-4">
          <Search size={18} className="text-ink-3" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Cari AC, kamar mandi dalam…" className="flex-1 bg-transparent outline-none text-[14px]" aria-label="Cari kamar" />
        </label>
        <span className="size-12 rounded-full bg-primary text-white grid place-items-center"><SlidersHorizontal size={18} /></span>
      </div>

      <div className="rounded-[28px] overflow-hidden relative bg-white border border-line">
        <BuildingArt tint={branch.tint} floors={branch.floors} className="w-full h-44 object-cover block" />
        <div className="p-4 flex items-center justify-between">
          <div><div className="font-bold text-[17px]">{branch.name}</div><div className="text-[12.5px] text-ink-2">{branch.address}</div></div>
          <Badge tone="butter"><Star size={12} className="fill-current" />{branch.rating}</Badge>
        </div>
        <div className="px-4 pb-4 flex flex-wrap gap-1.5">{branch.highlights.map(h => <Badge key={h} tone="gray">{h}</Badge>)}</div>
      </div>

      <div className="flex items-center justify-between"><h2 className="text-[17px] font-bold m-0">Pilih tipe kamar</h2><span className="text-[13px] font-semibold text-primary">{filtered.length} tipe</span></div>
      <div {...typeScroll} className="flex gap-4 overflow-x-auto no-scrollbar -mx-5 px-5 scroll-px-5 snap-x snap-mandatory pb-1 cursor-grab select-none">
        {filtered.map(t => <button key={t.id} onClick={() => nav(`/cari/kamar/${t.id}`)} className="snap-start shrink-0 w-[250px] text-left bg-white rounded-[28px] border border-line p-3 flex flex-col gap-3">
          <div className="relative"><RoomArt type={t.name} className="w-full h-auto rounded-[20px] block" />
            <span className="absolute top-2 left-2"><Badge tone={avail(t.id) ? 'sage' : 'rose'}>{avail(t.id) ? `${avail(t.id)} kamar tersedia` : 'Penuh'}</Badge></span></div>
          <div className="px-1 flex flex-col gap-1">
            <div className="flex items-center justify-between"><span className="font-bold text-[16px]">Kamar {t.name}</span><span className="text-[12px] text-ink-2">{t.size}</span></div>
            <div className="flex gap-3 text-ink-2 text-[12px]">
              <span className="flex items-center gap-1">{t.facilities.includes('AC') ? <Snowflake size={13} /> : <Wifi size={13} />}{t.facilities[0]}</span>
              <span className="flex items-center gap-1"><Bath size={13} />{t.facilities[1].replace('Kamar mandi ', 'KM ')}</span>
            </div>
            <div className="flex items-end justify-between mt-1"><span className="text-[18px] font-extrabold text-primary tnum">{rupiah(t.price)}<span className="text-[12px] font-medium text-ink-2">/bln</span></span></div>
            <span className="text-[12px] text-ink-2">DP {t.dpPercent}% · {rupiahShort(Math.round(t.price * t.dpPercent / 100))}</span>
          </div>
        </button>)}
      </div>

      <div className="flex items-center justify-between"><h2 className="text-[17px] font-bold m-0">Cabang lainnya</h2></div>
      <div className="flex flex-col gap-3 pb-6">
        {s.branches.filter(b => b.id !== branchId).map(b => {
          const min = Math.min(...s.roomTypes.filter(t => t.branchId === b.id).map(t => t.price))
          return <button key={b.id} onClick={() => setParams({ cabang: b.id })} className="flex gap-3 p-3 bg-white rounded-[24px] border border-line text-left">
            <BuildingArt tint={b.tint} floors={b.floors} className="w-28 h-20 rounded-2xl shrink-0" />
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div><div className="font-bold text-[15px]">{b.name}</div><div className="text-[12px] text-ink-2 flex items-center gap-1"><MapPin size={12} />{b.area}, {b.city}</div></div>
              <div className="flex items-center justify-between"><span className="text-[13px] font-bold text-primary tnum">mulai {rupiahShort(min)}<span className="text-ink-2 font-medium">/bln</span></span><span className="text-[12px] font-semibold flex items-center gap-1"><Star size={12} className="fill-[#F2B84B] text-[#F2B84B]" />{b.rating}</span></div>
            </div>
          </button>
        })}
      </div>
    </div>
  </MobileShell>
}
