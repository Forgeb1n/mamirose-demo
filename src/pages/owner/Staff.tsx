import { MessageCircle, Phone } from 'lucide-react'
import { useStore } from '../../store'
import { PageHeader } from '../../layouts/PanelShell'
import { Avatar, Badge, Card } from '../../components/ui'
import { waLink } from '../tenant/shared'

export default function OwnerStaff() {
  const s = useStore()
  return <>
    <PageHeader title="Penjaga Kost" desc="Satu peran untuk admin cabang, teknisi, dan penjaga. Nama dan nomor tampil di aplikasi penghuni." />
    <div className="grid lg:grid-cols-3 gap-5">{s.branches.map(b => <Card key={b.id} className="p-5 flex flex-col gap-3">
      <div className="font-bold text-[16px]">{b.name}<div className="text-[12.5px] text-ink-2 font-medium">{b.area}, {b.city}</div></div>
      {s.staff.filter(g => g.branchId === b.id).map(g => <div key={g.id} className="flex items-center gap-3 rounded-2xl bg-mist p-3">
        <Avatar name={g.name} size={42} tone="sky" />
        <div className="flex-1 min-w-0"><div className="font-semibold text-[14px] truncate">{g.name}</div><div className="text-[12px] text-ink-2">Shift {g.shift} · {g.hours}</div><div className="text-[12.5px] font-semibold text-primary tnum">{g.phone}</div></div>
        <div className="flex flex-col gap-1.5 items-end"><Badge tone="sage" dot>Aktif</Badge><div className="flex gap-1.5">
          <a href={`tel:${g.phone.replace(/\D/g, '')}`} aria-label={`Telepon ${g.name}`} className="size-8 rounded-full bg-white border border-line grid place-items-center"><Phone size={14} /></a>
          <a href={waLink(g.phone)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${g.name}`} className="size-8 rounded-full bg-white border border-line grid place-items-center"><MessageCircle size={14} /></a></div></div>
      </div>)}
      <label className="flex items-start gap-3 rounded-2xl border border-line p-3 cursor-pointer">
        <input type="checkbox" className="size-5 mt-0.5 accent-[#8E3350]" checked={b.guardSeesDeposit !== false}
          onChange={e => { s.setGuardSeesDeposit(b.id, e.target.checked); s.toast({ title: e.target.checked ? 'Penjaga bisa melihat deposit' : 'Deposit disembunyikan dari Penjaga', body: b.name }) }} />
        <span className="text-[13.5px] font-semibold">Penjaga boleh melihat nominal deposit<span className="block text-[12px] text-ink-2 font-medium">Nominal tagihan selalu disembunyikan dari Penjaga.</span></span>
      </label>
    </Card>)}</div>
  </>
}
