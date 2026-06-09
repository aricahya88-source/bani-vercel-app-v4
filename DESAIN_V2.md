# Catatan Desain Versi 2

Versi 2 menambahkan desain visual yang lebih kuat untuk aplikasi pencatatan keluarga/bani.

## Palet warna

Palet utama yang dipakai:

- Hijau utama: `#0A7C6E`
- Kuning aksen: `#F59E0B`
- Oranye aksen: `#FF6B35`
- Latar terang: `#FAFAFA`

Warna ini diterapkan di `app/globals.css`, `public/icon.svg`, dan `public/manifest.json`.

## Ikon eksternal

Ikon memakai package eksternal `lucide-react`.

Ikon sudah dipasang pada:

- Sidebar navigasi
- Dashboard statistik
- Tombol login dan logout
- Tombol tambah anggota/cabang
- Form unggah arsip
- Form koreksi data
- Pohon keluarga
- Baris tabel cabang, arsip, dan koreksi

Setelah ekstrak ZIP, jalankan ulang:

```bash
npm install
```

Perintah ini akan memasang dependency baru `lucide-react`.

## File yang banyak berubah

- `package.json`
- `app/globals.css`
- `components/AppShell.tsx`
- `components/StatCard.tsx`
- `lib/navigation.ts`
- `app/dashboard/page.tsx`
- `app/login/page.tsx`
- `app/people/page.tsx`
- `app/branches/page.tsx`
- `app/tree/page.tsx`
- `app/requests/page.tsx`
- `app/documents/page.tsx`
- `public/icon.svg`
- `public/manifest.json`
