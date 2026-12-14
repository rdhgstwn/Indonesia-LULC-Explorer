// ============================================================================
// Indonesia LULC Explorer (Multi-Source Google Earth Engine App & Script)
// Author   : Ridho Gustiawan (https://github.com/rdhgstwn)
// Datasets : MapBiomas Indonesia Col 5.0 (30m, 1990-2025)
//            Google Dynamic World V1 (10m, 2015-2026 Near Real-Time)
//            Esri 10m Annual Land Cover (10m, 2017-2025)
//            ESA WorldCover v100/v200 (10m, 2020-2021)
// License  : MIT
// ============================================================================

// 1. HELPER TO BUILD YEAR ARRAYS (DESCENDING)
// ----------------------------------------------------------------------------
function buildYearsDesc(startYear, endYear) {
  var list = [];
  for (var y = endYear; y >= startYear; y--) {
    list.push(String(y));
  }
  return list;
}

// 2. MULTI-SOURCE DATASET REGISTRY
// ----------------------------------------------------------------------------
var DATASET_ORDER = ['mapbiomas_c5', 'dynamic_world', 'esri_10m', 'esa_worldcover'];

var DATASETS = {
  mapbiomas_c5: {
    key: 'mapbiomas_c5',
    name: {
      id: 'MapBiomas Indonesia Col 5.0 (30m · 21 Kelas)',
      en: 'MapBiomas Indonesia Col 5.0 (30m · 21 Classes)'
    },
    shortName: 'MapBiomas ID C5',
    assetId: 'projects/mapbiomas-public/assets/indonesia/lulc/collection5/mapbiomas_indonesia_collection5_coverage_v1',
    scale: 30,
    years: buildYearsDesc(1990, 2025),
    defaultYear: '2025',
    meta: {
      id: 'Landsat 30m · 1990-2025 · 21 kelas Indonesia',
      en: 'Landsat 30m · 1990-2025 · 21 Indonesia classes'
    },
    getImage: function(year, roiGeom) {
      return ee.Image(this.assetId)
        .select('classification_' + year)
        .clip(roiGeom)
        .rename('lulc');
    },
    classes: [
      { value: 3,  id: 'Formasi Hutan',              en: 'Forest Formation',         color: '#1f8d49' },
      { value: 5,  id: 'Mangrove',                   en: 'Mangrove',                 color: '#04381d' },
      { value: 76, id: 'Hutan Rawa Gambut',          en: 'Peat Swamp Forest',        color: '#2f7360' },
      { value: 11, id: 'Rawa',                       en: 'Wetland',                  color: '#519799' },
      { value: 12, id: 'Sabana',                     en: 'Savannah',                 color: '#d6bc74' },
      { value: 13, id: 'Veg. Non-Hutan Lainnya',     en: 'Other Natural Veg.',       color: '#d89f5c' },
      { value: 9,  id: 'Hutan Tanaman',              en: 'Forest Plantation',        color: '#7a6c00' },
      { value: 80, id: 'Kebun Kayu',                 en: 'Timber Plantation',        color: '#7a5900' },
      { value: 35, id: 'Kelapa Sawit',               en: 'Oil Palm',                 color: '#9065d0' },
      { value: 40, id: 'Sawah',                      en: 'Rice Paddy',               color: '#f272c2' },
      { value: 46, id: 'Kopi',                       en: 'Coffee',                   color: '#eb7fa5' },
      { value: 49, id: 'Karet',                      en: 'Rubber',                   color: '#b77671' },
      { value: 64, id: 'Sagu',                       en: 'Sago',                     color: '#089767' },
      { value: 48, id: 'Tanaman Tahunan Lainnya',    en: 'Perennial Crops',          color: '#e6ccff' },
      { value: 21, id: 'Pertanian Lainnya',          en: 'Other Agriculture',        color: '#ffefc3' },
      { value: 24, id: 'Permukiman',                 en: 'Urban Area',               color: '#d4271e' },
      { value: 30, id: 'Lubang Tambang',             en: 'Mining Pit',               color: '#9c0027' },
      { value: 92, id: 'Permukaan Berbatu',          en: 'Rocky Surface',            color: '#d98a45' },
      { value: 25, id: 'Non-Vegetasi Lainnya',       en: 'Other Non-Vegetation',     color: '#db4d4f' },
      { value: 31, id: 'Tambak',                     en: 'Aquaculture',              color: '#091077' },
      { value: 33, id: 'Sungai, Danau, Laut',        en: 'River, Lake, Ocean',       color: '#2532e4' },
      { value: 27, id: 'Tidak Teramati (Awan)',      en: 'Not Observed (Cloud)',     color: '#ffffff' }
    ]
  },

  dynamic_world: {
    key: 'dynamic_world',
    name: {
      id: 'Google Dynamic World V1 (10m · s.d. 2026)',
      en: 'Google Dynamic World V1 (10m · up to 2026)'
    },
    shortName: 'Dynamic World',
    assetId: 'GOOGLE/DYNAMICWORLD/V1',
    scale: 10,
    years: buildYearsDesc(2015, 2026),
    defaultYear: '2026',
    meta: {
      id: 'Sentinel-2 10m · 2015-2026 (Near Real-Time · Mode Tahunan)',
      en: 'Sentinel-2 10m · 2015-2026 (Near Real-Time · Annual Mode)'
    },
    getImage: function(year, roiGeom) {
      var start = year + '-01-01';
      var end = (year + 1) + '-01-01';
      return ee.ImageCollection(this.assetId)
        .filterDate(start, end)
        .filterBounds(roiGeom)
        .select('label')
        .reduce(ee.Reducer.mode())
        .toUint8()
        .clip(roiGeom)
        .rename('lulc');
    },
    classes: [
      { value: 0, id: 'Tubuh Air',          en: 'Water',              color: '#419bdf' },
      { value: 1, id: 'Pepohonan',          en: 'Trees',              color: '#397d49' },
      { value: 2, id: 'Padang Rumput',      en: 'Grass',              color: '#88b053' },
      { value: 3, id: 'Vegetasi Tergenang', en: 'Flooded Vegetation', color: '#7a87c6' },
      { value: 4, id: 'Lahan Pertanian',    en: 'Crops',              color: '#e49635' },
      { value: 5, id: 'Semak & Belukar',    en: 'Shrub & Scrub',      color: '#dfc35a' },
      { value: 6, id: 'Lahan Terbangun',    en: 'Built Area',         color: '#c4281b' },
      { value: 7, id: 'Tanah Terbuka',      en: 'Bare Ground',        color: '#a59b8f' },
      { value: 8, id: 'Salju & Es',         en: 'Snow & Ice',         color: '#b39fe1' }
    ]
  },

  esri_10m: {
    key: 'esri_10m',
    name: {
      id: 'Esri 10m Annual Land Cover (10m · 2017-2025)',
      en: 'Esri 10m Annual Land Cover (10m · 2017-2025)'
    },
    shortName: 'Esri 10m LULC',
    assetId: 'projects/sat-io/open-datasets/landcover/ESRI_Global-LULC_10m_TS',
    scale: 10,
    years: buildYearsDesc(2017, 2025),
    defaultYear: '2025',
    meta: {
      id: 'Sentinel-2 10m · 2017-2025 · Impact Observatory',
      en: 'Sentinel-2 10m · 2017-2025 · Impact Observatory'
    },
    getImage: function(year, roiGeom) {
      var start = year + '-01-01';
      var end = (year + 1) + '-01-01';
      return ee.ImageCollection(this.assetId)
        .filterDate(start, end)
        .filterBounds(roiGeom)
        .mosaic()
        .select(0)
        .toUint8()
        .clip(roiGeom)
        .rename('lulc');
    },
    classes: [
      { value: 1,  id: 'Tubuh Air',             en: 'Water',              color: '#1a5bab' },
      { value: 2,  id: 'Pepohonan',             en: 'Trees',              color: '#358221' },
      { value: 4,  id: 'Vegetasi Tergenang',    en: 'Flooded Vegetation', color: '#87d19e' },
      { value: 5,  id: 'Lahan Pertanian',       en: 'Crops',              color: '#ffdb5c' },
      { value: 7,  id: 'Lahan Terbangun',       en: 'Built Area',         color: '#ed022a' },
      { value: 8,  id: 'Tanah Terbuka',         en: 'Bare Ground',        color: '#ede9e4' },
      { value: 9,  id: 'Salju & Es',            en: 'Snow & Ice',         color: '#f2faff' },
      { value: 10, id: 'Awan',                  en: 'Clouds',             color: '#c8c8c8' },
      { value: 11, id: 'Padang Rumput & Semak', en: 'Rangeland',          color: '#c6ad8d' }
    ]
  },

  esa_worldcover: {
    key: 'esa_worldcover',
    name: {
      id: 'ESA WorldCover (10m · 2020-2021)',
      en: 'ESA WorldCover (10m · 2020-2021)'
    },
    shortName: 'ESA WorldCover',
    assetId: 'ESA/WorldCover/v200',
    scale: 10,
    years: ['2021', '2020'],
    defaultYear: '2021',
    meta: {
      id: 'Sentinel-1 + Sentinel-2 10m · 2020 (v100) & 2021 (v200)',
      en: 'Sentinel-1 + Sentinel-2 10m · 2020 (v100) & 2021 (v200)'
    },
    getImage: function(year, roiGeom) {
      var assetPath = (year === 2020) ? 'ESA/WorldCover/v100' : 'ESA/WorldCover/v200';
      return ee.ImageCollection(assetPath)
        .first()
        .select('Map')
        .clip(roiGeom)
        .rename('lulc');
    },
    classes: [
      { value: 10,  id: 'Tutupan Pohon',           en: 'Tree Cover',             color: '#006400' },
      { value: 20,  id: 'Semak Belukar',           en: 'Shrubland',              color: '#ffbb22' },
      { value: 30,  id: 'Padang Rumput',           en: 'Grassland',              color: '#ffff4c' },
      { value: 40,  id: 'Lahan Pertanian',         en: 'Cropland',               color: '#f096ff' },
      { value: 50,  id: 'Lahan Terbangun',         en: 'Built-up',               color: '#fa0000' },
      { value: 60,  id: 'Lahan Terbuka',           en: 'Bare / Sparse Veg',      color: '#b4b4b4' },
      { value: 70,  id: 'Salju & Es',              en: 'Snow & Ice',             color: '#f0f0f0' },
      { value: 80,  id: 'Badan Air Permanen',      en: 'Permanent Water Bodies', color: '#0064c8' },
      { value: 90,  id: 'Lahan Basah Bervegetasi', en: 'Herbaceous Wetland',     color: '#0096a0' },
      { value: 95,  id: 'Mangrove',                en: 'Mangroves',              color: '#00cf75' },
      { value: 100, id: 'Lumut & Lichen',          en: 'Moss & Lichen',          color: '#fae6a0' }
    ]
  }
};

// 3. DESIGN THEME TOKENS (GRAPHITE PRO + DEEP PINE GIS — 1:1 SUITE SYSTEM)
// ----------------------------------------------------------------------------
var THEME = {
  font: 'sans-serif',
  bgSidebar: '#F5F5F7',
  bgCard: '#FFFFFF',
  bgInset: '#F5F5F7',
  headerBg: '#1D1D1F',
  border: '#E5E5EA',
  borderStrong: '#D2D2D7',
  inkPrimary: '#1D1D1F',
  inkSecondary: '#515154',
  inkMuted: '#6E6E73',
  textInverse: '#FFFFFF',
  accent: '#047857',
  accentDark: '#065F46',
  accentSoft: '#ECFDF5',
  accentPill: '#DCFCE7',
  accentBorder: '#A7F3D0',
  accentLink: '#34D399',
  danger: '#B91C1C',
  dangerSoft: '#FEF2F2',
  dangerBorder: '#FECACA',
  infoBg: '#EFF6FF',
  infoBorder: '#BFDBFE',
  infoInk: '#1D4ED8',
  warnBg: '#FFFBEB',
  warnBorder: '#FDE68A',
  warnInk: '#92400E',
  aoiStroke: '#DC2626',
  aoiFill: '#DC262614',
  compareLeftBar: '#515154',
  compareRightBar: '#047857'
};

