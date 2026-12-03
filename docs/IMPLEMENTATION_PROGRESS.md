# IMPLEMENTATION PROGRESS — ADMIN SEMBAKOPLUS

## Audit Koin dan Akses LAN — 3 Desember 2026

- Modul admin dapat mengelola aturan koin, reward, transaksi, dan pemberian koin. Ini belum membuktikan pengalaman customer untuk melihat riwayat atau menukar reward sudah lengkap.
- Checkout memakai nilai koin untuk diskon, minimum/maksimum, dan pembatasan kombinasi voucher. Label perlu menjelaskan bahwa estimasi rupiah bukan uang tunai dan jumlah maksimum penukaran perlu terlihat.
- Vite admin tetap bind `0.0.0.0:5174` untuk pengujian HP di LAN. Pertahankan selama tes LAN; setelah selesai, kembalikan ke loopback dan hapus origin LAN dari CORS.


## Tampilan Bukti Foto Pesanan Selesai — 3 Desember 2026

- Detail pesanan menampilkan preview foto bukti pengantaran yang diunggah kurir, dengan tautan untuk membuka foto lebih besar.
- Preview memakai signed URL admin dari resource detail; file tetap tersimpan privat dan URL kedaluwarsa sesuai kebijakan backend.
- Upload manual oleh admin tetap tersedia sebagai fallback. Pengiriman FormData kini membiarkan browser/Axios mengatur multipart boundary otomatis.
- Verifikasi source dan build admin lint/build/git diff --check PASS. Tampilan detail dengan data akun admin belum diuji browser E2E.


## Update Alur Penugasan Kurir — 2 Desember 2026

- Pada daftar pesanan, kontrol kurir kini membuka detail pesanan; memilih nama kurir tidak langsung membuat penugasan.
- Penugasan baru dikirim setelah admin menekan **Dispatch & Tugaskan Kurir** pada modal detail. Petunjuk di modal menjelaskan bahwa tugas baru diteruskan ke kurir setelah dispatch.
- Jika pesanan sudah memiliki penugasan yang masih aktif, pilihan kurir dan tombol dispatch dinonaktifkan untuk mencegah penugasan ganda; tombol menampilkan status **Kurir Sudah Ditugaskan**.
- Pemeriksaan penugasan aktif mencakup data `courier_assignments` maupun `courier_assignment`, dan status terminal `completed`, `failed`, atau `cancelled` tidak dianggap aktif.
- File terkait: `src/pages/orders/OrdersList.jsx`, `src/pages/orders/OrdersList.css`, `src/pages/orders/OrderDetailModal.jsx`, dan `src/pages/orders/OrderDetailModal.css`.
- Verifikasi lint/build dan browser E2E khusus perubahan ini belum dijalankan.

## Profil Kurir — Pengaturan Terhubung Backend — 2 Desember 2026

