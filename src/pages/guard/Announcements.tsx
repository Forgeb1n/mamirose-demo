import { useState } from 'react'
import { Megaphone, Send, Trash2 } from 'lucide-react'
import type { AnnouncementKind } from '../../data/types'
import { PageHeader } from '../../layouts/PanelShell'
import { Badge, Button, Card, Empty, Field, Input, Select, Textarea } from '../../components/ui'
import { relTime } from '../../lib/format'
import { KINDS, KIND_ICON, KIND_TONE } from '../../lib/announcements'
import { useGuard } from '../../lib/scope'

export default function GuardAnnouncements() {
  const { s, isOwner, branchId, me, scope } = useGuard()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [kind, setKind] = useState<AnnouncementKind>('Info')
  const [target, setTarget] = useState(isOwner ? 'all' : branchId)
  const list = s.announcements.filter(a => isOwner ? (a.branchId === 'all' || scope(a as { branchId: string })) : (a.branchId === 'all' || a.branchId === branchId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const audience = (id: string) => id === 'all' ? s.tenants.filter(t => t.status === 'aktif').length : s.tenants.filter(t => t.status === 'aktif' && t.branchId === id).length
  const to = isOwner ? target : branchId
  const valid = title.trim().length >= 3 && body.trim().length >= 5

  const send = () => {
    s.addAnnouncement({ branchId: to, title: title.trim(), body: body.trim(), kind, by: me.name })
    s.toast({ title: 'Pengumuman terkirim', body: `Tampil di aplikasi ${audience(to)} penghuni aktif ${to === 'all' ? 'di semua cabang' : s.branches.find(b => b.id === to)?.name}.`, tone: 'ok' })
    setTitle(''); setBody(''); setKind('Info')
  }

  return <>
    <PageHeader title="Pengumuman" desc="Kirim info ke seluruh penghuni. Langsung muncul di halaman penghuni." />
    <div className="grid lg:grid-cols-[minmax(0,420px)_1fr] gap-5 items-start">
      <Card className="p-5 flex flex-col gap-4">
        <div className="font-bold flex items-center gap-2"><Megaphone size={18} className="text-primary" />Buat pengumuman</div>
        <Field label="Jenis"><Select id="an-kind" value={kind} onChange={e => setKind(e.target.value as AnnouncementKind)}>{KINDS.map(k => <option key={k}>{k}</option>)}</Select></Field>
        {isOwner ? <Field label="Dikirim ke" hint={`${audience(target)} penghuni aktif`}><Select id="an-target" value={target} onChange={e => setTarget(e.target.value)}>
          <option value="all">Semua cabang</option>{s.branches.map(b => <option key={b.id} value={b.id}>{b.name} · {b.area}</option>)}</Select></Field>
          : <div className="text-[13px] text-ink-2 rounded-2xl bg-mist border border-line px-4 py-3">Dikirim ke <b>{audience(branchId)} penghuni aktif</b> di cabang Anda.</div>}
        <Field label="Judul"><Input id="an-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="Mis. Air mati sementara hari Kamis" maxLength={80} /></Field>
        <Field label="Isi pengumuman"><Textarea id="an-body" value={body} onChange={e => setBody(e.target.value)} placeholder="Tulis info yang perlu diketahui penghuni" /></Field>
        <Button block disabled={!valid} onClick={send}><Send size={16} />Kirim ke penghuni</Button>
      </Card>

      <div className="flex flex-col gap-3">
        <div className="font-bold text-[15px]">Riwayat ({list.length})</div>
        {list.length === 0 && <Card><Empty icon={<Megaphone size={22} />} title="Belum ada pengumuman" /></Card>}
        {list.map(a => { const Icon = KIND_ICON[a.kind]; return <Card key={a.id} className="p-4 flex gap-3">
          <span className={`size-11 shrink-0 rounded-2xl grid place-items-center ${KIND_TONE[a.kind].icon}`}><Icon size={19} /></span>
          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap"><Badge tone={KIND_TONE[a.kind].badge}>{a.kind}</Badge><Badge>{a.branchId === 'all' ? 'Semua cabang' : s.branches.find(b => b.id === a.branchId)?.name}</Badge></div>
            <div className="font-bold text-[14.5px]">{a.title}</div>
            <p className="text-[13px] text-ink-2 m-0">{a.body}</p>
            <div className="text-[11.5px] text-ink-3">{relTime(a.createdAt)} · {a.by}</div>
          </div>
          {(isOwner || a.branchId !== 'all') && <button aria-label="Hapus pengumuman" onClick={() => { s.deleteAnnouncement(a.id); s.toast({ title: 'Pengumuman dihapus', tone: 'info' }) }} className="size-10 shrink-0 rounded-full hover:bg-rose text-ink-3 hover:text-rose-ink grid place-items-center"><Trash2 size={16} /></button>}
        </Card> })}
      </div>
    </div>
  </>
}
