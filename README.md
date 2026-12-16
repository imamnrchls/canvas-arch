# Canvas Arch — Undangan Pernikahan Lukisan Kanvas

**Canvas Arch** adalah undangan pernikahan digital yang sederhana dan elegan dari ekosistem **Lembar Kabar**, memadukan latar **lukisan minyak impresionis (*impasto*)** penuh layar (`assets/lukisan-kanvas.webp`) berlapis tekstur tenun kanvas dengan lembaran kertas linen berbentuk **lengkung kubah Venesia**.

## Karakter Utama
- **Latar Lukisan Kanvas Persisten**: Lukisan taman tepi danau penuh tekstur sapuan kuas tetap hadir di latar penuh layar, dilapisi tekstur tenun kanvas (*canvas weave*) dan serat kertas *watercolor*.
- **Siluet Lengkung Organik & Tanpa Header**: Sampul lengkung kubah ganda dengan medali oval, Hero terbuka langsung di atas lukisan tanpa kotak, lembaran lengkung bertekstur linen, galeri 3 lengkungan, tombol *pill* lembut, serta jeda jendela lukisan.
- **100% Statis**: HTML, CSS, dan Vanilla JS tanpa proses build — siap deploy ke GitHub Pages, Vercel, atau Netlify.

## Parameter URL
- `?to=Nama+Tamu` — menampilkan nama tamu di sampul & mengisi otomatis form RSVP
- `?a=NamaWanita&b=NamaPria` — mengubah nama pasangan, monogram, dan hashtag untuk pratinjau katalog
- `#acara` atau `#rsvp` — langsung menuju bagian tertentu tanpa sampul

## Foto
Foto berikut adalah **ilustrasi contoh** (dipakai ulang dari aset katalog Lembar Kabar) — ganti dengan foto asli mempelai dengan nama file yang sama:
- `assets/potret-mempelai.webp` — foto berdua (lanskap 3:2), tampil di bingkai lengkung Hero dan medali oval penutup (close-up wajah)
- `assets/mempelai-wanita.webp` & `assets/mempelai-pria.webp` — potret masing-masing (4:5, mis. 560 × 700) di bagian Mempelai
- `assets/amplop-kado.webp` — ilustrasi amplop bersegel (PNG/WebP transparan) di bagian Tanda Kasih

## Musik Latar
- `assets/gymnopedie-no-1.mp3` — **“Gymnopédie No. 1”** karya Erik Satie (1888, domain publik), piano oleh **Kevin MacLeod (incompetech.com)**, lisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Rekaman manusia, bukan AI. Sumber: [incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100787).
- Dikonversi dari 320 kbps ke 128 kbps (± 3 MB) dengan fade-in 1,5 detik dan fade-out 2 detik; detail & checksum ada di `assets/music-source.json`.
- Musik mulai saat tamu menekan **Buka Undangan** (aturan peramban), volumenya naik perlahan, berhenti otomatis saat tab ditinggalkan, dan bisa dijeda lewat tombol musik.
- Lisensi CC BY mewajibkan kredit — kredit sudah tercantum di bagian penutup undangan. Jika mengganti lagu, ganti juga kreditnya di `index.html`.
