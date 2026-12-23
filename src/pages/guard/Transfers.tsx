import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { depositDiff, isOpenTransfer } from '../../data/types'
import { Avatar, Badge, Button, Card, Empty, Field, Input, Modal, Textarea } from '../../components/ui'
import { rupiah, tgl } from '../../lib/format'
import { useGuard } from '../../lib/scope'

const STATUS = { diajukan: ['Perlu dicek', 'butter'], menunggu_owner: ['Menunggu Owner', 'peach'], selesai: ['Selesai', 'sage'], ditolak: ['Ditolak', 'rose'], dibatalkan: ['Dibatalkan', 'gray'] } as const

/** Tab pindah kamar di Pendaftaran: Penjaga mengecek kamar, Owner memutuskan. */
export default function Transfers() {
  const { s, scope, all, isOwner, me, branchShort, seesDeposit } = useGuard()
  const [sel, setSel] = useState<string | null>(null)
  const [damage, setDamage] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const list = s.transfers.filter(scope).sort((a, b) => (isOpenTransfer(a) ? 0 : 1) - (isOpenTransfer(b) ? 0 : 1) || b.createdAt.localeCompare(a.createdAt))
  const cur = s.transfers.find(r => r.id === sel)
  const c = cur && s.contracts.find(x => x.id === cur.contractId)
  const toRoom = cur && s.rooms.find(r => r.id === cur.toRoomId), toType = s.roomTypes.find(x => x.id === toRoom?.typeId)
  const roomNo = (id: string) => s.rooms.find(r => r.id === id)?.number
  const tenant = (id: string) => s.tenants.find(t => t.id === id)!
  const value = damage ?? cur?.inspection?.damage ?? 0
  const diff = c && toType ? depositDiff(c.deposit, toType.deposit, value) : 0
  const close = () => { setSel(null); setDamage(null); setNote('') }
  const done = (title: string, body?: string) => { s.toast({ title, body }); close() }

  if (!list.length) return <Card><Empty icon={<ArrowLeftRight />} title="Belum ada pengajuan pindah kamar" body="Pengajuan dari penghuni muncul di sini." /></Card>
  return <>
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
      {list.map(r => { const t = tenant(r.tenantId)
        return <Card key={r.id} className={`p-5 flex flex-col gap-3 ${isOpenTransfer(r) ? '' : 'opacity-70'}`}>
          <div className="flex items-center gap-3"><Avatar name={t.name} size={44} />
            <div className="flex-1 min-w-0"><div className="font-bold truncate">{t.name}</div><div className="text-[12.5px] text-ink-2">{all && branchShort(r.branchId) + ' · '}rencana {tgl(r.date)}</div></div>
            <Badge tone={STATUS[r.status][1]}>{STATUS[r.status][0]}</Badge></div>
          <div className="rounded-xl bg-mist p-2.5 text-[13px]"><b>Kamar {roomNo(r.fromRoomId)} → {roomNo(r.toRoomId)}</b><div className="text-ink-2 break-words">{r.reason}</div></div>
          {isOpenTransfer(r) && (isOwner || r.status === 'diajukan') && <Button onClick={() => setSel(r.id)}>{r.status === 'menunggu_owner' ? 'Tinjau & putuskan' : 'Cek kamar'}</Button>}
        </Card> })}
    </div>
    <Modal open={!!cur} onClose={close} title={cur?.status === 'menunggu_owner' ? 'Persetujuan pindah kamar' : 'Cek kamar sebelum pindah'}
      footer={cur && <><Button variant={isOwner ? 'danger' : 'ghost'} onClick={() => { if (isOwner) { s.closeTransfer(cur.id, 'ditolak', note); done('Pindah kamar ditolak', 'Penghuni diberi tahu.') } else close() }}>{isOwner ? 'Tolak' : 'Batal'}</Button>
        {cur.status === 'menunggu_owner'
          ? <Button onClick={() => { s.approveTransfer(cur.id, value, note); done('Pindah kamar disetujui', 'Kontrak, status kamar, dan deposit diperbarui.') }}>Setujui pindah</Button>
          : <Button onClick={() => { s.inspectTransfer(cur.id, { damage: value, note, by: me.name }); done(isOwner ? 'Hasil cek disimpan' : 'Dikirim ke Owner') }}>{isOwner ? 'Simpan hasil cek' : 'Kirim ke Owner'}</Button>}</>}>
      {cur && c && toType && <div className="flex flex-col gap-4">
        <div className="text-[13.5px]"><b>{tenant(cur.tenantId).name}</b> · kamar {roomNo(cur.fromRoomId)} → {roomNo(cur.toRoomId)} ({toType.name})</div>
        {cur.inspection && <div className="rounded-2xl bg-butter/50 p-3 text-[13px]">Dicek {cur.inspection.by}{cur.inspection.note && `: ${cur.inspection.note}`}</div>}
        <Field label="Biaya kerusakan kamar lama (Rp)" hint="Isi 0 bila tidak ada"><Input id="tr-dmg" type="number" min={0} step={5000} value={value} onChange={e => setDamage(Math.max(0, Number(e.target.value)))} /></Field>
        {(isOwner || seesDeposit(cur.branchId)) && <div className="rounded-2xl bg-mist p-3 text-[13px] flex flex-col gap-1">
          {isOwner && <div className="flex justify-between"><span className="text-ink-2">Sewa per bulan</span><b className="tnum">{rupiah(c.monthlyRent)} → {rupiah(toType.price)}</b></div>}
          <div className="flex justify-between"><span className="text-ink-2">Deposit</span><b className="tnum">{rupiah(c.deposit)} → {rupiah(toType.deposit)}</b></div>
          <div className="flex justify-between"><span className="text-ink-2">{diff > 0 ? 'Ditagihkan ke penghuni' : 'Dikembalikan ke penghuni'}</span><b className="tnum text-primary">{rupiah(Math.abs(diff))}</b></div>
        </div>}
        <Field label={cur.status === 'menunggu_owner' ? 'Catatan untuk penghuni' : 'Catatan pemeriksaan'}><Textarea id="tr-note" value={note} onChange={e => setNote(e.target.value)} /></Field>
      </div>}
    </Modal>
  </>
}
