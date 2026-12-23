import { expect, test } from '@playwright/test'

/** Alur bisnis dijalankan lewat store aplikasi yang sama dengan yang dipakai halaman. */
test('alur poin 1-8: pajak, cicilan, pindah kamar, teguran, tiket, checkout, daftar hitam, bayar manual', async ({ page }) => {
  // Font dari Google kadang lambat dan menahan event load
  await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }))
  await page.goto('/')
  const results: string[][] = await page.evaluate(`(async () => {
  const { useStore: u } = await import('/src/store.ts')
  const T = await import('/src/data/types.ts')
  const S = () => u.getState()
  const res = []; const ok = (name, cond, extra) => res.push([cond ? 'OK ' : 'GAGAL', name, cond ? '' : JSON.stringify(extra ?? null)])
  S().resetDemo()
  const balanced = () => S().journals.every(j => j.lines.reduce((a, l) => a + l.debit - l.credit, 0) === 0)
  const today = new Date().toISOString().slice(0, 10), per = today.slice(0, 7)
  const demo = S().tenants.find(t => t.id === S().demoTenantId)
  const contractOf = t => S().contracts.find(c => c.tenantId === t && c.status !== 'selesai')

  // 1 pajak
  const cur = S().invoices.filter(i => i.kind === 'bulanan' && i.period === per)
  ok('pajak ada di invoice bulan ini', cur.length && cur.every(i => i.lines.some(l => l.desc.startsWith('Pajak'))), cur[0])
  ok('pajak tidak ada di invoice lama', S().invoices.filter(i => i.kind === 'bulanan' && i.period < per).every(i => !i.lines.some(l => l.desc.startsWith('Pajak'))))

  // 3 cicil
  const inv = S().invoices.find(i => i.tenantId === demo.id && i.status === 'belum_bayar' && i.kind === 'bulanan')
  S().requestPayPlan({ invoiceId: inv.id, kind: 'cicil', count: 3, months: 1, reason: 'uji' })
  let r = S().payRequests.find(x => x.invoiceId === inv.id)
  S().decidePayRequest(r.id, true, '')
  let i2 = S().invoices.find(i => i.id === inv.id)
  ok('cicilan 3x berjumlah sama dengan total', i2.installments?.length === 3 && i2.installments.reduce((a, x) => a + x.amount, 0) === i2.total, i2)
  S().payInvoice(inv.id, 'QRIS'); i2 = S().invoices.find(i => i.id === inv.id)
  ok('setelah cicilan 1: belum lunas, sisa berkurang', i2.status === 'belum_bayar' && T.outstanding(i2) === i2.total - i2.installments[0].amount && i2.dueDate === i2.installments[1].dueDate, i2)

  // 8 manual (cicilan ke-2 lewat tunai)
  S().submitManualPayment({ invoiceId: inv.id, method: 'Tunai', proof: 'data:,', note: '' })
  let m = S().manualPayments[0]
  ok('bukti manual menunggu, invoice belum berubah', m?.status === 'menunggu' && T.outstanding(S().invoices.find(i => i.id === inv.id)) === T.outstanding(i2), m)
  const n0 = S().journals.length
  S().decideManualPayment(m.id, true, '')
  const jm = S().journals.slice(n0)
  ok('terima manual: kas tunai, tanpa fee', jm.length === 1 && jm[0].lines.length === 2 && jm[0].lines.some(l => l.account.startsWith('1-') && l.debit === i2.installments[1].amount), jm)
  S().payInvoice(inv.id, 'Transfer Bank')
  ok('cicilan ke-3 melunasi', S().invoices.find(i => i.id === inv.id).status === 'lunas')

  // 3b berlaku 3 bulan: mundur, lalu tagihan bulan berikutnya terbit
  const other = S().invoices.find(i => i.kind === 'bulanan' && i.period === per && i.status === 'belum_bayar' && i.tenantId !== demo.id)
  const d0 = new Date(); const prev = new Date(d0.getFullYear(), d0.getMonth() - 1, 1); const pp = prev.getFullYear() + '-' + String(prev.getMonth() + 1).padStart(2, '0')
  u.setState(s => ({ invoices: s.invoices.filter(i => !(i.contractId === other.contractId && i.period === pp)).map(i => i.id === other.id ? { ...i, period: pp, dueDate: pp + '-10' } : i), payRequests: s.payRequests.filter(x => x.invoiceId !== other.id) }))
  const { deferRange } = await import('/src/lib/payplan.ts')
  const src = S().invoices.find(i => i.id === other.id)
  S().requestPayPlan({ invoiceId: other.id, kind: 'mundur', newDueDate: deferRange(src).min, months: 3, reason: 'uji' })
  S().decidePayRequest(S().payRequests.find(x => x.invoiceId === other.id && x.status === 'diajukan').id, true, '')
  S().issueMonthlyInvoices()
  const nx = S().invoices.find(i => i.contractId === other.contractId && i.period === per && i.kind === 'bulanan')
  ok('aturan 3 bulan ikut ke tagihan baru', !!nx?.originalDueDate && nx.dueDate > nx.originalDueDate, nx)

  // 4 pindah kamar (ke deposit lebih tinggi)
  const c = contractOf(demo.id), fromRoom = S().rooms.find(x => x.id === c.roomId)
  const room = S().rooms.filter(x => x.branchId === c.branchId && x.status === 'kosong').sort((a, b) => S().roomTypes.find(t => t.id === b.typeId).deposit - S().roomTypes.find(t => t.id === a.typeId).deposit)[0]
  ok('ada kamar kosong untuk uji pindah', !!room)
  const type = S().roomTypes.find(t => t.id === room.typeId)
  S().requestTransfer({ tenantId: demo.id, toRoomId: room.id, date: today, reason: 'uji' })
  let tr = S().transfers[0]
  ok('kamar tujuan ditahan', S().rooms.find(x => x.id === room.id).status === 'hold')
  S().inspectTransfer(tr.id, { damage: 100000, note: 'uji', by: 'Penjaga' })
  S().approveTransfer(tr.id, 100000, '')
  const c2 = contractOf(demo.id); tr = S().transfers[0]
  ok('kontrak pindah, sewa & deposit baru', c2.roomId === room.id && c2.monthlyRent === type.price && c2.deposit === type.deposit, c2)
  ok('status kamar lama & baru benar', S().rooms.find(x => x.id === room.id).status === 'terisi' && S().rooms.find(x => x.id === fromRoom.id).status === 'perbaikan')
  const diff = type.deposit - (c.deposit - 100000)
  const dinv = S().invoices.find(i => i.kind === 'deposit' && i.tenantId === demo.id)
  ok('selisih deposit ditagih/dikembalikan', diff > 0 ? dinv?.total === diff : tr.result.refund === -diff, { diff, dinv, r: tr.result })
  if (dinv) { u.setState(s => ({ invoices: s.invoices.filter(i => !(i.contractId === c.id && i.period === per && i.kind === 'bulanan')) })); S().issueMonthlyInvoices(); ok('invoice deposit tidak menghalangi tagihan bulanan', S().invoices.some(i => i.contractId === c.id && i.period === per && i.kind === 'bulanan')) }

  // 5 teguran
  S().sendWarning({ tenantId: demo.id, subject: 'Uji', message: 'Pesan uji', by: 'Penjaga' })
  ok('teguran tersimpan + notif app & WA', S().warnings.length === 1 && ['push', 'whatsapp'].every(ch => S().outbox.some(o => o.channel === ch && o.title === 'Teguran: Uji')))
  S().readWarning(S().warnings[0].id); ok('teguran ditandai dibaca', !!S().warnings[0].readAt)

  // 6 feedback tiket
  const tid = S().createTicket({ roomId: c2.roomId, tenantId: demo.id, category: 'AC', title: 'Uji AC', desc: '', priority: 'Sedang', hasPhoto: false, by: demo.name })
  const tk = () => S().tickets.find(t => t.id === tid)
  S().updateTicket(tid, 'selesai', 'beres', 'Penjaga', 50000)
  ok('tiket menunggu penilaian', T.feedbackState(tk()) === 'menunggu', tk())
  S().reopenTicket(tid, 'masih rusak'); ok('dibuka lagi ke dikerjakan', tk().status === 'dikerjakan')
  const n1 = S().journals.length
  S().updateTicket(tid, 'selesai', 'beres', 'Penjaga', 20000)
  ok('hanya biaya tambahan dijurnal', S().journals.slice(n1).length === 1 && S().journals.at(-1).lines[0].debit === 20000 && tk().cost === 70000, tk())
  S().rateTicket(tid, 4, 'ok'); ok('penilaian tersimpan', T.feedbackState(tk()) === 'dinilai')

  // 2 hak akses + persetujuan checkout
  const t3 = S().tenants.find(t => t.status === 'aktif' && t.id !== demo.id && t.branchId === 'b2' && contractOf(t.id)?.depositStatus === 'ditahan')
  const c3 = contractOf(t3.id)
  S().setGuardSeesDeposit('b2', false)
  S().submitInspection(c3.id, { damage: { AC: 100000 }, note: 'uji', by: 'Penjaga' })
  ok('checkout menunggu owner, kamar belum berubah', S().checkoutRequests.some(x => x.contractId === c3.id && x.status === 'menunggu_owner') && S().contracts.find(x => x.id === c3.id).status === 'aktif')
  S().checkout(c3.id, 100000, 'uji', true)
  ok('owner menyetujui: selesai', S().checkoutRequests.some(x => x.contractId === c3.id && x.status === 'selesai') && S().contracts.find(x => x.id === c3.id).status === 'selesai')

  // 7 daftar hitam
  const uid = S().register({ name: 'Uji Blokir', phone: '0812-0000-1111', email: 'uji@mail.com' })
  S().setUser(uid)
  const free = S().rooms.find(x => x.status === 'kosong')
  S().joinQueue({ typeId: free.typeId, name: 'Uji Blokir', phone: '0812-0000-1111', email: 'uji@mail.com' })
  S().addBlacklist({ name: 'Uji Blokir', phone: '+6281200001111', nik: '', reason: 'uji' })
  ok('booking ditolak diam-diam (format +62 cocok)', S().createBooking({ typeId: free.typeId, name: 'x', phone: '0899', email: 'a@b.c', moveIn: today }) === null)
  const before = S().outbox.filter(o => o.userId === uid && o.title.startsWith('Kamar yang')).length
  S().setRoomStatus(free.id, 'perbaikan'); S().setRoomStatus(free.id, 'kosong')
  ok('tidak dapat notif kamar tersedia', S().outbox.filter(o => o.userId === uid && o.title.startsWith('Kamar yang')).length === before)

  ok('semua jurnal seimbang', balanced())
  S().resetDemo(); S().setUser(null)
  return res
  })()`)
  for (const [status, name, detail] of results) expect.soft(status.trim(), `${name} ${detail}`).toBe('OK')
  expect(results.length).toBeGreaterThanOrEqual(25)
})
