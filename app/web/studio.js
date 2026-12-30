"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s)),
  id = () => crypto.randomUUID().replaceAll("-", ""),
  esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const paths = {
  studio: "M3 9v6M7 5v14M12 2v20M17 6v12M21 10v4",
  folder: "M3 5h7l2 3h9v12H3z",
  export: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  add: "M5 12h14M12 5v14",
  paste: "M8 4H4v17h16V4h-4M8 2h8v5H8zM8 12h8M8 16h5",
  mic: "M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6",
  book: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  cpu: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8L12 13v1M12 17v.1",
  play: "M6 4l14 8-14 8z",
  pause: "M8 5v14m8-14v14",
  start: "M6 5v14M19 5 9 12l10 7z",
  more: "M4 12h.2M12 12h.2M20 12h.2",
  layers: "M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
  right: "M9 6l6 6-6 6",
  down: "M6 9l6 6 6-6",
  close: "M6 6l12 12M18 6 6 18",
  spark: "M9 4l2.2 6.8L18 13l-6.8 2.2L9 22l-2.2-6.8L.8 13l6-2.2zM19 2v6M16 5h6",
  zoom: "M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5",
  refresh: "M20 10a8 8 0 1 0-1 7M20 4v6h-6",
  exit: "M10 4H4v16h6M10 12h11M16 7l5 5-5 5",
  history: "M3 12a9 9 0 1 1 2 6M3 5v7h7M12 7v5l3 2",
  tag: "M3 3h9l9 9-9 9-9-9zM8 8h.3",
};
function icon(k) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' +
    (k === "play" ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="' +
    (k === "more" ? 3.5 : 1.75) +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[k] +
    '"/></svg>'
  );
}
function btn(a, l, k = "", cls = "", tip = "") {
  return (
    '<button class="' +
    cls +
    '" data-do="' +
    esc(a) +
    '" title="' +
    esc(tip || l) +
    '" aria-label="' +
    esc(tip || l) +
    '">' +
    (k ? icon(k) : "") +
    esc(l) +
    "</button>"
  );
}
const catalog = {"faishol": ["Faishol", "Warm & Soft", "id"], "F2": ["Nara", "Clear & Friendly", "id"], "serena": ["Serena", "Calm & Warm", "id"], "nilasari": ["Nilasari", "Clear & Inviting", "id"], "angkasa": ["Angkasa", "Natural & Expressive", "id"], "alfin1": ["Alfin 1", "Soft & Natural", "id"], "alfin2": ["Alfin 2", "Expressive & Whispered", "id"], "vmuti": ["V-Muti", "Calm & Informative", "id"], "vnopal": ["V-Nopal", "Soft & Sincere", "id"], "vfahri": ["V-Fahri", "Casual & Conversational", "id"], "ms1": ["Hakim", "Deep & Steady", "ms"], "ms2": ["Alya", "Bright & Cheerful", "ms"], "ms3": ["Suri", "Soft & Calm", "ms"], "en1": ["Ethan", "Rich & Confident", "en"], "en2": ["Clara", "Bright & Friendly", "en"], "en3": ["Oliver", "Calm & Gentle", "en"], "F1": ["Laras", "Light & Clear", "id"], "M2": ["Bima", "Warm & Steady", "id"], "M1": ["Raka", "Bold & Clear", "id"], "F3": ["Arum", "Bright & Lively", "id"], "M3": ["Bayu", "Full & Warm", "id"], "F4": ["Sari", "Gentle & Smooth", "id"], "M4": ["Damar", "Calm & Clear", "id"], "F5": ["Ayu", "Soft & Light", "id"], "M5": ["Jati", "Deep & Firm", "id"], "id1": ["Aditya", "Bold & Direct", "id"], "id2": ["Kirana", "Bright & Playful", "id"], "id3": ["Rendra", "Deep & Measured", "id"], "id4": ["Maya", "Soft & Warm", "id"], "id5": ["Galih", "Easy & Casual", "id"], "id6": ["Ratih", "Clear & Focused", "id"], "ms4": ["Irfan", "Upbeat & Casual", "ms"], "ms5": ["Nadia", "Soft & Measured", "ms"], "ms6": ["Azman", "Light & Conversational", "ms"], "ms7": ["Salmah", "Warm & Gentle", "ms"], "ms8": ["Farid", "Calm & Relaxed", "ms"], "ms9": ["Hana", "Light & Playful", "ms"], "en4": ["Miles", "Bold & Lively", "en"], "en5": ["Ivy", "Light & Friendly", "en"], "en6": ["Graham", "Deep & Steady", "en"], "en7": ["Grace", "Warm & Gentle", "en"], "en8": ["Felix", "Smooth & Casual", "en"], "en9": ["Brooke", "Crisp & Direct", "en"]};
const base = Object.keys(catalog), names = base.map(k=>catalog[k][0]);
const languages = {id:"Indonesia",ms:"Melayu (Malaysia)",en:"Inggris"};
const malay = v => /^ms[1-9]$/.test(v);
const legacy = v => /^[FM][1-5]$/.test(v);
const activeLang = v => legacy(v) ? (doc.lang || "id") : catalog[v]?.[2] || doc.lang || "id";
const voiceGroup = v => ["vmuti","vnopal","vfahri"].includes(v) ? "V" : personal(v) ? "EL" : "";
const matchesVoice = (v,k) => k==="all" || activeLang(v)===k || voiceGroup(v)===k;
const subtitle = v => catalog[v][1]+" | "+languages[activeLang(v)]+(voiceGroup(v)?" ("+voiceGroup(v)+")":"");
let languageFilter = "all";
const colors = ["#83e8c2","#9bdbff","#ffc57b","#fa9fad","#a7ebdb","#989cff","#efb7ff","#cce993","#c0a9ff","#ffbd83","#f692a8","#91ecd7","#bedf86","#f8a7e1","#ebda84","#c9cde2","#b1cfff"];
let db,
  doc,
  index = 0,
  timer,
  saving = Promise.resolve(),
  jobId,
  busy = false,
  activeRun = 0,
  voiceTab = 0,
  stream,
  recorder,
  recorded,
  recordTimer,
  zoom = 1,
  ctx,
  source,
  offset = 0,
  started = 0,
  total = 0,
  timeline = [],
  frame,
  toastTimer;
const line = () => doc.lines[index],
  take = (l) => l.takes[l.current],
  preset = (l) => base.includes(l.voice);
const vname = (v) =>
  v === "design"
    ? "Desain suara"
    : names[base.indexOf(v)] ||
      db.profiles.find((a) => a.id === v)?.name ||
      "Profil dihapus";
