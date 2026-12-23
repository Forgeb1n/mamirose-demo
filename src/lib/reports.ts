import { isDebitNormal } from '../data/coa'
import type { Account, Invoice, Journal, Room, RoomType, Ticket } from '../data/types'
import { period } from './format'

export const inBranch = (branch: string) => (x: { branchId: string }) => branch === 'all' || x.branchId === branch

/** Saldo per akun (D-K) untuk jurnal yang lolos filter */
export function balances(journals: Journal[], filter: (j: Journal) => boolean) {
  const m: Record<string, number> = {}
  for (const j of journals) if (filter(j)) for (const l of j.lines) m[l.account] = (m[l.account] ?? 0) + l.debit - l.credit
  return m
}

/** Nilai tampilan sesuai posisi normal akun */
export const natural = (a: Account, dk: number) => (isDebitNormal(a.type) ? dk : -dk)

export interface Row { account: Account; amount: number; depth: number }

/** Pohon akun dengan subtotal header */
export function tree(accounts: Account[], bal: Record<string, number>, types: Account['type'][]) {
  const rows: Row[] = []
  const subtotal = (code: string): number => {
    const a = accounts.find(x => x.code === code)!
    if (!a.header) return natural(a, bal[code] ?? 0)
    return accounts.filter(x => x.parent === code).reduce((s, x) => s + subtotal(x.code), 0)
  }
  const walk = (parent: string | undefined, depth: number) => {
    for (const a of accounts.filter(x => x.parent === parent && types.includes(x.type))) {
      const amount = subtotal(a.code)
      if (!a.header && amount === 0) continue
      rows.push({ account: a, amount, depth })
      if (a.header) walk(a.code, depth + 1)
    }
  }
  walk(undefined, 0)
  return rows
}

export function profitLoss(accounts: Account[], journals: Journal[], branch: string, from: string, to: string) {
  const bal = balances(journals, j => inBranch(branch)(j) && j.date >= from && j.date <= to && j.source.kind !== 'saldo_awal')
  const rows = tree(accounts, bal, ['pendapatan', 'beban'])
  const sum = (t: Account['type']) => accounts.filter(a => !a.header && a.type === t).reduce((s, a) => s + natural(a, bal[a.code] ?? 0), 0)
  const revenue = sum('pendapatan'), expense = sum('beban')
  return { rows, revenue, expense, net: revenue - expense }
}

export function balanceSheet(accounts: Account[], journals: Journal[], branch: string, asOf: string) {
  const bal = balances(journals, j => inBranch(branch)(j) && j.date <= asOf)
  const year = asOf.slice(0, 4) + '-01-01'
  // laba berjalan = semua pendapatan - beban sampai tanggal (saldo awal sudah memuat laba tahun lalu di Laba Ditahan)
  const pl = accounts.filter(a => !a.header && (a.type === 'pendapatan' || a.type === 'beban')).reduce((s, a) => s - (bal[a.code] ?? 0), 0)
  const assets = tree(accounts, bal, ['aset'])
  const liab = tree(accounts, bal, ['kewajiban'])
  const equity = tree(accounts, bal, ['ekuitas'])
  const tot = (rows: Row[]) => rows.filter(r => r.depth === 0).reduce((s, r) => s + r.amount, 0)
  return { assets, liab, equity, currentEarnings: pl, totalAssets: tot(assets), totalLiab: tot(liab), totalEquity: tot(equity) + pl, year }
}

export function ledger(journals: Journal[], account: string, branch: string, from: string, to: string, debitNormal: boolean) {
  const sign = debitNormal ? 1 : -1
  let opening = 0
  const lines: { j: Journal; debit: number; credit: number; balance: number }[] = []
  const sorted = journals.filter(inBranch(branch)).sort((a, b) => a.date.localeCompare(b.date) || a.number.localeCompare(b.number))
  for (const j of sorted) for (const l of j.lines) {
    if (l.account !== account) continue
    if (j.date < from) { opening += sign * (l.debit - l.credit); continue }
    if (j.date > to) continue
    lines.push({ j, debit: l.debit, credit: l.credit, balance: 0 })
  }
  let run = opening
  for (const x of lines) { run += sign * (x.debit - x.credit); x.balance = run }
  return { opening, lines, closing: run }
}

/** Okupansi per bulan dihitung dari kontrak aktif */
export function occupancySeries(rooms: Room[], invoices: Invoice[], branch: string, periods: string[]) {
  const total = rooms.filter(inBranch(branch)).length
  return periods.map(p => {
    const occ = new Set(invoices.filter(i => inBranch(branch)(i) && i.period === p).map(i => i.contractId)).size
    return { period: p, pct: total ? Math.round(occ / total * 100) : 0, occ }
  })
}

export function revenueSeries(journals: Journal[], accounts: Account[], branch: string, periods: string[]) {
  const rev = accounts.filter(a => !a.header && a.code.startsWith('4')).map(a => a.code)
  return periods.map(p => {
    let v = 0
    for (const j of journals) if (inBranch(branch)(j) && j.date.slice(0, 7) === p) for (const l of j.lines) if (rev.includes(l.account)) v += l.credit - l.debit
    return { period: p, value: v }
  })
}

export function maintenanceCostSeries(journals: Journal[], branch: string, periods: string[]) {
  return periods.map(p => {
    let v = 0
    for (const j of journals) if (inBranch(branch)(j) && j.date.slice(0, 7) === p && j.source.kind === 'ticket') for (const l of j.lines) v += l.debit
    return { period: p, value: v }
  })
}

export function lastPeriods(n: number, now = new Date()) {
  return Array.from({ length: n }, (_, i) => period(new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1)))
}

export function revenueByType(invoices: Invoice[], roomTypes: RoomType[], rooms: Room[], branch: string, p: string) {
  const res: Record<string, number> = { VIP: 0, Deluxe: 0, Standard: 0 }
  for (const i of invoices.filter(x => inBranch(branch)(x) && x.period === p && x.kind !== 'deposit')) {
    const t = i.lines[0].desc.includes('VIP') ? 'VIP' : i.lines[0].desc.includes('Deluxe') ? 'Deluxe' : 'Standard'
    res[t] += i.lines[0].amount
  }
  return res
}

export const ticketOpen = (t: Ticket) => t.status !== 'selesai'
export const responseHours = (t: Ticket) => {
  const first = t.updates.find(u => u.status !== 'menunggu')
  return first ? (new Date(first.at).getTime() - new Date(t.createdAt).getTime()) / 3600e3 : null
}
