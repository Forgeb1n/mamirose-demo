import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Check, ClipboardCheck, DoorOpen, IdCard, UserCheck, X } from 'lucide-react'
import { PageHeader } from '../../layouts/PanelShell'
import { Avatar, Badge, Button, Card, Empty, Field, Modal, Tabs, Textarea } from '../../components/ui'
import Transfers from './Transfers'
import { findBlacklist } from '../../lib/blacklist'
import { isOpenCheckout, isOpenTransfer } from '../../data/types'
import { addDays, iso, relTime, rupiah, tgl, tglJam, tglPanjang } from '../../lib/format'
import { OwnerFilter, useGuard } from '../../lib/scope'

export default function GuardRegistrations() {
  const nav = useNavigate()
  const { s, branch, scope, all: allBranches, branchShort, seesDeposit } = useGuard()
  const base = useLocation().pathname.startsWith('/owner') ? '/owner' : '/penjaga'
  const [tab, setTab] = useState<'menunggu' | 'hold' | 'riwayat' | 'checkin' | 'checkout' | 'pindah'>('menunggu')
  const [sel, setSel] = useState<string | null>(null)
  const [reject, setReject] = useState(false)
  const [reason, setReason] = useState('')
  const [done, setDone] = useState<string | null>(null)
  const all = s.bookings.filter(scope).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const lists = {
    menunggu: all.filter(b => b.status === 'dp_lunas'),
    hold: all.filter(b => b.status === 'menunggu_bayar'),
    riwayat: all.filter(b => b.status === 'disetujui' || b.status === 'ditolak'),
  }
  const outs = s.checkoutRequests.filter(scope).sort((a, b) => (isOpenCheckout(a) ? 0 : 1) - (isOpenCheckout(b) ? 0 : 1) || a.plannedDate.localeCompare(b.plannedDate))
  const waits = s.tenants.filter(scope).filter(t => t.status === 'calon').map(t => ({ t, c: s.contracts.find(c => c.tenantId === t.id), r: s.rooms.find(r => r.id === t.roomId) })).filter(x => x.c)
  const outOpen = outs.filter(isOpenCheckout).length
  const soon = iso(addDays(new Date(), 7))
  const b = s.bookings.find(x => x.id === sel)
  const t = b && s.roomTypes.find(x => x.id === b.typeId), room = b && s.rooms.find(r => r.id === b.roomId)

  // NIK baru diketahui setelah DP: pendaftaran yang cocok dengan daftar hitam hanya bisa diputuskan Owner
  const flagged = b ? findBlacklist(s.blacklist, { phone: b.registration?.phone ?? b.phone, nik: b.registration?.nik }) ?? findBlacklist(s.blacklist, b) : undefined
  const held = !!flagged && base !== '/owner'
  const approve = () => {
    s.approveBooking(b!.id)
    s.toast({ title: `${b!.name} disetujui`, body: 'Akun penghuni dibuat, kontrak & invoice pelunasan diterbitkan.' })
    setDone(b!.id); setSel(null)
  }
  const doReject = () => {
    s.rejectBooking(b!.id, reason || 'Data tidak lengkap')
    s.toast({ title: 'Pendaftaran ditolak', body: 'DP dikembalikan & dicatat di jurnal.', tone: 'warn' })
    setReject(false); setSel(null); setReason('')
  }
  const approved = done && s.bookings.find(x => x.id === done)

  return <>
    <PageHeader title="Pendaftaran" desc={`Verifikasi calon penghuni ${branch.name} dan check-in serta rencana checkout penghuni`} right={<><OwnerFilter /><Tabs value={tab} onChange={setTab} items={[{ value: 'menunggu', label: `Menunggu (${lists.menunggu.length})` }, { value: 'hold', label: `Belum bayar DP (${lists.hold.length})` }, { value: 'checkin', label: `Menunggu check-in (${waits.length})` }, { value: 'checkout', label: `Rencana checkout (${outOpen})` }, { value: 'pindah', label: `Pindah kamar (${s.transfers.filter(scope).filter(isOpenTransfer).length})` }, { value: 'riwayat', label: 'Riwayat' }]} /></>} />
    {approved && <Card className="p-4 mb-5 flex flex-wrap items-center gap-3 bg-sage/60 border-transparent animate-pop">
      <Check className="text-sage-ink" /><div className="flex-1 min-w-[220px] text-[13.5px]"><b>{approved.name}</b> sekarang penghuni. Langkah demo berikutnya: buka akunnya untuk menyetujui kontrak dengan OTP lalu membayar pelunasan. Setelah itu check-in dilakukan dari menu Penghuni.</div>
      <Button variant="dark" size="sm" onClick={() => { s.setRole('penghuni'); s.setUser(approved.userId ?? null); nav('/penghuni') }}>Buka sebagai penghuni</Button>
    </Card>}
    {tab === 'pindah' ? <Transfers /> : tab === 'checkin' ? (waits.length === 0 ? <Card><Empty icon={<ClipboardCheck />} title="Tidak ada yang menunggu check-in" body="Penghuni yang sudah disetujui muncul di sini sampai serah terima kamar selesai." /></Card> :
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {waits.map(({ t, c, r }) => { const ready = c!.status === 'aktif'
          return <Card key={t.id} className="p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3"><Avatar name={t.name} size={44} tone="butter" />
              <div className="flex-1 min-w-0"><div className="font-bold truncate">{t.name}</div><div className="text-[12.5px] text-ink-2">{allBranches && branchShort(t.branchId) + ' · '}{t.phone}</div></div>
              <Badge tone={ready ? 'sage' : 'butter'}>{ready ? 'Siap check-in' : 'Belum lunas'}</Badge></div>
            <div className="grid grid-cols-2 gap-2 text-[12.5px]">
              <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">Kamar</div><div className="font-semibold">{r?.number}</div></div>
              <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">Tanggal masuk</div><div className="font-semibold">{tgl(c!.start)}</div></div>
            </div>
            <Button onClick={() => nav(`${base}/penghuni?checkin=${c!.id}`)}><ClipboardCheck size={16} />Check-in</Button>
          </Card> })}
      </div>) : tab === 'checkout' ? (outs.length === 0 ? <Card><Empty icon={<DoorOpen />} title="Belum ada rencana checkout" body="Pengajuan dari penghuni muncul di sini, lengkap dengan tanggal rencana keluar dan alasannya." /></Card> :
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {outs.map(r => { const tn = s.tenants.find(x => x.id === r.tenantId)!, rm = s.rooms.find(x => x.id === tn.roomId)!, ct = s.contracts.find(x => x.id === r.contractId)!, open = isOpenCheckout(r), waitOwner = r.status === 'menunggu_owner', urgent = open && r.plannedDate <= soon
          return <Card key={r.id} className={`p-5 flex flex-col gap-3 ${open ? '' : 'opacity-70'}`}>
            <div className="flex items-center gap-3"><Avatar name={tn.name} size={44} tone={open ? 'peach' : 'gray'} />
              <div className="flex-1 min-w-0"><div className="font-bold truncate">{tn.name}</div><div className="text-[12.5px] text-ink-2">{allBranches && branchShort(r.branchId) + ' · '}diajukan {relTime(r.createdAt)}</div></div>
              <Badge tone={r.status === 'selesai' ? 'sage' : r.status === 'dibatalkan' ? 'gray' : urgent ? 'peach' : 'butter'}>{r.status === 'selesai' ? 'Selesai' : r.status === 'dibatalkan' ? 'Dibatalkan' : waitOwner ? 'Menunggu Owner' : urgent ? 'Segera keluar' : 'Dijadwalkan'}</Badge></div>
            <div className="grid grid-cols-2 gap-2 text-[12.5px]">
              <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">Kamar</div><div className="font-semibold">{rm.number}</div></div>
              <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">Rencana keluar</div><div className="font-semibold">{tgl(r.plannedDate)}</div></div>
              {seesDeposit(r.branchId) && <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">Deposit</div><div className="font-semibold tnum">{rupiah(r.deposit ? r.deposit.returned : ct.deposit)}{r.deposit && <span className="text-ink-2 font-medium"> kembali</span>}</div></div>}
              <div className="rounded-xl bg-mist p-2.5 col-span-2"><div className="text-ink-2">Alasan</div><div className="font-semibold break-words">{r.reason}</div></div>
            </div>
            {open && !(waitOwner && base !== '/owner') && <Button onClick={() => nav(`${base}/penghuni?proses=${r.contractId}`)}><DoorOpen size={16} />{waitOwner ? 'Tinjau checkout' : 'Proses checkout'}</Button>}
          </Card> })}
      </div>) : lists[tab as 'menunggu' | 'hold' | 'riwayat'].length === 0 ? <Card><Empty icon={<UserCheck />} title="Tidak ada data" body={tab === 'menunggu' ? 'Pendaftaran baru muncul di sini setelah calon penghuni membayar DP.' : undefined} /></Card> :
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {lists[tab as 'menunggu' | 'hold' | 'riwayat'].map(x => { const xt = s.roomTypes.find(r => r.id === x.typeId)!, xr = s.rooms.find(r => r.id === x.roomId)!
          return <Card key={x.id} className="p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3"><Avatar name={x.name} size={44} tone={x.status === 'ditolak' ? 'rose' : x.status === 'disetujui' ? 'sage' : 'butter'} />
              <div className="flex-1 min-w-0"><div className="font-bold truncate">{x.name}</div><div className="text-[12.5px] text-ink-2">{allBranches && branchShort(x.branchId) + ' · '}{x.code} · {relTime(x.createdAt)}</div></div>
              <Badge tone={x.status === 'dp_lunas' ? (x.registration ? 'butter' : 'gray') : x.status === 'menunggu_bayar' ? 'lav' : x.status === 'disetujui' ? 'sage' : 'rose'}>{x.status === 'dp_lunas' ? (x.registration ? 'Perlu verifikasi' : 'Belum isi data') : x.status === 'menunggu_bayar' ? 'Di-hold' : x.status === 'disetujui' ? 'Disetujui' : 'Ditolak'}</Badge></div>
            <div className="grid grid-cols-2 gap-2 text-[12.5px]">
              <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">Kamar</div><div className="font-semibold">{xr.number} · {xt.name}</div></div>
              <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">Masuk</div><div className="font-semibold">{tglPanjang(x.moveIn)}</div></div>
              <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">DP</div><div className="font-semibold tnum">{rupiah(x.dpAmount)}</div></div>
              <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">{x.status === 'menunggu_bayar' ? 'Hold s.d.' : 'Masa sewa'}</div><div className="font-semibold">{x.status === 'menunggu_bayar' ? tglJam(x.holdUntil) : 'Bulanan, tanpa durasi'}</div></div>
            </div>
            {x.status === 'dp_lunas' && x.registration && <Button onClick={() => setSel(x.id)}>Periksa & verifikasi</Button>}
          </Card> })}
      </div>}
    <Modal open={!!b && !reject} onClose={() => setSel(null)} title="Verifikasi pendaftaran" wide
      footer={held ? <Button variant="ghost" onClick={() => setSel(null)}>Tutup</Button> : <><Button variant="danger" onClick={() => setReject(true)}><X size={16} />Tolak</Button><Button onClick={approve}><Check size={16} />Setujui & terbitkan kontrak</Button></>}>
      {flagged && <div className="rounded-2xl bg-rose text-rose-ink text-[13px] p-3 mb-4">{held ? 'Pendaftaran ini perlu ditinjau Owner sebelum diproses.' : <>Cocok dengan daftar hitam: <b>{flagged.name}</b>. {flagged.reason}</>}</div>}
      {b && b.registration && t && room && <div className="grid sm:grid-cols-[1fr_1.1fr] gap-5">
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl bg-gradient-to-br from-[#CFE3F5] to-[#F0D9E0] p-4 aspect-[1.58] flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] font-bold text-sky-ink"><span>PROVINSI DKI JAKARTA</span><IdCard size={16} /></div>
            <div className="flex gap-3 items-end"><div className="flex-1 text-[10.5px] text-ink leading-snug"><div className="font-bold">NIK {b.registration.nik}</div><div>{b.registration.name.toUpperCase()}</div><div className="text-ink-2">{b.registration.job}</div></div><div className="w-14 h-16 rounded-md bg-white/70 grid place-items-center"><Avatar name={b.name} size={36} /></div></div>
          </div>
          <div className="text-[12px] text-ink-2">Berkas: {b.registration.ktpFileName} · tersimpan privat</div>
          <Card className="p-3 text-[12.5px] bg-sage/40 border-transparent">DP {rupiah(b.dpAmount)} lunas via {b.payMethod} · {tglJam(b.paidAt!)}</Card>
        </div>
        <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-[13.5px] m-0 content-start">
          {[['Nama', b.registration.name], ['NIK', b.registration.nik], ['HP', b.registration.phone], ['Email', b.registration.email], ['Pekerjaan', b.registration.job], ['Kontak darurat', `${b.registration.emergencyName} · ${b.registration.emergencyPhone}`], ['Kamar', `${room.number} · ${t.name}`], ['Tarif', `${rupiah(t.price)}/bulan`], ['Masuk', tglPanjang(b.moveIn)], ['Masa sewa', 'Bulanan, tanpa durasi'], ...(seesDeposit(b.branchId) ? [['Deposit', rupiah(t.deposit)]] : [])].map(([k, v]) => <div key={k} className="contents"><dt className="text-ink-2">{k}</dt><dd className="m-0 font-semibold break-words">{v}</dd></div>)}
        </dl>
      </div>}
    </Modal>
    <Modal open={reject} onClose={() => setReject(false)} title="Tolak pendaftaran" footer={<><Button variant="ghost" onClick={() => setReject(false)}>Batal</Button><Button variant="danger" onClick={doReject}>Tolak & kembalikan DP</Button></>}>
      <Field label="Alasan (dikirim ke calon penghuni)"><Textarea id="rj-reason" value={reason} onChange={e => setReason(e.target.value)} placeholder="Mis. foto KTP tidak terbaca" /></Field>
      <p className="text-[12.5px] text-ink-2">Kamar kembali berstatus kosong dan jurnal pengembalian DP dibuat otomatis.</p>
    </Modal>
  </>
}
