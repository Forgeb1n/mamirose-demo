import type { Installment, Invoice, PayRequest } from '../data/types'
import { addDays, iso, period } from './format'

export const MAX_DEFER_DAYS = 30
const later = (a: string, b: string) => a > b ? a : b

/** Jadwal dihitung dari jatuh tempo, atau hari ini bila sudah lewat. 2x berjarak 15 hari, 3x berjarak 10 hari,
 *  supaya selesai sebelum tagihan bulan berikutnya jatuh tempo. */
export function installmentPlan(inv: Invoice, count: 2 | 3): Installment[] {
  const start = later(inv.dueDate, iso(new Date())), gap = count === 2 ? 15 : 10
  const part = Math.floor(inv.total / count)
  return Array.from({ length: count }, (_, i) => ({ amount: i === count - 1 ? inv.total - part * (count - 1) : part, dueDate: iso(addDays(start, gap * i)) }))
}

export function deferRange(inv: Invoice) {
  const start = later(inv.dueDate, iso(new Date()))
  return { min: iso(addDays(start, 1)), max: iso(addDays(start, MAX_DEFER_DAYS)) }
}

/** Periode terakhir yang ikut aturan: bulan invoice + (months - 1) */
export function lastPeriod(inv: Invoice, months: number) {
  const [y, m] = inv.period.split('-').map(Number)
  return period(new Date(y, m - 1 + months - 1, 1))
}

/** Terapkan permintaan yang disetujui ke satu invoice */
export function applyPlan(inv: Invoice, r: PayRequest, deferDays: number): Invoice {
  const installments = r.kind === 'cicil' ? installmentPlan(inv, r.count!) : undefined
  return { ...inv, installments, originalDueDate: inv.dueDate, dueDate: installments ? installments[0].dueDate : iso(addDays(inv.dueDate, deferDays)) }
}

/** Selisih hari yang diundur, dipakai ulang untuk bulan berikutnya */
export const deferDaysOf = (source: Invoice, r: PayRequest) =>
  r.newDueDate ? Math.min(MAX_DEFER_DAYS, Math.round((Date.parse(r.newDueDate) - Date.parse(source.originalDueDate ?? source.dueDate)) / 864e5)) : 0
