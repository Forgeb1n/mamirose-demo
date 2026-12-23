export type RoomStatus = 'kosong' | 'hold' | 'dipesan' | 'terisi' | 'perbaikan'
export type TicketStatus = 'menunggu' | 'diterima' | 'dikerjakan' | 'terkendala' | 'selesai'
export type TicketCategory = 'AC' | 'Listrik' | 'Air/Pipa' | 'Furnitur' | 'Internet' | 'Lainnya'
export type PayMethod = 'QRIS' | 'Virtual Account BCA' | 'Virtual Account BNI' | 'Virtual Account Mandiri' | 'OVO' | 'DANA' | 'ShopeePay' | 'Transfer Bank' | 'Tunai'

export interface Branch {
  id: string; name: string; area: string; city: string; address: string
  floors: number; tint: 'lav' | 'sage' | 'peach'; rating: number; highlights: string[]
  /** Diatur Owner per kost. Kosong = boleh, sesuai perilaku awal. */
  guardSeesDeposit?: boolean
}
export interface RoomType {
  id: string; branchId: string; name: 'VIP' | 'Deluxe' | 'Standard'
  price: number; dpPercent: number; deposit: number; size: string
  facilities: string[]; desc: string; revenueAccount: string
}
export interface Room { id: string; branchId: string; typeId: string; number: string; floor: number; status: RoomStatus }
export interface Staff { id: string; branchId: string; name: string; phone: string; shift: 'Pagi' | 'Siang' | 'Malam'; hours: string; active: boolean }