// 4. APPLICATION STATE
// ----------------------------------------------------------------------------
var STATE = {
  lang: 'EN',
  viewMode: 'single',          // 'single' | 'compare'
  aoiMode: 'gaul25',           // 'gaul25' | 'geobnd' | 'gaul15' | 'asset'
  adminLevel: 'level2',        // 'level1' | 'level2' | 'level0'
  leftVisible: true,
  rightVisible: true,
  datasetLeft: 'mapbiomas_c5',
  yearLeft: 2025,
  datasetRight: 'dynamic_world',
  yearRight: 2026,
  roi: null,
  roiTitle: '',
  roiLayer: null,
  lulcImageLeft: null,
  lulcImageRight: null,
  lulcLayerSingle: null,
  cacheSingle: null,           // { dsKey, year, areaDict }
  cacheCompare: null,          // { left: {dsKey, year, areaDict}, right: {dsKey, year, areaDict} }
  lastStatus: { key: 'statusWait', extra: '', tone: 'info' }
};

// 5. BILINGUAL DICTIONARY (EN / ID)
// ----------------------------------------------------------------------------
var TXT = {
  EN: {
    appTitle: 'Indonesia LULC Explorer',
    appSub: 'Multi-Source Land Cover · 10m & 30m',
    authorPrefix: 'Author:',
    secAoi: 'Area of Interest (AOI)',
    lblAoiSource: 'Boundary Source',
    optGaul25: 'FAO GAUL 2025 (Latest UN/FAO)',
    optGeoBnd: 'geoBoundaries v6.0.0 (Open Global)',
    optGaul15: 'FAO GAUL 2015 (Legacy)',
    optAsset: 'My GEE Asset / Project Table',
    lblAdminLevel: 'Administrative Level (Indonesia)',
    optLevel1: 'Province (Level 1)',
    optLevel2: 'Regency / City (Level 2)',
    optLevel0: 'Country (Level 0 — Indonesia)',
    lblAdminName: 'Region Name (case-insensitive)',
    phAdmin: 'e.g. Jawa Barat, Bogor, Bali',
    btnSearchAdmin: 'Search & Load Boundary',
    lblAssetFolder: 'GEE Project / Asset Folder',
    phFolder: 'projects/your-project-id/assets',
    btnScanAsset: 'Scan Folder',
    lblSelectAsset: 'Select Boundary Table (SHP)',
    btnLoadAsset: 'Load Selected Asset',
    selEmpty: '-- Scan a folder first --',
    lblDrawDivider: 'Or draw directly on the map',
    btnPoly: 'Draw Polygon',
    btnRect: 'Draw Rectangle',
    btnClear: 'Clear AOI',
    secDataset: 'Dataset & View Mode',
    lblViewMode: 'Map Display Mode',
    btnModeSingle: 'Single Map',
    btnModeCompare: 'Split Compare',
    lblDatasetPrimary: 'LULC Dataset',
    lblDatasetLeft: 'Left Layer (A) — Dataset',
    lblYearPrimary: 'Classification Year',
    lblYearLeft: 'Left Layer (A) — Year',
    lblDatasetRight: 'Right Layer (B) — Dataset',
    lblYearRight: 'Right Layer (B) — Year',
    btnProcessSingle: 'Render LULC Map',
    btnProcessCompare: 'Render Split Comparison',
    secExport: 'Export Raster (GeoTIFF)',
    exportNote: 'Exports the active primary/left layer at native scale. Batch Drive/Asset export runs in GEE Code Editor (Tasks tab).',
    lblDest: 'Destination',
    lblTask: 'Task & File Name',
    phTask: 'Indonesia_LULC_Export',
    lblFolder: 'Drive Folder / Asset Path',
    phExportFolder: 'GEE_Exports',
    btnExport: 'Queue Export Task',
    secStats: 'Area Statistics & Charts',
    secLegend: 'Active Dataset Legend',
    emptyStatsTitle: 'No LULC map rendered yet',
    emptyStatsHint: '1. Select or draw an AOI on the left panel.\n2. Pick a dataset (up to 2026 via Dynamic World) and year.\n3. Click Render LULC Map or Split Compare.',
    kpiTotal: 'TOTAL AREA',
    kpiMeta: 'DATASET · YEAR',
    kpiScale: 'SCALE · CLASSES',
    kpiClassesUnit: 'classes',
    lblColClass: 'Class',
    lblColArea: 'Area (Ha / %)',
    lblColDelta: 'Change (Δ Ha)',
    lblLeftTag: 'LEFT (A)',
    lblRightTag: 'RIGHT (B)',
    lblChangeTitle: 'Land Cover Change Summary (A → B)',
    lblDualTitle: 'Cross-Dataset Comparison (A vs B)',
    chartBarTitle: 'Area per Class (Ha)',
    chartCompareTitle: 'Class Comparison (Ha)',
    chartBarX: 'Hectares (Ha)',
    chartPieTitle: 'Land Cover Share (%)',
    toggleLeftHide: 'Controls',
    toggleLeftShow: '+ Controls',
    toggleRightHide: 'Stats',
    toggleRightShow: '+ Stats',
    statusWait: 'Ready. Select or draw an AOI to start.',
    statusSyncYears: 'Syncing available MapBiomas Col 5.0 bands...',
    statusNeedRegion: 'Enter a region name before searching.',
    statusSearching: 'Searching Indonesia boundary: ',
    statusNotFound: 'No matching Indonesia boundary found for: ',
    statusLoadedGaul: 'AOI loaded: ',
    statusNeedFolder: 'Enter your GEE project or asset folder path first.',
    statusScanning: 'Scanning asset folder: ',
    statusNoAssets: 'No vector/table assets found. Check path format: projects/<id>/assets',
    statusFoundAssets: 'Found table assets: ',
    statusSelectValidAsset: 'Scan a folder and select a valid asset first.',
    statusLoadingAsset: 'Loading GEE table asset...',
    statusAssetFailed: 'Failed to load asset. Verify read access and path.',
    statusAssetLoaded: 'AOI asset loaded: ',
    statusCleared: 'AOI cleared. Select or draw a new area.',
    statusDrawPoly: 'Drawing mode active: click points on map to create a polygon.',
    statusDrawRect: 'Drawing mode active: click and drag on map to draw a rectangle.',
    statusDrawn: 'Custom AOI created. Pick dataset and year to render.',
    statusNeedAoi: 'Define an AOI before rendering the LULC map.',
    statusRendering: 'Rendering ',
    statusCalcProgress: 'Calculating pixel area at native resolution...',
    statusCalcCompareProgress: 'Calculating area statistics for Left (A) and Right (B)...',
    statusCalcDone: 'Map and area statistics ready: ',
    statusCalcFail: 'Area calculation timed out or failed. At 10m resolution, try a smaller AOI (regency or drawn polygon).',
    statusNoPixels: 'No classified pixels found inside this AOI for the selected dataset/year.',
    statusNeedMap: 'Render an LULC map before queuing an export task.',
    statusExportDrive: 'Export queued for Google Drive. Open the Tasks tab in Code Editor and click Run.',
    statusExportAsset: 'Export queued for GEE Asset. Open the Tasks tab in Code Editor and click Run.',
    statusExportUnavailable: 'Batch export requires GEE Code Editor. Copy indonesia-lulc-explorer.js into code.earthengine.google.com to export.',
    featuresUnit: 'features',
    swipeHint: 'Drag the center handle to compare'
  },
  ID: {
    appTitle: 'Indonesia LULC Explorer',
    appSub: 'Tutupan Lahan Multi-Sumber · 10m & 30m',
    authorPrefix: 'Penulis:',
    secAoi: 'Area Kajian (AOI)',
    lblAoiSource: 'Sumber Batas Wilayah',
    optGaul25: 'FAO GAUL 2025 (Terbaru UN/FAO)',
    optGeoBnd: 'geoBoundaries v6.0.0 (Global Terbuka)',
    optGaul15: 'FAO GAUL 2015 (Lama)',
    optAsset: 'Aset GEE Saya / Tabel Proyek',
    lblAdminLevel: 'Tingkat Administrasi (Indonesia)',
    optLevel1: 'Provinsi (Level 1)',
    optLevel2: 'Kabupaten / Kota (Level 2)',
    optLevel0: 'Negara (Level 0 — Indonesia)',
    lblAdminName: 'Nama Wilayah (tidak peka huruf besar)',
    phAdmin: 'cth: Jawa Barat, Bogor, Bali',
    btnSearchAdmin: 'Cari & Muat Batas',
    lblAssetFolder: 'Folder Proyek / Aset GEE',
    phFolder: 'projects/id-proyek-anda/assets',
    btnScanAsset: 'Pindai Folder',
    lblSelectAsset: 'Pilih Tabel Batas (SHP)',
    btnLoadAsset: 'Muat Aset Terpilih',
    selEmpty: '-- Pindai folder terlebih dahulu --',
    lblDrawDivider: 'Atau gambar langsung di peta',
    btnPoly: 'Gambar Poligon',
    btnRect: 'Gambar Kotak',
    btnClear: 'Bersihkan AOI',
    secDataset: 'Dataset & Mode Tampilan',
    lblViewMode: 'Mode Peta',
    btnModeSingle: 'Peta Tunggal',
    btnModeCompare: 'Split Bandingkan',
    lblDatasetPrimary: 'Dataset LULC',
    lblDatasetLeft: 'Sisi Kiri (A) — Dataset',
    lblYearPrimary: 'Tahun Klasifikasi',
    lblYearLeft: 'Sisi Kiri (A) — Tahun',
    lblDatasetRight: 'Sisi Kanan (B) — Dataset',
    lblYearRight: 'Sisi Kanan (B) — Tahun',
    btnProcessSingle: 'Tampilkan Peta LULC',
    btnProcessCompare: 'Tampilkan Perbandingan Split',
    secExport: 'Ekspor Raster (GeoTIFF)',
    exportNote: 'Mengekspor layer utama/kiri pada resolusi asli. Ekspor massal Drive/Asset hanya berjalan di GEE Code Editor (tab Tasks).',
    lblDest: 'Tujuan Ekspor',
    lblTask: 'Nama Tugas & File',
    phTask: 'Indonesia_LULC_Export',
    lblFolder: 'Folder Drive / Path Asset',
    phExportFolder: 'GEE_Exports',
    btnExport: 'Kirim Antrean Ekspor',
    secStats: 'Statistik Luas & Grafik',
    secLegend: 'Legenda Dataset Aktif',
    emptyStatsTitle: 'Belum ada peta LULC yang ditampilkan',
    emptyStatsHint: '1. Pilih atau gambar AOI pada panel kiri.\n2. Pilih dataset (hingga 2026 via Dynamic World) dan tahun.\n3. Klik Tampilkan Peta LULC atau Split Bandingkan.',
    kpiTotal: 'TOTAL LUAS',
    kpiMeta: 'DATASET · TAHUN',
    kpiScale: 'SKALA · KELAS',
    kpiClassesUnit: 'kelas',
    lblColClass: 'Kelas Tutupan Lahan',
    lblColArea: 'Luas (Ha / %)',
    lblColDelta: 'Selisih (Δ Ha)',
    lblLeftTag: 'KIRI (A)',
    lblRightTag: 'KANAN (B)',
    lblChangeTitle: 'Perubahan Tutupan Lahan (A → B)',
    lblDualTitle: 'Perbandingan Lintas Dataset (A vs B)',
    chartBarTitle: 'Luas per Kelas (Ha)',
    chartCompareTitle: 'Perbandingan Kelas (Ha)',
    chartBarX: 'Hektar (Ha)',
    chartPieTitle: 'Proporsi Tutupan Lahan (%)',
    toggleLeftHide: 'Kontrol',
    toggleLeftShow: '+ Kontrol',
    toggleRightHide: 'Statistik',
    toggleRightShow: '+ Statistik',
    statusWait: 'Siap. Pilih atau gambar AOI untuk memulai.',
    statusSyncYears: 'Menyinkronkan band tahun MapBiomas Col 5.0...',
    statusNeedRegion: 'Masukkan nama wilayah sebelum mencari.',
    statusSearching: 'Mencari batas wilayah Indonesia: ',
    statusNotFound: 'Wilayah Indonesia tidak ditemukan untuk: ',
    statusLoadedGaul: 'AOI dimuat: ',
    statusNeedFolder: 'Masukkan path proyek atau folder aset GEE terlebih dahulu.',
    statusScanning: 'Memindai folder aset: ',
    statusNoAssets: 'Tidak ditemukan aset vektor/tabel. Cek format: projects/<id>/assets',
    statusFoundAssets: 'Ditemukan aset tabel: ',
    statusSelectValidAsset: 'Pindai folder lalu pilih aset yang valid terlebih dahulu.',
    statusLoadingAsset: 'Memuat aset tabel GEE...',
    statusAssetFailed: 'Gagal memuat aset. Periksa hak akses dan path aset.',
    statusAssetLoaded: 'Aset AOI dimuat: ',
    statusCleared: 'AOI dibersihkan. Pilih atau gambar area baru.',
    statusDrawPoly: 'Mode gambar aktif: klik titik di peta untuk membentuk poligon.',
    statusDrawRect: 'Mode gambar aktif: klik dan seret di peta untuk membuat kotak.',
    statusDrawn: 'AOI kustom dibuat. Pilih dataset dan tahun lalu tampilkan peta.',
    statusNeedAoi: 'Tentukan AOI sebelum menampilkan peta LULC.',
    statusRendering: 'Memuat ',
    statusCalcProgress: 'Menghitung luas piksel pada resolusi asli...',
    statusCalcCompareProgress: 'Menghitung statistik luas Sisi Kiri (A) dan Sisi Kanan (B)...',
    statusCalcDone: 'Peta dan statistik luas selesai: ',
    statusCalcFail: 'Kalkulasi gagal atau melebihi batas waktu. Pada resolusi 10m, gunakan AOI kabupaten atau poligon lebih kecil.',
    statusNoPixels: 'Tidak ditemukan piksel terklasifikasi di dalam AOI ini untuk dataset/tahun terpilih.',
    statusNeedMap: 'Tampilkan peta LULC terlebih dahulu sebelum mengekspor.',
    statusExportDrive: 'Tugas ekspor dikirim ke Google Drive. Buka tab Tasks di Code Editor lalu klik Run.',
    statusExportAsset: 'Tugas ekspor dikirim ke GEE Asset. Buka tab Tasks di Code Editor lalu klik Run.',
    statusExportUnavailable: 'Ekspor massal memerlukan GEE Code Editor. Salin indonesia-lulc-explorer.js ke code.earthengine.google.com untuk ekspor.',
    featuresUnit: 'fitur',
    swipeHint: 'Geser pembatas tengah untuk membandingkan'
  }
};

