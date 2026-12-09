import type { Booking, Contract, Invoice, QueueEntry, Tenant, User } from '../data/types'
import type { State } from '../store'

export const STEPS = [
  { key: 'akun', label: 'Akun dibuat' },
  { key: 'dp', label: 'Booking & bayar DP' },
  { key: 'data', label: 'Lengkapi data diri' },
  { key: 'verifikasi', label: 'Verifikasi Penjaga' },
  { key: 'kontrak', label: 'Setujui kontrak (OTP)' },
  { key: 'bayar', label: 'Bayar pelunasan & deposit' },
  { key: 'checkin', label: 'Check-in & serah terima kamar' },
] as const

export interface Progress {
  user: User
  tenant?: Tenant            // tenant yang belum keluar (calon atau aktif)
  isResident: boolean        // sudah check-in
  booking?: Booking
  contract?: Contract
  invoice?: Invoice          // tagihan pelunasan yang belum dibayar
  queue: QueueEntry[]
  /** indeks langkah yang sedang berjalan (0-based); 7 = semua selesai */
  current: number
  failed: boolean
  title: string
  hint: string
}

export function progressOf(s: State, userId: string): Progress | null {
  const user = s.users.find(u => u.id === userId)
  if (!user) return null
  const tenant = s.tenants.find(t => (t.userId ?? t.id) === userId && t.status !== 'keluar')
  const isResident = tenant?.status === 'aktif'
  const bookings = s.bookings.filter(b => b.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const booking = bookings.find(b => b.status !== 'ditolak') ?? bookings[0]
  const contract = tenant ? s.contracts.find(c => c.tenantId === tenant.id && c.status !== 'selesai') : undefined
  const invoice = contract ? s.invoices.find(i => i.contractId === contract.id && i.kind === 'pelunasan' && i.status === 'belum_bayar') : undefined
  const queue = s.queue.filter(q => q.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  let current = 1, failed = false, title = 'Pilih kamar', hint = 'Lihat katalog, pilih tipe kamar, lalu booking dengan DP.'
  if (isResident) { current = 7; title = 'Penghuni aktif'; hint = 'Semua menu penghuni sudah terbuka.' }
  else if (tenant && contract) {
    if (contract.status === 'menunggu_persetujuan') { current = 4; title = 'Setujui kontrak'; hint = 'Pendaftaran disetujui. Baca kontrak dan setujui dengan kode OTP.' }
    else if (invoice) { current = 5; title = 'Bayar pelunasan & deposit'; hint = 'Lunasi pembayaran awal agar kamar Anda aman.' }
    else { current = 6; title = 'Menunggu check-in'; hint = 'Pembayaran lengkap. Temui Penjaga Kost saat tanggal masuk untuk serah terima kamar.' }
  } else if (booking) {
    if (booking.status === 'menunggu_bayar') { current = 1; title = 'Bayar DP'; hint = 'Kamar Anda ditahan sementara. Bayar DP sebelum batas waktu.' }
    else if (booking.status === 'dp_lunas' && !booking.registration) { current = 2; title = 'Lengkapi data diri'; hint = 'DP sudah diterima. Isi data diri dan unggah KTP.' }
    else if (booking.status === 'dp_lunas') { current = 3; title = 'Menunggu verifikasi'; hint = 'Penjaga Kost sedang memeriksa data Anda. Biasanya kurang dari 1 hari kerja.' }
    else if (booking.status === 'ditolak') { current = 3; failed = true; title = 'Pendaftaran ditolak'; hint = booking.rejectReason ?? 'Silakan hubungi Penjaga Kost.' }
  }
  return { user, tenant, isResident, booking, contract, invoice, queue, current, failed, title, hint }
}
