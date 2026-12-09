import type { Account, AccountType } from './types'

// COA standar Indonesia (selaras SAK EMKM / SAK ETAP) untuk usaha kos.
const rows: [string, string, AccountType, boolean, string?][] = [
  ['1', 'ASET', 'aset', true],
  ['1-1', 'Aset Lancar', 'aset', true, '1'],
  ['1-1101', 'Kas Tunai', 'aset', false, '1-1'],
  ['1-1102', 'Kas Bank BCA', 'aset', false, '1-1'],
  ['1-1103', 'Kas di Paper.id', 'aset', false, '1-1'],
  ['1-1201', 'Piutang Sewa', 'aset', false, '1-1'],
  ['1-1301', 'Biaya Dibayar di Muka', 'aset', false, '1-1'],
  ['1-1401', 'PPN Masukan', 'aset', false, '1-1'],
  ['1-2', 'Aset Tetap', 'aset', true, '1'],
  ['1-2101', 'Tanah', 'aset', false, '1-2'],
  ['1-2102', 'Bangunan', 'aset', false, '1-2'],
  ['1-2103', 'Peralatan (AC, TV, Water Heater)', 'aset', false, '1-2'],
  ['1-2104', 'Furnitur', 'aset', false, '1-2'],
  ['1-2901', 'Akumulasi Penyusutan Bangunan', 'aset', false, '1-2'],
  ['1-2902', 'Akumulasi Penyusutan Peralatan & Furnitur', 'aset', false, '1-2'],

  ['2', 'KEWAJIBAN', 'kewajiban', true],
  ['2-1', 'Kewajiban Jangka Pendek', 'kewajiban', true, '2'],
  ['2-1101', 'Uang Muka Sewa (DP)', 'kewajiban', false, '2-1'],
  ['2-1102', 'Utang Deposit Penghuni', 'kewajiban', false, '2-1'],
  ['2-1201', 'Utang PPh Final Sewa', 'kewajiban', false, '2-1'],
  ['2-1202', 'Utang PPN Keluaran', 'kewajiban', false, '2-1'],
  ['2-1301', 'Utang Usaha', 'kewajiban', false, '2-1'],
  ['2-1401', 'Utang Gaji', 'kewajiban', false, '2-1'],
  ['2-2', 'Kewajiban Jangka Panjang', 'kewajiban', true, '2'],
  ['2-2101', 'Utang Bank', 'kewajiban', false, '2-2'],

  ['3', 'EKUITAS', 'ekuitas', true],
  ['3-1101', 'Modal Pemilik', 'ekuitas', false, '3'],
  ['3-1201', 'Prive', 'ekuitas', false, '3'],
  ['3-2101', 'Laba Ditahan', 'ekuitas', false, '3'],

  ['4', 'PENDAPATAN USAHA', 'pendapatan', true],
  ['4-1101', 'Pendapatan Sewa Kamar VIP', 'pendapatan', false, '4'],
  ['4-1102', 'Pendapatan Sewa Kamar Deluxe', 'pendapatan', false, '4'],
  ['4-1103', 'Pendapatan Sewa Kamar Standard', 'pendapatan', false, '4'],
  ['4-1201', 'Pendapatan Layanan', 'pendapatan', false, '4'],
  ['4-1301', 'Pendapatan Denda Keterlambatan', 'pendapatan', false, '4'],

  ['5', 'BEBAN POKOK', 'beban', true],
  ['5-1101', 'Beban Listrik & Air (PLN/PDAM)', 'beban', false, '5'],
  ['5-1201', 'Beban Perbaikan AC', 'beban', false, '5'],
  ['5-1202', 'Beban Perbaikan Listrik', 'beban', false, '5'],
  ['5-1203', 'Beban Perbaikan Air/Pipa', 'beban', false, '5'],
  ['5-1204', 'Beban Perbaikan Furnitur', 'beban', false, '5'],
  ['5-1205', 'Beban Perbaikan Internet', 'beban', false, '5'],
  ['5-1206', 'Beban Perbaikan Lainnya', 'beban', false, '5'],

  ['6', 'BEBAN OPERASIONAL', 'beban', true],
  ['6-1101', 'Beban Gaji Penjaga Kost', 'beban', false, '6'],
  ['6-1201', 'Beban Internet & WiFi', 'beban', false, '6'],
  ['6-1301', 'Beban Kebersihan', 'beban', false, '6'],
  ['6-1401', 'Beban Fee Payment Gateway', 'beban', false, '6'],
  ['6-1501', 'Beban Penyusutan', 'beban', false, '6'],

  ['7', 'PENDAPATAN LAIN-LAIN', 'pendapatan', true],
  ['7-1101', 'Pendapatan Bunga Bank', 'pendapatan', false, '7'],
  ['7-1201', 'Pendapatan Potongan Deposit', 'pendapatan', false, '7'],

  ['8', 'BEBAN LAIN-LAIN', 'beban', true],
  ['8-1101', 'Beban Administrasi Bank', 'beban', false, '8'],
  ['8-1201', 'Beban PPh Final Sewa', 'beban', false, '8'],
]

export const COA: Account[] = rows.map(([code, name, type, header, parent]) => ({ code, name, type, header, parent, active: true }))

export const ACC = {
  kasTunai: '1-1101', kasBank: '1-1102', kasPaperId: '1-1103', piutang: '1-1201',
  bangunan: '1-2102', peralatan: '1-2103', furnitur: '1-2104', tanah: '1-2101',
  akumBangunan: '1-2901', akumPeralatan: '1-2902',
  uangMuka: '2-1101', utangDeposit: '2-1102', utangPph: '2-1201', utangPpn: '2-1202',
  modal: '3-1101', labaDitahan: '3-2101',
  layanan: '4-1201', denda: '4-1301',
  listrikAir: '5-1101',
  gaji: '6-1101', internet: '6-1201', kebersihan: '6-1301', feePg: '6-1401', penyusutan: '6-1501',
  potonganDeposit: '7-1201', bebanPph: '8-1201',
} as const

export const REPAIR_ACCOUNT: Record<string, string> = {
  AC: '5-1201', Listrik: '5-1202', 'Air/Pipa': '5-1203', Furnitur: '5-1204', Internet: '5-1205', Lainnya: '5-1206',
}

// normal balance: aset & beban di debit, lainnya di kredit
export const isDebitNormal = (t: AccountType) => t === 'aset' || t === 'beban'