- **Suara Notifikasi Masuk** kini punya layar khusus mengikuti rancangan: volume 0–100%, getar, tiga pilihan pola nada, tombol tes, dan simpan. Preferensi baru disimpan pada profil kurir di backend; notifikasi tugas memakai pilihan tersimpan.
- Nada dibuat melalui Web Audio saat Driver PWA aktif; getar memakai Vibration API jika didukung perangkat/browser. Ini bukan push notification/background service dan bukan audio ringtone asli perangkat.
- Status penerimaan order pada driver kini berupa layar khusus mengikuti rancangan: **Online Aktif**, **Istirahat 30 Menit**, dan **Offline/Selesai Shift**, dengan tombol simpan.
- Backend menyimpan status mode dan waktu akhir istirahat. Setelah 30 menit status istirahat otomatis kembali aktif pada pembacaan status atau saat order baru akan ditugaskan; kurir istirahat/offline tidak bisa menerima penugasan baru. Order yang sudah ditugaskan tetap berjalan.
- Mode shift tidak dijadwalkan otomatis pada jam 06:00–14:00 karena data jadwal shift kurir belum tersedia; mode Offline tetap berlaku sampai kurir mengaktifkan kembali.
- Tes backend terkait courier/assignment/support **PASS** (21 tes, 172 assertion) menggunakan PHP 8.4.12; PHP default 8.3.26 tidak memenuhi persyaratan Composer. Driver lint/build, admin lint/build, Pint, dan `git diff --check` **PASS**; build masih memberi peringatan chunk >500 kB. Browser E2E belum dijalankan.
- Driver PWA (`E:\Magang\sembakoplus`): profil kurir kini memuat toggle **Status Terima Order**, pilihan volume **Senyap/Pelan/Sedang/Kencang**, dan tautan WhatsApp **Kasir/Admin Toko**.
- Backend (`E:\Magang\project-pertama\sembakoplus`): preferensi kurir tersimpan pada akun melalui `GET/PATCH /courier/preferences`; assignment baru ditolak dengan HTTP 409 ketika kurir menonaktifkan penerimaan order. `GET /admin/couriers` juga menyertakan status tersebut.
- Suara tugas baru memakai volume tersimpan dan pemeriksaan tugas berkala setiap 30 detik saat halaman driver terbuka. Ini bukan push notification/background service; browser perlu tetap menjalankan PWA. Mengubah volume di profil memainkan nada singkat sebagai preview.
- Pengaturan Toko mengelola daftar nama dan nomor kasir/admin untuk kurir. Daftar ini dimuat Driver PWA melalui `GET /courier/contacts` yang mensyaratkan autentikasi role `courier`; endpoint publik `GET /support/contact` hanya mengirim kontak CS pelanggan dan tidak membocorkan nomor internal.
- Daftar kontak disimpan pada kolom `courier_contacts`; nomor legacy `courier_whatsapp_number` tetap didukung sebagai fallback. Jalankan `php artisan migrate` pada backend sebelum memakai fitur di database aplikasi.
- Verifikasi terbaru: backend `AdminOrderTest`, `CourierDeliveryTest`, dan `HelpAndSupportTest` **PASS** (21 tes, 172 assertion) dengan PHP 8.4.12; lint/build admin dan Driver PWA **PASS**; Pint dan `git diff --check` **PASS**. Build masih menampilkan peringatan ukuran chunk >500 kB; Browser E2E dengan database live belum dilakukan.

## Update Form Produk — 1 Desember 2026

- `src/pages/produk/ProductFormModal.jsx` dan `ProductFormModal.css`: modal tambah/edit dirapikan mengikuti struktur Figma, dengan field dua kolom, thumbnail/fallback gambar, metadata saat edit, pilihan varian berbentuk chip, serta layout responsif.
- Form mengedit SKU, ukuran/satuan, harga, diskon, stok, dan status untuk varian yang dipilih; varian dapat ditambah/dihapus dan ditetapkan sebagai varian utama.
- `src/pages/produk/ProdukList.jsx`: pemetaan dan pengiriman tetap menggunakan kontrak produk `variants[]`; saat edit semua varian yang sudah ada dipertahankan dan diskon diproses per varian. SKU yang tidak berubah tidak dikirim ulang agar validasi unique backend tidak menolak SKU milik varian tersebut.
- Stok awal produk baru dikirim bersama pembuatan varian. Penyesuaian stok produk yang sudah ada dikirim melalui endpoint mutasi stok supaya perubahan masuk ke ledger stok.
- Kontrol label/banner produk dan ambang stok yang dapat dikonfigurasi tidak ditambahkan karena kontrak API produk belum menyediakannya. Indikator stok menipis menampilkan batas 5 unit yang saat ini digunakan UI katalog.
- Verifikasi: `npm run lint`, `npm run build`, dan `git diff --check` **PASS**. Build masih memberi peringatan chunk JavaScript di atas 500 kB. Simpan/edit belum diverifikasi melalui browser/API E2E.
- **Gambar katalog**: frontend menggunakan `image_url` dari API; backend membentuk URL dari disk `public`. File gambar terlihat ada di `storage/app/public/products`, tetapi saat diperiksa `public/storage` belum ada. Disarankan menjalankan `php artisan storage:link` dari root backend; perintah belum dijalankan oleh sesi ini dan pemuatan gambar setelahnya belum diverifikasi di browser.

## Catatan Pengerjaan — 1 Desember 2026

### Waktu Banner dan Voucher
- Input `datetime-local` mengirim waktu lokal tanpa zona; Laravel menggunakan UTC. Konversi frontend menyebabkan waktu tersimpan/tampil bergeser.
- `src/pages/banner/BannerList.jsx` dan `src/pages/promo/PromoList.jsx` dikonversi: waktu lokal dikirim sebagai ISO UTC, dan timestamp dari API dikonversi kembali ke waktu lokal browser.
- Tampilan mengikuti timezone komputer admin; database/backend tetap UTC. Untuk waktu WIB, browser/perangkat harus menggunakan Asia/Jakarta.
- `npm run lint`, `npm run build`, `git diff --check` **PASS**. Build memberi warning ukuran chunk >500 kB.
- Backend `BannerRequest.php` dan `VoucherRequest.php` PHP lint **PASS**; `php artisan optimize:clear` **PASS**.
- Belum ada uji simpan/edit banner atau voucher lewat browser maupun verifikasi database/API readback; perubahan timezone berstatus belum E2E.

