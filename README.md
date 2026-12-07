# PawHome Backend

REST API NestJS untuk frontend PawHome. Data hewan dan pengajuan adopsi disimpan di PostgreSQL melalui Prisma.

## Menjalankan

1. Pastikan PostgreSQL aktif dan `DATABASE_URL` sudah tersedia di `.env`.
2. Dari folder backend, pasang dependency dan terapkan migrasi:

   ```bash
   npm install --legacy-peer-deps
   npx prisma migrate deploy
   npm run prisma:seed
   ```

3. Jalankan API:

   ```bash
   npm run start:dev
   ```

API berjalan pada `http://localhost:3000`. CORS default mengizinkan Vite di port `5173`; atur `CORS_ORIGIN` sebagai daftar origin yang dipisahkan koma jika berbeda. Jangan mengubah `.env` lokal untuk mengikuti contoh dokumentasi ini.

## Endpoint

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/pets?q=&jenis=` | Daftar dan pencarian hewan |
| `GET` | `/pets/:id` | Detail hewan |
| `POST` | `/pets` | Tambah hewan |
| `PATCH` | `/pets/:id` | Ubah data hewan |
| `DELETE` | `/pets/:id` | Hapus hewan |
| `POST` | `/adoptions` | Kirim pengajuan adopsi |

Pengajuan adopsi memvalidasi data calon adopter dan hanya menerima hewan berstatus `Siap Dijemput`. Penyimpanan pengajuan dan perubahan status hewan menjadi `Dalam Proses` dilakukan dalam satu transaksi. Tabel pengajuan menyimpan nama hewan sebagai snapshot; relasi hewan menjadi null jika data hewan dihapus.

### Validasi ringkas

- Umur hewan berupa bilangan bulat 0–360 bulan; nama 2–50 karakter dan jenis 3–30 karakter.
- Nama, ras, lokasi, deskripsi, karakter, jenis kelamin, status, dan sterilisasi divalidasi mengikuti DTO di `src/pets/dto/`.
- Pengajuan memerlukan nama, email, nomor telepon, id hewan yang tersedia, jenis hunian, pengalaman, serta alasan minimal 50 karakter.
- Error validasi NestJS dikirim sebagai HTTP 400; data hewan duplikat atau sudah tidak tersedia mengembalikan HTTP 409.

## Pengujian

```bash
npm run build
npm test
npm run test:e2e
```

Tes e2e memerlukan PostgreSQL yang sudah dimigrasikan. `npm run prisma:seed` aman dijalankan berulang kali dan tidak menimpa data hewan yang sudah ada.
