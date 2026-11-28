# 02_CRUD_Contract — Kontrak Endpoint & Query (Entitas: `Products`)

**Base URL:** `/api/v1` (Backend Express `http://localhost:4000/api/v1` atau Vite Proxy `/api/v1`)

---

## 1. Daftar Operasi CRUD

| Operasi | Method & Route | Payload / Parameter | Hak Akses (Role) | Status HTTP Respons |
| :--- | :--- | :--- | :--- | :--- |
| **Create** | `POST /api/v1/products` | Header: `Authorization: Bearer <token>`<br>Body (JSON): `name` (str), `category_id` (int), `price` (num), `stock` (int), `description` (str), `status` (str), `sku` (opsional), `image_url` (opsional) | `Admin`, `Seller` | `201 Created`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`409 Business Rule`<br>`422 Unprocessable Content`<br>`500 Internal Server Error` |
| **Read (List)** | `GET /api/v1/products` | Query: `q`, `category`, `status`, `sort`, `order`, `page`, `limit` | Publik (`Guest`, `Customer`, `Seller`, `Admin`) | `200 OK`<br>`400 Bad Request`<br>`500 Internal Server Error` |
| **Read (Detail)** | `GET /api/v1/products/{id}` | Path: `id` (integer positif) | Publik (`Guest`, `Customer`, `Seller`, `Admin`) | `200 OK`<br>`400 Bad Request`<br>`404 Not Found`<br>`500 Internal Server Error` |
| **Update** | `PATCH /api/v1/products/{id}` | Header: `Authorization: Bearer <token>`<br>Body (JSON): Field whitelisted (`name`, `sku`, `category_id`, `price`, `stock`, `description`, `status`, `image_url`) | `Admin`, `Seller` (hanya `seller_id === req.user.id`) | `200 OK`<br>`400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found`<br>`409 Conflict / Business Rule`<br>`422 Unprocessable Content` |
| **Delete** | `DELETE /api/v1/products/{id}` | Header: `Authorization: Bearer <token>`<br>Path: `id` (integer positif) | `Admin`, `Seller` (hanya `seller_id === req.user.id`) | `200 OK` / `204 No Content`<br>`400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found` |

---

## 2. Kontrak Query (`GET /api/v1/products`)

| Kebutuhan | Parameter Query | Aturan Validasi Server | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **Search** | `?q=<keyword>` | String, *case-insensitive*, mencari pada kolom `name`, `sku`, dan `description`. | Menampilkan produk relevan; jika nihil mengembalikan `200 OK` dengan `data: []` (*Empty State*). |
| **Filter Kategori** | `?category=<id>` | Integer positif yang valid. | Menyaring produk sesuai `category_id`. |
| **Filter Status** | `?status=<status>` | Hanya menerima `active`, `draft`, atau `archived`. | Menyaring produk sesuai status katalog. |
| **Sort** | `?sort=<field>&order=<dir>` | `sort`: whitelist `created_at`, `price`, `name`. `order`: `asc` atau `desc`. Default: `created_at desc`. | Urutan daftar stabil (dengan *tie-breaker* `id DESC`). |
| **Pagination** | `?page=<int>&limit=<int>` | Integer positif ($> 0$, `limit <= 100`). Default: `page=1`, `limit=10`. | Mengembalikan `data`, `total`, `page`, `limit`. |

---

## 3. Format Payload Konsisten

### Contoh Sukses (`201 Created` / `200 OK`)
```json
{
  "data": {
    "id": 7,
    "name": "Sepatu Futsal Aero",
    "sku": "SPV-007",
    "category_id": 1,
    "price": 350000,
    "stock": 15,
    "status": "draft",
    "seller_id": 1
  },
  "message": "Produk berhasil dibuat"
}
```

### Contoh Error Validasi (`422 Unprocessable Content`)
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Periksa input",
    "fields": {
      "name": "Nama minimal 3 karakter",
      "price": "Harga harus > 0"
    }
  }
}
```

### Contoh Error Aturan Bisnis / RBAC (`403` / `409`)
```json
{
  "error": {
    "code": "CONFLICT",
    "message": "Produk terarsip tidak bisa diaktifkan"
  }
}
```
