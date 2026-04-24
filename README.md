<img src="https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/4862cebc-a29e-43c8-a9df-5b0889d30ed4/dfs5nei-d5c7b31c-1b98-4ff6-a9cb-5a5b5603e5a1.png/v1/fill/w_1192,h_670,q_70,strp/forest_of_inverted_trees___made_in_abyss_by_mugengamer1_dfs5nei-pre.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9NzIwIiwicGF0aCI6IlwvZlwvNDg2MmNlYmMtYTI5ZS00M2M4LWE5ZGYtNWIwODg5ZDMwZWQ0XC9kZnM1bmVpLWQ1YzdiMzFjLTFiOTgtNGZmNi1hOWNiLTVhNWI1NjAzZTVhMS5wbmciLCJ3aWR0aCI6Ijw9MTI4MCJ9XV0sImF1ZCI6WyJ1cm46c2VydmljZTppbWFnZS5vcGVyYXRpb25zIl19.mi1AbxG5EA4qgKASeb4SY08GiLrwREiQNuMKC72ifIY" width="400"/>

# Tubes 2 Strategi Algoritma 2025/2026

Setup awal (sekali saja)
- dari root repo
npm install
postinstall otomatis jalanin npm install juga di src/frontend/, jadi 1 perintah cukup.

Pastikan Go sudah terinstall (go version harus jalan). Kalau belum ada go.sum, jalankan sekali:

cd src/backend && go mod tidy && cd ../..

Jalanin dev (frontend + backend bareng)

npm run dev

Output akan keluar dengan prefix warna:
- [WEB] → Vite di http://localhost:5173
- [API] → Go server di http://localhost:8080

Kalau salah satu mati, --kill-others-on-fail otomatis stop yang lain. Ctrl+C sekali stop keduanya.

Command lain

npm run dev:web     # frontend saja
npm run dev:api     # backend saja
npm run build       # build frontend production

Cara kerjanya

- Proxy Vite (vite.config.js): semua request /api/* dari browser otomatis di-forward ke http://localhost:8080. Jadi
frontend cukup fetch("/api/search") — tidak perlu pusing CORS atau hardcode hostname.
- VITE_API_BASE: kalau production backend di domain lain, set env var ini dan frontend akan pakai full URL. Default
kosong = proxy/relative.