export interface Tenant {
  id: string; branchId: string; roomId: string; name: string; phone: string; email: string
  nik: string; job: string; emergencyName: string; emergencyPhone: string
  /** calon = sudah disetujui tapi belum check-in; aktif = sudah check-in (menu penghuni penuh) */
  status: 'calon' | 'aktif' | 'keluar'; joinedAt: string; userId?: string; checkedInAt?: string
}
export interface Registration {
  name: string; phone: string; email: string; nik: string; job: string
  emergencyName: string; emergencyPhone: string; ktpFileName: string; submittedAt: string
}
export interface Booking {
  id: string; code: string; branchId: string; typeId: string; roomId: string
  name: string; phone: string; email: string; moveIn: string
  dpAmount: number; status: 'menunggu_bayar' | 'dp_lunas' | 'disetujui' | 'ditolak'
  payMethod?: PayMethod; paidAt?: string; registration?: Registration
  tenantId?: string; userId?: string; createdAt: string; holdUntil: string; rejectReason?: string
}
export interface Consent { at: string; phone: string; device: string; ip: string; docHash: string }
export interface Contract {
  id: string; number: string; tenantId: string; roomId: string; branchId: string
  start: string; monthlyRent: number; serviceFee: number; deposit: number
  status: 'menunggu_persetujuan' | 'aktif' | 'selesai'; consent?: Consent
  depositStatus: 'belum' | 'ditahan' | 'dikembalikan'; depositDeduction?: number; depositNote?: string
  endedAt?: string
  /** Checklist serah terima (onboarding) yang dicentang Penjaga */
  onboarding?: Record<string, boolean>
  /** Tanggal masuk yang direncanakan, diisi bila tanggal check-in sebenarnya berbeda */
  plannedStart?: string
}
export interface InvoiceLine { desc: string; amount: number }
export interface Invoice {
  id: string; number: string; tenantId: string; contractId: string; branchId: string
  kind: 'pelunasan' | 'bulanan' | 'deposit'; period: string; issueDate: string; dueDate: string
  lines: InvoiceLine[]; total: number; status: 'belum_bayar' | 'lunas'
  paidAt?: string; method?: PayMethod; fee?: number
  /** Cicilan yang disetujui Owner. Selama berjalan, dueDate = jatuh tempo cicilan berikutnya. */
  installments?: Installment[]
  /** Jatuh tempo awal, diisi bila diundur atau dicicil */
  originalDueDate?: string
}
export interface Installment { amount: number; dueDate: string; paidAt?: string; method?: PayMethod }
/** Permintaan penghuni untuk mengundur jatuh tempo atau mencicil satu invoice. Jadwal tagihan berikutnya tidak berubah. */
export interface PayRequest {
  id: string; invoiceId: string; tenantId: string; branchId: string
  kind: 'mundur' | 'cicil'; newDueDate?: string; count?: 2 | 3; reason: string
  /** 1 = hanya invoice ini; 3 = juga tagihan 2 bulan berikutnya, diterapkan saat tagihannya terbit */
  months: 1 | 3
  status: 'diajukan' | 'disetujui' | 'ditolak' | 'dibatalkan'; createdAt: string; decidedAt?: string; ownerNote?: string
}
/** Sisa yang belum dibayar */
export const outstanding = (i: Invoice) => i.status === 'lunas' ? 0 : i.total - (i.installments ?? []).reduce((a, x) => a + (x.paidAt ? x.amount : 0), 0)
/** Yang harus dibayar sekarang: cicilan berikutnya, atau seluruh tagihan */
export const amountDue = (i: Invoice) => i.installments?.find(x => !x.paidAt)?.amount ?? outstanding(i)
export interface TicketUpdate { at: string; status: TicketStatus; note: string; by: string }
export interface Ticket {
  id: string; number: string; branchId: string; roomId: string; tenantId?: string
  category: TicketCategory; title: string; desc: string; priority: 'Rendah' | 'Sedang' | 'Tinggi'
  status: TicketStatus; cost: number; createdAt: string; doneAt?: string; handledBy?: string
  updates: TicketUpdate[]; hasPhoto: boolean
  /** Diisi saat tiket penghuni ditandai selesai: menunggu penilaian sebelum ditutup */
  askFeedback?: boolean
  feedback?: { rating: number; comment: string; at: string }
}
export const FEEDBACK_DAYS = 3
/** 'menunggu' = belum dinilai; 'otomatis' = tidak ada respons sampai batas waktu, dianggap tertutup */
export const feedbackState = (t: Ticket) => t.status !== 'selesai' || !t.askFeedback ? null
  : t.feedback ? 'dinilai' : Date.now() - Date.parse(t.doneAt!) > FEEDBACK_DAYS * 864e5 ? 'otomatis' : 'menunggu'
export type AccountType = 'aset' | 'kewajiban' | 'ekuitas' | 'pendapatan' | 'beban'
export interface Account { code: string; name: string; type: AccountType; header: boolean; parent?: string; active: boolean }
export interface JournalLine { account: string; debit: number; credit: number }
export interface Journal {
  id: string; number: string; date: string; branchId: string; desc: string
  source: { kind: 'booking' | 'invoice' | 'payment' | 'ticket' | 'deposit' | 'manual' | 'operasional' | 'saldo_awal' | 'penyusutan' | 'penarikan' | 'transaksi'; ref?: string }
  lines: JournalLine[]
}
/** Jenis transaksi sederhana (pemasukan/pengeluaran) yang diatur owner; jurnalnya dibuat otomatis */
export interface TxType { id: string; name: string; direction: 'masuk' | 'keluar'; account: string; cashAccount: string; active: boolean }
export interface Tax {
  id: string; code: string; name: string; rate: number
  kind: 'ditambahkan' | 'ditanggung'; appliesTo: ('sewa' | 'layanan')[]
  account: string; expenseAccount?: string; effectiveFrom: string; active: boolean
}

export type AnnouncementKind = 'Info' | 'Penting' | 'Pemeliharaan' | 'Acara'
export interface Announcement { id: string; branchId: string; title: string; body: string; kind: AnnouncementKind; createdAt: string; by: string }

