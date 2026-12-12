import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { MobileShell, TopBar } from '../../layouts/MobileShell'
import { NotifBell } from '../../components/NotifBell'
import { Avatar, Button, Card } from '../../components/ui'
import { tglPanjang } from '../../lib/format'
import { useStore } from '../../store'

/** Akun untuk yang belum check-in. Penghuni aktif memakai halaman Profil. */
export default function Account() {
  const s = useStore(), nav = useNavigate()
  const u = s.users.find(x => x.id === s.session.userId)!
  return <MobileShell nav="auto">
    <TopBar title="Akun" right={<NotifBell />} />
    <div className="px-5 flex flex-col gap-4 pb-6">
      <div className="flex flex-col items-center gap-2 py-2"><Avatar name={u.name} size={76} /><div className="font-extrabold text-[19px]">{u.name}</div><div className="text-[13px] text-ink-2">Akun dibuat {tglPanjang(u.createdAt)}</div></div>
      <Card className="divide-y divide-line">{[['Nomor WhatsApp', u.phone], ['Email', u.email]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-4 py-3 text-[13.5px]"><span className="text-ink-2">{k}</span><span className="font-semibold text-right">{v}</span></div>)}</Card>
      <div className="text-[12.5px] text-ink-2">Menu lengkap penghuni (tagihan, lapor kerusakan, kontrak, checkout) terbuka setelah Anda check-in.</div>
      <Button variant="outline" onClick={() => { s.setUser(null); s.setRole(null); nav('/') }}><LogOut size={16} />Keluar</Button>
    </div>
  </MobileShell>
}
