import { useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { useStore } from '../../store'
import type { Tax } from '../../data/types'
import { PageHeader } from '../../layouts/PanelShell'
import { Badge, Button, Card, Field, Input, Modal, Select, cn } from '../../components/ui'
import { iso, tglPanjang, uid } from '../../lib/format'

const blank = (): Tax => ({ id: uid(), code: '', name: '', rate: 0, kind: 'ditambahkan', appliesTo: ['sewa'], account: '2-1202', effectiveFrom: iso(new Date()), active: true })

export default function OwnerTax() {
  const s = useStore()
  const [edit, setEdit] = useState<Tax | null>(null)
  const acc = (c?: string) => s.accounts.find(a => a.code === c)
  const liab = s.accounts.filter(a => !a.header && a.type === 'kewajiban'), exp = s.accounts.filter(a => !a.header && a.type === 'beban')
  return <>
    <PageHeader title="Master pajak" desc="Tarif diatur di sini, tidak di kode. Nilai pajak dibekukan di setiap invoice, sehingga perubahan tarif tidak mengubah laporan lalu." right={<Button onClick={() => setEdit(blank())}><Plus size={16} />Tambah pajak</Button>} />
    <div className="grid md:grid-cols-2 gap-5">
      {s.taxes.map(t => <Card key={t.id} className="p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div><div className="text-[12px] font-bold text-ink-3 tracking-wide">{t.code}</div><div className="text-[18px] font-bold">{t.name}</div></div>
          <div className="text-[34px] font-extrabold text-primary tnum leading-none">{t.rate}%</div>
        </div>
        <div className="flex flex-wrap gap-2"><Badge tone={t.active ? 'sage' : 'gray'} dot>{t.active ? 'Aktif' : 'Nonaktif'}</Badge><Badge tone="lav">{t.kind === 'ditambahkan' ? 'Ditambahkan ke tagihan' : 'Ditanggung pemilik'}</Badge>{t.appliesTo.map(a => <Badge key={a} tone="gray">{a === 'sewa' ? 'Sewa' : 'Layanan'}</Badge>)}</div>
        <dl className="grid grid-cols-[130px_1fr] gap-y-1.5 text-[13px] m-0">
          <dt className="text-ink-2">Akun utang</dt><dd className="m-0">{t.account} · {acc(t.account)?.name}</dd>
          {t.expenseAccount && <><dt className="text-ink-2">Akun beban</dt><dd className="m-0">{t.expenseAccount} · {acc(t.expenseAccount)?.name}</dd></>}
          <dt className="text-ink-2">Berlaku mulai</dt><dd className="m-0">{tglPanjang(t.effectiveFrom)}</dd>
        </dl>
        <div className="flex gap-2 mt-auto"><Button variant="outline" size="sm" onClick={() => setEdit({ ...t })}><Pencil size={14} />Ubah</Button>
          <Button variant={t.active ? 'ghost' : 'soft'} size="sm" onClick={() => { s.upsertTax({ ...t, active: !t.active }); s.toast({ title: `${t.name} ${t.active ? 'dinonaktifkan' : 'diaktifkan'}`, body: 'Berlaku untuk invoice yang terbit berikutnya.' }) }}>{t.active ? 'Nonaktifkan' : 'Aktifkan'}</Button></div>
      </Card>)}
    </div>
    <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && s.taxes.some(t => t.id === edit.id) ? 'Ubah pajak' : 'Tambah pajak'} footer={<><Button variant="ghost" onClick={() => setEdit(null)}>Batal</Button><Button disabled={!edit?.code || !edit?.name} onClick={() => { s.upsertTax(edit!); s.toast({ title: 'Master pajak disimpan' }); setEdit(null) }}>Simpan</Button></>}>
      {edit && <div className="flex flex-col gap-4">
        <div className="grid grid-cols-[1fr_120px] gap-3"><Field label="Nama"><Input id="tx-name" value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} /></Field><Field label="Tarif (%)"><Input id="tx-rate" type="number" step={0.5} value={edit.rate} onChange={e => setEdit({ ...edit, rate: Number(e.target.value) })} /></Field></div>
        <Field label="Kode"><Input id="tx-code" value={edit.code} onChange={e => setEdit({ ...edit, code: e.target.value })} /></Field>
        <div className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold">Perlakuan</span><div className="grid grid-cols-2 gap-2">{(['ditambahkan', 'ditanggung'] as const).map(k => <button key={k} onClick={() => setEdit({ ...edit, kind: k, expenseAccount: k === 'ditanggung' ? edit.expenseAccount ?? '8-1201' : undefined })} className={cn('h-11 rounded-2xl border text-[13px] font-semibold', edit.kind === k ? 'border-primary bg-primary-soft text-primary' : 'border-line')}>{k === 'ditambahkan' ? 'Ditambahkan ke tagihan' : 'Ditanggung pemilik'}</button>)}</div></div>
        <div className="flex flex-col gap-1.5"><span className="text-[13px] font-semibold">Dikenakan pada</span><div className="flex gap-4">{(['sewa', 'layanan'] as const).map(a => <label key={a} className="flex items-center gap-2 text-[13.5px]"><input type="checkbox" className="size-4 accent-[#8E3350]" checked={edit.appliesTo.includes(a)} onChange={e => setEdit({ ...edit, appliesTo: e.target.checked ? [...edit.appliesTo, a] : edit.appliesTo.filter(x => x !== a) })} />{a === 'sewa' ? 'Sewa kamar' : 'Biaya layanan'}</label>)}</div></div>
        <Field label="Akun utang pajak"><Select id="tx-acc" value={edit.account} onChange={e => setEdit({ ...edit, account: e.target.value })}>{liab.map(a => <option key={a.code} value={a.code}>{a.code} · {a.name}</option>)}</Select></Field>
        {edit.kind === 'ditanggung' && <Field label="Akun beban pajak"><Select id="tx-exp" value={edit.expenseAccount} onChange={e => setEdit({ ...edit, expenseAccount: e.target.value })}>{exp.map(a => <option key={a.code} value={a.code}>{a.code} · {a.name}</option>)}</Select></Field>}
        <Field label="Berlaku mulai"><Input id="tx-from" type="date" value={edit.effectiveFrom} onChange={e => setEdit({ ...edit, effectiveFrom: e.target.value })} /></Field>
      </div>}
    </Modal>
  </>
}
