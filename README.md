# 📋 Aplikasi Laporan Kondisi Lapangan

> **Nama :** Naufal Maulana Syahputra  
> **NPM :** 41155050240011

Aplikasi mobile pencatatan dan pemantauan kondisi lapangan berbasis **React Native (Expo)** dan **TypeScript** dengan penyimpanan lokal **SQLite** (*offline-first*). Dirancang untuk memudahkan petugas lapangan mendokumentasikan titik pantau, tingkat risiko kondisi, dan catatan temuan tanpa bergantung pada koneksi internet.

![Expo](https://img.shields.io/badge/Expo-SDK%2051%2B-000020?style=flat-square&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.76%2B-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-expo--sqlite-003B57?style=flat-square&logo=sqlite&logoColor=white)

---

## ✨ Fitur Utama

- **Penyimpanan Lokal Offline (`expo-sqlite`):** Menggunakan API *asynchronous* modern (`openDatabaseAsync`, `execAsync`, `runAsync`, `getAllAsync`) dengan mode `WAL` (*Write-Ahead Logging*) sehingga data tetap aman tersimpan di perangkat meskipun aplikasi ditutup atau tanpa jaringan internet.
- **Operasi CRUD Lengkap:**
  - **Create:** Tambah laporan baru dengan input lokasi, status kondisi (`Aman`, `Perlu Perbaikan`, `Bahaya`), deskripsi temuan, dan pencatatan waktu (*timestamp*) otomatis.
  - **Read:** Menampilkan daftar riwayat laporan terbaru beserta ringkasan statistik jumlah tiap kategori kondisi.
  - **Update:** Mode sunting laporan dengan pengisian form otomatis dan *auto-scroll* ke atas.
  - **Delete:** Hapus data laporan dengan dialog konfirmasi keamanan.
- **Filter Statistik Interaktif:** Kartu ringkasan di bagian atas berfungsi sekaligus sebagai tombol penyaring daftar laporan berdasarkan status kondisi.
- **Validasi Input:** Mencegah penyimpanan data kosong pada kolom lokasi/titik pantau.

---

## 🛠️ Teknologi yang Digunakan

- **Framework:** React Native & Expo
- **Bahasa Pemrograman:** TypeScript (`.tsx` & `.ts`)
- **Database Lokal:** `expo-sqlite`
- **Ikon Antarmuka:** `@expo/vector-icons` (`Ionicons`)

---

## 🗄️ Skema Database (`laporan_lapangan.db`)

Tabel `laporan` dibuat secara otomatis saat aplikasi pertama kali dijalankan:

| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | ID unik setiap laporan |
| `lokasi` | `TEXT NOT NULL` | Nama lokasi atau titik pantau |
| `kondisi` | `TEXT NOT NULL` | Status kondisi (`Aman`, `Perlu Perbaikan`, `Bahaya`) |
| `deskripsi` | `TEXT` | Catatan detail temuan di lapangan |
| `tanggal` | `TEXT NOT NULL` | Waktu pencatatan laporan (format `id-ID`) |

---

## 📂 Struktur Proyek

```text
laporan-lapangan/
├── assets/              # Aset ikon dan splash screen bawaan Expo
├── App.tsx              # Antarmuka utama, manajemen state, dan filter UI
├── database.ts          # Koneksi SQLite, inisialisasi tabel, dan fungsi CRUD
├── package.json         # Daftar dependensi proyek
├── tsconfig.json        # Konfigurasi TypeScript
└── README.md            # Dokumentasi proyek
