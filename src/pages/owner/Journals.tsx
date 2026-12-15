import { Fragment, useMemo, useState } from 'react'
import { ChevronDown, Plus, Search, Trash2 } from 'lucide-react'
import { useStore } from '../../store'
import type { Journal, JournalLine } from '../../data/types'
import { PageHeader } from '../../layouts/PanelShell'
import { Badge, Button, Card, Field, Input, Modal, Select, Table, cn } from '../../components/ui'
import { iso, rupiah, tgl } from '../../lib/format'
import { inBranch } from '../../lib/reports'
import { BranchFilter } from './Layout'

const KIND: Record<Journal['source']['kind'], { label: string; tone: 'lav' | 'sage' | 'peach' | 'butter' | 'sky' | 'rose' | 'gray' }> = {
  booking: { label: 'DP booking', tone: 'lav' }, invoice: { label: 'Invoice', tone: 'sky' }, payment: { label: 'Pembayaran', tone: 'sage' }, ticket: { label: 'Tiket', tone: 'peach' },
  deposit: { label: 'Deposit', tone: 'butter' }, manual: { label: 'Manual', tone: 'gray' }, operasional: { label: 'Operasional', tone: 'gray' }, saldo_awal: { label: 'Saldo awal', tone: 'gray' },
  penyusutan: { label: 'Penyusutan', tone: 'gray' }, penarikan: { label: 'Penarikan', tone: 'gray' }, transaksi: { label: 'Transaksi', tone: 'sage' },
}