### Admin Kurir
- Halaman admin order sudah mengambil daftar kurir (`GET /admin/couriers`) dan memuat assignment kurir. Backend menyediakan endpoint assign courier.
- Belum diverifikasi melalui browser/API bahwa tombol assign benar-benar membuat assignment dan tugas muncul pada sesi kurir.

---

## Update Pengerjaan — 30 November 2026

### Perbaikan Produk & Diskon

- Root cause: input HTML `datetime-local` mengirim waktu lokal browser tanpa timezone, sementara Laravel menggunakan UTC. Jam banner/voucher bergeser saat disimpan/dibaca.
- `BannerList.jsx` dan `PromoList.jsx` sekarang mengubah input lokal ke ISO UTC melalui `toISOString()` sebelum mengirim `start_at`/`end_at`. API timestamps UTC dikonversi kembali ke lokal saat mengisi input.
- Jam yang ditampilkan mengikuti timezone komputer admin; storage dan perbandingan backend tetap konsisten di UTC. Indonesia WIB jadi tampilan UTC+7 bila browser disetel WIB.
- Verifikasi admin lint/build/diff-check **PASS**. Backend FormRequest syntax dan `php artisan optimize:clear` **PASS**.
- Belum ada browser E2E simpan/edit terverifikasi.

---


## Update Pengerjaan — 30 November 2026

### Perbaikan Produk & Diskon

- `src/pages/produk/ProdukList.jsx`: saat edit produk, UI membaca diskon lama varian terpilih. Simpan harga diskon kosong menghapus diskon lama; memasukkan harga diskon valid membuat diskon baru. Data produk/varian tidak dihapus.
- Frontend tidak lagi mengirim header `Content-Type: multipart/form-data` secara manual saat submit `FormData` produk; browser/Axios membentuk boundary.
- Build terbaru: `npm run lint` **PASS**, `npm run build` **PASS** (`2894 modules transformed`), `git diff --check` **PASS**.
- Belum dilakukan uji browser pasca perubahan untuk skenario simpan harga diskon kosong. Tandai **belum terverifikasi E2E** sampai nilai database dan tampilan customer diperiksa.

### Pemeriksaan SKU & Slug Backend

- Validasi backend `StoreProductRequest`/`UpdateProductRequest` menolak SKU varian yang sudah dipakai sebagai HTTP `422`; SKU duplikat tidak lagi menimbulkan SQL `1062` mentah.
- Generator slug backend mengecek record soft-deleted, mencegah error unique index saat nama produk dipakai ulang.
- Bukti sesi: uji SKU duplikat menghasilkan HTTP `422` dengan pesan `variants.0.sku has already been taken`; PHP lint pass.

### Login & Cakupan CRUD Admin

- Login admin memakai `POST /auth/login`, pemeriksaan role admin pada UI, profil `GET /profile`, logout `POST /auth/logout`.
- Pengelolaan akun pada Pengaturan: daftar (`GET /admin/admins`), tambah (`POST /admin/admins`), aktif/nonaktif (`PATCH /admin/admins/{id}`). Edit nama/email/HP dan hapus akun belum tersedia pada UI.
- Status operasional saat pengecekan: backend `127.0.0.1:8000/api/v1/home`, customer `127.0.0.1:5173/masuk`, admin `127.0.0.1:5174/login` masing-masing merespons HTTP `200`.
- Testing semua tombol dengan browser belum dilakukan. Jangan menandai CRUD modul lulus hanya dari adanya route atau status HTTP halaman.

---

Dokumen ini mencatat hasil analisis repository Admin Dashboard (`D:\projek magang\admin-sembakoplus`) terhadap spesifikasi sistem dan status penyambungan ke backend Laravel (`C:\laragon\www\sembakoplus`).

Terakhir diperbarui: **29 November 2026**. Seluruh status pengujian historis harus dibedakan dari verifikasi terbaru pada sesi ini.

