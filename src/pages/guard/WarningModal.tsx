import { useState } from 'react'
import { Badge, Button, Field, Input, Modal, Textarea, cn } from '../../components/ui'
import { tglJam } from '../../lib/format'
import { useGuard } from '../../lib/scope'

const TEMPLATES: [string, string][] = [
  ['Pembayaran terlambat', 'Tagihan Anda sudah lewat jatuh tempo. Mohon segera dilunasi lewat menu Tagihan.'],
  ['Kebisingan', 'Kami menerima keluhan suara bising dari kamar Anda. Mohon jaga ketenangan, terutama setelah pukul 22.00.'],
  ['Kebersihan', 'Mohon jaga kebersihan kamar dan area bersama.'],
  ['Tamu menginap', 'Mohon perhatikan peraturan kost tentang tamu menginap.'],
]

/** Kirim teguran ke satu penghuni, sekaligus melihat riwayatnya. */
export default function WarningModal({ tenantId, onClose }: { tenantId: string | null; onClose: () => void }) {
  const { s, me } = useGuard()
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const tenant = s.tenants.find(t => t.id === tenantId)
  const history = s.warnings.filter(w => w.tenantId === tenantId)
  const close = () => { setSubject(''); setMessage(''); onClose() }
  const send = () => {
    s.sendWarning({ tenantId: tenant!.id, subject: subject.trim(), message: message.trim(), by: me.name })
    s.toast({ title: `Teguran terkirim ke ${tenant!.name}`, body: 'Lewat notifikasi aplikasi dan WhatsApp (simulasi).' })
    close()
  }

  return <Modal open={!!tenant} onClose={close} title={`Tegur ${tenant?.name ?? ''}`} footer={<><Button variant="ghost" onClick={close}>Batal</Button><Button disabled={!subject.trim() || !message.trim()} onClick={send}>Kirim teguran</Button></>}>
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">{TEMPLATES.map(([k, v]) => <button key={k} onClick={() => { setSubject(k); setMessage(v) }} className={cn('h-9 px-3 rounded-full border text-[12.5px] font-semibold', subject === k ? 'border-primary bg-primary-soft text-primary' : 'border-line')}>{k}</button>)}</div>
      <Field label="Perihal"><Input id="wr-subject" value={subject} onChange={e => setSubject(e.target.value)} placeholder="Mis. parkir motor" /></Field>
      <Field label="Pesan untuk penghuni"><Textarea id="wr-message" value={message} onChange={e => setMessage(e.target.value)} /></Field>
      <div><div className="font-bold text-[14px] mb-2">Riwayat teguran ({history.length})</div>
        {history.length === 0 ? <span className="text-[13px] text-ink-2">Belum pernah ditegur.</span> : <div className="max-h-48 overflow-y-auto">{history.map(w => <div key={w.id} className="py-2 border-t border-line first:border-0 text-[13px]">
          <div className="flex items-center justify-between gap-2"><b>{w.subject}</b><Badge tone={w.readAt ? 'sage' : 'butter'}>{w.readAt ? 'Sudah dibaca' : 'Belum dibaca'}</Badge></div>
          <div className="text-ink-2 break-words">{w.message}</div>
          <div className="text-[11.5px] text-ink-3">{tglJam(w.createdAt)} · {w.by}</div>
        </div>)}</div>}
      </div>
    </div>
  </Modal>
}
