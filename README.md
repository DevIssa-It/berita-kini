# Berita Kini — Portal Berita Indonesia

**Berita Kini** adalah aplikasi web portal berita modern, responsif, dan performan tinggi yang mengagregasikan artikel berita terkini dari sumber media terkemuka di Indonesia (CNN Indonesia & Republika News). 

Aplikasi ini dibangun menggunakan **Angular 19 (Standalone Components)** dan disesuaikan dengan *best practices* pengembangan web modern seperti **Tailwind CSS** lokal, arsitektur reaktif berbasis **RxJS**, serta pemisahan berkas template & style yang rapi.

---

## ✨ Fitur Utama

- 📰 **Agregasi Berita Multi-Sumber:** Mengambil dan menggabungkan berita secara dinamis dari API publik CNN Indonesia dan Republika News.
- ⚡ **Desain Reaktif & Cepat:** Navigasi kategori berita secara instan (Nasional, Internasional, Ekonomi, Olahraga, Teknologi, Hiburan, Gaya Hidup, dan Terbaru).
- 🔍 **Filter & Pencarian Pintar:**
  - Pencarian artikel secara *real-time* berdasarkan kata kunci judul dan ringkasan.
  - Filter sumber berita khusus (Tampilkan semua, hanya CNN, atau hanya Republika).
- 🏷️ **Sistem Rute Dinamis:** Menggunakan Angular Router dengan URL ramah SEO (`/artikel/[slug-judul]`). Tombol navigasi browser (kembali/maju) berfungsi penuh.
- 🔖 **Bookmark Reaktif:** Menyimpan artikel favorit ke dalam bookmark secara reaktif menggunakan `BehaviorSubject` RxJS dan tersinkronisasi di `localStorage`.
- 💬 **Sistem Komentar Mandiri:** Pembaca dapat menambahkan komentar dan balasan komentar yang secara otomatis disimpan di `localStorage` per artikel secara dinamis.
- 🔗 **Tombol Bagikan (Share):** Memungkinkan pembaca membagikan artikel favorit dengan mudah ke WhatsApp, Twitter/X, dan Facebook.
- 🌓 **Mode Gelap (Dark Mode):** Perpindahan tema terang/gelap secara instan dengan transisi halus dan state tersimpan otomatis di browser.
- 🖼️ **Penanganan Gambar Rusak (Fallback):** Menggunakan directive khusus (`FallbackImgDirective`) untuk secara otomatis mengganti gambar artikel yang gagal dimuat dengan gambar placeholder premium.

---

## 🛠️ Tech Stack & Dependencies

- **Core:** [Angular v19.2](https://angular.dev/) (Standalone Components, provideRouter, provideHttpClient)
- **Styling:** [Tailwind CSS v3](https://tailwindcss.com/) (Instalasi lokal dengan PostCSS & Autoprefixer)
- **State Management:** RxJS (Observables, BehaviorSubject, forkJoin)
- **Icons:** [Font Awesome v6](https://fontawesome.com/)
- **Package Manager:** pnpm

---

## 📂 Struktur Proyek Terpilih

```text
src/
├── app/
│   ├── components/
│   │   ├── article-detail/     # Halaman detail berita & komentar
│   │   ├── article-grid/       # Grid rekomendasi & pagination berita
│   │   ├── article-modal/      # Modal pratinjau cepat artikel
│   │   ├── footer/             # Komponen kaki halaman
│   │   ├── header/             # Navigasi utama, kategori, & toggle tema
│   │   ├── headline/           # Banner utama (carousel berita terbaru)
│   │   ├── popular/            # Daftar berita populer / tren
│   │   └── promo-banner/       # Komponen banner promo Malang City Tour
│   ├── directives/
│   │   └── fallback-img.directive.ts  # Penanganan otomatis gambar rusak
│   ├── pages/
│   │   └── home/               # Komponen utama halaman beranda
│   ├── services/
│   │   ├── article-state.service.ts   # Berbagi state antar-halaman berita
│   │   ├── news.service.ts            # Agregasi data API & logic bookmark
│   │   └── theme.service.ts           # State management mode gelap
│   ├── app.component.ts        # App Shell utama
│   ├── app.config.ts           # Konfigurasi aplikasi & routing
│   └── app.routes.ts           # Pemetaan router URL
├── index.html
├── main.ts
└── styles.css                  # File CSS global & import Tailwind
```

---

## 🚀 Panduan Memulai Proyek

### 1. Instalasi Dependensi
Pastikan Anda memiliki [pnpm](https://pnpm.io/) yang terpasang di sistem Anda.
```bash
pnpm install
```

### 2. Menjalankan Server Development Lokalnya
Jalankan server development dengan perintah berikut:
```bash
pnpm start
```
Buka browser Anda dan akses `http://localhost:4200/` (atau `http://localhost:4201/` jika port 4200 terpakai). Aplikasi akan memuat ulang secara otomatis ketika ada berkas kode yang diubah.

### 3. Build untuk Production
Untuk membuat kompilasi optimal siap pasang di server hosting/production:
```bash
pnpm build
```
Hasil build yang optimal dan di-minify akan disimpan dalam direktori `dist/berita-kini`.

### 4. Menjalankan Unit Testing
Gunakan perintah berikut untuk menjalankan rangkaian uji coba otomatis (*unit test*):
```bash
pnpm test
```
*Catatan: Secara default unit test dikonfigurasi untuk berjalan di browser lokal. Dalam lingkungan CI, unit test dijalankan secara headless.*
