import type { Blacklist, Booking, Room, Tenant, User } from '../data/types'
import { useStore } from '../store'

/** 0812-.., +62812.. dan 62812.. dianggap nomor yang sama */
export const normPhone = (p: string) => p.replace(/\D/g, '').replace(/^62/, '0')

export function findBlacklist(list: Blacklist[], who: { phone?: string; nik?: string }) {
  const phone = normPhone(who.phone ?? ''), nik = (who.nik ?? '').replace(/\D/g, '')
  return list.find(b => (phone && normPhone(b.phone) === phone) || (nik && b.nik.replace(/\D/g, '') === nik))
}

/** Akun cocok lewat nomornya sendiri, atau nomor / NIK yang pernah dipakainya */
export function userBlocked(s: { blacklist: Blacklist[]; users: User[]; tenants: Tenant[]; bookings: Booking[] }, userId?: string | null) {
  const u = s.users.find(x => x.id === userId)
  if (!u || !s.blacklist.length) return false
  const known = [u, ...s.tenants.filter(t => t.userId === u.id || t.id === u.id), ...s.bookings.filter(b => b.userId === u.id).map(b => b.registration ?? b)]
  return known.some(k => findBlacklist(s.blacklist, k as { phone?: string; nik?: string }))
}

/** Kamar seperti yang terlihat di katalog: untuk akun yang diblokir, tidak ada yang kosong */
export function useCatalogRooms(): Room[] {
  const s = useStore()
  return userBlocked(s, s.session.userId) ? s.rooms.map(r => r.status === 'kosong' ? { ...r, status: 'terisi' as const } : r) : s.rooms
}