---

## Update Pengerjaan — 29 November 2026

### Fitur yang Diselesaikan

1. **Halaman Manajemen Pelanggan (`/pelanggan`)**:
   - File baru: `src/pages/pelanggan/CustomerList.jsx`, `src/pages/pelanggan/CustomerDetailModal.jsx`, `src/pages/pelanggan/CustomerList.css`.
   - File diubah: `src/layouts/menu.js` (menambah menu `Pelanggan`), `src/App.jsx` (menambah route `/pelanggan`).
   - Fitur: daftar pelanggan terpaginasi (`GET /admin/users?role=customer`), pencarian nama/email/HP, filter status `Semua / Aktif / Nonaktif`, modal detail (`GET /admin/users/{id}` memuat riwayat pesanan, voucher, saldo & mutasi koin, serta jumlah sesi token aktif), toggle aktif/nonaktif akun (`PATCH /admin/users/{id}`), dan pencabutan seluruh sesi token (`POST /admin/users/{id}/revoke-sessions`).
2. **Unggah Bukti Pengantaran Manual oleh Admin**:
   - File diubah: `src/pages/orders/OrdersList.jsx`, `src/pages/orders/OrderDetailModal.jsx`.
   - Fitur: form unggah foto bukti (`photo`, `recipient_name`, `notes`) ke `POST /admin/orders/{id}/delivery-confirmation` ketika pesanan memiliki assignment kurir, lalu me-refresh detail & daftar pesanan.

3. **Refund Pembayaran Pesanan**:
   - File diubah: `src/pages/orders/OrdersList.jsx`, `src/pages/orders/OrderDetailModal.jsx`.
   - Fitur: panel refund penuh/parsial pada detail pesanan berstatus `paid`/`partially_refunded` dengan `Idempotency-Key`, opsi restock saat full refund, dan daftar riwayat refund.
4. **Rekonsiliasi Setoran Tunai COD (`/rekonsiliasi-cod`)**:
   - File baru: `src/pages/cod/CodReconciliation.jsx`.
   - File diubah: `src/layouts/menu.js`, `src/App.jsx`.
   - Fitur: ringkasan belum disetor/sudah disetor/selisih, filter status, dan form catat setoran (`POST /admin/cod-reconciliations/{confirmationId}/settle`).
5. **Manajemen Akun Admin & Broadcast Notifikasi In-App**:
   - File baru: `src/pages/pengaturan/AdminAndBroadcastSection.jsx`.
   - File diubah: `src/pages/pengaturan/TokoSettings.jsx`.
   - Fitur: daftar/tambah/nonaktifkan akun admin (`GET/POST /admin/admins`, `PATCH /admin/admins/{id}`) dan broadcast notifikasi (`POST /admin/notifications/broadcast`).

### Verifikasi Terbaru (29 November 2026)

- `npm run lint` (`eslint .`): **PASS** (0 errors, 0 warnings).
- `npm run build` (`vite build`): **PASS** (`2894 modules transformed`, `691ms`).
- Backend PHPUnit (`sembakoplus`): **123 passed, 801 assertions, 0 failures** (`11909 ms`).
- Live Browser E2E (`http://127.0.0.1:5174`): `/login`, `/`, `/pelanggan` (+ modal detail), `/rekonsiliasi-cod`, `/pesanan`, dan `/pengaturan` lolos tanpa console error.

### Fitur Masih Belum / Sebagian

- **Settlement/withdrawal internal (P1.2)**: `WithdrawModal.jsx` tetap informasional sambil menunggu kebijakan bisnis (pencairan dana lewat dashboard Midtrans).
- **Push FCM/VAPID (P1.6)**: broadcast in-app aktif; notifikasi push keluar perangkat menunggu kredensial FCM/VAPID.

---

## 1. Ringkasan Arsitektur & Konfigurasi

- **Stack**: React 19, Vite 8 (`vite.config.js` berjalan pada port `5174` agar terpisah dari port `5173` Customer/Driver PWA), Lucide React, Recharts, Axios.
- **HTTP Client (`src/services/api.js`)**:
  - `baseURL`: `import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'` dengan header `Accept: application/json`.
  - Penyimpanan token Sanctum pada `localStorage` (`sembakoplus.admin.token` & `sembakoplus.admin.user`).
  - Auto-handle respons `401 Unauthorized`: menghapus sesi lokal dan mengarahkan ke `/login`.
  - Helper `isAdminUser(user)` membaca array `roles` Spatie (`user.roles.includes('admin')`) maupun fallback `user.role === 'admin'`, serta helper `extractApiError` untuk mengekstrak pesan validasi `422` Laravel.
