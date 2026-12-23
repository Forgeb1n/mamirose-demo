import { ACC, COA } from './coa'
import type { Booking, Branch, Contract, Invoice, Journal, PayMethod, Room, RoomType, Staff, Tax, Tenant, Ticket, TicketCategory, TicketStatus } from './types'
import { addDays, addMonths, iso, period, rng, uid } from '../lib/format'
import { SERVICE_FEE, buildInvoiceLines, debit as Dr, credit as Kr, jDpPaid, jInvoiceIssued, jInvoicePaid, jTicketCost, makeJournal } from '../lib/ledger'

export interface DemoData {
  branches: Branch[]; roomTypes: RoomType[]; rooms: Room[]; staff: Staff[]; tenants: Tenant[]
  bookings: Booking[]; contracts: Contract[]; invoices: Invoice[]; tickets: Ticket[]
  accounts: typeof COA; journals: Journal[]; taxes: Tax[]
  seq: { journal: number; invoice: number; ticket: number; booking: number; contract: number }
  demoTenantId: string
}

const FIRST = ['Nadia', 'Rizky', 'Putri', 'Andi', 'Sinta', 'Bagas', 'Ayu', 'Fajar', 'Dewi', 'Yoga', 'Intan', 'Reza', 'Laras', 'Dimas', 'Citra', 'Arif', 'Maya', 'Hendra', 'Tasya', 'Galih', 'Wulan', 'Kevin', 'Anisa', 'Rafi', 'Melati', 'Bima', 'Nabila', 'Farhan', 'Sekar', 'Iqbal', 'Rani', 'Taufik', 'Alya', 'Gilang', 'Vina', 'Adit', 'Kirana', 'Ilham', 'Febri', 'Shinta']
const LAST = ['Pratama', 'Wijaya', 'Saputra', 'Lestari', 'Nugroho', 'Kusuma', 'Hidayat', 'Permata', 'Santoso', 'Utami', 'Siregar', 'Halim', 'Ramadhan', 'Anggraini', 'Setiawan', 'Maharani', 'Gunawan', 'Puspita', 'Wibowo', 'Fitriani', 'Nasution', 'Purnomo']
const JOBS = ['Karyawan swasta', 'Mahasiswa', 'Desainer grafis', 'Perawat', 'Software engineer', 'Staf bank', 'Guru', 'Content creator', 'Akuntan', 'Mahasiswa S2']
const METHODS: PayMethod[] = ['QRIS', 'QRIS', 'QRIS', 'Virtual Account BCA', 'Virtual Account BCA', 'Virtual Account Mandiri', 'Virtual Account BNI', 'OVO', 'DANA', 'ShopeePay']

const TICKET_TEMPLATES: Record<TicketCategory, [string, string, number, number][]> = {
  AC: [['AC tidak dingin', 'AC menyala tapi tidak dingin sejak kemarin malam.', 150_000, 450_000], ['AC bocor air', 'Air menetes dari unit AC ke lantai.', 120_000, 350_000], ['Remote AC rusak', 'Remote tidak bisa mengganti suhu.', 60_000, 120_000], ['AC berisik', 'Unit AC mengeluarkan bunyi keras.', 200_000, 650_000]],
  Listrik: [['Lampu kamar mati', 'Lampu utama tidak menyala, sudah coba ganti saklar.', 40_000, 90_000], ['Stop kontak longgar', 'Colokan sering lepas dan berpercik.', 60_000, 150_000], ['MCB sering turun', 'Listrik kamar mati kalau pakai setrika.', 120_000, 300_000]],
  'Air/Pipa': [['Keran air rusak', 'Keran wastafel tidak bisa ditutup rapat.', 75_000, 200_000], ['Saluran mampet', 'Air di kamar mandi tidak turun.', 100_000, 300_000], ['Water heater mati', 'Air panas tidak keluar.', 150_000, 400_000], ['Toilet bocor', 'Tangki toilet terus mengalir.', 90_000, 250_000]],
  Furnitur: [['Engsel lemari lepas', 'Pintu lemari miring dan susah ditutup.', 50_000, 150_000], ['Kasur ambles', 'Per kasur sudah tidak nyaman.', 300_000, 500_000], ['Kursi patah', 'Kaki kursi meja belajar patah.', 100_000, 250_000], ['Gorden lepas', 'Rel gorden copot dari dinding.', 50_000, 120_000]],
  Internet: [['WiFi lemot', 'Kecepatan internet di kamar sangat lambat.', 0, 100_000], ['WiFi tidak terdeteksi', 'Jaringan WiFi tidak muncul di kamar.', 50_000, 150_000]],
  Lainnya: [['Kunci pintu macet', 'Kunci kamar susah diputar.', 50_000, 175_000], ['Plafon rembes', 'Ada noda air di plafon setelah hujan.', 150_000, 400_000]],
}
const CAT_WEIGHTS: [TicketCategory, number][] = [['AC', 30], ['Listrik', 20], ['Air/Pipa', 18], ['Furnitur', 17], ['Internet', 10], ['Lainnya', 5]]