function t(key) {
  return (TXT[STATE.lang] && TXT[STATE.lang][key]) || key;
}

function getDs(key) {
  return DATASETS[key] || DATASETS.mapbiomas_c5;
}

function getDsLabel(ds) {
  return STATE.lang === 'EN' ? ds.name.en : ds.name.id;
}

function getDsMeta(ds) {
  return STATE.lang === 'EN' ? ds.meta.en : ds.meta.id;
}

function getClassName(cls) {
  return STATE.lang === 'EN' ? cls.en : cls.id;
}

function formatHa(val) {
  var num = Number(val || 0);
  var sign = num < 0 ? '-' : '';
  return sign + Math.abs(num).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function formatSignedHa(val) {
  var num = Number(val || 0);
  var sign = num > 0 ? '+' : (num < 0 ? '-' : '');
  return sign + Math.abs(num).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function buildDatasetItems() {
  return DATASET_ORDER.map(function(k) {
    var ds = DATASETS[k];
    return { label: getDsLabel(ds), value: ds.key };
  });
}

// Reset GEE ui.Select cleanly (clearing to null first avoids "Select a value..." stale UI bug)
function resetSelect(selectWidget, items, targetValue) {
  selectWidget.setValue(null, false);
  selectWidget.items().reset(items);
  if (targetValue !== undefined && targetValue !== null) {
    selectWidget.setValue(targetValue, false);
  }
}

// 6. UI BUILDER HELPERS (STRICT GEE UI API PROPERTIES ONLY)
// ----------------------------------------------------------------------------
var langRegistry = [];

function registerI18n(key, type, widget) {
  langRegistry.push({ key: key, type: type, widget: widget });
  return widget;
}

function makeCard(widgets) {
  return ui.Panel({
    widgets: widgets || [],
    layout: ui.Panel.Layout.flow('vertical'),
    style: {
      backgroundColor: THEME.bgCard,
      border: '1px solid ' + THEME.border,
      borderRadius: '8px',
      padding: '12px',
      margin: '0 0 10px 0',
      stretch: 'horizontal'
    }
  });
}

function makeSectionTitle(key, stepNum) {
  var titleLbl = registerI18n(key, 'label', ui.Label(t(key), {
    fontFamily: THEME.font,
    fontSize: '12px',
    fontWeight: 'bold',
    color: THEME.inkPrimary,
    margin: '1px 0 0 0',
    backgroundColor: '#00000000'
  }));
  if (!stepNum) {
    titleLbl.style().set({
      margin: '0 0 8px 0',
      padding: '0 0 6px 0',
      borderWidth: '0px 0px 1px 0px',
      borderStyle: 'solid',
      borderColor: THEME.border,
      stretch: 'horizontal'
    });
    return titleLbl;
  }
  var pill = ui.Label(String(stepNum), {
    fontFamily: THEME.font,
    fontSize: '10px',
    fontWeight: 'bold',
    color: THEME.accentDark,
    backgroundColor: THEME.accentPill,
    padding: '2px 7px',
    borderRadius: '10px',
    margin: '1px 7px 0 0'
  });
  return ui.Panel([pill, titleLbl], ui.Panel.Layout.flow('horizontal'), {
    margin: '0 0 6px 0',
    padding: '0 0 6px 0',
    borderWidth: '0px 0px 1px 0px',
    borderStyle: 'solid',
    borderColor: THEME.border,
    stretch: 'horizontal',
    backgroundColor: '#00000000'
  });
}

function makeFieldLabel(key) {
  return registerI18n(key, 'label', ui.Label(t(key), {
    fontFamily: THEME.font,
    fontSize: '11px',
    fontWeight: 'bold',
    color: THEME.inkSecondary,
    margin: '6px 0 2px 0',
    backgroundColor: '#00000000'
  }));
}

function makeHintLabel(key) {
  return registerI18n(key, 'label', ui.Label(t(key), {
    fontFamily: THEME.font,
    fontSize: '10px',
    color: THEME.inkMuted,
    margin: '6px 0 4px 0',
    backgroundColor: '#00000000'
  }));
}

function makeTextbox(placeholderKey, initialValue) {
  return registerI18n(placeholderKey, 'textbox', ui.Textbox({
    placeholder: t(placeholderKey),
    value: initialValue || '',
    style: {
      fontFamily: THEME.font,
      fontSize: '11px',
      color: THEME.inkPrimary,
      stretch: 'horizontal',
      margin: '2px 0 4px 0'
    }
  }));
}

function makeButton(labelKey, onClickFn, variant, fixedWidth) {
  var color = THEME.inkPrimary;
  var weight = 'normal';
  if (variant === 'primary') {
    color = THEME.accentDark;
    weight = 'bold';
  } else if (variant === 'danger') {
    color = THEME.danger;
    weight = 'bold';
  } else if (variant === 'secondary') {
    color = THEME.inkPrimary;
    weight = 'bold';
  }

  var styleObj = {
    fontFamily: THEME.font,
    fontSize: '11px',
    fontWeight: weight,
    color: color,
    backgroundColor: '#00000000',
    padding: '0',
    margin: '3px 0'
  };
  if (fixedWidth) {
    styleObj.width = fixedWidth;
  } else {
    styleObj.stretch = 'horizontal';
  }

  return registerI18n(labelKey, 'button', ui.Button({
    label: t(labelKey),
    onClick: onClickFn,
    style: styleObj
  }));
}

function wrapPrimaryAction(buttonWidget) {
  return ui.Panel({
    widgets: [buttonWidget],
    layout: ui.Panel.Layout.flow('vertical'),
    style: {
      backgroundColor: THEME.accentSoft,
      border: '1px solid ' + THEME.accentBorder,
      borderRadius: '6px',
      padding: '3px',
      margin: '8px 0 2px 0',
      stretch: 'horizontal'
    }
  });
}

function makeRow(widgets, extraStyle) {
  var st = {
    stretch: 'horizontal',
    backgroundColor: '#00000000',
    margin: '2px 0',
    padding: '0'
  };
  if (extraStyle) {
    Object.keys(extraStyle).forEach(function(k) { st[k] = extraStyle[k]; });
  }
  return ui.Panel(widgets, ui.Panel.Layout.flow('horizontal'), st);
}

function makeHairline() {
  return ui.Label('', {
    backgroundColor: THEME.border,
    height: '1px',
    margin: '8px 0',
    padding: '0',
    stretch: 'horizontal'
  });
}

// 7. ROOT WORKSPACE LAYOUT (SINGLE MAP + SPLIT-SWIPE COMPARE PANEL)
// ----------------------------------------------------------------------------
var mainMap = ui.root.widgets().get(0);
ui.root.clear();
ui.root.setLayout(ui.Panel.Layout.flow('horizontal'));

var leftPanel = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    width: '340px',
    padding: '12px',
    backgroundColor: THEME.bgSidebar,
    borderWidth: '0px 1px 0px 0px',
    borderStyle: 'solid',
    borderColor: THEME.border
  }
});

var rightPanel = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    width: '380px',
    padding: '12px',
    backgroundColor: THEME.bgSidebar,
    borderWidth: '0px 0px 0px 1px',
    borderStyle: 'solid',
    borderColor: THEME.border
  }
});

ui.root.add(leftPanel);
ui.root.add(mainMap);
ui.root.add(rightPanel);

function configureBaseMap(mapWidget, showLayerList) {
  mapWidget.style().set({ cursor: 'crosshair' });
  mapWidget.setOptions('HYBRID');
  mapWidget.setControlVisibility({
    layerList: showLayerList,
    mapTypeControl: true,
    drawingToolsControl: false,
    scaleControl: true,
    zoomControl: true
  });
  mapWidget.setCenter(118.0, -2.5, 5);
}

configureBaseMap(mainMap, true);

// Dedicated Split-Swipe Compare Maps (linked synchronously)
var compareLeftMap = ui.Map();
var compareRightMap = ui.Map();
configureBaseMap(compareLeftMap, true);
configureBaseMap(compareRightMap, true);
compareRightMap.setControlVisibility({
  layerList: true,
  mapTypeControl: false,
  drawingToolsControl: false,
  scaleControl: false,
  zoomControl: false
});

var compareLinker = ui.Map.Linker([compareLeftMap, compareRightMap]);

var splitPanel = ui.SplitPanel({
  firstPanel: compareLeftMap,
  secondPanel: compareRightMap,
  orientation: 'horizontal',
  wipe: true,
  style: { stretch: 'both' }
});

// Compare side badges (bottom-left and bottom-right on split maps)
var badgeLeftLabel = ui.Label('', {
  fontFamily: THEME.font,
  fontSize: '11px',
  fontWeight: 'bold',
  color: THEME.inkPrimary,
  margin: '0',
  padding: '4px 8px',
  backgroundColor: '#00000000'
});
var badgeLeftPanel = ui.Panel({
  widgets: [badgeLeftLabel],
  style: {
    position: 'bottom-left',
    padding: '2px',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    border: '1px solid ' + THEME.borderStrong,
    borderRadius: '6px'
  }
});
compareLeftMap.add(badgeLeftPanel);

var badgeRightLabel = ui.Label('', {
  fontFamily: THEME.font,
  fontSize: '11px',
  fontWeight: 'bold',
  color: THEME.accentDark,
  margin: '0',
  padding: '4px 8px',
  backgroundColor: '#00000000'
});
var badgeRightPanel = ui.Panel({
  widgets: [badgeRightLabel],
  style: {
    position: 'bottom-right',
    padding: '2px',
    backgroundColor: 'rgba(236, 253, 245, 0.96)',
    border: '1px solid ' + THEME.accentBorder,
    borderRadius: '6px'
  }
});
compareRightMap.add(badgeRightPanel);

function updateCompareBadges() {
  var dsL = getDs(STATE.datasetLeft);
  var dsR = getDs(STATE.datasetRight);
  badgeLeftLabel.setValue(t('lblLeftTag') + ': ' + dsL.shortName + ' · ' + STATE.yearLeft);
  badgeRightLabel.setValue(t('lblRightTag') + ': ' + dsR.shortName + ' · ' + STATE.yearRight);
}

var drawingTools = mainMap.drawingTools();
drawingTools.setShown(false);

function resetDrawingLayer() {
  while (drawingTools.layers().length() > 0) {
    drawingTools.layers().remove(drawingTools.layers().get(0));
  }
  drawingTools.layers().add(ui.Map.GeometryLayer({
    geometries: [],
    name: 'AOI',
    color: THEME.aoiStroke
  }));
}
resetDrawingLayer();

