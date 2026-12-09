import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../store'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import Checkout from '../../components/Checkout'

export default function BookingPay() {
  const { bookingId } = useParams()
  const nav = useNavigate()
  const s = useStore()
  const b = s.bookings.find(x => x.id === bookingId)
  if (!b) return null
  const t = s.roomTypes.find(x => x.id === b.typeId)!, br = s.branches.find(x => x.id === b.branchId)!
  const room = s.rooms.find(r => r.id === b.roomId)!
  return <MobileShell>
    <TopBar title="Pembayaran DP" back="/penghuni" />
    <div className="px-5 pb-8">
      {b.status !== 'menunggu_bayar' ? <div className="text-center text-ink-2 py-10">DP untuk booking ini sudah dibayar.</div> :
        <Checkout amount={b.dpAmount} reference={b.code} merchant={`${br.name}`} expiresAt={b.holdUntil}
          items={[{ desc: `DP ${t.dpPercent}% Kamar ${t.name} no. ${room.number}`, amount: b.dpAmount }]}
          onPaid={m => { s.payBooking(b.id, m); s.toast({ title: 'DP berhasil dibayar', body: `Kamar ${room.number} dipesan atas nama ${b.name}.` }); nav(`/cari/daftar/${b.id}`, { replace: true }) }} />}
    </div>
  </MobileShell>
}
