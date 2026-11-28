# 05_UI_Integration — State UI, Search/Filter/Sort, dan Komponen Reusable

---

## 1. Lembar Kerja 4 Mandatory UI States

| Kondisi | Kapan Muncul? | Elemen UI (`frontend/src/`) | Aksi Pemulihan / *Next Action* |
| :--- | :--- | :--- | :--- |
| **Loading State** | Saat `GET /api/v1/products` berlangsung (`isLoading`) atau saat mutasi `POST`/`PATCH`/`DELETE` (`isSubmitting`, `deletingId`). | 5 baris *skeleton loader* (`animate-pulse`) di `ProductTable.jsx`; tombol submit/hapus dinonaktifkan + ikon *spinner*. | Mencegah interaksi ganda (*double submit*) selama transaksi API berjalan. |
| **Empty State** | Ketika `GET` mengembalikan `200 OK` dengan `data: []` tanpa error jaringan. | Kartu *Empty State* di `ProductTable.jsx` yang membedakan katalog kosong vs. hasil filter nihil. | Tombol **Reset Filter** (mengembalikan query ke default) dan **+ Tambah Produk**. |
| **Error State (422)** | Saat input gagal validasi `HTTP 422 VALIDATION_ERROR`. | Pesan peringatan merah *inline* di bawah input masing-masing di `ProductFormModal.jsx`. | Pengguna memperbaiki input terkait (error otomatis hilang saat mengetik). |
| **Error State (401/403/404/409/500/Network)** | Saat gagal autentikasi, izin ditolak, konflik status, atau server mati. | Floating alert `ToastNotification.jsx` + lencana kode HTTP, serta kartu fallback di `ProductTable.jsx` bila fetch awal gagal. | Tombol **Coba Lagi** (*retry closure*) serta opsi **Beralih ke Mock Data** bila server offline. |
| **Success State** | Saat `POST` (`201`), `PATCH` (`200`), atau `DELETE` (`200`/`204`) berhasil. | Floating Toast hijau di `ToastNotification.jsx` (`auto-dismiss 4s`). | Modal otomatis ditutup & direset, lalu `fetchProducts()` menyegarkan tabel. |

---

## 2. Daftar Komponen Reusable & Konsistensi

| Komponen | Lokasi Berkas | Tanggung Jawab Terstandarisasi |
| :--- | :--- | :--- |
| **API Client** | `frontend/src/services/api.js` | Sentralisasi `fetch`, injeksi JWT Bearer, normalisasi error ke `ApiError`, serta *Mock Adapter* lokal. |
| **Data Table** | `frontend/src/components/ProductTable.jsx` | Pencarian *debounced* (`350ms`), filter Kategori/Status, Sortir, Paginasi, Skeleton, Empty State, Dialog Konfirmasi Hapus. |
| **Form Modal** | `frontend/src/components/ProductFormModal.jsx` | Formulir tambah/ubah, validasi *client*, pemetaan `serverFieldErrors` (`422`), peringatan aturan `archived`. |
| **Status Badge** | `frontend/src/components/StatusBadge.jsx` | Gaya lencana konsisten (`AKTIF`, `DRAFT`, `DIARSIPKAN`) + indikator `! STOK HABIS` saat `stock === 0`. |
| **Toast Alert** | `frontend/src/components/ToastNotification.jsx` | Umpan balik sukses/gagal seragam beserta tombol pemulihan **Coba Lagi**. |
| **Theme Switcher** | `frontend/src/components/ThemeToggle.jsx` | Pengalih tema global *Light Theme* (referensi `wireframe admin/`) & *Minimal Dark Mode* tersimpan di `localStorage`. |
| **Persiapan P11 (Terisolasi)** | `frontend/src/pages/StockManagementPage.jsx` | Mockup UI `P-A03` Manajemen Stok dengan data dummy lokal, terisolasi 100% dari logika P10. |

---

## 3. Sinkronisasi URL Query & Search/Filter/Sort

- Setiap perubahan filter di `ProductManagementPage.jsx` disinkronkan secara otomatis ke URL browser via `window.history.replaceState` (`?q=&category=&status=&sort=&order=&page=`).
- Navigasi mundur/maju browser (*Back/Forward*) dipantau dengan event `popstate` untuk menjaga state tabel tetap selaras dengan URL.
