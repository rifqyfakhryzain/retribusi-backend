# Product Requirements Document (PRD)

**Nama Produk:** Sistem Monitoring & E-Retribusi Pasar Berbasis Spasial dan Kriptografi (Anti-Pungli)  
**Target Institusi:** UPTD Pasar Tradisional (Studi Kasus: Pasar Cicalengka)  
**Arsitektur Sistem:** Decoupled / API-Driven (Backend Modular Monolith + Mobile/Desktop Frontend)  
**Dokumen Status:** Approved / Active  
**Versi Dokumen:** 1.0.0 (MVP)  
**Terakhir Diperbarui:** 28 November 2026  

---

## 1. Ringkasan Eksekutif (*Executive Summary*)

Sistem E-Retribusi Pasar ini adalah platform pemantauan, validasi, dan penarikan retribusi harian pasar tradisional berbasis web dan mobile. Sistem dirancang khusus untuk memecahkan masalah kebocoran Pendapatan Asli Daerah (PAD), penagihan fiktif, serta manipulasi uang setoran retribusi melalui integrasi dua lapis pengamanan:
1. **Validasi Kriptografi Lapak (HMAC-SHA256 QR Code):** Menjamin setiap lapak pedagang memiliki identitas digital yang otentik dan tidak dapat dipalsukan.
2. **Validasi Spasial Lapangan (Geofencing Ray Casting & Haversine):** Memastikan fisik petugas penagih benar-benar berada di dalam poligon batas pasar dan di dekat lapak saat transaksi dicatat.
3. **Pemantauan Dasbor Real-time (WebSockets):** Menghubungkan seluruh kejadian transaksi dan peringatan fraud ke layar dasbor pimpinan detik itu juga (*real-time*).

---

## 2. Latar Belakang & Analisis Masalah (*Problem Statement*)

### 2.1. Masalah Utama Penarikan Retribusi Konvensional
* **Karcis Kertas Mudah Dimanipulasi:** Karcis manual rentan dicetak ulang secara ilegal, tidak disobek/diberikan ke pedagang, atau uang setoran dipotong sebelum diserahkan ke kas daerah.
* **Penagihan Fiktif (*Ghost Collecting*):** Petugas mencatat setoran dari rumah atau tempat lain tanpa mendatangi lapak fisik pedagang.
* **Ketiadaan Jejak Audit Spasial (*Zero Spatial Audit Trail*):** Manajemen UPTD tidak memiliki data empiris apakah penagihan dilakukan tepat sasaran di kios yang terdaftar.
* **Rekapitulasi Manual yang Lambat:** Proses pencocokan uang tunai fisik dan catatan kertas memakan waktu berjam-jam setiap sore hari, menunda pelaporan keuangan harian.

### 2.2. Nilai Tambah & Solusi (*Value Proposition*)
* **Jaminan Integritas Lapangan:** Transaksi otomatis ditolak dan memicu peringatan *Fraud Alert* jika koordinat GPS petugas berada di luar radius pasar atau sinyal GPS dimanipulasi (*spoofing/low accuracy*).
* **Efisiensi Operasional:** Petugas cukup memindai QR lapak menggunakan browser ponsel tanpa perlu menginstal aplikasi native berat.
* **Transparansi Seketika:** Kepala UPTD dapat mencocokkan uang fisik di brankas dengan data nominal dasbor secara akurat tanpa jeda waktu.

---

## 3. Metrik Keberhasilan (*Success Metrics / OKRs*)

| Metrik Kunci | Target MVP | Metode Pengukuran |
| :--- | :--- | :--- |
| **Integritas Lokasi Penagihan** | 100% Valid di Radius Pasar | Algoritma *Point-in-Polygon* (PiP) pada setiap transaksi masuk |
| **Deteksi Pemalsuan QR** | 100% Penolakan Instan | Verifikasi digest HMAC-SHA256 dengan *secret key* server |
| **Latensi Sinkronisasi Dasbor** | < 2 Detik | Durasi dari konfirmasi di HP hingga angka bertambah di dasbor WebSocket |
| **Akurasi Sensor GPS Lapangan** | $\le 20\text{ meter}$ | Filter ambang batas `accuracy` pada koordinat HTML5 Geolocation |
| **Waktu Siklus Transaksi** | $\le 5\text{ detik/kios}$ | Waktu dari pemindaian kamera hingga muncul status transaksi berhasil |

