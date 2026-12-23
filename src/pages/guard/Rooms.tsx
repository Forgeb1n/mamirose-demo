import { useState } from 'react'
import { Wrench } from 'lucide-react'
import type { RoomStatus } from '../../data/types'
import { PageHeader } from '../../layouts/PanelShell'
import { Avatar, Badge, Button, Card, Modal, ROOM_STATUS, TICKET_STATUS, Tabs, cn } from '../../components/ui'
import { initials, rupiah, tgl, tglPanjang } from '../../lib/format'
import { OwnerFilter, useGuard } from '../../lib/scope'

export default function GuardRooms() {
  const g = useGuard()
  const { s, me, all, seesDeposit } = g
  const [pick, setPick] = useState(s.branches[0].id)
  const branchId = all ? pick : g.branchId
  const branch = s.branches.find(b => b.id === branchId)!
  const floors = Array.from({ length: branch.floors }, (_, i) => i + 1)
  const [floor, setFloor] = useState<string>('all')
  const [sel, setSel] = useState<string | null>(null)
  const rooms = s.rooms.filter(r => r.branchId === branchId && (floor === 'all' || r.floor === Number(floor)))
  const room = s.rooms.find(r => r.id === sel)
  const tenant = room && s.tenants.find(t => t.roomId === room.id && t.status !== 'keluar')
  const contract = tenant && s.contracts.find(c => c.tenantId === tenant.id && c.status !== 'selesai')
  const type = room && s.roomTypes.find(t => t.id === room.typeId)
  const tks = room ? s.tickets.filter(t => t.roomId === room.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : []
  const booking = room && s.bookings.find(b => b.roomId === room.id && (b.status === 'menunggu_bayar' || b.status === 'dp_lunas'))

  const setStatus = (st: RoomStatus) => { s.setRoomStatus(room!.id, st); s.toast({ title: `Kamar ${room!.number} ditandai ${ROOM_STATUS[st].label.toLowerCase()}` }) }

  return <>
    <PageHeader title="Denah kamar" desc={`${branch.name} · status diperbarui otomatis dari booking, pembayaran, dan tiket`} right={<><OwnerFilter />{all && <Tabs value={pick} onChange={v => { setPick(v); setFloor('all') }} items={s.branches.map(b => ({ value: b.id, label: b.name.replace('Kost ', '') }))} />}<Tabs value={floor} onChange={setFloor} items={[{ value: 'all', label: 'Semua lantai' }, ...floors.map(f => ({ value: String(f), label: `Lantai ${f}` }))]} /></>} />
    <div className="flex flex-wrap gap-2 mb-5">{(Object.keys(ROOM_STATUS) as RoomStatus[]).map(st => <Badge key={st} tone={ROOM_STATUS[st].tone} dot>{ROOM_STATUS[st].label} · {s.rooms.filter(r => r.branchId === branchId && r.status === st).length}</Badge>)}</div>
    <div className="flex flex-col gap-6">
      {floors.filter(f => floor === 'all' || f === Number(floor)).map(f => <Card key={f} className="p-5">
        <div className="font-bold mb-4">Lantai {f}</div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(78px,1fr))] gap-2 sm:gap-3">
          {rooms.filter(r => r.floor === f).map(r => {
            const t = s.tenants.find(x => x.roomId === r.id && x.status !== 'keluar'), rt = s.roomTypes.find(x => x.id === r.typeId)!
            const hasTicket = s.tickets.some(x => x.roomId === r.id && x.status !== 'selesai')
            return <button key={r.id} onClick={() => setSel(r.id)} className={cn('relative aspect-square rounded-2xl border p-2.5 flex flex-col justify-between text-left transition hover:-translate-y-0.5 hover:shadow-md', ROOM_STATUS[r.status].swatch)}>
              <span className="flex items-center justify-between"><span className="font-extrabold text-[16px] tnum">{r.number}</span>{hasTicket && <Wrench size={13} />}</span>
              <span className="text-[10.5px] font-bold uppercase tracking-wide opacity-80">{rt.name}</span>
              <span className="text-[11px] font-semibold truncate">{t ? initials(t.name) + ' · ' + t.name.split(' ')[0] : ROOM_STATUS[r.status].label}</span>
            </button>
          })}
        </div>
      </Card>)}
    </div>
    <Modal open={!!room} onClose={() => setSel(null)} title={room ? `Kamar ${room.number}` : ''} wide>
      {room && type && <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2"><Badge tone={ROOM_STATUS[room.status].tone} dot>{ROOM_STATUS[room.status].label}</Badge><Badge tone="gray">Tipe {type.name} · {rupiah(type.price)}/bln</Badge><Badge tone="gray">Lantai {room.floor}</Badge></div>
        {tenant && contract ? <Card className="p-4 flex items-center gap-3">
          <Avatar name={tenant.name} size={44} /><div className="flex-1 min-w-0"><div className="font-bold">{tenant.name}</div><div className="text-[12.5px] text-ink-2">{tenant.phone} · {tenant.job}</div><div className="text-[12.5px] text-ink-2">Menyewa sejak {tgl(contract.start)}{seesDeposit(contract.branchId) && ` · deposit ${rupiah(contract.deposit)}`}</div></div>
        </Card> : booking ? <Card className="p-4 text-[13.5px]"><b>{booking.name}</b> · {booking.status === 'menunggu_bayar' ? 'menunggu pembayaran DP' : 'DP lunas, menunggu verifikasi'} · masuk {tglPanjang(booking.moveIn)}</Card>
          : <p className="text-[13.5px] text-ink-2 m-0">Belum ada penghuni.</p>}
        <div><div className="font-bold text-[14px] mb-2">Fasilitas</div><div className="flex flex-wrap gap-1.5">{type.facilities.map(f => <Badge key={f} tone="gray">{f}</Badge>)}</div></div>
        <div><div className="font-bold text-[14px] mb-2">Riwayat maintenance ({tks.length})</div>
          <div className="flex flex-col max-h-56 overflow-y-auto">{tks.length === 0 ? <span className="text-[13px] text-ink-2">Belum ada.</span> : tks.map(t => <div key={t.id} className="flex items-center gap-3 py-2 border-t border-line first:border-0 text-[13px]"><span className="flex-1 min-w-0 truncate"><b>{t.title}</b> · {t.category}</span><span className="text-ink-2">{tgl(t.createdAt)}</span>{t.cost > 0 && <span className="tnum font-semibold">{rupiah(t.cost)}</span>}<Badge tone={TICKET_STATUS[t.status].tone}>{TICKET_STATUS[t.status].label}</Badge></div>)}</div>
        </div>
        {(room.status === 'kosong' || room.status === 'perbaikan') && <div className="flex gap-2 flex-wrap">
          {room.status === 'kosong' ? <Button variant="soft" size="sm" onClick={() => setStatus('perbaikan')}>Tandai perbaikan</Button> : <Button variant="soft" size="sm" onClick={() => setStatus('kosong')}>Tandai siap disewa</Button>}
          <Button variant="outline" size="sm" onClick={() => { s.createTicket({ roomId: room.id, category: 'Lainnya', title: 'Pemeriksaan rutin kamar', desc: 'Dibuat oleh Penjaga Kost', priority: 'Rendah', hasPhoto: false, by: me.name }); s.toast({ title: 'Tiket dibuat', body: `Kamar ${room.number}` }) }}>Buat tiket</Button>
        </div>}
      </div>}
    </Modal>
  </>
}
