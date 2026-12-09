import { useNavigate } from 'react-router-dom'
import { DoorOpen, LogOut, MessageCircle, Phone, Wallet } from 'lucide-react'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { Avatar, Badge, Button, Card } from '../../components/ui'
import { rupiah, tglPanjang } from '../../lib/format'
import { useTenant, waLink } from './shared'

export default function TenantProfile() {
  const nav = useNavigate()
  const { s, tenant, room, branch, contract, guards } = useTenant()
  return <MobileShell nav="auto">
    <TopBar title="Profil" />
    <div className="px-5 flex flex-col gap-4 pb-6">
      <div className="flex flex-col items-center gap-2 py-2">
        <Avatar name={tenant.name} size={76} />
        <div className="font-extrabold text-[19px]">{tenant.name}</div>
        <div className="text-[13px] text-ink-2">{branch.name} · Kamar {room.number} · sejak {tglPanjang(tenant.joinedAt)}</div>
      </div>
      {contract && <Card className="p-5 flex flex-col gap-2">
        <div className="flex items-center justify-between"><span className="flex items-center gap-2 font-bold text-[14px]"><Wallet size={18} className="text-primary" />Deposit jaminan</span>
          <Badge tone={contract.depositStatus === 'ditahan' ? 'sage' : contract.depositStatus === 'belum' ? 'butter' : 'gray'}>{contract.depositStatus === 'ditahan' ? 'Ditahan pengelola' : contract.depositStatus === 'belum' ? 'Belum dibayar' : 'Dikembalikan'}</Badge></div>
        <div className="text-[24px] font-extrabold tnum">{rupiah(contract.deposit)}</div>
        <div className="text-[12.5px] text-ink-2">Tidak hangus. Dikembalikan saat checkout setelah pemeriksaan kamar, dikurangi biaya kerusakan bila ada.</div>
        <Button variant="soft" onClick={() => nav('/penghuni/checkout')}><DoorOpen size={16} />Ajukan checkout</Button>
      </Card>}
      <Card className="divide-y divide-line">
        {[['NIK', tenant.nik.replace(/(\d{6})\d{6}(\d{4})/, '$1••••••$2')], ['Nomor HP', tenant.phone], ['Email', tenant.email], ['Pekerjaan', tenant.job], ['Kontak darurat', `${tenant.emergencyName} · ${tenant.emergencyPhone}`]].map(([k, v]) =>
          <div key={k} className="flex justify-between gap-4 px-4 py-3 text-[13.5px]"><span className="text-ink-2">{k}</span><span className="font-semibold text-right">{v}</span></div>)}
      </Card>
      <h2 className="text-[16px] font-bold m-0">Penjaga Kost {branch.name}</h2>
      <div className="flex flex-col gap-3">
        {guards.map(g => <Card key={g.id} className="p-3.5 flex items-center gap-3">
          <Avatar name={g.name} size={44} tone="sky" />
          <div className="flex-1 min-w-0"><div className="font-bold text-[14px] truncate">{g.name}</div><div className="text-[12px] text-ink-2">Shift {g.shift} · {g.hours}</div><div className="text-[12.5px] font-semibold text-primary tnum">{g.phone}</div></div>
          <a href={`tel:${g.phone.replace(/\D/g, '')}`} aria-label={`Telepon ${g.name}`} className="size-10 rounded-full bg-primary text-white grid place-items-center"><Phone size={17} /></a>
          <a href={waLink(g.phone)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${g.name}`} className="size-10 rounded-full bg-sage text-sage-ink grid place-items-center"><MessageCircle size={17} /></a>
        </Card>)}
      </div>
      <Button variant="outline" onClick={() => { s.setRole(null); nav('/') }}><LogOut size={16} />Keluar</Button>
    </div>
  </MobileShell>
}
