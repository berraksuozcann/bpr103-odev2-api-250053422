// server.js - Kafe API

import express from "express";
import cors from "cors";
import { urunleriOku, urunleriYaz, siparisleriOku, siparisleriYaz } from "./depo.js";
import { urunDenetle, siparisDenetle, KATEGORILER } from "./denetim.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(cors({
  origin: [
    "https://berraksuozcann.github.io",
    "http://localhost:5173"
  ]
}));

// GET /
app.get("/", (req, res) => {
  res.json({
    ad: "Mavi Dalga Kafe API",
    yollar: [
      "GET /api/urunler",
      "GET /api/urunler/istatistik",
      "GET /api/urunler/:id",
      "POST /api/urunler",
      "PUT /api/urunler/:id",
      "DELETE /api/urunler/:id",
      "GET /api/siparisler",
      "GET /api/siparisler/:id",
      "POST /api/siparisler",
      "PUT /api/siparisler/:id",
      "DELETE /api/siparisler/:id"
    ]
  });
});

// GET /api/urunler/istatistik (önce tanımlanmalı)
app.get("/api/urunler/istatistik", async (req, res) => {
  const urunler = await urunleriOku();
  const urunSayisi = urunler.length;
  const toplamFiyat = urunler.reduce((t, u) => t + u.fiyat, 0);
  const ortalamaFiyat = urunSayisi === 0 ? 0 : Math.round(toplamFiyat / urunSayisi);
  const stoktaOlmayan = urunler.filter(u => !u.stokta).length;

  const kategoriler = {};
  KATEGORILER.forEach(k => kategoriler[k] = 0);
  urunler.forEach(u => {
    if (kategoriler[u.kategori] !== undefined) kategoriler[u.kategori]++;
  });

  res.json({ urunSayisi, ortalamaFiyat, stoktaOlmayan, kategoriler });
});

// GET /api/urunler
app.get("/api/urunler", async (req, res) => {
  let urunler = await urunleriOku();
  const { kategori, ara, vejetaryen, stokta, enFazlaFiyat, sirala } = req.query;

  // Parametre denetimleri
  if (kategori && !KATEGORILER.includes(kategori)) {
    return res.status(400).json({ hata: "Gecersiz kategori." });
  }
  if (vejetaryen && vejetaryen !== "true") {
    return res.status(400).json({ hata: "vejetaryen parametresi yalnizca true olabilir." });
  }
  if (stokta && stokta !== "true") {
    return res.status(400).json({ hata: "stokta parametresi yalnizca true olabilir." });
  }
  if (enFazlaFiyat !== undefined) {
    if (enFazlaFiyat.trim() === "" || Number.isNaN(Number(enFazlaFiyat))) {
      return res.status(400).json({ hata: "enFazlaFiyat gecerli bir sayi olmali." });
    }
  }
  if (sirala && !["fiyat-artan", "fiyat-azalan"].includes(sirala)) {
    return res.status(400).json({ hata: "Gecersiz siralama." });
  }

  if (kategori) urunler = urunler.filter(u => u.kategori === kategori);
  if (ara) {
    const arama = ara.toLocaleLowerCase("tr");
    urunler = urunler.filter(u =>
      u.ad.toLocaleLowerCase("tr").includes(arama) ||
      u.aciklama.toLocaleLowerCase("tr").includes(arama)
    );
  }
  if (vejetaryen === "true") urunler = urunler.filter(u => u.vejetaryen);
  if (stokta === "true") urunler = urunler.filter(u => u.stokta);
  if (enFazlaFiyat) urunler = urunler.filter(u => u.fiyat <= Number(enFazlaFiyat));

  if (sirala) {
    const kopya = [...urunler];
    if (sirala === "fiyat-artan") kopya.sort((a, b) => a.fiyat - b.fiyat);
    if (sirala === "fiyat-azalan") kopya.sort((a, b) => b.fiyat - a.fiyat);
    urunler = kopya;
  }

  res.json(urunler);
});

// GET /api/urunler/:id
app.get("/api/urunler/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ hata: "Gecersiz id." });

  const urunler = await urunleriOku();
  const urun = urunler.find(u => u.id === id);
  if (!urun) return res.status(404).json({ hata: "Urun bulunamadi." });
  res.json(urun);
});

// POST /api/urunler
app.post("/api/urunler", async (req, res) => {
  const govde = req.body || {};
  const hatalar = urunDenetle(govde);
  if (hatalar.length > 0) {
    return res.status(400).json({ hata: "Denetim hatasi.", ayrintilar: hatalar });
  }

  const urunler = await urunleriOku();
  const yeniId = urunler.length === 0 ? 1 : Math.max(...urunler.map(u => u.id)) + 1;

  const yeniUrun = {
    id: yeniId,
    ad: govde.ad.trim(),
    kategori: govde.kategori,
    fiyat: govde.fiyat,
    aciklama: govde.aciklama,
    vejetaryen: govde.vejetaryen,
    stokta: govde.stokta
  };

  urunler.push(yeniUrun);
  await urunleriYaz(urunler);
  res.status(201).json(yeniUrun);
});

