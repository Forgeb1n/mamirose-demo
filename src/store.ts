import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { buildSeed, type DemoData } from './data/seed'
import type { Account, Announcement, AnnouncementKind, Booking, CheckoutRequest, Contract, Invoice, Journal, Outbox, PayMethod, QueueEntry, Registration, User, RoomStatus, RoomType, Tax, Ticket, TicketCategory, TicketStatus, Tenant, TxType } from './data/types'
import { seedTxTypes } from './data/txTypes'
import { addDays, bulanTahun, iso, period, uid } from './lib/format'
import { SERVICE_FEE, buildInvoiceLines, jDepositReturn, jDpPaid, jDpRefund, jInvoiceIssued, jInvoicePaid, jTicketCost, makeJournal } from './lib/ledger'

export type Role = 'tamu' | 'penghuni' | 'penjaga' | 'owner'

export interface Toast { id: string; title: string; body?: string; tone?: 'ok' | 'info' | 'warn' }

interface Session { role: Role | null; userId: string | null; guardBranchId: string; ownerBranch: string }

interface Actions {
  setRole: (r: Role | null) => void
  setGuardBranch: (id: string) => void
  setOwnerBranch: (id: string) => void
  setUser: (id: string | null) => void
  register: (x: { name: string; phone: string; email: string }) => string
  checkIn: (contractId: string, date?: string) => void
  toast: (t: Omit<Toast, 'id'>) => void
  dismiss: (id: string) => void
  resetDemo: () => void

  createBooking: (x: { typeId: string; name: string; phone: string; email: string; moveIn: string }) => string | null
  payBooking: (id: string, method: PayMethod) => void
  submitRegistration: (id: string, reg: Omit<Registration, 'submittedAt'>) => void
  approveBooking: (id: string) => void
  rejectBooking: (id: string, reason: string) => void

  signContract: (contractId: string) => void
  payInvoice: (id: string, method: PayMethod) => void
  issueMonthlyInvoices: () => number

  createTicket: (x: { roomId: string; tenantId?: string; category: TicketCategory; title: string; desc: string; priority: Ticket['priority']; hasPhoto: boolean; by: string }) => string
  updateTicket: (id: string, status: TicketStatus, note: string, by: string, cost?: number) => void

  checkout: (contractId: string, deduction: number, note: string, toRepair: boolean) => void
  requestCheckout: (tenantId: string, plannedDate: string, reason: string) => void
  cancelCheckoutRequest: (id: string) => void
  toggleOnboarding: (contractId: string, key: string) => void

  joinQueue: (x: { typeId: string; name: string; phone: string; email: string }) => string
  cancelQueue: (id: string) => void
  setRoomStatus: (roomId: string, status: RoomStatus) => void

  updateRoomType: (id: string, patch: Partial<RoomType>) => void
  upsertTax: (t: Tax) => void
  toggleAccount: (code: string) => void
  addAccount: (a: Account) => void
  addManualJournal: (j: Omit<Journal, 'id' | 'number'>) => void
  upsertTxType: (x: TxType) => void
  addTransaction: (x: { typeId: string; date: string; branchId: string; amount: number; cashAccount: string; note: string }) => boolean

  addAnnouncement: (x: { branchId: string; title: string; body: string; kind: AnnouncementKind; by: string }) => void
  deleteAnnouncement: (id: string) => void
  markAnnouncementsRead: (tenantId: string, ids: string[]) => void
  markNotificationsRead: (userId: string) => void
}

type Extra = { users: User[]; announcements: Announcement[]; announcementRead: Record<string, string[]>; queue: QueueEntry[]; checkoutRequests: CheckoutRequest[]; outbox: Outbox[]; txTypes: TxType[] }
export type State = DemoData & Extra & { session: Session; toasts: Toast[] } & Actions

const nowIso = () => new Date().toISOString()
const today = () => iso(new Date())