/** Daftar peminat: calon penghuni yang berminat pada tipe kamar di kost tertentu. Tanpa nomor urut; saat kamar kosong, semua peminat diberi tahu dan siapa yang booking (DP) lebih dulu mendapat kamar. */
export interface QueueEntry {
  id: string; branchId: string; typeId: string; userId: string; name: string; phone: string; email: string
  createdAt: string; status: 'menunggu' | 'terpakai' | 'dibatalkan'
  /** Terakhir kali diberi tahu bahwa kamar tipe ini kosong. */
  notifiedAt?: string
}
/** Pengajuan checkout dari penghuni (sewa tanpa durasi: penghuni sendiri yang menentukan kapan keluar). */
export interface CheckoutRequest {
  id: string; tenantId: string; contractId: string; branchId: string; plannedDate: string; reason: string
  status: 'diajukan' | 'menunggu_owner' | 'selesai' | 'dibatalkan'; createdAt: string;
  /** Hasil pemeriksaan Penjaga yang menunggu persetujuan Owner (kost yang depositnya disembunyikan) */
  inspection?: { damage: Record<string, number>; note: string; by: string; at: string }
  doneAt?: string; deposit?: { held: number; deduction: number; returned: number; note: string }
}
export const isOpenCheckout = (r: CheckoutRequest) => r.status === 'diajukan' || r.status === 'menunggu_owner'
/** Pindah kamar dalam satu kost: diajukan penghuni, kamar dicek Penjaga, disetujui Owner. Tanpa prorata. */
export interface RoomTransfer {
  id: string; tenantId: string; contractId: string; branchId: string; fromRoomId: string; toRoomId: string
  date: string; reason: string; status: 'diajukan' | 'menunggu_owner' | 'selesai' | 'ditolak' | 'dibatalkan'; createdAt: string; doneAt?: string
  inspection?: { damage: number; note: string; by: string; at: string }
  ownerNote?: string
  result?: { oldRent: number; newRent: number; oldDeposit: number; newDeposit: number; damage: number; topUp: number; refund: number }
}
export const isOpenTransfer = (r: RoomTransfer) => r.status === 'diajukan' || r.status === 'menunggu_owner'
/** Selisih deposit: deposit baru dikurangi deposit lama yang tersisa setelah potongan kerusakan. Positif = ditagih, negatif = dikembalikan. */
export const depositDiff = (oldDeposit: number, newDeposit: number, damage: number) => newDeposit - (oldDeposit - Math.min(damage, oldDeposit))
/** Teguran langsung ke satu penghuni. Tanpa tingkatan; riwayatnya disimpan. */
export interface Warning { id: string; tenantId: string; branchId: string; subject: string; message: string; by: string; createdAt: string; readAt?: string }
/** Daftar hitam diam-diam: customer tidak diberi tahu, baginya kamar terlihat penuh. Hanya Owner yang mengelola. */
export interface Blacklist { id: string; name: string; phone: string; nik: string; reason: string; createdAt: string }
/** Transfer atau tunai di luar Paper.id. Invoice baru lunas setelah diverifikasi Owner. */
export interface ManualPayment {
  id: string; invoiceId: string; tenantId: string; branchId: string; method: 'Transfer Bank' | 'Tunai'; amount: number
  /** Foto bukti yang sudah diperkecil (data URL), supaya muat di penyimpanan browser */
  proof: string; note: string; status: 'menunggu' | 'diterima' | 'ditolak' | 'dibatalkan'; createdAt: string; decidedAt?: string; ownerNote?: string
}
/** Log notifikasi WhatsApp / email / push PWA (simulasi di prototype). */
/** Akun login. Calon penghuni dan penghuni memakai akun yang sama; yang membedakan hanya status check-in. */
export interface User { id: string; name: string; phone: string; email: string; createdAt: string }
export interface Outbox { id: string; userId?: string; channel: 'whatsapp' | 'push' | 'email'; to: string; title: string; body: string; createdAt: string; href?: string; readAt?: string }
