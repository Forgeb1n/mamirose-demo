import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore } from '../../store'
import type { AccountType } from '../../data/types'
import { PageHeader } from '../../layouts/PanelShell'
import { Badge, Button, Card, Field, Input, Modal, Select, Table, cn } from '../../components/ui'
import { rupiah } from '../../lib/format'
import { balances, inBranch, natural } from '../../lib/reports'
import { BranchFilter } from './Layout'

const TYPE: Record<AccountType, string> = { aset: 'Aset', kewajiban: 'Kewajiban', ekuitas: 'Ekuitas', pendapatan: 'Pendapatan', beban: 'Beban' }

export default function OwnerCoa() {
  const s = useStore()
  const branch = s.session.ownerBranch
  const bal = useMemo(() => balances(s.journals, inBranch(branch)), [s.journals, branch])
  const [add, setAdd] = useState(false)
  const [f, setF] = useState({ code: '', name: '', parent: '6' })
  const depth = (code: string) => { let d = 0, a = s.accounts.find(x => x.code === code); while (a?.parent) { d++; a = s.accounts.find(x => x.code === a!.parent) } return d }
  const parent = s.accounts.find(a => a.code === f.parent)
  const exists = s.accounts.some(a => a.code === f.code)
  return <>
    <PageHeader title="Daftar akun (COA)" desc="Struktur standar Indonesia (SAK EMKM/ETAP). Akun header menjadi subtotal; hanya akun detail yang dipakai jurnal." right={<><div className="hidden lg:block"><BranchFilter /></div><Button onClick={() => setAdd(true)}><Plus size={16} />Tambah akun</Button></>} />
    <Card className="overflow-hidden">
      <Table head={['Kode', 'Nama akun', 'Kelompok', 'Saldo', 'Status']}>
        {s.accounts.map(a => { const d = depth(a.code); return <tr key={a.code} className={cn(a.header && 'bg-mist/70')}>
          <td className={cn('tnum', a.header ? 'font-bold' : 'text-ink-2')}>{a.code}</td>
          <td className={cn(a.header && 'font-bold')} style={{ paddingLeft: 16 + d * 20 }}>{a.name}</td>
          <td><Badge tone="gray">{TYPE[a.type]}</Badge></td>
          <td className="tnum text-right">{a.header ? '' : rupiah(natural(a, bal[a.code] ?? 0))}</td>
          <td>{a.header ? <span className="text-[12px] text-ink-3">Header</span> : <button onClick={() => s.toggleAccount(a.code)} className={cn('h-7 px-3 rounded-full text-[12px] font-semibold', a.active ? 'bg-sage text-sage-ink' : 'bg-mist text-ink-3 border border-line')}>{a.active ? 'Aktif' : 'Nonaktif'}</button>}</td>
        </tr> })}
      </Table>
    </Card>
    <Modal open={add} onClose={() => setAdd(false)} title="Tambah akun" footer={<><Button variant="ghost" onClick={() => setAdd(false)}>Batal</Button><Button disabled={!f.code || !f.name || exists} onClick={() => { s.addAccount({ code: f.code, name: f.name, type: parent!.type, header: false, parent: f.parent, active: true }); s.toast({ title: `Akun ${f.code} ditambahkan` }); setAdd(false); setF({ code: '', name: '', parent: '6' }) }}>Simpan</Button></>}>
      <div className="flex flex-col gap-4">
        <Field label="Induk akun"><Select id="coa-parent" value={f.parent} onChange={e => setF({ ...f, parent: e.target.value })}>{s.accounts.filter(a => a.header).map(a => <option key={a.code} value={a.code}>{a.code} · {a.name}</option>)}</Select></Field>
        <Field label="Kode" hint={`Mis. ${f.parent}-1601`} error={exists ? 'Kode sudah dipakai.' : undefined}><Input id="coa-code" value={f.code} onChange={e => setF({ ...f, code: e.target.value })} /></Field>
        <Field label="Nama akun"><Input id="coa-name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Mis. Beban Pemasaran" /></Field>
      </div>
    </Modal>
  </>
}
