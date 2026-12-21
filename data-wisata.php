<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Data Wisata | Solo Tourism Map</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/style.css?v=2">
</head>
<body>
<nav class="navbar navbar-dark site-nav table-nav">
  <div class="container">
    <a class="navbar-brand fw-bold" href="index.html">SOLO<span>TOURISM</span></a>
    <div class="dropdown ms-auto">
      <button class="btn nav-dropdown-btn dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">Menu</button>
      <ul class="dropdown-menu dropdown-menu-end nav-dropdown-menu">
        <li><a class="dropdown-item" href="index.html">Beranda</a></li>
        <li><a class="dropdown-item" href="map.html">Peta Wisata</a></li>
        <li><a class="dropdown-item active" href="data-wisata.php" aria-current="page">Data Wisata</a></li>
      </ul>
    </div>
  </div>
</nav>

<main class="container py-4">
  <div class="page-title">
    <div>
      <span class="eyebrow">DATABASE OBJEK WISATA</span>
      <h1>Tabel Data Wisata</h1>
    </div>
    <div class="d-flex gap-2 flex-wrap">
      <button type="button" class="btn btn-orange" id="btnAddData">+ Tambah Data</button>
      <a class="btn btn-gold" href="map.html">Lihat Peta →</a>
    </div>
  </div>

  <div id="tableAlert" class="alert d-none" role="alert"></div>

  <div class="table-tools">
    <input id="tableSearch" class="form-control" placeholder="Cari nama, kategori, atau kecamatan...">
    <span id="tableCount" class="small text-muted"></span>
  </div>

  <div class="table-responsive data-table-wrap">
    <table class="table table-hover align-middle mb-0">
      <thead>
        <tr>
          <th>No.</th>
          <th>Nama objek wisata</th>
          <th>Kategori</th>
          <th>Kecamatan</th>
          <th>Alamat</th>
          <th>Latitude</th>
          <th>Longitude</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody id="tableBody">
        <tr><td colspan="8">Memuat data...</td></tr>
      </tbody>
    </table>
  </div>
  
</main>

<!-- Modal Tambah / Edit Data -->
<div class="modal fade" id="wisataModal" tabindex="-1" aria-labelledby="wisataModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-lg modal-dialog-centered">
    <form class="modal-content wisata-modal" id="wisataForm" novalidate>
      <div class="modal-header">
        <h2 class="modal-title fs-5" id="wisataModalLabel">Tambah Data Wisata</h2>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
      </div>
      <div class="modal-body">
        <div id="modalAlert" class="alert alert-danger d-none py-2 small" role="alert"></div>
        <input type="hidden" id="wisataId" name="id">
        <div class="row g-3">
          <div class="col-md-7">
            <label for="inputNama" class="form-label fw-semibold">Nama Objek Wisata <span class="text-danger">*</span></label>
            <input type="text" class="form-control" id="inputNama" name="nama" maxlength="150" placeholder="Contoh: Keraton Surakarta" required>
          </div>
          <div class="col-md-5">
            <label for="inputKategori" class="form-label fw-semibold">Kategori <span class="text-danger">*</span></label>
            <input type="text" class="form-control" id="inputKategori" name="kategori" list="kategoriList" maxlength="100" placeholder="Contoh: Budaya / Sejarah" required>
            <datalist id="kategoriList"></datalist>
          </div>
          <div class="col-md-5">
            <label for="inputKecamatan" class="form-label fw-semibold">Kecamatan</label>
            <input type="text" class="form-control" id="inputKecamatan" name="kecamatan" placeholder="Contoh: Pasar Kliwon">
          </div>
          <div class="col-md-7">
            <label for="inputAlamat" class="form-label fw-semibold">Alamat</label>
            <input type="text" class="form-control" id="inputAlamat" name="alamat" placeholder="Masukkan alamat lengkap">
          </div>
          <div class="col-md-6">
            <label for="inputLatitude" class="form-label fw-semibold">Latitude <span class="text-danger">*</span></label>
            <input type="number" step="any" min="-90" max="90" class="form-control" id="inputLatitude" name="latitude" placeholder="-7.570500" required>
          </div>
          <div class="col-md-6">
            <label for="inputLongitude" class="form-label fw-semibold">Longitude <span class="text-danger">*</span></label>
            <input type="number" step="any" min="-180" max="180" class="form-control" id="inputLongitude" name="longitude" placeholder="110.825000" required>
          </div>
          <div class="col-12">
            <label for="inputDeskripsi" class="form-label fw-semibold">Deskripsi</label>
            <textarea class="form-control" id="inputDeskripsi" name="deskripsi" rows="3" placeholder="Ringkasan singkat mengenai objek wisata"></textarea>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Batal</button>
        <button type="submit" class="btn btn-orange" id="btnSaveWisata">Simpan Data</button>
      </div>
    </form>
  </div>
</div>

<!-- Modal Konfirmasi Hapus -->
<div class="modal fade" id="deleteModal" tabindex="-1" aria-labelledby="deleteModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered modal-sm">
    <div class="modal-content wisata-modal">
      <div class="modal-header">
        <h2 class="modal-title fs-5" id="deleteModalLabel">Hapus Data</h2>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
      </div>
      <div class="modal-body">
        <p class="mb-0 small">Apakah Anda yakin ingin menghapus <strong id="deletePlaceName">-</strong>?</p>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Batal</button>
        <button type="button" class="btn btn-sm btn-danger" id="btnConfirmDelete">Hapus</button>
      </div>
    </div>
  </div>
</div>

<footer class="footer"><div class="container">© 2026 Solo Tourism Map</div></footer>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="assets/js/table.js?v=2"></script>
</body>
</html>
