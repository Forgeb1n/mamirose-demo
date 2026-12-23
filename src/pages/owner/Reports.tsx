import { outstanding } from '../../data/types'
import { useMemo, useState } from 'react'
import { CheckCircle2, Download, Printer } from 'lucide-react'
import { useStore } from '../../store'
import { PageHeader } from '../../layouts/PanelShell'
import { Badge, Button, Card, Select, Table, Tabs, cn } from '../../components/ui'
import { bulanTahun, iso, period, rupiah, tgl, tglPanjang } from '../../lib/format'
import { balanceSheet, balances, inBranch, lastPeriods, ledger, natural, profitLoss, type Row } from '../../lib/reports'
import { isDebitNormal } from '../../data/coa'
import { BranchFilter } from './Layout'

type Tab = 'lr' | 'neraca' | 'bb' | 'ns' | 'aging'

function TreeRows({ rows, total, totalLabel }: { rows: Row[]; total?: number; totalLabel?: string }) {
  return <div className="flex flex-col">
    {rows.map(r => <div key={r.account.code} className={cn('flex items-center gap-3 py-2 border-b border-line text-[13.5px]', r.account.header && r.depth === 0 && 'font-bold bg-mist/70 px-2 rounded-lg border-0 mt-2', r.account.header && r.depth > 0 && 'font-semibold')} style={{ paddingLeft: r.depth ? 4 + r.depth * 12 : undefined }}>
      <span className="hidden sm:inline w-16 shrink-0 text-ink-3 tnum text-[12px] font-medium">{r.account.code}</span>
      <span className="flex-1 min-w-0">{r.account.name}</span>
      <span className={cn('tnum whitespace-nowrap', r.amount < 0 && 'text-rose-ink')}>{rupiah(r.amount)}</span>
    </div>)}
    {total !== undefined && <div className="flex justify-between py-3 px-2 mt-2 rounded-xl bg-primary-soft text-[14.5px] font-extrabold"><span>{totalLabel}</span><span className="tnum">{rupiah(total)}</span></div>}
  </div>
}