const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString()
const seedAnnouncements = (): Announcement[] => [
  { id: 'an1', branchId: 'all', kind: 'Info', title: 'Selamat datang di aplikasi Mami Rose', body: 'Mulai sekarang tagihan, laporan kerusakan, dan pengumuman kost bisa dilihat langsung dari aplikasi ini.', createdAt: ago(96), by: 'Hendra Wijaya (Owner)' },
  { id: 'an2', branchId: 'b1', kind: 'Pemeliharaan', title: 'Air mati sementara Kamis pagi', body: 'Ada pembersihan tandon air pada Kamis pukul 09.00 sampai 11.00. Mohon tampung air secukupnya sebelum jam tersebut.', createdAt: ago(20), by: 'Penjaga Kost Melati' },
  { id: 'an3', branchId: 'b1', kind: 'Acara', title: 'Kumpul penghuni Sabtu malam', body: 'Santai bareng di dapur bersama, Sabtu pukul 19.30. Snack dan minuman disediakan pengelola.', createdAt: ago(6), by: 'Penjaga Kost Melati' },
  { id: 'an4', branchId: 'all', kind: 'Penting', title: 'Jatuh tempo pembayaran setiap tanggal 10', body: 'Mohon bayar sebelum tanggal 10 setiap bulan lewat menu Tagihan. Pembayaran bisa dengan QRIS, Virtual Account, atau e-wallet.', createdAt: ago(48), by: 'Hendra Wijaya (Owner)' },
]

/** Data awal peminat & pengajuan checkout supaya alurnya bisa langsung didemokan. */
const seedFlow = (d: DemoData, users: User[]): Pick<Extra, 'queue' | 'checkoutRequests' | 'outbox'> => {
  // Agar daftar peminat bisa didemokan: tipe pertama di cabang b1 dibuat penuh (kamar kosongnya masuk perbaikan).
  const demoType = d.roomTypes.find(x => x.branchId === 'b1')
  if (demoType) d.rooms.filter(r => r.typeId === demoType.id && r.status === 'kosong').forEach(r => { r.status = 'perbaikan' })
  const kosong = (typeId: string) => d.rooms.filter(r => r.typeId === typeId && r.status === 'kosong').length
  const full = d.roomTypes.filter(t => kosong(t.id) === 0)
  const t = full.find(x => x.branchId === 'b1') ?? full[0]
  const mk = (name: string, phone: string, email: string) => { const u: User = { id: uid(), name, phone, email, createdAt: ago(100) }; users.push(u); return u }
  const u1 = mk('Nabila Zahra', '0813-2211-4455', 'nabila.zahra@mail.com'), u2 = mk('Farel Ananda', '0857-9090-1212', 'farel.a@mail.com')
  const queue: QueueEntry[] = t ? [
    { id: uid(), branchId: t.branchId, typeId: t.id, userId: u1.id, name: u1.name, phone: u1.phone, email: u1.email, createdAt: ago(70), status: 'menunggu' },
    { id: uid(), branchId: t.branchId, typeId: t.id, userId: u2.id, name: u2.name, phone: u2.phone, email: u2.email, createdAt: ago(30), status: 'menunggu' },
  ] : []
  const demoContractId = d.contracts.find(x => x.tenantId === d.demoTenantId)?.id
  const active = d.contracts.find(c => c.status === 'aktif' && c.id !== demoContractId && d.rooms.find(r => r.id === c.roomId)?.typeId === t?.id && d.tenants.find(x => x.id === c.tenantId)?.status === 'aktif')
    ?? d.contracts.find(c => c.status === 'aktif' && c.id !== demoContractId && d.tenants.find(x => x.id === c.tenantId)?.status === 'aktif')
  const checkoutRequests: CheckoutRequest[] = active ? [{ id: uid(), tenantId: active.tenantId, contractId: active.id, branchId: active.branchId, plannedDate: iso(new Date(Date.now() + 12 * 864e5)), reason: 'Pindah kerja ke luar kota', status: 'diajukan', createdAt: ago(5) }] : []
  return { queue, checkoutRequests, outbox: [] }
}

/** Akun untuk setiap penghuni awal, dan untuk calon penghuni dari booking & peminat contoh. */
const seedUsers = (d: DemoData): User[] => {
  const users: User[] = d.tenants.map(t => ({ id: t.id, name: t.name, phone: t.phone, email: t.email, createdAt: t.joinedAt + 'T08:00:00' }))
  for (const b of d.bookings) {
    if (b.tenantId) { b.userId = b.tenantId; continue }
    const u: User = { id: uid(), name: b.name, phone: b.phone, email: b.email, createdAt: b.createdAt }
    users.push(u); b.userId = u.id
  }
  return users
}

