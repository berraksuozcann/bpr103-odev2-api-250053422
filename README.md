# BPR 103 Ödev 2 – Kafe Sipariş Sistemi

- Ders Kodu: BPR 103
- Ders Adı: Web Tasarımı ve Kodlama
- Dönem: 2026-2027 Güz
- Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
- Ödev No: 2
- Ödev Adı: Kafe Sipariş Sistemi
- Öğrenci Adı Soyadı: Su Özcan
- Öğrenci No: 250053422
- Program: Bilgisayar Programcılığı
- GitHub Kullanıcı Adı: berraksuozcann
- GitHub Repo Linki: https://github.com/berraksuozcann/bpr103-odev2-api-250053422 , https://github.com/berraksuozcann/bpr103-odev2-web-250053422
- Yayın Adresi (Ön Yüz): (GitHub Pages adresi buraya gelecek)
- API Adresi: (Render adresi buraya gelecek)

## Çalıştırma
```bash
npm install
npm run dev
```

## Yollar
| Yöntem | Yol | Açıklama |
|--------|-----|----------|
| GET | / | API bilgisi |
| GET | /api/urunler | Ürün listesi (filtreli) |
| GET | /api/urunler/istatistik | İstatistikler |
| GET | /api/urunler/:id | Tek ürün |
| POST | /api/urunler | Yeni ürün |
| PUT | /api/urunler/:id | Ürün güncelle |
| DELETE | /api/urunler/:id | Ürün sil |
| GET | /api/siparisler | Sipariş listesi |
| GET | /api/siparisler/:id | Tek sipariş |
| POST | /api/siparisler | Yeni sipariş |
| PUT | /api/siparisler/:id | Durum değiştir |
| DELETE | /api/siparisler/:id | Sipariş iptal |
