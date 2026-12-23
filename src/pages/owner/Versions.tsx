import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { PageHeader } from '../../layouts/PanelShell'
import { Badge, Card } from '../../components/ui'
import Shots from '../../components/Shots'
import { CHANGELOG } from '../../data/changelog'
import { tgl } from '../../lib/format'

export default function OwnerVersions() {
  return <>
    <PageHeader title="Riwayat versi" desc="Apa saja yang berubah di aplikasi, dan kapan." />
    <div className="flex flex-col gap-3 max-w-2xl">
      {CHANGELOG.map((v, i) => {
        const card = <Card className="p-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-[15px]">Versi {v.version}</span>
            {i === 0 && <Badge tone="lav">Terbaru</Badge>}
            <span className="ml-auto text-[12.5px] text-ink-3 tnum">{tgl(v.date)}</span>
          </div>
          <div className="text-[13.5px] text-ink-2">{v.title}</div>
          <ul className="m-0 mt-2 pl-5 list-disc flex flex-col gap-1 text-[13.5px]">{v.items.map(x => <li key={x}>{x}</li>)}</ul>
          {v.detail && <div className="mt-3 flex items-center gap-1 text-[13px] font-semibold text-primary">Lihat penjelasan dan screenshot<ChevronRight size={16} /></div>}
        </Card>
        return v.detail ? <Link key={v.version} to={`/owner/versi/${v.version}`} className="block">{card}</Link> : <div key={v.version}>{card}</div>
      })}
    </div>
  </>
}

export function OwnerVersionDetail() {
  const { version } = useParams()
  const v = CHANGELOG.find(x => x.version === version)
  if (!v?.detail) return <Navigate to="/owner/versi" replace />
  return <>
    <PageHeader title={`Versi ${v.version}: ${v.title}`} desc={`Diperbarui ${tgl(v.date)}`} />
    <div className="flex flex-col gap-4 max-w-3xl">
      <Link to="/owner/versi" className="self-start flex items-center gap-1.5 text-[13.5px] font-semibold text-primary"><ArrowLeft size={16} />Semua versi</Link>
      {v.detail.map((d, i) => <Card key={d.title} className="p-5 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <span className="size-10 shrink-0 rounded-2xl bg-primary text-white font-bold grid place-items-center">{i + 1}</span>
          <div><h2 className="m-0 text-[17px] font-bold leading-snug">{d.title}</h2><div className="text-[12.5px] text-ink-2">{d.who}</div></div>
        </div>
        <p className="m-0 text-[14px]">{d.desc}</p>
        {d.points.length > 0 && <ul className="m-0 pl-5 list-disc flex flex-col gap-1 text-[13.5px]">{d.points.map(x => <li key={x}>{x}</li>)}</ul>}
        <Shots shots={d.shots} />
      </Card>)}
    </div>
  </>
}