export default function OwnerJournals() {
  const s = useStore()
  const branch = s.session.ownerBranch
  const [q, setQ] = useState('')
  const [kind, setKind] = useState('all')
  const [open, setOpen] = useState<string | null>(null)
  const [limit, setLimit] = useState(60)
  const [manual, setManual] = useState(false)
  const accName = (c: string) => s.accounts.find(a => a.code === c)?.name ?? c
  const list = useMemo(() => s.journals.filter(j => inBranch(branch)(j) && (kind === 'all' || j.source.kind === kind) && (!q || (j.desc + j.number).toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number)), [s.journals, branch, kind, q])

  const [form, setForm] = useState({ date: iso(new Date()), branchId: 'b1', desc: '', lines: [{ account: '6-1301', debit: 0, credit: 0 }, { account: '1-1101', debit: 0, credit: 0 }] as JournalLine[] })
  const dr = form.lines.reduce((a, l) => a + (l.debit || 0), 0), cr = form.lines.reduce((a, l) => a + (l.credit || 0), 0)
  const valid = dr > 0 && dr === cr && form.desc.trim().length > 2
  const setLine = (i: number, p: Partial<JournalLine>) => setForm({ ...form, lines: form.lines.map((l, k) => k === i ? { ...l, ...p } : l) })
  const save = () => { s.addManualJournal({ date: form.date, branchId: form.branchId, desc: form.desc, source: { kind: 'manual' }, lines: form.lines }); s.toast({ title: 'Jurnal manual diposting' }); setManual(false); setForm({ ...form, desc: '', lines: form.lines.map(l => ({ ...l, debit: 0, credit: 0 })) }) }

  return <>
    <PageHeader title="Jurnal umum" desc={`${list.length} jurnal · sebagian besar dibuat otomatis dari transaksi operasional`} right={<><div className="hidden lg:block"><BranchFilter /></div><Button onClick={() => setManual(true)}><Plus size={16} />Jurnal manual</Button></>} />
    <Card className="overflow-hidden">
      <div className="p-4 border-b border-line flex flex-wrap gap-3">
        <label className="flex items-center gap-2 h-11 rounded-full bg-mist border border-line px-4 flex-1 min-w-56"><Search size={16} className="text-ink-3" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Cari nomor atau keterangan…" className="flex-1 bg-transparent outline-none text-[14px]" aria-label="Cari jurnal" /></label>
        <Select aria-label="Sumber jurnal" value={kind} onChange={e => setKind(e.target.value)} className="w-52 h-11"><option value="all">Semua sumber</option>{Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Select>
      </div>
      <Table head={['Tanggal', 'No. jurnal', 'Keterangan', 'Sumber', 'Cabang', 'Jumlah', '']}>
        {list.slice(0, limit).map(j => { const amt = j.lines.reduce((a, l) => a + l.debit, 0); const isOpen = open === j.id
          return <Fragment key={j.id}>
            <tr className="cursor-pointer hover:bg-mist/60" onClick={() => setOpen(isOpen ? null : j.id)}>
              <td className="whitespace-nowrap">{tgl(j.date)}</td><td className="text-ink-2 whitespace-nowrap">{j.number}</td><td className="min-w-64">{j.desc}</td>
              <td><Badge tone={KIND[j.source.kind].tone}>{KIND[j.source.kind].label}</Badge></td><td className="text-ink-2 whitespace-nowrap">{s.branches.find(b => b.id === j.branchId)?.name.replace('Kost ', '')}</td>
              <td className="tnum text-right font-semibold whitespace-nowrap">{rupiah(amt)}</td><td><ChevronDown size={16} className={cn('text-ink-3 transition', isOpen && 'rotate-180')} /></td>
            </tr>
            {isOpen && <tr><td colSpan={7} className="bg-mist/60"><div className="rounded-2xl bg-white border border-line overflow-hidden">
              <table className="w-full text-[13px] tnum"><thead><tr className="text-ink-3 text-[11.5px] uppercase"><th className="text-left px-4 py-2">Akun</th><th className="text-right px-4 py-2">Debit</th><th className="text-right px-4 py-2">Kredit</th></tr></thead>
                <tbody>{j.lines.map((l, i) => <tr key={i} className="border-t border-line"><td className={cn('px-4 py-2', l.credit && 'pl-10')}><span className="text-ink-3 mr-2">{l.account}</span>{accName(l.account)}</td><td className="px-4 py-2 text-right">{l.debit ? rupiah(l.debit) : ''}</td><td className="px-4 py-2 text-right">{l.credit ? rupiah(l.credit) : ''}</td></tr>)}</tbody></table>
            </div></td></tr>}
          </Fragment> })}
      </Table>
      {list.length > limit && <div className="p-4 text-center"><Button variant="outline" size="sm" onClick={() => setLimit(limit + 100)}>Tampilkan lebih banyak</Button></div>}
    </Card>
    <Modal open={manual} onClose={() => setManual(false)} title="Jurnal manual" wide footer={<><Button variant="ghost" onClick={() => setManual(false)}>Batal</Button><Button disabled={!valid} onClick={save}>Posting jurnal</Button></>}>
      <div className="flex flex-col gap-4">
        <div className="grid sm:grid-cols-[160px_1fr_1fr] gap-3">
          <Field label="Tanggal"><Input id="jm-date" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label="Cabang"><Select id="jm-branch" value={form.branchId} onChange={e => setForm({ ...form, branchId: e.target.value })}>{s.branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
          <Field label="Keterangan"><Input id="jm-desc" value={form.desc} onChange={e => setForm({ ...form, desc: e.target.value })} placeholder="Mis. Beli alat kebersihan" /></Field>
        </div>
        <div className="flex flex-col gap-2">
          {form.lines.map((l, i) => <div key={i} className="grid grid-cols-[1fr_130px_130px_40px] gap-2 items-center">
            <Select aria-label={`Akun baris ${i + 1}`} value={l.account} onChange={e => setLine(i, { account: e.target.value })} className="h-11">{s.accounts.filter(a => !a.header && a.active).map(a => <option key={a.code} value={a.code}>{a.code} · {a.name}</option>)}</Select>
            <Input aria-label="Debit" type="number" min={0} step={1000} value={l.debit || ''} placeholder="Debit" onChange={e => setLine(i, { debit: Number(e.target.value), credit: 0 })} className="h-11" />
            <Input aria-label="Kredit" type="number" min={0} step={1000} value={l.credit || ''} placeholder="Kredit" onChange={e => setLine(i, { credit: Number(e.target.value), debit: 0 })} className="h-11" />
            <button aria-label="Hapus baris" disabled={form.lines.length <= 2} onClick={() => setForm({ ...form, lines: form.lines.filter((_, k) => k !== i) })} className="size-10 grid place-items-center rounded-full text-ink-3 hover:bg-mist disabled:opacity-30"><Trash2 size={16} /></button>
          </div>)}
          <Button variant="ghost" size="sm" className="self-start" onClick={() => setForm({ ...form, lines: [...form.lines, { account: '1-1102', debit: 0, credit: 0 }] })}><Plus size={14} />Tambah baris</Button>
        </div>
        <div className={cn('rounded-2xl p-3 text-[13px] flex justify-between', dr === cr && dr > 0 ? 'bg-sage/60' : 'bg-butter/60')}><span>Total debit {rupiah(dr)} · kredit {rupiah(cr)}</span><b>{dr === cr && dr > 0 ? 'Seimbang' : 'Belum seimbang'}</b></div>
      </div>
    </Modal>
  </>
}
