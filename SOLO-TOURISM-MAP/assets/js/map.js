
// ==================================================
// 1. INISIALISASI PETA LEAFLET
// ==================================================

const map = L.map('map', {
  zoomControl: true
}).setView([-7.5705, 110.8250], 13);


// ==================================================
// 2. BASEMAP OPENSTREETMAP
// ==================================================

const osm = L.tileLayer(
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  {
    maxZoom: 19,
    zIndex: 1,
    attribution: '&copy; OpenStreetMap contributors'
  }
).addTo(map);


// ==================================================
// 3. INTEGRASI GEOSERVER WMS
// ==================================================

const WMS_URL = 'http://localhost:8080/geoserver/Titik_Wisata/wms';
const WMS_LAYER = 'Titik_Wisata:ADMINISTRASI_LN_25K';
const WMS_CAPABILITIES_URL = `${WMS_URL}?service=WMS&version=1.1.1&request=GetCapabilities`;

// Pane khusus agar layer WMS selalu berada di atas basemap OSM
// namun tetap di bawah marker dan popup.
map.createPane('wmsPane');
map.getPane('wmsPane').style.zIndex = 420;
map.getPane('wmsPane').style.pointerEvents = 'none';

const geoserverWms = L.tileLayer.wms(WMS_URL, {
  pane: 'wmsPane',
  layers: WMS_LAYER,
  styles: '',
  format: 'image/png',
  transparent: true,
  version: '1.1.1',
  crs: L.CRS.EPSG3857,
  minZoom: 1,
  maxZoom: 20,
  zIndex: 10,
  opacity: 1,
  attribution: 'GeoServer WMS'
});

// Menampilkan layer administrasi
geoserverWms.addTo(map);

// Pemantau status pemuatan WMS
const wmsStatusEl = document.getElementById('wmsStatus');
let wmsLoadedCount = 0;
let wmsErrorCount = 0;

function updateWmsStatus(state, htmlMessage) {
  if (!wmsStatusEl) return;
  wmsStatusEl.className = `wms-status is-${state}`;
  wmsStatusEl.innerHTML = htmlMessage;
}

geoserverWms.on('loading', function () {
  wmsLoadedCount = 0;
  wmsErrorCount = 0;
  updateWmsStatus('loading', 'GeoServer WMS: memuat...');
});

geoserverWms.on('tileload', function () {
  wmsLoadedCount += 1;
});

geoserverWms.on('tileerror', function (error) {
  wmsErrorCount += 1;
  console.error('GeoServer WMS gagal dimuat:', error);
  updateWmsStatus(
    'error',
    `WMS gagal dimuat. Pastikan GeoServer aktif di port 8080 &amp; layer <code>${escapeHtml(WMS_LAYER)}</code> tersedia. ` +
    `<a href="${WMS_CAPABILITIES_URL}" target="_blank" rel="noopener">Cek GetCapabilities</a>`
  );
});

geoserverWms.on('load', function () {
  if (wmsErrorCount > 0 && wmsLoadedCount === 0) {
    return;
  }
  if (wmsErrorCount > 0 && wmsLoadedCount > 0) {
    updateWmsStatus('loading', `WMS sebagian termuat (${wmsLoadedCount} OK, ${wmsErrorCount} gagal).`);
    return;
  }
  if (wmsLoadedCount > 0) {
    console.log('GeoServer WMS berhasil dimuat.');
    updateWmsStatus('ok', 'GeoServer WMS: aktif');
  }
});

geoserverWms.on('remove', function () {
  updateWmsStatus('loading', 'GeoServer WMS: disembunyikan');
});


// ==================================================
// 4. MARKER LOKASI WISATA & KONTROL LAYER
// ==================================================

const markers = L.featureGroup().addTo(map);

L.control.layers(
  { 'OpenStreetMap': osm },
  {
    'Batas Administrasi (WMS)': geoserverWms,
    'Objek Wisata': markers
  },
  { collapsed: false, position: 'topright' }
).addTo(map);

let allPlaces = [];


// ==================================================
// 5. MENGAMBIL ELEMEN HTML
// ==================================================

const categoryFilter = document.getElementById('categoryFilter');
const searchInput = document.getElementById('searchInput');
const placeList = document.getElementById('placeList');
const resultCount = document.getElementById('resultCount');
const legendList = document.getElementById('legendList');


