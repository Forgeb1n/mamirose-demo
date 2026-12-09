import { BellRing, MessageCircle, Smartphone } from 'lucide-react'
import { PageHeader } from '../../layouts/PanelShell'
import { Avatar, Badge, Button, Card, Empty } from '../../components/ui'
import { relTime, tglJam } from '../../lib/format'
import { OwnerFilter, useGuard } from '../../lib/scope'

const ST = { menunggu: ['butter', 'Menunggu'], ditawarkan: ['sage', 'Kamar ditawarkan'], terpakai: ['gray', 'Sudah booking'], dilewati: ['gray', 'Dilewati'], dibatalkan: ['gray', 'Batal'] } as const

export default function GuardQueue() {
  const { s, branch, scope, all, branchShort } = useGuard()
  const rows = s.queue.filter(scope).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const active = rows.filter(q => q.status === 'menunggu' || q.status === 'ditawarkan')
  const history = rows.filter(q => !(q.status === 'menunggu' || q.status === 'ditawarkan'))
  const typeName = (id: string) => s.roomTypes.find(t => t.id === id)!.name
  const outbox = s.outbox.slice(0, 8)

  return <>
    <PageHeader title="Antrean kamar" desc={`${active.length} orang menunggu di ${branch.name}. Urutan FIFO, kamar kosong otomatis ditawarkan ke antrean paling awal.`} right={<OwnerFilter />} />
    {active.length === 0 ? <Card><Empty icon={<BellRing />} title="Tidak ada antrean" body="Calon penghuni bisa mendaftar antrean dari halaman tipe kamar yang penuh." /></Card> :
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {active.map(q => { const pos = rows.filter(x => x.typeId === q.typeId && x.status === 'menunggu' && x.createdAt <= q.createdAt).length
          return <Card key={q.id} className="p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3"><Avatar name={q.name} size={44} tone={q.status === 'ditawarkan' ? 'sage' : 'butter'} />
              <div className="flex-1 min-w-0"><div className="font-bold truncate">{q.name}</div><div className="text-[12.5px] text-ink-2">{all && branchShort(q.branchId) + ' · '}{q.code} · {relTime(q.createdAt)}</div></div>
              <Badge tone={ST[q.status][0]}>{ST[q.status][1]}</Badge></div>
            <div className="grid grid-cols-2 gap-2 text-[12.5px]">
              <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">Tipe diminati</div><div className="font-semibold">{typeName(q.typeId)}</div></div>
              <div className="rounded-xl bg-mist p-2.5"><div className="text-ink-2">{q.status === 'ditawarkan' ? 'Kamar' : 'Urutan'}</div><div className="font-semibold">{q.status === 'ditawarkan' ? s.rooms.find(r => r.id === q.offeredRoomId)?.number : `ke-${pos}`}</div></div>
              <div className="rounded-xl bg-mist p-2.5 col-span-2"><div className="text-ink-2">WhatsApp</div><div className="font-semibold tnum">{q.phone}</div></div>
            </div>
            {q.status === 'ditawarkan' && <>
              <div className="text-[12.5px] text-ink-2">Ditahan sampai {q.offerUntil && tglJam(q.offerUntil)}. Jika tidak diambil, lewati agar kamar ditawarkan ke antrean berikutnya.</div>
              <Button variant="outline" onClick={() => { s.skipOffer(q.id) }}>Lewati, tawarkan ke berikutnya</Button>
            </>}
            {q.status === 'menunggu' && <Button variant="ghost" onClick={() => s.cancelQueue(q.id)}>Hapus dari antrean</Button>}
          </Card> })}
      </div>}
    {history.length > 0 && <div className="mt-6 text-[12.5px] text-ink-2">Riwayat: {history.map(q => `${q.code} ${q.name} (${ST[q.status][1].toLowerCase()})`).join(' · ')}</div>}
    <h2 className="text-[16px] font-bold mt-8 mb-3">Notifikasi terkirim <span className="text-[12px] font-medium text-ink-2">(simulasi WhatsApp & push PWA)</span></h2>
    <Card className="divide-y divide-line">
      {outbox.length === 0 && <div className="p-5 text-[13px] text-ink-2">Belum ada notifikasi. Coba proses checkout penghuni pada tipe kamar yang antreannya terisi, dan lihat tawaran kamar otomatis terkirim di sini.</div>}
      {outbox.map(o => <div key={o.id} className="p-4 flex gap-3 items-start">
        <span className={`size-9 shrink-0 rounded-full grid place-items-center ${o.channel === 'whatsapp' ? 'bg-sage text-sage-ink' : 'bg-primary-soft text-primary'}`}>{o.channel === 'whatsapp' ? <MessageCircle size={17} /> : <Smartphone size={17} />}</span>
        <div className="flex-1 min-w-0 text-[13px]"><div className="font-semibold">{o.title} <span className="font-normal text-ink-2">· {o.channel === 'whatsapp' ? 'WhatsApp' : 'Push'} ke {o.to}</span></div><div className="text-ink-2">{o.body}</div></div>
        <span className="text-[11.5px] text-ink-3 shrink-0">{relTime(o.createdAt)}</span>
      </div>)}
    </Card>
  </>
}
