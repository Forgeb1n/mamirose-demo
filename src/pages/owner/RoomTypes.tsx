import { useState } from 'react'
import { useStore } from '../../store'
import type { RoomType } from '../../data/types'
import { PageHeader } from '../../layouts/PanelShell'
import { RoomArt } from '../../components/art'
import { Badge, Button, Card, Field, Input } from '../../components/ui'
import { rupiah } from '../../lib/format'

function TypeCard({ t }: { t: RoomType }) {
  const s = useStore()
  const [f, setF] = useState({ price: t.price, dpPercent: t.dpPercent, deposit: t.deposit })
  const rooms = s.rooms.filter(r => r.typeId === t.id)
  const dirty = f.price !== t.price || f.dpPercent !== t.dpPercent || f.deposit !== t.deposit
  return <Card className="p-4 flex flex-col gap-3">
    <div className="flex gap-3 items-center"><RoomArt type={t.name} className="w-24 rounded-2xl" /><div><div className="font-bold text-[16px]">{t.name}</div><div className="text-[12.5px] text-ink-2">{t.size} · {rooms.length} kamar</div><Badge tone="sage" className="mt-1">{rooms.filter(r => r.status === 'kosong').length} kosong</Badge></div></div>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      <div className="col-span-2 sm:col-span-1"><Field label="Harga/bulan"><Input aria-label={`Harga ${t.name}`} type="number" step={50000} value={f.price} onChange={e => setF({ ...f, price: Number(e.target.value) })} className="h-10 px-3" /></Field></div>
      <Field label="DP (%)"><Input aria-label={`DP ${t.name}`} type="number" min={0} max={100} value={f.dpPercent} onChange={e => setF({ ...f, dpPercent: Number(e.target.value) })} className="h-10 px-3" /></Field>
      <Field label="Deposit"><Input aria-label={`Deposit ${t.name}`} type="number" step={50000} value={f.deposit} onChange={e => setF({ ...f, deposit: Number(e.target.value) })} className="h-10 px-3" /></Field>
    </div>
    <div className="flex items-center justify-between text-[12.5px] text-ink-2"><span>DP = {rupiah(Math.round(f.price * f.dpPercent / 100))}</span>
      <Button size="sm" disabled={!dirty} onClick={() => { s.updateRoomType(t.id, f); s.toast({ title: `Harga ${t.name} disimpan`, body: 'Berlaku untuk booking & kontrak baru; kontrak berjalan tidak berubah.' }) }}>Simpan</Button></div>
  </Card>
}

export default function OwnerRoomTypes() {
  const s = useStore()
  return <>
    <PageHeader title="Tipe kamar & harga" desc="Harga, persentase DP, dan deposit diatur per tipe kamar di setiap cabang." />
    <div className="flex flex-col gap-8">{s.branches.map(b => <section key={b.id}>
      <h2 className="text-[18px] font-bold mb-3">{b.name} <span className="text-ink-2 font-medium text-[14px]">· {b.area}, {b.city}</span></h2>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{s.roomTypes.filter(t => t.branchId === b.id).map(t => <TypeCard key={t.id} t={t} />)}</div>
    </section>)}</div>
  </>
}
