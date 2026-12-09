# Gustha Visuals

Portfolio fotografi dan film dengan React, TypeScript, Vite, dan Supabase.

## Jalankan lokal

1. Install Node.js 20 atau lebih baru.
2. Salin `.env.example` menjadi `.env.local`.
3. Isi environment variable Supabase.
4. Jalankan `npm install`.
5. Jalankan `npm run dev`.

## Konfigurasi Supabase

1. Buat project Supabase.
2. Masukkan Project URL dan anon/public key ke `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
3. Jalankan `supabase/schema.sql` di SQL Editor.
4. Buat akun pemilik melalui Authentication → Users dan nonaktifkan public sign-up.
5. Jadikan akun pemilik admin:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'owner@example.com';
```

Jangan pernah menaruh `service_role` key di kode browser atau environment `VITE_*`.

## Deploy Netlify

1. Import repository ke Netlify.
2. Build command: `npm run build`.
3. Publish directory: `dist`.
4. Tambahkan semua `VITE_*` environment variable.
5. Tambahkan URL Netlify dan origin lokal pada Supabase Auth redirect URLs.