export default function OwnerReports() {
  const s = useStore()
  const branch = s.session.ownerBranch
  const [tab, setTab] = useState<Tab>('lr')
  const periods = useMemo(() => lastPeriods(6), [])
  const [range, setRange] = useState<string>(periods[5])
  const from = range === '6m' ? periods[0] + '-01' : range + '-01'
  const to = range === '6m' ? iso(new Date()) : iso(new Date(Number(range.slice(0, 4)), Number(range.slice(5, 7)), 0))
  const toCapped = to > iso(new Date()) ? iso(new Date()) : to
  const [acct, setAcct] = useState('1-1103')
  const branchName = branch === 'all' ? 'Konsolidasi semua cabang' : s.branches.find(b => b.id === branch)!.name

  const pl = useMemo(() => profitLoss(s.accounts, s.journals, branch, from, to), [s.accounts, s.journals, branch, from, to])
  const bs = useMemo(() => balanceSheet(s.accounts, s.journals, branch, toCapped), [s.accounts, s.journals, branch, toCapped])
  const led = useMemo(() => { const a = s.accounts.find(x => x.code === acct)!; return ledger(s.journals, acct, branch, from, to, isDebitNormal(a.type)) }, [s.journals, acct, branch, from, to, s.accounts])
  const tb = useMemo(() => { const bal = balances(s.journals, j => inBranch(branch)(j) && j.date <= toCapped); return s.accounts.filter(a => !a.header && bal[a.code]).map(a => ({ a, d: Math.max(0, bal[a.code]), k: Math.max(0, -bal[a.code]) })) }, [s.journals, s.accounts, branch, toCapped])
  const today = iso(new Date())
  const aging = useMemo(() => {
    const buckets = [{ k: 'Belum jatuh tempo', n: 0, v: 0 }, { k: '1–30 hari', n: 0, v: 0 }, { k: '31–60 hari', n: 0, v: 0 }, { k: '> 60 hari', n: 0, v: 0 }]
    const rows = s.invoices.filter(i => inBranch(branch)(i) && i.status === 'belum_bayar').map(i => { const days = Math.floor((Date.parse(today) - Date.parse(i.dueDate)) / 864e5); const b = days <= 0 ? 0 : days <= 30 ? 1 : days <= 60 ? 2 : 3; buckets[b].n++; buckets[b].v += outstanding(i); return { i, days } }).sort((a, b) => b.days - a.days)
    return { buckets, rows }
  }, [s.invoices, branch, today])
  const totalAll = bs.totalLiab + bs.totalEquity
  const tenantName = (id: string) => s.tenants.find(t => t.id === id)?.name

  return <>
    <PageHeader title="Laporan keuangan" desc={`${branchName} · basis akrual · COA standar Indonesia`} right={<>
      <div className="hidden lg:block"><BranchFilter /></div>
      <Select aria-label="Periode" value={range} onChange={e => setRange(e.target.value)} className="w-48 h-11">{[...periods].reverse().map(p => <option key={p} value={p}>{bulanTahun(p)}</option>)}<option value="6m">6 bulan terakhir</option></Select>
      <Button variant="outline" onClick={() => s.toast({ title: 'Ekspor laporan', body: 'Di versi produksi laporan diunduh sebagai PDF dan Excel.', tone: 'info' })}><Download size={16} />Ekspor</Button>
    </>} />
    <Tabs value={tab} onChange={setTab} className="mb-5" items={[{ value: 'lr', label: 'Laba Rugi' }, { value: 'neraca', label: 'Neraca' }, { value: 'bb', label: 'Buku Besar' }, { value: 'ns', label: 'Neraca Saldo' }, { value: 'aging', label: 'Aging Piutang' }]} />

    {tab === 'lr' && <div className="grid xl:grid-cols-[1.6fr_1fr] gap-5">
      <Card className="p-4 sm:p-6">
        <div className="text-center mb-4"><div className="font-extrabold text-[17px]">Laporan Laba Rugi</div><div className="text-[13px] text-ink-2">{branchName} · {tglPanjang(from)} – {tglPanjang(toCapped)}</div></div>
        <TreeRows rows={pl.rows} />
        <div className="flex flex-col gap-1 mt-4 text-[14px]">
          <div className="flex justify-between px-2"><span>Total pendapatan</span><span className="tnum font-semibold">{rupiah(pl.revenue)}</span></div>
          <div className="flex justify-between px-2"><span>Total beban</span><span className="tnum font-semibold">({rupiah(pl.expense)})</span></div>
          <div className="flex justify-between py-3 px-2 mt-2 rounded-xl bg-primary text-white text-[15px] font-extrabold"><span>Laba bersih</span><span className="tnum">{rupiah(pl.net)}</span></div>
        </div>
      </Card>
      <div className="flex flex-col gap-4">
        <Card className="p-5"><div className="text-[13px] text-ink-2">Margin laba bersih</div><div className="text-[34px] font-extrabold tnum">{pl.revenue ? (pl.net / pl.revenue * 100).toFixed(1).replace('.', ',') : 0}%</div><div className="text-[12.5px] text-ink-2">dari pendapatan {rupiah(pl.revenue)}</div></Card>
        <Card className="p-5 text-[13px] text-ink-2 flex flex-col gap-2"><div className="font-bold text-ink text-[14px]">Cara angka ini terbentuk</div>
          <p className="m-0">Pendapatan diakui saat invoice terbit (akrual), bukan saat dibayar. DP masuk sebagai Uang Muka Sewa dan baru menjadi pendapatan di invoice pelunasan.</p>
          <p className="m-0">Beban perbaikan berasal dari tiket yang diselesaikan Penjaga Kost; fee Paper.id dicatat terpisah, sehingga pendapatan sewa tetap bruto.</p></Card>
      </div>
    </div>}

    {tab === 'neraca' && <Card className="p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4"><div><div className="font-extrabold text-[17px]">Neraca</div><div className="text-[13px] text-ink-2">{branchName} · per {tglPanjang(toCapped)}</div></div>
        {Math.abs(bs.totalAssets - totalAll) < 1 ? <Badge tone="sage"><CheckCircle2 size={13} />Seimbang: aset = kewajiban + ekuitas</Badge> : <Badge tone="rose">Selisih {rupiah(bs.totalAssets - totalAll)}</Badge>}</div>
      <div className="grid lg:grid-cols-2 gap-8">
        <div><TreeRows rows={bs.assets} total={bs.totalAssets} totalLabel="Total aset" /></div>
        <div className="flex flex-col gap-4">
          <TreeRows rows={bs.liab} total={bs.totalLiab} totalLabel="Total kewajiban" />
          <div><TreeRows rows={bs.equity} />
            <div className="flex items-center gap-3 py-2 border-b border-line text-[13.5px]" style={{ paddingLeft: 26 }}><span className="w-16 shrink-0" /><span className="flex-1">Laba periode berjalan</span><span className="tnum">{rupiah(bs.currentEarnings)}</span></div>
            <div className="flex justify-between py-3 px-2 mt-2 rounded-xl bg-primary-soft text-[14.5px] font-extrabold"><span>Total ekuitas</span><span className="tnum">{rupiah(bs.totalEquity)}</span></div></div>
          <div className="flex justify-between py-3 px-3 rounded-xl bg-ink text-white text-[14.5px] font-extrabold"><span>Total kewajiban + ekuitas</span><span className="tnum">{rupiah(totalAll)}</span></div>
        </div>
      </div>
    </Card>}

    {tab === 'bb' && <Card className="overflow-hidden">
      <div className="p-4 border-b border-line flex flex-wrap items-center gap-3"><Select aria-label="Akun" value={acct} onChange={e => setAcct(e.target.value)} className="w-80 h-11">{s.accounts.filter(a => !a.header).map(a => <option key={a.code} value={a.code}>{a.code} · {a.name}</option>)}</Select>
        <span className="text-[13px] text-ink-2">Saldo awal <b className="tnum text-ink">{rupiah(led.opening)}</b> · saldo akhir <b className="tnum text-ink">{rupiah(led.closing)}</b></span></div>
      <Table head={['Tanggal', 'No. jurnal', 'Keterangan', 'Cabang', 'Debit', 'Kredit', 'Saldo']}>
        {led.lines.slice(-200).reverse().map((x, i) => <tr key={i}><td className="whitespace-nowrap">{tgl(x.j.date)}</td><td className="text-ink-2 whitespace-nowrap">{x.j.number}</td><td>{x.j.desc}</td><td className="text-ink-2 whitespace-nowrap">{s.branches.find(b => b.id === x.j.branchId)?.name.replace('Kost ', '')}</td><td className="tnum text-right">{x.debit ? rupiah(x.debit) : ''}</td><td className="tnum text-right">{x.credit ? rupiah(x.credit) : ''}</td><td className="tnum text-right font-semibold">{rupiah(x.balance)}</td></tr>)}
      </Table>
      {led.lines.length === 0 && <div className="p-8 text-center text-ink-2 text-[13.5px]">Tidak ada mutasi pada periode ini.</div>}
    </Card>}

    {tab === 'ns' && <Card className="overflow-hidden">
      <div className="p-4 border-b border-line text-[13px] text-ink-2">Saldo per {tglPanjang(toCapped)} · {tb.length} akun bermutasi</div>
      <Table head={['Kode', 'Akun', 'Debit', 'Kredit']}>
        {tb.map(r => <tr key={r.a.code}><td className="text-ink-2">{r.a.code}</td><td>{r.a.name}</td><td className="tnum text-right">{r.d ? rupiah(r.d) : ''}</td><td className="tnum text-right">{r.k ? rupiah(r.k) : ''}</td></tr>)}
        <tr className="font-extrabold bg-primary-soft"><td></td><td>Total</td><td className="tnum text-right">{rupiah(tb.reduce((a, r) => a + r.d, 0))}</td><td className="tnum text-right">{rupiah(tb.reduce((a, r) => a + r.k, 0))}</td></tr>
      </Table>
    </Card>}

    {tab === 'aging' && <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{aging.buckets.map((b, i) => <Card key={b.k} className={cn('p-5', i === 3 && b.n && 'border-rose')}><div className="text-[13px] text-ink-2">{b.k}</div><div className="text-[24px] font-extrabold tnum">{rupiah(b.v)}</div><div className="text-[12.5px] text-ink-2">{b.n} invoice</div></Card>)}</div>
      <Card className="overflow-hidden"><Table head={['Invoice', 'Penghuni', 'Cabang', 'Jatuh tempo', 'Umur', 'Jumlah']}>
        {aging.rows.map(({ i, days }) => <tr key={i.id}><td className="font-semibold">{i.number}</td><td>{tenantName(i.tenantId)}</td><td>{s.branches.find(b => b.id === i.branchId)?.name}</td><td>{tgl(i.dueDate)}</td><td>{days > 0 ? <Badge tone={days > 30 ? 'rose' : 'peach'}>{days} hari</Badge> : <Badge tone="gray">Belum jatuh tempo</Badge>}</td><td className="tnum font-semibold">{rupiah(outstanding(i))}</td></tr>)}
      </Table></Card>
    </div>}
    <p className="text-[12px] text-ink-3 mt-4 flex items-center gap-1.5"><Printer size={13} />Semua angka berasal dari jurnal otomatis; periode berjalan {bulanTahun(period(new Date()))} belum ditutup.</p>
  </>
}
