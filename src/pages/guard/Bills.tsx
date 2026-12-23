import { outstanding } from '../../data/types'
import PayRequests from '../owner/PayRequests'
import ManualPayments, { RecordPayment } from '../owner/ManualPayments'
import { useMemo, useState } from 'react'
import { BellRing, FilePlus2 } from 'lucide-react'
import { PageHeader } from '../../layouts/PanelShell'
import { Badge, Button, Card, Select, Stat, Table, Tabs } from '../../components/ui'
import { bulanTahun, period, rupiah, tgl } from '../../lib/format'
import { OwnerFilter, useGuard } from '../../lib/scope'

export default function GuardBills() {
  const { s, branch, scope, all, branchShort, isOwner } = useGuard()
  const periods = [...new Set(s.invoices.filter(scope).map(i => i.period))].sort().reverse()
  const [p, setP] = useState(period(new Date()))
  const [tab, setTab] = useState<'semua' | 'belum' | 'lunas'>('semua')
  const [record, setRecord] = useState<string | null>(null)
  const waiting = (id: string) => s.manualPayments.some(m => m.invoiceId === id && m.status === 'menunggu')
  const today = new Date().toISOString().slice(0, 10)
  const list = useMemo(() => s.invoices.filter(i => scope(i) && i.period === p && (tab === 'semua' || (tab === 'belum' ? i.status === 'belum_bayar' : i.status === 'lunas'))).sort((a, b) => a.status.localeCompare(b.status) || a.number.localeCompare(b.number)), [s.invoices, scope, p, tab])
  const mine = s.invoices.filter(i => scope(i) && i.period === p)
  const paid = mine.filter(i => i.status === 'lunas'), unpaid = mine.filter(i => i.status === 'belum_bayar')
  const sum = (x: typeof mine) => x.reduce((a, i) => a + i.total, 0)
  const sisa = unpaid.reduce((a, i) => a + outstanding(i), 0)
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
      <Stat label={`Total tagihan ${bulanTahun(p)}`} value={isOwner ? rupiah(sum(mine)) : `${mine.length} invoice`} sub={isOwner ? `${mine.length} invoice` : undefined} />
      <Stat highlight="lav" label="Sudah dibayar" value={isOwner ? rupiah(sum(mine) - sisa) : `${paid.length} invoice`} sub={`${isOwner ? `${paid.length} invoice · ` : ''}${mine.length ? Math.round(paid.length / mine.length * 100) : 0}%`} />
      <Stat label="Belum dibayar" value={isOwner ? rupiah(sisa) : `${unpaid.length} invoice`} sub={`${unpaid.filter(i => i.dueDate < today).length} lewat jatuh tempo`} tone="down" />
    </div>
    {isOwner && <><ManualPayments /><PayRequests /></>}
    <Card className="overflow-hidden">
      <div className="p-4 border-b border-line"><Tabs value={tab} onChange={setTab} items={[{ value: 'semua', label: 'Semua' }, { value: 'belum', label: `Belum dibayar (${unpaid.length})` }, { value: 'lunas', label: 'Lunas' }]} /></div>
      <Table head={['Invoice', 'Penghuni', 'Jatuh tempo', ...(isOwner ? ['Jumlah'] : []), 'Status', 'Pembayaran']}>
        {list.map(i => <tr key={i.id}>
          <td className="font-semibold">{i.number}{i.kind === 'pelunasan' && <Badge tone="lav" className="ml-2">Pelunasan</Badge>}{i.kind === 'deposit' && <Badge tone="lav" className="ml-2">Deposit</Badge>}</td>
          <td>{name(i.tenantId)}<span className="block text-[12px] text-ink-2 whitespace-nowrap">Kamar {room(i.contractId)}{all && ` · ${branchShort(i.branchId)}`}</span></td><td className="whitespace-nowrap">{tgl(i.dueDate)}{i.originalDueDate && <span className="block text-[11.5px] text-ink-3">awal {tgl(i.originalDueDate)}</span>}</td>
          {isOwner && <td className="tnum font-semibold whitespace-nowrap">{rupiah(i.total)}</td>}
          <td>{waiting(i.id) ? <Badge tone="peach">Menunggu verifikasi</Badge> : i.status === 'lunas' ? <Badge tone="sage">Lunas</Badge> : i.dueDate < today ? <Badge tone="rose">Terlambat</Badge> : <Badge tone="butter">Belum bayar</Badge>}{i.installments && i.status !== 'lunas' && <Badge tone="lav" className="ml-1.5">Cicilan {i.installments.filter(x => x.paidAt).length}/{i.installments.length}</Badge>}</td>
          <td className="text-ink-2 whitespace-nowrap">{i.method ? `${i.method} · ${tgl(i.paidAt!)}` : isOwner && !waiting(i.id) ? <Button size="sm" variant="soft" onClick={() => setRecord(i.id)}>Catat bayar</Button> : '–'}</td>
        </tr>)}
      </Table>
    </Card>
    <RecordPayment invoiceId={record} onClose={() => setRecord(null)} />
  </>
}
