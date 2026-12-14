# Indonesia LULC Explorer

<p>
  <img src="https://img.shields.io/badge/Google_Earth_Engine-4285F4?style=flat&logo=googleearthengine&logoColor=FFFFFF" alt="Google Earth Engine" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=1D1D1F" alt="JavaScript" />
  <img src="https://img.shields.io/badge/MapBiomas_Col_5.0-047857?style=flat" alt="MapBiomas Col 5.0" />
  <img src="https://img.shields.io/badge/Dynamic_World_%7C_Esri_%7C_ESA-B45309?style=flat" alt="Dynamic World Esri ESA" />
  <img src="https://img.shields.io/badge/Bilingual-ID_%2F_EN-1D4ED8?style=flat" alt="Bilingual ID/EN" />
  <img src="https://img.shields.io/badge/License-MIT-334155?style=flat" alt="MIT License" />
</p>

Aplikasi **Google Earth Engine (GEE)** multi-sumber untuk memvisualisasikan, membandingkan (*split-swipe*), menghitung luas, dan mengekspor peta **Land Use / Land Cover (LULC)** Indonesia dari 4 dataset geospasial publik (resolusi **10m** hingga **30m**, cakupan historis **1990 hingga 2026**).

**[Buka Live GEE App](https://ee-rdhgstwnn18.projects.earthengine.app/view/indonesia-lulc-explorer)** · **[Portfolio (rdhgstwn.vercel.app)](https://rdhgstwn.vercel.app)** · **[Skrip Utama](./indonesia-lulc-explorer.js)**

## Preview Aplikasi

| Peta Tunggal & Statistik (MapBiomas Col 5.0 · 2025) | Split-Swipe Compare (MapBiomas 2025 vs Dynamic World 2026) |
| :---: | :---: |
| ![Single Map Preview](./docs/preview-single-map.png) | ![Split Compare Preview](./docs/preview-split-compare.png) |

## Dataset yang Didukung

Satu antarmuka untuk 4 katalog tutupan lahan publik di Google Earth Engine. Daftar tahun, resolusi kalkulasi luas, skala ekspor, legenda, dan warna grafik menyesuaikan otomatis sesuai dataset yang dipilih.

| Dataset | Sumber & Sensor | Resolusi | Tahun | Kelas | Asset ID GEE |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **MapBiomas Indonesia Col 5.0** | Landsat (MapBiomas Indonesia) | `30m` | `1990-2025` | `21` (+ Awan) | `projects/mapbiomas-public/assets/indonesia/lulc/collection5/mapbiomas_indonesia_collection5_coverage_v1` |
| **Google Dynamic World V1** | Sentinel-2 (Google & WRI) | `10m` | `2015-2026` *(NRT)* | `9` | `GOOGLE/DYNAMICWORLD/V1` |
| **Esri 10m Annual Land Cover** | Sentinel-2 (Impact Observatory) | `10m` | `2017-2025` | `9` | `projects/sat-io/open-datasets/landcover/ESRI_Global-LULC_10m_TS` |
| **ESA WorldCover** | Sentinel-1 & Sentinel-2 (ESA) | `10m` | `2020-2021` | `11` | `ESA/WorldCover/v100` (2020) & `ESA/WorldCover/v200` (2021) |

> **Catatan tentang data KLHK / Kemenhut:** Peta Penutupan Lahan 23 kelas resmi KLHK/Kemenhut tidak tersedia sebagai *public asset* di Google Earth Engine. Sumber resminya dipublikasikan dalam bentuk vektor/web service melalui [SIGAP Kemenhut](https://sigap.kehutanan.go.id) dan [SIMONTANA](https://simontana.kehutanan.go.id).

## Fitur Utama

- **Multi-sumber Area of Interest (AOI):**
  1. Pencarian batas administrasi khusus Indonesia yang tidak peka huruf besar/kecil melalui **FAO GAUL 2025** (`FAO/GAUL/2025/level0..2`), **geoBoundaries v6.0.0** (`WM/geoLab/geoBoundaries/600/ADM0..ADM2`, mencakup 38 provinsi & kabupaten/kota pemekaran terbaru), dan **FAO GAUL 2015** (cadangan kompatibilitas).
  2. Pemindaian dan pemuatan batas wilayah (`FeatureCollection` / SHP) dari folder GEE Asset pribadi pengguna (seperti batas resmi BIG / Kemendagri).
  3. Digitasi manual poligon atau kotak langsung di peta.
- **Mode Peta Tunggal & Split-Swipe Compare:**
  - **Peta Tunggal:** Tampilkan satu dataset dan satu tahun lengkap dengan KPI luas total, tabel kelas terurut beserta persentase (`%`), grafik batang horizontal, dan grafik donat.
  - **Split-Swipe Compare:** Geser pembatas tengah peta (`ui.SplitPanel` tersinkronisasi) untuk membandingkan **dua tahun pada dataset yang sama** (menghasilkan tabel perubahan luas `Δ Ha` dan grafik perbandingan batang ganda) atau **dua dataset berbeda** (misalnya MapBiomas Col 5.0 2025 vs Google Dynamic World 2026).
- **Sinkronisasi band MapBiomas otomatis:** Membaca band `classification_YYYY` langsung dari asset MapBiomas Collection 5.0 saat aplikasi dibuka.
- **Antarmuka dwibahasa & panel fleksibel:** Pilihan Bahasa Indonesia dan Inggris (`ID` / `EN`) dengan cache statistik (pindah bahasa tidak menghitung ulang ke server GEE), ditambah tombol buka/tutup panel kiri dan kanan untuk layar penuh.
- **Ekspor GeoTIFF resolusi asli (via GEE Code Editor):** Mengekspor raster layer aktif pada skala aslinya (`30m` untuk MapBiomas, `10m` untuk Dynamic World, Esri, dan ESA WorldCover) ke Google Drive atau GEE Asset (`EPSG:4326`).

## Cara Menggunakan

### 1. Lewat Live App (Visualisasi, Perbandingan & Statistik)

Buka tautan Live App di browser (tanpa akun GEE):

1. Tentukan **Area of Interest (AOI)** melalui pencarian wilayah **FAO GAUL 2025** / **geoBoundaries v6.0.0** atau gambar poligon/kotak di peta.
2. Pilih mode **Peta Tunggal** atau **Split Bandingkan**.
3. Pilih **Dataset LULC** dan **Tahun Klasifikasi** (untuk pantauan terbaru 2026, pilih **Google Dynamic World V1**).
4. Klik **Tampilkan Peta LULC** atau **Tampilkan Perbandingan Split**.

### 2. Lewat GEE Code Editor (Untuk Ekspor GeoTIFF & Aset Pribadi)

Google Earth Engine membatasi `Export.image.toDrive` dan `Export.image.toAsset` hanya di Code Editor:

1. Buka [Google Earth Engine Code Editor](https://code.earthengine.google.com/).
2. Buat skrip baru lalu salin seluruh isi [indonesia-lulc-explorer.js](./indonesia-lulc-explorer.js).
3. Klik **Run**.
4. Muat AOI (termasuk opsi folder asset pribadi dengan format `projects/<project-id>/assets`), pilih dataset dan tahun, lalu klik **Tampilkan Peta LULC**.
5. Atur nama file dan tujuan ekspor (`Google Drive` atau `GEE Asset`), klik **Kirim Antrean Ekspor**, lalu buka tab **Tasks** di sisi kanan Code Editor dan klik **Run**.

## Skema Kelas Utama

### MapBiomas Indonesia Collection 5.0 (21 Kelas + Awan)

| Kode | Kelas (Indonesia) | Class (English) | Warna (Hex) |
| :---: | :--- | :--- | :---: |
| `3` | Formasi Hutan | Forest Formation | `#1f8d49` |
| `5` | Mangrove | Mangrove | `#04381d` |
| `76` | Hutan Rawa Gambut | Peat Swamp Forest | `#2f7360` |
| `11` | Rawa | Wetland | `#519799` |
| `12` | Sabana | Savannah | `#d6bc74` |
| `13` | Tumbuhan Non-Hutan Lainnya | Other Natural Vegetation | `#d89f5c` |
| `9` | Hutan Tanaman | Forest Plantation | `#7a6c00` |
| `80` | Kebun Kayu | Timber Plantation | `#7a5900` |
| `35` | Kelapa Sawit | Oil Palm | `#9065d0` |
| `40` | Sawah | Rice Paddy | `#f272c2` |
| `46` | Kopi | Coffee | `#eb7fa5` |
| `49` | Karet | Rubber | `#b77671` |
| `64` | Sagu | Sago | `#089767` |
| `48` | Tanaman Tahunan Lainnya | Perennial Crops | `#e6ccff` |
| `21` | Pertanian Lainnya | Other Agriculture | `#ffefc3` |
| `24` | Permukiman | Urban Area | `#d4271e` |
| `30` | Lubang Tambang | Mining Pit | `#9c0027` |
| `92` | Permukaan Berbatu | Rocky Surface | `#d98a45` |
| `25` | Non-Vegetasi Lainnya | Other Non-Vegetation | `#db4d4f` |
| `31` | Tambak | Aquaculture | `#091077` |
| `33` | Sungai, Danau, Laut | River, Lake, Ocean | `#2532e4` |
| `27` | Tidak Teramati (Awan) | Not Observed (Cloud) | `#ffffff` |

### Ringkasan Dataset 10m

- **Google Dynamic World V1 (9 kelas, kode `0-8`):** Tubuh Air, Pepohonan, Padang Rumput, Vegetasi Tergenang, Lahan Pertanian, Semak & Belukar, Lahan Terbangun, Tanah Terbuka, Salju & Es (dihitung dari `mode` komposit tahunan band `label`).
- **Esri 10m Annual Land Cover (9 kelas, kode `1, 2, 4, 5, 7, 8, 9, 10, 11`):** Tubuh Air, Pepohonan, Vegetasi Tergenang, Lahan Pertanian, Lahan Terbangun, Tanah Terbuka, Salju & Es, Awan, Padang Rumput & Semak.
- **ESA WorldCover (11 kelas, kode `10-100`):** Tutupan Pohon, Semak Belukar, Padang Rumput, Lahan Pertanian, Lahan Terbangun, Lahan Terbuka, Salju & Es, Badan Air Permanen, Lahan Basah Bervegetasi, Mangrove, Lumut & Lichen.

## Struktur Repositori

```text
.
├── indonesia-lulc-explorer.js  # Skrip utama GEE (Multi-Source LULC + Split Compare)
├── README.md                   # Dokumentasi proyek
├── LICENSE                     # Lisensi MIT
├── docs/
│   ├── preview-single-map.png  # Screenshot mode Peta Tunggal + statistik
│   ├── preview-split-compare.png # Screenshot mode Split-Swipe Compare
│   └── gee-gallery-thumbnail.png # Thumbnail untuk GEE Public Apps Gallery
├── .editorconfig               # Standar format kode
├── .gitignore                  # Daftar file yang diabaikan Git
└── .vscode/
    └── extensions.json         # Rekomendasi ekstensi editor (kompatibel Open VSX)
```

## Batasan Teknis

- **Kalkulasi pada resolusi 10m:** Dataset Sentinel-2 (`10m`) memiliki kerapatan piksel 9 kali lebih tinggi daripada Landsat (`30m`). Statistik interaktif menggunakan `bestEffort: true` (`maxPixels: 5e6`) agar area kabupaten/tapak dihitung pada resolusi asli sekaligus mencegah *timeout* pada cakupan provinsi luas. Ekspor GeoTIFF tetap selalu berjalan pada resolusi asli (`10m` atau `30m`).
- **Batas administrasi publik:** Gunakan **FAO GAUL 2025** atau **geoBoundaries v6.0.0** untuk cakupan provinsi dan kabupaten/kota terbaru Indonesia, atau unggah batas resmi BIG/Kemendagri melalui **Aset GEE Saya / Tabel Proyek** di Code Editor.
- **Bahasa bawaan:** Aplikasi dimulai dalam Bahasa Indonesia (`switchLang('ID')` pada baris terakhir). Ubah ke `switchLang('EN')` jika ingin membuka aplikasi dalam Bahasa Inggris secara bawaan.

## Atribusi Data

- **MapBiomas Indonesia Collection 5.0:** [MapBiomas Indonesia](https://mapbiomas.id) / [MapBiomas Landy](https://landy.mapbiomas.id).
- **Dynamic World V1:** Google & World Resources Institute ([dynamicworld.app](https://dynamicworld.app)).
- **Esri 10m Annual Land Cover:** Impact Observatory, Microsoft, dan Esri (via Awesome GEE Community Catalog).
- **ESA WorldCover:** European Space Agency ([esa-worldcover.org](https://esa-worldcover.org)).
- **Batas Administrasi Publik:** FAO GAUL (`2025` & `2015`) dan William & Mary geoLab geoBoundaries (`v6.0.0`).

## Penulis

**Ridho Gustiawan** (GIS & Remote Sensing Analyst)  
[Portfolio](https://rdhgstwn.vercel.app) · [GitHub](https://github.com/rdhgstwn) · [LinkedIn](https://www.linkedin.com/in/rdhgstwn)
