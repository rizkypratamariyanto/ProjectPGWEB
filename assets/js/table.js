let rows = [];
let pendingDeleteId = null;
let alertTimer = null;

const body = document.getElementById('tableBody');
const search = document.getElementById('tableSearch');
const count = document.getElementById('tableCount');
const tableAlert = document.getElementById('tableAlert');
const btnAddData = document.getElementById('btnAddData');

const wisataModalEl = document.getElementById('wisataModal');
const wisataModal = new bootstrap.Modal(wisataModalEl);
const wisataModalLabel = document.getElementById('wisataModalLabel');
const wisataForm = document.getElementById('wisataForm');
const modalAlert = document.getElementById('modalAlert');
const btnSaveWisata = document.getElementById('btnSaveWisata');
const kategoriList = document.getElementById('kategoriList');

const inputId = document.getElementById('wisataId');
const inputNama = document.getElementById('inputNama');
const inputKategori = document.getElementById('inputKategori');
const inputKecamatan = document.getElementById('inputKecamatan');
const inputAlamat = document.getElementById('inputAlamat');
const inputLatitude = document.getElementById('inputLatitude');
const inputLongitude = document.getElementById('inputLongitude');
const inputDeskripsi = document.getElementById('inputDeskripsi');

const deleteModalEl = document.getElementById('deleteModal');
const deleteModal = new bootstrap.Modal(deleteModalEl);
const deletePlaceName = document.getElementById('deletePlaceName');
const btnConfirmDelete = document.getElementById('btnConfirmDelete');

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[c]));
}

function showTableAlert(message, type = 'success') {
  clearTimeout(alertTimer);
  tableAlert.className = `alert alert-${type}`;
  tableAlert.textContent = message;
  alertTimer = setTimeout(() => {
    tableAlert.classList.add('d-none');
  }, 4500);
}

function showModalError(message) {
  modalAlert.textContent = message;
  modalAlert.classList.remove('d-none');
}

function clearModalError() {
  modalAlert.textContent = '';
  modalAlert.classList.add('d-none');
}

function updateKategoriList() {
  const categories = [...new Set(rows.map(p => (p.kategori || '').trim()).filter(Boolean))].sort();
  kategoriList.innerHTML = categories.map(cat => `<option value="${esc(cat)}"></option>`).join('');
}

function draw() {
  const q = search.value.toLowerCase().trim();
  const data = rows.filter(p =>
    `${p.nama} ${p.kategori} ${p.kecamatan} ${p.alamat}`.toLowerCase().includes(q)
  );
  body.innerHTML = data.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <td class="fw-semibold">${esc(p.nama)}</td>
      <td>${esc(p.kategori)}</td>
      <td>${esc(p.kecamatan || '-')}</td>
      <td>${esc(p.alamat || '-')}</td>
      <td>${Number(p.latitude).toFixed(6)}</td>
      <td>${Number(p.longitude).toFixed(6)}</td>
      <td>
        <div class="action-btns">
          <button type="button" class="btn btn-sm btn-edit" data-id="${esc(p.id)}">Edit</button>
          <button type="button" class="btn btn-sm btn-delete" data-id="${esc(p.id)}">Hapus</button>
        </div>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="8" class="text-center text-muted py-4">Data tidak ditemukan.</td></tr>';
  count.textContent = `${data.length} dari ${rows.length} data`;
}

function loadData() {
  return fetch('api/wisata.php')
    .then(r => r.json())
    .then(d => {
      if (!d.success) throw new Error(d.message || 'Gagal memuat data.');
      rows = Array.isArray(d.data) ? d.data : [];
      updateKategoriList();
      draw();
    })
    .catch(e => {
      body.innerHTML = `<tr><td colspan="8" class="text-danger">${esc(e.message)}</td></tr>`;
    });
}

function openAddModal() {
  wisataForm.reset();
  inputId.value = '';
  clearModalError();
  wisataModalLabel.textContent = 'Tambah Data Wisata';
  btnSaveWisata.textContent = 'Simpan Data';
  wisataModal.show();
}

