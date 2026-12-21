# SOLO TOURISM MAP
# Deskripsi 
Solo Tourism Map merupakan WebGIS tematik pariwisata yang dikembangkan untuk menyajikan informasi persebaran objek wisata di Kota Surakarta, Jawa Tengah. Aplikasi ini menampilkan lokasi berbagai destinasi wisata dalam bentuk peta interaktif yang dilengkapi dengan informasi nama objek wisata, kategori, alamat, kecamatan, dan deskripsi lokasi.

WebGIS ini dikembangkan dengan mengintegrasikan HTML, CSS, JavaScript, LeafletJS, PHP, MySQL, dan GeoServer. LeafletJS digunakan untuk menampilkan peta interaktif dengan basemap OpenStreetMap, sedangkan GeoServer digunakan untuk menyajikan data spasial melalui layanan Web Map Service (WMS), termasuk layer batas administrasi. PHP digunakan untuk menghubungkan aplikasi dengan basis data MySQL agar informasi objek wisata dapat ditampilkan secara dinamis.

## Fitur
- Landing page.
- Peta interaktif LeafletJS dengan marker, popup, pencarian, dan filter kategori.
- Tabel data yang dibaca dari database MySQL melalui PHP.
- Titik objek wisata contoh.
- Kerangka integrasi GeoServer WMS (diaktifkan setelah layer dipublikasikan).

## Teknologi
HTML, CSS, Bootstrap 5, JavaScript, LeafletJS, PHP (PDO), MySQL, GeoServer WMS, OpenStreetMap.

## Cara menjalankan melalui XAMPP
1. Ekstrak folder `SOLO-TOURISM-MAP` ke `C:\xampp\htdocs\`.
2. Jalankan Apache dan MySQL melalui XAMPP Control Panel.
3. Buka `http://localhost/phpmyadmin`.
4. Pilih menu **Import**, pilih `database/solo_tourism.sql`, lalu klik **Import/Go**.
   SQL akan membuat database `solo_tourism` beserta tabel dan data contoh.
5. Periksa `config.php`. Konfigurasi bawaan XAMPP: host `localhost`, database `solo_tourism`, user `root`, password kosong.
6. Buka `http://localhost/SOLO-TOURISM-MAP/index.html`.
7. Buka menu **Peta Wisata** dan **Data Wisata**.

## Struktur utama
- `index.html`: landing page.
- `map.html`: halaman peta interaktif.
- `data-wisata.php`: tabel data.
- `api/wisata.php`: endpoint JSON untuk membaca data MySQL.
- `config.php`: koneksi PDO ke MySQL.
- `assets/js/map.js`: peta Leaflet, marker, filter, popup, dan opsi WMS.
- `database/solo_tourism.sql`: skema dan data awal.
- `geoserver/konfigurasi-wms.txt`: panduan publikasi dan integrasi WMS.

## Sumber dan kualitas data
Data nama destinasi dan koordinat di SQL merupakan data awal/indikatif untuk demonstrasi pengembangan aplikasi, bukan dataset resmi yang telah diverifikasi. Sebelum dijadikan produk akhir, verifikasi setiap koordinat, alamat, kecamatan, nama resmi, akses kunjungan, dan status destinasi melalui sumber resmi (Dinas Kebudayaan dan Pariwisata Kota Surakarta, pengelola objek, BIG/Ina-Geoportal, atau sumber geospasial yang berizin). Cantumkan tanggal akses dan atribusi sumber pada laporan/README final.

Basemap menggunakan OpenStreetMap. Atribusi ditampilkan pada peta; patuhi ketentuan penggunaan tile OpenStreetMap.

## Catatan GeoServer
Integrasi WMS disediakan sebagai blok konfigurasi opsional. Aplikasi belum mengklaim memiliki layer GeoServer yang telah dipublish. Anda harus menambahkan data spasial, membuat workspace/store/layer di GeoServer, lalu mengisi URL dan nama layer yang sesuai di `assets/js/map.js`.

## Pemecahan masalah
- **Data tidak muncul:** pastikan Apache dan MySQL aktif, database `solo_tourism` sudah diimpor, dan `config.php` sesuai.
- **404 pada API:** pastikan folder berada tepat di `C:\xampp\htdocs\SOLO-TOURISM-MAP`.
- **Peta kosong:** pastikan koneksi internet aktif karena Leaflet dan tile OSM memakai CDN/internet.
- **Koneksi database gagal:** cek ekstensi PDO MySQL pada PHP dan kredensial di `config.php`.
- **WMS tidak muncul:** cek URL GetCapabilities, nama workspace/layer, CRS, dan konsol browser.

## Pengembangan berikutnya
Tambahkan fitur CRUD admin dengan autentikasi, foto objek wisata, tautan navigasi, batas administrasi WMS, dan validasi koordinat.
