import { useState } from 'react'
import { ShieldBan } from 'lucide-react'
import { useStore } from '../../store'
import { PageHeader } from '../../layouts/PanelShell'
import { Button, Card, Empty, Field, Input, Select, Textarea } from '../../components/ui'
import { tgl } from '../../lib/format'
import { findBlacklist } from '../../lib/blacklist'

const blank = { name: '', phone: '', nik: '', reason: '' }

export default function OwnerBlacklist() {
  const s = useStore()
  const [f, setF] = useState(blank)
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })
  const pick = (id: string) => { const t = s.tenants.find(x => x.id === id); setF(t ? { ...f, name: t.name, phone: t.phone, nik: t.nik } : blank) }
  const dup = !!findBlacklist(s.blacklist, f)
  const valid = f.name.trim() && f.reason.trim() && (f.phone.replace(/\D/g, '').length >= 10 || f.nik.replace(/\D/g, '').length === 16) && !dup
  const save = () => { s.addBlacklist({ name: f.name.trim(), phone: f.phone.trim(), nik: f.nik.trim(), reason: f.reason.trim() }); s.toast({ title: 'Masuk daftar hitam', body: 'Customer tidak diberi tahu.' }); setF(blank) }

  return <>
    <PageHeader title="Daftar hitam" desc="Customer tidak diberi tahu. Saat masuk dengan akunnya, semua kamar terlihat penuh dan ia tidak menerima kabar kamar tersedia." />
    <div className="grid lg:grid-cols-[1fr_1.3fr] gap-5 items-start">
      <Card className="p-5 flex flex-col gap-3">
        <Field label="Ambil dari data penghuni (opsional)"><Select id="bl-pick" value="" onChange={e => pick(e.target.value)}><option value="">Pilih penghuni…</option>{[...s.tenants].sort((a, b) => a.name.localeCompare(b.name)).map(t => <option key={t.id} value={t.id}>{t.name}{t.status === 'keluar' ? ' (sudah keluar)' : ''}</option>)}</Select></Field>
        <Field label="Nama"><Input id="bl-name" value={f.name} onChange={set('name')} /></Field>
        <Field label="Nomor HP"><Input id="bl-phone" value={f.phone} onChange={set('phone')} /></Field>
        <Field label="NIK" hint="Isi nomor HP, NIK, atau keduanya"><Input id="bl-nik" value={f.nik} onChange={set('nik')} /></Field>
        <Field label="Alasan (hanya terlihat Owner)"><Textarea id="bl-reason" value={f.reason} onChange={set('reason')} /></Field>
        {dup && <div className="text-[12.5px] text-rose-ink">Nomor atau NIK ini sudah ada di daftar.</div>}
        <Button disabled={!valid} onClick={save}>Tambahkan</Button>
      </Card>
      {s.blacklist.length === 0 ? <Card><Empty icon={<ShieldBan />} title="Daftar masih kosong" /></Card> : <Card className="divide-y divide-line">
        {s.blacklist.map(b => <div key={b.id} className="p-4 flex items-start gap-3 text-[13px]">
          <div className="flex-1 min-w-0"><div className="font-semibold text-[14px]">{b.name}</div><div className="text-ink-2 tnum">{[b.phone, b.nik].filter(Boolean).join(' · ')}</div><div className="break-words">{b.reason}</div><div className="text-[11.5px] text-ink-3">Sejak {tgl(b.createdAt)}</div></div>
          <Button size="sm" variant="outline" onClick={() => { s.removeBlacklist(b.id); s.toast({ title: `${b.name} dikeluarkan dari daftar hitam` }) }}>Keluarkan</Button>
        </div>)}
      </Card>}
    </div>
  </>
}