---

## 4. Profil Pengguna (*User Personas & Roles*)

```
┌─────────────────────────────────┐      ┌─────────────────────────────────┐
│       PETUGAS LAPANGAN          │      │     ADMIN / KEPALA UPTD         │
│  - Akses: Mobile Web (HP)       │      │  - Akses: Desktop / Tablet Web  │
│  - Peran: Scan QR, Cek Kios,    │      │  - Peran: Monitoring, Audit     │
│    Konfirmasi Lunas             │      │    Setoran, Cetak Master QR     │
└─────────────────────────────────┘      └─────────────────────────────────┘
```

### 4.1. Petugas Retribusi Lapangan (`Role: PETUGAS`)
* **Karakteristik & Lingkungan:** Berkeliling di koridor pasar terbuka maupun tertutup, menggunakan smartphone Android/iOS dalam kondisi jaringan seluler dinamis.
* **Kebutuhan Utama:** Antarmuka pemindai kamera yang cepat, penarikan GPS otomatis di latar belakang, dan tombol konfirmasi yang minim langkah.
* **Batasan:** Tidak memiliki hak akses untuk mengubah master data tarif, menghapus riwayat transaksi, atau mengubah poligon pasar.

### 4.2. Administrator / Kepala UPTD (`Role: ADMIN`)
* **Karakteristik & Lingkungan:** Berada di kantor operasional pasar, menggunakan komputer desktop atau laptop dengan koneksi Wi-Fi stabil.
* **Kebutuhan Utama:** Dasbor pemantauan pendapatan harian secara *live*, daftar rincian transaksi per petugas/kios, notifikasi instan ketika fraud terjadi, serta manajemen kios dan pencetakan stiker QR.

### 4.3. Pedagang Pasar (Peran Pasif)
* **Karakteristik:** Pemilik hak sewa lapak (kios/los). Memiliki stiker QR resmi yang ditempel di tiang lapak dan membayar retribusi tunai sesuai tarif resmi yang tertera.

---

## 5. Arsitektur Sistem & Spesifikasi Teknis

### 5.1. Tech Stack
* **Runtime & Framework Backend:** Node.js (CommonJS) dengan Express.js `v5.3.x`.
* **Database & ORM:** PostgreSQL di Neon Serverless melalui Prisma ORM `v7.10.x` (`@prisma/adapter-pg` & `pg.Pool`).
* **Real-time Engine:** Socket.io `v4.8.x` terhubung via *centralized event bus*.
* **Otentikasi & Keamanan:** JSON Web Token (JWT HS256 stateless), password hashing `bcrypt` (10 salt rounds), validasi request body Zod `v4.6.x`.
* **Kriptografi QR:** Node.js `crypto` (HMAC-SHA256) & pustaka `qrcode`.
* **Frontend Web:** React.js via Vite, Tailwind CSS, `html5-qrcode`, `socket.io-client`, Axios.

### 5.2. Diagram Alur Transaksi & Validasi Anti-Fraud

