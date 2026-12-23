import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Heart, MapPin, Share2, Star, Snowflake, Wifi, Bath, BedDouble, Tv, Lamp, Archive, Flame, Fan, ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../../store'
import { MobileShell } from '../../layouts/MobileShell'
import { RoomArt } from '../../components/art'
import { Badge, Button, cn } from '../../components/ui'
import { rupiah } from '../../lib/format'
import { useCatalogRooms } from '../../lib/blacklist'
import { activeTaxes } from '../../lib/ledger'

const ICON: Record<string, typeof Wifi> = { AC: Snowflake, WiFi: Wifi, 'Kamar mandi dalam': Bath, 'Kamar mandi luar': Bath, 'Water heater': Flame, 'Kasur queen': BedDouble, 'Kasur double': BedDouble, 'Kasur single': BedDouble, 'Smart TV': Tv, 'Meja kerja': Lamp, 'Meja belajar': Lamp, Meja: Lamp, Lemari: Archive, 'Kipas angin': Fan }

export default function RoomDetail() {
  const { typeId } = useParams()
  const nav = useNavigate()
  const s = useStore()
  const t = s.roomTypes.find(x => x.id === typeId)
  const [slide, setSlide] = useState(0)
  const [fav, setFav] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const rooms = useCatalogRooms()
  if (!t) return null
  const b = s.branches.find(x => x.id === t.branchId)!
  const avail = rooms.filter(r => r.typeId === t.id && r.status === 'kosong').length
  const dp = Math.round(t.price * t.dpPercent / 100)
  const taxed = activeTaxes(s.taxes, new Date().toISOString()).some(x => x.kind === 'ditambahkan')
  const views = (t.name === 'VIP' ? ['bed', 'desk', 'bath'] : ['bed', 'desk']) as ('bed' | 'desk' | 'bath')[]
  // Galeri: swipe di HP (scroll-snap), drag dengan mouse di laptop, plus panah & titik yang bisa diklik.
  const go = (i: number) => { const el = track.current; if (!el) return; const n = Math.max(0, Math.min(views.length - 1, i)); el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' }); setSlide(n) }
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => { if (e.pointerType !== 'mouse') return; const el = e.currentTarget; drag.current = { x: e.clientX, left: el.scrollLeft, moved: false }; el.style.scrollSnapType = 'none'; el.setPointerCapture(e.pointerId) }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 3) d.moved = true; e.currentTarget.scrollLeft = d.left - dx }
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => { const d = drag.current; if (!d) return; drag.current = null; const el = e.currentTarget; const dx = e.clientX - d.x; const base = Math.round(d.left / el.clientWidth); go(Math.abs(dx) > el.clientWidth * 0.15 ? base - Math.sign(dx) : base); setTimeout(() => { el.style.scrollSnapType = '' }, 400) }

  return <MobileShell bg="bg-white" footer={<div className="flex items-center gap-3">
    <div className="flex-1 min-w-0"><div className="text-[12px] text-ink-2">{taxed ? 'Per bulan, belum termasuk pajak' : 'Harga per bulan'}</div><div className="text-[18px] font-extrabold tnum whitespace-nowrap">{rupiah(t.price)}</div></div>
    <Button size="lg" variant={avail ? 'primary' : 'dark'} onClick={() => nav(avail ? `/cari/booking/${t.id}` : `/cari/antri/${t.id}`)} className="px-5 shrink-0">{avail ? 'Booking dengan DP' : 'Daftarkan minat'}</Button>
  </div>}>
    <div className="relative">
      <div ref={track} className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar cursor-grab active:cursor-grabbing select-none touch-pan-x" onScroll={e => { if (!drag.current) setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth)) }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onDragStart={e => e.preventDefault()}>
        {views.map(v => <div key={v} className="snap-start shrink-0 w-full"><RoomArt type={t.name} view={v} className="w-full h-auto block pointer-events-none" /></div>)}
      </div>
      {slide > 0 && <button onClick={() => go(slide - 1)} aria-label="Foto sebelumnya" className="absolute left-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-white/90 grid place-items-center shadow"><ChevronLeft size={18} /></button>}
      {slide < views.length - 1 && <button onClick={() => go(slide + 1)} aria-label="Foto berikutnya" className="absolute right-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-white/90 grid place-items-center shadow"><ChevronRight size={18} /></button>}
      <div className="absolute top-4 inset-x-4 flex justify-between">
        <button onClick={() => nav(-1)} aria-label="Kembali" className="size-10 rounded-full bg-white/90 grid place-items-center shadow"><ChevronLeft size={20} /></button>
        <div className="flex gap-2">
          <button onClick={() => setFav(v => !v)} aria-label="Simpan" className="size-10 rounded-full bg-white/90 grid place-items-center shadow"><Heart size={18} className={cn(fav && 'fill-rose-ink text-rose-ink')} /></button>
          <span className="size-10 rounded-full bg-white/90 grid place-items-center shadow"><Share2 size={18} /></span>
        </div>
      </div>
      <div className="absolute bottom-6 inset-x-0 flex justify-center gap-1.5">{views.map((v, i) => <button key={v} onClick={() => go(i)} aria-label={`Foto ${i + 1}`} className="py-2"><span className={cn('block h-1.5 rounded-full transition-all', i === slide ? 'w-5 bg-white' : 'w-1.5 bg-white/60')} /></button>)}</div>
    </div>
    <div className="-mt-4 relative bg-white rounded-t-[28px] px-5 pt-6 flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div><h1 className="text-[22px] font-extrabold m-0">Kamar {t.name}</h1><div className="text-[13px] text-ink-2 flex items-center gap-1 mt-1"><MapPin size={13} />{b.name} · {b.area}, {b.city}</div></div>
        <Badge tone="butter"><Star size={12} className="fill-current" />{b.rating}</Badge>
      </div>
      <div className="flex gap-2 flex-wrap"><Badge tone={avail ? 'sage' : 'rose'} dot>{avail ? `${avail} kamar tersedia` : `Penuh · ${s.queue.filter(q => q.typeId === t.id && q.status === 'menunggu').length} peminat`}</Badge><Badge tone="gray">{t.size}</Badge><Badge tone="lav">DP {t.dpPercent}%</Badge></div>
      <div>
        <h2 className="text-[16px] font-bold m-0 mb-3">Fasilitas kamar</h2>
        <div className="grid grid-cols-4 gap-2.5">
          {t.facilities.map(f => { const I = ICON[f] ?? Wifi; return <div key={f} className="flex flex-col items-center gap-1.5 p-2.5 rounded-2xl bg-mist text-center"><I size={20} className="text-primary" /><span className="text-[11px] font-semibold leading-tight">{f}</span></div> })}
        </div>
      </div>
      <div><h2 className="text-[16px] font-bold m-0 mb-2">Tentang kamar</h2><p className="text-[14px] text-ink-2 m-0 leading-relaxed">{t.desc} Listrik termasuk, biaya layanan kebersihan dan keamanan {rupiah(50000)}/bulan.</p></div>
      <div className="rounded-3xl bg-primary-soft p-4 flex flex-col gap-2.5">
        <div className="font-bold text-[14px]">Rincian pembayaran awal</div>
        {[['DP sekarang (' + t.dpPercent + '%)', dp], ['Sisa sewa bulan pertama', t.price - dp], ['Biaya layanan', 50000], ['Deposit jaminan (kembali saat keluar)', t.deposit]].map(([k, v]) => <div key={k as string} className="flex justify-between items-start gap-3 text-[13px]"><span className="text-ink-2 min-w-0">{k}</span><span className="font-semibold tnum shrink-0 whitespace-nowrap">{rupiah(v as number)}</span></div>)}
        <div className="text-[12px] text-ink-2 border-t border-primary/15 pt-2">Kamar langsung di-hold 24 jam setelah booking. Sisa pembayaran ditagih setelah data Anda diverifikasi.</div>
      </div>
      <div className="pb-4">
        <h2 className="text-[16px] font-bold m-0 mb-3">Alur booking</h2>
        <ol className="m-0 p-0 list-none flex flex-col gap-3">
          {[['Pilih kamar', 'Lihat fasilitas dan harga'], ['Bayar DP', 'QRIS, Virtual Account, atau e-wallet'], ['Isi data diri & verifikasi', 'Penjaga Kost memeriksa data Anda'], ['Setujui kontrak & pelunasan', 'Tanda tangan digital dengan OTP, lalu check-in']].map(([a, d], i) => <li key={a} className="flex gap-3 items-start">
            <span className="size-8 shrink-0 rounded-full bg-primary text-white text-[13px] font-bold grid place-items-center">{i + 1}</span>
            <span><span className="block font-semibold text-[14px]">{a}</span><span className="block text-[12.5px] text-ink-2">{d}</span></span>
          </li>)}
        </ol>
      </div>
    </div>
  </MobileShell>
}
