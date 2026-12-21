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
Data nama destinasi dan koordinat di SQL merupakan data awal/indikatif untuk demonstrasi pengembangan aplikasi, bukan dataset resmi yang telah diverifikasi. Sebelum dijadikan produk akhir, verifikasi setiap koordinat, alamat, kecamatan, nama resmi, akses kunjungan, dan status destinasi melalui sumber resmi (Dinas Kebudayaan dan Pariwisata Kota Surakarta, pengelola objek, BIG/Ina-Geoportal, atau sumber geospasial yang berizin).

Basemap menggunakan OpenStreetMap. Atribusi ditampilkan pada peta; patuhi ketentuan penggunaan tile OpenStreetMap.

## Pengolahan Data
Pengolahan data pada proyek Solo Tourism Map dilakukan melalui beberapa tahapan untuk menghasilkan informasi persebaran objek wisata di Kota Surakarta. Data yang digunakan terdiri atas data spasial berupa titik lokasi objek wisata dan layer batas administrasi wilayah.
Pengumpulan Data, Pengolahan Data Atribut,Pengolahan Data Spasial, Penyimpanan Data pada MySQL,Publikasi Data Menggunakan GeoServer dan Visualisasi dan Integrasi WebGIS

## Tampilan Website 
Loading Page
<img width="1347" height="856" alt="image" src="https://github.com/user-attachments/assets/ce6456c7-21a4-4094-8047-4670fad2c85d" />

Peta 
<img width="1882" height="887" alt="image" src="https://github.com/user-attachments/assets/170153da-443f-40a6-999b-bb3ece0bee27" />

Table
<img width="1251" height="862" alt="image" src="https://github.com/user-attachments/assets/caa3ffff-91cf-4607-b324-e12b0ed68ef3" />


## Pengembangan 
Rizky Pratama Riyanto 25/568899/SV/27557

Program Studi Sistem Informasi Geografis Departemen Teknologi Kebumian Sekolah Vokasi Universitas Gadjah Mada 2026