// 8. FLOATING STATUS PILLS & TOOLBARS (SYNCED ACROSS SINGLE & COMPARE MAPS)
// ----------------------------------------------------------------------------
function createStatusPill() {
  var lbl = ui.Label(t('statusWait'), {
    fontFamily: THEME.font,
    fontSize: '11px',
    fontWeight: 'bold',
    color: THEME.infoInk,
    margin: '0',
    padding: '4px 8px',
    backgroundColor: '#00000000'
  });
  var pnl = ui.Panel({
    widgets: [lbl],
    style: {
      position: 'top-left',
      padding: '2px',
      backgroundColor: THEME.infoBg,
      border: '1px solid ' + THEME.infoBorder,
      borderRadius: '6px',
      shown: true
    }
  });
  return { label: lbl, panel: pnl };
}

var statusSingle = createStatusPill();
var statusCompare = createStatusPill();
mainMap.add(statusSingle.panel);
compareLeftMap.add(statusCompare.panel);

function setStatus(key, extra, tone) {
  var msgTone = tone || 'info';
  STATE.lastStatus = { key: key, extra: extra || '', tone: msgTone };

  var bg = THEME.infoBg;
  var bd = THEME.infoBorder;
  var fg = THEME.infoInk;
  if (msgTone === 'success') {
    bg = THEME.accentSoft;
    bd = THEME.accentBorder;
    fg = THEME.accentDark;
  } else if (msgTone === 'loading') {
    bg = THEME.warnBg;
    bd = THEME.warnBorder;
    fg = THEME.warnInk;
  } else if (msgTone === 'error') {
    bg = THEME.dangerSoft;
    bd = THEME.dangerBorder;
    fg = THEME.danger;
  }

  var textVal = t(key) + (extra ? String(extra) : '');
  [statusSingle, statusCompare].forEach(function(pill) {
    pill.label.setValue(textVal);
    pill.label.style().set('color', fg);
    pill.panel.style().set({
      backgroundColor: bg,
      border: '1px solid ' + bd
    });
  });
}

function toggleLeftPanel() {
  STATE.leftVisible = !STATE.leftVisible;
  leftPanel.style().set('shown', STATE.leftVisible);
  updateToolbarLabels();
}

function toggleRightPanel() {
  STATE.rightVisible = !STATE.rightVisible;
  rightPanel.style().set('shown', STATE.rightVisible);
  updateToolbarLabels();
}

function createMapToolbar() {
  var bLeft = ui.Button({
    label: t('toggleLeftHide'),
    onClick: toggleLeftPanel,
    style: {
      fontFamily: THEME.font,
      fontSize: '11px',
      color: THEME.inkPrimary,
      backgroundColor: '#00000000',
      margin: '0 2px',
      padding: '0'
    }
  });
  var bRight = ui.Button({
    label: t('toggleRightHide'),
    onClick: toggleRightPanel,
    style: {
      fontFamily: THEME.font,
      fontSize: '11px',
      color: THEME.inkPrimary,
      backgroundColor: '#00000000',
      margin: '0 2px',
      padding: '0'
    }
  });
  var bEN = ui.Button({
    label: 'EN',
    onClick: function() { switchLang('EN'); },
    style: {
      fontFamily: THEME.font,
      fontSize: '11px',
      color: THEME.inkSecondary,
      backgroundColor: '#00000000',
      margin: '0 1px 0 4px',
      padding: '0'
    }
  });
  var bID = ui.Button({
    label: 'ID',
    onClick: function() { switchLang('ID'); },
    style: {
      fontFamily: THEME.font,
      fontSize: '11px',
      fontWeight: 'bold',
      color: THEME.accentDark,
      backgroundColor: '#00000000',
      margin: '0 2px 0 1px',
      padding: '0'
    }
  });
  var pnl = ui.Panel({
    widgets: [bLeft, bRight, bEN, bID],
    layout: ui.Panel.Layout.flow('horizontal'),
    style: {
      position: 'top-right',
      padding: '4px 6px',
      backgroundColor: 'rgba(255, 255, 255, 0.94)',
      border: '1px solid ' + THEME.borderStrong,
      borderRadius: '8px'
    }
  });
  return { panel: pnl, btnLeft: bLeft, btnRight: bRight, btnEN: bEN, btnID: bID };
}

var toolbarSingle = createMapToolbar();
var toolbarCompare = createMapToolbar();
mainMap.add(toolbarSingle.panel);
compareRightMap.add(toolbarCompare.panel);

function updateToolbarLabels() {
  [toolbarSingle, toolbarCompare].forEach(function(tb) {
    tb.btnLeft.setLabel(STATE.leftVisible ? t('toggleLeftHide') : t('toggleLeftShow'));
    tb.btnLeft.style().set({
      fontWeight: STATE.leftVisible ? 'bold' : 'normal',
      color: STATE.leftVisible ? THEME.inkPrimary : THEME.accentDark
    });
    tb.btnRight.setLabel(STATE.rightVisible ? t('toggleRightHide') : t('toggleRightShow'));
    tb.btnRight.style().set({
      fontWeight: STATE.rightVisible ? 'bold' : 'normal',
      color: STATE.rightVisible ? THEME.inkPrimary : THEME.accentDark
    });
    tb.btnEN.style().set({
      fontWeight: STATE.lang === 'EN' ? 'bold' : 'normal',
      color: STATE.lang === 'EN' ? THEME.accentDark : THEME.inkSecondary
    });
    tb.btnID.style().set({
      fontWeight: STATE.lang === 'ID' ? 'bold' : 'normal',
      color: STATE.lang === 'ID' ? THEME.accentDark : THEME.inkSecondary
    });
  });
}

// 9. LEFT SIDEBAR — GRAPHITE PRO BRAND HEADER & WORKFLOW CARDS
// ----------------------------------------------------------------------------
var brandHeader = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    backgroundColor: THEME.headerBg,
    borderRadius: '8px',
    padding: '13px 14px',
    margin: '0 0 10px 0',
    stretch: 'horizontal'
  }
});

var lblAppTitle = registerI18n('appTitle', 'label', ui.Label(t('appTitle'), {
  fontFamily: THEME.font,
  fontSize: '14px',
  fontWeight: 'bold',
  color: THEME.textInverse,
  margin: '0 0 2px 0',
  backgroundColor: '#00000000'
}));

var lblAppSub = registerI18n('appSub', 'label', ui.Label(t('appSub'), {
  fontFamily: THEME.font,
  fontSize: '10.5px',
  color: '#D2D2D7',
  margin: '0 0 6px 0',
  backgroundColor: '#00000000'
}));

var authorBar = makeRow([
  registerI18n('authorPrefix', 'label', ui.Label(t('authorPrefix'), {
    fontFamily: THEME.font,
    fontSize: '10px',
    color: '#A1A1A6',
    margin: '0 4px 0 0',
    backgroundColor: '#00000000'
  })),
  ui.Label('Ridho Gustiawan', {
    fontFamily: THEME.font,
    fontSize: '10px',
    fontWeight: 'bold',
    color: THEME.accentLink,
    textDecoration: 'underline',
    margin: '0 8px 0 0',
    backgroundColor: '#00000000'
  }, 'https://rdhgstwn.vercel.app'),
  ui.Label('GitHub', {
    fontFamily: THEME.font,
    fontSize: '10px',
    color: '#D2D2D7',
    textDecoration: 'underline',
    margin: '0',
    backgroundColor: '#00000000'
  }, 'https://github.com/rdhgstwn/Indonesia-LULC-Explorer')
], { margin: '0' });

brandHeader.add(lblAppTitle);
brandHeader.add(lblAppSub);
brandHeader.add(authorBar);
leftPanel.add(brandHeader);

// --- CARD 1: AREA OF INTEREST (AOI) ---
var selAoiMode = ui.Select({
  items: [
    { label: t('optGaul25'), value: 'gaul25' },
    { label: t('optGeoBnd'), value: 'geobnd' },
    { label: t('optGaul15'), value: 'gaul15' },
    { label: t('optAsset'), value: 'asset' }
  ],
  value: STATE.aoiMode,
  style: {
    fontFamily: THEME.font,
    fontSize: '11px',
    stretch: 'horizontal',
    margin: '2px 0 6px 0'
  }
});

var selAdminLevel = ui.Select({
  items: [
    { label: t('optLevel1'), value: 'level1' },
    { label: t('optLevel2'), value: 'level2' },
    { label: t('optLevel0'), value: 'level0' }
  ],
  value: STATE.adminLevel,
  style: {
    fontFamily: THEME.font,
    fontSize: '11px',
    stretch: 'horizontal',
    margin: '2px 0 4px 0'
  }
});

selAdminLevel.onChange(function(val) {
  if (!val) { return; }
  STATE.adminLevel = val;
  if (val === 'level0') {
    inpAdminName.setValue('Indonesia');
  }
});

var inpAdminName = makeTextbox('phAdmin', 'Kota Bogor');
var btnSearchAdmin = makeButton('btnSearchAdmin', searchAndLoadAdminROI, 'secondary');

var panelPublicAoi = ui.Panel({
  widgets: [
    makeFieldLabel('lblAdminLevel'),
    selAdminLevel,
    makeFieldLabel('lblAdminName'),
    inpAdminName,
    btnSearchAdmin
  ],
  layout: ui.Panel.Layout.flow('vertical'),
  style: { margin: '0', padding: '0', backgroundColor: '#00000000', shown: true }
});

var inpRoiFolder = makeTextbox('phFolder', '');
var btnScanRoi = makeButton('btnScanAsset', function() {
  fetchAssetsToDropdown((inpRoiFolder.getValue() || '').trim(), selRoiAsset);
}, 'secondary', '105px');
btnScanRoi.style().set('margin', '2px 0 4px 4px');

var selRoiAsset = ui.Select({
  items: [t('selEmpty')],
  value: t('selEmpty'),
  style: {
    fontFamily: THEME.font,
    fontSize: '11px',
    stretch: 'horizontal',
    margin: '2px 0 4px 0'
  }
});

var btnLoadAsset = makeButton('btnLoadAsset', loadSelectedAssetROI, 'secondary');

var panelAssetAoi = ui.Panel({
  widgets: [
    makeFieldLabel('lblAssetFolder'),
    makeRow([inpRoiFolder, btnScanRoi]),
    makeFieldLabel('lblSelectAsset'),
    selRoiAsset,
    btnLoadAsset
  ],
  layout: ui.Panel.Layout.flow('vertical'),
  style: { margin: '0', padding: '0', backgroundColor: '#00000000', shown: false }
});

selAoiMode.onChange(function(mode) {
  if (!mode) { return; }
  STATE.aoiMode = mode;
  var isAsset = (mode === 'asset');
  panelPublicAoi.style().set('shown', !isAsset);
  panelAssetAoi.style().set('shown', isAsset);
});

var btnPoly = makeButton('btnPoly', drawPolygon, 'default');
btnPoly.style().set('margin', '2px 3px 2px 0');
var btnRect = makeButton('btnRect', drawRectangle, 'default');
btnRect.style().set('margin', '2px 0 2px 3px');
var btnClear = makeButton('btnClear', clearGeometry, 'danger');

leftPanel.add(makeCard([
  makeSectionTitle('secAoi', 1),
  makeFieldLabel('lblAoiSource'),
  selAoiMode,
  panelPublicAoi,
  panelAssetAoi,
  makeHairline(),
  makeHintLabel('lblDrawDivider'),
  makeRow([btnPoly, btnRect]),
  btnClear
]));

// --- CARD 2: MULTI-SOURCE DATASET, VIEW MODE & YEAR ---
var btnModeSingle = makeButton('btnModeSingle', function() { setViewMode('single'); }, 'primary');
btnModeSingle.style().set('margin', '2px 3px 4px 0');

var btnModeCompare = makeButton('btnModeCompare', function() { setViewMode('compare'); }, 'default');
btnModeCompare.style().set('margin', '2px 0 4px 3px');

var lblDatasetLeftTitle = ui.Label(t('lblDatasetPrimary'), {
  fontFamily: THEME.font,
  fontSize: '11px',
  fontWeight: 'bold',
  color: THEME.inkSecondary,
  margin: '6px 0 2px 0',
  backgroundColor: '#00000000'
});

var selDatasetLeft = ui.Select({
  items: buildDatasetItems(),
  value: STATE.datasetLeft,
  style: {
    fontFamily: THEME.font,
    fontSize: '11px',
    stretch: 'horizontal',
    margin: '2px 0 2px 0'
  }
});

