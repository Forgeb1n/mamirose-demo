import { expect, test, type Page } from '@playwright/test'

type Role = 'penghuni' | 'penjaga' | 'owner'

/** Menjalankan kode dengan akses ke store aplikasi (hanya di server pengembangan) */
const store = <T,>(page: Page, code: string) => page.evaluate(`(async () => { const { useStore } = await import('/src/store.ts'); const S = () => useStore.getState(); ${code} })()`) as Promise<T>

async function as(page: Page, role: Role) {
  await store(page, `S().setRole('${role}'); S().setUser(${role === 'penghuni' ? 'S().demoTenantId' : 'null'})`)
}

let errors: string[] = []
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  // Font dari Google kadang lambat dan menahan event load
  await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }))
  await page.goto('/')
  await store(page, 'S().resetDemo()')
})
test.afterEach(() => expect(errors).toEqual([]))

const ROUTES: Record<Role, string[]> = {
  penghuni: ['', '/tagihan', '/lapor', '/pindah', '/checkout', '/kontrak', '/profil', '/info', '/panduan', '/notifikasi'],
  penjaga: ['', '/kamar', '/antrean', '/pendaftaran', '/penghuni', '/tagihan', '/tiket', '/pengumuman', '/panduan'],
  owner: ['', '/denah', '/antrean', '/pendaftaran', '/penghuni', '/tagihan', '/tiket', '/pengumuman', '/panduan', '/laporan', '/transaksi', '/jurnal', '/coa', '/pajak', '/daftar-hitam', '/kamar', '/penjaga', '/versi'],
}
for (const role of Object.keys(ROUTES) as Role[]) test(`semua halaman ${role} terbuka tanpa error`, async ({ page }) => {
  if (role === 'penghuni') await page.setViewportSize({ width: 390, height: 844 })
  for (const r of ROUTES[role]) {
    await as(page, role)
    await page.goto(`/${role}${r}`)
    await expect(page).toHaveURL(new RegExp(`/${role}${r}$`))
    await expect(page.locator('body')).toContainText(/\S/)
  }
})

test('penjaga tidak melihat nominal tagihan, owner melihat', async ({ page }) => {
  await as(page, 'penjaga')
  await page.goto('/penjaga/tagihan')
  await expect(page.locator('table')).toBeVisible()
  await expect(page.locator('main, body').first()).not.toContainText('Rp')
  await as(page, 'owner')
  await page.goto('/owner/tagihan')
  await expect(page.locator('table')).toContainText('Rp')
})

test('penghuni minta cicilan, owner menyetujui', async ({ page }) => {
  await as(page, 'penghuni')
  await page.goto('/penghuni/tagihan')
  await page.getByRole('button', { name: /Sewa / }).first().click()
  await page.getByRole('button', { name: 'Minta mundur / cicil' }).click()
  await page.getByRole('tab', { name: 'Cicil', exact: true }).click()
  await page.getByRole('tab', { name: '3 kali' }).click()
  await page.getByLabel('Alasan').fill('Uji otomatis')
  await page.getByRole('button', { name: 'Kirim permintaan' }).click()
  await expect(page.getByText('Permintaan cicilan 3×')).toBeVisible()
  await as(page, 'owner')
  await page.goto('/owner/tagihan')
  const name = await store<string>(page, 'return S().tenants.find(t => t.id === S().demoTenantId).name')
  const row = page.locator('div.py-3').filter({ hasText: name }).filter({ hasText: 'Uji otomatis' })
  await row.getByRole('button', { name: 'Setujui' }).click()
  await expect(row).toHaveCount(0)
})

test('bayar manual: unggah bukti, owner menerima', async ({ page }) => {
  await as(page, 'penghuni')
  const id = await store<string>(page, `return S().invoices.find(i => i.tenantId === S().demoTenantId && i.status === 'belum_bayar').id`)
  await page.goto(`/penghuni/bayar/${id}`)
  await page.getByRole('button', { name: 'Sudah transfer / bayar tunai' }).click()
  await page.locator('input[type=file]').setInputFiles('public/icon-192.png')
  await expect(page.getByAltText('Bukti pembayaran')).toBeVisible()
  await page.getByRole('button', { name: 'Kirim bukti' }).click()
  await as(page, 'owner')
  await page.goto('/owner/tagihan')
  await expect(page.getByText('Verifikasi pembayaran (1)')).toBeVisible()
  await page.getByRole('button', { name: 'Terima', exact: true }).click()
  await expect.poll(() => store(page, `return S().invoices.find(i => i.id === '${id}').status`)).toBe('lunas')
})