// ==================================================
// 5B. IKON & WARNA SESUAI JENIS PARIWISATA
// ==================================================

const CATEGORY_STYLE_POOL = [
  { icon: 'heritage', color: '#ea580c' },
  { icon: 'museum', color: '#92400e' },
  { icon: 'art', color: '#be185d' },
  { icon: 'park', color: '#dc2626' },
  { icon: 'fort', color: '#0f766e' },
  { icon: 'nature', color: '#15803d' },
  { icon: 'culture', color: '#a21caf' },
  { icon: 'mosque', color: '#6d28d9' },
  { icon: 'water', color: '#0284c7' },
  { icon: 'food', color: '#d97706' },
  { icon: 'shop', color: '#0891b2' },
  { icon: 'edu', color: '#2563eb' }
];

// Urutan dari kata kunci paling spesifik ke paling umum
const CATEGORY_KEYWORD_PREFS = [
  { pattern: /museum\s*seni|galeri\s*seni|\bseni\b/i, icon: 'art', color: '#be185d' },
  { pattern: /sejarah.*budaya|budaya.*sejarah|keraton|candi|heritage/i, icon: 'heritage', color: '#ea580c' },
  { pattern: /\b(religi|masjid|gereja|pura|vihara|klenteng|ziarah|makam)\b/i, icon: 'mosque', color: '#6d28d9' },
  { pattern: /\b(alam|hutan|gunung|kebun|bukit|goa|gua|agrowisata)\b/i, icon: 'nature', color: '#15803d' },
  { pattern: /ruang\s*publik|alun|rekreasi|plaza|taman|hiburan|wahana|keluarga/i, icon: 'park', color: '#dc2626' },
  { pattern: /\b(museum|galeri)\b/i, icon: 'museum', color: '#92400e' },
  { pattern: /\b(sejarah|benteng|monumen|situs)\b/i, icon: 'fort', color: '#0f766e' },
  { pattern: /\b(budaya|batik|tradisi|wayang|kampung\s*batik)\b/i, icon: 'culture', color: '#a21caf' },
  { pattern: /\b(air|sungai|danau|pantai|kolam|water|embung|sendang|umbul)\b/i, icon: 'water', color: '#0284c7' },
  { pattern: /\b(kuliner|makan|resto|kafe|kopi)\b/i, icon: 'food', color: '#d97706' },
  { pattern: /\b(belanja|pasar|mall|souvenir|oleh-oleh)\b/i, icon: 'shop', color: '#0891b2' },
  { pattern: /\b(edukasi|kampus|perpustakaan|sains)\b/i, icon: 'edu', color: '#2563eb' }
];

let categoryStyleMap = new Map();

function assignCategoryStyles(categories) {
  const mapStyles = new Map();
  const usedIcons = new Set();

  // Langkah 1: cocokkan kategori dengan ikon paling sesuai
  categories.forEach(function (cat) {
    const matched = CATEGORY_KEYWORD_PREFS.find(function (pref) {
      return pref.pattern.test(cat);
    });
    if (matched) {
      mapStyles.set(cat, { icon: matched.icon, color: matched.color });
      usedIcons.add(matched.icon);
    }
  });

  // Langkah 2: kategori lainnya mengambil ikon & warna unik berikutnya
  let nextIdx = 0;
  categories.forEach(function (cat) {
    if (mapStyles.has(cat)) return;
    while (usedIcons.has(CATEGORY_STYLE_POOL[nextIdx % CATEGORY_STYLE_POOL.length].icon) && nextIdx < CATEGORY_STYLE_POOL.length) {
      nextIdx += 1;
    }
    const style = CATEGORY_STYLE_POOL[nextIdx % CATEGORY_STYLE_POOL.length];
    mapStyles.set(cat, style);
    usedIcons.add(style.icon);
    nextIdx += 1;
  });

  categoryStyleMap = mapStyles;
}

function getCategoryStyle(category) {
  return categoryStyleMap.get(category) || { icon: 'pin', color: '#ea580c' };
}

