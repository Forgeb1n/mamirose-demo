import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BellOff, ChevronLeft } from 'lucide-react'
import { MobileShell } from '../../layouts/MobileShell'
import { Badge, Card, Empty } from '../../components/ui'
import { relTime } from '../../lib/format'
import { KIND_ICON, KIND_TONE } from '../../lib/announcements'
import { useTenant } from './shared'

export default function TenantAnnouncements() {
  const { s, tenant, announcements, read, branch } = useTenant()
  const ids = announcements.map(a => a.id)
  // yang baru dibuka ditandai "baru" dulu, lalu dianggap terbaca saat halaman ditutup
  const fresh = new Set(announcements.filter(a => !read.includes(a.id)).map(a => a.id))
  useEffect(() => () => { s.markAnnouncementsRead(tenant.id, ids) }, [tenant.id, ids.join(',')])

  return <MobileShell nav="auto">
    <div className="px-5 pt-6 pb-4 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Link to="/penghuni" aria-label="Kembali" className="size-11 rounded-full bg-white border border-line grid place-items-center"><ChevronLeft size={20} /></Link>
        <div><h1 className="text-[20px] font-extrabold m-0">Pengumuman</h1><div className="text-[12.5px] text-ink-2">Info dari pengelola · {branch.name}</div></div>
      </div>
      {announcements.length === 0 && <Card><Empty icon={<BellOff size={22} />} title="Belum ada pengumuman" body="Info dari pengelola kost akan muncul di sini." /></Card>}
      {announcements.map(a => { const Icon = KIND_ICON[a.kind]; return <Card key={a.id} className={`p-4 flex gap-3 ${fresh.has(a.id) ? 'border-primary/40' : ''}`}>
        <span className={`size-11 shrink-0 rounded-2xl grid place-items-center ${KIND_TONE[a.kind].icon}`}><Icon size={19} /></span>
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 flex-wrap"><Badge tone={KIND_TONE[a.kind].badge}>{a.kind}</Badge>{fresh.has(a.id) && <Badge tone="dark">Baru</Badge>}</div>
          <div className="font-bold text-[14.5px] leading-snug">{a.title}</div>
          <p className="text-[13px] text-ink-2 m-0 leading-relaxed">{a.body}</p>
          <div className="text-[11.5px] text-ink-3">{relTime(a.createdAt)} · {a.branchId === 'all' ? 'Semua cabang' : 'Khusus ' + branch.name}</div>
        </div>
      </Card> })}
    </div>
  </MobileShell>
}