- **Sinkronisasi Backend Laravel (`sembakoplus`)**:
  - `config/cors.php` menambahkan default origin `http://localhost:5174,http://127.0.0.1:5174`.
  - `StoreCategoryRequest`, `UpdateCategoryRequest`, `CategoryResource` mendukung field `description`, serta `AdminCategoryController::uniqueSlug` memakai `Category::withTrashed()` untuk menghindari duplikasi `slug` saat membuat ulang kategori yang pernah dihapus lunak.
  - `AdminOrderController::index` memuat relasi `courierAssignments.courier` dan mendukung `per_page` (`1..100`), diekspos sebagai `courier_assignment` pada `OrderResource`.

---

## 2. Status Integrasi Per Modul Admin

| Rute & File UI | Cakupan MD v2.4 | Endpoint Laravel Terhubung | Status |
|---|---|---|---|
| `/login` (`src/pages/auth/AdminLogin.jsx`, `src/App.jsx`, `src/components/SidebarProfile.jsx`) | Auth admin & guard role `admin` | `POST /auth/login`, `GET /profile`, `POST /auth/logout` | ✅ Terhubung & terverifikasi (array `roles` Spatie) |
| `/` (`src/pages/dashboard/Dashboard.jsx`, `SalesChart.jsx`, `RecentOrders.jsx`, `ContentStatus.jsx`) | Ringkasan dashboard operasional & tren 7 hari | `GET /admin/dashboard`, `GET /admin/reports/sales`, `GET /admin/orders?per_page=5`, `GET /admin/banners`, `GET /admin/vouchers`, `GET /admin/products?per_page=1` | ✅ Terhubung & terverifikasi |
| `/banner` (`src/pages/banner/BannerList.jsx`, `BannerForm.jsx`) | Banner beranda & unggah gambar | `GET/POST/DELETE /admin/banners`, `POST /admin/banners/{id}` (`_method=PATCH` multipart) | ✅ Terhubung |
| `/kategori` (`src/pages/kategori/CategoryManagement.jsx`, `CategoryFormModal.jsx`) | Kategori produk (`name`, `description`, `sort_order`, `is_active`) | `GET/POST/PATCH/DELETE /admin/categories` | ✅ Terhubung & CRUD MySQL diverifikasi |
| `/produk` (`src/pages/produk/ProdukList.jsx`, `ProductFormModal.jsx`) | Katalog produk, harga coret/diskon, stok varian | `GET/POST/DELETE /admin/products`, `POST /admin/products/{id}` (`_method=PATCH` multipart), `GET /admin/categories`, `GET/POST/DELETE /admin/discounts`, `POST /admin/product-variants/{id}/stock` | ✅ Terhubung |
| `/promo` (`src/pages/promo/PromoList.jsx`, `PromoForm.jsx`, `FlashSalePanel.jsx`) | Promo voucher, aturan distribusi, assign customer & diskon produk | `GET/POST/PATCH/DELETE /admin/vouchers`, `POST/DELETE /admin/vouchers/{id}/distribution-rules`, `POST /admin/vouchers/{id}/assign-customers`, `GET /admin/users?role=customer`, `GET /admin/voucher-usages`, `GET/POST/DELETE /admin/discounts` | ✅ Terhubung |
| `/pesanan` (`src/pages/orders/OrdersList.jsx`, `OrderDetailModal.jsx`, `ordersData.js`) | Daftar pesanan, detail, assign kurir, ubah status, konfirmasi bayar, verifikasi struk, foto bukti & cetak struk gudang | `GET /admin/orders`, `GET /admin/orders/{id}`, `GET /admin/couriers`, `POST /admin/orders/{id}/assign-courier`, `PATCH /admin/orders/{id}/status`, `POST /admin/orders/{id}/payment/confirm`, `GET /admin/receipts/{invoiceNumber}/verify` | ✅ Terhubung |
| `/ongkir` (`src/pages/ongkir/ShippingZones.jsx`, `ShippingZoneFormModal.jsx`) | Tarif bertingkat KM/meter & aturan gratis ongkir | `GET /admin/shipping-settings`, `GET /admin/shipping-rate-types`, `GET/POST/PATCH/DELETE /admin/shipping-rates`, `GET/POST/DELETE /admin/free-shipping-rules` | ✅ Terhubung |
| `/jam-kurir` (`src/pages/jam-kurir/CourierSchedule.jsx`, `CourierSlotFormModal.jsx`) | Slot jadwal antar bertanggal (`after:today`), kuota & manajemen akun kurir | `GET/POST/PATCH/DELETE /admin/delivery-schedules`, `GET /admin/settings`, `GET /admin/couriers`, `POST /admin/users`, `PATCH /admin/users/{id}` | ✅ Terhubung |
| `/poin` (`src/pages/poin/PointsRewards.jsx`, `RewardFormModal.jsx`) | Katalog reward, pengaturan koin, riwayat & grant koin customer | `GET/POST/PATCH/DELETE /admin/rewards`, `GET/PUT /admin/coin-settings`, `GET /admin/coin-transactions`, `POST /admin/customers/{id}/coins/grant` | ✅ Terhubung |
| `/laporan` (`src/pages/laporan/ReportsPage.jsx`, `WithdrawModal.jsx`, `reportData.js`) | Laporan penjualan, produk terlaris, pemakaian promo/koin, stok & audit log | `GET /admin/reports`, `GET /admin/inventory`, `GET /admin/audit-logs` | ✅ Terhubung (`WithdrawModal` bersifat informasional — settlement di luar API v2.4) |
| `/pengaturan` (`src/pages/pengaturan/TokoSettings.jsx`) | Pengaturan toko, pengiriman, support WhatsApp, struk, FAQ & dokumen legal | `GET/PUT /admin/store-settings`, `/admin/shipping-settings`, `/admin/support-settings`, `/admin/receipt-settings`, `/admin/settings`, `GET/POST/DELETE /admin/help/faqs`, `GET/POST /admin/legal-documents` | ✅ Terhubung |

