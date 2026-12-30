<p align="center">
  <img src="assets/banner.svg" alt="Z-ara Voice Studio" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/versi-1.5-4f46e5" alt="Versi 1.5">
  <img src="https://img.shields.io/badge/platform-Windows%20x64-0ea5e9" alt="Platform Windows x64">
  <img src="https://img.shields.io/badge/Python-3.12-3776ab" alt="Python 3.12">
  <img src="https://img.shields.io/badge/bahasa-Indonesia%20%C2%B7%20Melayu%20%C2%B7%20Inggris-0f766e" alt="Bahasa Indonesia, Melayu Malaysia, dan Inggris">
  <img src="https://img.shields.io/badge/profil%20suara-43-9333ea" alt="43 profil suara">
  <img src="https://img.shields.io/badge/lisensi-tanpa%20lisensi%20publik-64748b" alt="Tanpa lisensi publik">
</p>

# Z-ara Voice Studio

**Studio suara AI yang berjalan sepenuhnya di komputer sendiri** — editor naskah multi-blok, arahan akting per blok, perbandingan versi render, dan ekspor WAV, MP3, atau FLAC. Basis kode SAM Voice Studio **1.5**, dengan katalog 43 profil suara berbahasa Indonesia, Melayu Malaysia, dan Inggris. Tidak ada kunci API, dan tidak ada suara yang dikirim ke layanan luar.

## Fitur

| Fitur | Keterangan |
|---|---|
| Editor naskah multi-blok | Naskah dipecah per blok dengan arahan emosi dan jeda di dalam teks |
| Mode Cepat | 25 profil Supertonic 3, ringan di CPU, tanpa unduhan model besar |
| Mode ekspresif VoxCPM2 | Kloning suara, desain suara, dan tag emosi lewat engine llama.cpp lokal |
| Katalog 43 profil | Indonesia klasik dan campuran, Indonesia (EL), Indonesia (V), Melayu Malaysia, Inggris |
| Perbandingan versi | Bandingkan hasil render sebelum memilih yang diekspor |
| Ekspor | WAV, MP3, dan FLAC dari studio lokal |
| Pemeriksaan kualitas | Manifest model dengan SHA-256 dan audit repositori bawaan |

## Katalog suara

| Kelompok | Profil | Referensi WAV di repositori |
|---|---:|---|
| Indonesia klasik dan campuran | 16 | Disertakan |
| Indonesia (EL) | 6 | **Tidak disertakan** — Faishol, Serena, Nilasari, Angkasa, Alfin 1, dan Alfin 2 hanya berfungsi bila berkas referensinya tersedia dari instalasi lokal pemilik |
| Indonesia (V) | 3 | Disertakan — V-Muti, V-Nopal, V-Fahri |
| Melayu Malaysia | 9 | Disertakan — Hakim, Alya, Suri, Irfan, Nadia, Azman, Salmah, Farid, Hana |
| Inggris | 9 | Disertakan |

Pilih suara lewat **Suara → Bawaan** di studio. Kloning suara baru tersedia lewat **Suara → Kloning**, khusus untuk rekaman yang berizin.

## Memulai

### Dengan instalasi SAM Voice Studio 1.5 yang sudah ada

Tutup studio yang sedang berjalan, klon repositori ke folder terpisah (jangan di dalam folder instalasi lama), lalu dari folder repositori jalankan peluncur dengan menunjuk folder instalasi:

```powershell
.\MULAI.bat "<folder instalasi 1.5>"
```

Studio menjalankan kode dari repositori dengan Python, model, dan font dari instalasi lokal. Data proyek tersimpan di folder `data` di dalam repositori dan diabaikan Git; data lama tidak berpindah otomatis.

### Dari nol dengan Python 3.12 x64

