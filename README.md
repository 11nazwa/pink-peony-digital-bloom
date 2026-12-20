# Pink Peony Digital Bloom

Animasi bunga peony pink prosedural (Canvas) dengan glow, partikel, garis holografik, batang & daun.
Backend: Flask + Gunicorn. Frontend: HTML/CSS/JS (ES modules).

## Jalankan lokal
```bash
python -m venv venv
venv\Scripts\activate          # Windows   (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt
python app.py                  # buka http://127.0.0.1:5000
```

## Push ke GitHub
Buat repository kosong `pink-peony-digital-bloom` di github.com, lalu:
```bash
git init
git add .
git commit -m "Pink Peony Digital Bloom"
git branch -M main
git remote add origin https://github.com/USERNAME/pink-peony-digital-bloom.git
git push -u origin main
```

## Deploy ke Render
1. Login ke https://render.com (boleh dengan akun GitHub).
2. **New +** → **Web Service** → hubungkan GitHub → pilih repository ini.
3. Isi: Runtime **Python 3**, Build Command `pip install -r requirements.txt`,
   Start Command `gunicorn app:app --bind 0.0.0.0:$PORT`, Instance Type **Free**.
4. Klik **Create Web Service**, tunggu status **Live**.
5. URL publik muncul di bagian atas, bentuknya `https://nama-service.onrender.com`.

## Uji setelah deploy
- Buka URL di desktop dan HP; animasi mulai otomatis.
- `https://URL-ANDA/healthz` harus menampilkan `{"status":"ok"}`.
- Coba semua tombol, slider Glow/Speed, gerakkan mouse/sentuh layar.
- Catatan: paket Free "tidur" saat sepi, jadi akses pertama bisa lambat (~30-60 dtk).
- Setiap `git push` ke `main` otomatis memicu deploy ulang.