---

## 3. Hasil Verifikasi (26 November 2026)

1. **ESLint (`admin-sembakoplus`)**: `npm run lint` (`eslint .`) — **PASS** (`0 errors, 0 warnings`).
2. **Production Build (`admin-sembakoplus`)**: `npm run build` (`vite build`) — **PASS** (`2889 modules transformed`, selesai dalam `411ms`).
3. **Backend Code Style & Test (`sembakoplus`)**:
   - `.\vendor\bin\pint --dirty --format agent` — **PASS**.
   - `php artisan test` — **111 passed, 719 assertions, 0 failed** (`8933 ms`).
4. **Live HTTP E2E Smoke Test (`http://127.0.0.1:8000/api/v1` -> MySQL `sembakoplus_v2`)**:
   - CORS Preflight (`Origin: http://localhost:5174`): `204` (`Access-Control-Allow-Origin: http://localhost:5174`).
   - Auth login admin (`admin@sembakogo.id`): `roles: ["admin"]`; login non-admin (`budi@sembakogo.id`): `roles: ["customer"]` (`has_admin=False`).
   - CRUD `POST/PATCH/DELETE /admin/categories` termasuk field `description` & slug reuse guard pasca soft-delete: **OK**.
   - `GET /admin/orders?per_page=10`: mengembalikan `5` pesanan dengan field `courier_assignment` aktif pada pesanan terkait, serta `GET /admin/orders/{id}` memuat detail item.
   - Seluruh 28 endpoint `GET` (`/profile`, `/admin/dashboard`, `/admin/banners`, `/admin/categories`, `/admin/products`, `/admin/discounts`, `/admin/vouchers`, `/admin/voucher-usages`, `/admin/couriers`, `/admin/users?role=customer`, `/admin/shipping-settings`, `/admin/shipping-rate-types`, `/admin/shipping-rates`, `/admin/free-shipping-rules`, `/admin/delivery-schedules`, `/admin/settings`, `/admin/rewards`, `/admin/coin-settings`, `/admin/coin-transactions`, `/admin/reports`, `/admin/reports/sales`, `/admin/inventory`, `/admin/store-settings`, `/admin/support-settings`, `/admin/receipt-settings`, `/admin/help/faqs`, `/admin/legal-documents`, `/admin/audit-logs`) merespons **200 OK**.

---

## 4. Verifikasi Terbaru (27 November 2026)