function openEditModal(id) {
  const item = rows.find(p => String(p.id) === String(id));
  if (!item) return;
  clearModalError();
  inputId.value = item.id;
  inputNama.value = item.nama || '';
  inputKategori.value = item.kategori || '';
  inputKecamatan.value = item.kecamatan || '';
  inputAlamat.value = item.alamat || '';
  inputLatitude.value = item.latitude ?? '';
  inputLongitude.value = item.longitude ?? '';
  inputDeskripsi.value = item.deskripsi || '';
  wisataModalLabel.textContent = 'Edit Data Wisata';
  btnSaveWisata.textContent = 'Simpan Perubahan';
  wisataModal.show();
}

function openDeleteModal(id) {
  const item = rows.find(p => String(p.id) === String(id));
  if (!item) return;
  pendingDeleteId = item.id;
  deletePlaceName.textContent = item.nama || 'data ini';
  deleteModal.show();
}

btnAddData.addEventListener('click', openAddModal);

body.addEventListener('click', event => {
  const editBtn = event.target.closest('.btn-edit');
  if (editBtn) {
    openEditModal(editBtn.dataset.id);
    return;
  }
  const deleteBtn = event.target.closest('.btn-delete');
  if (deleteBtn) {
    openDeleteModal(deleteBtn.dataset.id);
  }
});

wisataForm.addEventListener('submit', async event => {
  event.preventDefault();
  clearModalError();

  const isEdit = Boolean(inputId.value);
  const payload = {
    nama: inputNama.value.trim(),
    kategori: inputKategori.value.trim(),
    kecamatan: inputKecamatan.value.trim(),
    alamat: inputAlamat.value.trim(),
    latitude: inputLatitude.value.trim(),
    longitude: inputLongitude.value.trim(),
    deskripsi: inputDeskripsi.value.trim(),
  };

  if (!payload.nama || !payload.kategori || payload.latitude === '' || payload.longitude === '') {
    showModalError('Mohon lengkapi nama objek wisata, kategori, latitude, dan longitude.');
    return;
  }

  const lat = Number(payload.latitude);
  const lon = Number(payload.longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    showModalError('Latitude harus berupa angka antara -90 dan 90.');
    return;
  }
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    showModalError('Longitude harus berupa angka antara -180 dan 180.');
    return;
  }

  if (isEdit) {
    payload.id = Number(inputId.value);
  }

  const originalText = btnSaveWisata.textContent;
  btnSaveWisata.disabled = true;
  btnSaveWisata.textContent = 'Menyimpan...';

  try {
    const response = await fetch('api/wisata.php', {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Gagal menyimpan data.');
    }
    wisataModal.hide();
    await loadData();
    showTableAlert(result.message || (isEdit ? 'Data wisata berhasil diperbarui.' : 'Data wisata berhasil ditambahkan.'), 'success');
  } catch (err) {
    showModalError(err.message || 'Terjadi kesalahan saat menyimpan data.');
  } finally {
    btnSaveWisata.disabled = false;
    btnSaveWisata.textContent = originalText;
  }
});

btnConfirmDelete.addEventListener('click', async () => {
  if (pendingDeleteId === null) return;

  btnConfirmDelete.disabled = true;
  btnConfirmDelete.textContent = 'Menghapus...';

  try {
    const response = await fetch(`api/wisata.php?id=${encodeURIComponent(pendingDeleteId)}`, {
      method: 'DELETE',
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Gagal menghapus data.');
    }
    deleteModal.hide();
    pendingDeleteId = null;
    await loadData();
    showTableAlert(result.message || 'Data wisata berhasil dihapus.', 'success');
  } catch (err) {
    deleteModal.hide();
    showTableAlert(err.message || 'Terjadi kesalahan saat menghapus data.', 'danger');
  } finally {
    btnConfirmDelete.disabled = false;
    btnConfirmDelete.textContent = 'Hapus';
  }
});

search.addEventListener('input', draw);
loadData();
