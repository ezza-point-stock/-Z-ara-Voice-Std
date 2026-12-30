# Z-ara-Voice_Studio

Studio suara lokal untuk Windows x64. Basis kode SAM Voice Studio **1.5** dengan editor naskah, arahan per blok, perbandingan versi dan ekspor WAV, MP3 atau FLAC. Bahasa Indonesia, Melayu Malaysia, dan Inggris. Tulis naskah dalam bahasa tujuan.

**Privat · penggunaan internal.** Kode asli belum mendapat lisensi publik. Baca [LICENSE](LICENSE) sebelum menggunakan materi pihak ketiga atau membagikan hasil. Repo ini tidak menyimpan suara pribadi, proyek pengguna, font biner, runtime, model, installer atau kunci API.

## Menjalankan versi Git

### Dengan instalasi Windows 1.5

Tutup studio lama. Ekstrak atau klon repo ke direktori terpisah. Di PowerShell, dari direktori repo, jalankan perintah ini dengan jalur folder yang berisi MULAI.bat lama.

```powershell
.\MULAI.bat "D:\SAMVoice"
```

Peluncur menjalankan kode dari repo dengan Python, model, font dan sampel dari instalasi lokal. Folder `data` baru berada di repo dan diabaikan Git. Data lama tidak otomatis dipindahkan. Untuk melanjutkan proyek lama, tutup studio dan salin cadangan folder data lama ke folder data yang kosong. Unduhan opsional akan masuk ke direktori model instalasi itu. Jangan menaruh repo di dalam instalasi lama.

### Dari nol dengan Python 3.12 x64

