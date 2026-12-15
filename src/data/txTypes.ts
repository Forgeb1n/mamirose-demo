import type { TxType } from './types'
import { ACC } from './coa'

/** Akun tempat uang diterima / dibayar dari */
export const CASH_ACCOUNTS = [ACC.kasTunai, ACC.kasBank, ACC.kasPaperId] as string[]

const t = (id: string, name: string, direction: TxType['direction'], account: string, cashAccount: string = ACC.kasBank): TxType => ({ id, name, direction, account, cashAccount, active: true })

export const seedTxTypes = (): TxType[] => [
  t('tx-denda', 'Denda keterlambatan', 'masuk', ACC.denda),
  t('tx-layanan', 'Pendapatan layanan lain (laundry, parkir, dll.)', 'masuk', ACC.layanan, ACC.kasTunai),
  t('tx-bunga', 'Bunga bank', 'masuk', '7-1101'),
  t('tx-listrik', 'Bayar listrik & air', 'keluar', ACC.listrikAir),
  t('tx-internet', 'Bayar internet & WiFi', 'keluar', ACC.internet),
  t('tx-bersih', 'Kebersihan & alat kebersihan', 'keluar', ACC.kebersihan, ACC.kasTunai),
  t('tx-gaji', 'Gaji penjaga kost', 'keluar', ACC.gaji),
  t('tx-servis', 'Perbaikan & perawatan', 'keluar', '5-1206', ACC.kasTunai),
  t('tx-admin', 'Biaya admin bank', 'keluar', '8-1101'),
]
