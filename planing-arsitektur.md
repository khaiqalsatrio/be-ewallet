# 📋 Rencana Kebutuhan Fitur Backend E-Wallet (NestJS + TypeORM)

Dokumen ini berisi spesifikasi kebutuhan fitur bisnis (*functional requirements*) untuk membangun sistem *E-wallet* skala produksi yang aman, lengkap, dan siap pakai.

---

## 📌 DAFTAR FITUR UTAMA
1. [Fitur 1: Manajemen Akun & Autentikasi (Auth Module)](#fitur-1-manajemen-akun--autentikasi-auth-module)
2. [Fitur 2: Manajemen Dompet & Saldo (Wallet Module)](#fitur-2-manajemen-dompet--saldo-wallet-module)
3. [Fitur 3: Transaksi Antar Pengguna (Transfer Module)](#fitur-3-transaksi-antar-pengguna-transfer-module)
4. [Fitur 4: Integrasi Top-Up & Cash-Out (Payment Gateway Module)](#fitur-4-integrasi-top-up--cash-out-payment-gateway-module)
5. [Fitur 5: Riwayat & Laporan Mutasi (Reporting Module)](#fitur-5-riwayat--laporan-mutasi-reporting-module)
6. [Fitur 6: Notifikasi Real-Time (Notification Module)](#fitur-6-notifikasi-real-time-notification-module)

---

## Fitur 1: Manajemen Akun & Autentikasi (Auth Module)
Gerbang utama untuk mengamankan identitas pengguna dan akses ke dalam aplikasi.

*   **Sub-Fitur & Alur Kerja**:
    *   **Registrasi & KYC**: Pendaftaran menggunakan Email/Nomor HP. Sistem otomatis membuat baris baru di tabel `User` sekaligus membuatkan satu dompet kosong di tabel `Wallet`.
    *   **Login Dua Lapis (Two-Layer Auth)**: Login harian menggunakan *password* menghasilkan JWT Token (Akses Aplikasi). Sedangkan verifikasi tindakan sensitif wajib menggunakan PIN 6 angka terenkripsi.
    *   **Keamanan PIN**: Mengunci akun otomatis jika pengguna salah memasukkan PIN sebanyak 3 kali berturut-turut untuk menghindari serangan *brute-force*.
*   **Entitas Database Terkait**: `User` (Menyimpan `passwordHash`, `pinHash`, `isActive`, `wrongPinAttempts`).
*   **Teknologi / Pustaka**: `Bcrypt` / `Argon2` untuk hash, `@nestjs/passport` + `passport-jwt` untuk sesi.

---

## Fitur 2: Manajemen Dompet & Saldo (Wallet Module)
Fitur inti untuk mengelola status finansial internal pengguna tanpa risiko manipulasi data.

*   **Sub-Fitur & Alur Kerja**:
    *   **Cek Saldo Real-Time**: Sistem menghitung saldo terkini secara instan dengan menjumlahkan riwayat transaksi (Kredit - Debit) dari tabel Ledger. Fitur ini dibuat *Read-Heavy* (dioptimalkan untuk pembacaan cepat).
    *   **Pembekuan Saldo (Hold Balance)**: Fitur untuk membekukan dana sementara jika akun terindikasi melakukan transaksi mencurigakan (*fraud*).
*   **Entitas Database Terkait**: `Wallet` (Menyimpan `userId`, `status`).
*   **Teknologi / Pustaka**: Database *Indexing* pada kolom `walletId` di TypeORM untuk mempercepat kalkulasi query `SUM`.

---

## Fitur 3: Transaksi Antar Pengguna (Transfer Module)
Fitur paling kritis yang membutuhkan keamanan tingkat tinggi dan jaminan data anti-selisih.

*   **Sub-Fitur & Alur Kerja**:
    *   **Transfer Sesama User**: Mengirim dana ke pengguna lain berdasarkan Nomor HP atau UUID akun tujuan.
    *   **Validasi Batas Saldo**: Memeriksa kecukupan dana pengirim sebelum transaksi ditulis ke database.
    *   **Anti-Duplikasi (Idempotency)**: Menolak permintaan transfer yang sama jika dikirim dua kali dalam waktu berdekatan akibat jaringan tidak stabil.
*   **Entitas Database Terkait**: `Ledger` (Mencatat 1 entri DEBIT untuk pengirim dan 1 entri KREDIT untuk penerima dengan `referenceId` yang sama).
*   **Teknologi / Pustaka**: `QueryRunner` TypeORM (untuk *Pessimistic Write Locking* dan Transaksi ACID), `Redis` (untuk menyimpan *Idempotency Key*).

---

## Fitur 4: Integrasi Top-Up & Cash-Out (Payment Gateway Module)
Menghubungkan ekosistem internal *E-wallet* Anda dengan sistem perbankan luar atau gerai ritel.

*   **Sub-Fitur & Alur Kerja**:
    *   **Isi Saldo (Top-Up via Virtual Account/QRIS)**: Menerima *callback/webhook* dari Payment Gateway (seperti Midtrans/Xendit) untuk otomatis mencatat Ledger KREDIT saat pengguna selesai membayar.
    *   **Tarik Tunai (Cash-Out)**: Mengurangi saldo pengguna (Ledger DEBIT) lalu mengirimkan perintah transfer dana keluar ke rekening bank pengguna via API Payment Gateway.
*   **Entitas Database Terkait**: `Ledger`, `PaymentGatewayLog` (Untuk mencatat muatan data mentah/*raw payload* dari pihak ketiga demi kebutuhan audit).
*   **Teknologi / Pustaka**: `@nestjs/axios` (HTTP Module) untuk komunikasi API, *Custom NestJS Guard* untuk memverifikasi kecocokan *Signature Key* kiriman Webhook.

---

## Fitur 5: Riwayat & Laporan Mutasi (Reporting Module)
Menyediakan transparansi data keuangan bagi pengguna untuk melacak pengeluaran mereka.

*   **Sub-Fitur & Alur Kerja**:
    *   **Filter Riwayat Transaksi**: Menampilkan daftar transaksi berdasarkan rentang tanggal, jenis transaksi (Masuk/Keluar), atau status.
    *   **Unduh Mutasi (E-Statement)**: Menghasilkan file PDF ringkasan transaksi bulanan yang dikirim langsung ke email pengguna.
*   **Entitas Database Terkait**: `Ledger` (Hanya dibaca menggunakan koneksi database *Read Replica* agar tidak membebani database utama).
*   **Teknologi / Pustaka**: `pdfkit` / `puppeteer` untuk pembuatan dokumen PDF secara asinkronus.

---

## Fitur 6: Notifikasi Real-Time (Notification Module)
Memberikan umpan balik instan kepada pengguna setiap kali ada aktivitas keuangan yang terjadi pada akun mereka.

*   **Sub-Fitur & Alur Kerja**:
    *   **Push Notification Saldo Masuk**: Mengirimkan notifikasi ke aplikasi ponsel penerima sesaat setelah transaksi transfer dinyatakan sukses oleh sistem database.
    *   **Email Kuitansi**: Mengirimkan bukti transfer resmi ke email pengirim secara otomatis di latar belakang.
*   **Entitas Database Terkait**: Fitur ini tidak menulis ke database inti, melainkan membaca data dari antrean pesan (*message queue*).
*   **Teknologi / Pustaka**: `@nestjs/microservices` terhubung dengan **RabbitMQ** atau **Apache Kafka** untuk memproses antrean notifikasi secara asinkronus, serta *Firebase Cloud Messaging* (FCM) untuk push notification.