Baca [Open RAIL-M](licenses/Supertonic-OpenRAIL-M.txt). Jika menyetujui syarat tersebut, jalankan langkah berikut di PowerShell.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe setup_super.py --accept-openrail
.\MULAI.bat
```

Pemasang memeriksa SHA-256 terhadap [super.json](super.json) untuk 17 berkas. Jika hash berbeda, hentikan proses dan periksa sumber. Untuk pemeriksaan tanpa unduhan gunakan `setup_super.py --verify`. Mulai dengan Nara, mode Cepat, dan satu kalimat tanpa tag. Ada 25 profil untuk mode Cepat. Font sistem menjadi cadangan. Tombol pratinjau dan profil yang memerlukan WAV hanya berfungsi saat aset lokal tersedia.

Untuk sintesis ekspresif pasang [llama.cpp b13810](https://github.com/ggml-org/llama.cpp/releases/tag/b13810), arsip Windows CPU x64, ke folder `engine`. Tempatkan llama-tts.exe, llama-completion.exe dan DLL pendamping langsung di folder tersebut. SHA-256 arsip acuan `llama-b13810-bin-win-cpu-x64.zip` adalah `569042e4175c4c478a426aed1d6493c658fe41ae4217b60791125d998faa8e88`. Buka **Mesin → VoxCPM2 → Unduh** untuk sekitar 3,57 GB. Qwen bersifat opsional. Ollama tidak diperlukan.

## Katalog dan penggunaan

| Kelompok | Profil | Cara kerja |
|---|---:|---|
| Indonesia klasik dan campuran | 16 | 10 gaya dasar dan 6 campuran. Bahasa klasik bisa diganti ke Inggris. |
| Indonesia (EL) | 6 | Nama profil dari contoh ElevenLabs. Akses dan izin penggunaan harus diperiksa terpisah. |
| Indonesia (V) | 3 | V-Muti hanya 00:30–00:45, V-Nopal dari V-Nauval, V-Fahri dari speaker_15s. |
| Melayu Malaysia | 9 | Referensi sintetis lokal dan VoxCPM2 |
| Inggris | 9 | Campuran Supertonic, dengan opsi ekspresif bila tersedia referensi |

Katalog lengkap memuat **43 profil**, termasuk dua pembacaan Alfin. Angka tersebut menghitung profil, bukan jumlah pembicara unik. Gunakan **Suara → Bawaan** untuk memfilter bahasa atau asal. Referensi Faishol dibaca dari `app/faishol.wav` milik instalasi, sementara sampel lain berada di `app/web/sample-<id>.wav`. Gunakan **Suara → Kloning** untuk rekaman baru yang berizin. Jaga kerahasiaan URL sesi lokal.

```text
[penasaran] Kok air sumurnya makin dalam?
[jeda 350ms] [tegas] Pakai air secukupnya.
```

Tag emosi mengaktifkan VoxCPM2. Jeda saja bisa dipakai dalam mode Cepat. Periksa pengucapan dan kemiripan sebelum ekspor. Saat membagikan narasi, sertakan keterangan yang terlihat atau terdengar jelas seperti “Narasi ini dibuat menggunakan suara sintetis AI.” Berkas ekspor tidak otomatis memuat keterangan itu.

## Lisensi dan sumber

[LICENSE](LICENSE) menjelaskan batas hak proyek. Direktori [licenses](licenses) menyimpan pemberitahuan dan teks lisensi acuan. Nama lisensi pada mesin tidak menentukan izin atas semua model yang dapat dimuatnya.

| Komponen dan sumber | Hak dan kewajiban utama |
|---|---|
| [Supertone helper](https://github.com/supertone-oss-archive/supertonic) | [MIT](licenses/Supertone-MIT.txt), Supertone Inc. 2025. Adaptasi di [supertonic.py](app/supertonic.py) membatasi thread CPU dan menonaktifkan telemetri ORT. Pertahankan pemberitahuan hak cipta dan izin. |
| [Supertonic 3, revisi 3cadd1e](https://huggingface.co/Supertone/supertonic-3/tree/3cadd1ee6394adea1bd021217a0e650ede09a323) | [BigScience Open RAIL-M](licenses/Supertonic-OpenRAIL-M.txt). Bagian 4–6 dan Attachment A mengatur distribusi, penggunaan serta keluaran. Harus mengungkapkan konten sintetis dan mematuhi pembatasan, termasuk larangan peniruan tanpa izin. |
| [llama.cpp](https://github.com/ggml-org/llama.cpp/tree/b13810) dan [ONNX Runtime 1.22.1](https://github.com/microsoft/onnxruntime/tree/v1.22.1) | [MIT ggml](licenses/llama.cpp-MIT.txt) dan [MIT Microsoft](licenses/ONNXRuntime-MIT.txt). Pertahankan juga pemberitahuan dependensi setiap distribusi biner. |
| [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2), [GGUF dan proyektor](https://huggingface.co/ggml-org/VoxCPM2-GGUF), [Qwen2.5 0.5B Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF) | [Apache 2.0](licenses/apache-2.0.txt). Sintesis, konversi dan analisis naskah. Lihat [manifest URL, ukuran dan SHA-256](app/models.json). |
| [sherpa-onnx 2.0.4](https://github.com/k2-fsa/sherpa-onnx) | [Apache 2.0](licenses/sherpa-onnx.txt) untuk pustaka pemeriksaan suara. Model QA terpisah. |
| [DM Sans](https://github.com/googlefonts/dm-fonts), [Space Grotesk](https://github.com/floriankarsten/space-grotesk) | SIL OFL 1.1, [DM Sans](licenses/dm-sans-OFL.txt) dan [Space Grotesk](licenses/space-grotesk-OFL.txt). Sertakan atribusi dan lisensi saat membundel. Periksa nama yang dicadangkan bila memodifikasi. Jangan menjual font secara terpisah. |
| [SoundFile 0.13.1](https://github.com/bastibe/python-soundfile), [libsndfile](https://github.com/libsndfile/libsndfile) | [BSD](licenses/SoundFile-BSD.txt) untuk pembungkus, [LGPL 2.1](licenses/libsndfile-LGPL-2.1.txt) acuan pustaka native. Sebelum mengemas DLL, periksa versi, sumber terkait, hak penggantian pustaka dan lisensi codec. |
| [CPython 3.12.10](https://docs.python.org/3.12/license.html), [NumPy 2.2.6](https://github.com/numpy/numpy/tree/v2.2.6), [CFFI](https://pypi.org/project/cffi/), [pycparser](https://pypi.org/project/pycparser/), [packaging](https://github.com/pypa/packaging) | PSF dan komponen bawaan, BSD beserta pemberitahuan pustaka numerik, MIT, BSD, serta Apache 2.0 atau BSD sesuai paket. Simpan LICENSE dan pemberitahuan dari setiap wheel yang benar-benar dikirim. |
| [Microsoft Visual C++ Redistributable](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist) | Ketentuan Microsoft berlaku. Installer tidak disertakan. |

**MIT** mengizinkan penggunaan serta modifikasi, termasuk komersial, dengan syarat pemberitahuan hak cipta dan izin dipertahankan pada salinan atau bagian substansial. **Apache 2.0** juga mengatur lisensi paten kontributor, penghentian tertentu saat sengketa paten dan batas merek dagang. Saat distribusi, bawa teks lisensi, tandai berkas yang diubah, jaga atribusi yang relevan dan teruskan NOTICE jika berlaku. Keduanya menyertakan penafian jaminan. Lihat [MIT](https://opensource.org/license/mit) dan [Apache](https://www.apache.org/licenses/LICENSE-2.0).

## Hal yang belum mendapat izin distribusi

- **Audio EL dan V.** Periksa [ketentuan ElevenLabs](https://elevenlabs.io/terms-of-use) yang berlaku saat pembuatan, paket akun, izin pemilik suara dan rekaman, serta izin eksplisit untuk kloning di mesin lain. Hak memakai hasil audio tidak otomatis memberi hak membuat tiruan atau mendistribusikan sampelnya. Hindari penggunaan bila bukti izin tidak tersedia.
- **Pemeriksaan tambahan.** Unduhan dan eksekusi QA serta analisis emosi dinonaktifkan di edisi Git. Periksa konversi [Whisper Tiny](https://huggingface.co/csukuangfj/sherpa-onnx-whisper-tiny), [3D-Speaker CAMPPlus](https://github.com/k2-fsa/sherpa-onnx/releases/tag/speaker-recongition-models) dan [Wav2Vec2 emosi](https://huggingface.co/onnx-community/wav2vec2-base-Speech_Emotion_Recognition-ONNX) satu per satu. Manifest tetap menyimpan sumber untuk audit. Tidak ada persetujuan komersial tersirat.
- **Sebelum rilis publik atau penjualan**, audit ulang arsip akhir, semua DLL dan dependensi transitif, hak keluaran, NOTICE, serta syarat Open RAIL-M untuk layanan maupun pengiriman model. Pisahkan bukti izin dari Git. Status privat sendiri tidak menjamin kepatuhan.

## Pemeriksaan pengembang

Jalankan `python tests/audit.py` dari checkout Git dan `node --check app/web/studio.js` serta `node --check app/web/text.js`. Pemeriksaan ini menilai cakupan berkas dan sintaks. Uji audio terpisah `python tests/check.py --vox` membutuhkan mesin dan model lokal, memakai direktori sementara dan dapat memerlukan waktu lama di CPU. Jangan pakai data pribadi dalam log pengujian.
