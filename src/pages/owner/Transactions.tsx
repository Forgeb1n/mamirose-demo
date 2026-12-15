import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Pencil, Plus, ReceiptText } from 'lucide-react'
import { useStore } from '../../store'
import type { TxType } from '../../data/types'
import { CASH_ACCOUNTS } from '../../data/txTypes'
import { PageHeader } from '../../layouts/PanelShell'
import { Badge, Button, Card, Empty, Field, Input, Modal, Select, Table, Tabs, cn } from '../../components/ui'
import { iso, rupiah, tgl, uid } from '../../lib/format'
import { inBranch } from '../../lib/reports'
import { BranchFilter } from './Layout'

type Dir = TxType['direction']
const DIR: Record<Dir, { label: string; verb: string; cashLabel: string; tone: 'sage' | 'rose' }> = {
  masuk: { label: 'Pemasukan', verb: 'Catat pemasukan', cashLabel: 'Uang masuk ke', tone: 'sage' },
  keluar: { label: 'Pengeluaran', verb: 'Catat pengeluaran', cashLabel: 'Dibayar dari', tone: 'rose' },
}

export default function OwnerTransactions() {
  const s = useStore()
  const branch = s.session.ownerBranch
  const [tab, setTab] = useState<'riwayat' | 'jenis'>('riwayat')
  const [dir, setDir] = useState<'all' | Dir>('all')
  const [limit, setLimit] = useState(40)
  const accName = (c: string) => s.accounts.find(a => a.code === c)?.name ?? c
  const typeOf = (id?: string) => s.txTypes.find(t => t.id === id)

  // ---- riwayat: jurnal yang sumbernya "transaksi"
  const rows = useMemo(() => s.journals.filter(j => j.source.kind === 'transaksi' && inBranch(branch)(j))
    .map(j => { const t = s.txTypes.find(x => x.id === j.source.ref); const amount = j.lines.reduce((a, l) => a + l.debit, 0); return { j, amount, direction: (t?.direction ?? (j.lines[0].account.startsWith('1-') ? 'masuk' : 'keluar')) as Dir } })
    .sort((a, b) => b.j.date.localeCompare(a.j.date) || b.j.number.localeCompare(a.j.number)), [s.journals, s.txTypes, branch])
  const shown = rows.filter(r => dir === 'all' || r.direction === dir)
  const month = iso(new Date()).slice(0, 7)
  const sum = (d: Dir) => rows.filter(r => r.direction === d && r.j.date.slice(0, 7) === month).reduce((a, r) => a + r.amount, 0)

  // ---- input transaksi
  const defaultBranch = branch !== 'all' ? branch : s.branches[0]?.id ?? 'b1'
  const blankForm = (d: Dir) => ({ dir: d, typeId: s.txTypes.find(t => t.active && t.direction === d)?.id ?? '', date: iso(new Date()), branchId: defaultBranch, amount: 0, cash: '' as string, note: '' })
  const [form, setForm] = useState<ReturnType<typeof blankForm> | null>(null)
  const ftype = form ? typeOf(form.typeId) : undefined
  const cash = form ? form.cash || ftype?.cashAccount || CASH_ACCOUNTS[0] : ''
  const canSave = !!form && !!ftype && form.amount > 0 && !!form.date
  const save = () => {
    if (!form || !ftype) return
    if (s.addTransaction({ typeId: form.typeId, date: form.date, branchId: form.branchId, amount: form.amount, cashAccount: cash, note: form.note })) {
      s.toast({ title: `${DIR[form.dir].label} dicatat`, body: `${ftype.name} · ${rupiah(form.amount)}. Jurnal dibuat otomatis.` }); setForm(null)
    }
  }

  // ---- pengaturan jenis transaksi
  const [edit, setEdit] = useState<TxType | null>(null)
  const cashAccs = s.accounts.filter(a => CASH_ACCOUNTS.includes(a.code))
  const counterAccs = (d: Dir) => s.accounts.filter(a => !a.header && a.active && (d === 'masuk' ? a.type === 'pendapatan' : a.type === 'beban'))
  const newType = (d: Dir): TxType => ({ id: uid(), name: '', direction: d, account: counterAccs(d)[0]?.code ?? '', cashAccount: CASH_ACCOUNTS[1], active: true })

  return <>
    <PageHeader title="Transaksi" desc="Catat uang masuk dan keluar dengan bahasa sehari-hari. Jurnal akuntansinya dibuat otomatis."
      right={<><div className="hidden lg:block"><BranchFilter /></div>
        <Button variant="outline" onClick={() => setForm(blankForm('keluar'))}><ArrowUpRight size={16} />Pengeluaran</Button>
        <Button onClick={() => setForm(blankForm('masuk'))}><ArrowDownLeft size={16} />Pemasukan</Button></>} />

    <Tabs value={tab} onChange={setTab} items={[{ value: 'riwayat', label: 'Riwayat transaksi' }, { value: 'jenis', label: 'Jenis transaksi' }]} className="self-start" />

    {tab === 'riwayat' && <>
      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="p-5"><div className="text-[12.5px] text-ink-2">Pemasukan dicatat bulan ini</div><div className="text-[24px] font-extrabold tnum text-sage-ink">{rupiah(sum('masuk'))}</div></Card>
        <Card className="p-5"><div className="text-[12.5px] text-ink-2">Pengeluaran dicatat bulan ini</div><div className="text-[24px] font-extrabold tnum text-rose-ink">{rupiah(sum('keluar'))}</div></Card>
      </div>
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-line flex items-center justify-between gap-3 flex-wrap">
          <Tabs value={dir} onChange={setDir} items={[{ value: 'all', label: 'Semua' }, { value: 'masuk', label: 'Pemasukan' }, { value: 'keluar', label: 'Pengeluaran' }]} />
          <span className="text-[12.5px] text-ink-3">Tagihan sewa, DP, dan biaya tiket sudah tercatat otomatis, tidak perlu diinput di sini.</span>
        </div>
        {shown.length === 0 ? <Empty icon={<ReceiptText size={22} />} title="Belum ada transaksi" body="Mulai dengan tombol Pemasukan atau Pengeluaran di kanan atas." /> : <>
          <Table head={['Tanggal', 'Keterangan', 'Cabang', 'Jenis', 'Jumlah']}>
            {shown.slice(0, limit).map(({ j, amount, direction }) => <tr key={j.id}>
              <td className="whitespace-nowrap">{tgl(j.date)}</td>
              <td className="min-w-64"><div>{j.desc}</div><div className="text-[12px] text-ink-3">{j.number} · Debit {accName(j.lines.find(l => l.debit)?.account ?? '')} · Kredit {accName(j.lines.find(l => l.credit)?.account ?? '')}</div></td>
              <td className="text-ink-2 whitespace-nowrap">{s.branches.find(b => b.id === j.branchId)?.name.replace('Kost ', '')}</td>
              <td><Badge tone={DIR[direction].tone}>{DIR[direction].label}</Badge></td>
              <td className={cn('tnum text-right font-semibold whitespace-nowrap', direction === 'masuk' ? 'text-sage-ink' : 'text-rose-ink')}>{direction === 'masuk' ? '+' : '-'}{rupiah(amount)}</td>
            </tr>)}
          </Table>
          {shown.length > limit && <div className="p-4 text-center"><Button variant="outline" size="sm" onClick={() => setLimit(limit + 40)}>Tampilkan lebih banyak</Button></div>}
        </>}
      </Card>
    </>}

    {tab === 'jenis' && <div className="grid lg:grid-cols-2 gap-5">
      {(['masuk', 'keluar'] as Dir[]).map(d => <Card key={d} className="p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between"><div className="font-bold text-[16px]">{DIR[d].label}</div><Button variant="soft" size="sm" onClick={() => setEdit(newType(d))}><Plus size={14} />Tambah jenis</Button></div>
        {s.txTypes.filter(t => t.direction === d).map(t => <div key={t.id} className={cn('rounded-2xl border border-line p-3.5 flex items-center gap-3', !t.active && 'opacity-60')}>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-[14px]">{t.name}</div>
            <div className="text-[12.5px] text-ink-2">Dicatat ke <b>{accName(t.account)}</b> · {d === 'masuk' ? 'masuk ke' : 'dibayar dari'} {accName(t.cashAccount)}</div>
          </div>
          <button aria-label={`Ubah ${t.name}`} onClick={() => setEdit({ ...t })} className="size-9 grid place-items-center rounded-full text-ink-2 hover:bg-mist"><Pencil size={15} /></button>
          <Button variant={t.active ? 'outline' : 'soft'} size="sm" onClick={() => s.upsertTxType({ ...t, active: !t.active })}>{t.active ? 'Nonaktifkan' : 'Aktifkan'}</Button>
        </div>)}
      </Card>)}
      <p className="lg:col-span-2 text-[13px] text-ink-2 m-0">Jenis transaksi menentukan akun pembukuan yang dipakai. Cukup diatur sekali oleh owner, lalu setiap input transaksi hanya perlu memilih jenis dan mengisi nominal.</p>
    </div>}

    <Modal open={!!form} onClose={() => setForm(null)} title={form ? DIR[form.dir].verb : ''} footer={<><Button variant="ghost" onClick={() => setForm(null)}>Batal</Button><Button disabled={!canSave} onClick={save}>Simpan transaksi</Button></>}>
      {form && <div className="flex flex-col gap-4">
        <Field label="Jenis transaksi">
          <Select id="tx-type" value={form.typeId} onChange={e => setForm({ ...form, typeId: e.target.value, cash: '' })}>
            {s.txTypes.filter(t => t.active && t.direction === form.dir).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
        </Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Tanggal"><Input id="tx-date" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label="Cabang"><Select id="tx-branch" value={form.branchId} onChange={e => setForm({ ...form, branchId: e.target.value })}>{s.branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Nominal (Rp)" hint={form.amount > 0 ? rupiah(form.amount) : undefined}><Input id="tx-amount" type="number" min={0} step={1000} inputMode="numeric" value={form.amount || ''} placeholder="0" onChange={e => setForm({ ...form, amount: Number(e.target.value) })} /></Field>
          <Field label={DIR[form.dir].cashLabel}><Select id="tx-cash" value={cash} onChange={e => setForm({ ...form, cash: e.target.value })}>{cashAccs.map(a => <option key={a.code} value={a.code}>{a.name}</option>)}</Select></Field>
        </div>
        <Field label="Catatan (opsional)"><Input id="tx-note" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder={form.dir === 'masuk' ? 'Mis. Denda kamar 204 telat 3 hari' : 'Mis. Token listrik bulan ini'} /></Field>
        {ftype && form.amount > 0 && <div className="rounded-2xl bg-mist border border-line p-3.5 text-[12.5px] text-ink-2 flex flex-col gap-1">
          <b className="text-ink text-[13px]">Jurnal yang dibuat otomatis</b>
          {(form.dir === 'masuk' ? [[cash, 'Debit'], [ftype.account, 'Kredit']] : [[ftype.account, 'Debit'], [cash, 'Kredit']]).map(([c, k]) => <div key={k} className="flex justify-between gap-3"><span>{k} · {accName(c)}</span><span className="tnum">{rupiah(form.amount)}</span></div>)}
        </div>}
        {!ftype && <p className="text-[13px] text-rose-ink m-0">Belum ada jenis transaksi aktif. Tambahkan dulu di tab Jenis transaksi.</p>}
      </div>}
    </Modal>

    <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && s.txTypes.some(t => t.id === edit.id) ? 'Ubah jenis transaksi' : 'Tambah jenis transaksi'} footer={<><Button variant="ghost" onClick={() => setEdit(null)}>Batal</Button><Button disabled={!edit || edit.name.trim().length < 3 || !edit.account} onClick={() => { s.upsertTxType({ ...edit!, name: edit!.name.trim() }); s.toast({ title: 'Jenis transaksi disimpan' }); setEdit(null) }}>Simpan</Button></>}>
      {edit && <div className="flex flex-col gap-4">
        <Field label="Nama transaksi"><Input id="tt-name" value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} placeholder="Mis. Bayar token listrik" /></Field>
        <div className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold">Arah uang</span>
          <div className="grid grid-cols-2 gap-2">{(['masuk', 'keluar'] as Dir[]).map(d => <button key={d} onClick={() => setEdit({ ...edit, direction: d, account: counterAccs(d)[0]?.code ?? '' })} className={cn('h-11 rounded-2xl border text-[13px] font-semibold', edit.direction === d ? 'border-primary bg-primary-soft text-primary' : 'border-line')}>{DIR[d].label}</button>)}</div></div>
        <Field label={edit.direction === 'masuk' ? 'Dicatat sebagai pendapatan' : 'Dicatat sebagai beban'} hint="Akun pembukuan untuk laporan keuangan">
          <Select id="tt-acc" value={edit.account} onChange={e => setEdit({ ...edit, account: e.target.value })}>{counterAccs(edit.direction).map(a => <option key={a.code} value={a.code}>{a.code} · {a.name}</option>)}</Select>
        </Field>
        <Field label={edit.direction === 'masuk' ? 'Biasanya uang masuk ke' : 'Biasanya dibayar dari'}>
          <Select id="tt-cash" value={edit.cashAccount} onChange={e => setEdit({ ...edit, cashAccount: e.target.value })}>{cashAccs.map(a => <option key={a.code} value={a.code}>{a.name}</option>)}</Select>
        </Field>
      </div>}
    </Modal>
  </>
}
