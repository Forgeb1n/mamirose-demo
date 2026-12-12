import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BellOff, ChevronRight } from 'lucide-react'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { Badge, Card, Empty, cn } from '../../components/ui'
import { relTime } from '../../lib/format'
import { useStore } from '../../store'

/** Semua notifikasi aplikasi untuk akun ini. Yang baru ditandai, lalu dianggap terbaca saat halaman ditutup. */
export default function Notifications() {
  const s = useStore()
  const nav = useNavigate()
  const uid = s.session.userId!
  const notes = s.outbox.filter(o => o.userId === uid && o.channel === 'push')
  const fresh = new Set(notes.filter(o => !o.readAt).map(o => o.id))
  useEffect(() => () => { useStore.getState().markNotificationsRead(uid) }, [uid])

  return <MobileShell nav="auto">
    <TopBar title="Notifikasi" back="/penghuni" />
    <div className="px-5 flex flex-col gap-3 pb-6">
      {notes.length === 0 ? <Card><Empty icon={<BellOff size={22} />} title="Belum ada notifikasi" body="Info persetujuan, kamar yang Anda minati, dan pembayaran akan muncul di sini dan dikirim lewat email." /></Card>
        : <Card className="divide-y divide-line">
          {notes.map(o => <button key={o.id} disabled={!o.href} onClick={() => o.href && nav(o.href)} className={cn('w-full text-left p-4 flex gap-3 items-start', fresh.has(o.id) && 'bg-primary-soft/40')}>
            <span className="size-9 shrink-0 rounded-full bg-primary-soft grid place-items-center"><img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="Mami Rose" className="w-5 h-auto" /></span>
            <div className="flex-1 min-w-0 text-[13px]"><div className="font-semibold flex items-center gap-2">{o.title}{fresh.has(o.id) && <Badge tone="dark">Baru</Badge>}</div><div className="text-ink-2">{o.body}</div><div className="text-[11.5px] text-ink-3 mt-1">{relTime(o.createdAt)}</div></div>
            {o.href && <ChevronRight size={16} className="text-ink-3 shrink-0 self-center" />}
          </button>)}
        </Card>}
      <div className="text-[12px] text-ink-3">Notifikasi juga dikirim ke email Anda.</div>
    </div>
  </MobileShell>
}
