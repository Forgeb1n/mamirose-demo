import type { ReactNode } from 'react'
export const C = { primary: '#8B1D3F', orange: '#f47230', aqua: '#00b894', yellow: '#f2a600', magenta: '#ee7fac', blue: '#257de0', ink: '#3D1130', grid: '#F6EFF0', axis: '#A8929F' }
// Urutan kategorikal tetap (tervalidasi CVD): ungu, oranye, aqua, kuning, magenta, biru
export const SERIES = [C.primary, C.orange, C.aqua, C.yellow, C.magenta, C.blue]
export const axisProps = { tick: { fill: C.axis, fontSize: 12 }, axisLine: false, tickLine: false } as const
export function ChartTip({ active, payload, label, fmt }: { active?: boolean; payload?: { name: string; value: number; color?: string; payload?: Record<string, unknown> }[]; label?: ReactNode; fmt: (v: number) => string }) {
  if (!active || !payload?.length) return null
  return <div className="rounded-2xl bg-ink text-white px-3 py-2 text-[12.5px] shadow-xl">
    {label && <div className="text-white/60 mb-0.5">{label}</div>}
    {payload.map(p => <div key={p.name} className="font-semibold tnum">{fmt(p.value)}</div>)}
  </div>
}