function iconGlyphSvg(icon, bgColor, size) {
  let inner = '';

  switch (icon) {
    case 'museum':
      inner = `
        <path d="M3 10L12 4l9 6H3z" fill="#fff"/>
        <rect x="5" y="11" width="2.4" height="6.5" rx="0.5" fill="#fff"/>
        <rect x="10.8" y="11" width="2.4" height="6.5" rx="0.5" fill="#fff"/>
        <rect x="16.6" y="11" width="2.4" height="6.5" rx="0.5" fill="#fff"/>
        <rect x="3" y="18.3" width="18" height="2" rx="0.8" fill="#fff"/>`;
      break;
    case 'art':
      inner = `
        <path d="M12 3.5C7 3.5 3 7.3 3 12s3.8 8.5 8.5 8.5c1.5 0 2.5-.9 2.5-2.1 0-.6-.2-1.1-.6-1.5-.3-.3-.5-.7-.5-1.1 0-.9.7-1.6 1.6-1.6h2c2.5 0 4.5-2 4.5-4.5 0-3.5-4-6.2-9-6.2z" fill="#fff"/>
        <circle cx="8" cy="10.6" r="1.25" fill="${bgColor}"/>
        <circle cx="11.5" cy="7.6" r="1.25" fill="${bgColor}"/>
        <circle cx="15.5" cy="9.2" r="1.25" fill="${bgColor}"/>
        <circle cx="7.9" cy="14.6" r="1.25" fill="${bgColor}"/>`;
      break;
    case 'park':
      inner = `
        <circle cx="12" cy="10.3" r="6.2" fill="none" stroke="#fff" stroke-width="2"/>
        <circle cx="12" cy="10.3" r="1.6" fill="#fff"/>
        <path d="M12 4.1v12.4M5.8 10.3h12.4M7.6 5.9l8.8 8.8M16.4 5.9l-8.8 8.8" stroke="#fff" stroke-width="1.3"/>
        <path d="M8.4 20l3.6-9.2L15.6 20M6.5 20h11" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`;
      break;
    case 'fort':
      inner = `
        <path d="M4 19.5v-10h2.4v2h2.2v-2h2.4v2h2v-2h2.4v2h2.2v-2H20v10h-5.8v-3.5a2.2 2.2 0 0 0-4.4 0v3.5H4z" fill="#fff"/>`;
      break;
    case 'heritage':
      inner = `
        <path d="M12 3L4.5 8.8h15L12 3zM6.5 9.6v2.1h11V9.6h-11zM4 12.6l1.5 2h13l1.5-2H4zM6 15.5v4h4.2v-2.8h3.6v2.8H18v-4H6z" fill="#fff"/>`;
      break;
    case 'nature':
      inner = `
        <path d="M12 3L6.2 10h2.8l-4 5.6h4.2l-.7 3.6h7l-.7-3.6H19L15 10h2.8L12 3z" fill="#fff" stroke-linejoin="round"/>`;
      break;
    case 'culture':
      inner = `
        <path d="M12 3.2c2.2 2.2 2.4 5.1 0 7.2-2.4-2.1-2.2-5 0-7.2zm0 17.6c-2.2-2.2-2.4-5.1 0-7.2 2.4 2.1 2.2 5 0 7.2zM3.2 12c2.2-2.2 5.1-2.4 7.2 0-2.1 2.4-5 2.2-7.2 0zm17.6 0c-2.2 2.2-5.1 2.4-7.2 0 2.1-2.4 5-2.2 7.2 0z" fill="#fff"/>
        <circle cx="12" cy="12" r="2" fill="${bgColor}"/>`;
      break;
    case 'mosque':
      inner = `
        <path d="M12 3.5c.3 1.4 1.1 2.5 2.4 3.4 1.6 1.2 2.6 2.6 2.6 4.4V19H7v-7.7c0-1.8 1-3.2 2.6-4.4 1.3-.9 2.1-2 2.4-3.4z" fill="#fff"/>
        <rect x="3.5" y="9" width="2.2" height="10" rx="0.6" fill="#fff"/>
        <rect x="18.3" y="9" width="2.2" height="10" rx="0.6" fill="#fff"/>
        <path d="M10.4 19v-3a1.6 1.6 0 0 1 3.2 0v3h-3.2z" fill="${bgColor}"/>
        <circle cx="4.6" cy="7.8" r="1.2" fill="#fff"/>
        <circle cx="19.4" cy="7.8" r="1.2" fill="#fff"/>`;
      break;
    case 'water':
      inner = `
        <path d="M12 3.2S5.8 10.3 5.8 14.3a6.2 6.2 0 0 0 12.4 0C18.2 10.3 12 3.2 12 3.2z" fill="#fff"/>`;
      break;
    case 'food':
      inner = `
        <path d="M7 3.5v6a2 2 0 0 0 2 2v8h1.8v-8a2 2 0 0 0 2-2v-6h-1.4v4.5H10V3.5H8.6v4.5H7.2V3.5H7zm9.5 0c-1.8 0-3 1.6-3 4.2 0 1.9.7 3.3 1.8 3.7v8.1H17V3.5h-.5z" fill="#fff"/>`;
      break;
    case 'shop':
      inner = `
        <path d="M8.5 8V6.8a3.5 3.5 0 0 1 7 0V8h3l-.8 11.5a1 1 0 0 1-1 .9H7.3a1 1 0 0 1-1-.9L5.5 8h3zm1.8 0h3.4V6.8a1.7 1.7 0 0 0-3.4 0V8z" fill="#fff"/>`;
      break;
    case 'edu':
      inner = `
        <path d="M12 4L2.5 9l9.5 5 7.5-3.9v5.2h1.6V9L12 4zm-6 8.2V16c0 1.7 2.7 3.2 6 3.2s6-1.5 6-3.2v-3.8l-6 3.1-6-3.1z" fill="#fff"/>`;
      break;
    case 'pin':
    default:
      inner = `
        <path d="M12 3a6.5 6.5 0 0 0-6.5 6.5c0 4.8 6.5 11.5 6.5 11.5s6.5-6.7 6.5-11.5A6.5 6.5 0 0 0 12 3zm0 8.8a2.3 2.3 0 1 1 0-4.6 2.3 2.3 0 0 1 0 4.6z" fill="#fff"/>`;
      break;
  }

  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${inner}</svg>`;
}

function renderIconBadge(style, badgeSize, iconSize, extraClass) {
  const cls = extraClass ? `cat-icon-badge ${extraClass}` : 'cat-icon-badge';
  return `<span class="${cls}" style="width:${badgeSize}px;height:${badgeSize}px;background:${style.color};">${iconGlyphSvg(style.icon, style.color, iconSize)}</span>`;
}

function createCategoryIcon(category) {
  const style = getCategoryStyle(category);
  return L.divIcon({
    className: 'category-marker-icon',
    html: renderIconBadge(style, 30, 17, 'cat-marker-badge'),
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16]
  });
}

function renderLegend(categories) {
  if (!legendList) return;
  if (!categories.length) {
    legendList.innerHTML = '<div class="small text-muted">Belum ada kategori wisata.</div>';
    return;
  }
  legendList.innerHTML = categories.map(function (cat) {
    const style = getCategoryStyle(cat);
    return `
      <div class="legend-item">
        ${renderIconBadge(style, 22, 13, '')}
        <span>${escapeHtml(cat)}</span>
      </div>
    `;
  }).join('');
}


// ==================================================
// 6. FUNGSI KEAMANAN HTML
// ==================================================

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, function (c) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    }[c];
  });
}


// ==================================================
// 7. KONTEN POP-UP INFORMASI WISATA
// ==================================================

function popupContent(p) {
  const style = getCategoryStyle(p.kategori);
  return `
        <div class="popup-card">
            <h3>${escapeHtml(p.nama)}</h3>

            <span class="popup-category">
                ${renderIconBadge(style, 18, 11, 'popup-icon-badge')}
                ${escapeHtml(p.kategori)}
            </span>

            <p>
                ${escapeHtml(p.alamat || 'Alamat belum tersedia')}
            </p>

            <p class="popup-description">
                ${escapeHtml(p.deskripsi || '')}
            </p>

            <small>
                Kecamatan: ${escapeHtml(p.kecamatan || '-')}
                <br>
                Koordinat:
                ${Number(p.latitude).toFixed(6)},
                ${Number(p.longitude).toFixed(6)}
            </small>
        </div>
    `;
}


// ==================================================
// 8. FUNGSI MENAMPILKAN DATA WISATA
// ==================================================

function render() {

  const q = searchInput.value.toLowerCase().trim();
  const cat = categoryFilter.value;

  // Filter berdasarkan kategori dan pencarian
  const filtered = allPlaces.filter(function (p) {

    return (
      (!cat || p.kategori === cat) &&
      (
        !q ||
        `${p.nama} ${p.kategori} ${p.kecamatan}`
          .toLowerCase()
          .includes(q)
      )
    );

  });

  // Menghapus marker dan daftar sebelumnya
  markers.clearLayers();
  placeList.innerHTML = '';

  // Menampilkan setiap lokasi wisata
  filtered.forEach(function (p) {

    const lat = Number(p.latitude);
    const lon = Number(p.longitude);

    // Memastikan koordinat valid
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return;
    }

    // Membuat marker sesuai simbol jenis wisata
    const marker = L.marker([lat, lon], {
      icon: createCategoryIcon(p.kategori)
    })
      .bindPopup(popupContent(p))
      .addTo(markers);

    // Membuat daftar lokasi wisata
    const style = getCategoryStyle(p.kategori);
    const item = document.createElement('button');

    item.type = 'button';
    item.className = 'place-item';

    item.innerHTML = `
            ${renderIconBadge(style, 22, 13, 'place-icon-badge')}

            <span>
                <strong>${escapeHtml(p.nama)}</strong>

                <small>
                    ${escapeHtml(p.kategori)}
                    ·
                    ${escapeHtml(p.kecamatan || '-')}
                </small>
            </span>
        `;

    // Mengarahkan peta ketika daftar diklik
    item.addEventListener('click', function () {

      map.setView([lat, lon], 16);
      marker.openPopup();

    });

    placeList.appendChild(item);

  });

  // Memperbarui jumlah lokasi
  resultCount.textContent = `${markers.getLayers().length} lokasi`;

  // Pesan ketika data tidak ditemukan
  if (markers.getLayers().length === 0) {

    placeList.innerHTML = `
            <div class="small text-muted p-2">
                Tidak ada destinasi yang cocok.
            </div>
        `;

  }

}


// ==================================================
// 9. MENGAMBIL DATA DARI DATABASE MYSQL MELALUI PHP
// ==================================================

fetch('api/wisata.php')

  .then(function (response) {

    if (!response.ok) {
      throw new Error('Gagal menghubungi API wisata.');
    }

    return response.json();

  })

  .then(function (result) {

    if (!result.success) {
      throw new Error(result.message || 'Data wisata gagal dimuat.');
    }

    // Menyimpan data wisata
    allPlaces = result.data;

    // Membuat pilihan kategori dan legenda secara otomatis
    const categories = [
      ...new Set(allPlaces.map(p => p.kategori).filter(Boolean))
    ].sort();

    assignCategoryStyles(categories);
    renderLegend(categories);

    categories.forEach(function (cat) {

      const option = document.createElement('option');

      option.value = cat;
      option.textContent = cat;

      categoryFilter.appendChild(option);

    });

    // Menampilkan data wisata
    render();

    // Mengatur posisi peta berdasarkan marker
    if (markers.getLayers().length > 0) {

      map.fitBounds(markers.getBounds().pad(0.12));

    }

  })

  .catch(function (error) {

    console.error('Kesalahan pengambilan data:', error);

    placeList.innerHTML = `
            <div class="alert alert-warning small">
                ${escapeHtml(error.message)}
                Periksa koneksi database dan API PHP.
            </div>
        `;

    resultCount.textContent = 'Gagal';
    if (legendList) {
      legendList.innerHTML = '<div class="small text-muted">Kategori gagal dimuat.</div>';
    }

  });


// ==================================================
// 10. EVENT FILTER DAN PENCARIAN
// ==================================================

// Filter berdasarkan kategori
categoryFilter.addEventListener('change', render);

// Pencarian berdasarkan nama, kategori, dan kecamatan
searchInput.addEventListener('input', render);

// Tombol sembunyikan / tampilkan panel daftar destinasi agar peta lebih luas
const mapLayoutEl = document.getElementById('mapLayout');
const toggleSidebarBtn = document.getElementById('toggleSidebar');
if (mapLayoutEl && toggleSidebarBtn) {
  toggleSidebarBtn.addEventListener('click', function () {
    const collapsed = mapLayoutEl.classList.toggle('is-sidebar-collapsed');
    toggleSidebarBtn.setAttribute('aria-expanded', String(!collapsed));
    toggleSidebarBtn.textContent = collapsed ? 'Tampilkan Panel »' : '« Sembunyikan Panel';
    setTimeout(function () {
      map.invalidateSize();
    }, 60);
  });
}


// ==================================================
// 11. INFORMASI KONSOL
// ==================================================

console.log('Peta Solo Tourism Map berhasil diinisialisasi.');
console.log('Basemap OpenStreetMap aktif.');
console.log('Integrasi GeoServer WMS telah ditambahkan.');
