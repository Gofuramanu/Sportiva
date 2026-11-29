# 01_Data_Flow — Diagram Alur Request–Response (Entitas: `Products`)

**Proyek:** Sportiva (Platform E-Commerce Perlengkapan Olahraga Yogyakarta)  
**Mata Kuliah:** Aplikasi Web (`INF60285`) — Program Studi Teknologi Informasi S1, Rombel K, UNY  
**Penyusun (Kelompok 06):**
- Muhammad Ghafur Amanu Putra Wardana (`NIM: 24051130103`)
- Franciscus Xaverius Krisna Aji Sigit
- Nadinda Shakila

---

## 1. Diagram Alur Data End-to-End

```mermaid
flowchart LR
    UI["UI React (ProductManagementPage / ProductFormModal / ProductTable)"]
    API["API Client (frontend/src/services/api.js)\nInjeksi JWT Bearer & Query Params"]
    AUTH["Auth Middleware (authenticate + authorizeRoles)\nVerifikasi JWT & Role Admin/Seller"]
    VAL["Server Validation (productController.js)\nCek Wajib, Panjang Nama, Harga > 0, Stok >= 0"]
    BIZ["Business Logic\nCek Kepemilikan (seller_id), Kategori Aktif,\nTransisi Status (archived !=> active)"]
    DB[("Database Sequelize\nTransaksi Atomik (commit / rollback)")]
    RES["HTTP Response JSON Seragam\n200/201 {data, message} | 4xx/5xx {error}"]
    STATE["UI State & Feedback\nLoading / Empty / Inline 422 / Toast + Retry / Success Refetch"]

    UI --> API --> AUTH --> VAL --> BIZ --> DB --> RES --> STATE
    AUTH -. "401 / 403" .-> RES
    VAL -. "422 VALIDATION_ERROR" .-> RES
    BIZ -. "404 / 409 CONFLICT" .-> RES
    DB -. "Rollback 500" .-> RES
```

---

## 2. Pemetaan Tahap Alur Data (Contoh Aksi: `POST /api/v1/products` & `PATCH /api/v1/products/{id}`)

| Tahap | Jalur Teknis di Kode | Pemeriksaan yang Dilakukan |
| :--- | :--- | :--- |
| **1. Request** | `frontend/src/services/api.js` $\rightarrow$ `productRoutes.js` | Mengirim metode HTTP (`POST`/`GET`/`PATCH`/`DELETE`), header `Authorization: Bearer <token>`, payload JSON atau URL query (`?q=&category=&status=&sort=&order=&page=&limit=`). |
| **2. Authentication & RBAC** | `backend/src/middlewares/authMiddleware.js` | Memverifikasi tanda tangan JWT HS256 (`401 UNAUTHORIZED` jika kosong/tidak valid) dan memeriksa role `Admin` atau `Seller` (`403 FORBIDDEN` jika `Customer` atau bukan pemilik `seller_id`). |
| **3. Validation** | `validateProductInput()` di `productController.js` | Memeriksa `name` ($\ge 3$ karakter), `price` ($> 0$), `stock` (integer $\ge 0$), `category_id` (integer positif), dan `status` (`active|draft|archived`). Gagal $\rightarrow$ `422 VALIDATION_ERROR` + `error.fields`. |
| **4. Business Logic** | `productController.js` (`createProduct` / `updateProduct`) | Memastikan `Category` ada dan `status === 'active'` (`409 BUSINESS_RULE`), serta melarang transisi langsung `archived` $\rightarrow$ `active` (`409 CONFLICT`). |
| **5. Database (Atomik)** | `sequelize.transaction()` + `Product` & `Category` | Seluruh operasi tulis berjalan di dalam transaksi atomik (`await t.commit()` jika sukses, `await t.rollback()` bila gagal agar tidak ada perubahan parsial). |
| **6. Response & UI State** | `ApiError` + `ProductManagementPage.jsx` | Mengembalikan `{ data, message }` (`200`/`201`) atau `{ error: { code, message, fields } }` (`4xx`/`5xx`). UI memisahkan pesan *inline* (`422`), *floating toast* + **Coba Lagi** (`401`/`403`/`404`/`409`/`500`), *skeleton loading*, *empty state*, dan *auto-refetch*. |