var lblMetaLeft = ui.Label('', {
  fontFamily: THEME.font,
  fontSize: '10px',
  color: THEME.inkMuted,
  margin: '1px 0 4px 0',
  backgroundColor: '#00000000'
});

var lblYearLeftTitle = ui.Label(t('lblYearPrimary'), {
  fontFamily: THEME.font,
  fontSize: '11px',
  fontWeight: 'bold',
  color: THEME.inkSecondary,
  margin: '4px 0 2px 0',
  backgroundColor: '#00000000'
});

var selYearLeft = ui.Select({
  items: getDs(STATE.datasetLeft).years,
  value: String(STATE.yearLeft),
  onChange: function(val) {
    if (val) {
      STATE.yearLeft = parseInt(val, 10);
      updateCompareBadges();
    }
  },
  style: {
    fontFamily: THEME.font,
    fontSize: '11px',
    stretch: 'horizontal',
    margin: '2px 0 4px 0'
  }
});

// Compare Right (B) controls container
var selDatasetRight = ui.Select({
  items: buildDatasetItems(),
  value: STATE.datasetRight,
  style: {
    fontFamily: THEME.font,
    fontSize: '11px',
    stretch: 'horizontal',
    margin: '2px 0 2px 0'
  }
});

var lblMetaRight = ui.Label('', {
  fontFamily: THEME.font,
  fontSize: '10px',
  color: THEME.inkMuted,
  margin: '1px 0 4px 0',
  backgroundColor: '#00000000'
});

var selYearRight = ui.Select({
  items: getDs(STATE.datasetRight).years,
  value: String(STATE.yearRight),
  onChange: function(val) {
    if (val) {
      STATE.yearRight = parseInt(val, 10);
      updateCompareBadges();
    }
  },
  style: {
    fontFamily: THEME.font,
    fontSize: '11px',
    stretch: 'horizontal',
    margin: '2px 0 4px 0'
  }
});

var panelCompareControls = ui.Panel({
  widgets: [
    makeHairline(),
    makeFieldLabel('lblDatasetRight'),
    selDatasetRight,
    lblMetaRight,
    makeFieldLabel('lblYearRight'),
    selYearRight
  ],
  layout: ui.Panel.Layout.flow('vertical'),
  style: { margin: '0', padding: '0', backgroundColor: '#00000000', shown: false }
});

selDatasetLeft.onChange(function(dsKey) {
  if (!dsKey || !DATASETS[dsKey]) { return; }
  STATE.datasetLeft = dsKey;
  var ds = DATASETS[dsKey];
  var nextYear = ds.years.indexOf(String(STATE.yearLeft)) > -1 ? String(STATE.yearLeft) : ds.defaultYear;
  STATE.yearLeft = parseInt(nextYear, 10);
  resetSelect(selYearLeft, ds.years, nextYear);
  updateDatasetMetaLabels();
  updateCompareBadges();
  renderLegendCard();
});

selDatasetRight.onChange(function(dsKey) {
  if (!dsKey || !DATASETS[dsKey]) { return; }
  STATE.datasetRight = dsKey;
  var ds = DATASETS[dsKey];
  var nextYear = ds.years.indexOf(String(STATE.yearRight)) > -1 ? String(STATE.yearRight) : ds.defaultYear;
  STATE.yearRight = parseInt(nextYear, 10);
  resetSelect(selYearRight, ds.years, nextYear);
  updateDatasetMetaLabels();
  updateCompareBadges();
  renderLegendCard();
});

var btnProcess = ui.Button({
  label: t('btnProcessSingle'),
  onClick: runAnalysis,
  style: {
    fontFamily: THEME.font,
    fontSize: '11px',
    fontWeight: 'bold',
    color: THEME.accentDark,
    backgroundColor: '#00000000',
    padding: '0',
    margin: '3px 0',
    stretch: 'horizontal'
  }
});

function updateDatasetMetaLabels() {
  var dsL = getDs(STATE.datasetLeft);
  var dsR = getDs(STATE.datasetRight);
  lblMetaLeft.setValue(getDsMeta(dsL));
  lblMetaRight.setValue(getDsMeta(dsR));
  lblExportTitle.setValue(t('secExport') + ' · ' + dsL.scale + 'm');
}

function updateViewModeUI() {
  var isCompare = (STATE.viewMode === 'compare');
  panelCompareControls.style().set('shown', isCompare);
  lblDatasetLeftTitle.setValue(isCompare ? t('lblDatasetLeft') : t('lblDatasetPrimary'));
  lblYearLeftTitle.setValue(isCompare ? t('lblYearLeft') : t('lblYearPrimary'));
  btnProcess.setLabel(isCompare ? t('btnProcessCompare') : t('btnProcessSingle'));

  btnModeSingle.style().set({
    fontWeight: isCompare ? 'normal' : 'bold',
    color: isCompare ? THEME.inkSecondary : THEME.accentDark
  });
  btnModeCompare.style().set({
    fontWeight: isCompare ? 'bold' : 'normal',
    color: isCompare ? THEME.accentDark : THEME.inkSecondary
  });
}

function setViewMode(mode) {
  if (STATE.viewMode === mode) { return; }
  STATE.viewMode = mode;
  updateViewModeUI();
  updateCompareBadges();
  renderLegendCard();

  if (mode === 'compare') {
    ui.root.widgets().set(1, splitPanel);
    if (STATE.roi) {
      compareLeftMap.centerObject(STATE.roi);
      if (compareLeftMap.layers().length() === 0) {
        renderAoiOnCompareMaps();
      }
      if (STATE.cacheCompare) {
        renderCompareStatsFromCache();
      } else {
        renderEmptyStats();
      }
    } else {
      compareLeftMap.setCenter(118.0, -2.5, 5);
    }
    setStatus('swipeHint', '', 'info');
  } else {
    ui.root.widgets().set(1, mainMap);
    if (STATE.roi) {
      mainMap.centerObject(STATE.roi);
    }
    if (STATE.cacheSingle) {
      renderSingleStatsFromCache();
    } else {
      renderEmptyStats();
    }
  }
}

leftPanel.add(makeCard([
  makeSectionTitle('secDataset', 2),
  makeFieldLabel('lblViewMode'),
  makeRow([btnModeSingle, btnModeCompare]),
  lblDatasetLeftTitle,
  selDatasetLeft,
  lblMetaLeft,
  lblYearLeftTitle,
  selYearLeft,
  panelCompareControls,
  wrapPrimaryAction(btnProcess)
]));

// --- CARD 3: EXPORT RASTER ---
var lblExportTitle = ui.Label(t('secExport'), {
  fontFamily: THEME.font,
  fontSize: '12px',
  fontWeight: 'bold',
  color: THEME.inkPrimary,
  margin: '1px 0 0 0',
  backgroundColor: '#00000000'
});
var exportTitleRow = ui.Panel([
  ui.Label('3', {
    fontFamily: THEME.font,
    fontSize: '10px',
    fontWeight: 'bold',
    color: THEME.accentDark,
    backgroundColor: THEME.accentPill,
    padding: '2px 7px',
    borderRadius: '10px',
    margin: '1px 7px 0 0'
  }),
  lblExportTitle
], ui.Panel.Layout.flow('horizontal'), {
  margin: '0 0 6px 0',
  padding: '0 0 6px 0',
  borderWidth: '0px 0px 1px 0px',
  borderStyle: 'solid',
  borderColor: THEME.border,
  stretch: 'horizontal',
  backgroundColor: '#00000000'
});

var lblExportNote = registerI18n('exportNote', 'label', ui.Label(t('exportNote'), {
  fontFamily: THEME.font,
  fontSize: '10px',
  color: THEME.infoInk,
  backgroundColor: THEME.infoBg,
  border: '1px solid ' + THEME.infoBorder,
  borderRadius: '5px',
  padding: '6px 8px',
  margin: '0 0 6px 0',
  stretch: 'horizontal'
}));

var selExportDest = ui.Select({
  items: ['Google Drive', 'GEE Asset'],
  value: 'Google Drive',
  style: {
    fontFamily: THEME.font,
    fontSize: '11px',
    stretch: 'horizontal',
    margin: '2px 0 4px 0'
  }
});

var inpTaskName = makeTextbox('phTask', 'Indonesia_LULC');
var inpExportFolder = makeTextbox('phExportFolder', 'GEE_Exports');
var btnExport = makeButton('btnExport', submitExportTask, 'secondary');

leftPanel.add(makeCard([
  exportTitleRow,
  lblExportNote,
  makeFieldLabel('lblDest'),
  selExportDest,
  makeFieldLabel('lblTask'),
  inpTaskName,
  makeFieldLabel('lblFolder'),
  inpExportFolder,
  btnExport
]));

// 10. RIGHT SIDEBAR — STATISTICS, CHARTS & DYNAMIC LEGEND
// ----------------------------------------------------------------------------
var statsContainer = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    padding: '0',
    margin: '0',
    backgroundColor: '#00000000',
    stretch: 'horizontal'
  }
});

function renderEmptyStats() {
  statsContainer.clear();
  var hintLines = t('emptyStatsHint').split('\n');
  var boxWidgets = [
    ui.Label(t('emptyStatsTitle'), {
      fontFamily: THEME.font,
      fontSize: '12px',
      fontWeight: 'bold',
      color: THEME.inkPrimary,
      margin: '0 0 4px 0',
      backgroundColor: '#00000000'
    })
  ];
  hintLines.forEach(function(line) {
    boxWidgets.push(ui.Label(line, {
      fontFamily: THEME.font,
      fontSize: '11px',
      color: THEME.inkSecondary,
      margin: '1px 0',
      backgroundColor: '#00000000'
    }));
  });

  statsContainer.add(ui.Panel({
    widgets: boxWidgets,
    layout: ui.Panel.Layout.flow('vertical'),
    style: {
      backgroundColor: THEME.bgInset,
      border: '1px solid ' + THEME.border,
      borderRadius: '6px',
      padding: '10px',
      margin: '2px 0',
      stretch: 'horizontal'
    }
  }));
}

rightPanel.add(makeCard([
  makeSectionTitle('secStats'),
  statsContainer
]));

var legendBody = ui.Panel({
  layout: ui.Panel.Layout.flow('vertical'),
  style: {
    padding: '0',
    margin: '0',
    backgroundColor: '#00000000',
    stretch: 'horizontal'
  }
});

function buildLegendBlock(ds, prefixTag) {
  var headerText = (prefixTag ? prefixTag + ' · ' : '') + ds.shortName + ' (' + ds.scale + 'm)';
  var titleLbl = ui.Label(headerText, {
    fontFamily: THEME.font,
    fontSize: '11px',
    fontWeight: 'bold',
    color: THEME.accentDark,
    margin: '4px 0 4px 0',
    backgroundColor: '#00000000'
  });

  var grid = ui.Panel({
    layout: ui.Panel.Layout.flow('horizontal', true),
    style: {
      padding: '0',
      margin: '0 0 4px 0',
      backgroundColor: '#00000000',
      stretch: 'horizontal'
    }
  });

  ds.classes.forEach(function(cls) {
    var swatch = ui.Label('', {
      backgroundColor: cls.color,
      width: '11px',
      height: '11px',
      margin: '3px 6px 2px 0',
      padding: '0',
      border: '1px solid rgba(15, 23, 42, 0.25)',
      borderRadius: '3px'
    });
    var nameLabel = ui.Label(getClassName(cls), {
      fontFamily: THEME.font,
      fontSize: '10px',
      color: THEME.inkPrimary,
      margin: '1px 0',
      backgroundColor: '#00000000'
    });
    grid.add(ui.Panel([swatch, nameLabel], ui.Panel.Layout.flow('horizontal'), {
      width: '162px',
      margin: '2px 4px 2px 0',
      padding: '0',
      backgroundColor: '#00000000'
    }));
  });

  return ui.Panel([titleLbl, grid], ui.Panel.Layout.flow('vertical'), {
    margin: '0',
    padding: '0',
    backgroundColor: '#00000000',
    stretch: 'horizontal'
  });
}

function renderLegendCard() {
  legendBody.clear();
  var dsL = getDs(STATE.datasetLeft);
  if (STATE.viewMode === 'compare' && STATE.datasetRight !== STATE.datasetLeft) {
    var dsR = getDs(STATE.datasetRight);
    legendBody.add(buildLegendBlock(dsL, t('lblLeftTag')));
    legendBody.add(makeHairline());
    legendBody.add(buildLegendBlock(dsR, t('lblRightTag')));
  } else {
    legendBody.add(buildLegendBlock(dsL, ''));
  }
}