- `npm install`: berhasil; 213 package dipasang, audit melaporkan 0 vulnerabilities.
- `npm run lint`: berhasil.
- `npm run build`: berhasil; 2889 modules ditransformasi.
- `git diff --check`: berhasil.
- Admin Vite di-bind ke IPv4 `127.0.0.1:5174`; `/` dan `/login` merespons HTTP 200.
- API client memakai default `http://127.0.0.1:8000/api/v1` (dapat ditimpa oleh `VITE_API_BASE_URL`).
- Backend route discovery menemukan 108 route di `/api/v1/admin`; route login/profile juga terdaftar.
- Login admin dan operasi CRUD belum diuji pada sesi ini karena tidak memakai/menebak kredensial akun. Tes backend PHPUnit saat ini terblokir oleh driver SQLite PHP CLI yang tidak tersedia.

## 5. Batasan & Prasyarat Lingkungan

- `WithdrawModal.jsx` hanya informasional; backend tidak menyediakan endpoint settlement/withdraw.
- Go-live memerlukan `VITE_API_BASE_URL` HTTPS, konfigurasi Midtrans, dan konfigurasi routing provider.

## 6. Handoff Gap — Jangan Keluar dari Rancangan v2.4

Dokumen sumber dan gap lintas repository: `C:\\laragon\\www\\sembakoplus\\docs\\IMPLEMENTATION_PROGRESS.md`, bagian **HANDOFF GAP AKTUAL**. Baca bagian itu sebelum menambah endpoint atau UI.

### Belum lengkap / belum terintegrasi

- Google Login/Register: backend `/auth/google` tersedia; GIS frontend belum mengirim ID token.
- Refund/pembatalan admin setelah pembayaran: belum ada kebijakan final, endpoint, ledger, atau UI. Tunggu keputusan pemilik sebelum implementasi.
- Settlement/withdrawal: modal saat ini informasional saja; jangan membuat transaksi dummy.
- Manajemen customer umum dan manajemen role/permission admin: belum tersedia sebagai halaman lengkap.
- Upload bukti pengantaran manual admin: route backend ada, UI upload belum lengkap.
- Broadcast/push notification, FCM device lifecycle, dan rekonsiliasi COD: belum lengkap.
- Payment QRIS dan email: API/kode ada, tetapi sandbox Midtrans, webhook publik, SMTP/queue belum terbukti end-to-end.
- OSRM production + geocoding/peta Leaflet: belum siap; local Haversine bukan konfigurasi production.
- Customer alamat: city options masih statis, belum Leaflet marker/geocoding seperti rancangan.
- Backup/restore, HTTPS deployment, scheduler/queue supervision, health checks, dan monitoring belum dibuktikan.

### Urutan penerus

1. Verifikasi baseline backend/API dan baca rancangan v2.4.
2. Selesaikan integrasi Google OAuth customer.
3. Selesaikan SMTP/reset-password end-to-end.
4. Siapkan OSRM/geocoding/HTTPS; implementasikan peta alamat mengikuti rancangan.
5. Uji Midtrans sandbox dan webhook idempotent.
6. Minta keputusan tertulis untuk refund, retensi data, settlement internal.
7. Lanjutkan customer management, RBAC, push, COD reconciliation, lalu browser E2E.

### Batas desain wajib

- Harga, stok, total, ongkir, voucher, koin, order/payment status tetap bersumber dari backend.
- Peta memakai Leaflet + OpenStreetMap + provider geocoding terpilih + OSRM self-hosted; jangan mengganti dengan Google Maps API berbayar.
- Tidak ada GPS courier real-time; customer melihat timeline status.
- Foto bukti pengantaran hanya untuk admin berwenang.
- Jangan membuat refund/settlement/PPN/master wilayah tanpa keputusan dan kontrak rancangan.
- Lint/build bukan bukti browser E2E atau transaksi production.

- **Pencairan Dana (`WithdrawModal.jsx`)**: MD v2.4 tidak menyediakan endpoint settlement/withdraw dana di API backend (settlement dilakukan lewat dashboard payment gateway Midtrans / rekening bank operasional). Modal menampilkan catatan batas cakupan tersebut secara eksplisit tanpa simulasi transaksi palsu.
- **Layanan Eksternal Produksi**: Sebelum go-live, pastikan konfigurasi backend produksi mengisi `ROUTING_PROVIDER=osrm` + `OSRM_BASE_URL`, kunci `MIDTRANS_*`, dan `VITE_API_BASE_URL` di build frontend admin mengarah ke host API HTTPS produksi.