```mermaid
sequenceDiagram
    autonumber
    actor Petugas as Petugas Lapangan
    participant WebApp as Web Mobile (Scanner)
    participant Backend as Express.js Backend
    participant DB as PostgreSQL (Neon)
    actor Admin as Dasbor Admin (Web)

    Petugas->>WebApp: Arahkan kamera ke Stiker QR Kios
    WebApp->>WebApp: Ekstrak QR Payload & Tarik Geolocation (Lat, Long, Accuracy)
    WebApp->>Backend: POST /api/retribusi/bayar (Token, Lat, Long, Accuracy)
    
    rect rgb(240, 248, 255)
        Note over Backend: Validasi 1: Verifikasi HMAC-SHA256 Signature<br/>Validasi 2: Filter GPS Accuracy (<= 20m)<br/>Validasi 3: Geofencing Ray Casting (PiP)
    end

    alt Posisi Di Luar Pasar / Fraud Terdeteksi
        Backend-->>WebApp: 400 Bad Request (Fraud / Out of Boundary)
        Backend--)Admin: WebSocket Broadcast ('fraud_terdeteksi')
    else Posisi Valid & Sah
        Backend->>DB: Simpan Transaksi (Status: LUNAS)
        Backend-->>WebApp: 201 Created (Transaksi Berhasil)
        Backend--)Admin: WebSocket Broadcast ('transaksi_baru')
        Admin->>Admin: Update Angka & Tabel Dasbor (< 2 detik)
    end
```

---

## 6. Kebutuhan Fungsional (*Functional Requirements*)

### 6.1. Modul Autentikasi & Hak Akses (Auth & RBAC)
* **FR-AUTH-01:** Sistem menyediakan endpoint login (`POST /api/auth/login`) menggunakan kombinasi `username` dan `password`.
* **FR-AUTH-02:** Password diverifikasi menggunakan algoritma *one-way cryptographic hash* `bcrypt`.
* **FR-AUTH-03:** Sistem menerbitkan token JWT bertanda tangan digital dengan informasi `userId`, `username`, `nama`, dan `role`.
* **FR-AUTH-04:** Penanganan error login menggunakan pesan seragam (*"Username atau password salah"*) untuk mencegah peretasan *user enumeration*.
* **FR-AUTH-05:** Middleware `verifyToken` dan `authorizeRole` memblokir akses rute jika token tidak valid atau peran pengguna tidak memenuhi syarat (HTTP 401 dan 403).

### 6.2. Modul Kriptografi & Stiker QR Lapak (QR Code Engine)
* **FR-QR-01:** Sistem menyediakan endpoint pembuatan kios (`POST /api/qrcode/kios`) yang menghasilkan `kios_id`, nomor kios, lantai, dan tarif harian.
* **FR-QR-02:** Sistem menerbitkan token QR anti-pemalsuan menggunakan HMAC-SHA256:
  $$\text{Signature} = \text{HMAC-SHA256}(\text{kios\_id} \mathbin{\Vert} \text{nomor\_kios} \mathbin{\Vert} \text{lantai}, \text{QR\_SECRET\_KEY})$$
* **FR-QR-03:** Payload stiker QR dirancang dalam format:
  $$\text{Payload} = \text{kios\_id}\text{::}\text{nomor\_kios}\text{::}\text{lantai}\text{::}\text{Signature}$$
* **FR-QR-04:** Sistem menyediakan generator gambar stiker QR (`GET /api/qrcode/generate/:kios_id`) berformat PNG dengan resolusi tinggi, margin proporsional, dan label nama lapak siap cetak.
* **FR-QR-05:** Endpoint verifikasi QR (`POST /api/qrcode/verify`) memeriksa integritas token secara instan dan mengembalikan detail kios jika valid.

### 6.3. Modul Validasi Geofencing & Anti-Fraud Spasial
* **FR-GEO-01 (Ambang Batas Akurasi):** Koordinat yang dikirimkan oleh ponsel wajib memiliki tingkat ketidakpastian/akurasi $\le 20\text{ meter}$. Jika akurasi > 20 meter, transaksi ditolak untuk mencegah pemalsuan posisi atau sinyal satelit buruk.
* **FR-GEO-02 (Algoritma Ray Casting):** Sistem menguji apakah titik koordinat berada di dalam poligon batas resmi Pasar Cicalengka menggunakan komputasi *Point-in-Polygon* (PiP) murni.
* **FR-GEO-03 (Buffer Zone Toleransi):** Poligon pasar dilengkapi zona penyangga (*buffer*) sebesar $5\text{ meter}$ ke arah luar untuk mengakomodasi jitter satelit alami pada perangkat seluler.
* **FR-GEO-04 (Bypass Area Basement):** Untuk lapak di lantai basement dengan atap beton bertulang yang memblokir sinyal satelit GPS (*blind spot*), sistem mengesahkan transaksi berdasarkan integritas kriptografi HMAC QR dengan status audit tercatat.

