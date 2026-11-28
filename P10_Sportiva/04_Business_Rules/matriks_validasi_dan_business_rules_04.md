# 04_Business_Rules — Matriks Validasi, Aturan Domain, dan Status Flow

---

## 1. Matriks Validasi Input (Server-Side Gate — `HTTP 422`)

| Field | Aturan / Kondisi Valid | Respons Jika Tidak Valid | Feedback UI (`ProductFormModal.jsx`) |
| :--- | :--- | :--- | :--- |
| `name` | Wajib diisi pada `POST`, tipe string, panjang minimal 3 karakter setelah `trim()`. | `422 VALIDATION_ERROR`, `fields.name`: `"Nama minimal 3 karakter"` | Pesan peringatan merah *inline* di bawah input **Nama Produk**. |
| `category_id` | Wajib diisi pada `POST`, bilangan bulat positif $> 0$. | `422 VALIDATION_ERROR`, `fields.category_id`: `"Kategori wajib diisi"` | Pesan merah *inline* di bawah dropdown **Kategori**. |
| `price` | Wajib diisi pada `POST`, tipe numerik $> 0$. | `422 VALIDATION_ERROR`, `fields.price`: `"Harga harus > 0"` | Pesan merah *inline* di bawah input **Harga (Rp)**. |
| `stock` | Opsional (default `0`), bila diisi harus integer $\ge 0$. | `422 VALIDATION_ERROR`, `fields.stock`: `"Stok tidak boleh negatif"` | Pesan merah *inline* di bawah input **Stok Unit**. |
| `status` | Jika dikirim harus salah satu dari `active`, `draft`, `archived`. | `422 VALIDATION_ERROR`, `fields.status`: `"Status harus bernilai active, draft, atau archived"` | Pesan merah *inline* di bawah dropdown **Status Katalog**. |
| Field Terbatas (`id`, `seller_id`) | Tidak boleh diubah dari *request body* `PATCH`. | Diabaikan oleh *whitelist* `allowedUpdates` di `productController.js`. | Data kepemilikan & ID tetap aman di server. |

---

## 2. Matriks Business Rules & Otorisasi (`HTTP 401`, `403`, `409`)

| Aturan Domain | Kondisi yang Diperiksa di Server | Diterima Jika | Ditolak Jika (Status & Pesan) |
| :--- | :--- | :--- | :--- |
| **Autentikasi JWT** | Header `Authorization: Bearer <token>` pada `POST`, `PATCH`, `DELETE`. | Token JWT valid dan belum kedaluwarsa. | `401 UNAUTHORIZED` — Token kosong/tidak valid. |
| **Role Access (RBAC)** | Peran pengguna (`req.user.role`) pada aksi tulis (`POST`/`PATCH`/`DELETE`). | Role adalah `Admin` atau `Seller`. | `403 FORBIDDEN` (`"Akses ditolak"`). |
| **Kepemilikan Data** | Perbandingan `product.seller_id` dengan `req.user.id` saat `PATCH`/`DELETE`. | Role adalah `Admin` ATAU `product.seller_id === req.user.id`. | `403 FORBIDDEN` (`"Bukan pemilik data"`). |
| **Validitas Kategori** | Keberadaan dan status `Category` pada `category_id`. | Kategori ditemukan dan `category.status === 'active'`. | `409 BUSINESS_RULE` (`"Kategori tidak valid"`). |
| **Transisi Status Produk** | Perubahan nilai `status` terhadap `product.status` saat ini. | `draft ↔ active`, `draft ↔ archived`, `active → archived`. | `409 CONFLICT` (`"Produk terarsip tidak bisa diaktifkan"`) bila `archived → active`. |

---

## 3. Diagram Transisi Status Produk (`Status Flow`)

```mermaid
stateDiagram-v2
    [*] --> draft : Create (default)
    draft --> active : Publish / Aktifkan
    active --> draft : Turunkan ke Draft
    draft --> archived : Arsipkan
    active --> archived : Arsipkan
    archived --> draft : Pulihkan ke Draft (Diizinkan)
    archived --> active : Ditolak (HTTP 409 CONFLICT)
```

---

## 4. Matriks Role & Izin (`Role Access Matrix`)

| Aktor / Role | Read List & Detail (`GET`) | Create (`POST`) | Update (`PATCH`) | Delete (`DELETE`) |
| :--- | :--- | :--- | :--- | :--- |
| **Guest / Customer** | Diizinkan (Publik) | Ditolak (`401`/`403`) | Ditolak (`401`/`403`) | Ditolak (`401`/`403`) |
| **Seller (Non-Owner)** | Diizinkan (Publik) | Diizinkan (miliknya sendiri) | Ditolak (`403 FORBIDDEN`) | Ditolak (`403 FORBIDDEN`) |
| **Seller (Owner)** | Diizinkan (Publik) | Diizinkan | Diizinkan (data miliknya) | Diizinkan (data miliknya) |
| **Admin** | Diizinkan (Semua) | Diizinkan (Semua) | Diizinkan (Semua) | Diizinkan (Semua) |
