# Z-ara Voice Studio

Studio suara lokal untuk Windows x64, basis kode SAM Voice Studio **1.5**. Editor naskah multi-blok dengan arahan akting per blok, perbandingan versi render, dan ekspor WAV, MP3, atau FLAC. Bahasa yang didukung: Indonesia, Melayu Malaysia, dan Inggris. Semua sintesis berjalan di komputer sendiri; tidak ada kunci API dan suara tidak dikirim ke layanan luar.

Repositori ini privat untuk penggunaan internal. Kode asli belum mendapat lisensi publik; baca [LICENSE](LICENSE) untuk batas penggunaannya.

## Isi repositori

- `app/` — server lokal, mesin sintesis, dan antarmuka web studio.
- `app/web/*.wav` — 41 berkas referensi suara non-EL: Indonesia klasik dan campuran, Indonesia (V), Melayu Malaysia, Inggris, serta referensi gaya vokal. Berkas ini memang disimpan di repositori dan dipakai studio untuk pratinjau dan sintesis ekspresif.
- `MULAI.bat` — peluncur studio di Windows.
- `setup_super.py` dan `super.json` — pemasang model mode Cepat (Supertonic 3) dengan pemeriksaan SHA-256.
- `app/models.json` — manifest unduhan model opsional (VoxCPM2, Qwen, QA, analisis emosi) beserta ukuran dan SHA-256.
- `licenses/` — teks lisensi komponen pihak ketiga.
- `tests/` — pemeriksaan statis repositori dan uji audio lokal.

Yang tidak disimpan di repositori: proyek dan data pengguna, model, runtime, engine biner, font biner, installer, dan kunci API. Berkas WAV referensi kelompok EL (Faishol, Serena, Nilasari, Angkasa, Alfin 1, Alfin 2) juga tidak disertakan; profil EL hanya berfungsi bila berkas referensinya tersedia dari instalasi lokal pemilik.

## Katalog suara

Katalog memuat **43 profil**:

| Kelompok | Profil | Keterangan |
|---|---:|---|
| Indonesia klasik dan campuran | 16 | 10 gaya dasar dan 6 campuran, mode Cepat Supertonic |
| Indonesia (EL) | 6 | Profil ekspresif VoxCPM2; referensi WAV tidak disertakan di repositori |
| Indonesia (V) | 3 | V-Muti, V-Nopal, V-Fahri; referensi WAV disertakan |
| Melayu Malaysia | 9 | Hakim, Alya, Suri, Irfan, Nadia, Azman, Salmah, Farid, Hana; referensi WAV disertakan |
| Inggris | 9 | Campuran Supertonic dengan referensi WAV disertakan |

Pilih suara lewat **Suara → Bawaan** di studio. Kloning suara baru tersedia lewat **Suara → Kloning** untuk rekaman yang berizin.

## Menjalankan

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

Mode Cepat mencakup 25 profil Supertonic. Sintesis ekspresif, kloning, desain suara, dan tag emosi memakai VoxCPM2: pasang arsip Windows CPU x64 [llama.cpp b13810](https://github.com/ggml-org/llama.cpp/releases/tag/b13810) ke folder `engine` (llama-tts.exe, llama-completion.exe, dan DLL pendamping langsung di folder itu), lalu unduh model VoxCPM2 sekitar 3,57 GB lewat panel **Mesin → VoxCPM2 → Unduh** di studio. Model Qwen untuk arahan otomatis bersifat opsional.

## Pemakaian

Tulis naskah dalam bahasa tujuan, satu blok per bagian. Tag emosi dan jeda dapat disisipkan di dalam teks blok; tag emosi mengaktifkan VoxCPM2, sedangkan jeda juga bekerja di mode Cepat. Periksa pengucapan dan kemiripan hasil sebelum ekspor. Narasi yang dibagikan wajib diberi keterangan jelas bahwa suaranya dibuat dengan AI; berkas ekspor tidak memuat keterangan itu secara otomatis. URL sesi lokal studio bersifat rahasia dan tidak untuk dibagikan.

## Lisensi dan sumber

[LICENSE](LICENSE) mengatur batas hak atas karya asli studio. Komponen pihak ketiga tunduk pada lisensinya masing-masing:

| Komponen | Lisensi |
|---|---|
| Supertone helper, adaptasi di `app/supertonic.py` | [MIT](licenses/Supertone-MIT.txt) |
| Model Supertonic 3 dan gaya suaranya | [BigScience Open RAIL-M](licenses/Supertonic-OpenRAIL-M.txt) |
| llama.cpp, ONNX Runtime | [MIT](licenses/llama.cpp-MIT.txt), [MIT](licenses/ONNXRuntime-MIT.txt) |
| VoxCPM2 dan konversi GGUF-nya, Qwen2.5 0.5B Instruct GGUF, sherpa-onnx | [Apache 2.0](licenses/apache-2.0.txt), [Apache 2.0](licenses/sherpa-onnx.txt) |
| DM Sans, Space Grotesk | SIL OFL 1.1 — [DM Sans](licenses/dm-sans-OFL.txt), [Space Grotesk](licenses/space-grotesk-OFL.txt) |
| SoundFile, libsndfile | [BSD](licenses/SoundFile-BSD.txt), [LGPL 2.1](licenses/libsndfile-LGPL-2.1.txt) |

Label EL dan V pada katalog hanya menyatakan asal profil, bukan dukungan atau afiliasi penyedia mana pun. Hak atas suara dan rekaman tetap pada pemiliknya; gunakan hanya materi yang berizin untuk kloning maupun distribusi.

## Pemeriksaan pengembang

```powershell
python tests/audit.py
node --check app/web/studio.js
node --check app/web/text.js
```

`tests/audit.py` memeriksa cakupan berkas repositori, termasuk memastikan referensi WAV kelompok EL tidak ikut tersimpan. Uji audio `python tests/check.py --vox` membutuhkan engine dan model lokal dan dapat berjalan lama di CPU.
