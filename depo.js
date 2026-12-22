// depo.js - Dosya okuma ve yazma islemleri

import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

const urunlerYolu = join(__dirname, "urunler.json");
const siparislerYolu = join(__dirname, "siparisler.json");

export async function urunleriOku() {
  try {
    const veri = await readFile(urunlerYolu, "utf-8");
    return JSON.parse(veri);
  } catch {
    return [];
  }
}

export async function urunleriYaz(urunler) {
  await writeFile(urunlerYolu, JSON.stringify(urunler, null, 2), "utf-8");
}

export async function siparisleriOku() {
  try {
    const veri = await readFile(siparislerYolu, "utf-8");
    return JSON.parse(veri);
  } catch {
    return [];
  }
}

export async function siparisleriYaz(siparisler) {
  await writeFile(siparislerYolu, JSON.stringify(siparisler, null, 2), "utf-8");
}