const color = (v) => colors[base.indexOf(v) % colors.length] || "#b9f790";
const ava = (v) => '<i class="avatar" style="--c:' + color(v) + '"></i>';
const blank = (voice = db?.has_faishol ? "faishol" : "F2", text = "") => ({
  id: id(),
  voice,
  text,
  speed: 1,
  gain: 0,
  pitch: 0,
  tremor: 0,
  temp: personal(voice) ? 0.85 : 1,
  fixedSeed: 0,
  gap: 0.25,
        expressive: false,
  mode: "auto",
  intensity: 60,
  emotion: "netral",
  direction: "",
  design: "",
  takes: [],
  current: 0,
});
function newDoc() {
  return {
    id: id(),
    name: "Proyek baru",
    lines: [blank()],
    count: 1,
    dictionary: {},
    lang: "id",
    quality: true,
    llm: false,
  };
}
async function api(path, payload = {}, headers = {}) {
  let r = await fetch(path, {
    method: "POST",
    headers: { "X-SAM": "local", ...headers },
    body: payload instanceof ArrayBuffer ? payload : JSON.stringify(payload),
  });
  if (!r.ok) throw Error("Studio terputus. Buka kembali dari MULAI.bat.");
  let data = await r.json();
  if (data.error) throw Error(data.error);
  return data.value;
}
function note(msg) {
  if ($("#modal").open) {
    $("#msg").textContent = msg;
    return;
  }
  clearTimeout(toastTimer);
  $("#toast").hidden = false;
  $("#toast").textContent = msg;
  toastTimer = setTimeout(() => ($("#toast").hidden = true), 4200);
}
function error(e) {
  console.error(e);
  note(e.message || String(e));
}
function save(later = false) {
  clearTimeout(timer);
  $("#save").textContent = "Menyimpan…";
  if (later) {
    timer = setTimeout(() => save(), 380);
    return;
  }
  const snapshot = structuredClone(doc);
  saving = saving
    .catch(() => {})
    .then(() => api("save", snapshot))
    .then(() => {
      $("#save").textContent = "Tersimpan";
    })
    .catch((e) => {
      $("#save").textContent = "Gagal menyimpan";
      error(e);
      throw e;
    });
  return saving;
}
function cleanModal() {
  noPreview();
  if (stream) {
    stream.getTracks().forEach((t) => t.stop());
    stream = null;
  }
  clearInterval(recordTimer);
  recorded = null;
  $$("dialog audio").forEach((a) => a.pause());
}
function close() {
  cleanModal();
  $("#modal").close();
}
function modal(title, html) {
  cleanModal();
  let m = $("#modal");
  m.innerHTML =
    '<div class="row"><h2>' +
    esc(title) +
    '</h2><span class="spacer"></span>' +
    btn("close", "", "close", "slim", "Tutup") +
    '</div><div id="msg" class="err"></div>' +
    html;
  if (!m.open) m.showModal();
  m.scrollTop = 0;
}
function select(i, redraw = false) {
  index = Math.max(0, Math.min(doc.lines.length - 1, i));
  if (redraw) drawLines();
  $$(".block").forEach((el, i) => el.classList.toggle("selected", i === index));
  side();
  drawTime();
}
function updateDirty(l) {
  l.dirty = true;
  let i = doc.lines.indexOf(l);
  let el = $("#st" + i);
  if (el) el.innerHTML = badge(l);
  save(true);
}
function badge(l) {
  return l.dirty && take(l)
    ? '<span class="warn">Diubah</span>'
    : take(l)
      ? take(l).seconds.toFixed(1) + " dtk"
      : "Draf";
}
function fit(el) {
  el.style.height = "auto";
  el.style.height = el.scrollHeight + 1 + "px";
}
function drawLines() {
  $("#name").value = doc.name;
  $("#lines").innerHTML = doc.lines
    .map(
      (l, i) =>
        '<article class="block ' +
        (i === index ? "selected" : "") +
        '" data-index="' +
        i +
        '"><div class="row"><span class="number">' +
        String(i + 1).padStart(2, "0") +
        '</span><button class="voice" style="--c:' +
        color(l.voice) +
        '" data-do="voices">' +
        ava(l.voice) +
        esc(vname(l.voice)) +
        icon("down") +
        '</button><small id="st' +
        i +
        '">' +
        badge(l) +
        '</small><span class="spacer"></span>' +
        btn("listen", "", "play", "slim", "Putar blok") +
        btn("more", "", "more", "slim", "Opsi blok") +
        '</div><textarea aria-label="Teks blok ' +
        (i + 1) +
        '" rows="1" maxlength="2800" placeholder="Ketik naskah atau tambahkan [berbisik]…">' +
        esc(l.text) +
        '</textarea><div class="row">' +
        btn("tag", "Tag", "tag", "mini") +
        btn("versions", l.takes.length + " versi", "history", "mini") +
        '<span class="spacer"></span>' +
        btn("render", take(l) ? "Buat ulang" : "Buat suara", "spark", "slim") +
        "</div></article>",
    )
    .join("");
  $$(".block textarea").forEach((el, i) => {
    fit(el);
    el.onfocus = () => {
      if (index !== i) select(i);
    };
    el.oninput = () => {
      fit(el);
      const wasVox = usesVox(doc.lines[i]);
      doc.lines[i].text = el.value;
      if (index === i) {
        if (wasVox !== usesVox(doc.lines[i])) side();
        else guides();
      }
      updateDirty(doc.lines[i]);
      summary();
    };
  });
  summary();
}
function summary() {
  $("#summary").textContent =
    doc.lines.length +
    " blok · " +
    doc.lines.reduce((n, l) => n + l.text.length, 0) +
    " karakter";
}
function opt(list, v) {
  return list
    .map(
      (p) =>
        '<option value="' +
        esc(p[0]) +
        '" ' +
        (String(v) === String(p[0]) ? "selected" : "") +
        ">" +
        esc(p[1]) +
        "</option>",
    )
    .join("");
}
const display = (key, v) =>
  key === "speed"
    ? (+v).toFixed(2) + "×"
    : key === "pitch"
      ? v + " st"
      : key === "gain"
        ? v + " dB"
        : key === "gap"
          ? v + " dtk"
          : key === "temp"
            ? (+v).toFixed(2)
            : v + "%";
