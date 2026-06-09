# Bani Vercel App v2

Aplikasi pencatatan keluarga/bani berbasis Next.js, Prisma, Postgres, dan Vercel. Versi 2 menambahkan tampilan visual baru, ikon eksternal dari `lucide-react`, serta palet warna #0A7C6E, #F59E0B, #FF6B35, dan #FAFAFA. Paket ini berisi fitur inti: login, role, dashboard, data anggota, cabang keluarga, relasi nasab, pohon keluarga sederhana, pengajuan koreksi, arsip dokumen, dan audit log.

## Stack

- Next.js App Router
- Prisma ORM
- Postgres, disarankan Neon atau Supabase
- Vercel Blob untuk dokumen/foto, opsional
- lucide-react untuk ikon eksternal
- Custom session cookie sederhana berbasis HMAC

## Catatan versi 2

Warna utama aplikasi sudah disesuaikan dengan palet:

- `#0A7C6E` sebagai warna utama
- `#F59E0B` sebagai aksen kuning
- `#FF6B35` sebagai aksen oranye
- `#FAFAFA` sebagai latar terang

Ikon eksternal memakai package `lucide-react`. Setelah ekstrak ZIP, `npm install` akan memasang package ini bersama dependency lain.

## Cara instal lokal

1. Ekstrak ZIP.
2. Masuk folder proyek:

```bash
cd bani-vercel-app-v2
```

3. Install dependency:

```bash
npm install
```

4. Salin environment:

```bash
cp .env.example .env
```

5. Isi `DATABASE_URL` dan `AUTH_SECRET` di `.env`.

6. Jalankan migrasi:

```bash
npx prisma migrate dev
```

7. Buat admin pertama:

```bash
npm run db:seed
```

8. Jalankan aplikasi:

```bash
npm run dev
```

Buka `http://localhost:3000`. Login awal memakai nilai `SEED_ADMIN_EMAIL` dan `SEED_ADMIN_PASSWORD`.

## Cara deploy ke Vercel

Cara paling efektif adalah melalui GitHub, bukan upload ZIP langsung.

1. Ekstrak ZIP.
2. Buat repository GitHub baru.
3. Push folder ini ke repository.
4. Di Vercel, klik Add New Project, lalu import repository.
5. Tambahkan environment variables:
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `BLOB_READ_WRITE_TOKEN` jika memakai upload file
6. Deploy.
7. Jalankan migrasi database dari komputer lokal dengan DATABASE_URL production:

```bash
npx prisma migrate deploy
npm run db:seed
```

Catatan: seed admin hanya perlu dilakukan sekali. Setelah login, ganti password admin default dengan data aman melalui database atau fitur manajemen user lanjutan.

## Role bawaan

- `SUPER_ADMIN`: mengelola seluruh sistem
- `BRANCH_ADMIN`: mengelola cabang
- `EDITOR`: memasukkan dan memperbaiki data
- `VERIFIER`: memverifikasi data nasab
- `MEMBER`: melihat data dan mengirim usulan koreksi

## Struktur fitur

- `/dashboard` ringkasan sistem
- `/people` daftar anggota
- `/people/new` tambah anggota dan relasi orang tua
- `/people/[id]` profil anggota
- `/branches` cabang keluarga
- `/tree` pohon keluarga sederhana
- `/requests` pengajuan koreksi data
- `/documents` unggah dan daftar arsip

## Pengembangan lanjutan yang disarankan

- Manajemen user dari UI
- Reset password dan undangan anggota
- Pencarian lanjutan per generasi/wilayah/cabang
- Ekspor PDF dan Excel
- Tampilan pohon keluarga yang bisa zoom/pan
- Pembatasan akses dokumen sensitif
- Backup otomatis

## Update V4

Versi ini menambahkan manajemen user dari UI, reset password, undangan anggota, pencarian lanjutan per generasi/wilayah/cabang, ekspor PDF dan Excel, pohon keluarga zoom/pan, serta pembatasan akses dokumen sensitif.

Setelah update dari versi sebelumnya, jalankan migrasi:

```bash
npx prisma migrate deploy
```

Untuk development lokal:

```bash
npx prisma migrate dev
```

Tambahkan environment variable berikut agar link undangan benar saat deploy:

```env
NEXT_PUBLIC_APP_URL="https://domain-aplikasi-anda.vercel.app"
```

Lihat detail fitur pada `FITUR_V4.md`.
