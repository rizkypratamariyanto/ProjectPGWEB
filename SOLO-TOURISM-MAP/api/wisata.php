<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config.php';

function jsonResponse(int $status, array $payload): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function readInput(): array {
    $raw = file_get_contents('php://input');
    if ($raw !== false && trim($raw) !== '') {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return is_array($_POST) ? $_POST : [];
}

function validateWisata(array $input): array {
    $nama = trim((string)($input['nama'] ?? ''));
    $kategori = trim((string)($input['kategori'] ?? ''));
    $kecamatan = trim((string)($input['kecamatan'] ?? ''));
    $alamat = trim((string)($input['alamat'] ?? ''));
    $deskripsi = trim((string)($input['deskripsi'] ?? ''));
    $latRaw = trim((string)($input['latitude'] ?? ''));
    $lonRaw = trim((string)($input['longitude'] ?? ''));

    if ($nama === '') {
        jsonResponse(400, ['success' => false, 'message' => 'Nama objek wisata wajib diisi.']);
    }
    if (mb_strlen($nama) > 150) {
        jsonResponse(400, ['success' => false, 'message' => 'Nama objek wisata maksimal 150 karakter.']);
    }
    if ($kategori === '') {
        jsonResponse(400, ['success' => false, 'message' => 'Kategori wajib diisi.']);
    }
    if (mb_strlen($kategori) > 100) {
        jsonResponse(400, ['success' => false, 'message' => 'Kategori maksimal 100 karakter.']);
    }
    if ($latRaw === '' || !is_numeric($latRaw)) {
        jsonResponse(400, ['success' => false, 'message' => 'Latitude harus berupa angka yang valid.']);
    }
    if ($lonRaw === '' || !is_numeric($lonRaw)) {
        jsonResponse(400, ['success' => false, 'message' => 'Longitude harus berupa angka yang valid.']);
    }

    $latitude = (float)$latRaw;
    $longitude = (float)$lonRaw;

    if ($latitude < -90 || $latitude > 90) {
        jsonResponse(400, ['success' => false, 'message' => 'Latitude harus berada di antara -90 dan 90.']);
    }
    if ($longitude < -180 || $longitude > 180) {
        jsonResponse(400, ['success' => false, 'message' => 'Longitude harus berada di antara -180 dan 180.']);
    }

    return [
        'nama' => $nama,
        'kategori' => $kategori,
        'kecamatan' => $kecamatan,
        'alamat' => $alamat,
        'latitude' => $latitude,
        'longitude' => $longitude,
        'deskripsi' => $deskripsi,
    ];
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($method === 'GET') {
        $stmt = $pdo->query("SELECT id, nama, kategori, alamat, kecamatan, latitude, longitude, deskripsi FROM wisata ORDER BY nama ASC");
        jsonResponse(200, ['success' => true, 'data' => $stmt->fetchAll()]);
    }

    if ($method === 'POST') {
        $data = validateWisata(readInput());
        $stmt = $pdo->prepare(
            "INSERT INTO wisata (nama, kategori, alamat, kecamatan, latitude, longitude, deskripsi)
             VALUES (:nama, :kategori, :alamat, :kecamatan, :latitude, :longitude, :deskripsi)"
        );
        $stmt->execute($data);
        $id = (int)$pdo->lastInsertId();
        jsonResponse(201, [
            'success' => true,
            'message' => 'Data wisata berhasil ditambahkan.',
            'id' => $id,
            'data' => array_merge(['id' => $id], $data),
        ]);
    }

    if ($method === 'PUT' || $method === 'PATCH') {
        $input = readInput();
        $id = filter_var($input['id'] ?? $_GET['id'] ?? null, FILTER_VALIDATE_INT);
        if (!$id || $id <= 0) {
            jsonResponse(400, ['success' => false, 'message' => 'ID data tidak valid.']);
        }

        $check = $pdo->prepare("SELECT id FROM wisata WHERE id = :id");
        $check->execute(['id' => $id]);
        if (!$check->fetch()) {
            jsonResponse(404, ['success' => false, 'message' => 'Data wisata tidak ditemukan.']);
        }

        $data = validateWisata($input);
        $stmt = $pdo->prepare(
            "UPDATE wisata
             SET nama = :nama, kategori = :kategori, alamat = :alamat, kecamatan = :kecamatan,
                 latitude = :latitude, longitude = :longitude, deskripsi = :deskripsi
             WHERE id = :id"
        );
        $stmt->execute(array_merge($data, ['id' => $id]));

        jsonResponse(200, [
            'success' => true,
            'message' => 'Data wisata berhasil diperbarui.',
            'data' => array_merge(['id' => $id], $data),
        ]);
    }

    if ($method === 'DELETE') {
        $input = readInput();
        $id = filter_var($input['id'] ?? $_GET['id'] ?? null, FILTER_VALIDATE_INT);
        if (!$id || $id <= 0) {
            jsonResponse(400, ['success' => false, 'message' => 'ID data tidak valid.']);
        }

        $stmt = $pdo->prepare("DELETE FROM wisata WHERE id = :id");
        $stmt->execute(['id' => $id]);
        if ($stmt->rowCount() === 0) {
            jsonResponse(404, ['success' => false, 'message' => 'Data wisata tidak ditemukan.']);
        }

        jsonResponse(200, ['success' => true, 'message' => 'Data wisata berhasil dihapus.']);
    }

    jsonResponse(405, ['success' => false, 'message' => 'Metode request tidak didukung.']);
} catch (Throwable $e) {
    jsonResponse(500, ['success' => false, 'message' => 'Terjadi kesalahan pada database. Pastikan tabel wisata dan konfigurasi sudah benar.']);
}
?>
