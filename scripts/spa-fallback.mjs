// GitHub Pages tidak punya "arahkan semua alamat ke index.html".
// Trik standarnya: salin index.html menjadi 404.html, sehingga membuka /nama-repo/owner/laporan langsung tetap memuat aplikasi.
import { copyFileSync } from 'node:fs'
copyFileSync('dist/index.html', 'dist/404.html')
console.log('dist/404.html dibuat (fallback SPA untuk GitHub Pages)')