test('penjaga menegur, penghuni membaca', async ({ page }) => {
  await as(page, 'penjaga')
  await page.goto('/penjaga/penghuni')
  await page.locator('table').getByRole('button', { name: 'Tegur' }).first().click()
  await page.getByRole('button', { name: 'Kebisingan' }).click()
  await page.getByRole('button', { name: 'Kirim teguran' }).click()
  const uid = await store<string>(page, 'return S().warnings[0].tenantId')
  await store(page, `S().setRole('penghuni'); S().setUser(S().tenants.find(t => t.id === '${uid}').userId ?? '${uid}')`)
  await page.goto('/penghuni')
  await page.getByRole('button', { name: 'Saya mengerti' }).click()
  await expect.poll(() => store(page, 'return !!S().warnings[0].readAt')).toBe(true)
})

test('owner menambah daftar hitam dari data penghuni', async ({ page }) => {
  await as(page, 'owner')
  await page.goto('/owner/daftar-hitam')
  await page.getByRole('combobox', { name: /Ambil dari data penghuni/ }).click()
  await page.getByRole('option').nth(1).click()
  await page.getByLabel('Alasan (hanya terlihat Owner)').fill('Uji otomatis')
  await page.getByRole('button', { name: 'Tambahkan' }).click()
  await expect(page.getByRole('button', { name: 'Keluarkan' })).toBeVisible()
})

test('panduan bisa dibuka dari beranda penghuni', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await as(page, 'penghuni')
  await page.goto('/penghuni')
  await page.getByRole('link', { name: 'Panduan' }).click()
  await expect(page.getByRole('button', { name: 'Membayar tagihan' })).toBeVisible()
})

test('dropdown bisa dipakai dengan keyboard dan Escape tidak menutup modal', async ({ page }) => {
  await as(page, 'owner')
  await page.goto('/owner/transaksi')
  await page.getByRole('button', { name: /Catat|Pemasukan|Tambah/ }).first().click()
  const box = page.getByRole('dialog').getByRole('combobox').first()
  const before = await box.innerText()
  await box.press('ArrowDown')
  await expect(page.getByRole('listbox')).toBeVisible()
  await page.screenshot({ path: 'test-results/dropdown.png' })
  await box.press('Escape')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toBeVisible()
  await box.press('ArrowDown'); await box.press('ArrowDown'); await box.press('Enter')
  await expect(box).not.toHaveText(before)
})

test('riwayat versi menampilkan screenshot', async ({ page }) => {
  await as(page, 'owner')
  await page.goto('/owner/versi')
  await page.getByRole('link', { name: /Versi 1\.3/ }).click()
  await expect(page).toHaveURL(/\/owner\/versi\/1\.3$/)
  await expect(page.getByRole('heading', { name: 'Pindah kamar' })).toBeVisible()
  const imgs = page.locator('figure img')
  await expect(imgs).toHaveCount(15)
  for (const i of await imgs.all()) {
    await i.scrollIntoViewIfNeeded()
    await expect.poll(() => i.evaluate(x => (x as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  await page.screenshot({ path: 'test-results/versi-detail.png' })
})

test('panduan menampilkan screenshot', async ({ page }) => {
  await as(page, 'owner')
  await page.goto('/owner/panduan')
  const imgs = page.locator('figure img')
  await expect(imgs).toHaveCount(1)
  await expect.poll(() => imgs.first().evaluate(i => (i as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
})

test('panduan bisa dicari', async ({ page }) => {
  await as(page, 'owner')
  await page.goto('/owner/panduan')
  const box = page.getByRole('searchbox', { name: 'Cari panduan' })
  await box.fill('PAJAK tarif')
  await expect(page.getByRole('button', { name: 'Pajak', exact: true })).toBeVisible()
  await expect(page.locator('div.max-w-2xl button[aria-expanded]')).toHaveCount(1)
  await page.screenshot({ path: 'test-results/panduan-cari.png' })
  await box.fill('zzzz')
  await expect(page.getByText('Tidak ditemukan')).toBeVisible()
})
