# Panduan aksi pemilik — perbaikan SEO teknis (10 Desember 2026)

Dokumen ini menutup sisa item dari brief SEO 3 Desember 2026 yang **tidak bisa
diselesaikan dari kode** dan harus dikerjakan di dashboard atau butuh keputusan
pemilik.

Perubahan kode Tier A sudah live di `main` (commit `cfdffc3`, PR #30). Status
live per 10 Desember 2026:

| Cek | Hasil sekarang | Target |
|---|---|---|
| `https://www.cogitoacademy.id/` | `307` → `/id` atau `/en` sesuai cookie/bahasa browser | `307` (locale-aware, lihat catatan) |
| `https://www.cogitoacademy.id/llms.txt` | `200 text/plain; charset=utf-8` ✅ | `200` |
| Title `/id` | `Cogito Academy: Les MUN, Debat, WSC & Lomba Pelajar` ✅ | sesuai brief |
| Organization JSON-LD di HTML awal `/id` | ada ✅ | ada |
| `https://cogitoacademy.id/` | **`307`** ❌ | `308` |
| `https://cogitoacademy.vercel.app/en` | `404 DEPLOYMENT_NOT_FOUND` | `308` atau hilang dari index |

> **Catatan root `www`:** redirect `/` → `/id` tidak lagi dipaksa `308` dari
> kode. `next-intl` memilih locale dari cookie `NEXT_LOCALE` atau
> `Accept-Language`, dengan `/id` sebagai fallback. Ini memperbaiki language
> switch: user yang memilih English tidak lagi dilempar balik ke `/id`, dan
> browser tidak meng-cache redirect permanen. Dampak SEO tetap terjaga lewat
> `canonical` + `hreflang` (`x-default` → `/id`) di metadata.

Yang tersisa: **A. apex 307**, **B. kebijakan robots.txt AI**, **C. Search
Console/Bing**, dan **D. review copy EN**.

---

## A. Ubah redirect apex `307` menjadi `308`

Gejalanya:

```bash
curl -sI https://cogitoacademy.id/ | grep -Ei '^(HTTP|location)'
# HTTP/2 307
# location: https://www.cogitoacademy.id/
```

Tujuannya:

```bash
curl -sI https://cogitoacademy.id/ | grep -Ei '^(HTTP|location)'
# HTTP/2 308
# location: https://www.cogitoacademy.id/
```

Redirect ini terjadi **sebelum aplikasi berjalan**, jadi tidak bisa diperbaiki
dari `next.config`/middleware. Cek dua kemungkinan di bawah, mulai dari Vercel.

### A1. Kalau redirect dibuat di Vercel (paling mungkin)

Response saat ini masih membawa `x-vercel-id`, jadi redirect kemungkinan dibuat
oleh Vercel.

1. Buka [vercel.com/dashboard](https://vercel.com/dashboard).
2. Pilih project website (`cogito-acad` / project yang serve `www.cogitoacademy.id`).
3. Masuk **Settings → Domains**.
4. Cari baris `cogitoacademy.id` (apex).
5. Klik **Edit** pada baris itu.
6. Di bagian redirect, pilih tujuan `www.cogitoacademy.id`.
7. Ubah dropdown **status code** dari `307 Temporary Redirect` menjadi
   `308 Permanent Redirect`.
8. **Save**.
9. Tunggu beberapa detik, lalu jalankan cek di atas. Kalau masih 307, lanjut A2.

Catatan: jangan menambahkan redirect apex→www di `next.config` saat Vercel sudah
mengurusnya. Dua lapisan redirect bisa saling bertabrakan.

### A2. Kalau redirect ternyata dibuat di Cloudflare

Kalau di Vercel, `cogitoacademy.id` tidak diset "Redirect to www" (misalnya
statusnya "Connect to Production"), cek Cloudflare.

1. Buka [dash.cloudflare.com](https://dash.cloudflare.com) → zone `cogitoacademy.id`.
2. Buka **Rules → Redirect Rules**.
3. Cari rule yang cocok untuk `cogitoacademy.id` dan mengarah ke `www`.
4. Edit rule tersebut:
   - **When incoming requests match**: `Hostname equals cogitoacademy.id`
   - **Type**: Dynamic
   - **Expression**:
     ```txt
     concat("https://www.cogitoacademy.id", http.request.uri.path)
     ```
   - **Status code**: `308`
   - **Preserve query string**: aktif
5. Save dan deploy rule.
6. Kalau sebelumnya ada **Page Rule** lama `cogitoacademy.id/*` → `https://www.cogitoacademy.id/$1`, hapus setelah Redirect Rule baru aktif supaya tidak dobel.

Kalau memilih Cloudflare sebagai satu-satunya tempat redirect, di Vercel ubah
domain apex menjadi "Connect to an environment: Production" (bukan redirect)
agar tidak ada dua sumber kebenaran.

### A3. Verifikasi

```bash
# Harus 308 + location www
curl -sI https://cogitoacademy.id/ | grep -Ei '^(HTTP|location)'
curl -sI https://cogitoacademy.id/id/calendar | grep -Ei '^(HTTP|location)'

# www tetap 200 (bukan redirect balik ke apex)
curl -sI https://www.cogitoacademy.id/id | grep -E '^HTTP'
```

Kalau sudah 308, di Google Search Console buka **Indexing → Pages**, cari
peringatan "Page with redirect" untuk `cogitoacademy.id`, lalu klik **Validate
fix**.

---

## B. Kebijakan robots.txt untuk AI crawler (keputusan Rafsi)

`robots.txt` di produksi adalah **managed file dari Cloudflare**, bukan file di
repo ini. Mengubah `app/robots.ts` tidak akan berpengaruh selama fitur Cloudflare
aktif. File saat ini memakai Content-Signal `search=yes, ai-train=no` dan
memblokir beberapa bot AI.

### B1. Pilih dulu kebijakannya

Brief meminta website mudah dibaca dan direkomendasikan AI assistant. Ada dua
hal berbeda yang sering tertukar:

| Tujuan | Bot yang perlu diizinkan | Bot yang boleh tetap diblokir |
|---|---|---|
| Muncul di jawaban/search AI (ChatGPT search, Claude, Perplexity) | `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Googlebot`, `Bingbot`, `Applebot` | — |
| Training model (pakai konten untuk melatih model) | — | `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot` |

Catatan penting:

- `GPTBot` ≠ `OAI-SearchBot`. Memblokir `GPTBot` tidak otomatis memblokir
  kutipan ChatGPT, tetapi banyak crawler search memakai bot retrieval terpisah.
- `Google-Extended` mengatur penggunaan konten untuk Gemini/training, bukan
  Google Search atau AI Overviews. Jadi tetap memblokir `Google-Extended` masih
  kompatibel dengan muncul di Google Search.
- `ClaudeBot` adalah crawler crawl/training; bot retrieval adalah
  `Claude-SearchBot`/`Claude-User`.

Rekomendasi konservatif yang tetap ramah AI-search:

```txt
Content-Signal: search=yes, ai-input=yes, ai-train=no
```

Artinya: boleh di-search dan boleh dipakai sebagai konteks jawaban, tetapi tidak
untuk training. Kalau Rafsi memilih `ai-train=no`, pastikan bot retrieval di
tabel atas tidak ikut diblokir.

### B2. Terapkan di Cloudflare

Nama menu bisa sedikit berbeda tergantung versi dashboard. Cari salah satu:

- **AI Crawl Control** (sidebar zone), atau
- **Security → Bots → Block AI Scrapers and Crawlers**, atau
- **Security → Settings → Content Signals / Managed robots.txt**.

Langkah umum:

1. Buka zone `cogitoacademy.id` di Cloudflare.
2. Buka pengaturan AI Crawl Control / Managed robots.txt.
3. Kalau memakai managed file, sesuaikan Content Signals menjadi
   `search=yes, ai-input=yes, ai-train=no`.
4. Di daftar bot:
   - **Allow**: `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`,
     `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Googlebot`, `Bingbot`,
     `Applebot`.
   - **Block** (opsional, sesuai keputusan): `GPTBot`, `ClaudeBot`,
     `Google-Extended`, `Applebot-Extended`, `CCBot`.
5. Simpan.
6. Kalau sebelumnya ada rule/firewall "block AI bots", pastikan rule itu tidak
   memblokir bot retrieval yang baru diizinkan.

### B3. Verifikasi

```bash
curl -s https://www.cogitoacademy.id/robots.txt
```

Cek:

- baris `Content-Signal` sudah sesuai keputusan;
- `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot` tidak ada di bagian
  `Disallow: /`;
- `Sitemap:` masih menunjuk ke `https://www.cogitoacademy.id/sitemap.xml` dan
  `https://www.cogitoacademy.id/blog-sitemap.xml`.

Kalau Cloudflare masih mengembalikan file lama, tunggu cache edge atau purge
cache zone.

---

## C. Google Search Console dan Bing Webmaster Tools

### C1. Google Search Console (domain property)

1. Buka [search.google.com/search-console](https://search.google.com/search-console).
2. **Add property** → pilih **Domain** (bukan URL prefix).
3. Isi `cogitoacademy.id` (tanpa `www`, tanpa `https://`). Property ini otomatis
   mencakup apex, `www`, dan semua subdomain.
4. Google memberi nilai TXT `google-site-verification=...`.
5. Buka Cloudflare → zone `cogitoacademy.id` → **DNS → Records → Add record**:
   - **Type**: `TXT`
   - **Name**: `@`
   - **Content**: nilai dari Google
   - **TTL**: Auto
6. Kembali ke Google, klik **Verify**. Biasanya langsung berhasil; kalau belum,
   tunggu 5–10 menit.
7. Setelah terverifikasi, buka **Indexing → Sitemaps**, submit dua URL:
   - `https://www.cogitoacademy.id/sitemap.xml`
   - `https://www.cogitoacademy.id/blog-sitemap.xml`
8. Buka **URL Inspection**, masukkan URL prioritas, lalu **Request indexing**
   (kuota terbatas, jadi pilih yang penting):
   - `https://www.cogitoacademy.id/id`
   - `https://www.cogitoacademy.id/en`
   - `https://www.cogitoacademy.id/id/calendar`
   - `https://www.cogitoacademy.id/en/calendar`
   - `https://www.cogitoacademy.id/id/blog`
   - `https://www.cogitoacademy.id/id/faq`
   - `https://www.cogitoacademy.id/id/tutors`
9. Cek **Rich results test** untuk `https://www.cogitoacademy.id/id`:
   <https://search.google.com/test/rich-results>. Harus terdeteksi
   **Organization / EducationalOrganization** tanpa error. Halaman FAQ harus
   mendeteksi **FAQPage**.

### C2. Bersihkan `cogitoacademy.vercel.app`

Host itu sekarang `404 DEPLOYMENT_NOT_FOUND`, jadi Google akan menghapusnya
sendiri setelah crawl ulang. Untuk mempercepat:

1. Buka [Remove outdated content](https://search.google.com/search-console/remove-outdated-content).
2. Masukkan `https://cogitoacademy.vercel.app/` (dan `/en`, `/id` kalau muncul di
   hasil pencarian).
3. Kirim permintaan. Google akan mengecek bahwa halaman sudah 404.
4. Kalau deployment lama dihidupkan lagi, redirect 308 dari kode akan aktif
   (host legacy sudah ditangani `host-redirect.ts`), tetapi tetap lebih baik
   menghapus domain duplikat itu dari project Vercel.

Catatan: "Temporary removal" di Search Console hanya bisa untuk URL di property
yang kamu verifikasi. Untuk host `vercel.app`, pakai **Remove outdated content**
karena halaman sumbernya sudah tidak ada.

### C3. Bing Webmaster Tools

1. Buka [bing.com/webmasters](https://www.bing.com/webmasters).
2. **Add site** → `https://www.cogitoacademy.id`.
3. Pilih **Import from Google Search Console** (paling cepat, sekali klik).
   Kalau tidak tersedia, verifikasi manual lewat DNS TXT dengan pola yang sama
   seperti C1.
4. Buka **Sitemaps**, submit:
   - `https://www.cogitoacademy.id/sitemap.xml`
   - `https://www.cogitoacademy.id/blog-sitemap.xml`
5. Buka **URL Submission**, kirim URL prioritas yang sama dengan C1 (kalau kuota
   mencukupi).

### C4. Pantau setelah 1–2 minggu

- **Pages → Why pages aren't indexed**: pastikan tidak ada "Page with redirect"
  untuk `cogitoacademy.id` setelah fix A.
- **Sitemaps**: status "Success" dan jumlah URL wajar (static + blog).
- **Performance**: munculnya query brand + kompetisi (`les mun surabaya`,
  `kalender lomba smp`, dsb.).
- **Enhancements**: Organization dan FAQPage terbaca tanpa error.

---

## D. Review copy EN

Brief hanya memberi versi Indonesia untuk blog, calendar, dan FAQ. Versi EN
berikut saya susun sendiri; mohon dikoreksi kalau tidak sesuai nada brand.

| Halaman | Title sekarang | Meta description sekarang | Lokasi |
|---|---|---|---|
| `/en` | `Cogito Academy: Model UN, Debate & Competition Coaching` | Coaching for students 12-18: Model UN, World Scholar's Cup, debate, public speaking, essays and more, with champion tutors. Online or in Surabaya. | `apps/web/src/app/[locale]/page.tsx` |
| `/en/blog` | `Student Competition Blog: MUN, Debate, WSC & More` | Competition guides for students and parents: MUN, WSC, debate, essays, business competitions and more, written with Cogito Academy champion tutors. | `apps/web/messages/en.json` → `blog.meta` |
| `/en/calendar` | `Competition Calendar for Middle & High School Students` | A curated list of national and international competitions for middle and high school students: MUN, debate, WSC, essay, business, olympiads and more, with official links. | `apps/web/src/app/[locale]/calendar/page.tsx` |
| `/en/faq` | `Cogito Academy Competition Class FAQ` | Answers about Cogito Academy competition classes: class format, number of sessions, tutors, online and offline classes in Surabaya, and how to start learning. | `apps/web/src/app/[locale]/faq/page.tsx` |

Yang perlu dicek:

- ejaan brand selalu **Cogito Academy** (bukan "Cogito" saja);
- motto `shaping world-class scholar-champions` tetap huruf kecil dan tidak
  diterjemahkan;
- tidak ada harga di halaman publik;
- daftar lomba selalu diakhiri "and more" / "dan lainnya", tidak terkesan
  daftar tertutup.

Kalau ada perubahan, kirim teks finalnya; perubahan ini kecil dan bisa langsung
di-push tanpa mengubah struktur.

---

## E. Checklist akhir

- [ ] `curl -sI https://cogitoacademy.id/` → `308` ke `https://www.cogitoacademy.id/`
- [ ] `curl -sI https://www.cogitoacademy.id/` → `307` ke `/id` (atau `/en` kalau cookie/Accept-Language English)
- [ ] `curl -sI https://www.cogitoacademy.id/llms.txt` → `200 text/plain; charset=utf-8`
- [ ] `curl -s https://www.cogitoacademy.id/id | grep -c EducationalOrganization` → `1`
- [ ] Rich Results Test Organization di `/id` tanpa error
- [ ] GSC domain property terverifikasi
- [ ] Dua sitemap submitted di GSC dan Bing
- [ ] URL prioritas sudah Request indexing
- [ ] `cogitoacademy.vercel.app` hilang dari hasil pencarian
- [ ] Kebijakan robots.txt AI sudah diputuskan dan diverifikasi via curl
- [ ] Copy EN disetujui