const fresh = (): DemoData & Extra & { session: Session; toasts: Toast[] } => {
  const d = buildSeed(new Date())
  const users = seedUsers(d)
  return { ...d, users, announcements: seedAnnouncements(), announcementRead: {}, ...seedFlow(d, users), txTypes: seedTxTypes(), session: { role: null, userId: null, guardBranchId: 'b1', ownerBranch: 'all' }, toasts: [] }
}

export const useStore = create<State>()(persist((set, get) => {
  const nextJournal = (): number => { const n = get().seq.journal + 1; set(s => ({ seq: { ...s.seq, journal: n } })); return n }
  const post = (fn: (no: number) => Journal) => { const j = fn(nextJournal()); set(s => ({ journals: [...s.journals, j] })); return j }
  const nextNo = (k: 'invoice' | 'ticket' | 'booking' | 'contract') => { const n = get().seq[k] + 1; set(s => ({ seq: { ...s.seq, [k]: n } })); return n }
  const roomType = (roomId: string) => { const s = get(); const room = s.rooms.find(r => r.id === roomId)!; return s.roomTypes.find(t => t.id === room.typeId)! }
  const notify = (channel: Outbox['channel'], to: string, title: string, body: string, userId?: string, href?: string) => {
    set(s => ({ outbox: [{ id: uid(), userId, channel, to, title, body, createdAt: nowIso(), href }, ...s.outbox].slice(0, 80) }))
  }
  /** Kirim ke akun pengguna lewat WhatsApp dan push PWA; muncul juga di halaman Status akunnya. */
  const notifyUser = (userId: string | undefined, phone: string, title: string, body: string, href?: string) => {
    notify('whatsapp', phone, title, body, userId)
    notify('push', phone, title, body, userId, href)
  }
  /** Kamar kosong: beri tahu SEMUA peminat tipe kamar itu (aplikasi + email). Tidak ada urutan dan kamar tidak ditahan; siapa yang booking lebih dulu mendapat kamar. */
  const notifyInterested = (roomId: string) => {
    const s = get(), room = s.rooms.find(r => r.id === roomId)
    if (!room || room.status !== 'kosong') return
    const watchers = s.queue.filter(x => x.typeId === room.typeId && x.status === 'menunggu')
    if (!watchers.length) return
    const type = s.roomTypes.find(t => t.id === room.typeId)!, br = s.branches.find(b => b.id === room.branchId)!
    const at = nowIso()
    for (const q of watchers) {
      const body = `Halo ${q.name.split(' ')[0]}, kamar ${type.name} di ${br.name} sekarang tersedia. Kamar tidak ditahan: siapa yang booking dan bayar DP lebih dulu yang mendapatkannya.`
      notify('push', q.phone, 'Kamar yang Anda minati sudah tersedia', body, q.userId, `/cari/booking/${type.id}`)
      notify('email', q.email, 'Kamar yang Anda minati sudah tersedia', body, q.userId)
    }
    set(st => ({ queue: st.queue.map(x => watchers.some(w => w.id === x.id) ? { ...x, notifiedAt: at } : x) }))
    get().toast({ title: `${watchers.length} peminat diberi tahu`, body: `Notifikasi aplikasi & email terkirim (simulasi) untuk kamar ${type.name} di ${br.name}.`, tone: 'info' })
  }
  const patchRoom = (roomId: string, status: RoomStatus) => { set(s => ({ rooms: s.rooms.map(r => r.id === roomId ? { ...r, status } : r) })); if (status === 'kosong') notifyInterested(roomId) }

  return {
    ...fresh(),

    setRole: role => set(s => ({ session: { ...s.session, role } })),
    setGuardBranch: guardBranchId => set(s => ({ session: { ...s.session, guardBranchId } })),
    setOwnerBranch: ownerBranch => set(s => ({ session: { ...s.session, ownerBranch } })),
    setUser: userId => set(s => ({ session: { ...s.session, userId } })),
    register: ({ name, phone, email }) => {
      const u: User = { id: uid(), name, phone, email, createdAt: nowIso() }
      set(s => ({ users: [...s.users, u] }))
      return u.id
    },
    checkIn: (contractId, date) => {
      const s = get(), c = s.contracts.find(x => x.id === contractId)!, t = s.tenants.find(x => x.id === c.tenantId)!, room = s.rooms.find(r => r.id === c.roomId)!
      const day = date || c.start, moved = day !== c.start
      set(st => ({
        tenants: st.tenants.map(x => x.id === t.id ? { ...x, status: 'aktif' as const, checkedInAt: moved ? new Date(day + 'T09:00:00').toISOString() : nowIso() } : x),
        contracts: st.contracts.map(x => x.id === c.id ? { ...x, start: day, plannedStart: moved ? c.start : x.plannedStart } : x),
      }))
      notifyUser(t.userId, t.phone, 'Check-in selesai', `Selamat datang di Mami Rose, kamar ${room.number} sekarang milik Anda. Semua menu penghuni sudah aktif.`, '/penghuni')
    },
    toast: t => { const id = uid(); set(s => ({ toasts: [...s.toasts, { ...t, id }] })); setTimeout(() => get().dismiss(id), 5200) },
    dismiss: id => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
    resetDemo: () => { const role = get().session.role; set({ ...fresh() }); set(s => ({ session: { ...s.session, role, userId: null } })) },

    createBooking: ({ typeId, name, phone, email, moveIn }) => {
      const s = get()
      const type = s.roomTypes.find(t => t.id === typeId)!
      const room = s.rooms.filter(r => r.typeId === typeId && r.status === 'kosong').sort((a, b) => a.number.localeCompare(b.number))[0]
      if (!room) return null
      const now = new Date()
      const b: Booking = {
        id: uid(), code: `BK-${String(nextNo('booking')).padStart(4, '0')}`, branchId: type.branchId, typeId, roomId: room.id, userId: s.session.userId ?? undefined, name, phone, email, moveIn,
        dpAmount: Math.round(type.price * type.dpPercent / 100), status: 'menunggu_bayar', createdAt: now.toISOString(), holdUntil: new Date(now.getTime() + 864e5).toISOString(),
      }
      set(st => ({ bookings: [...st.bookings, b], queue: st.queue.map(q => q.typeId === typeId && q.userId === b.userId && q.status === 'menunggu' ? { ...q, status: 'terpakai' as const } : q) }))
      patchRoom(room.id, 'hold')
      return b.id
    },
    payBooking: (id, method) => {
      const b = get().bookings.find(x => x.id === id)!
      const paid = { ...b, status: 'dp_lunas' as const, payMethod: method, paidAt: nowIso() }
      set(s => ({ bookings: s.bookings.map(x => x.id === id ? paid : x) }))
      patchRoom(b.roomId, 'dipesan')
      post(no => jDpPaid(no, paid, method, today()))
      notifyUser(b.userId, b.phone, 'DP diterima', `DP ${b.dpAmount.toLocaleString('id-ID')} rupiah untuk booking ${b.code} sudah kami terima. Lengkapi data diri agar bisa diverifikasi.`, `/cari/daftar/${b.id}`)
    },
    submitRegistration: (id, reg) => set(s => ({ bookings: s.bookings.map(x => x.id === id ? { ...x, registration: { ...reg, submittedAt: nowIso() } } : x) })),
    approveBooking: id => {
      const s = get()
      const b = s.bookings.find(x => x.id === id)!
      const reg = b.registration!
      const type = s.roomTypes.find(t => t.id === b.typeId)!
      const tenant: Tenant = { id: uid(), branchId: b.branchId, roomId: b.roomId, name: reg.name, phone: reg.phone, email: reg.email, nik: reg.nik, job: reg.job, emergencyName: reg.emergencyName, emergencyPhone: reg.emergencyPhone, status: 'calon', joinedAt: b.moveIn, userId: b.userId }
      const cn = nextNo('contract')
      const c: Contract = {
        id: uid(), number: `KTR/${today().slice(2, 4)}${today().slice(5, 7)}/${String(cn).padStart(4, '0')}`, tenantId: tenant.id, roomId: b.roomId, branchId: b.branchId,
        start: b.moveIn, monthlyRent: type.price, serviceFee: SERVICE_FEE, deposit: type.deposit, status: 'menunggu_persetujuan', depositStatus: 'belum', onboarding: {},
      }
      const issue = today()
      const inv: Invoice = {
        id: uid(), number: `INV/${issue.slice(2, 4)}${issue.slice(5, 7)}/${String(nextNo('invoice')).padStart(4, '0')}`, tenantId: tenant.id, contractId: c.id, branchId: b.branchId,
        kind: 'pelunasan', period: period(b.moveIn), issueDate: issue, dueDate: iso(addDays(b.moveIn, -1)) < issue ? issue : iso(addDays(b.moveIn, -1)),
        lines: buildInvoiceLines('pelunasan', c, type, s.taxes, issue, b.dpAmount, 'bulan pertama'), total: 0, status: 'belum_bayar',
      }
      inv.total = inv.lines.reduce((a, l) => a + l.amount, 0)
      set(st => ({
        tenants: [...st.tenants, tenant], contracts: [...st.contracts, c], invoices: [...st.invoices, inv],
        bookings: st.bookings.map(x => x.id === id ? { ...x, status: 'disetujui', tenantId: tenant.id } : x),
      }))
      post(no => jInvoiceIssued(no, inv, c, type, s.taxes, b.dpAmount))
      notifyUser(b.userId, b.phone, 'Pendaftaran disetujui', 'Pendaftaran Anda disetujui Penjaga. Setujui kontrak dengan OTP, lalu bayar pelunasan dan deposit.', '/penghuni/kontrak')
    },
    rejectBooking: (id, reason) => {
      const b = get().bookings.find(x => x.id === id)!
      set(s => ({ bookings: s.bookings.map(x => x.id === id ? { ...x, status: 'ditolak', rejectReason: reason } : x) }))
      patchRoom(b.roomId, 'kosong')
      if (b.paidAt) post(no => jDpRefund(no, b, today()))
      notifyUser(b.userId, b.phone, 'Pendaftaran ditolak', `${reason}. ${b.paidAt ? 'DP akan dikembalikan.' : ''}`, '/cari')
    },

    signContract: contractId => {
      const s = get(), c = s.contracts.find(x => x.id === contractId)!, t = s.tenants.find(x => x.id === c.tenantId)!
      const consent = { at: nowIso(), phone: t.phone, device: navigator.userAgent.includes('Mobile') ? 'Browser · Mobile' : 'Browser · Desktop', ip: '103.47.' + Math.floor(Math.random() * 200 + 20) + '.' + Math.floor(Math.random() * 200 + 20), docHash: (uid() + uid() + uid()).slice(0, 24) }
      set(st => ({ contracts: st.contracts.map(x => x.id === contractId ? { ...x, status: 'aktif', consent } : x) }))
    },
    payInvoice: (id, method) => {
      const inv = get().invoices.find(x => x.id === id)!
      const paid: Invoice = { ...inv, status: 'lunas', method, paidAt: nowIso() }
      set(s => ({ invoices: s.invoices.map(x => x.id === id ? paid : x) }))
      post(no => jInvoicePaid(no, paid, method, today()))
      if (inv.kind === 'pelunasan') {
        const c = get().contracts.find(x => x.id === inv.contractId)!
        set(s => ({ contracts: s.contracts.map(x => x.id === c.id ? { ...x, depositStatus: 'ditahan' } : x) }))
        patchRoom(c.roomId, 'terisi')
      }
    },
    issueMonthlyInvoices: () => {
      const s = get(), p = period(new Date()), issue = today()
      let count = 0
      for (const c of s.contracts.filter(x => x.status === 'aktif')) {
        if (period(c.start) >= p) continue
        if (get().invoices.some(i => i.contractId === c.id && i.period === p)) continue
        const type = roomType(c.roomId)
        const inv: Invoice = {
          id: uid(), number: `INV/${p.slice(2, 4)}${p.slice(5, 7)}/${String(nextNo('invoice')).padStart(4, '0')}`, tenantId: c.tenantId, contractId: c.id, branchId: c.branchId,
          kind: 'bulanan', period: p, issueDate: issue, dueDate: p + '-10', lines: buildInvoiceLines('bulanan', c, type, s.taxes, issue, 0, bulanTahun(p)), total: 0, status: 'belum_bayar',
        }
        inv.total = inv.lines.reduce((a, l) => a + l.amount, 0)
        set(st => ({ invoices: [...st.invoices, inv] }))
        post(no => jInvoiceIssued(no, inv, c, type, s.taxes, 0))
        count++
      }
      return count
    },

    createTicket: ({ roomId, tenantId, category, title, desc, priority, hasPhoto, by }) => {
      const room = get().rooms.find(r => r.id === roomId)!, p = period(new Date())
      const t: Ticket = {
        id: uid(), number: `TK-${p.slice(2, 4)}${p.slice(5, 7)}-${String(nextNo('ticket')).padStart(3, '0')}`, branchId: room.branchId, roomId, tenantId, category, title, desc, priority,
        status: 'menunggu', cost: 0, createdAt: nowIso(), updates: [{ at: nowIso(), status: 'menunggu', note: 'Laporan dibuat', by }], hasPhoto,
      }
      set(s => ({ tickets: [...s.tickets, t] }))
      return t.id
    },
    updateTicket: (id, status, note, by, cost) => {
      const t = get().tickets.find(x => x.id === id)!
      const done = status === 'selesai'
      const next: Ticket = { ...t, status, handledBy: t.handledBy ?? by, cost: done ? (cost ?? 0) : t.cost, doneAt: done ? nowIso() : t.doneAt, updates: [...t.updates, { at: nowIso(), status, note, by }] }
      set(s => ({ tickets: s.tickets.map(x => x.id === id ? next : x) }))
      if (done && next.cost > 0) {
        const room = get().rooms.find(r => r.id === t.roomId)!
        post(no => jTicketCost(no, next, room.number, today()))
        if (room.status === 'perbaikan' && !get().tickets.some(x => x.roomId === room.id && x.id !== id && x.status !== 'selesai' && x.priority === 'Tinggi')) patchRoom(room.id, 'kosong')
      }
    },

    checkout: (contractId, deduction, note, toRepair) => {
      const s = get(), c = s.contracts.find(x => x.id === contractId)!, t = s.tenants.find(x => x.id === c.tenantId)!
      set(st => ({
        contracts: st.contracts.map(x => x.id === contractId ? { ...x, status: 'selesai', depositStatus: 'dikembalikan', depositDeduction: deduction, depositNote: note, endedAt: nowIso() } : x),
        tenants: st.tenants.map(x => x.id === t.id ? { ...x, status: 'keluar' } : x),
      }))
      const returned = c.deposit - deduction
      set(st => ({ checkoutRequests: st.checkoutRequests.map(x => x.contractId === contractId && x.status === 'diajukan' ? { ...x, status: 'selesai' as const, doneAt: nowIso(), deposit: { held: c.deposit, deduction, returned, note } } : x) }))
      notifyUser(t.userId ?? t.id, t.phone, 'Checkout selesai', `Terima kasih sudah tinggal di Mami Rose. Deposit dikembalikan ${returned.toLocaleString('id-ID')} rupiah.`, '/penghuni')
      patchRoom(c.roomId, toRepair ? 'perbaikan' : 'kosong')
      if (c.depositStatus === 'ditahan') post(no => jDepositReturn(no, c, deduction, today(), t.name))
    },
    requestCheckout: (tenantId, plannedDate, reason) => {
      const s = get(), t = s.tenants.find(x => x.id === tenantId)!, c = s.contracts.find(x => x.tenantId === tenantId && x.status !== 'selesai')!, room = s.rooms.find(r => r.id === t.roomId)!
      const g = s.staff.filter(x => x.branchId === t.branchId && x.active)[0]
      set(st => ({ checkoutRequests: [...st.checkoutRequests, { id: uid(), tenantId, contractId: c.id, branchId: t.branchId, plannedDate, reason, status: 'diajukan' as const, createdAt: nowIso() }] }))
      if (g) notify('whatsapp', g.phone, 'Pengajuan checkout', `${t.name} (kamar ${room.number}) berencana keluar ${plannedDate}.`)
      notify('push', 'Penjaga & Owner', 'Pengajuan checkout', `${t.name} · kamar ${room.number}`)
    },
    cancelCheckoutRequest: id => set(s => ({ checkoutRequests: s.checkoutRequests.map(x => x.id === id && x.status === 'diajukan' ? { ...x, status: 'dibatalkan' as const } : x) })),
    toggleOnboarding: (contractId, key) => set(s => ({ contracts: s.contracts.map(c => c.id === contractId ? { ...c, onboarding: { ...(c.onboarding ?? {}), [key]: !(c.onboarding ?? {})[key] } } : c) })),

    joinQueue: ({ typeId, name, phone, email }) => {
      const userId = get().session.userId!
      const s = get(), type = s.roomTypes.find(t => t.id === typeId)!, br = s.branches.find(x => x.id === type.branchId)!
      const dup = s.queue.find(q => q.userId === userId && q.typeId === typeId && q.status === 'menunggu')
      if (dup) return dup.id
      const q: QueueEntry = { id: uid(), branchId: type.branchId, typeId, userId, name, phone, email, createdAt: nowIso(), status: 'menunggu' }
      set(st => ({ queue: [...st.queue, q] }))
      notify('push', phone, 'Minat kamar tercatat', `Kamar ${type.name} di ${br.name} masuk daftar minat Anda. Kami kabari lewat aplikasi dan email saat ada yang kosong.`, userId, '/penghuni')
      return q.id
    },
    cancelQueue: id => set(s => ({ queue: s.queue.map(q => q.id === id && q.status === 'menunggu' ? { ...q, status: 'dibatalkan' as const } : q) })),
    setRoomStatus: (roomId, status) => patchRoom(roomId, status),

    updateRoomType: (id, patch) => set(s => ({ roomTypes: s.roomTypes.map(t => t.id === id ? { ...t, ...patch } : t) })),
    upsertTax: t => set(s => ({ taxes: s.taxes.some(x => x.id === t.id) ? s.taxes.map(x => x.id === t.id ? t : x) : [...s.taxes, t] })),
    toggleAccount: code => set(s => ({ accounts: s.accounts.map(a => a.code === code ? { ...a, active: !a.active } : a) })),
    addAccount: a => set(s => ({ accounts: [...s.accounts, a].sort((x, y) => x.code.localeCompare(y.code)) })),
    addAnnouncement: x => set(s => ({ announcements: [{ ...x, id: uid(), createdAt: nowIso() }, ...s.announcements] })),
    deleteAnnouncement: id => set(s => ({ announcements: s.announcements.filter(a => a.id !== id) })),
    markNotificationsRead: userId => set(s => s.outbox.some(o => o.userId === userId && o.channel === 'push' && !o.readAt) ? { outbox: s.outbox.map(o => o.userId === userId && o.channel === 'push' && !o.readAt ? { ...o, readAt: nowIso() } : o) } : s),
    markAnnouncementsRead: (tenantId, ids) => set(s => {
      const cur = s.announcementRead[tenantId] ?? []
      const add = ids.filter(i => !cur.includes(i))
      return add.length ? { announcementRead: { ...s.announcementRead, [tenantId]: [...cur, ...add] } } : s
    }),
    addManualJournal: j => { post(no => makeJournal(no, j.date, j.branchId, j.desc, j.source, j.lines)) },
    upsertTxType: x => set(s => ({ txTypes: s.txTypes.some(y => y.id === x.id) ? s.txTypes.map(y => y.id === x.id ? x : y) : [...s.txTypes, x] })),
    // Pemasukan: Dr kas / Kr pendapatan. Pengeluaran: Dr beban / Kr kas.
    addTransaction: x => {
      const type = get().txTypes.find(y => y.id === x.typeId)
      if (!type || !(x.amount > 0)) return false
      const desc = x.note.trim() ? `${type.name} · ${x.note.trim()}` : type.name
      const lines = type.direction === 'masuk'
        ? [{ account: x.cashAccount, debit: x.amount, credit: 0 }, { account: type.account, debit: 0, credit: x.amount }]
        : [{ account: type.account, debit: x.amount, credit: 0 }, { account: x.cashAccount, debit: 0, credit: x.amount }]
      post(no => makeJournal(no, x.date, x.branchId, desc, { kind: 'transaksi', ref: type.id }, lines))
      return true
    },
  }
}, {
  name: 'mami-rose-demo-v2',
  storage: createJSONStorage(() => localStorage),
  partialize: s => { const { toasts, ...rest } = s; return rest as unknown as State },
  version: 1,
  // data lama di browser belum punya pengumuman: lengkapi dari data awal
  merge: (saved, cur) => ({ ...cur, ...(saved as object), announcements: (saved as State).announcements ?? cur.announcements, announcementRead: (saved as State).announcementRead ?? {}, users: (saved as State).users ?? cur.users, queue: ((saved as State).queue ?? cur.queue).map(q => ({ ...q, status: (q.status as string) === 'ditawarkan' || (q.status as string) === 'dilewati' ? 'menunggu' : q.status }) as QueueEntry), checkoutRequests: (saved as State).checkoutRequests ?? cur.checkoutRequests, outbox: (saved as State).outbox ?? [], txTypes: (saved as State).txTypes ?? cur.txTypes }),
}))

// Selector bantu
export const useBranchName = () => { const branches = useStore(s => s.branches); return (id: string) => branches.find(b => b.id === id)?.name ?? '' }
