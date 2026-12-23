import { ACC, REPAIR_ACCOUNT } from '../data/coa'
import type { Booking, Contract, Invoice, InvoiceLine, Journal, JournalLine, PayMethod, RoomType, Tax, Ticket } from '../data/types'
import { uid } from './format'

export const SERVICE_FEE = 50_000

/** Fee Paper.id (contoh tarif publik, bisa diatur nanti) */
export function paperIdFee(method: PayMethod, amount: number) {
  if (method === 'Transfer Bank' || method === 'Tunai') return 0
  if (method === 'QRIS') return Math.round(amount * 0.007)
  if (method.startsWith('Virtual Account')) return 4_000
  return Math.round(amount * 0.015)
}

const D = (account: string, amount: number): JournalLine => ({ account, debit: amount, credit: 0 })
const K = (account: string, amount: number): JournalLine => ({ account, debit: 0, credit: amount })

export function makeJournal(no: number, date: string, branchId: string, desc: string, source: Journal['source'], lines: JournalLine[]): Journal {
  const clean = lines.filter(l => l.debit !== 0 || l.credit !== 0)
  const dr = clean.reduce((s, l) => s + l.debit, 0), cr = clean.reduce((s, l) => s + l.credit, 0)
  if (dr !== cr) throw new Error(`Jurnal tidak seimbang: ${desc} (D ${dr} / K ${cr})`)
  const ym = date.slice(2, 4) + date.slice(5, 7)
  return { id: uid(), number: `JU/${ym}/${String(no).padStart(5, '0')}`, date, branchId, desc, source, lines: clean }
}

export const activeTaxes = (taxes: Tax[], date: string) => taxes.filter(t => t.active && t.effectiveFrom <= date.slice(0, 10))

/** Baris invoice: sewa + layanan (+ pajak yang ditambahkan) */
export function buildInvoiceLines(kind: Invoice['kind'], c: Contract, rt: RoomType, taxes: Tax[], date: string, dpApplied = 0, periodLabel = '') {
  const lines: InvoiceLine[] = [
    { desc: `Sewa kamar ${rt.name}${periodLabel ? ' · ' + periodLabel : ''}`, amount: c.monthlyRent },
    { desc: 'Biaya layanan (kebersihan & keamanan)', amount: c.serviceFee },
  ]
  for (const t of activeTaxes(taxes, date).filter(t => t.kind === 'ditambahkan')) {
    const base = (t.appliesTo.includes('sewa') ? c.monthlyRent : 0) + (t.appliesTo.includes('layanan') ? c.serviceFee : 0)
    lines.push({ desc: `${t.name} ${t.rate}%`, amount: Math.round(base * t.rate / 100) })
  }
  if (kind === 'pelunasan') {
    lines.push({ desc: 'Deposit jaminan (dikembalikan saat checkout)', amount: c.deposit })
    if (dpApplied) lines.push({ desc: 'Dikurangi DP yang sudah dibayar', amount: -dpApplied })
  }
  return lines
}

export function jDpPaid(no: number, b: Booking, method: PayMethod, date: string): Journal {
  const fee = paperIdFee(method, b.dpAmount)
  return makeJournal(no, date, b.branchId, `DP booking ${b.code} · ${b.name}`, { kind: 'booking', ref: b.id }, [
    D(ACC.kasPaperId, b.dpAmount), K(ACC.uangMuka, b.dpAmount),
    D(ACC.feePg, fee), K(ACC.kasPaperId, fee),
  ])
}

export function jDpRefund(no: number, b: Booking, date: string): Journal {
  return makeJournal(no, date, b.branchId, `Pengembalian DP ${b.code} (pendaftaran ditolak)`, { kind: 'booking', ref: b.id }, [
    D(ACC.uangMuka, b.dpAmount), K(ACC.kasPaperId, b.dpAmount),
  ])
}

export function jInvoiceIssued(no: number, inv: Invoice, c: Contract, rt: RoomType, taxes: Tax[], dpApplied: number): Journal {
  const lines: JournalLine[] = [D(ACC.piutang, inv.total)]
  if (dpApplied) lines.push(D(ACC.uangMuka, dpApplied))
  lines.push(K(rt.revenueAccount, c.monthlyRent), K(ACC.layanan, c.serviceFee))
  for (const t of activeTaxes(taxes, inv.issueDate)) {
    const base = (t.appliesTo.includes('sewa') ? c.monthlyRent : 0) + (t.appliesTo.includes('layanan') ? c.serviceFee : 0)
    const amt = Math.round(base * t.rate / 100)
    if (t.kind === 'ditambahkan') lines.push(K(t.account, amt))
    else lines.push(D(t.expenseAccount!, amt), K(t.account, amt))
  }
  if (inv.kind === 'pelunasan') lines.push(K(ACC.utangDeposit, c.deposit))
  return makeJournal(no, inv.issueDate, inv.branchId, `Invoice ${inv.number} terbit`, { kind: 'invoice', ref: inv.id }, lines)
}

export function jInvoicePaid(no: number, inv: Invoice, method: PayMethod, date: string): Journal {
  const fee = paperIdFee(method, inv.total)
  return makeJournal(no, date, inv.branchId, `Pembayaran ${inv.number} via ${method}`, { kind: 'payment', ref: inv.id }, [
    D(method === 'Tunai' ? ACC.kasTunai : method === 'Transfer Bank' ? ACC.kasBank : ACC.kasPaperId, inv.total), K(ACC.piutang, inv.total),
    D(ACC.feePg, fee), K(ACC.kasPaperId, fee),
  ])
}

export function jTicketCost(no: number, t: Ticket, roomNo: string, date: string): Journal {
  return makeJournal(no, date, t.branchId, `Biaya perbaikan ${t.category} kamar ${roomNo} (${t.number})`, { kind: 'ticket', ref: t.id }, [
    D(REPAIR_ACCOUNT[t.category], t.cost), K(ACC.kasTunai, t.cost),
  ])
}

export function jDepositReturn(no: number, c: Contract, deduction: number, date: string, name: string): Journal {
  return makeJournal(no, date, c.branchId, `Pengembalian deposit ${name} (${c.number})`, { kind: 'deposit', ref: c.id }, [
    D(ACC.utangDeposit, c.deposit), K(ACC.kasBank, c.deposit - deduction), K(ACC.potonganDeposit, deduction),
  ])
}

export { D as debit, K as credit }

/** Pindah kamar: kerusakan kamar lama dipotong dari deposit, kelebihan deposit dikembalikan */
export function jTransferDeposit(no: number, c: Contract, damage: number, refund: number, date: string, name: string): Journal {
  return makeJournal(no, date, c.branchId, `Penyesuaian deposit pindah kamar ${name} (${c.number})`, { kind: 'deposit', ref: c.id }, [
    D(ACC.utangDeposit, damage + refund), K(ACC.potonganDeposit, damage), K(ACC.kasBank, refund),
  ])
}

export function jDepositTopUp(no: number, inv: Invoice): Journal {
  return makeJournal(no, inv.issueDate, inv.branchId, `Invoice ${inv.number} terbit (tambahan deposit)`, { kind: 'invoice', ref: inv.id }, [D(ACC.piutang, inv.total), K(ACC.utangDeposit, inv.total)])
}