### 6.4. Modul Pembayaran Retribusi & Riwayat Transaksi
* **FR-PAY-01:** Endpoint pembayaran (`POST /api/retribusi/bayar`) menerima `qr_token`, `latitude`, `longitude`, dan `accuracy`.
* **FR-PAY-02:** Sistem memeriksa riwayat penagihan untuk mencegah pembayaran ganda (*idempotency / double-billing*); satu kios hanya dapat berstatus lunas satu kali pada hari operasional yang sama.
* **FR-PAY-03:** Transaksi dicatat ke database dengan relasi lengkap ke `kios`, `petugas` (User), nominal tarif, koordinat GPS penagihan, status lunas, dan stempel waktu (*timestamp*).
* **FR-PAY-04:** Sistem menyediakan endpoint daftar transaksi (`GET /api/retribusi/semua`) dengan filter tanggal dan limit yang tervalidasi skema Zod.
* **FR-PAY-05:** Sistem menyediakan endpoint rekap statistik harian (`GET /api/retribusi/statistik`) yang menghitung total setoran, jumlah kios lunas, dan kios yang belum tertagih.

### 6.5. Modul Komunikasi Real-Time (WebSockets)
* **FR-WS-01:** Ketika transaksi berhasil disimpan, controller menerbitkan event ke internal event bus, yang kemudian dipancarkan oleh Socket.io sebagai event `transaksi_baru`.
* **FR-WS-02:** Ketika terjadi pelanggaran geofencing atau manipulasi token, server memancarkan event `fraud_terdeteksi` ke seluruh client admin yang terhubung beserta data koordinat anomali.
* **FR-WS-03:** Dasbor web admin menerima event tersebut dan memperbarui grafik serta daftar tabel tanpa perlu memuat ulang (*refresh*) halaman peramban.

---

## 7. Kebutuhan Non-Fungsional (*Non-Functional Requirements*)

| Kategori | Spesifikasi & Standar Kebutuhan |
| :--- | :--- |
| **Keamanan Data (Security)** | - Seluruh kata sandi di-hash menggunakan `bcrypt` (10 rounds).<br>- Token QR anti-pemalsuan dengan HMAC-SHA256 ber-secret key terisolasi di `.env`.<br>- Akses kamera dan geolokasi wajib berjalan pada protokol HTTPS (Vercel/SSL).<br>- Validasi seluruh masukan HTTP menggunakan skema Zod terpusat untuk mencegah injeksi data. |
| **Performa & Latensi** | - Latensi response API verifikasi dan pembayaran $\le 300\text{ ms}$.<br>- Komputasi *Ray Casting* poligon selesai dalam waktu $\le 5\text{ ms}$.<br>- Latensi broadcast event WebSocket ke browser pimpinan $\le 500\text{ ms}$. |
| **Ketersediaan & Keandalan** | - Koneksi database menggunakan *connection pooling* `pg.Pool` yang toleran terhadap lonjakan beban (*serverless environment*).<br>- Socket.io client dilengkapi mekanisme *auto-reconnect* otomatis bila koneksi internet terputus sementara. |
| **Kemudahan Penggunaan (Usability)** | - Web scanner mobile dirancang responsif, intuitif, dan ramah satu tangan (*single-handed operation*) untuk petugas lapangan.<br>- Tampilan dasbor pimpinan memiliki kontras visual yang jelas dengan indikator warna hijau untuk sukses dan merah untuk peringatan fraud. |

---

