import { useMemo, useState } from 'react'
import { BellRing, FilePlus2 } from 'lucide-react'
import { PageHeader } from '../../layouts/PanelShell'
import { Badge, Button, Card, Select, Stat, Table, Tabs } from '../../components/ui'
import { bulanTahun, period, rupiah, tgl } from '../../lib/format'
import { OwnerFilter, useGuard } from '../../lib/scope'

export default function GuardBills() {
  const { s, branch, scope, all, branchShort } = useGuard()
  const periods = [...new Set(s.invoices.filter(scope).map(i => i.period))].sort().reverse()
  const [p, setP] = useState(period(new Date()))
  const [tab, setTab] = useState<'semua' | 'belum' | 'lunas'>('semua')
  const today = new Date().toISOString().slice(0, 10)
  const list = useMemo(() => s.invoices.filter(i => scope(i) && i.period === p && (tab === 'semua' || (tab === 'belum' ? i.status === 'belum_bayar' : i.status === 'lunas'))).sort((a, b) => a.status.localeCompare(b.status) || a.number.localeCompare(b.number)), [s.invoices, scope, p, tab])
  const mine = s.invoices.filter(i => scope(i) && i.period === p)
  const paid = mine.filter(i => i.status === 'lunas'), unpaid = mine.filter(i => i.status === 'belum_bayar')
  const sum = (x: typeof mine) => x.reduce((a, i) => a + i.total, 0)
  const name = (id: string) => s.tenants.find(t => t.id === id)?.name ?? ''
  const room = (id: string) => { const c = s.contracts.find(x => x.id === id); return s.rooms.find(r => r.id === c?.roomId)?.number }

  return <>
    <PageHeader title="Tagihan" desc={`Invoice terbit otomatis setiap tanggal 1 · ${branch.name}`} right={<>
      <OwnerFilter />
      <Select aria-label="Periode" value={p} onChange={e => setP(e.target.value)} className="w-full sm:w-48 h-11">{periods.map(x => <option key={x} value={x}>{bulanTahun(x)}</option>)}</Select>
      <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => { const n = s.issueMonthlyInvoices(); s.toast({ title: n ? `${n} invoice baru diterbitkan` : 'Semua invoice bulan ini sudah terbit', body: n ? 'Jurnal piutang & pendapatan dibuat otomatis.' : 'Job harian sudah menjalankannya.', tone: n ? 'ok' : 'info' }) }}><FilePlus2 size={16} />Terbitkan</Button>
      <Button className="flex-1 sm:flex-none" onClick={() => s.toast({ title: `Pengingat dikirim ke ${unpaid.length} penghuni`, body: 'Lewat notifikasi aplikasi & email (simulasi).' })} disabled={!unpaid.length}><BellRing size={16} />Ingatkan</Button>
    </>} />
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
      <Stat label={`Total tagihan ${bulanTahun(p)}`} value={rupiah(sum(mine))} sub={`${mine.length} invoice`} />
      <Stat highlight="lav" label="Sudah dibayar" value={rupiah(sum(paid))} sub={`${paid.length} invoice · ${mine.length ? Math.round(paid.length / mine.length * 100) : 0}%`} />
      <Stat label="Belum dibayar" value={rupiah(sum(unpaid))} sub={`${unpaid.filter(i => i.dueDate < today).length} lewat jatuh tempo`} tone="down" />
    </div>
    <Card className="overflow-hidden">
      <div className="p-4 border-b border-line"><Tabs value={tab} onChange={setTab} items={[{ value: 'semua', label: 'Semua' }, { value: 'belum', label: `Belum dibayar (${unpaid.length})` }, { value: 'lunas', label: 'Lunas' }]} /></div>
      <Table head={['Invoice', 'Penghuni', 'Kamar', ...(all ? ['Cabang'] : []), 'Jatuh tempo', 'Jumlah', 'Status', 'Dibayar via']}>
        {list.map(i => <tr key={i.id}>
          <td className="font-semibold">{i.number}{i.kind === 'pelunasan' && <Badge tone="lav" className="ml-2">Pelunasan</Badge>}</td>
          <td>{name(i.tenantId)}</td><td>{room(i.contractId)}</td>{all && <td>{branchShort(i.branchId)}</td>}<td>{tgl(i.dueDate)}</td>
          <td className="tnum font-semibold">{rupiah(i.total)}</td>
          <td>{i.status === 'lunas' ? <Badge tone="sage">Lunas</Badge> : i.dueDate < today ? <Badge tone="rose">Terlambat</Badge> : <Badge tone="butter">Belum bayar</Badge>}</td>
          <td className="text-ink-2">{i.method ? `${i.method} · ${tgl(i.paidAt!)}` : '–'}</td>
        </tr>)}
      </Table>
    </Card>
  </>
}
