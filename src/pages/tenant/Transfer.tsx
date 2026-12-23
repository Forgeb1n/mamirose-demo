import { useState } from 'react'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { depositDiff, isOpenCheckout, isOpenTransfer } from '../../data/types'
import { Badge, Button, Card, Field, Input, Select, Textarea } from '../../components/ui'
import { iso, rupiah, tglPanjang } from '../../lib/format'
import { useTenant } from './shared'

const STATUS = { diajukan: ['Menunggu cek kamar', 'butter'], menunggu_owner: ['Menunggu persetujuan Owner', 'butter'], selesai: ['Selesai', 'sage'], ditolak: ['Ditolak', 'rose'], dibatalkan: ['Dibatalkan', 'gray'] } as const

export default function TenantTransfer() {
  const { s, tenant, room, type, contract } = useTenant()
  const [toId, setTo] = useState('')
  const [date, setDate] = useState(iso(new Date()))
  const [reason, setReason] = useState('')
  const mine = s.transfers.filter(r => r.tenantId === tenant.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const open = mine.find(isOpenTransfer)
  const leaving = s.checkoutRequests.some(r => r.tenantId === tenant.id && isOpenCheckout(r))
  const options = s.rooms.filter(r => r.branchId === room.branchId && r.status === 'kosong').sort((a, b) => a.number.localeCompare(b.number))
  const to = s.rooms.find(r => r.id === toId), toType = s.roomTypes.find(x => x.id === to?.typeId)
  const diff = toType && contract ? depositDiff(contract.deposit, toType.deposit, 0) : 0
  const roomNo = (id: string) => s.rooms.find(r => r.id === id)?.number

  return <MobileShell nav="auto">
    <TopBar title="Pindah kamar" back="/penghuni" />
    <div className="px-5 flex flex-col gap-4 pb-6">
      <Card className="p-4"><div className="font-bold text-[14.5px]">Kamar sekarang: {room.number} · {type.name}</div><div className="text-[12.5px] text-ink-2">{contract && rupiah(contract.monthlyRent)}/bulan</div></Card>

      {!open && (leaving || contract?.status !== 'aktif' ? <Card className="p-4 text-[13px] text-ink-2">Pindah kamar tidak bisa diajukan selama proses checkout berjalan.</Card>
        : options.length === 0 ? <Card className="p-4 text-[13px] text-ink-2">Belum ada kamar kosong di kost ini.</Card>
        : <Card className="p-5 flex flex-col gap-4">
          <Field label="Pindah ke kamar"><Select id="tr-room" value={toId} onChange={e => setTo(e.target.value)}><option value="">Pilih kamar kosong</option>
            {options.map(r => { const x = s.roomTypes.find(t => t.id === r.typeId)!; return <option key={r.id} value={r.id}>{r.number} · {x.name} · {rupiah(x.price)}/bln</option> })}</Select></Field>
          {toType && <div className="rounded-2xl bg-mist p-3 text-[13px] flex flex-col gap-1">
            <div className="flex justify-between"><span className="text-ink-2">Sewa baru, belum termasuk layanan & pajak</span><b className="tnum">{rupiah(toType.price)}</b></div>
            <div className="flex justify-between"><span className="text-ink-2">{diff > 0 ? 'Tambahan deposit' : diff < 0 ? 'Deposit dikembalikan' : 'Deposit'}</span><b className="tnum">{diff ? rupiah(Math.abs(diff)) : 'Tetap'}</b></div>
          </div>}
          <Field label="Rencana tanggal pindah"><Input id="tr-date" type="date" value={date} min={iso(new Date())} onChange={e => setDate(e.target.value)} /></Field>
          <Field label="Alasan"><Textarea id="tr-why" value={reason} onChange={e => setReason(e.target.value)} placeholder="Mis. ingin kamar yang lebih besar" /></Field>
          <ul className="m-0 pl-5 text-[12.5px] text-ink-2"><li>Tanpa prorata: sewa baru berlaku mulai tagihan berikutnya.</li><li>Kamar lama diperiksa dulu; biaya kerusakan dipotong dari deposit.</li></ul>
          <Button block disabled={!to || !date || !reason.trim()} onClick={() => { s.requestTransfer({ tenantId: tenant.id, toRoomId: toId, date, reason: reason.trim() }); setTo(''); setReason(''); s.toast({ title: 'Pengajuan pindah terkirim', body: 'Kamar tujuan ditahan untuk Anda sampai diputuskan.' }) }}>Ajukan pindah kamar</Button>
        </Card>)}

      {mine.map(r => <Card key={r.id} className="p-4 flex flex-col gap-2 text-[13px]">
        <div className="flex items-center justify-between gap-2"><b className="text-[14px]">Kamar {roomNo(r.fromRoomId)} → {roomNo(r.toRoomId)}</b><Badge tone={STATUS[r.status][1]}>{STATUS[r.status][0]}</Badge></div>
        <div className="text-ink-2">Rencana {tglPanjang(r.date)} · {r.reason}</div>
        {r.result && <div className="rounded-xl bg-mist p-3 text-[12.5px]">Sewa {rupiah(r.result.newRent)} · deposit {rupiah(r.result.newDeposit)}{r.result.damage > 0 && ` · potongan kerusakan ${rupiah(r.result.damage)}`}{r.result.topUp > 0 && ` · tambahan deposit ${rupiah(r.result.topUp)}`}{r.result.refund > 0 && ` · dikembalikan ${rupiah(r.result.refund)}`}</div>}
        {r.ownerNote && <div className="text-ink-2">Catatan: {r.ownerNote}</div>}
        {r.status === 'diajukan' && <Button size="sm" variant="outline" onClick={() => s.closeTransfer(r.id, 'dibatalkan')}>Batalkan pengajuan</Button>}
      </Card>)}
    </div>
  </MobileShell>
}
