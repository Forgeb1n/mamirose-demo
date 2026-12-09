// Ilustrasi vektor ringan (tanpa foto) agar demo berjalan offline.
const PALETTE = {
  VIP: { wall: '#F5E6EA', floor: '#D9C7B3', blanket: '#8B1D3F', pillow: '#FFFFFF', accent: '#D9A0B0' },
  Deluxe: { wall: '#E3F1EA', floor: '#D8CDBE', blanket: '#5FA88A', pillow: '#FFFFFF', accent: '#A9D8C1' },
  Standard: { wall: '#FBEDE4', floor: '#DDD0C2', blanket: '#E39A74', pillow: '#FFFFFF', accent: '#F5C6AE' },
}

export function RoomArt({ type, view = 'bed', className }: { type: 'VIP' | 'Deluxe' | 'Standard'; view?: 'bed' | 'desk' | 'bath'; className?: string }) {
  const p = PALETTE[type]
  const ac = type !== 'Standard'
  if (view === 'bath') return <svg viewBox="0 0 320 200" className={className} role="img" aria-label={`Ilustrasi kamar mandi ${type}`}>
    <rect width="320" height="200" fill="#EAF3FA" />
    {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={i * 40} y1="0" x2={i * 40} y2="150" stroke="#D6E6F2" />)}
    {Array.from({ length: 4 }).map((_, i) => <line key={i} x1="0" y1={i * 40} x2="320" y2={i * 40} stroke="#D6E6F2" />)}
    <rect y="150" width="320" height="50" fill="#CBD9E4" />
    <rect x="40" y="70" width="70" height="80" rx="6" fill="#fff" stroke="#BFD0DD" />
    <path d="M55 58h40v12H55z" fill="#BFD0DD" /><circle cx="75" cy="52" r="6" fill="#9FB6C7" />
    <rect x="150" y="96" width="110" height="54" rx="14" fill="#fff" stroke="#BFD0DD" />
    <rect x="150" y="60" width="16" height="40" rx="6" fill="#E9EEF2" />
    <path d="M200 30v40" stroke="#9FB6C7" strokeWidth="4" /><circle cx="200" cy="74" r="10" fill="#9FB6C7" />
    {[0, 1, 2, 3, 4].map(i => <line key={i} x1={192 + i * 4} y1="86" x2={190 + i * 4} y2="96" stroke="#9FD0F0" strokeWidth="2" strokeLinecap="round" />)}
    <rect x="270" y="50" width="30" height="50" rx="4" fill={p.accent} />
  </svg>
  if (view === 'desk') return <svg viewBox="0 0 320 200" className={className} role="img" aria-label={`Ilustrasi meja kerja ${type}`}>
    <rect width="320" height="200" fill={p.wall} />
    <rect y="150" width="320" height="50" fill={p.floor} />
    <rect x="30" y="34" width="90" height="70" rx="6" fill="#fff" /><rect x="36" y="40" width="78" height="58" rx="3" fill="#CFE3F5" />
    <line x1="75" y1="40" x2="75" y2="98" stroke="#fff" strokeWidth="4" />
    <rect x="150" y="104" width="140" height="8" rx="3" fill="#8A6B52" />
    <rect x="160" y="112" width="6" height="38" fill="#8A6B52" /><rect x="274" y="112" width="6" height="38" fill="#8A6B52" />
    <rect x="186" y="74" width="54" height="30" rx="4" fill="#3D1130" /><rect x="190" y="78" width="46" height="22" rx="2" fill={p.accent} />
    <rect x="208" y="104" width="10" height="2" fill="#3D1130" />
    <path d="M262 104l6-26h10l6 26z" fill="#F8EBB6" /><rect x="270" y="70" width="6" height="8" fill="#E2C76E" />
    <rect x="160" y="40" width="70" height="8" rx="2" fill="#8A6B52" /><rect x="166" y="24" width="10" height="16" fill={p.blanket} /><rect x="178" y="28" width="8" height="12" fill="#F8D5C2" /><rect x="188" y="22" width="12" height="18" fill="#CFE3F5" />
    <path d="M110 150c-6-30 10-44 18-50 2 16-6 34-18 50z" fill="#7CC4A0" /><rect x="102" y="140" width="22" height="12" rx="3" fill="#F8D5C2" />
    <rect x="196" y="120" width="36" height="30" rx="8" fill={p.blanket} opacity=".85" />
  </svg>
  return <svg viewBox="0 0 320 200" className={className} role="img" aria-label={`Ilustrasi kamar ${type}`}>
    <rect width="320" height="200" fill={p.wall} />
    <rect y="148" width="320" height="52" fill={p.floor} />
    {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={i * 40} y1="148" x2={i * 40 - 20} y2="200" stroke="#00000010" />)}
    <rect x="214" y="30" width="78" height="66" rx="6" fill="#fff" /><rect x="220" y="36" width="66" height="54" rx="3" fill="#CFE3F5" />
    <path d="M220 74c16-10 30-6 66-14v30h-66z" fill="#B7D3EA" /><line x1="253" y1="36" x2="253" y2="90" stroke="#fff" strokeWidth="4" />
    {ac ? <g><rect x="56" y="22" width="96" height="24" rx="6" fill="#fff" /><line x1="64" y1="38" x2="144" y2="38" stroke="#ECE2E4" strokeWidth="2" /><circle cx="140" cy="29" r="2" fill="#7CC4A0" /></g>
      : <g><circle cx="104" cy="40" r="16" fill="#fff" /><path d="M104 40l12-6M104 40l-6 12M104 40l-6-12" stroke="#D9C5CA" strokeWidth="5" strokeLinecap="round" /><rect x="102" y="56" width="4" height="10" fill="#D9C5CA" /></g>}
    <rect x="40" y="92" width="16" height="66" rx="3" fill="#8A6B52" />
    <rect x="40" y="110" width={type === 'Standard' ? 104 : 140} height="40" rx="6" fill="#fff" />
    <rect x="40" y="118" width={type === 'Standard' ? 104 : 140} height="32" rx="6" fill={p.blanket} />
    <rect x="62" y="98" width="30" height="16" rx="6" fill={p.pillow} stroke="#EFE5E7" />{type !== 'Standard' && <rect x="98" y="98" width="30" height="16" rx="6" fill={p.pillow} stroke="#EFE5E7" />}
    <rect x="40" y="150" width={type === 'Standard' ? 104 : 140} height="8" fill="#8A6B52" />
    <rect x={type === 'Standard' ? 156 : 190} y="122" width="26" height="28" rx="3" fill="#8A6B52" />
    <rect x={type === 'Standard' ? 162 : 196} y="110" width="14" height="12" rx="2" fill="#F8EBB6" /><rect x={type === 'Standard' ? 168 : 202} y="104" width="2" height="6" fill="#8A6B52" />
    {type === 'VIP' && <g><rect x="240" y="104" width="52" height="46" rx="4" fill="#fff" stroke="#ECE2E4" /><circle cx="266" cy="124" r="10" fill={p.accent} /></g>}
    {type !== 'VIP' && <g><path d="M268 148c-8-34 10-46 18-52 2 18-6 36-18 52z" fill="#7CC4A0" /><rect x="258" y="136" width="24" height="14" rx="3" fill={p.accent} /></g>}
    <ellipse cx="110" cy="176" rx="60" ry="10" fill={p.accent} opacity=".55" />
  </svg>
}