// PUT /api/urunler/:id
app.put("/api/urunler/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ hata: "Gecersiz id." });

  const govde = req.body || {};
  const hatalar = urunDenetle(govde);
  if (hatalar.length > 0) {
    return res.status(400).json({ hata: "Denetim hatasi.", ayrintilar: hatalar });
  }

  const urunler = await urunleriOku();
  const indeks = urunler.findIndex(u => u.id === id);
  if (indeks === -1) return res.status(404).json({ hata: "Urun bulunamadi." });

  urunler[indeks] = {
    id,
    ad: govde.ad.trim(),
    kategori: govde.kategori,
    fiyat: govde.fiyat,
    aciklama: govde.aciklama,
    vejetaryen: govde.vejetaryen,
    stokta: govde.stokta
  };

  await urunleriYaz(urunler);
  res.json(urunler[indeks]);
});

// DELETE /api/urunler/:id
app.delete("/api/urunler/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ hata: "Gecersiz id." });

  const urunler = await urunleriOku();
  const yeniListe = urunler.filter(u => u.id !== id);
  if (yeniListe.length === urunler.length) return res.status(404).json({ hata: "Urun bulunamadi." });

  await urunleriYaz(yeniListe);
  res.status(204).end();
});

// ========== SIPARISLER ==========

// GET /api/siparisler
app.get("/api/siparisler", async (req, res) => {
  let siparisler = await siparisleriOku();
  const { durum } = req.query;

  const gecerliDurumlar = ["hazirlaniyor", "hazir", "teslim-edildi"];
  if (durum && !gecerliDurumlar.includes(durum)) {
    return res.status(400).json({ hata: "Gecersiz durum." });
  }

  if (durum) siparisler = siparisler.filter(s => s.durum === durum);

  const kopya = [...siparisler];
  kopya.sort((a, b) => b.id - a.id);
  res.json(kopya);
});

// GET /api/siparisler/:id
app.get("/api/siparisler/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ hata: "Gecersiz id." });

  const siparisler = await siparisleriOku();
  const siparis = siparisler.find(s => s.id === id);
  if (!siparis) return res.status(404).json({ hata: "Siparis bulunamadi." });
  res.json(siparis);
});

// POST /api/siparisler
app.post("/api/siparisler", async (req, res) => {
  const govde = req.body || {};
  const urunler = await urunleriOku();
  const hatalar = siparisDenetle(govde, urunler);
  if (hatalar.length > 0) {
    return res.status(400).json({ hata: "Denetim hatasi.", ayrintilar: hatalar });
  }

  const siparisler = await siparisleriOku();
  const yeniId = siparisler.length === 0 ? 1 : Math.max(...siparisler.map(s => s.id)) + 1;

  const kalemler = govde.kalemler.map(k => {
    const urun = urunler.find(u => u.id === k.urunId);
    return {
      urunId: k.urunId,
      ad: urun.ad,
      adet: k.adet,
      birimFiyat: urun.fiyat,
      araToplam: urun.fiyat * k.adet
    };
  });

  const toplam = kalemler.reduce((t, k) => t + k.araToplam, 0);

  const yeniSiparis = {
    id: yeniId,
    masaNo: govde.masaNo,
    kalemler,
    toplam,
    durum: "hazirlaniyor",
    olusturmaTarihi: new Date().toISOString()
  };

  siparisler.push(yeniSiparis);
  await siparisleriYaz(siparisler);
  res.status(201).json(yeniSiparis);
});

// PUT /api/siparisler/:id (durum gecisi)
app.put("/api/siparisler/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ hata: "Gecersiz id." });

  const { durum } = req.body || {};
  const siralama = ["hazirlaniyor", "hazir", "teslim-edildi"];

  const siparisler = await siparisleriOku();
  const siparis = siparisler.find(s => s.id === id);
  if (!siparis) return res.status(404).json({ hata: "Siparis bulunamadi." });

  const mevcutIndeks = siralama.indexOf(siparis.durum);
  const istenenIndeks = siralama.indexOf(durum);

  if (istenenIndeks !== mevcutIndeks + 1) {
    return res.status(400).json({ hata: "Gecersiz durum gecisi." });
  }

  siparis.durum = durum;
  await siparisleriYaz(siparisler);
  res.json(siparis);
});

// DELETE /api/siparisler/:id
app.delete("/api/siparisler/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ hata: "Gecersiz id." });

  const siparisler = await siparisleriOku();
  const siparis = siparisler.find(s => s.id === id);
  if (!siparis) return res.status(404).json({ hata: "Siparis bulunamadi." });

  if (siparis.durum !== "hazirlaniyor") {
    return res.status(400).json({ hata: "Hazirlanmis bir siparis iptal edilemez." });
  }

  const yeniListe = siparisler.filter(s => s.id !== id);
  await siparisleriYaz(yeniListe);
  res.status(204).end();
});

// 404
app.use((req, res) => {
  res.status(404).json({ hata: "Sayfa bulunamadi." });
});

// Hata yakalayici
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ hata: "Gecersiz JSON." });
  }
  console.error(err);
  res.status(500).json({ hata: "Sunucu hatasi." });
});

app.listen(PORT, () => {
  console.log(`Mavi Dalga Kafe API calisiyor: http://localhost:${PORT}`);
});
