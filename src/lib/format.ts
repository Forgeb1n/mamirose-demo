const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export const rupiah = (n: number) => (n < 0 ? '-' : '') + 'Rp ' + Math.abs(Math.round(n)).toLocaleString('id-ID')

export const rupiahShort = (n: number) => {
  const a = Math.abs(n)
  if (a >= 1e9) return 'Rp ' + (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' M'
  if (a >= 1e6) return 'Rp ' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' Jt'
  if (a >= 1e3) return 'Rp ' + (n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 0 }) + ' rb'
  return rupiah(n)
}

export const num = (n: number) => n.toLocaleString('id-ID')

const d = (s: string | Date) => (typeof s === 'string' ? new Date(s.length === 10 ? s + 'T00:00:00' : s) : s)

export const tgl = (s: string | Date) => { const x = d(s); return `${x.getDate()} ${BLN[x.getMonth()]} ${x.getFullYear()}` }
export const tglPanjang = (s: string | Date) => { const x = d(s); return `${x.getDate()} ${BULAN[x.getMonth()]} ${x.getFullYear()}` }
export const jam = (s: string | Date) => { const x = d(s); return x.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }
export const tglJam = (s: string | Date) => `${tgl(s)}, ${jam(s)}`
export const bulanTahun = (period: string) => { const [y, m] = period.split('-').map(Number); return `${BULAN[m - 1]} ${y}` }
export const blnPendek = (period: string) => { const [, m] = period.split('-').map(Number); return BLN[m - 1] }

export const iso = (x: Date) => {
  const y = x.getFullYear(), m = String(x.getMonth() + 1).padStart(2, '0'), dd = String(x.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}
export const period = (x: Date | string) => iso(d(x)).slice(0, 7)
export const addDays = (s: string | Date, n: number) => { const x = new Date(d(s)); x.setDate(x.getDate() + n); return x }
export const addMonths = (s: string | Date, n: number) => { const x = new Date(d(s)); x.setMonth(x.getMonth() + n); return x }
export const relTime = (s: string) => {
  const diff = (Date.now() - d(s).getTime()) / 1000
  if (diff < 60) return 'baru saja'
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)} hari lalu`
  return tgl(s)
}
export const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()

// PRNG deterministik untuk data contoh
export function rng(seed: number) {
  let s = seed >>> 0
  const next = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  return {
    next,
    int: (a: number, b: number) => a + Math.floor(next() * (b - a + 1)),
    pick: <T,>(arr: T[]) => arr[Math.floor(next() * arr.length)],
    chance: (p: number) => next() < p,
  }
}

export const uid = () => Math.random().toString(36).slice(2, 10)