rightPanel.add(makeCard([
  makeSectionTitle('secLegend'),
  legendBody
]));

// 11. LANGUAGE SWITCHING (ZERO LEAK, INSTANT CACHED RE-RENDER)
// ----------------------------------------------------------------------------
function switchLang(lang) {
  STATE.lang = lang;

  langRegistry.forEach(function(entry) {
    var text = t(entry.key);
    if (entry.type === 'label') {
      entry.widget.setValue(text);
    } else if (entry.type === 'button') {
      entry.widget.setLabel(text);
    } else if (entry.type === 'textbox') {
      entry.widget.setPlaceholder(text);
    }
  });

  resetSelect(selAoiMode, [
    { label: t('optGaul25'), value: 'gaul25' },
    { label: t('optGeoBnd'), value: 'geobnd' },
    { label: t('optGaul15'), value: 'gaul15' },
    { label: t('optAsset'), value: 'asset' }
  ], STATE.aoiMode);

  resetSelect(selAdminLevel, [
    { label: t('optLevel1'), value: 'level1' },
    { label: t('optLevel2'), value: 'level2' },
    { label: t('optLevel0'), value: 'level0' }
  ], STATE.adminLevel);

  var dsItems = buildDatasetItems();
  resetSelect(selDatasetLeft, dsItems, STATE.datasetLeft);
  resetSelect(selDatasetRight, dsItems, STATE.datasetRight);

  var firstAsset = selRoiAsset.items().get(0);
  if (firstAsset === TXT.ID.selEmpty || firstAsset === TXT.EN.selEmpty) {
    resetSelect(selRoiAsset, [t('selEmpty')], t('selEmpty'));
  }

  updateToolbarLabels();
  updateViewModeUI();
  updateDatasetMetaLabels();
  updateCompareBadges();
  renderLegendCard();
  setStatus(STATE.lastStatus.key, STATE.lastStatus.extra, STATE.lastStatus.tone);

  if (STATE.viewMode === 'compare' && STATE.cacheCompare) {
    renderCompareStatsFromCache();
  } else if (STATE.viewMode === 'single' && STATE.cacheSingle) {
    renderSingleStatsFromCache();
  } else {
    renderEmptyStats();
  }
}

// 12. AOI & DRAWING LOGIC
// ----------------------------------------------------------------------------
function clearOldResults() {
  if (STATE.lulcLayerSingle) {
    mainMap.remove(STATE.lulcLayerSingle);
    STATE.lulcLayerSingle = null;
  }
  compareLeftMap.layers().reset([]);
  compareRightMap.layers().reset([]);
  if (STATE.roi) {
    renderAoiOnCompareMaps();
  }
  STATE.lulcImageLeft = null;
  STATE.lulcImageRight = null;
  STATE.cacheSingle = null;
  STATE.cacheCompare = null;
  renderEmptyStats();
}

function makeStyledAoiImage(fc) {
  return fc.style({
    color: THEME.aoiStroke,
    fillColor: THEME.aoiFill,
    width: 2
  });
}

function renderAoiOnCompareMaps() {
  if (!STATE.roi) { return; }
  var styled = makeStyledAoiImage(STATE.roi);
  var title = STATE.roiTitle || 'AOI';
  compareLeftMap.layers().add(ui.Map.Layer(styled, {}, title, true));
  compareRightMap.layers().add(ui.Map.Layer(styled, {}, title, true));
}

function setRoi(featureCollection, layerTitle, zoomLevel) {
  STATE.roi = featureCollection;
  STATE.roiTitle = layerTitle;
  clearOldResults();
  resetDrawingLayer();

  if (STATE.roiLayer) {
    mainMap.remove(STATE.roiLayer);
    STATE.roiLayer = null;
  }

  var styledAoi = makeStyledAoiImage(featureCollection);
  STATE.roiLayer = ui.Map.Layer(styledAoi, {}, layerTitle, true);
  mainMap.add(STATE.roiLayer);

  if (zoomLevel) {
    mainMap.centerObject(featureCollection, zoomLevel);
    compareLeftMap.centerObject(featureCollection, zoomLevel);
  } else {
    mainMap.centerObject(featureCollection);
    compareLeftMap.centerObject(featureCollection);
  }
}

function searchAndLoadAdminROI() {
  var rawQuery = (inpAdminName.getValue() || '').trim();
  if (!rawQuery) {
    setStatus('statusNeedRegion', '', 'error');
    return;
  }

  var src = STATE.aoiMode || 'gaul25';
  var level = STATE.adminLevel;
  var queryLower = rawQuery.toLowerCase();
  var srcLabel = '';
  var filtered = null;

  setStatus('statusSearching', '"' + rawQuery + '"...', 'loading');

  if (src === 'gaul25') {
    srcLabel = 'FAO GAUL 2025';
    var gNum = level === 'level2' ? '2' : (level === 'level0' ? '0' : '1');
    var gPath = 'FAO/GAUL/2025/level' + gNum;
    var gLowerProp = 'gaul' + gNum + '_name';
    var gUpperProp = 'GAUL' + gNum + '_NAME';
    var gFc = ee.FeatureCollection(gPath);
    if (level !== 'level0') {
      gFc = gFc.filter(ee.Filter.or(
        ee.Filter.eq('iso3_code', 'IDN'),
        ee.Filter.eq('ISO3_CODE', 'IDN'),
        ee.Filter.eq('gaul0_name', 'Indonesia'),
        ee.Filter.eq('GAUL0_NAME', 'Indonesia')
      ));
    }
    filtered = gFc.map(function(feat) {
      var val = ee.Algorithms.If(feat.propertyNames().contains(gLowerProp), feat.get(gLowerProp), feat.get(gUpperProp));
      return feat.set('_norm_name', ee.String(ee.Algorithms.If(val, val, '')).toLowerCase());
    }).filter(ee.Filter.stringContains('_norm_name', queryLower));
  } else if (src === 'geobnd') {
    srcLabel = 'geoBoundaries v6.0.0';
    var admTag = level === 'level2' ? 'ADM2' : (level === 'level0' ? 'ADM0' : 'ADM1');
    var gbFc = ee.FeatureCollection('WM/geoLab/geoBoundaries/600/' + admTag)
      .filter(ee.Filter.eq('shapeGroup', 'IDN'));
    filtered = gbFc
      .filter(ee.Filter.notNull(['shapeName']))
      .map(function(feat) {
        return feat.set('_norm_name', ee.String(feat.get('shapeName')).toLowerCase());
      })
      .filter(ee.Filter.stringContains('_norm_name', queryLower));
  } else {
    srcLabel = 'FAO GAUL 2015';
    var assetPath = 'FAO/GAUL/2015/level1';
    var propName = 'ADM1_NAME';
    if (level === 'level2') {
      assetPath = 'FAO/GAUL/2015/level2';
      propName = 'ADM2_NAME';
    } else if (level === 'level0') {
      assetPath = 'FAO/GAUL/2015/level0';
      propName = 'ADM0_NAME';
    }
    var fc = ee.FeatureCollection(assetPath);
    if (level !== 'level0') {
      fc = fc.filter(ee.Filter.eq('ADM0_NAME', 'Indonesia'));
    }
    filtered = fc
      .filter(ee.Filter.notNull([propName]))
      .map(function(feat) {
        return feat.set('_norm_name', ee.String(feat.get(propName)).toLowerCase());
      })
      .filter(ee.Filter.stringContains('_norm_name', queryLower));
  }

  filtered.size().evaluate(function(sz, err) {
    if (err || !sz) {
      setStatus('statusNotFound', '"' + rawQuery + '" (' + srcLabel + ')', 'error');
      return;
    }

    setRoi(filtered, 'AOI [' + srcLabel + ']: ' + rawQuery);
    setStatus('statusLoadedGaul', rawQuery + ' · ' + srcLabel + ' (' + sz + ' ' + t('featuresUnit') + ').', 'success');
  });
}

function fetchAssetsToDropdown(inputName, dropdownWidget) {
  if (!inputName) {
    setStatus('statusNeedFolder', '', 'error');
    return;
  }

  var loadTxt = STATE.lang === 'ID' ? 'Memindai...' : 'Scanning...';
  resetSelect(dropdownWidget, [loadTxt], loadTxt);

  var possiblePaths = [];
  if (inputName.indexOf('/') > -1) {
    possiblePaths.push(inputName);
    if (inputName.indexOf('projects/') !== 0 && inputName.indexOf('users/') !== 0) {
      var parts = inputName.split('/');
      var rootAcc = parts[0];
      var subFolder = parts.slice(1).join('/');
      possiblePaths.push('projects/' + rootAcc + '/assets/' + subFolder);
      possiblePaths.push('users/' + inputName);
    }
  } else {
    possiblePaths.push('projects/' + inputName + '/assets');
    possiblePaths.push('users/' + inputName);
  }

  function tryPath(idx) {
    if (idx >= possiblePaths.length) {
      setStatus('statusNoAssets', '', 'error');
      resetSelect(dropdownWidget, [t('selEmpty')], t('selEmpty'));
      return;
    }

    var currentPath = possiblePaths[idx];
    setStatus('statusScanning', currentPath + '...', 'loading');

    ee.data.getList({ id: currentPath }, function(list, err) {
      if (err || !list) {
        tryPath(idx + 1);
        return;
      }
      var tables = [];
      list.forEach(function(asset) {
        var assetType = String(asset.type).toUpperCase();
        if (assetType === 'TABLE' || assetType === 'FEATURECOLLECTION' || assetType === 'FEATURE_COLLECTION') {
          tables.push(asset.id);
        }
      });

      if (tables.length === 0) {
        tryPath(idx + 1);
      } else {
        resetSelect(dropdownWidget, tables, tables[0]);
        setStatus('statusFoundAssets', tables.length + ' (' + currentPath + ').', 'success');
      }
    });
  }

  tryPath(0);
}

function loadSelectedAssetROI() {
  var assetId = selRoiAsset.getValue();
  if (!assetId || assetId.indexOf('--') === 0 || assetId.indexOf('...') > -1) {
    setStatus('statusSelectValidAsset', '', 'error');
    return;
  }

  setStatus('statusLoadingAsset', '', 'loading');
  try {
    var assetFc = ee.FeatureCollection(assetId);
    assetFc.size().evaluate(function(sz, err) {
      if (err || !sz) {
        setStatus('statusAssetFailed', '', 'error');
        return;
      }
      var shortName = assetId.split('/').pop();
      setRoi(assetFc, 'AOI [Asset]: ' + shortName, 10);
      setStatus('statusAssetLoaded', shortName + ' (' + sz + ' ' + t('featuresUnit') + ').', 'success');
    });
  } catch (e) {
    setStatus('statusAssetFailed', '', 'error');
  }
}

function clearGeometry() {
  STATE.roi = null;
  STATE.roiTitle = '';
  clearOldResults();
  if (STATE.roiLayer) {
    mainMap.remove(STATE.roiLayer);
    STATE.roiLayer = null;
  }
  resetDrawingLayer();
  drawingTools.setShape(null);
  setStatus('statusCleared', '', 'info');
}

function ensureSingleModeForDrawing() {
  if (STATE.viewMode === 'compare') {
    setViewMode('single');
  }
}

function drawPolygon() {
  ensureSingleModeForDrawing();
  clearGeometry();
  drawingTools.setShape('polygon');
  drawingTools.draw();
  setStatus('statusDrawPoly', '', 'loading');
}

function drawRectangle() {
  ensureSingleModeForDrawing();
  clearGeometry();
  drawingTools.setShape('rectangle');
  drawingTools.draw();
  setStatus('statusDrawRect', '', 'loading');
}

drawingTools.onDraw(ui.util.debounce(function() {
  var layers = drawingTools.layers();
  if (layers.length() > 0 && layers.get(0).geometries().length() > 0) {
    var geom = layers.get(0).geometries().get(0);
    var drawnFc = ee.FeatureCollection([ee.Feature(geom)]);
    layers.get(0).setShown(false);
    drawingTools.setShape(null);
    setRoi(drawnFc, 'AOI [Drawn]');
    setStatus('statusDrawn', '', 'success');
  }
}, 400));

