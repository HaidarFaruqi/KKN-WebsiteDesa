# Piket KKN

Tulisan ulang aplikasi jadwal piket (Next.js). Tampilan disusun ulang dari kode yang
terkirim ke browser; bagian server ditulis baru.

## Jalankan di komputer

    npm install
    npm run vapid            # salin kuncinya ke .env.local (contoh: .env.example)
    npm run dev              # http://localhost:3000

## Ubah jadwal

Edit `data/jadwal.json`, lalu deploy ulang.

## Deploy ke Vercel

1. Hubungkan database Upstash Redis ke proyek (Storage / Marketplace).
2. Isi `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET`.
3. Deploy. `vercel.json` menjadwalkan pengingat pukul 12.00 UTC (19.00 WIB).
   Di paket gratis, jam kirimnya bisa meleset dalam rentang satu jam.

`data/jadwal.json` berisi nama anggota, jadi pakai repo privat.

## Agenda bersama

Tab **Agenda**: kalender untuk survey dan proker. Siapa pun bisa menambah agenda dan
bergabung; hanya pembuat yang melihat tombol hapus. Tidak ada login, identitas hanya
dari nama yang dipilih, jadi bagikan link hanya ke anggota tim.
Di Vercel butuh Upstash Redis (sama dengan notifikasi).
