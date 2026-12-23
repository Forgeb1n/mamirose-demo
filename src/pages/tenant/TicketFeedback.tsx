import { useState } from 'react'
import { Star } from 'lucide-react'
import { useStore } from '../../store'
import { FEEDBACK_DAYS, feedbackState, type Ticket } from '../../data/types'
import { Button, Textarea, cn } from '../../components/ui'

/** Penilaian penghuni setelah tiket ditandai selesai. Tiket baru tertutup setelah dinilai (atau otomatis). */
export default function TicketFeedback({ t }: { t: Ticket }) {
  const s = useStore()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const state = feedbackState(t)
  if (!state) return null
  if (state === 'otomatis') return <div className="text-[12px] text-ink-2">Ditutup otomatis setelah {FEEDBACK_DAYS} hari tanpa respons.</div>
  if (state === 'dinilai') return <div className="text-[12.5px] text-ink-2">Ditutup · penilaian Anda {'★'.repeat(t.feedback!.rating)}{'☆'.repeat(5 - t.feedback!.rating)}{t.feedback!.comment && ` · ${t.feedback!.comment}`}</div>
  return <div className="rounded-2xl bg-butter/50 p-3 flex flex-col gap-2">
    <div className="text-[13px] font-semibold">Sudah beres? Beri penilaian untuk menutup tiket.</div>
    <div className="flex gap-1">{[1, 2, 3, 4, 5].map(n => <button key={n} onClick={() => setRating(n)} aria-label={`${n} bintang`} aria-pressed={rating === n} className="size-10 grid place-items-center"><Star size={24} className={cn(n <= rating ? 'fill-[#F2B84B] text-[#F2B84B]' : 'text-ink-3')} /></button>)}</div>
    <Textarea aria-label="Komentar" value={comment} onChange={e => setComment(e.target.value)} placeholder="Komentar (wajib bila belum beres)" className="min-h-16" />
    <div className="flex gap-2">
      <Button size="sm" variant="outline" disabled={!comment.trim()} onClick={() => { s.reopenTicket(t.id, comment); s.toast({ title: 'Tiket dibuka lagi', body: 'Penjaga Kost sudah dikabari.' }) }}>Belum beres</Button>
      <Button size="sm" className="flex-1" disabled={!rating} onClick={() => { s.rateTicket(t.id, rating, comment); s.toast({ title: 'Terima kasih', body: 'Tiket ditutup.' }) }}>Kirim & tutup tiket</Button>
    </div>
  </div>
}
