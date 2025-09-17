# Panduan Deploy Aplikasi Cuaca ke Vercel

## Prerequisites

1. Akun GitHub dengan repository aplikasi ini
2. Akun Vercel (gratis di [vercel.com](https://vercel.com))
3. Database PostgreSQL (bisa menggunakan Neon, Supabase, atau layanan lain)

## Langkah-langkah Deployment

### 1. Persiapan Repository

Pastikan file-file berikut sudah ada di root project:
- `vercel.json` ✅ (sudah dibuat)
- `api/index.js` ✅ (sudah dibuat) 
- `.env.example` ✅ (sudah dibuat)

### 2. Setup Database Production

1. **Buat database PostgreSQL** di layanan cloud seperti:
   - [Neon](https://neon.tech) (recommended, gratis)
   - [Supabase](https://supabase.com)
   - [Railway](https://railway.app)
   - [PlanetScale](https://planetscale.com)

2. **Catat connection string** database Anda (format: `postgresql://user:password@host:port/database`)

### 3. Deploy ke Vercel

1. **Login ke Vercel Dashboard**
   - Kunjungi [vercel.com](https://vercel.com)
   - Login dengan akun GitHub

2. **Import Project**
   - Klik "New Project"
   - Pilih repository aplikasi cuaca Anda
   - Klik "Import"

3. **Configure Project Settings**
   - **Framework Preset**: Vercel akan auto-detect sebagai "Other"
   - **Root Directory**: biarkan kosong (menggunakan root)
   - **Build Command**: `npm run build` (otomatis terdeteksi)
   - **Output Directory**: `dist/public` (otomatis dari vercel.json)

4. **Set Environment Variables**
   - Klik "Environment Variables" tab
   - Tambahkan variabel berikut:

   ```
   DATABASE_URL = [your_database_connection_string]
   SESSION_SECRET = [random_secure_string_32_chars]
   NODE_ENV = production
   ```

   Optional (untuk API weather eksternal):
   ```
   OPENWEATHER_API_KEY = [your_openweather_key]
   WEATHER_API_KEY = [your_weatherapi_key]
   ```

5. **Deploy**
   - Klik "Deploy"
   - Tunggu proses build selesai (3-5 menit)

### 4. Setup Database Schema

1. **Access Vercel Functions Console**
   - Setelah deploy berhasil, buka Vercel dashboard
   - Pilih project Anda
   - Klik "Functions" tab
   - Klik "View Function Logs"

2. **Run Database Migration**
   - Buka terminal lokal
   - Jalankan: `DATABASE_URL=[your_production_db_url] npm run db:push`
   - Atau setup Drizzle migration di CI/CD

### 5. Testing

1. **Test Weather API**
   ```
   https://your-app-name.vercel.app/api/weather/current/Jakarta
   ```

2. **Test Frontend**
   ```
   https://your-app-name.vercel.app
   ```

## Troubleshooting

### Build Errors

**Error: "Cannot resolve module"**
- Pastikan semua dependencies ada di `package.json`
- Cek path import, gunakan relative path

**Error: "Function timeout"** 
- Vercel free tier limit 10 detik untuk functions
- Optimasi API calls atau upgrade ke Pro plan

### Runtime Errors

**Error: "Cannot connect to database"**
- Cek DATABASE_URL environment variable
- Pastikan database accessible dari internet
- Verifikasi koneksi string format

**Error: "Session store not found"**
- Pastikan SESSION_SECRET environment variable di-set
- Cek konfigurasi session di routes.ts

### API Tidak Bekerja

**404 pada /api/weather**
- Cek file `api/index.js` sudah benar
- Pastikan `vercel.json` routing sudah benar
- Lihat function logs di Vercel dashboard

## File Konfigurasi yang Sudah Dibuat

### vercel.json
```json
{
  "version": 2,
  "builds": [
    {
      "src": "api/index.js",
      "use": "@vercel/node"
    },
    {
      "src": "package.json", 
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist/public"
      }
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/index.js"
    },
    {
      "src": "/(.*)",
      "dest": "/dist/public/$1"
    }
  ]
}
```

### api/index.js
Entry point untuk serverless functions yang menghandle semua API routes.

## Tips Optimasi

1. **Caching**: Aplikasi sudah menggunakan in-memory caching untuk weather data
2. **Fallback Data**: Jika API weather eksternal down, aplikasi akan gunakan data fallback
3. **Error Handling**: Semua API endpoint sudah ada proper error handling

## Support

Jika mengalami masalah:
1. Cek Vercel function logs
2. Periksa environment variables
3. Test API endpoints secara manual
4. Pastikan database connection working

## Estimasi Biaya

- **Vercel Free Tier**: Cukup untuk traffic rendah-menengah
- **Database**: Neon free tier 0.5GB storage
- **Total**: Gratis untuk development/testing, ~$5-10/bulan untuk production

Aplikasi cuaca Anda akan tersedia di: `https://[project-name].vercel.app`