/** Isi panduan dalam aplikasi, per peran. Perbarui di sini bila alur berubah. */
export type GuideRole = 'penghuni' | 'penjaga' | 'owner'
export interface GuideTopic { title: string; steps: string[]; note?: string; to?: string }

export const GUIDE: Record<GuideRole, GuideTopic[]> = {
  penghuni: [
    { title: 'Membayar tagihan', to: '/penghuni/tagihan', steps: ['Buka menu Tagihan.', 'Pilih tagihan, lalu tekan Bayar.', 'Pilih QRIS, Virtual Account, atau e-wallet. Status lunas diperbarui otomatis.'], note: 'Harga kamar belum termasuk pajak. Rinciannya ada di tiap tagihan.' },
    { title: 'Bayar lewat transfer atau tunai', to: '/penghuni/tagihan', steps: ['Buka tagihan, tekan Bayar.', 'Tekan "Sudah transfer / bayar tunai".', 'Unggah foto bukti, lalu kirim.', 'Tunggu verifikasi. Tagihan lunas setelah diterima.'] },
    { title: 'Mundur jatuh tempo atau cicil', to: '/penghuni/tagihan', steps: ['Buka tagihan bulanan, tekan "Minta mundur / cicil".', 'Pilih mundur (maksimal 30 hari) atau cicil 2 atau 3 kali.', 'Pilih berlaku untuk bulan ini saja atau sekalian 2 bulan berikutnya, lalu isi alasan.', 'Jadwal berubah hanya setelah disetujui.'] },
    { title: 'Lapor kerusakan', to: '/penghuni/lapor', steps: ['Buka menu Lapor, pilih kategori, isi judul, tambahkan foto bila ada.', 'Pantau statusnya di "Laporan saya".', 'Setelah selesai, beri bintang untuk menutup tiket, atau tekan "Belum beres".'], note: 'Tanpa penilaian dalam 3 hari, tiket tertutup otomatis.' },
    { title: 'Pindah kamar', to: '/penghuni/pindah', steps: ['Buka menu Pindah, pilih kamar kosong di kost yang sama.', 'Cek selisih deposit, isi tanggal dan alasan.', 'Penjaga memeriksa kamar lama, lalu pengelola memutuskan.'], note: 'Sewa baru berlaku mulai tagihan berikutnya, tanpa prorata.' },
    { title: 'Checkout', to: '/penghuni/checkout', steps: ['Buka menu Checkout, isi tanggal keluar dan alasan.', 'Penjaga memeriksa kamar bersama Anda.', 'Deposit dikembalikan setelah dikurangi biaya kerusakan, bila ada.'] },
  ],
  penjaga: [
    { title: 'Verifikasi pendaftaran', to: '/penjaga/pendaftaran', steps: ['Buka Pendaftaran, tab Menunggu.', 'Tekan "Periksa & verifikasi", cocokkan data dengan KTP.', 'Setujui untuk menerbitkan kontrak, atau tolak dengan alasan.'], note: 'Bila tertulis "perlu ditinjau Owner", serahkan ke Owner.' },
    { title: 'Check-in penghuni', to: '/penjaga/penghuni', steps: ['Pastikan kontrak disetujui dan pembayaran lunas.', 'Tekan Check-in, serahkan kunci, cek kondisi kamar, jelaskan peraturan.', 'Centang semua langkah, lalu selesaikan.'] },
    { title: 'Checkout penghuni', to: '/penjaga/penghuni', steps: ['Tekan Checkout pada penghuni.', 'Periksa fasilitas, isi biaya kerusakan dan catatan.', 'Selesaikan. Bila tombolnya "Kirim ke Owner", tunggu persetujuan Owner.'] },
    { title: 'Cek pindah kamar', to: '/penjaga/pendaftaran', steps: ['Buka Pendaftaran, tab Pindah kamar.', 'Periksa kamar lama, isi biaya kerusakan (0 bila tidak ada).', 'Kirim ke Owner.'] },
    { title: 'Menangani tiket', to: '/penjaga/tiket', steps: ['Terima laporan, lalu mulai kerjakan.', 'Tandai selesai dan isi biaya bila ada.', 'Penghuni memberi penilaian. Bila belum beres, tiket kembali ke Dikerjakan.'] },
    { title: 'Menegur penghuni', to: '/penjaga/penghuni', steps: ['Di halaman Penghuni, tekan Tegur.', 'Pilih contoh pesan atau tulis sendiri, lalu kirim.', 'Riwayat dan status dibaca tampil di jendela yang sama.'] },
    { title: 'Tagihan', to: '/penjaga/tagihan', steps: ['Lihat status tiap tagihan: lunas, belum, terlambat, atau menunggu verifikasi.', 'Tekan Ingatkan untuk mengirim pengingat.'], note: 'Nominal dan verifikasi pembayaran dipegang Owner.' },
  ],
  owner: [
    { title: 'Permintaan yang perlu keputusan', to: '/owner/tagihan', steps: ['Halaman Tagihan: verifikasi bukti pembayaran, dan setujui atau tolak permintaan mundur/cicil.', 'Pendaftaran, tab Pindah kamar: tinjau dan setujui.', 'Checkout berlabel "Perlu persetujuan": cek potongan, transfer pengembalian, lalu setujui.'] },
    { title: 'Mencatat pembayaran tunai', to: '/owner/tagihan', steps: ['Di halaman Tagihan, tekan "Catat bayar" pada tagihan.', 'Pilih Tunai atau Transfer bank, lalu simpan.'], note: 'Jurnal langsung dibuat dan tidak bisa dihapus.' },
    { title: 'Pajak', to: '/owner/pajak', steps: ['Buka Master Pajak, aktifkan atau ubah tarif.', 'Perubahan hanya berlaku untuk tagihan yang terbit berikutnya.'] },
    { title: 'Hak lihat deposit Penjaga', to: '/owner/penjaga', steps: ['Buka Penjaga Kost.', 'Atur centang "Penjaga boleh melihat nominal deposit" per kost.'], note: 'Bila dimatikan, checkout oleh Penjaga menunggu persetujuan Anda.' },
    { title: 'Daftar hitam', to: '/owner/daftar-hitam', steps: ['Tambahkan nomor HP atau NIK beserta alasan.', 'Customer tidak diberi tahu; baginya kamar terlihat penuh.'] },
    { title: 'Transaksi dan laporan', to: '/owner/transaksi', steps: ['Atur jenis transaksi sekali.', 'Catat pemasukan atau pengeluaran dengan memilih jenis dan nominal.', 'Lihat hasilnya di menu Laporan Keuangan.'] },
  ],
}
