// denetim.js - Denetim fonksiyonlari

export const KATEGORILER = ["kahve", "soguk-icecek", "tatli", "atistirmalik"];

export function urunDenetle(govde) {
  const hatalar = [];
  const g = govde || {};

  // ad
  const ad = typeof g.ad === "string" ? g.ad.trim() : "";
  if (ad.length < 2 || ad.length > 40) {
    hatalar.push("Ad 2 ile 40 karakter arasinda olmali.");
  }

  // kategori
  if (!KATEGORILER.includes(g.kategori)) {
    hatalar.push("Gecersiz kategori.");
  }

  // fiyat
  if (!Number.isInteger(g.fiyat) || g.fiyat < 1 || g.fiyat > 2000) {
    hatalar.push("Fiyat 1 ile 2000 arasinda bir tam sayi olmali.");
  }

  // aciklama
  if (typeof g.aciklama !== "string" || g.aciklama.length > 200) {
    hatalar.push("Aciklama en fazla 200 karakter olmali.");
  }

  // vejetaryen
  if (typeof g.vejetaryen !== "boolean") {
    hatalar.push("Vejetaryen true ya da false olmali.");
  }

  // stokta
  if (typeof g.stokta !== "boolean") {
    hatalar.push("Stokta true ya da false olmali.");
  }

  return hatalar;
}

export function siparisDenetle(govde, urunler) {
  const hatalar = [];
  const g = govde || {};

  // masaNo
  if (!Number.isInteger(g.masaNo) || g.masaNo < 1 || g.masaNo > 30) {
    hatalar.push("Masa numarasi 1 ile 30 arasinda bir tam sayi olmali.");
  }

  // kalemler
  if (!Array.isArray(g.kalemler) || g.kalemler.length === 0) {
    hatalar.push("Kalemler bos olmayan bir dizi olmali.");
    return hatalar;
  }

  const kullanilanIdler = new Set();

  g.kalemler.forEach((kalem, indeks) => {
    const no = indeks + 1;
    if (!kalem || typeof kalem !== "object") {
      hatalar.push(`${no}. kalem: Gecersiz kalem.`);
      return;
    }

    const urun = urunler.find(u => u.id === kalem.urunId);
    if (!urun) {
      hatalar.push(`${no}. kalem: Urun bulunamadi.`);
    } else if (!urun.stokta) {
      hatalar.push(`${no}. kalem: Bu urun su an stokta yok.`);
    }

    if (!Number.isInteger(kalem.adet) || kalem.adet < 1 || kalem.adet > 10) {
      hatalar.push(`${no}. kalem: Adet 1 ile 10 arasinda bir tam sayi olmali.`);
    }

    if (kullanilanIdler.has(kalem.urunId)) {
      hatalar.push(`${no}. kalem: Ayni urun birden fazla kalemde olamaz.`);
    }
    kullanilanIdler.add(kalem.urunId);
  });

  return hatalar;
}