// 13. RENDERING, AREA CALCULATION & CHART ENGINE
// ----------------------------------------------------------------------------
function buildRemappedVisLayer(rawImg, ds, layerName) {
  var fromValues = ds.classes.map(function(c) { return c.value; });
  var toValues = ds.classes.map(function(_, idx) { return idx + 1; });
  var palette = ds.classes.map(function(c) { return c.color; });
  var remapped = rawImg.remap(fromValues, toValues);
  var visParams = { min: 1, max: ds.classes.length, palette: palette };
  return ui.Map.Layer(remapped, visParams, layerName, true);
}

function computeAreaDict(rawImg, ds, roiGeom, callback) {
  var areaImg = ee.Image.pixelArea().addBands(rawImg);
  var areaCalc = areaImg.reduceRegion({
    reducer: ee.Reducer.sum().group({ groupField: 1, groupName: 'class_value' }),
    geometry: roiGeom,
    scale: ds.scale,
    bestEffort: true,
    maxPixels: 5e6,
    tileScale: 16
  });

  areaCalc.evaluate(function(result, err) {
    if (err || !result) {
      callback(null, err || 'No result');
      return;
    }
    var groups = result.groups || [];
    var dict = {};
    groups.forEach(function(g) {
      dict[g.class_value] = g.sum;
    });
    callback(dict, null);
  });
}

function showStatsNotice(text, tone) {
  var bg = THEME.warnBg;
  var bd = THEME.warnBorder;
  var fg = THEME.warnInk;
  if (tone === 'error') {
    bg = THEME.dangerSoft;
    bd = THEME.dangerBorder;
    fg = THEME.danger;
  }
  statsContainer.clear();
  statsContainer.add(ui.Label(text, {
    fontFamily: THEME.font,
    fontSize: '11px',
    fontWeight: 'bold',
    color: fg,
    backgroundColor: bg,
    border: '1px solid ' + bd,
    borderRadius: '6px',
    padding: '8px 10px',
    margin: '2px 0',
    stretch: 'horizontal'
  }));
}

function runAnalysis() {
  if (!STATE.roi) {
    setStatus('statusNeedAoi', '', 'error');
    return;
  }

  clearOldResults();
  var roiGeom = STATE.roi.geometry();

  if (STATE.viewMode === 'single') {
    var ds = getDs(STATE.datasetLeft);
    var year = parseInt(selYearLeft.getValue() || STATE.yearLeft, 10);
    STATE.yearLeft = year;

    setStatus('statusRendering', ds.shortName + ' ' + year + '...', 'loading');
    var img = ds.getImage(year, roiGeom);
    STATE.lulcImageLeft = img;

    var layerTitle = ds.shortName + ' (' + year + ')';
    STATE.lulcLayerSingle = buildRemappedVisLayer(img, ds, layerTitle);
    mainMap.add(STATE.lulcLayerSingle);

    if (STATE.roiLayer) {
      mainMap.remove(STATE.roiLayer);
      mainMap.add(STATE.roiLayer);
    }

    showStatsNotice(t('statusCalcProgress'), 'loading');
    computeAreaDict(img, ds, roiGeom, function(areaDict, err) {
      if (err) {
        showStatsNotice(t('statusCalcFail'), 'error');
        setStatus('statusCalcFail', '', 'error');
        return;
      }
      STATE.cacheSingle = { dsKey: ds.key, year: year, areaDict: areaDict };
      renderSingleStatsFromCache();
    });
  } else {
    // Split-Swipe Compare Mode
    var dsL = getDs(STATE.datasetLeft);
    var dsR = getDs(STATE.datasetRight);
    var yearL = parseInt(selYearLeft.getValue() || STATE.yearLeft, 10);
    var yearR = parseInt(selYearRight.getValue() || STATE.yearRight, 10);
    STATE.yearLeft = yearL;
    STATE.yearRight = yearR;
    updateCompareBadges();

    setStatus('statusRendering', dsL.shortName + ' ' + yearL + ' vs ' + dsR.shortName + ' ' + yearR + '...', 'loading');

    var imgL = dsL.getImage(yearL, roiGeom);
    var imgR = dsR.getImage(yearR, roiGeom);
    STATE.lulcImageLeft = imgL;
    STATE.lulcImageRight = imgR;

    compareLeftMap.layers().reset([]);
    compareRightMap.layers().reset([]);

    compareLeftMap.layers().add(buildRemappedVisLayer(imgL, dsL, t('lblLeftTag') + ': ' + dsL.shortName + ' ' + yearL));
    compareRightMap.layers().add(buildRemappedVisLayer(imgR, dsR, t('lblRightTag') + ': ' + dsR.shortName + ' ' + yearR));
    renderAoiOnCompareMaps();

    showStatsNotice(t('statusCalcCompareProgress'), 'loading');

    var pending = { left: null, right: null, done: 0, failed: false };
    function onSideDone(side, dict, err) {
      if (pending.failed) { return; }
      if (err) {
        pending.failed = true;
        showStatsNotice(t('statusCalcFail'), 'error');
        setStatus('statusCalcFail', '', 'error');
        return;
      }
      pending[side] = dict;
      pending.done += 1;
      if (pending.done === 2) {
        STATE.cacheCompare = {
          left: { dsKey: dsL.key, year: yearL, areaDict: pending.left },
          right: { dsKey: dsR.key, year: yearR, areaDict: pending.right }
        };
        renderCompareStatsFromCache();
      }
    }

    computeAreaDict(imgL, dsL, roiGeom, function(d, e) { onSideDone('left', d, e); });
    computeAreaDict(imgR, dsR, roiGeom, function(d, e) { onSideDone('right', d, e); });
  }
}

function makeKpiTile(labelText, valueText, marginRight) {
  return ui.Panel({
    widgets: [
      ui.Label(labelText, {
        fontFamily: THEME.font,
        fontSize: '9px',
        fontWeight: 'bold',
        color: THEME.inkMuted,
        margin: '0 0 2px 0',
        backgroundColor: '#00000000'
      }),
      ui.Label(valueText, {
        fontFamily: THEME.font,
        fontSize: '11px',
        fontWeight: 'bold',
        color: THEME.inkPrimary,
        margin: '0',
        backgroundColor: '#00000000'
      })
    ],
    layout: ui.Panel.Layout.flow('vertical'),
    style: {
      backgroundColor: THEME.bgInset,
      border: '1px solid ' + THEME.border,
      borderRadius: '6px',
      padding: '7px 9px',
      margin: '0 ' + (marginRight || '0') + ' 6px 0',
      stretch: 'horizontal'
    }
  });
}

function buildSingleTableAndCharts(ds, year, areaDict, includeCharts) {
  var rows = [];
  var totalArea = 0;

  ds.classes.forEach(function(cls) {
    var areaHa = (areaDict[cls.value] || 0) / 10000;
    if (areaHa > 0) {
      totalArea += areaHa;
      rows.push({ cls: cls, areaHa: areaHa });
    }
  });

  if (rows.length === 0 || totalArea <= 0) {
    return null;
  }

  rows.sort(function(a, b) { return b.areaHa - a.areaHa; });

  var block = ui.Panel({
    layout: ui.Panel.Layout.flow('vertical'),
    style: { margin: '0', padding: '0', backgroundColor: '#00000000', stretch: 'horizontal' }
  });

  var kpi1 = makeKpiTile(t('kpiTotal'), formatHa(totalArea) + ' Ha', '4px');
  var kpi2 = makeKpiTile(t('kpiMeta'), ds.shortName + ' · ' + year, '0');
  block.add(makeRow([kpi1, kpi2], { margin: '0 0 2px 0' }));

  var kpiMetaRow = ui.Label(ds.scale + 'm · ' + rows.length + ' ' + t('kpiClassesUnit'), {
    fontFamily: THEME.font,
    fontSize: '10px',
    color: THEME.inkMuted,
    margin: '0 0 6px 0',
    backgroundColor: '#00000000'
  });
  block.add(kpiMetaRow);

  block.add(makeRow([
    ui.Label(t('lblColClass'), {
      fontFamily: THEME.font,
      fontSize: '10px',
      fontWeight: 'bold',
      color: THEME.inkMuted,
      width: '170px',
      margin: '2px 0',
      backgroundColor: '#00000000'
    }),
    ui.Label(t('lblColArea'), {
      fontFamily: THEME.font,
      fontSize: '10px',
      fontWeight: 'bold',
      color: THEME.inkMuted,
      textAlign: 'right',
      stretch: 'horizontal',
      margin: '2px 0',
      backgroundColor: '#00000000'
    })
  ], {
    borderWidth: '0px 0px 1px 0px',
    borderStyle: 'solid',
    borderColor: THEME.border,
    padding: '0 0 4px 0',
    margin: '2px 0 4px 0'
  }));

  var dt = {
    cols: [
      { id: 'class', label: t('lblColClass'), type: 'string' },
      { id: 'area', label: t('chartBarX'), type: 'number' },
      { id: 'style', role: 'style', type: 'string' }
    ],
    rows: []
  };
  var pieColors = [];

  rows.forEach(function(item) {
    var displayName = getClassName(item.cls);
    var pct = ((item.areaHa / totalArea) * 100).toFixed(1);

    var swatch = ui.Label('', {
      backgroundColor: item.cls.color,
      width: '10px',
      height: '10px',
      margin: '4px 6px 2px 0',
      padding: '0',
      border: '1px solid rgba(15, 23, 42, 0.25)',
      borderRadius: '2px'
    });

    block.add(makeRow([
      swatch,
      ui.Label(displayName, {
        fontFamily: THEME.font,
        fontSize: '11px',
        color: THEME.inkPrimary,
        width: '154px',
        margin: '2px 4px 2px 0',
        backgroundColor: '#00000000'
      }),
      ui.Label(formatHa(item.areaHa) + ' (' + pct + '%)', {
        fontFamily: THEME.font,
        fontSize: '11px',
        fontWeight: 'bold',
        color: THEME.inkPrimary,
        textAlign: 'right',
        stretch: 'horizontal',
        margin: '2px 0',
        backgroundColor: '#00000000'
      })
    ], {
      borderWidth: '0px 0px 1px 0px',
      borderStyle: 'solid',
      borderColor: THEME.bgInset,
      padding: '2px 0',
      margin: '0'
    }));

    dt.rows.push({
      c: [
        { v: displayName },
        { v: Number(item.areaHa.toFixed(2)) },
        { v: item.cls.color }
      ]
    });
    pieColors.push(item.cls.color);
  });

  if (includeCharts) {
    block.add(makeHairline());
    var barHeight = Math.max(190, Math.min(340, 70 + rows.length * 20));
    var barChart = ui.Chart(dt, 'BarChart', {
      title: t('chartBarTitle'),
      titleTextStyle: { color: THEME.inkPrimary, fontSize: 11, bold: true },
      legend: { position: 'none' },
      backgroundColor: THEME.bgCard,
      chartArea: { left: '42%', top: 28, width: '52%', height: '74%', backgroundColor: THEME.bgCard },
      hAxis: {
        title: t('chartBarX'),
        titleTextStyle: { color: THEME.inkSecondary, fontSize: 10, italic: false },
        textStyle: { color: THEME.inkSecondary, fontSize: 9 },
        gridlines: { color: THEME.border }
      },
      vAxis: {
        textStyle: { color: THEME.inkPrimary, fontSize: 10 }
      }
    });
    barChart.style().set({ stretch: 'horizontal', height: barHeight + 'px', margin: '4px 0 8px 0' });

    var pieChart = ui.Chart(dt, 'PieChart', {
      title: t('chartPieTitle'),
      titleTextStyle: { color: THEME.inkPrimary, fontSize: 11, bold: true },
      pieHole: 0.42,
      colors: pieColors,
      backgroundColor: THEME.bgCard,
      chartArea: { left: 10, top: 28, width: '92%', height: '76%' },
      legend: { position: 'right', textStyle: { color: THEME.inkPrimary, fontSize: 10 } },
      pieSliceTextStyle: { fontSize: 9 }
    });
    pieChart.style().set({ stretch: 'horizontal', height: '215px', margin: '2px 0 4px 0' });

    block.add(barChart);
    block.add(pieChart);
  }

  return block;
}

function renderSingleStatsFromCache() {
  statsContainer.clear();
  if (!STATE.cacheSingle) {
    renderEmptyStats();
    return;
  }

  var ds = getDs(STATE.cacheSingle.dsKey);
  var block = buildSingleTableAndCharts(ds, STATE.cacheSingle.year, STATE.cacheSingle.areaDict, true);
  if (!block) {
    showStatsNotice(t('statusNoPixels'), 'loading');
    setStatus('statusNoPixels', '', 'error');
    return;
  }

  statsContainer.add(block);
  setStatus('statusCalcDone', ds.shortName + ' (' + STATE.cacheSingle.year + ').', 'success');
}