const BUILD = {
  lav: { sky: '#F7EAEE', main: '#D9A0B0', side: '#9B8EE8', roof: '#8B1D3F' },
  sage: { sky: '#E6F4EC', main: '#A9D8C1', side: '#86C2A6', roof: '#3F8A69' },
  peach: { sky: '#FDEFE7', main: '#F5C6AE', side: '#EDA98A', roof: '#C9714A' },
}
export function BuildingArt({ tint, floors = 3, className }: { tint: 'lav' | 'sage' | 'peach'; floors?: number; className?: string }) {
  const c = BUILD[tint]
  const h = 40 + floors * 38
  const y0 = 190 - h
  return <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Ilustrasi gedung kos">
    <rect width="320" height="200" fill={c.sky} />
    <circle cx="262" cy="46" r="20" fill="#fff" opacity=".7" />
    <ellipse cx="70" cy="40" rx="30" ry="10" fill="#fff" opacity=".8" /><ellipse cx="92" cy="34" rx="20" ry="9" fill="#fff" opacity=".8" />
    <rect x="70" y={y0} width="150" height={h} rx="6" fill={c.main} />
    <rect x="220" y={y0 + 12} width="40" height={h - 12} fill={c.side} />
    <rect x="62" y={y0 - 8} width="166" height="12" rx="4" fill={c.roof} />
    {Array.from({ length: floors }).map((_, f) => Array.from({ length: 4 }).map((__, i) => <g key={`${f}-${i}`}>
      <rect x={84 + i * 33} y={y0 + 18 + f * 38} width="22" height="24" rx="3" fill="#fff" />
      <rect x={84 + i * 33} y={y0 + 34 + f * 38} width="22" height="8" fill={c.sky} />
      <rect x={80 + i * 33} y={y0 + 42 + f * 38} width="30" height="3" rx="1.5" fill={c.roof} opacity=".5" />
    </g>))}
    {Array.from({ length: floors }).map((_, f) => <rect key={f} x="230" y={y0 + 24 + f * 38} width="20" height="22" rx="3" fill="#fff" opacity=".7" />)}
    <rect x="128" y="160" width="34" height="30" rx="4" fill={c.roof} /><circle cx="155" cy="176" r="2" fill="#fff" />
    <rect x="0" y="188" width="320" height="12" fill="#E7E3DC" />
    <path d="M34 190c-6-34 12-50 22-56 2 22-8 40-22 56z" fill="#7CC4A0" /><path d="M282 190c-4-26 10-38 16-42 2 16-4 30-16 42z" fill="#7CC4A0" />
  </svg>
}

export function QrArt({ seed, size = 180 }: { seed: string; size?: number }) {
  const n = 25
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const cells: [number, number][] = []
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    h = (h * 1103515245 + 12345) >>> 0
    const finder = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)
    if (!finder && (h >>> 16) % 2) cells.push([x, y])
  }
  const finder = (x: number, y: number) => <g><rect x={x} y={y} width="7" height="7" fill="#3D1130" /><rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" /><rect x={x + 2} y={y + 2} width="3" height="3" fill="#3D1130" /></g>
  return <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} width={size} height={size} role="img" aria-label="Kode QRIS simulasi" shapeRendering="crispEdges">
    <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#fff" />
    {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#3D1130" />)}
    {finder(0, 0)}{finder(n - 7, 0)}{finder(0, n - 7)}
  </svg>
}

export function Logo({ light, size = 36 }: { light?: boolean; size?: number }) {
  return <span className="inline-flex items-center gap-2.5">
    <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="" width={size} height={size * 0.92} style={{ width: size, height: 'auto' }} />
    <span className={`font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`} style={{ fontSize: size * 0.56 }}>Mami Rose</span>
  </span>
}
