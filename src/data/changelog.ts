/** Isi halaman rincian versi 1.3 */
const DETAIL_1_3: Section[] = [
    {
      title: 'Pajak di invoice', who: 'Penghuni, Owner',
      desc: 'Tagihan sekarang merinci sewa, biaya layanan, dan pajak. Harga kamar belum termasuk pajak, dan di katalog ada keterangannya.',
      points: [
        'Owner mengatur tarif atau mematikan pajak di Master Pajak.',
        'Perubahan hanya berlaku untuk tagihan yang terbit berikutnya.',
      ],
      shots: [
        { file: 'pajak.jpg', caption: 'Rincian tagihan di aplikasi penghuni', hp: true },
      ],
    },
    {
      title: 'Penjaga Kost tidak melihat nominal tagihan', who: 'Penjaga, Owner',
      desc: 'Penjaga hanya melihat status tagihan (lunas, belum, terlambat). Nominal deposit diatur Owner per kost: boleh dilihat atau disembunyikan.',
      points: [
        'Bila deposit disembunyikan, checkout oleh Penjaga berstatus "Menunggu Owner".',
        'Owner meninjau potongan kerusakan, lalu menyetujui.',
      ],
      shots: [
        { file: 'penjaga-tagihan.jpg', caption: 'Halaman Tagihan milik Penjaga, tanpa nominal' },
        { file: 'owner-hak.jpg', caption: 'Owner mengatur hak lihat deposit per kost' },
      ],
    },
    {
      title: 'Mundur jatuh tempo dan cicilan', who: 'Penghuni, Owner',
      desc: 'Penghuni bisa meminta mundur jatuh tempo (maksimal 30 hari) atau cicil 2 atau 3 kali. Tanggal terbit tagihan tidak berubah.',
      points: [
        'Berlaku untuk bulan ini saja, atau 3 bulan (bulan ini dan 2 berikutnya).',
        'Jadwal baru berlaku setelah Owner menyetujui.',
      ],
      shots: [
        { file: 'cicil-form.jpg', caption: 'Penghuni mengajukan cicilan 3 kali', hp: true },
        { file: 'cicil-owner.jpg', caption: 'Owner menyetujui atau menolak' },
      ],
    },
    {
      title: 'Pindah kamar', who: 'Penghuni, Penjaga, Owner',
      desc: 'Pindah hanya di kost yang sama, tanpa prorata. Sewa baru berlaku mulai tagihan berikutnya.',
      points: [
        'Penghuni memilih kamar kosong. Kamar itu ditahan sampai diputuskan.',
        'Penjaga mengecek kamar lama, lalu Owner menyetujui.',
        'Selisih deposit ditagihkan atau dikembalikan.',
      ],
      shots: [
        { file: 'pindah-pilih.jpg', caption: 'Memilih kamar kosong', hp: true },
        { file: 'pindah-form.jpg', caption: 'Selisih sewa dan deposit terlihat sebelum dikirim', hp: true },
        { file: 'pindah-owner.jpg', caption: 'Persetujuan Owner' },
      ],
    },
    {
      title: 'Teguran ke penghuni', who: 'Penjaga, Owner',
      desc: 'Teguran dikirim langsung dari halaman Penghuni, lewat notifikasi aplikasi dan WhatsApp. Belum ada tingkatan.',
      points: [
        'Tersedia contoh pesan, atau tulis sendiri.',
        'Riwayat tersimpan, lengkap dengan status sudah atau belum dibaca.',
      ],
      shots: [
        { file: 'tegur-penjaga.jpg', caption: 'Mengirim teguran' },
        { file: 'tegur-penghuni.jpg', caption: 'Tampilan di beranda penghuni', hp: true },
      ],
    },
    {
      title: 'Penilaian sebelum tiket ditutup', who: 'Penghuni',
      desc: 'Setelah perbaikan ditandai selesai, penghuni memberi bintang dan komentar sebelum tiket tertutup.',
      points: [
        '"Belum beres" membuka tiket lagi.',
        'Tanpa respons 3 hari, tiket tertutup otomatis.',
      ],
      shots: [
        { file: 'tiket.jpg', caption: 'Penilaian di menu Lapor', hp: true },
      ],
    },
    {
      title: 'Daftar hitam (tanpa pemberitahuan)', who: 'Owner',
      desc: 'Owner menandai nomor HP atau NIK. Customer tidak diberi tahu; setelah masuk akun, baginya semua kamar terlihat penuh.',
      points: [
        'Ia juga tidak mendapat kabar saat ada kamar tersedia.',
      ],
      shots: [
        { file: 'blacklist.jpg', caption: 'Daftar hitam milik Owner' },
      ],
    },
    {
      title: 'Pembayaran manual', who: 'Penghuni, Owner',
      desc: 'Selain Paper.id, tagihan bisa dibayar lewat transfer bank atau tunai dengan bukti foto. Hanya Owner yang memverifikasi.',
      points: [
        'Tagihan lunas dan jurnal dibuat setelah Owner menerima bukti.',
        'Owner juga bisa mencatat sendiri uang yang diterima langsung.',
      ],
      shots: [
        { file: 'manual-form.jpg', caption: 'Penghuni mengunggah bukti', hp: true },
        { file: 'manual-owner.jpg', caption: 'Owner memverifikasi' },
      ],
    },
    {
      title: 'Panduan di dalam aplikasi', who: 'Semua peran',
      desc: 'Menu Panduan berisi langkah singkat sesuai peran: penghuni, Penjaga Kost, dan Owner.',
      points: [],
      shots: [
        { file: 'panduan.jpg', caption: 'Panduan penghuni', hp: true },
      ],
    },
]

/** Riwayat versi, terbaru di atas. Tambahkan entri baru setiap ada update. */
import type { Shot } from '../components/Shots'

export type Section = { title: string; who: string; desc: string; points: string[]; shots: Shot[] }

export const CHANGELOG: { version: string; date: string; title: string; items: string[]; detail?: Section[] }[] = [
  {
    version: '1.3', date: '2026-12-23', title: 'Alur tagihan, kamar, dan pengawasan',
    items: [
      'Pajak tampil di invoice dan bisa diatur di Master Pajak',
      'Penjaga Kost tidak lagi melihat nominal tagihan; akses deposit diatur per kost',
      'Penghuni bisa minta mundur jatuh tempo atau cicil',
      'Pindah kamar di lokasi yang sama',
      'Teguran langsung ke penghuni',
      'Penilaian penghuni sebelum tiket ditutup',
      'Daftar hitam tanpa pemberitahuan ke customer',
      'Pembayaran manual dengan unggah bukti',
      'Menu Panduan untuk setiap peran',
      'Dropdown membulat dan form mundur/cicil dirapikan',
    ],
    detail: DETAIL_1_3,
  },
  {
    version: '1.2', date: '2026-12-15', title: 'Transaksi Owner dan tampilan baru',
    items: ['Catat pemasukan dan pengeluaran dengan jurnal otomatis', 'Warna lebih lembut, ikon membulat, tombol lebih tegas'],
  },
  {
    version: '1.1', date: '2026-12-12', title: 'Daftar peminat dan notifikasi',
    items: ['Antrean kamar menjadi daftar peminat: semua dikabari, yang bayar DP duluan mendapat kamar', 'Halaman Notifikasi dengan tanda belum dibaca'],
  },
  {
    version: '1.0', date: '2026-12-09', title: 'Prototipe pertama',
    items: ['Akun penghuni, booking kamar, check-in dan checkout', 'Rencana checkout di menu Pendaftaran', 'Tanggal check-in bisa diubah'],
  },
]