## 8. Skenario Batas & Penanganan Kesalahan (*Edge Cases*)

| Skenario Kasus Batas | Perilaku Sistem (*System Response*) | Kode Status HTTP |
| :--- | :--- | :--- |
| **Akurasi GPS Rendah (> 20 meter)** | Menolak transaksi dengan pesan: *"Akurasi GPS tidak memadai (akurasi > 20m). Pastikan berada di area yang terbuka."* | `400 Bad Request` |
| **Penagihan di Luar Batas Poligon** | Menolak transaksi dengan pesan: *"Penagihan ditolak: Petugas berada di luar batas area Pasar Cicalengka."* dan memancarkan event `fraud_terdeteksi`. | `400 Bad Request` |
| **Stiker QR Difotokopi / Diedit** | Menolak transaksi karena hash tanda tangan digital HMAC tidak cocok dengan kunci rahasia server. | `400 Bad Request` |
| **Pembayaran Ganda di Hari Sama** | Menolak transaksi dengan pesan: *"Retribusi untuk kios ini sudah dibayar untuk tanggal hari ini."* | `400 Bad Request` |
| **Kios di Lantai Basement** | Meloloskan validasi spasial via aturan bypass basement, namun mencatat status verifikasi kriptografi ke log audit. | `201 Created` |
| **Koneksi Internet Petugas Terputus** | Antarmuka web scanner menampilkan notifikasi peringatan jaringan dan tombol coba lagi (*retry*). | Sisi Klien / *Network Error* |

---

## 9. Struktur Data Entitas Utama (*High-Level Schema*)

```mermaid
erDiagram
    USER ||--o{ TRANSAKSI_RETRIBUSI : "mencatat"
    KIOS ||--o{ TRANSAKSI_RETRIBUSI : "ditarik"

    USER {
        int id PK
        string username UK
        string password
        string nama
        enum role "ADMIN / PETUGAS"
        datetime created_at
    }

    KIOS {
        int id PK
        string nama_pemilik
        string nomor_kios
        string blok
        enum lantai "BASEMENT / LANTAI_1 / LANTAI_2"
        decimal tarif_harian
        datetime created_at
    }

    TRANSAKSI_RETRIBUSI {
        int id PK
        int kios_id FK
        int user_id FK
        decimal nominal
        enum status "LUNAS / PENDING / GAGAL"
        float latitude
        float longitude
        float accuracy
        datetime tanggal
        datetime created_at
    }
```

---

## 10. Batasan Ruang Lingkup (*Scope Management*)

### 10.1. Fitur Dalam Cakupan MVP (*In-Scope*)
* Sistem autentikasi pengguna dengan JWT dan RBAC (Admin dan Petugas).
* Pembuatan master kios dan stiker QR bertanda tangan digital HMAC-SHA256.
* Validasi spasial geofencing poligon pasar dengan algoritma Ray Casting.
* Filter akurasi GPS dan mekanisme bypass khusus basement.
* Pencatatan transaksi retribusi harian secara digital (pembayaran tunai fisik).
* Broadcast notifikasi WebSocket instan untuk transaksi baru dan fraud.
* Dasbor pemantauan real-time dan rekapitulasi statistik harian.

### 10.2. Fitur di Luar Cakupan MVP (*Out-of-Scope / Tahap Lanjutan*)
* Integrasi *Payment Gateway* perbankan / QRIS dinamis langsung (pembayaran non-tunai bank).
* Perhitungan otomatis denda bunga kumulatif untuk pedagang yang menunggak berbulan-bulan.
* Integrasi perangkat keras *turnstile* / palang gerbang parkir pasar.
* Aplikasi mobile native (Android Java/Kotlin atau iOS Swift); sistem difokuskan pada Progressive Web App (PWA) berbasis web standar.

---
*Dokumen ini merupakan panduan resmi spesifikasi produk (PRD Master) untuk implementasi teknis, pengujian, dan penulisan laporan penelitian Tugas Akhir / Skripsi.*
