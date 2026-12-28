# ksyncode • Antar jemput sekolah

Demo portofolio berbahasa Indonesia. Jalankan dengan `python -m http.server 8000 --directory public` lalu buka http://localhost:8000. Vercel menyajikan direktori public. Peta SVG, animasi dan font Plus Jakarta Sans (OFL) disimpan di GitHub. Peta dibuat khusus sebagai diagram simulasi, tanpa koordinat nyata atau layanan peta eksternal. Gunakan tombol putar atau geser penanda waktu. Untuk pulang pergi, pratinjau menunjukkan perjalanan berangkat.

## Tur demo

1. Pilih area, sekolah dan arah. Bandingkan tarif harian dan bulanan untuk satu atau dua anak. Angka dan rute dibuat untuk demonstrasi. Tarif harian satu arah Rp18.000 ditambah Rp2.000 per selisih indeks zona. Pulang pergi memakai faktor 1,6. Paket 20 hari memakai faktor 16. Kalender melewati akhir pekan.
2. Ajukan pesanan, masuk sebagai operator, setujui, buka detail lalu simulasikan pembayaran. Cetak kuitansi dan coba tandai izin. Periksa hasilnya di CSV operator.
3. Perjalanan Nara memutar contoh perjalanan pagi. Portal Orang Tua menyediakan contoh pulang yang terpisah dari pesanan. Pilih penerima dan ingat PIN. Masuk sebagai pengemudi dan ubah tahap. Laporan kendala menjeda alur sampai operator menanganinya. Uji PIN salah dan benar lalu tutup perjalanan.
4. Reset demo di bagian bawah halaman. Seluruh peran berbagi localStorage di satu browser. Gunakan satu tab. Jangan gunakan data nyata.

## Batas penerapan

Situs statis tanpa autentikasi, GPS, transaksi, pengiriman pesan atau integrasi sekolah. Untuk layanan nyata perlu sistem server privat, otorisasi per keluarga dan per perjalanan, persetujuan wali, verifikasi pengemudi, kode sekali pakai dengan pembatasan percobaan, audit, kebijakan retensi, prosedur insiden, validasi kapasitas dan kondisi jalan. Jangan menyimpan data operasional di repositori.

## Referensi desain dan alur

- Referensi publik Envato Elements untuk rancangan tiket dan pelacakan kendaraan meliputi [Boarding Pass Ticket](https://elements.envato.com/boarding-pass-ticket-JQU84NQ), [Bus Ticket & Transport](https://elements.envato.com/bus-ticket-transport-mobile-app-ui-kit-GN38RSP) dan [Bus Tracking App](https://elements.envato.com/bus-tracking-app-ui-kit-P9TF2U9). Kode dan grafik dibuat khusus tanpa berkas premium.
- [Anti-slop](https://github.com/miqdadbadjuber/anti-slop) untuk peninjauan visual, teks dan interaksi. Lihat DESIGN.md.
- [Zum](https://www.ridezum.com/cmx/apps-and-dashboards) untuk status jemput, identitas kendaraan, dan perubahan jadwal.
- [Jemputanku](https://play.google.com/store/apps/details?id=com.jemputanku.passenger) untuk paket dan tagihan keluarga.
- [Wayfinder](https://www.transfinder.com/solutions/wayfinder) untuk pencatatan naik dan turun dari sisi pengemudi.

## Hasil pemeriksaan

PASS • Uji Chromium 390 dan 1440 piksel untuk pengajuan, persetujuan, pembayaran contoh, izin, ekspor, penolakan jadwal bentrok, laporan, PIN salah dan benar, persistensi dan reset. Tidak ada error konsol pada pengujian HTTP lokal.

PASS • Lebar halaman diperiksa pada 320, 390, 768, 820, 1024 dan 1440 piksel. Teks tegak, tanpa ulasan atau klaim operasional rekaan. Uji perangkat fisik dan pembaca layar belum dilakukan.