function slider(key, label, a, b, step, v) {
  return (
    '<div class="slider"><span>' +
    label +
    "</span><output>" +
    display(key, v) +
    '</output></div><input aria-label="' +
    label +
    '" data-key="' +
    key +
    '" type="range" min="' +
    a +
    '" max="' +
    b +
    '" step="' +
    step +
    '" value="' +
    v +
    '">'
  );
}
function side() {
  let l = line(),
    builtIn = preset(l) && !personal(l.voice) && !malay(l.voice), p = !usesVox(l);
  $("#side").innerHTML =
    '<div id="settings"><div class="row"><h2>Pengaturan</h2><span class="spacer"></span>' +
    btn("reset", "", "refresh", "slim", "Atur ulang blok") +
    '</div><label>Pengisi suara</label><button class="choose" data-do="voices">' +
    ava(l.voice) +
    "<span>" +
    esc(vname(l.voice)) +
    "<small>" +
    (preset(l) ? esc(subtitle(l.voice)) : "VoxCPM2 · " + (l.voice === "design" ? "Desain" : "Referensi")) +
    '</small></span><span class="spacer"></span>' +
    icon("right") +
    "</button>" +
    (l.voice === "design"
      ? '<label>Karakter suara</label><textarea data-key="design" placeholder="A warm, deep male narrator" rows="2">' +
        esc(l.design) +
        "</textarea>"
      : "") +
    (l.voice === "vnopal" ? '<p class="note">Sumber · V-Nauval.wav</p>' : l.voice === "vfahri" ? '<p class="note">Sumber · speaker_15s.wav</p>' : "") +
    (l.voice === "vmuti" ? '<p class="note">V-Muti · Hanya 00:30–00:45 dari rekaman asli.</p>' : "") +
    (personal(l.voice) ? '<p class="note">Referensi pribadi · VoxCPM2. Gunakan sesuai izin.</p>' : "") +
    (malay(l.voice) ? '<p class="note">VoxCPM2 · Tulis naskah dalam bahasa Melayu Malaysia. Semak sebutan sebelum eksport.</p>' : "") +
    (builtIn ? '<label>Mesin blok</label><div class="tabs">' +
      btn("engine:fast", "Cepat", "", p ? "chosen" : "") +
      btn("engine:vox", "Ekspresif", "", p ? "" : "chosen") +
      "</div>" + (p ? "" : '<p class="note">VoxCPM2 memakai sampel bawaan sebagai referensi. Warna suara bisa berubah. Proses CPU lebih lama.</p>') : "") +
    (!p && !db.models.vox.ready
      ? btn("models", "Unduh VoxCPM2", "export", "warn")
      : "") +
    "<label>Gaya bicara</label>" +
    (p
      ? '<div class="note">Supertonic memakai jeda dan kontrol audio. Tag emosi otomatis mengaktifkan mode Ekspresif yang memerlukan VoxCPM2.</div>' +
        btn("clone", "Kloning suara", "mic", "soft") +
        " " +
        btn("design", "Desain", "spark", "soft")
      : '<div class="tabs">' +
        [
          ["auto", "Otomatis"],
          ["manual", "Manual"],
          ["director", "Sutradara"],
        ]
          .map(([a, b]) =>
            btn("mode:" + a, b, "", l.mode === a ? "chosen" : ""),
          )
          .join("") +
        "</div>" +
        (l.mode === "manual"
          ? '<label>Emosi</label><select data-key="emotion">' +
            opt(
              Object.keys(emotions).map((k) => [
                k,
                k[0].toUpperCase() + k.slice(1),
              ]),
              l.emotion,
            ) +
            "</select>"
          : l.mode === "director"
            ? '<label>Arahan akting</label><textarea rows="3" data-key="direction" placeholder="Start softly, then raise your voice in anger">' +
              esc(l.direction) +
              "</textarea><small>Gunakan bahasa Inggris untuk arahan bebas. Teks yang diucapkan tetap sesuai naskah.</small>"
            : malay(l.voice) ? '<p class="note">Tanpa tag, suara mengikuti contoh Melayu. Tag memberi arahan gaya.</p>' : personal(l.voice) ? '<p class="note">Tanpa tag, suara mengikuti referensi asli. Pakai [heran] atau [tegas] untuk mengubah gaya.</p>'
            : '<p class="note">Tanda baca dan kata kunci menentukan gaya. Tag dalam naskah selalu diprioritaskan.</p>') +
        (l.mode !== "director"
          ? slider("intensity", "Intensitas gaya", 0, 100, 5, l.intensity)
          : "") +
        (db.models.director.ready && l.mode === "auto" && !personal(l.voice) && !malay(l.voice)
          ? '<label><input type="checkbox" data-doc="llm" ' +
            (doc.llm ? "checked" : "") +
            ">Interpretasi Qwen · eksperimental</label>"
          : "") +
        '<details><summary>Arahan per bagian</summary><div id="directions"></div></details>') +
    "<hr>" +
    slider("speed", "Tempo", 0.65, 1.5, 0.05, l.speed) +
    slider("pitch", "Tinggi nada", -5, 5, 0.5, l.pitch) +
    slider("gain", "Volume", -12, 8, 1, l.gain) +
    slider("gap", "Jeda setelah blok", 0, 5, 0.05, l.gap) +
    "<details><summary>Kontrol lanjutan</summary>" +
    slider("tremor", "Getaran sintetis", 0, 100, 5, l.tremor || 0) +
    (p
      ? ""
      : slider("temp", "Variasi model", 0.65, 1.25, 0.05, l.temp || 1) +
        "<small>Nilai 1 menggunakan setelan standar model. Variasi tinggi bisa mengurangi kejelasan.</small>") +
    '<label><input id="lockseed" type="checkbox" ' +
    (l.fixedSeed ? "checked" : "") +
    ">Kunci seed versi aktif</label></details>" +
    ((legacy(l.voice) || !preset(l)) ? '<label>Bahasa 10 suara klasik & transkripsi profil</label><select data-doc="lang">' +
    opt([["id","Indonesia"],["en","Inggris"]],doc.lang) +
    "</select><small>Berlaku di seluruh proyek untuk suara klasik. Tulis naskah sesuai bahasanya.</small>" :
    '<small>Bahasa blok · '+languages[activeLang(l.voice)]+' · tanpa terjemahan otomatis</small>') +
    (db.models.qa.ready || db.models.mood.ready
      ? '<label><input type="checkbox" data-doc="quality" ' +
        (doc.quality ? "checked" : "") +
        ">Analisis audio setelah proses</label>"
      : "") +
    '<div class="actions">' +
    btn("apply", "Terapkan suara ke semua blok", "", "soft") +
    '</div></div><div id="make"><div class="row" style="margin-bottom:10px"><small>Variasi per blok</small><span class="spacer"></span><select data-doc="count">' +
    opt(
      [
        [1, "Draf · 1"],
        [3, "Quality · 3"],
        [5, "Studio · 5"],
      ],
      doc.count,
    ) +
    "</select></div>" +
    btn("render", "Buat suara", "spark", "primary") +
    "</div>";
  $("#lockseed").onchange = (e) => {
    l.fixedSeed = e.target.checked
      ? take(l)?.seed || Math.ceil(Math.random() * 1e8)
      : 0;
    save();
  };
  $$("#side [data-key]").forEach(
    (el) =>
      (el.oninput = () => {
        let k = el.dataset.key;
        l[k] = el.type === "range" ? +el.value : el.value;
        if (el.type === "range")
          el.previousSibling.querySelector("output").textContent = display(
            k,
            l[k],
          );
        if (k === "gap") {
          drawTime();
          save(true);
        } else updateDirty(l);
        guides();
      }),
  );
  $$("#side [data-doc]").forEach(
    (el) =>
      (el.onchange = () => {
        let k = el.dataset.doc;
        doc[k] =
          el.type === "checkbox"
            ? el.checked
            : k === "count"
              ? +el.value
              : el.value;
        if (k === "lang") {doc.lines.filter(a=>legacy(a.voice)||!preset(a)).forEach(updateDirty); side();}
        save();
      }),
  );
  guides();
}
function guides() {
  if ($("#directions"))
    $("#directions").innerHTML = parts(line(), doc)
      .map(
        (o) =>
          '<p class="note">' +
          esc(o.style || (o.text ? (malay(line().voice) ? "Ikuti referensi Melayu" : personal(line().voice) ? "Ikuti referensi "+vname(line().voice) : "Efek vokal") : "Jeda " + o.pause + " dtk")) +
          "</p>",
      )
      .join("");
}
function draw() {
  drawLines();
  side();
  drawTime();
}
function voices(tab = voiceTab) {
  voiceTab = tab;
  let tabs =
    '<div class="tabs">' +
    ["Bawaan", "Profil saya", "Kloning", "Desain AI"]
      .map((a, i) => btn("tab:" + i, a, "", tab === i ? "chosen" : ""))
      .join("") +
    "</div>";
  let body = "";
  if (tab <= 1)
    body =
      (tab ? db.profiles.map((x) => x.id) : base.filter(v=>matchesVoice(v,languageFilter)))
        .map(
          (v) =>
            '<div class="row item">' +
            ava(v) +
            "<div><strong>" +
            esc(vname(v)) +
            "</strong><small>" +
            (tab
              ? "VoxCPM2 · " +
                db.profiles.find((a) => a.id === v).seconds +
                " dtk"
              : esc(subtitle(v))) +
            "</small></div>" +
            btn("sample:" + v, "", "play", "slim", "Dengar contoh") +
            btn(
              "voice:" + v,
              line().voice === v ? "Terpilih" : "Pilih",
              "",
              line().voice === v ? "ok" : "soft",
            ) +
            (tab
              ? btn(
                  "deleteVoice:" + v,
                  "",
                  "close",
                  "slim danger",
                  "Hapus profil",
                )
              : "") +
            "</div>",
        )
        .join("") ||
      "<p>Belum ada profil. Coba rekam suara atau buat karakter baru.</p>";
  if (tab === 2)
    body =
      '<p>Satu rekaman bersih, satu pembicara. Pilih bagian 5–30 detik. Cukup bicara seperti biasa.</p><label>Nama profil</label><input id="alias" maxlength="48" placeholder="Suara saya"><div class="actions">' +
      btn("mic", "Mulai rekam", "mic", "soft") +
      btn("upload", "Pilih berkas", "folder", "soft") +
      '</div><input type="file" id="source" accept="audio/*" hidden><div id="sample"></div><label><input type="checkbox" id="consent">Suara milik saya atau saya memiliki izin untuk mengkloningnya.</label><small>Hanya bagian terpilih yang disimpan di komputer. Profil ini menggunakan VoxCPM2.</small><div class="actions">' +
      btn("store", "Simpan profil", "", "primary") +
      "</div>";
  if (tab === 3)
    body =
      '<p>Buat suara dari deskripsi tanpa rekaman. Untuk hasil lebih konsisten, simpan versi yang lo suka sebagai profil.</p><label>Deskripsi karakter dalam bahasa Inggris</label><textarea id="design" rows="4">' +
      esc(
        line().design ||
          "A young adult male narrator, warm, clear, rich low voice, conversational delivery",
      ) +
      '</textarea><div class="actions">' +
      btn("audition", "Buat sampel profil", "mic", "soft") +
      btn("assign", "Gunakan desain", "spark", "primary") +
      "</div>";
  modal(
    "Pustaka suara",
    tabs +
      (tab===0 ? '<div class="pillset" style="margin:14px 0">'+Object.entries({all:"Semua",id:"Indonesia",ms:"Melayu",en:"Inggris",EL:"EL",V:"V"}).map(([k,name])=>btn("language:"+k,name+" ("+base.filter(v=>matchesVoice(v,k)).length+")","",languageFilter===k?"ok":"soft")).join("")+'</div><small>EL = ElevenLabs · V = Rekaman pribadi. Keduanya dan suara Melayu memakai VoxCPM2. Suara baru Indonesia dan Inggris tersedia dalam mode Cepat.</small>' : "") +
      body +
      (tab > 0 && !db.models.vox.ready
        ? "<hr><small>VoxCPM2 diperlukan untuk membuat audio dari profil atau desain.</small> " +
          btn("models", "Mesin", "cpu", "soft")
        : ""),
  );
  if (tab === 2)
    $("#source").onchange = (e) => {
      if (e.target.files[0]) readSample(e.target.files[0]).catch(error);
    };
}
function openModels() {
  const texts = {
    mood: [
      "Wav2Vec2 · eksperimental",
      "Perkiraan 6 ekspresi dari 8 detik pertama. Akurasi Indonesia belum diketahui. Lisensi komersial belum terkonfirmasi.",
    ],
    vox: ["VoxCPM2 · Q8", "Kloning, desain karakter dan arahan emosi."],
    qa: [
      "Whisper Tiny + 3D-Speaker",
      "Bandingkan teks dengan transkripsi serta karakter vokal dengan referensi.",
    ],
    director: [
      "Qwen 2.5 · 0,5B",
      "Eksperimen interpretasi emosi lokal. Bisa salah memahami konteks.",
    ],
  };
  modal(
    "Mesin lokal",
    '<p>QA dan analisis emosi nonaktif selama peninjauan lisensi. Model tambahan diunduh sekali dari Hugging Face atau GitHub. Naskah dan sampel suara tetap di komputer.</p><div class="row item"><div><strong>Supertonic 3</strong><small>10 suara klasik + 6 profil Indonesia + 9 profil Inggris · CPU</small></div><span class="ok">Terpasang</span></div>' +
      Object.entries(db.models).filter(([key])=>["vox","director"].includes(key))
        .map(
          ([k, v]) =>
            '<div class="row item"><div><strong>' +
            texts[k][0] +
            "</strong><small>" +
            texts[k][1] +
            "<br>" +
            Math.round(v.total / 1e6) +
            " MB" +
            (v.done && !v.ready
              ? " · " + Math.round(v.done / 1e6) + " MB tersimpan"
              : "") +
            "</small></div>" +
            btn(
              "install:" + k,
              v.ready ? "Verifikasi" : v.done ? "Lanjutkan" : "Unduh",
              "",
              v.ready ? "soft" : "primary",
            ) +
            "</div>",
        )
        .join("") +
      (["vox", "director"].some((k) => !db.models[k].ready)
        ? '<div class="actions">' +
          btn("bundle", "Lengkapi mesin utama", "export", "soft") +
          "</div>"
        : "") +
      '<h3 style="margin-top:18px">Contoh VoxCPM2</h3><p class="note">Hasil uji CPU dengan referensi sintetis F1 yang sama untuk bisik dan marah. Kalimat uji “Jangan buka pintu itu.”</p><div class="pillset">' +
      [
        ["ref", "Referensi F1"],
        ["whisper", "Bisik"],
        ["angry", "Marah"],
        ["design", "Desain baru"],
      ]
        .map(([k, t]) => btn("demo:" + k, t, "play"))
        .join("") +
      '</div><div id="player"></div>',
  );
}
function versionPanel() {
  let l = line();
  modal(
    "Versi blok " + (index + 1),
    "<p>Pilih versi untuk timeline. Transkrip dan kosinus suara (−1 sampai 1) hanya perkiraan. Nilai lebih tinggi berarti lebih mirip menurut model.</p>" +
      l.takes
        .map(
          (a, i) =>
            '<div class="item"><div class="row"><strong>Versi ' +
            (i + 1) +
            "</strong><small>" +
            a.seconds.toFixed(2) +
            " dtk · " +
            a.peak +
            ' dBFS</small><span class="spacer"></span>' +
            btn(
              "use:" + i,
              i === l.current ? "Aktif" : "Gunakan",
              "",
              i === l.current ? "ok" : "soft",
            ) +
            btn("drop:" + i, "", "close", "slim", "Hapus versi") +
            '</div><audio controls preload="none" src="clips/' +
            a.id +
            '.wav"></audio><small>' +
            esc(a.style || a.text) +
            "</small>" +
            (a.pace
              ? '<div class="note">' +
                a.pace +
                " kata/menit · rentang level " +
                (a.dynamics ?? "–") +
                " dB · seed " +
                a.seed +
                "</div>"
              : "") +
            (a.mood
              ? '<p class="note">Perkiraan ekspresi · ' +
                esc(a.mood) +
                " (eksperimental)</p>"
              : "") +
            (a.transcript != null
              ? '<p class="note">Teks ' +
                Math.round(100 * a.match) +
                "%" +
                (a.cosine == null ? "" : " · Kosinus " + a.cosine) +
                " · " +
                esc(a.transcript) +
                "</p>"
              : "") +
            '<div class="warn">' +
            esc(a.flags.join(" · ")) +
            "</div>" +
            (a.voice === "design"
              ? btn("freeze:" + i, "Simpan sebagai profil", "mic", "soft")
              : "") +
            "</div>",
        )
        .join("") +
      (l.takes.length ? "" : "Belum ada versi. Buat suara terlebih dahulu."),
  );
}
function fmt(n) {
  return (
    String(Math.floor(n / 60)).padStart(2, "0") +
    ":" +
    String(Math.floor(n) % 60).padStart(2, "0") +
    "." +
    (Math.floor(n * 10) % 10)
  );
}
function spans() {
  let pos = 0;
  let items = [];
  doc.lines.forEach((l, i) => {
    const t = take(l);
    if (!t) return;
    const dur = (t.end ?? t.seconds) - (t.start || 0);
    items.push({ i, l, t, pos, dur });
    pos += dur + l.gap;
  });
  timeline = items;
  total = items.length ? pos - items.at(-1).l.gap : 0;
  offset = Math.min(total, offset);
}
function waveform(canvas, values, c) {
  const d = window.devicePixelRatio || 1;
  canvas.width = Math.min(12000, Math.ceil(canvas.clientWidth * d));
  canvas.height = canvas.clientHeight * d;
  let w = canvas.width,
    h = canvas.height,
    g = canvas.getContext("2d");
  g.fillStyle = c;
  let max = Math.max(0.005, ...values);
  for (let i = 0; i < w; i += 3 * d) {
    let v = values[Math.floor((i * values.length) / w)] || 0;
    let height = Math.max(2 * d, Math.sqrt(v / max) * h * 0.84);
    g.fillRect(i, (h - height) / 2, 1.7 * d, height);
  }
}
function drawTime() {
  spans();
  let vs = [...new Set(timeline.map((q) => q.l.voice))];
  $("#time").innerHTML =
    '<div class="row">' +
    btn("rewind", "", "start", "slim", "Kembali ke awal") +
    btn("play", "", source ? "pause" : "play", "play", "Putar atau jeda") +
    '<span class="clock"><span id="cursor">' +
    fmt(offset) +
    "</span> / " +
    fmt(total) +
    '</span><span class="spacer"></span>' +
    btn("trim", "Pangkas", "", "mini") +
    btn("zoom", "×" + zoom, "zoom", "slim", "Zoom timeline") +
    '</div><div id="timeline"><div id="strip" style="width:' +
    zoom * 100 +
    '%"></div></div>';
  if (!total) {
    $("#strip").innerHTML =
      "<small>Gelombang suara akan tampil setelah audio dibuat.</small>";
    return;
  }
  const section = $("#strip");
  const tickEvery = Math.max(
    0.5,
    Math.ceil((total / (section.clientWidth / 70)) * 2) / 2,
  );
  for (let k = 0; k < total * 0.96; k += tickEvery)
    section.insertAdjacentHTML(
      "beforeend",
      '<span class="tick" style="left:' +
        (100 * k) / total +
        '%">' +
        Number(k.toFixed(1)) +
        "s</span>",
    );
  for (let v of vs) {
    let lane = document.createElement("div");
    lane.className = "lane";
    section.append(lane);
    for (let { i, l, t, pos, dur } of timeline.filter((q) => q.l.voice === v)) {
      let el = document.createElement("div");
      el.className = "wave" + (i === index ? " active" : "");
      el.title = vname(v) + " · " + l.text;
      el.style.cssText =
        "--c:" +
        color(v) +
        ";left:" +
        (pos / total) * 100 +
        "%;width:" +
        (dur / total) * 100 +
        "%";
      el.dataset.clip = i;
      let a = document.createElement("canvas");
      el.append(a);
      lane.append(el);
      waveform(
        a,
        t.peaks.slice(
          Math.floor(((t.start || 0) / t.seconds) * 200),
          Math.ceil(((t.end || t.seconds) / t.seconds) * 200),
        ),
        color(v),
      );
    }
  }
  section.insertAdjacentHTML("beforeend", '<div id="needle"></div>');
  position(offset);
  section.onclick = (e) => {
    let rect = section.getBoundingClientRect();
    stop();
    offset = Math.min(
      total,
      Math.max(0, ((e.clientX - rect.left) / rect.width) * total),
    );
    let hit = e.target.closest(".wave");
    if (hit) {
      select(+hit.dataset.clip);
      $$(".block")[index].scrollIntoView({ block: "nearest" });
    }
    position(offset);
  };
}
function position(n) {
  if ($("#needle")) $("#needle").style.left = (n / total) * 100 + "%";
  if ($("#cursor")) $("#cursor").textContent = fmt(n);
}
function audioContext() {
  ctx = ctx || new AudioContext({ sampleRate: 48000 });
  return ctx;
}
function stop(reset = false) {
  activeRun++;
  if (source) {
    offset = Math.min(total, Math.max(0, ctx.currentTime - started));
    source.forEach((a) => {
      try {
        a.stop();
      } catch {}
    });
    source = null;
  }
  cancelAnimationFrame(frame);
  if (reset) offset = 0;
  position(offset);
  if ($(".play")) $(".play").innerHTML = icon("play");
  $$("audio").forEach((a) => a.pause());
}
async function play(single = -1) {
  if (source && single === -1) {
    stop();
    return;
  }
  stop();
  const seq = ++activeRun;
  let items = timeline.filter((q) => single < 0 || q.i === single);
  if (!items.length) return note("Buat suara untuk blok ini dulu.");
  let c = audioContext();
  await c.resume();
  if (single >= 0) offset = items[0].pos;
  else if (offset >= total - 0.005) offset = 0;
  const end = items.at(-1).pos + items.at(-1).dur;
  const data = await Promise.all(
    items
      .filter((q) => q.pos + q.dur > offset)
      .map(async (q) => {
        let r = await fetch("clips/" + q.t.id + ".wav");
        if (!r.ok) throw Error("Audio hilang. Buat ulang blok.");
        return [q, await c.decodeAudioData(await r.arrayBuffer())];
      }),
  );
  if (seq !== activeRun) return;
  source = [];
  started = c.currentTime + 0.045 - offset;
  for (let [q, b] of data) {
    let a = c.createBufferSource();
    a.buffer = b;
    a.connect(c.destination);
    let skip = Math.max(0, offset - q.pos);
    a.start(started + q.pos + skip, (q.t.start || 0) + skip, q.dur - skip);
    source.push(a);
  }
  $(".play").innerHTML = icon("pause");
  const tick = () => {
    let t = c.currentTime - started;
    if (t >= end) {
      stop(single === -1);
      return;
    }
    position(Math.max(t, 0));
    frame = requestAnimationFrame(tick);
  };
  tick();
}
async function readSample(file) {
  if (file.size > 60000000) throw Error("Ukuran maksimal 60 MB");
  let b = await audioContext().decodeAudioData(await file.arrayBuffer());
  if (b.duration < 5) throw Error("Minimal 5 detik");
  recorded = new Float32Array(b.length);
  for (let ch = 0; ch < b.numberOfChannels; ch++) {
    let a = b.getChannelData(ch);
    for (let i = 0; i < a.length; i++) recorded[i] += a[i] / b.numberOfChannels;
  }
  let dur = Math.floor(b.duration * 100) / 100;
  $("#sample").innerHTML =
    "<p>Rekaman " +
    dur +
    ' detik · pilih satu pembicara.</p><canvas id="recwave"></canvas><div class="grid"><div><label>Mulai (detik)</label><input id="a" type="number" value="0" min="0" step=".1"></div><div><label>Selesai (detik)</label><input id="b" type="number" value="' +
    Math.min(15, dur) +
    '" step=".1"></div></div>' +
    btn("preview", "Dengar potongan", "play", "soft");
  let peaks = [];
  for (let i = 0; i < 320; i++) {
    let m = 0;
    for (
      let k = Math.floor((i * recorded.length) / 320);
      k < ((i + 1) * recorded.length) / 320;
      k += 8
    )
      m = Math.max(m, Math.abs(recorded[k]));
    peaks.push(m);
  }
  waveform($("#recwave"), peaks, "#bcff99");
}
function cut() {
  if (!recorded) throw Error("Pilih audio atau rekam dulu.");
  let a = +$("#a").value,
    b = +$("#b").value;
  if (
    !(
      a >= 0 &&
      b - a >= 5 &&
      b - a <= 30 &&
      b <= recorded.length / 48000 + 0.001
    )
  )
    throw Error("Pilih bagian antara 5 dan 30 detik.");
  return recorded.slice(Math.round(a * 48000), Math.round(b * 48000));
}
async function mic() {
  if (stream) {
    recorder.stop();
    return;
  }
  stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  });
  let chunks = [];
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  let current = recorder;
  recorder.onstop = () => {
    if (!stream || current !== recorder) return;
    stream.getTracks().forEach((t) => t.stop());
    stream = null;
    clearInterval(recordTimer);
    $('[data-do="mic"]').textContent = "Rekam lagi";
    readSample(new Blob(chunks, { type: current.mimeType })).catch(error);
  };
  recorder.start();
  let t = 0;
  $('[data-do="mic"]').textContent = "Stop · 0 dtk";
  recordTimer = setInterval(() => {
    $('[data-do="mic"]').textContent = "Stop · " + ++t + " dtk";
    if (t >= 30) current.stop();
  }, 1000);
}
async function task(kind, payload, extra = "") {
  if (busy) throw Error("Proses lain belum selesai.");
  busy = true;
  stop();
  document.querySelectorAll("main,header").forEach((el) => (el.inert = true));
  let box = $("#progress");
  box.hidden = false;
  box.innerHTML =
    '<div class="row"><div class="spacer" id="label">Menyiapkan…</div>' +
    btn("cancel", "Batal", "", "soft") +
    '</div><progress max="100"></progress>';
  let start = Date.now();
  try {
    jobId = (await api(kind, payload)).id;
    while (true) {
      let s = await api("job");
      if (s.id !== jobId) throw Error("Proses diganti di tab lain.");
      $("#label").textContent =
        extra +
        s.label +
        " · " +
        Math.floor((Date.now() - start) / 1000) +
        " dtk";
      $("progress").value = s.percent;
      if (s.done) {
        if (s.error) throw Error(s.error);
        return s.result;
      }
      await new Promise((r) => setTimeout(r, 390));
    }
  } finally {
    box.hidden = true;
    jobId = null;
    busy = false;
    document
      .querySelectorAll("main,header")
      .forEach((el) => (el.inert = false));
  }
}
async function render(lines) {
  if (!lines.length) return note("Semua blok sudah dibuat.");
  if (lines.some(usesVox) && !db.models.vox.ready) {
    openModels();
    return note("Pasang VoxCPM2 untuk ekspresi, desain dan kloning.");
  }
  await save();
  for (let l of lines) {
    if (!l.text.trim())
      throw Error("Blok kosong. Masukkan kalimat atau hapus bloknya.");
    if (l.voice === "design" && !l.design.trim())
      throw Error("Masukkan deskripsi suara.");
    let { takes, ...settings } = l;
    let payload = {
      ...settings,
      expressive: usesVox(l),
      parts: parts(l, doc),
      count: doc.count,
      lang: activeLang(l.voice),
      llm: doc.llm && l.mode === "auto" && !personal(l.voice) && !malay(l.voice),
      quality: doc.quality,
    };
    const a = await task(
      "render",
      payload,
      lines.length > 1 ? "Blok " + (doc.lines.indexOf(l) + 1) + " · " : "",
    );
    l.current = l.takes.length;
    l.takes.push(...a);
    l.dirty = false;
    for (let t of a) t.settings = settings;
    await save();
    draw();
  }
  if (doc.count > 1) versionPanel();
  else note("Audio sintetis tersimpan. Ungkapkan penggunaan AI saat dibagikan.");
}
function setVoice(v) {
  if (line().voice !== v && personal(v)) {
    line().temp = 0.85;
    line().mode = "auto";
  }
  line().voice = v;
  close();
  updateDirty(line());
  draw();
}
function exportPanel() {
  if (!doc.lines.every(take))
    return note("Buat semua blok dulu sebelum ekspor.");
  modal(
    "Ekspor audio",
    "<p>" +
      esc(doc.name) +
      " · " +
      fmt(total) +
      " · 48 kHz mono</p>" +
      (doc.lines.some((l) => l.dirty)
        ? '<p class="warn">Ada blok yang berubah. Ekspor akan memakai versi audio aktif, termasuk versi lama.</p>'
        : "") +
      '<label>Format</label><select id="format">' +
      opt(
        [
          ["wav", "WAV · PCM 16-bit"],
          ["mp3", "MP3"],
          ["flac", "FLAC · lossless"],
        ],
        "wav",
      ) +
      '</select><p class="note">Beri tahu pendengar bahwa audio dibuat dengan AI. Gunakan suara milik sendiri atau yang diizinkan.</p><div class="actions">' +
      btn("download", "Simpan audio", "export", "primary") +
      "</div>",
  );
}
function showTags() {
  modal(
    "Sisipkan tag",
    '<p>Tag berlaku sampai arahan berikutnya. Jeda berlaku di semua mesin. Ekspresi dan efek vokal membutuhkan VoxCPM2.</p><div class="pillset">' +
      [
        ...Object.keys(emotions),
        "tertawa",
        "hela napas",
        "jeda 0.5s",
        "jeda 1s",
        "marah:85%",
      ]
        .map((k) => btn("insert:" + k, k))
        .join("") +
      "</div><p>Contoh bebas · [speaking quietly, almost crying] Tolong dengarkan aku.</p>",
  );
}
function projectList() {
  modal(
    "Proyek di komputer",
    '<div class="actions">' +
      btn("new", "Proyek baru", "add", "primary") +
      "</div>" +
      db.projects
        .map(
          (p) =>
            '<div class="row item"><div><strong>' +
            esc(p.name) +
            "</strong><small>" +
            p.lines.length +
            " blok</small></div>" +
            btn("open:" + p.id, doc === p ? "Aktif" : "Buka", "", "soft") +
            btn("del:" + p.id, "", "close", "slim danger", "Hapus proyek") +
            "</div>",
        )
        .join("") +
      '<div class="actions">' +
      btn("clean", "Bersihkan audio tak terpakai", "", "soft") +
      "</div>",
  );
}
function showHelp() {
  modal(
    "Panduan singkat",
    '<h3>Mulai dari naskah</h3><p>Klik blok, ketik naskah, pilih pengisi suara lalu klik Buat suara. Ctrl+Enter membuat ulang satu blok. Spasi memutar timeline di luar kolom teks. Buat semua hanya memproses draf atau blok yang berubah.</p><h3>Kloning dan desain</h3><p>Pasang VoxCPM2 melalui Mesin. Di Suara, rekam satu sampel atau unggah suara berizin. Untuk suara baru pilih Desain AI. Simpan hasil lewat Versi agar suara yang sama bisa dipakai di blok lain.</p><h3>Arahkan ekspresi</h3><p>Untuk suara bawaan pilih Ekspresif. Tag juga mengaktifkannya otomatis. Gunakan [berbisik] atau [marah:80%] sebelum kalimat. Gaya adalah permintaan ke model. Dengarkan hasilnya dan bandingkan variasi. Intensitas tidak dikalibrasi secara numerik. Tinggi nada, tempo dan volume diterapkan sesudah suara dibuat.</p><h3>Penyimpanan</h3><p>Proyek tersimpan dalam folder data di sebelah MULAI.bat. Salin seluruh folder itu untuk mencadangkan profil dan audio. Hindari dua tab editor sekaligus.</p><a href="license" target="_blank" rel="noreferrer">Lisensi penggunaan Supertonic 3</a>',
  );
}
function downloadFile(file) {
  let a = document.createElement("a");
  a.href = "exports/" + file;
  a.download =
    (doc.name.replace(/[^a-z0-9 _.-]/gi, "_") || "Narasi") +
    "." +
    file.split(".").pop();
  a.click();
}
let previewSource, exampleAudio;
function noPreview() {
  if (previewSource) {
    try {
      previewSource.stop();
    } catch {}
    previewSource = null;
  }
  if (exampleAudio) exampleAudio.pause();
}
async function act(command) {
  let [a, ...rest] = command.split(":"),
    v = rest.join(":"),
    l = line();
  if (a === "cancel") {
    if (jobId) await api("cancel", { id: jobId });
    return;
  }
  if (busy) return note("Tunggu proses selesai atau batalkan.");
  if (a !== "play" && a !== "listen") stop();
  noPreview();
  switch (a) {
    case "studio":
      $("#sheet").scrollTop = 0;
      break;
    case "add":
      doc.lines.splice(++index, 0, { ...blank(l.voice), expressive: !!l.expressive, design: l.design });
      draw();
      $$(".block textarea")[index].focus();
      save();
      break;
    case "more":
      modal(
        "Blok " + (index + 1),
        '<div class="pillset">' +
          btn("up", "Pindah ke atas") +
          btn("down", "Pindah ke bawah") +
          btn("copy", "Duplikat") +
          btn("trim", "Pangkas audio") +
          btn("remove", "Hapus blok", "", "danger") +
          "</div>",
      );
      break;
    case "remove":
      if (!confirm("Hapus blok dan riwayat versinya?")) return;
      doc.lines.splice(index, 1);
      if (!doc.lines.length) doc.lines.push(blank());
      index = Math.min(index, doc.lines.length - 1);
      close();
      draw();
      save();
      break;
    case "copy":
      doc.lines.splice(++index, 0, { ...structuredClone(l), id: id() });
      close();
      draw();
      save();
      break;
    case "up":
    case "down": {
      let next = index + (a === "up" ? -1 : 1);
      if (!doc.lines[next]) return note("Batas urutan blok.");
      doc.lines.splice(index, 1);
      doc.lines.splice(next, 0, l);
      index = next;
      close();
      draw();
      save();
      break;
    }
    case "engine":
      if (v === "fast" && hasActing(l)) return note("Hapus tag ekspresi dan efek dulu. Tag jeda tetap bisa dipakai.");
      l.expressive = v === "vox";
      updateDirty(l);
      side();
      break;
    case "mode":
      l.mode = v;
      updateDirty(l);
      side();
      break;
    case "voices":
      languageFilter = "all"; voices(0);
      break;
    case "clone":
      voices(2);
      break;
    case "design":
      voices(3);
      break;
    case "language":
      languageFilter = v;
      voices(0);
      break;
    case "tab":
      voices(+v);
      break;
    case "voice":
      setVoice(v);
      break;
    case "sample": {
      let path = base.includes(v)
        ? "sample-" + v + ".wav"
        : "voices/" + v + ".wav";
      exampleAudio = new Audio(path);
      await exampleAudio.play();
      break;
    }
    case "audition": {
      let desc = $("#design").value.trim();
      if (!desc) throw Error("Isi deskripsi dahulu.");
      if (!db.models.vox.ready) {
        openModels();
        return note("Unduh VoxCPM2 untuk menciptakan suara.");
      }
      close();
      let results = await task("render", {
        voice: "design",
        design: desc,
        count: 1,
        quality: false,
        parts: [
          {
            text: "Selamat datang di studio suara. Hari ini kita akan menjelajahi sebuah kota kecil di tepi pantai, saat matahari perlahan muncul di balik bukit.",
          },
        ],
      });
      let t = results[0];
      modal(
        "Sampel karakter",
        "<p>" +
          esc(desc) +
          '</p><audio src="clips/' +
          t.id +
          '.wav" controls autoplay></audio><p class="note">Dengarkan dulu. Jika cocok, simpan sebagai referensi untuk naskah berikutnya.</p><input id="profilename" maxlength="48" placeholder="Nama karakter"><div class="actions">' +
          btn("auditionBack", "Kembali", "", "soft") +
          btn("profile:" + t.id, "Simpan profil", "", "primary") +
          '</div><input id="desc" type="hidden" value="' +
          esc(desc) +
          '">',
      );
      break;
    }
    case "auditionBack": {
      let desc = $("#desc").value;
      voices(3);
      $("#design").value = desc;
      break;
    }
    case "profile": {
      let p = await api("freeze", {
        id: v,
        name: $("#profilename").value || "Suara desain",
        consent: true,
      });
      db.profiles.push(p);
      setVoice(p.id);
      break;
    }
    case "assign":
      l.design = $("#design").value.trim();
      if (!l.design) throw Error("Isi deskripsi suara.");
      setVoice("design");
      break;
    case "deleteVoice":
      if (
        confirm(
          "Hapus sampel dan profil ini? Klip yang telah dibuat tetap ada.",
        )
      ) {
        await api("removeVoice", { id: v });
        db.profiles = db.profiles.filter((x) => x.id !== v);
        voices(1);
        draw();
      }
      break;
    case "upload":
      $("#source").click();
      break;
    case "mic":
      await mic();
      break;
    case "preview": {
      let c = audioContext();
      await c.resume();
      let x = cut(),
        b = c.createBuffer(1, x.length, 48000);
      b.copyToChannel(x, 0);
      previewSource = c.createBufferSource();
      previewSource.buffer = b;
      previewSource.connect(c.destination);
      previewSource.start();
      break;
    }
    case "store": {
      let x = cut();
      if (!$("#consent").checked) throw Error("Konfirmasi izin pemilik suara.");
      let name = Array.from(
        new TextEncoder().encode($("#alias").value.trim() || "Suara saya"),
        (n) => n.toString(16).padStart(2, "0"),
      ).join("");
      let p = await api("record", x.buffer, {
        "X-Consent": "yes",
        "X-Name": name,
      });
      db.profiles.push(p);
      setVoice(p.id);
      note("Profil tersimpan lokal.");
      break;
    }
    case "apply":
      if (confirm("Gunakan suara aktif untuk semua blok?")) {
        for (let other of doc.lines) {
          if (personal(l.voice)) other.temp = l.temp;
          other.voice = l.voice;
          other.design = l.design;
          other.expressive = !!l.expressive;
          updateDirty(other);
        }
        draw();
      }
      break;
    case "reset":
      Object.assign(l, {
        speed: 1,
        gain: 0,
        pitch: 0,
        tremor: 0,
        temp: personal(l.voice) ? 0.85 : 1,
        fixedSeed: 0,
        gap: 0.25,
        expressive: false,
        mode: "auto",
        emotion: "netral",
        intensity: 60,
        direction: "",
      });
      updateDirty(l);
      draw();
      break;
    case "tag":
      showTags();
      break;
    case "insert": {
      close();
      let el = $$(".block textarea")[index];
      el.setRangeText(
        "[" + v + "] ",
        el.selectionStart,
        el.selectionEnd,
        "end",
      );
      el.oninput();
      el.focus();
      guides();
      break;
    }
    case "versions":
      versionPanel();
      break;
    case "freeze": {
      let name = prompt("Nama profil suara sintetis");
      if (!name) return;
      let p = await api("freeze", { id: l.takes[+v].id, name, consent: true });
      db.profiles.push(p);
      setVoice(p.id);
      note(
        p.seconds < 5
          ? "Profil tersimpan. Untuk konsistensi, coba Buat sampel profil dari menu Desain AI."
          : "Profil baru dibuat.",
      );
      break;
    }
    case "use": {
      const t = l.takes[+v];
      if (
        t.settings &&
        confirm("Pulihkan naskah dan pengaturan saat versi ini dibuat?")
      ) {
        let oldid = l.id;
        Object.assign(l, t.settings);
        l.id = oldid;
        l.dirty = false;
      } else l.dirty = l.text !== t.text || l.voice !== t.voice;
      l.current = +v;
      close();
      draw();
      save();
      break;
    }
    case "drop":
      if (confirm("Hapus versi ini dari blok?")) {
        l.takes.splice(+v, 1);
        if (+v <= l.current) l.current = Math.max(0, l.current - 1);
        draw();
        versionPanel();
        save();
      }
      break;
    case "trim": {
      let t = take(l);
      if (!t) throw Error("Buat versi lebih dahulu.");
      modal(
        "Pangkas blok",
        '<audio controls src="clips/' +
          t.id +
          '.wav"></audio><p>Durasi asli ' +
          t.seconds.toFixed(3) +
          ' detik. Pemangkasan berlaku untuk timeline dan ekspor.</p><div class="grid"><div><label>Mulai</label><input type="number" id="a" step=".01" value="' +
          (t.start || 0) +
          '"></div><div><label>Selesai</label><input type="number" id="b" step=".01" value="' +
          (t.end || t.seconds) +
          '"></div></div><div class="actions">' +
          btn("crop", "Terapkan", "", "primary") +
          "</div>",
      );
      break;
    }
    case "crop": {
      let t = take(l),
        x = +$("#a").value,
        y = +$("#b").value;
      if (x < 0 || y > t.seconds || y - x < 0.05)
        throw Error("Waktu di luar durasi audio.");
      t.start = x;
      t.end = y;
      close();
      drawTime();
      save();
      break;
    }
    case "render":
      await render([l]);
      break;
    case "all":
      await render(doc.lines.filter((m) => m.dirty || !take(m)));
      break;
    case "play":
      await play();
      break;
    case "listen":
      if (source) stop();
      else await play(index);
      break;
    case "rewind":
      stop(true);
      break;
    case "zoom":
      zoom = zoom === 4 ? 1 : zoom * 2;
      drawTime();
      break;
    case "export":
      exportPanel();
      break;
    case "download": {
      const format = $("#format").value;
      close();
      let r = await task("export", {
        format,
        items: timeline.map((q) => ({
          id: q.t.id,
          start: q.t.start || 0,
          end: q.t.end ?? q.t.seconds,
          gap: q.l.gap,
        })),
      });
      downloadFile(r.file);
      note("Ekspor selesai. Salinan ada di data/exports.");
      break;
    }
    case "models":
      openModels();
      break;
    case "demo":
      $("#player").innerHTML =
        '<audio controls autoplay src="' + v + '.wav"></audio>';
      break;
    case "bundle":
      close();
      try {
        for (let key of ["vox", "director"])
          if (!db.models[key].ready) db.models = await task("install", key);
        side();
        openModels();
      } catch (e) {
        db.models = (await api("state")).models;
        openModels();
        throw e;
      }
      break;
    case "install":
      close();
      try {
        db.models = await task("install", v);
        side();
        openModels();
      } catch (e) {
        db.models = (await api("state")).models;
        openModels();
        throw e;
      }
      break;
    case "projects":
      await save();
      projectList();
      break;
    case "new":
    case "open":
      if (a === "new") {
        doc = newDoc();
        db.projects.unshift(doc);
      } else doc = db.projects.find((p) => p.id === v);
      index = 0;
      offset = 0;
      close();
      draw();
      save();
      break;
    case "del":
      if (confirm("Hapus proyek ini dan riwayatnya?")) {
        await api("removeProject", { id: v });
        db.projects = db.projects.filter((p) => p.id !== v);
        if (doc.id === v) {
          doc = db.projects[0] || newDoc();
          if (!db.projects.length) db.projects.push(doc);
          index = 0;
          offset = 0;
          draw();
          await save();
        }
        projectList();
      }
      break;
    case "clean":
      if (
        confirm(
          "Hapus audio yang sudah tidak dirujuk oleh proyek dan salinan di data/exports? Hasil unduhan browser tidak dihapus.",
        )
      ) {
        let n = await api("clean");
        note(n + " berkas dibersihkan.");
      }
      break;
    case "paste":
      modal(
        "Impor naskah",
        '<p>Satu baris menjadi satu blok. Sisipkan [jeda 1s] untuk hening satu detik.</p><input id="import" type="file" accept=".txt"><textarea id="paste" rows="8" placeholder="Tempel naskah di sini…"></textarea><div class="actions">' +
          btn("import", "Tambahkan blok", "", "primary") +
          "</div>",
      );
      $("#import").onchange = async (e) => {
        $("#paste").value = await e.target.files[0].text();
      };
      break;
    case "import": {
      let ls = $("#paste")
        .value.split(/\r?\n/)
        .map((t) => t.trim())
        .filter(Boolean);
      if (
        !ls.length ||
        ls.some((t) => t.length > 2800) ||
        doc.lines.length + ls.length > 500
      )
        throw Error(
          "Periksa teks. Batas 2.800 karakter per baris dan 500 blok.",
        );
      if (!l.text && !take(l)) doc.lines.splice(index, 1);
      index = doc.lines.length;
      doc.lines.push(
        ...ls.map((s) => ({ ...blank(l.voice, s), expressive: !!l.expressive, design: l.design })),
      );
      close();
      draw();
      save();
      $$(".block")[index].scrollIntoView();
      break;
    }
    case "dict":
      modal(
        "Kamus pelafalan",
        '<p>Tulis nama dan cara bacanya dipisahkan tanda sama dengan. Satu aturan per baris, peka huruf besar dan kecil.</p><textarea rows="7" id="rules" placeholder="Boovuu = Bu vu">' +
          esc(
            Object.entries(doc.dictionary)
              .map(([a, b]) => a + " = " + b)
              .join("\n"),
          ) +
          '</textarea><div class="actions">' +
          btn("rules", "Simpan kamus", "", "primary") +
          "</div>",
      );
      break;
    case "rules": {
      let rules = $("#rules")
        .value.split("\n")
        .filter((s) => s.trim())
        .map((s) => s.split("=").map((w) => w.trim()));
      if (
        rules.some((r) => r.length !== 2 || !r[0] || !r[1] || r[1].length > 100)
      )
        throw Error("Gunakan bentuk nama = cara baca.");
      doc.dictionary = Object.fromEntries(rules);
      doc.lines.forEach(updateDirty);
      close();
      draw();
      save();
      break;
    }
    case "help":
      showHelp();
      break;
    case "close":
      close();
      break;
    case "exit":
      if (confirm("Simpan proyek dan matikan server lokal?")) {
        await save();
        await api("exit");
        document.body.innerHTML =
          '<div style="padding:40px"><h1>Studio ditutup</h1><p>Jalankan MULAI.bat untuk membuka kembali.</p></div>';
      }
      break;
  }
}
async function boot() {
  db = await api("state");
  doc = db.projects[0] || newDoc();
  if (!db.projects.length) db.projects.push(doc);
  $("#nav").innerHTML =
    [
      ["studio", "Studio", "studio"],
      ["voices", "Suara", "mic"],
      ["projects", "Proyek", "folder"],
      ["dict", "Kamus", "book"],
      ["models", "Mesin", "cpu"],
    ]
      .map(([a, b, c]) => btn(a, b, c, a === "studio" ? "on" : ""))
      .join("") +
    '<span class="spacer"></span>' +
    btn("help", "Panduan", "help") +
    btn("exit", "Keluar", "exit");
  $$("[data-ico]").forEach((b) =>
    b.insertAdjacentHTML("afterbegin", icon(b.dataset.ico)),
  );
  $("#modal").onclose = () => {
    cleanModal();
    noPreview();
  };
  $("#name").oninput = (e) => {
    doc.name = e.target.value;
    save(true);
  };
  draw();
  $("#save").textContent = "Tersimpan";
  document.addEventListener("click", (e) => {
    let b = e.target.closest("[data-do]"),
      block = e.target.closest(".block");
    if (busy && b?.dataset.do !== "cancel") return;
    if (block && index !== +block.dataset.index) select(+block.dataset.index);
    if (b) act(b.dataset.do).catch(error);
  });
  $("#lines").addEventListener("input", guides);
  document.addEventListener("keydown", (e) => {
    if ($("#modal").open || busy) return;
    if (e.ctrlKey && e.key === "Enter") {
      e.preventDefault();
      act("render").catch(error);
    } else if (
      e.code === "Space" &&
      !e.target.closest("input,textarea,select,button")
    ) {
      e.preventDefault();
      play().catch(error);
    }
  });
  window.addEventListener("resize", () => {
    $$(".block textarea").forEach(fit);
    drawTime();
  });
  window.addEventListener("pagehide", () => {
    if (doc)
      fetch("save", {
        method: "POST",
        headers: { "X-SAM": "local" },
        body: JSON.stringify(doc),
        keepalive: true,
      }).catch(() => {});
  });
  document.fonts.ready.then(() => {
    $$(".block textarea").forEach(fit);
    drawTime();
  });
}
boot().catch(error);