export function buildSeed(now = new Date()): DemoData {
  const r = rng(20261212)
  const today = iso(now)
  const branches: Branch[] = [
    { id: 'b1', name: 'Kost Melati', area: 'Tebet', city: 'Jakarta Selatan', address: 'Jl. Tebet Barat Dalam X No. 21, Jakarta Selatan', floors: 3, tint: 'lav', rating: 4.8, highlights: ['5 menit ke Stasiun Tebet', 'Parkir motor', 'Dapur bersama', 'CCTV 24 jam'] },
    { id: 'b2', name: 'Kost Anggrek', area: 'Margonda', city: 'Depok', address: 'Jl. Margonda Raya Gg. Kober No. 8, Depok', floors: 2, tint: 'sage', rating: 4.7, highlights: ['Jalan kaki ke kampus UI', 'Laundry kiloan', 'Rooftop santai', 'Akses kartu'] },
    { id: 'b3', name: 'Kost Kenanga', area: 'Dago', city: 'Bandung', address: 'Jl. Dago Asri II No. 14, Bandung', floors: 2, tint: 'peach', rating: 4.9, highlights: ['Udara sejuk', 'Taman belakang', 'Dekat ITB', 'Parkir mobil'] },
  ]
  const FAC = {
    VIP: ['AC', 'Kamar mandi dalam', 'Water heater', 'Kasur queen', 'Lemari', 'Meja kerja', 'Smart TV', 'WiFi'],
    Deluxe: ['AC', 'Kamar mandi luar', 'Kasur double', 'Lemari', 'Meja belajar', 'WiFi'],
    Standard: ['Kipas angin', 'Kamar mandi luar', 'Kasur single', 'Lemari', 'Meja', 'WiFi'],
  }
  const DESC = {
    VIP: 'Kamar paling lega dengan kamar mandi dalam dan air panas. Cocok untuk profesional yang banyak bekerja dari kamar.',
    Deluxe: 'Kamar ber-AC dengan kasur double dan meja belajar. Pilihan favorit penghuni kami.',
    Standard: 'Kamar hemat yang bersih dan nyaman dengan kipas angin dan WiFi cepat.',
  }
  const SIZE = { VIP: '4 x 5 m', Deluxe: '3,5 x 4 m', Standard: '3 x 3,5 m' }
  const REV = { VIP: '4-1101', Deluxe: '4-1102', Standard: '4-1103' }
  const PRICES: Record<string, [number, number, number]> = { b1: [3_500_000, 1_650_000, 1_250_000], b2: [2_800_000, 1_400_000, 1_000_000], b3: [2_500_000, 1_300_000, 950_000] }
  const DEPOSITS: Record<string, [number, number, number]> = { b1: [1_500_000, 1_000_000, 750_000], b2: [1_000_000, 750_000, 500_000], b3: [1_000_000, 750_000, 500_000] }
  const roomTypes: RoomType[] = []
  for (const b of branches) {
    ;(['VIP', 'Deluxe', 'Standard'] as const).forEach((n, i) => roomTypes.push({
      id: `${b.id}-${n.toLowerCase()}`, branchId: b.id, name: n, price: PRICES[b.id][i], dpPercent: 30, deposit: DEPOSITS[b.id][i],
      size: SIZE[n], facilities: FAC[n], desc: DESC[n], revenueAccount: REV[n],
    }))
  }
  const rooms: Room[] = []
  const addRooms = (branchId: string, floor: number, from: number, count: number, type: 'VIP' | 'Deluxe' | 'Standard') => {
    for (let i = 0; i < count; i++) rooms.push({ id: `${branchId}-r${floor}${String(from + i).padStart(2, '0')}`, branchId, typeId: `${branchId}-${type.toLowerCase()}`, number: `${floor}${String(from + i).padStart(2, '0')}`, floor, status: 'kosong' })
  }
  addRooms('b1', 1, 1, 14, 'Standard'); addRooms('b1', 2, 1, 14, 'Deluxe'); addRooms('b1', 3, 1, 10, 'VIP'); addRooms('b1', 3, 11, 2, 'Deluxe')
  addRooms('b2', 1, 1, 8, 'Standard'); addRooms('b2', 1, 9, 4, 'Deluxe'); addRooms('b2', 2, 1, 6, 'Deluxe'); addRooms('b2', 2, 7, 6, 'VIP')
  addRooms('b3', 1, 1, 8, 'Standard'); addRooms('b3', 1, 9, 2, 'Deluxe'); addRooms('b3', 2, 1, 6, 'Deluxe'); addRooms('b3', 2, 7, 4, 'VIP')

  const staff: Staff[] = [
    { id: 's1', branchId: 'b1', name: 'Bpk. Slamet Riyadi', phone: '0812-3456-7801', shift: 'Pagi', hours: '06.00–14.00', active: true },
    { id: 's2', branchId: 'b1', name: 'Ibu Dewi Lestari', phone: '0813-2468-1035', shift: 'Siang', hours: '14.00–22.00', active: true },
    { id: 's3', branchId: 'b1', name: 'Bpk. Agus Prasetyo', phone: '0857-1357-9024', shift: 'Malam', hours: '22.00–06.00', active: true },
    { id: 's4', branchId: 'b2', name: 'Bpk. Joko Susanto', phone: '0812-7788-1200', shift: 'Pagi', hours: '06.00–14.00', active: true },
    { id: 's5', branchId: 'b2', name: 'Ibu Ratna Sari', phone: '0821-5566-7781', shift: 'Siang', hours: '14.00–22.00', active: true },
    { id: 's6', branchId: 'b2', name: 'Bpk. Dodi Firmansyah', phone: '0838-9001-2234', shift: 'Malam', hours: '22.00–06.00', active: true },
    { id: 's7', branchId: 'b3', name: 'Bpk. Asep Sunandar', phone: '0812-2200-4411', shift: 'Pagi', hours: '06.00–14.00', active: true },
    { id: 's8', branchId: 'b3', name: 'Ibu Euis Komalasari', phone: '0815-6633-2290', shift: 'Siang', hours: '14.00–22.00', active: true },
    { id: 's9', branchId: 'b3', name: 'Bpk. Ujang Rohman', phone: '0857-2211-8800', shift: 'Malam', hours: '22.00–06.00', active: true },
  ]
  const taxes: Tax[] = [
    { id: 'tx1', code: 'PPH4-2', name: 'PPh Final Sewa Bangunan', rate: 10, kind: 'ditanggung', appliesTo: ['sewa'], account: ACC.utangPph, expenseAccount: ACC.bebanPph, effectiveFrom: '2024-01-01', active: true },
    { id: 'tx2', code: 'PJK', name: 'Pajak', rate: 11, kind: 'ditambahkan', appliesTo: ['sewa', 'layanan'], account: ACC.utangPpn, effectiveFrom: period(now) + '-01', active: true },
  ]

  const seq = { journal: 0, invoice: 0, ticket: 0, booking: 0, contract: 0 }
  const journals: Journal[] = []
  const post = (j: (no: number) => Journal) => { const x = j(++seq.journal); journals.push(x); return x }
  const tenants: Tenant[] = [], contracts: Contract[] = [], invoices: Invoice[] = [], bookings: Booking[] = [], tickets: Ticket[] = []

  const periods = Array.from({ length: 6 }, (_, i) => period(addMonths(new Date(now.getFullYear(), now.getMonth(), 1), i - 5)))
  const windowStart = periods[0] + '-01'
  const curPeriod = periods[5]
  const rt = (id: string) => roomTypes.find(t => t.id === id)!

  // Status kamar akhir
  const specialStatus: Record<string, Room['status']> = { 'b1-r205': 'perbaikan', 'b1-r312': 'perbaikan', 'b1-r113': 'dipesan', 'b2-r107': 'dipesan', 'b3-r104': 'hold' }
  const occupancy: Record<string, number> = { b1: 34, b2: 20, b3: 17 }
  const usedNames = new Set<string>()
  const mkName = () => { let n = ''; do { n = `${r.pick(FIRST)} ${r.pick(LAST)}` } while (usedNames.has(n)); usedNames.add(n); return n }
  const phone = () => `08${r.pick(['12', '13', '21', '57', '78', '95'])}-${r.int(1000, 9999)}-${r.int(1000, 9999)}`

  let demoTenantId = ''
  const depositOpening: Record<string, number> = { b1: 0, b2: 0, b3: 0 }

  for (const b of branches) {
    const free = rooms.filter(x => x.branchId === b.id && !specialStatus[x.id])
    // pilih kamar terisi: acak tapi deterministik
    const shuffled = [...free].sort(() => r.next() - 0.5)
    const occ = shuffled.slice(0, occupancy[b.id])
    if (b.id === 'b1' && !occ.find(x => x.id === 'b1-r201')) { occ.pop(); occ.unshift(free.find(x => x.id === 'b1-r201')!) }
    for (const room of occ) {
      room.status = 'terisi'
      const isDemo = room.id === 'b1-r201'
      const inWindow = isDemo ? false : r.chance(0.3)
      const start = inWindow
        ? iso(addDays(addMonths(new Date(now.getFullYear(), now.getMonth(), 1), -r.int(1, 5)), r.int(0, 20)))
        : iso(addDays(addMonths(new Date(now.getFullYear(), now.getMonth(), 1), -r.int(6, 16)), r.int(0, 25)))
      const name = isDemo ? 'Nadia Putri Rahmawati' : mkName()
      usedNames.add(name)
      const t: Tenant = {
        id: uid(), branchId: b.id, roomId: room.id, name, phone: isDemo ? '0812-9087-6543' : phone(),
        email: name.toLowerCase().split(' ').slice(0, 2).join('.') + '@mail.com', nik: `3174${r.int(10, 99)}${r.int(100000, 999999)}${r.int(1000, 9999)}`,
        job: isDemo ? 'Desainer UI/UX' : r.pick(JOBS), emergencyName: `${r.pick(FIRST)} ${name.split(' ').slice(-1)[0]}`, emergencyPhone: phone(),
        status: 'aktif', joinedAt: start,
      }
      if (isDemo) demoTenantId = t.id
      tenants.push(t)
      const type = rt(room.typeId)
      const c: Contract = {
        id: uid(), number: `KTR/${start.slice(2, 4)}${start.slice(5, 7)}/${String(++seq.contract).padStart(4, '0')}`, tenantId: t.id, roomId: room.id, branchId: b.id,
        start, monthlyRent: type.price, serviceFee: SERVICE_FEE, deposit: type.deposit, status: 'aktif',
        consent: { at: start + 'T09:12:00', phone: t.phone, device: 'Chrome · Android', ip: `114.124.${r.int(1, 254)}.${r.int(1, 254)}`, docHash: uid() + uid() },
        depositStatus: 'ditahan',
      }
      contracts.push(c)
      if (!inWindow) { depositOpening[b.id] += c.deposit; continue }
      // Booking + DP + pelunasan di dalam jendela data
      const dp = Math.round(type.price * type.dpPercent / 100)
      const bookDate = iso(addDays(start, -10))
      const bk: Booking = {
        id: uid(), code: `BK-${String(++seq.booking).padStart(4, '0')}`, branchId: b.id, typeId: type.id, roomId: room.id, name: t.name, phone: t.phone, email: t.email,
        moveIn: start, dpAmount: dp, status: 'disetujui', payMethod: r.pick(METHODS), paidAt: bookDate + 'T10:20:00', createdAt: bookDate + 'T10:05:00', holdUntil: bookDate + 'T23:59:00', tenantId: t.id,
        registration: { name: t.name, phone: t.phone, email: t.email, nik: t.nik, job: t.job, emergencyName: t.emergencyName, emergencyPhone: t.emergencyPhone, ktpFileName: 'ktp.jpg', submittedAt: bookDate + 'T11:00:00' },
      }
      bookings.push(bk)
      if (bookDate >= windowStart) post(no => jDpPaid(no, bk, bk.payMethod!, bookDate))
      const issue = iso(addDays(start, -3))
      const inv: Invoice = {
        id: uid(), number: `INV/${start.slice(2, 4)}${start.slice(5, 7)}/${String(++seq.invoice).padStart(4, '0')}`, tenantId: t.id, contractId: c.id, branchId: b.id,
        kind: 'pelunasan', period: period(start), issueDate: issue, dueDate: start, lines: buildInvoiceLines('pelunasan', c, type, taxes, issue, dp, 'bulan pertama'), total: 0, status: 'lunas',
        paidAt: iso(addDays(start, -1)) + 'T19:30:00', method: r.pick(METHODS),
      }
      inv.total = inv.lines.reduce((s, l) => s + l.amount, 0)
      invoices.push(inv)
      if (issue >= windowStart) {
        // DP yang dibayar sebelum jendela data sudah ada di saldo awal (Uang Muka Sewa)
        post(no => jInvoiceIssued(no, inv, c, type, taxes, dp))
        post(no => jInvoicePaid(no, inv, inv.method!, inv.paidAt!.slice(0, 10)))
      } else {
        depositOpening[b.id] += c.deposit
      }
    }
    for (const room of rooms.filter(x => x.branchId === b.id && specialStatus[x.id])) room.status = specialStatus[room.id]
  }

  // Saldo awal per cabang (di awal jendela data)
  const ASSETS: Record<string, [number, number, number, number, number]> = {
    b1: [2_400_000_000, 1_850_000_000, 320_000_000, 210_000_000, 185_000_000],
    b2: [1_100_000_000, 980_000_000, 160_000_000, 110_000_000, 95_000_000],
    b3: [950_000_000, 860_000_000, 130_000_000, 90_000_000, 80_000_000],
  }
  const openingJournals: Journal[] = []
  for (const b of branches) {
    const [tanah, bangunan, peralatan, furnitur, kas] = ASSETS[b.id]
    const akumB = Math.round(bangunan * 0.12), akumP = Math.round((peralatan + furnitur) * 0.35)
    const dpOutstanding = bookings.filter(x => x.branchId === b.id && x.createdAt.slice(0, 10) < windowStart && iso(addDays(x.moveIn, -3)) >= windowStart).reduce((s, x) => s + x.dpAmount, 0)
    const assets = tanah + bangunan + peralatan + furnitur + kas + dpOutstanding - akumB - akumP
    const modal = Math.round((tanah + bangunan) * 0.9)
    const laba = assets - modal - depositOpening[b.id] - dpOutstanding
    openingJournals.push(makeJournal(0, windowStart, b.id, `Saldo awal ${b.name}`, { kind: 'saldo_awal' }, [
      Dr(ACC.tanah, tanah), Dr(ACC.bangunan, bangunan), Dr(ACC.peralatan, peralatan), Dr('1-2104', furnitur), Dr(ACC.kasBank, kas + dpOutstanding),
      Kr(ACC.akumBangunan, akumB), Kr(ACC.akumPeralatan, akumP), Kr(ACC.modal, modal), Kr(ACC.utangDeposit, depositOpening[b.id]), Kr(ACC.uangMuka, dpOutstanding), Kr(ACC.labaDitahan, laba),
    ]))
  }

  // Tagihan bulanan per periode
  for (const c of contracts) {
    const type = rt(rooms.find(x => x.id === c.roomId)!.typeId)
    const tenant = tenants.find(t => t.id === c.tenantId)!
    for (const p of periods) {
      if (p <= period(c.start)) continue
      const issue = p + '-01'
      const inv: Invoice = {
        id: uid(), number: `INV/${p.slice(2, 4)}${p.slice(5, 7)}/${String(++seq.invoice).padStart(4, '0')}`, tenantId: c.tenantId, contractId: c.id, branchId: c.branchId,
        kind: 'bulanan', period: p, issueDate: issue, dueDate: p + '-10', lines: buildInvoiceLines('bulanan', c, type, taxes, issue, 0, ''), total: 0, status: 'belum_bayar',
      }
      inv.lines[0].desc = `Sewa kamar ${type.name} · ${['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][Number(p.slice(5, 7)) - 1]} ${p.slice(0, 4)}`
      inv.total = inv.lines.reduce((s, l) => s + l.amount, 0)
      post(no => jInvoiceIssued(no, inv, c, type, taxes, 0))
      const isCur = p === curPeriod, isPrev = p === periods[4]
      let pay = true
      if (isCur) pay = tenant.id === demoTenantId ? false : r.chance(0.72)
      else if (isPrev) pay = !r.chance(0.05)
      if (pay) {
        const day = r.int(1, isCur ? Math.min(now.getDate(), 12) : 12)
        const paidAt = `${p}-${String(day).padStart(2, '0')}`
        if (paidAt <= today) {
          inv.status = 'lunas'; inv.method = r.pick(METHODS); inv.paidAt = paidAt + `T${String(r.int(7, 22)).padStart(2, '0')}:${String(r.int(0, 59)).padStart(2, '0')}:00`
          inv.fee = undefined
          post(no => jInvoicePaid(no, inv, inv.method!, paidAt))
        }
      }
      invoices.push(inv)
    }
  }

  // Tiket maintenance
  const pickCat = () => { let x = r.next() * 100; for (const [c, w] of CAT_WEIGHTS) { if ((x -= w) < 0) return c } return 'Lainnya' as TicketCategory }
  const perMonth: Record<string, [number, number]> = { b1: [13, 19], b2: [5, 9], b3: [4, 8] }
  for (const p of periods) {
    const isCur = p === curPeriod
    for (const b of branches) {
      const n = isCur ? Math.round(r.int(...perMonth[b.id]) * Math.min(1, now.getDate() / 28) + (b.id === 'b1' ? 3 : 1)) : r.int(...perMonth[b.id])
      for (let i = 0; i < n; i++) {
        const cat = pickCat(), [title, desc, lo, hi] = r.pick(TICKET_TEMPLATES[cat])
        const room = r.pick(rooms.filter(x => x.branchId === b.id))
        const tenant = tenants.find(t => t.roomId === room.id)
        const maxDay = isCur ? Math.max(1, now.getDate()) : 28
        const created = `${p}-${String(r.int(1, maxDay)).padStart(2, '0')}T${String(r.int(7, 21)).padStart(2, '0')}:${String(r.int(0, 59)).padStart(2, '0')}:00`
        if (created.slice(0, 10) > today) continue
        const guards = staff.filter(s => s.branchId === b.id)
        const guard = r.pick(guards)
        const cost = Math.round(r.int(lo, hi) / 5000) * 5000
        let status: TicketStatus = 'selesai'
        if (isCur) {
          const ageDays = (now.getTime() - new Date(created).getTime()) / 864e5
          status = ageDays < 1 ? r.pick(['menunggu', 'diterima'] as TicketStatus[]) : ageDays < 3 ? r.pick(['dikerjakan', 'selesai', 'diterima'] as TicketStatus[]) : r.chance(0.85) ? 'selesai' : 'terkendala'
        }
        const respH = r.int(1, 8)
        const t0 = new Date(created)
        const at = (h: number) => new Date(t0.getTime() + h * 3600e3).toISOString()
        const updates: Ticket['updates'] = [{ at: created, status: 'menunggu', note: 'Laporan dibuat', by: tenant?.name ?? guard.name }]
        if (status !== 'menunggu') updates.push({ at: at(respH), status: 'diterima', note: 'Laporan diterima, dijadwalkan pengecekan', by: guard.name })
        if (['dikerjakan', 'terkendala', 'selesai'].includes(status)) updates.push({ at: at(respH + r.int(1, 6)), status: 'dikerjakan', note: 'Sedang dicek di kamar', by: guard.name })
        if (status === 'terkendala') updates.push({ at: at(respH + r.int(8, 20)), status: 'terkendala', note: 'Menunggu sparepart dari toko', by: guard.name })
        const doneAt = status === 'selesai' ? at(respH + r.int(6, 48)) : undefined
        if (doneAt && doneAt.slice(0, 10) > today) { status = 'dikerjakan' }
        if (status === 'selesai') updates.push({ at: doneAt!, status: 'selesai', note: cost ? `Selesai diperbaiki, biaya ${cost.toLocaleString('id-ID')}` : 'Selesai, tanpa biaya', by: guard.name })
        const tk: Ticket = {
          id: uid(), number: `TK-${p.slice(2, 4)}${p.slice(5, 7)}-${String(++seq.ticket).padStart(3, '0')}`, branchId: b.id, roomId: room.id, tenantId: tenant?.id,
          category: cat, title, desc, priority: cat === 'AC' || cat === 'Air/Pipa' ? r.pick(['Sedang', 'Tinggi'] as const) : r.pick(['Rendah', 'Sedang'] as const),
          status, cost: status === 'selesai' ? cost : 0, createdAt: created, doneAt: status === 'selesai' ? doneAt : undefined, handledBy: status === 'menunggu' ? undefined : guard.name, updates, hasPhoto: r.chance(0.7),
        }
        tickets.push(tk)
        if (tk.status === 'selesai' && tk.cost > 0) post(no => jTicketCost(no, tk, room.number, tk.doneAt!.slice(0, 10)))
      }
    }
  }
  // Tiket penting yang selalu ada untuk demo
  const pinned = (roomId: string, cat: TicketCategory, title: string, desc: string, status: TicketStatus, hoursAgo: number, note: string) => {
    const room = rooms.find(x => x.id === roomId)!, tenant = tenants.find(t => t.roomId === roomId)
    const created = new Date(now.getTime() - hoursAgo * 3600e3).toISOString()
    const guard = staff.find(s => s.branchId === room.branchId)!
    tickets.push({
      id: uid(), number: `TK-${curPeriod.slice(2, 4)}${curPeriod.slice(5, 7)}-${String(++seq.ticket).padStart(3, '0')}`, branchId: room.branchId, roomId, tenantId: tenant?.id, category: cat, title, desc,
      priority: 'Tinggi', status, cost: 0, createdAt: created, handledBy: guard.name, hasPhoto: true,
      updates: [{ at: created, status: 'menunggu', note: 'Laporan dibuat', by: tenant?.name ?? guard.name }, { at: new Date(now.getTime() - (hoursAgo - 2) * 3600e3).toISOString(), status: 'diterima', note: 'Laporan diterima', by: guard.name }, ...(status === 'terkendala' || status === 'dikerjakan' ? [{ at: new Date(now.getTime() - (hoursAgo - 5) * 3600e3).toISOString(), status, note, by: guard.name }] : [])],
    })
  }
  pinned('b1-r205', 'Air/Pipa', 'Pipa kamar mandi bocor', 'Pipa di bawah wastafel pecah, air menggenang. Kamar dikosongkan sementara.', 'dikerjakan', 30, 'Tukang sedang mengganti pipa')
  pinned('b1-r312', 'AC', 'AC bocor parah', 'Unit AC bocor dan merusak plafon.', 'terkendala', 52, 'Menunggu sparepart kompresor')
  pinned('b1-r201', 'Internet', 'WiFi putus-putus', 'Sinyal WiFi di kamar sering hilang di malam hari.', 'diterima', 5, '')

  // Biaya operasional, penyusutan, penarikan saldo Paper.id, setor PPh
  const OPEX: Record<string, { gaji: number; internet: number; kebersihan: number; utilRate: number; susutB: number; susutP: number }> = {
    b1: { gaji: 3 * 3_400_000, internet: 1_650_000, kebersihan: 1_200_000, utilRate: 0.11, susutB: 3_850_000, susutP: 4_400_000 },
    b2: { gaji: 3 * 2_900_000, internet: 1_100_000, kebersihan: 800_000, utilRate: 0.11, susutB: 2_040_000, susutP: 2_250_000 },
    b3: { gaji: 3 * 2_700_000, internet: 990_000, kebersihan: 700_000, utilRate: 0.1, susutB: 1_790_000, susutP: 1_830_000 },
  }
  for (const p of periods) {
    const isCur = p === curPeriod
    for (const b of branches) {
      const o = OPEX[b.id]
      const rev = invoices.filter(i => i.branchId === b.id && i.period === p).reduce((s, i) => s + i.lines[0].amount, 0)
      const d25 = `${p}-25`, d20 = `${p}-20`, d05 = `${p}-05`
      const petty = b.id === 'b1' ? 6_000_000 : 3_000_000
      post(no => makeJournal(no, `${p}-01`, b.id, `Pengisian kas kecil ${b.name}`, { kind: 'operasional' }, [Dr(ACC.kasTunai, petty), Kr(ACC.kasBank, petty)]))
      if (!isCur || d05 <= today) post(no => makeJournal(no, d05, b.id, `Tagihan PLN & PDAM ${b.name}`, { kind: 'operasional' }, [Dr(ACC.listrikAir, Math.round(rev * o.utilRate / 1000) * 1000), Kr(ACC.kasBank, Math.round(rev * o.utilRate / 1000) * 1000)]))
      if (!isCur || d05 <= today) post(no => makeJournal(no, d05, b.id, `Langganan internet ${b.name}`, { kind: 'operasional' }, [Dr(ACC.internet, o.internet), Kr(ACC.kasBank, o.internet)]))
      if (!isCur || d20 <= today) post(no => makeJournal(no, d20, b.id, `Jasa kebersihan ${b.name}`, { kind: 'operasional' }, [Dr(ACC.kebersihan, o.kebersihan), Kr(ACC.kasBank, o.kebersihan)]))
      if (!isCur) {
        post(no => makeJournal(no, d25, b.id, `Gaji Penjaga Kost ${b.name}`, { kind: 'operasional' }, [Dr(ACC.gaji, o.gaji), Kr(ACC.kasBank, o.gaji)]))
        const last = iso(new Date(Number(p.slice(0, 4)), Number(p.slice(5, 7)), 0))
        post(no => makeJournal(no, last, b.id, `Penyusutan aset ${b.name}`, { kind: 'penyusutan' }, [Dr(ACC.penyusutan, o.susutB + o.susutP), Kr(ACC.akumBangunan, o.susutB), Kr(ACC.akumPeralatan, o.susutP)]))
        // setor PPh final bulan sebelumnya & tarik saldo Paper.id ke bank
        const pph = journals.filter(j => j.branchId === b.id && j.date.slice(0, 7) === p).flatMap(j => j.lines).filter(l => l.account === ACC.utangPph).reduce((s, l) => s + l.credit - l.debit, 0)
        if (pph > 0) post(no => makeJournal(no, iso(addDays(last, 15)) <= today ? iso(addDays(last, 15)) : today, b.id, `Setor PPh Final sewa masa ${p}`, { kind: 'operasional' }, [Dr(ACC.utangPph, pph), Kr(ACC.kasBank, pph)]))
        const bal = journals.filter(j => j.branchId === b.id && j.date <= last).flatMap(j => j.lines).filter(l => l.account === ACC.kasPaperId).reduce((s, l) => s + l.debit - l.credit, 0)
        if (bal > 0) post(no => makeJournal(no, last, b.id, `Penarikan saldo Paper.id ke BCA`, { kind: 'penarikan' }, [Dr(ACC.kasBank, bal), Kr(ACC.kasPaperId, bal)]))
      }
    }
  }

  // Booking menunggu verifikasi & hold, untuk alur demo
  const pending = (roomId: string, name: string, job: string, daysAgo: number, method: PayMethod) => {
    const room = rooms.find(x => x.id === roomId)!, type = rt(room.typeId)
    const created = new Date(now.getTime() - daysAgo * 864e5)
    const bk: Booking = {
      id: uid(), code: `BK-${String(++seq.booking).padStart(4, '0')}`, branchId: room.branchId, typeId: type.id, roomId, name, phone: phone(), email: name.toLowerCase().split(' ').slice(0, 2).join('.') + '@mail.com',
      moveIn: iso(addDays(now, 10 + daysAgo)), dpAmount: Math.round(type.price * type.dpPercent / 100), status: 'dp_lunas', payMethod: method,
      paidAt: new Date(created.getTime() + 600e3).toISOString(), createdAt: created.toISOString(), holdUntil: new Date(created.getTime() + 864e5).toISOString(),
    }
    bk.registration = { name, phone: bk.phone, email: bk.email, nik: `3275${r.int(100000000000, 999999999999)}`.slice(0, 16), job, emergencyName: `${r.pick(FIRST)} ${name.split(' ').slice(-1)[0]}`, emergencyPhone: phone(), ktpFileName: 'ktp-' + name.split(' ')[0].toLowerCase() + '.jpg', submittedAt: new Date(created.getTime() + 1800e3).toISOString() }
    bookings.push(bk)
    post(no => jDpPaid(no, bk, method, iso(created)))
  }
  pending('b1-r113', 'Dimas Aryo Pratama', 'Software engineer', 1, 'QRIS')
  pending('b2-r107', 'Salsabila Nur Aini', 'Mahasiswa', 2, 'Virtual Account BCA')
  {
    const room = rooms.find(x => x.id === 'b3-r104')!, type = rt(room.typeId)
    bookings.push({ id: uid(), code: `BK-${String(++seq.booking).padStart(4, '0')}`, branchId: 'b3', typeId: type.id, roomId: room.id, name: 'Rangga Mahendra', phone: phone(), email: 'rangga.m@mail.com', moveIn: iso(addDays(now, 14)), dpAmount: Math.round(type.price * 0.3), status: 'menunggu_bayar', createdAt: new Date(now.getTime() - 3 * 3600e3).toISOString(), holdUntil: new Date(now.getTime() + 21 * 3600e3).toISOString() })
  }

  // urutkan & beri nomor ulang jurnal berdasarkan tanggal
  const all = [...openingJournals, ...journals].sort((a, b) => a.date.localeCompare(b.date))
  all.forEach((j, i) => { j.number = `JU/${j.date.slice(2, 4)}${j.date.slice(5, 7)}/${String(i + 1).padStart(5, '0')}` })
  seq.journal = all.length

  return { branches, roomTypes, rooms, staff, tenants, bookings, contracts, invoices, tickets, accounts: COA, journals: all, taxes, seq, demoTenantId }
}
