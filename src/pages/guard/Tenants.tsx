import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ClipboardCheck, LogOut, MessageSquareWarning, Search } from 'lucide-react'
import { PageHeader } from '../../layouts/PanelShell'
import { Avatar, Badge, Button, Card, Field, Input, Modal, Table, Textarea, cn } from '../../components/ui'
import { isOpenCheckout, outstanding } from '../../data/types'
import { addDays, iso, rupiah, tgl } from '../../lib/format'
import { OwnerFilter, useGuard } from '../../lib/scope'
import WarningModal from './WarningModal'

/** Langkah onboarding: dua langkah pertama terisi otomatis dari sistem, sisanya dicentang Penjaga. */
const ONBOARD: [string, string, boolean?][] = [
  ['kontrak', 'Kontrak disetujui penghuni (OTP)', true],
  ['bayar', 'Pembayaran awal & deposit lunas', true],
  ['kunci', 'Kunci dan akses kamar diserahkan'],
  ['kondisi', 'Kondisi kamar dicek bersama & difoto'],
  ['aturan', 'Peraturan kost dijelaskan'],
]

export default function GuardTenants() {
  const { s, branch, scope, all, branchShort, isOwner, seesDeposit, me } = useGuard()
  const [q, setQ] = useState('')
  const [sp] = useSearchParams()
  const [sel, setSel] = useState<string | null>(sp.get('proses'))
  const [damageEdit, setDamage] = useState<Record<string, number> | null>(null)
  const [noteEdit, setNote] = useState<string | null>(null)
  const soon = iso(addDays(new Date(), 14))
  const [onb, setOnb] = useState<string | null>(sp.get('checkin'))
  const [inDate, setInDate] = useState('')
  const [warn, setWarn] = useState<string | null>(null)
  const warned = (id: string) => s.warnings.filter(w => w.tenantId === id).length
  const rows = useMemo(() => s.tenants.filter(t => scope(t) && t.status !== 'keluar' && (!q || t.name.toLowerCase().includes(q.toLowerCase()))).map(t => {
    const room = s.rooms.find(r => r.id === t.roomId)!, c = s.contracts.find(x => x.tenantId === t.id && x.status !== 'selesai')!
    const req = s.checkoutRequests.find(x => x.contractId === c.id && isOpenCheckout(x))
    const unpaid = s.invoices.filter(i => i.tenantId === t.id && i.status === 'belum_bayar')
    return { t, room, c, req, unpaid }
  }).sort((a, b) => a.room.number.localeCompare(b.room.number)), [s.tenants, s.contracts, s.invoices, s.checkoutRequests, all, s.session.ownerBranch, s.session.guardBranchId, q])
  const cur = rows.find(r => r.c.id === sel)
  const onbRow = rows.find(r => r.c.id === onb)
  const checkInReady = !!onbRow && onbRow.c.status === 'aktif' && onbRow.c.depositStatus === 'ditahan' && ['kunci', 'kondisi', 'aturan'].every(k => onbRow.c.onboarding?.[k])
  const doCheckIn = () => { s.checkIn(onbRow!.c.id, inDate || onbRow!.c.start); s.toast({ title: `${onbRow!.t.name} sudah check-in`, body: 'Menu penghuni penuh terbuka di akunnya. Notifikasi terkirim.' }); setOnb(null) }
  const type = cur && s.roomTypes.find(x => x.id === cur.room.typeId)
  // Isian dimulai dari hasil pemeriksaan Penjaga bila sudah ada
  const inspection = cur?.req?.inspection
  const damage = damageEdit ?? inspection?.damage ?? {}
  const note = noteEdit ?? inspection?.note ?? ''
  const locked = !isOwner && cur?.req?.status === 'menunggu_owner'
  const needsOwner = !!cur && !isOwner && !seesDeposit(cur.c.branchId)
  const close = () => { setSel(null); setDamage(null); setNote(null) }
  const deduction = Object.values(damage).reduce((a, v) => a + v, 0)
  const arrears = cur ? cur.unpaid.reduce((a, i) => a + outstanding(i), 0) : 0

  const confirm = () => {
    if (needsOwner) {
      s.submitInspection(cur!.c.id, { damage, note, by: me.name })
      s.toast({ title: 'Dikirim ke Owner', body: `Checkout ${cur!.t.name} selesai setelah disetujui Owner.` })
      return close()
    }
    s.checkout(cur!.c.id, Math.min(deduction, cur!.c.deposit), note, deduction > 0)
    s.toast({ title: `Checkout ${cur!.t.name} selesai`, body: seesDeposit(cur!.c.branchId) ? `Deposit dikembalikan ${rupiah(cur!.c.deposit - Math.min(deduction, cur!.c.deposit))}. Jurnal dibuat otomatis.` : 'Pengembalian deposit dan jurnal dicatat otomatis.' })
    close()
  }

  return <>
    <PageHeader title="Penghuni" desc={`${rows.filter(r => r.t.status === 'aktif').length} penghuni aktif${rows.some(r => r.t.status === 'calon') ? `, ${rows.filter(r => r.t.status === 'calon').length} menunggu check-in` : ''} di ${branch.name}`} right={<><OwnerFilter /><label className="flex items-center gap-2 h-11 rounded-full bg-white border border-line px-4 w-full sm:w-64"><Search size={16} className="text-ink-3" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Cari nama…" className="flex-1 bg-transparent outline-none text-[14px]" aria-label="Cari penghuni" /></label></>} />
    {/* HP: kartu per penghuni. Laptop: tabel. */}
    <div className="sm:hidden flex flex-col gap-3">
      {rows.map(({ t, room, c, req, unpaid }) => <Card key={t.id} className="p-4 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={t.name} size={44} />
          <div className="flex-1 min-w-0"><div className="font-bold text-[15px] truncate">{t.name}{t.status === 'calon' && <Badge tone="butter" className="ml-2">Belum check-in</Badge>}</div><div className="text-[12.5px] text-ink-2">{t.phone}{all && ` · ${branchShort(t.branchId)}`}</div></div>
          <div className="text-right shrink-0"><div className="text-[20px] font-extrabold leading-none tnum">{room.number}</div><div className="text-[11px] font-semibold text-ink-2 uppercase mt-1">{s.roomTypes.find(x => x.id === room.typeId)!.name}</div></div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[12.5px]">
          <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">{req ? 'Rencana keluar' : 'Tinggal sejak'}</div><div className="font-semibold mt-0.5">{tgl(req ? req.plannedDate : t.joinedAt)}</div>{req && <Badge tone="peach" className="mt-1">{req.plannedDate <= soon ? 'Segera keluar' : 'Ajukan checkout'}</Badge>}</div>
          <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">Deposit</div>{seesDeposit(c.branchId) && <div className="font-semibold tnum mt-0.5">{rupiah(c.deposit)}</div>}<Badge tone={c.depositStatus === 'ditahan' ? 'sage' : 'butter'} className="mt-1">{c.depositStatus === 'ditahan' ? 'Ditahan' : 'Belum'}</Badge></div>
        </div>
        <div className="flex items-center justify-between gap-3">
          {unpaid.length ? <Badge tone="rose">{unpaid.length} tagihan belum bayar</Badge> : <Badge tone="sage">Tagihan lunas</Badge>}
          <Button size="sm" variant="soft" className="ml-auto" onClick={() => setWarn(t.id)}><MessageSquareWarning size={14} />Tegur{warned(t.id) > 0 && ` (${warned(t.id)})`}</Button>
          {t.status === 'calon' ? <Button size="sm" onClick={() => { setInDate(c.start); setOnb(c.id) }}><ClipboardCheck size={14} />Check-in</Button> : <Button size="sm" variant={req ? 'primary' : 'outline'} onClick={() => setSel(c.id)} disabled={c.depositStatus !== 'ditahan'}><LogOut size={14} />{req?.status === 'menunggu_owner' ? (isOwner ? 'Tinjau checkout' : 'Menunggu Owner') : req ? 'Proses checkout' : 'Checkout'}</Button>}
        </div>
      </Card>)}
      {rows.length === 0 && <Card className="p-6 text-center text-[13.5px] text-ink-2">Tidak ada penghuni yang cocok.</Card>}
    </div>
    <Card className="overflow-hidden hidden sm:block">
      <Table head={['Penghuni', 'Kamar', 'Masuk / keluar', 'Deposit', 'Tagihan', '']}>
        {rows.map(({ t, room, c, req, unpaid }) => <tr key={t.id} className="hover:bg-mist/60">
          <td><div className="flex items-center gap-3"><Avatar name={t.name} size={36} /><div><div className="font-semibold">{t.name}{t.status === 'calon' && <Badge tone="butter" className="ml-2">Belum check-in</Badge>}</div><div className="text-[12px] text-ink-2">{t.phone}</div></div></div></td>
          <td><span className="font-semibold">{room.number}</span> <span className="text-ink-2">· {s.roomTypes.find(x => x.id === room.typeId)!.name}</span>{all && <span className="block text-[12px] text-ink-2">{branchShort(t.branchId)}</span>}</td>
          <td>{req ? <Badge tone="peach">Keluar {tgl(req.plannedDate)}</Badge> : <span className="text-ink-2">{tgl(t.joinedAt)}</span>}</td>
          <td className="tnum whitespace-nowrap">{seesDeposit(c.branchId) && <span className="block">{rupiah(c.deposit)}</span>}<Badge tone={c.depositStatus === 'ditahan' ? 'sage' : 'butter'}>{c.depositStatus === 'ditahan' ? 'Ditahan' : 'Belum'}</Badge></td>
          <td>{unpaid.length ? <Badge tone="rose">{unpaid.length} belum bayar</Badge> : <Badge tone="sage">Lunas</Badge>}</td>
          <td className="text-right whitespace-nowrap"><Button size="sm" variant="soft" className="mr-1.5 !px-3" title="Tegur" aria-label={`Tegur ${t.name}`} onClick={() => setWarn(t.id)}><MessageSquareWarning size={15} />{warned(t.id) > 0 && warned(t.id)}</Button>{t.status === 'calon' ? <Button size="sm" onClick={() => { setInDate(c.start); setOnb(c.id) }}><ClipboardCheck size={14} />Check-in</Button> : <Button size="sm" variant={req ? 'primary' : 'outline'} onClick={() => setSel(c.id)} disabled={c.depositStatus !== 'ditahan'}><LogOut size={14} />{req?.status === 'menunggu_owner' ? (isOwner ? 'Tinjau checkout' : 'Menunggu Owner') : req ? 'Proses checkout' : 'Checkout'}</Button>}</td>
        </tr>)}
      </Table>
    </Card>
    <WarningModal tenantId={warn} onClose={() => setWarn(null)} />
    <Modal open={!!cur} onClose={close} title="Offboarding: checkout & pengembalian deposit" wide
      footer={<><Button variant="ghost" onClick={close}>{locked ? 'Tutup' : 'Batal'}</Button>{!locked && <Button onClick={confirm}>{needsOwner ? 'Kirim ke Owner' : cur?.req?.status === 'menunggu_owner' ? 'Setujui & selesaikan' : 'Selesaikan checkout'}</Button>}</>}>
      {cur && type && <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3"><Avatar name={cur.t.name} size={44} /><div><div className="font-bold">{cur.t.name}</div><div className="text-[12.5px] text-ink-2">Kamar {cur.room.number} · {cur.c.number}</div></div></div>
        {cur.req ? <div className="rounded-2xl bg-peach/40 text-[13px] p-3">Pengajuan penghuni: keluar <b>{tgl(cur.req.plannedDate)}</b>. Alasan: {cur.req.reason}</div> : <div className="rounded-2xl bg-mist text-[13px] text-ink-2 p-3">Penghuni belum mengajukan checkout lewat aplikasi. Anda bisa memprosesnya langsung atas permintaan penghuni.</div>}
        {cur.req?.status === 'menunggu_owner' && <div className="rounded-2xl bg-butter/50 text-[13px] p-3">{isOwner ? `Diperiksa ${inspection?.by}. Cek potongan di bawah, transfer pengembaliannya, lalu setujui.` : 'Hasil pemeriksaan sudah dikirim. Menunggu persetujuan Owner.'}</div>}
        <fieldset disabled={locked} className="contents">
        <div><div className="font-bold text-[14px] mb-2">Pemeriksaan fasilitas kamar</div>
          <div className="grid sm:grid-cols-2 gap-2">{type.facilities.map(f => { const on = damage[f] !== undefined; return <div key={f} className={cn('rounded-2xl border p-3 flex flex-col gap-2', on ? 'border-peach bg-peach/30' : 'border-line')}>
            <label className="flex items-center justify-between gap-2 text-[13.5px] font-semibold"><span>{f}</span>
              <span className="flex items-center gap-2 text-[12px] font-medium text-ink-2"><input type="checkbox" checked={on} onChange={e => { const d = { ...damage }; if (e.target.checked) d[f] = 100_000; else delete d[f]; setDamage(d) }} className="size-4 accent-[#9A4A24]" />Rusak</span></label>
            {on && <Input aria-label={`Biaya kerusakan ${f}`} type="number" step={5000} value={damage[f]} onChange={e => setDamage({ ...damage, [f]: Number(e.target.value) })} className="h-10" />}
          </div> })}</div>
        </div>
        <Field label="Catatan untuk penghuni"><Textarea id="co-note" value={note} onChange={e => setNote(e.target.value)} placeholder="Mis. engsel lemari patah, diganti baru" /></Field>
        </fieldset>
        <Card className="p-4 flex flex-col gap-2 bg-mist border-transparent">
          {(seesDeposit(cur.c.branchId) ? [['Deposit ditahan', cur.c.deposit], ['Potongan kerusakan', -Math.min(deduction, cur.c.deposit)]] : [['Potongan kerusakan', deduction]]).map(([k, v]) => <div key={k as string} className="flex justify-between text-[13.5px]"><span className="text-ink-2">{k}</span><span className="tnum font-semibold">{rupiah(v as number)}</span></div>)}
          {seesDeposit(cur.c.branchId) && <div className="flex justify-between text-[15px] font-bold border-t border-line pt-2"><span>Dikembalikan ke penghuni</span><span className="tnum text-primary">{rupiah(cur.c.deposit - Math.min(deduction, cur.c.deposit))}</span></div>}
          {arrears > 0 && <div className="text-[12.5px] text-rose-ink">Masih ada tagihan belum dibayar{isOwner && ` ${rupiah(arrears)}`}. Selesaikan dulu sebelum checkout di operasional nyata.</div>}
          <div className="text-[12px] text-ink-2">Jurnal: (D) Utang Deposit · (K) Kas Bank{deduction ? ' · (K) Pendapatan Potongan Deposit' : ''}. Kamar menjadi {deduction ? 'Perbaikan' : 'Kosong'}{!deduction && ', lalu semua peminat tipe kamar itu diberi tahu'}.</div>
        </Card>
      </div>}
    </Modal>
    <Modal open={!!onbRow} onClose={() => setOnb(null)} title="Check-in: serah terima kamar" footer={<><Button variant="ghost" onClick={() => setOnb(null)}>Tutup</Button><Button disabled={!checkInReady} onClick={doCheckIn}>Selesaikan check-in</Button></>}>
      {onbRow && <div className="flex flex-col gap-3">
        <div className="text-[13px] text-ink-2">{onbRow.t.name} · kamar {onbRow.room.number}. Centang setiap langkah. Setelah semua lengkap, check-in membuka menu penghuni penuh di akunnya.</div>
        <Field label={`Tanggal check-in (rencana masuk ${tgl(onbRow.c.start)})`}><Input id="ci-date" type="date" value={inDate || onbRow.c.start} onChange={e => setInDate(e.target.value)} /></Field>
        {(inDate || onbRow.c.start) !== onbRow.c.start && <div className="text-[12.5px] rounded-xl bg-butter/50 px-3 py-2">Berbeda dari rencana. Tanggal mulai sewa menjadi {tgl(inDate)}, dan rencana awal tetap tercatat.</div>}
        {ONBOARD.map(([key, label, auto]) => { const done = auto ? (key === 'kontrak' ? onbRow.c.status === 'aktif' : onbRow.c.depositStatus === 'ditahan') : !!onbRow.c.onboarding?.[key]
          return <label key={key} className={cn('flex items-center gap-3 rounded-2xl border p-3 text-[13.5px]', done ? 'border-sage bg-sage/30' : 'border-line')}>
            <input type="checkbox" checked={done} disabled={!!auto} onChange={() => s.toggleOnboarding(onbRow.c.id, key)} className="size-5 accent-[#8E3350]" />
            <span className="flex-1 font-semibold">{label}</span>{auto && <Badge tone="gray">Otomatis</Badge>}</label> })}
      </div>}
    </Modal>
  </>
}