Baca [lisensi Open RAIL-M](licenses/Supertonic-OpenRAIL-M.txt) untuk model mode Cepat. Bila menyetujui syaratnya:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe setup_super.py --accept-openrail
.\MULAI.bat
```

Pemasang mengunduh 17 berkas model Supertonic 3 dan memeriksa SHA-256-nya terhadap [super.json](super.json); unduhan yang hash-nya tidak cocok ditolak. Untuk memeriksa berkas lokal tanpa mengunduh, gunakan `setup_super.py --verify`.

Mode ekspresif, kloning, desain suara, dan tag emosi memakai VoxCPM2: pasang arsip Windows CPU x64 [llama.cpp b13810](https://github.com/ggml-org/llama.cpp/releases/tag/b13810) ke folder `engine` (`llama-tts.exe`, `llama-completion.exe`, dan DLL pendamping langsung di folder itu), lalu unduh model VoxCPM2 sekitar 3,57 GB lewat panel **Mesin → VoxCPM2 → Unduh** di studio. Model Qwen untuk arahan otomatis bersifat opsional.

## Pemakaian

Tulis naskah dalam bahasa tujuan, satu blok per bagian. Tag emosi dan jeda dapat disisipkan di dalam teks blok; tag emosi mengaktifkan VoxCPM2, sedangkan jeda juga bekerja di mode Cepat. Periksa pengucapan dan kemiripan hasil sebelum ekspor. Narasi yang dibagikan wajib diberi keterangan jelas bahwa suaranya dibuat dengan AI; berkas ekspor tidak memuat keterangan itu secara otomatis. URL sesi lokal studio bersifat rahasia dan tidak untuk dibagikan.

## Struktur repositori

```text
app/            Server lokal, mesin sintesis, dan antarmuka web studio
app/web/*.wav   41 berkas referensi suara non-EL
assets/         Banner dan aset visual repositori
licenses/       Teks lisensi komponen pihak ketiga
tests/          Pemeriksaan statis repositori dan uji audio lokal
MULAI.bat       Peluncur studio di Windows
setup_super.py  Pemasang model mode Cepat dengan pemeriksaan SHA-256
super.json      Manifest berkas model mode Cepat
app/models.json Manifest unduhan model opsional beserta SHA-256
```

Yang tidak disimpan di repositori: proyek dan data pengguna, model, runtime, engine biner, font biner, installer, kunci API, dan berkas WAV referensi kelompok EL.

## Pemeriksaan pengembang

```powershell
python tests/audit.py
node --check app/web/studio.js
node --check app/web/text.js
```

`tests/audit.py` memeriksa cakupan berkas repositori, termasuk memastikan referensi WAV kelompok EL tidak ikut tersimpan. Uji audio `python tests/check.py --vox` membutuhkan engine dan model lokal dan dapat berjalan lama di CPU.

## Lisensi

Kode asli studio **belum mendapat lisensi publik**; baca [LICENSE](LICENSE) untuk batas penggunaannya. Komponen pihak ketiga tunduk pada lisensinya masing-masing:

| Komponen | Lisensi |
|---|---|
| Supertone helper, adaptasi di `app/supertonic.py` | [MIT](licenses/Supertone-MIT.txt) |
| Model Supertonic 3 dan gaya suaranya | [BigScience Open RAIL-M](licenses/Supertonic-OpenRAIL-M.txt) |
| llama.cpp, ONNX Runtime | [MIT](licenses/llama.cpp-MIT.txt), [MIT](licenses/ONNXRuntime-MIT.txt) |
| VoxCPM2 dan konversi GGUF-nya, Qwen2.5 0.5B Instruct GGUF, sherpa-onnx | [Apache 2.0](licenses/apache-2.0.txt), [Apache 2.0](licenses/sherpa-onnx.txt) |
| DM Sans, Space Grotesk | SIL OFL 1.1 — [DM Sans](licenses/dm-sans-OFL.txt), [Space Grotesk](licenses/space-grotesk-OFL.txt) |
| SoundFile, libsndfile | [BSD](licenses/SoundFile-BSD.txt), [LGPL 2.1](licenses/libsndfile-LGPL-2.1.txt) |

Label EL dan V pada katalog hanya menyatakan asal profil, bukan dukungan atau afiliasi penyedia mana pun. Hak atas suara dan rekaman tetap pada pemiliknya; gunakan hanya materi yang berizin untuk kloning maupun distribusi.

## Pembuat

Dibuat oleh **Fahriza** — [github.com/ezza-point-stock](https://github.com/ezza-point-stock)
