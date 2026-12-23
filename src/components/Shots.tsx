import { cn } from './ui'

/** Screenshot di public/shots/. `hp` = layar ponsel, ditampilkan lebih sempit. */
export type Shot = { file: string; caption: string; hp?: boolean }

export default function Shots({ shots }: { shots: Shot[] }) {
  return <div className="flex flex-col gap-4">
    {shots.map(s => {
      const src = `${import.meta.env.BASE_URL}shots/${s.file}`
      return <figure key={s.file} className={cn('m-0', s.hp && 'w-full max-w-[280px] self-center')}>
        <a href={src} target="_blank" rel="noreferrer"><img src={src} alt={s.caption} loading="lazy" className="block w-full rounded-2xl border border-line" /></a>
        <figcaption className="text-[12.5px] text-ink-2 mt-1.5 text-center">{s.caption}</figcaption>
      </figure>
    })}
  </div>
}