function renderCompareStatsFromCache() {
  statsContainer.clear();
  if (!STATE.cacheCompare) {
    renderEmptyStats();
    return;
  }

  var leftData = STATE.cacheCompare.left;
  var rightData = STATE.cacheCompare.right;
  var dsL = getDs(leftData.dsKey);
  var dsR = getDs(rightData.dsKey);

  // Case 1: Same dataset across two years -> Show exact Delta (Δ Ha) table + Grouped Bar Chart
  if (dsL.key === dsR.key) {
    var rows = [];
    var totalLeft = 0;
    var totalRight = 0;

    dsL.classes.forEach(function(cls) {
      var aL = (leftData.areaDict[cls.value] || 0) / 10000;
      var aR = (rightData.areaDict[cls.value] || 0) / 10000;
      totalLeft += aL;
      totalRight += aR;
      if (aL > 0 || aR > 0) {
        rows.push({ cls: cls, leftHa: aL, rightHa: aR, delta: aR - aL });
      }
    });

    if (rows.length === 0) {
      showStatsNotice(t('statusNoPixels'), 'loading');
      setStatus('statusNoPixels', '', 'error');
      return;
    }

    // Sort by largest absolute area in right/target year
    rows.sort(function(a, b) { return Math.max(b.leftHa, b.rightHa) - Math.max(a.leftHa, a.rightHa); });

    statsContainer.add(ui.Label(t('lblChangeTitle'), {
      fontFamily: THEME.font,
      fontSize: '11px',
      fontWeight: 'bold',
      color: THEME.accentDark,
      margin: '0 0 6px 0',
      backgroundColor: '#00000000'
    }));

    var kpiL = makeKpiTile(t('lblLeftTag') + ' · ' + leftData.year, formatHa(totalLeft) + ' Ha', '4px');
    var kpiR = makeKpiTile(t('lblRightTag') + ' · ' + rightData.year, formatHa(totalRight) + ' Ha', '0');
    statsContainer.add(makeRow([kpiL, kpiR], { margin: '0 0 4px 0' }));

    // Delta table header
    statsContainer.add(makeRow([
      ui.Label(t('lblColClass'), {
        fontFamily: THEME.font,
        fontSize: '10px',
        fontWeight: 'bold',
        color: THEME.inkMuted,
        width: '130px',
        margin: '2px 0',
        backgroundColor: '#00000000'
      }),
      ui.Label(String(leftData.year) + ' → ' + String(rightData.year), {
        fontFamily: THEME.font,
        fontSize: '10px',
        fontWeight: 'bold',
        color: THEME.inkMuted,
        width: '105px',
        textAlign: 'right',
        margin: '2px 4px 2px 0',
        backgroundColor: '#00000000'
      }),
      ui.Label(t('lblColDelta'), {
        fontFamily: THEME.font,
        fontSize: '10px',
        fontWeight: 'bold',
        color: THEME.inkMuted,
        textAlign: 'right',
        stretch: 'horizontal',
        margin: '2px 0',
        backgroundColor: '#00000000'
      })
    ], {
      borderWidth: '0px 0px 1px 0px',
      borderStyle: 'solid',
      borderColor: THEME.border,
      padding: '0 0 4px 0',
      margin: '2px 0 4px 0'
    }));

    var dtCmp = {
      cols: [
        { id: 'class', label: t('lblColClass'), type: 'string' },
        { id: 'left',  label: String(leftData.year), type: 'number' },
        { id: 'right', label: String(rightData.year), type: 'number' }
      ],
      rows: []
    };

    rows.forEach(function(r) {
      var name = getClassName(r.cls);
      var deltaColor = r.delta > 0.01 ? THEME.accentDark : (r.delta < -0.01 ? THEME.danger : THEME.inkMuted);

      var sw = ui.Label('', {
        backgroundColor: r.cls.color,
        width: '10px',
        height: '10px',
        margin: '4px 5px 2px 0',
        padding: '0',
        border: '1px solid rgba(15, 23, 42, 0.25)',
        borderRadius: '2px'
      });

      statsContainer.add(makeRow([
        sw,
        ui.Label(name, {
          fontFamily: THEME.font,
          fontSize: '10px',
          color: THEME.inkPrimary,
          width: '115px',
          margin: '2px 2px 2px 0',
          backgroundColor: '#00000000'
        }),
        ui.Label(Math.round(r.leftHa) + ' → ' + Math.round(r.rightHa), {
          fontFamily: THEME.font,
          fontSize: '10px',
          color: THEME.inkSecondary,
          width: '105px',
          textAlign: 'right',
          margin: '2px 4px 2px 0',
          backgroundColor: '#00000000'
        }),
        ui.Label(formatSignedHa(r.delta), {
          fontFamily: THEME.font,
          fontSize: '10px',
          fontWeight: 'bold',
          color: deltaColor,
          textAlign: 'right',
          stretch: 'horizontal',
          margin: '2px 0',
          backgroundColor: '#00000000'
        })
      ], {
        borderWidth: '0px 0px 1px 0px',
        borderStyle: 'solid',
        borderColor: THEME.bgInset,
        padding: '2px 0',
        margin: '0'
      }));

      dtCmp.rows.push({
        c: [
          { v: name },
          { v: Number(r.leftHa.toFixed(2)) },
          { v: Number(r.rightHa.toFixed(2)) }
        ]
      });
    });

    statsContainer.add(makeHairline());
    var cmpHeight = Math.max(210, Math.min(360, 75 + rows.length * 24));
    var cmpChart = ui.Chart(dtCmp, 'BarChart', {
      title: t('chartCompareTitle') + ' (' + leftData.year + ' vs ' + rightData.year + ')',
      titleTextStyle: { color: THEME.inkPrimary, fontSize: 11, bold: true },
      colors: [THEME.compareLeftBar, THEME.compareRightBar],
      backgroundColor: THEME.bgCard,
      chartArea: { left: '40%', top: 32, width: '54%', height: '72%', backgroundColor: THEME.bgCard },
      legend: { position: 'top', textStyle: { color: THEME.inkPrimary, fontSize: 10 } },
      hAxis: {
        title: t('chartBarX'),
        titleTextStyle: { color: THEME.inkSecondary, fontSize: 10, italic: false },
        textStyle: { color: THEME.inkSecondary, fontSize: 9 },
        gridlines: { color: THEME.border }
      },
      vAxis: { textStyle: { color: THEME.inkPrimary, fontSize: 10 } }
    });
    cmpChart.style().set({ stretch: 'horizontal', height: cmpHeight + 'px', margin: '4px 0' });
    statsContainer.add(cmpChart);
  } else {
    // Case 2: Cross-dataset comparison -> Render stacked breakdown for A and B
    statsContainer.add(ui.Label(t('lblDualTitle'), {
      fontFamily: THEME.font,
      fontSize: '11px',
      fontWeight: 'bold',
      color: THEME.accentDark,
      margin: '0 0 6px 0',
      backgroundColor: '#00000000'
    }));

    var blockL = buildSingleTableAndCharts(dsL, leftData.year, leftData.areaDict, false);
    var blockR = buildSingleTableAndCharts(dsR, rightData.year, rightData.areaDict, false);

    if (!blockL && !blockR) {
      showStatsNotice(t('statusNoPixels'), 'loading');
      setStatus('statusNoPixels', '', 'error');
      return;
    }

    statsContainer.add(ui.Label(t('lblLeftTag') + ' · ' + dsL.shortName + ' (' + leftData.year + ')', {
      fontFamily: THEME.font,
      fontSize: '11px',
      fontWeight: 'bold',
      color: THEME.inkPrimary,
      margin: '2px 0 4px 0',
      backgroundColor: '#00000000'
    }));
    statsContainer.add(blockL || ui.Label(t('statusNoPixels'), { fontSize: '10px', color: THEME.inkMuted }));

    statsContainer.add(makeHairline());

    statsContainer.add(ui.Label(t('lblRightTag') + ' · ' + dsR.shortName + ' (' + rightData.year + ')', {
      fontFamily: THEME.font,
      fontSize: '11px',
      fontWeight: 'bold',
      color: THEME.accentDark,
      margin: '2px 0 4px 0',
      backgroundColor: '#00000000'
    }));
    statsContainer.add(blockR || ui.Label(t('statusNoPixels'), { fontSize: '10px', color: THEME.inkMuted }));
  }

  setStatus('statusCalcDone', dsL.shortName + ' ' + leftData.year + ' vs ' + dsR.shortName + ' ' + rightData.year + '.', 'success');
}

// 14. EXPORT TASK SUBMISSION (GEE CODE EDITOR)
// ----------------------------------------------------------------------------
function submitExportTask() {
  if (!STATE.lulcImageLeft || !STATE.roi) {
    setStatus('statusNeedMap', '', 'error');
    return;
  }

  var ds = getDs(STATE.datasetLeft);
  var baseName = (inpTaskName.getValue() || 'Indonesia_LULC').trim().replace(/\s+/g, '_');
  var taskName = baseName + '_' + ds.key + '_' + STATE.yearLeft;
  var folder = (inpExportFolder.getValue() || 'GEE_Exports').trim();
  var regionBounds = STATE.roi.geometry().bounds();

  try {
    if (typeof Export === 'undefined' || !Export.image) {
      setStatus('statusExportUnavailable', '', 'error');
      return;
    }

    if (selExportDest.getValue() === 'Google Drive') {
      Export.image.toDrive({
        image: STATE.lulcImageLeft,
        description: taskName,
        folder: folder,
        fileNamePrefix: taskName,
        region: regionBounds,
        scale: ds.scale,
        crs: 'EPSG:4326',
        maxPixels: 1e13
      });
      setStatus('statusExportDrive', '', 'success');
    } else {
      var assetPath = folder.replace(/\/$/, '') + '/' + taskName;
      Export.image.toAsset({
        image: STATE.lulcImageLeft,
        description: taskName,
        assetId: assetPath,
        region: regionBounds,
        scale: ds.scale,
        crs: 'EPSG:4326',
        maxPixels: 1e13
      });
      setStatus('statusExportAsset', '', 'success');
    }
  } catch (e) {
    setStatus('statusExportUnavailable', '', 'error');
  }
}

// 15. AUTO-SYNC MAPBIOMAS COLLECTION 5.0 YEAR BANDS
// ----------------------------------------------------------------------------
function syncMapBiomasBands() {
  setStatus('statusSyncYears', '', 'loading');
  ee.Image(DATASETS.mapbiomas_c5.assetId).bandNames().evaluate(function(bands, err) {
    if (!err && bands && bands.length) {
      var detected = [];
      bands.forEach(function(b) {
        var match = /^classification_(\d{4})$/.exec(b);
        if (match) { detected.push(match[1]); }
      });
      if (detected.length > 0) {
        detected.sort(function(a, b) { return parseInt(b, 10) - parseInt(a, 10); });
        DATASETS.mapbiomas_c5.years = detected;
        DATASETS.mapbiomas_c5.defaultYear = detected[0];
        var minY = detected[detected.length - 1];
        var maxY = detected[0];
        DATASETS.mapbiomas_c5.meta.id = 'Landsat 30m · ' + minY + '-' + maxY + ' · 21 kelas Indonesia';
        DATASETS.mapbiomas_c5.meta.en = 'Landsat 30m · ' + minY + '-' + maxY + ' · 21 Indonesia classes';

        if (STATE.datasetLeft === 'mapbiomas_c5') {
          var nextL = detected.indexOf(String(STATE.yearLeft)) > -1 ? String(STATE.yearLeft) : detected[0];
          STATE.yearLeft = parseInt(nextL, 10);
          resetSelect(selYearLeft, detected, nextL);
        }
        if (STATE.datasetRight === 'mapbiomas_c5') {
          var nextR = detected.indexOf(String(STATE.yearRight)) > -1 ? String(STATE.yearRight) : detected[0];
          STATE.yearRight = parseInt(nextR, 10);
          resetSelect(selYearRight, detected, nextR);
        }
        updateDatasetMetaLabels();
        updateCompareBadges();
      }
    }

    if (STATE.lastStatus.key === 'statusSyncYears') {
      setStatus('statusWait', '', 'info');
    }
  });
}

// 16. INITIALIZE APPLICATION
// ----------------------------------------------------------------------------
switchLang('ID');
syncMapBiomasBands();
