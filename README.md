# Indonesia LULC Explorer

<p>
  <img src="https://img.shields.io/badge/Google_Earth_Engine-4285F4?style=flat&logo=googleearthengine&logoColor=FFFFFF" alt="Google Earth Engine" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=1D1D1F" alt="JavaScript" />
  <img src="https://img.shields.io/badge/MapBiomas_Col_5.0-047857?style=flat" alt="MapBiomas Col 5.0" />
  <img src="https://img.shields.io/badge/Dynamic_World_%7C_Esri_%7C_ESA-B45309?style=flat" alt="Dynamic World Esri ESA" />
  <img src="https://img.shields.io/badge/Bilingual-EN_%2F_ID-1D4ED8?style=flat" alt="Bilingual EN/ID" />
  <img src="https://img.shields.io/badge/License-MIT-334155?style=flat" alt="MIT License" />
</p>

Multi-source **Google Earth Engine (GEE)** application to visualize, split-swipe compare, quantify area statistics, and export **Indonesia Land Use / Land Cover (LULC)** maps from **4 public geospatial datasets (`10 m` and `30 m`, `1990–2026`)**.

**[Open Live GEE App](https://ee-rdhgstwnn18.projects.earthengine.app/view/indonesia-lulc-explorer)** · **[Portfolio (rdhgstwn.vercel.app)](https://rdhgstwn.vercel.app)** · **[Main Script](./indonesia-lulc-explorer.js)**

## Application Preview

| Single Map & Analytics (MapBiomas Col 5.0 · 2025) | Split-Swipe Compare (MapBiomas 2025 vs Dynamic World 2026) |
| :---: | :---: |
| ![Single Map Preview](./docs/preview-single-map.png) | ![Split Compare Preview](./docs/preview-split-compare.png) |

---

## Supported Datasets (`1990–2026`)

One unified workspace for 4 public land cover catalogs in Google Earth Engine. Available years, native area calculation scale, export scale, legends, and chart colors adapt automatically to the selected dataset.

| Dataset | Source & Sensor | Native Scale | Temporal Span | Classes | GEE Asset ID |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **MapBiomas Indonesia Col 5.0** | Landsat (MapBiomas Indonesia) | `30 m` | `1990–2025` | `21` (+ Cloud) | `projects/mapbiomas-public/assets/indonesia/lulc/collection5/mapbiomas_indonesia_collection5_coverage_v1` |
| **Google Dynamic World V1** | Sentinel-2 (Google & WRI) | `10 m` | `2015–2026` *(NRT)* | `9` | `GOOGLE/DYNAMICWORLD/V1` |
| **Esri 10m Annual Land Cover** | Sentinel-2 (Impact Observatory) | `10 m` | `2017–2025` | `9` | `projects/sat-io/open-datasets/landcover/ESRI_Global-LULC_10m_TS` |
| **ESA WorldCover** | Sentinel-1 & Sentinel-2 (ESA) | `10 m` | `2020–2021` | `11` | `ESA/WorldCover/v100` (2020) & `ESA/WorldCover/v200` (2021) |

> **Note on KLHK / Ministry of Forestry data:** Indonesia's official 23-class KLHK land cover map is not hosted as a public Google Earth Engine asset. Official releases are published as vector/web services via [SIGAP Kemenhut](https://sigap.kehutanan.go.id) and [SIMONTANA](https://simontana.kehutanan.go.id).

---

## Key Capabilities

- **Modern Multi-Source AOI Boundaries (Indonesia-Scoped):**
  - **FAO GAUL 2025** (`FAO/GAUL/2025/level0..2`) — latest UN/FAO administrative boundaries with case-insensitive search.
  - **geoBoundaries v6.0.0** (`WM/geoLab/geoBoundaries/600/ADM0..ADM2`, filtered `shapeGroup == 'IDN'`) — open-license boundaries reflecting Indonesia's 38 provinces and modern regency splits.
  - **FAO GAUL 2015** (`FAO/GAUL/2015/level0..2`) — legacy compatibility fallback.
  - **Personal GEE Asset** folder scanner for custom Shapefiles (`FeatureCollection`, such as official BIG / Kemendagri boundaries) + interactive Polygon and Rectangle drawing tools.
- **Single Map & Split-Swipe Compare Modes:**
  - **Single Map:** Renders a dataset/year with total area KPI, sorted class table (`Ha` & `%`), horizontal bar chart, and donut chart.
  - **Split-Swipe Compare:** Synchronized `ui.SplitPanel` slider to compare either **two years of the same dataset** (computing `Δ Ha` change tables and grouped comparison charts) or **two different datasets** (e.g., MapBiomas Col 5.0 2025 vs Google Dynamic World 2026).
- **Automatic MapBiomas Band Sync:** Dynamically reads available `classification_YYYY` bands from MapBiomas Collection 5.0 at startup.
- **Bilingual Graphite Pro UI (`EN` / `ID`):** Cached instant language switching (no server recomputation) plus collapsible left/right sidebars for full-screen map inspection.
- **Native-Resolution GeoTIFF Export (Code Editor):** Queues raster exports at native resolution (`30 m` for MapBiomas, `10 m` for Dynamic World, Esri, and ESA WorldCover) to Google Drive or GEE Asset (`EPSG:4326`).

---

## How to Run

### Option 1 — Live Earth Engine App (No Account Needed)
Open **[ee-rdhgstwnn18.projects.earthengine.app/view/indonesia-lulc-explorer](https://ee-rdhgstwnn18.projects.earthengine.app/view/indonesia-lulc-explorer)** in your browser:
1. Define an **Area of Interest (AOI)** via **FAO GAUL 2025**, **geoBoundaries v6.0.0**, or draw a polygon/rectangle on the map.
2. Choose **Single Map** or **Split Compare**.
3. Pick an **LULC Dataset** and **Classification Year** (use **Google Dynamic World V1** for 2026 near-real-time monitoring).
4. Click **Render LULC Map** or **Render Split Comparison**.

### Option 2 — GEE Code Editor (Required for GeoTIFF Exports & Private Assets)
1. Copy [`indonesia-lulc-explorer.js`](./indonesia-lulc-explorer.js) into [code.earthengine.google.com](https://code.earthengine.google.com/) and click **Run**.
2. Load an AOI (including private assets via `projects/<project-id>/assets`), select dataset/year, and render the map.
3. Configure export destination (`Google Drive` or `GEE Asset`), click **Queue Export Task**, then start the job in the **Tasks** tab.

---

## Classification Schemes

### MapBiomas Indonesia Collection 5.0 (`21` Classes + Cloud)

| Code | Class (English) | Kelas (Indonesia) | Hex Color |
| :---: | :--- | :--- | :---: |
| `3` | Forest Formation | Formasi Hutan | `#1f8d49` |
| `5` | Mangrove | Mangrove | `#04381d` |
| `76` | Peat Swamp Forest | Hutan Rawa Gambut | `#2f7360` |
| `11` | Wetland | Rawa | `#519799` |
| `12` | Savannah | Sabana | `#d6bc74` |
| `13` | Other Natural Vegetation | Tumbuhan Non-Hutan Lainnya | `#d89f5c` |
| `9` | Forest Plantation | Hutan Tanaman | `#7a6c00` |
| `80` | Timber Plantation | Kebun Kayu | `#7a5900` |
| `35` | Oil Palm | Kelapa Sawit | `#9065d0` |
| `40` | Rice Paddy | Sawah | `#f272c2` |
| `46` | Coffee | Kopi | `#eb7fa5` |
| `49` | Rubber | Karet | `#b77671` |
| `64` | Sago | Sagu | `#089767` |
| `48` | Perennial Crops | Tanaman Tahunan Lainnya | `#e6ccff` |
| `21` | Other Agriculture | Pertanian Lainnya | `#ffefc3` |
| `24` | Urban Area | Permukiman | `#d4271e` |
| `30` | Mining Pit | Lubang Tambang | `#9c0027` |
| `92` | Rocky Surface | Permukaan Berbatu | `#d98a45` |
| `25` | Other Non-Vegetation | Non-Vegetasi Lainnya | `#db4d4f` |
| `31` | Aquaculture | Tambak | `#091077` |
| `33` | River, Lake, Ocean | Sungai, Danau, Laut | `#2532e4` |
| `27` | Not Observed (Cloud) | Tidak Teramati (Awan) | `#ffffff` |

### 10 m Global Dataset Summaries

- **Google Dynamic World V1 (`9` classes, codes `0–8`):** Water, Trees, Grass, Flooded Vegetation, Crops, Shrub & Scrub, Built Area, Bare Ground, Snow & Ice (annual `mode` composite of the `label` band).
- **Esri 10m Annual Land Cover (`9` classes, codes `1, 2, 4, 5, 7, 8, 9, 10, 11`):** Water, Trees, Flooded Vegetation, Crops, Built Area, Bare Ground, Snow/Ice, Clouds, Rangeland.
- **ESA WorldCover (`11` classes, codes `10–100`):** Tree Cover, Shrubland, Grassland, Cropland, Built-up, Bare / Sparse Veg, Snow & Ice, Permanent Water Bodies, Herbaceous Wetland, Mangroves, Moss & Lichen.

---

## Repository Structure

```text
Indonesia-LULC-Explorer/
├── indonesia-lulc-explorer.js       # Main GEE script (Multi-Source LULC + Split Compare)
├── README.md                        # Project documentation
├── LICENSE                          # MIT License
├── docs/
│   ├── preview-single-map.png       # Single Map + Analytics preview
│   ├── preview-split-compare.png    # Split-Swipe Compare preview
│   └── gee-gallery-thumbnail.png    # Thumbnail for GEE Public Apps Gallery
├── .editorconfig
├── .gitignore
└── .vscode/
    └── extensions.json
```

---

## Technical Notes

- **10 m Area Reduction:** Sentinel-2 (`10 m`) datasets have 9× higher pixel density than Landsat (`30 m`). Interactive statistics use `bestEffort: true` (`maxPixels: 5e6`) so regency/site AOIs compute at native scale while avoiding server timeouts on large provinces. GeoTIFF exports always run at native resolution (`10 m` or `30 m`).
- **Administrative Boundaries:** Use **FAO GAUL 2025** or **geoBoundaries v6.0.0** for modern Indonesian provinces and regencies, or load official BIG / Kemendagri shapefiles via **My GEE Asset** in Code Editor.

---

## Data Attribution & License

- **MapBiomas Indonesia Col 5.0:** [MapBiomas Indonesia](https://mapbiomas.id) / [MapBiomas Landy](https://landy.mapbiomas.id)
- **Dynamic World V1:** Google & World Resources Institute ([dynamicworld.app](https://dynamicworld.app))
- **Esri 10m Annual Land Cover:** Impact Observatory, Microsoft & Esri (via Awesome GEE Community Catalog)
- **ESA WorldCover:** European Space Agency ([esa-worldcover.org](https://esa-worldcover.org))
- **Administrative Boundaries:** FAO GAUL (`2025` & `2015`) & William & Mary geoLab geoBoundaries (`v6.0.0`)
- **Source Code:** Licensed under the [MIT License](./LICENSE) — built by **Ridho Gustiawan** ([Portfolio](https://rdhgstwn.vercel.app) · [GitHub](https://github.com/rdhgstwn) · [LinkedIn](https://www.linkedin.com/in/rdhgstwn)).
