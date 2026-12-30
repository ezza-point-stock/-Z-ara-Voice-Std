"use strict";
const emotions = {
  penasaran: "genuinely curious, asking a lively question with a rising ending",
  heran: "puzzled, skeptical and surprised, with a questioning lilt",
  prihatin: "concerned and serious, slower and lower",
  meyakinkan: "reassuring and confident, conversational warmth",
  akrab: "speaking casually to a close friend, with a gentle smile",
  netral: "neutral, clear and conversational",
  berbisik: "in a soft breathy whisper, almost inaudible, intimate",
  marah: "angry, harsh and forceful",
  berteriak: "shouting loudly with urgency",
  sedih: "sad, subdued, voice trembling with grief",
  ceria: "cheerful and bright, smiling",
  bahagia: "happy, laughing with joy",
  antusias: "excited and energetic",
  takut: "frightened, hesitant and breathless",
  panik: "panicked and short of breath, rushed",
  kecewa: "disappointed, low and slow",
  gugup: "nervous and faltering",
  sinis: "sarcastic, a dry mocking tone",
  tegas: "firm and authoritative",
  terkejut: "surprised, sudden rising pitch",
  menangis: "tearful and sobbing",
  dingin: "cold and distant, measured",
  lembut: "very gentle and reassuring",
  lega: "relieved with a gentle exhale",
  misterius: "mysterious and suspenseful",
  mengantuk: "sleepy, soft and slow",
  narator: "warm documentary narration, clear articulation",
  dramatis: "dramatic, cinematic trailer delivery",
  ragu: "hesitant, tentative",
  lelah: "exhausted, airy and slow",
  bergetar: "trembling, shaky voice",
  tenang: "calm and relaxed",
};
const effects = {
  tertawa: "[laughing]",
  "hela napas": "[sigh]",
  "menghela napas": "[sigh]",
  "menarik napas": "[sigh]",
  sigh: "[sigh]",
  laughing: "[laughing]",
  shh: "[Shh]",
  uhm: "[Uhm]",
};
const alias = {
  whispers: "berbisik",
  bisik: "berbisik",
  ketakutan: "takut",
  senang: "ceria",
  teriak: "berteriak",
  gemetar: "bergetar",
  angry: "marah",
  sad: "sedih",
};
function infer(text) {
  for (const [pat, style] of [
    [/\b(?:berbisik|rahasia|jangan berisik)\b/i, "berbisik"],
    [/\b(?:tolong!|lari!|cepat!|awas!)/i, "panik"],
    [/benci|marah|kurang ajar|mengkhianati|cukup!/i, "marah"],
    [
      /sedih|hilang|menyesal|kehilangan|merindukan|menangis|selamat tinggal/i,
      "sedih",
    ],
    [/hore|senang|berhasil|selamat!|luar biasa|hebat|terbaik/i, "ceria"],
    [/takut|ngeri/i, "takut"],
    [/!$/, "antusias"],
    [/\?$/, "penasaran"],
  ])
    if (pat.test(text)) return style;
  return "netral";
}
function instruction(value, weight) {
  let k = value.trim().toLowerCase();
  k = alias[k] || k;
  let s = Object.hasOwn(emotions, k)
    ? emotions[k]
    : k === "penasaran"
      ? "curious, questioning, rising intonation"
      : k;
  if (!Object.hasOwn(emotions, k) && k !== "penasaran") {
    let found = Object.keys(emotions).filter((a) =>
      new RegExp("\\b" + a + "\\b", "i").test(k),
    );
    if (found.length)
      s =
        found.map((a) => emotions[a]).join(", ") +
        (k.includes("perlahan") ? ", gradually" : "") +
        (k.includes("menahan") ? ", restrained" : "");
    if (/[a-z]/i.test(k) && !found.length) s = k;
  }
  return (
    (weight <= 15
      ? "very subtle, "
      : weight < 40
        ? "slightly "
        : weight > 85
          ? "extremely intense, "
          : weight > 67
            ? "strongly expressive, "
            : "") + s
  );
}
function hasActing(line) {
  return (line.text.match(/\[[^\]\n]{1,220}\]/g) || []).some(
    tag => !/^\[\s*(?:jeda|pause)\s*:?\s*\d+(?:[.,]\d+)?\s*(ms|s|detik)?\s*\]$/i.test(tag)
  );
}
const personal = v => ["faishol", "serena", "nilasari", "angkasa", "alfin1", "alfin2", "vmuti", "vnopal", "vfahri"].includes(v);
function usesVox(line) {
  return !/^(?:[MF][1-5]|en[1-9]|id[1-6])$/.test(line.voice) || !!line.expressive || hasActing(line);
}
function parts(line, doc) {
  let manual = line.mode === "manual",
    preset = !usesVox(line),
    style = manual
      ? line.emotion
      : line.mode === "director"
        ? line.direction
        : "",
    force = manual,
    w = line.intensity,
    pending = "",
    res = [];
  let addText = (txt) => {
    for (const [from, to] of Object.entries(doc.dictionary || {}))
      if (from) {
        txt = txt.replaceAll(from, () => to);
        if (txt.length > 5000) throw Error("Hasil kamus terlalu panjang.");
      }
    txt = txt.trim();
    if (!txt) return;
    const sentences = txt.split(/(?<=[?!.…])\s+(?=[A-ZÀ-Ö0-9])/u);
    const start = res.length;
    for (let sentence of sentences) {
      while (sentence) {
        let n =
          sentence.length > 240
            ? sentence.lastIndexOf(" ", 240)
            : sentence.length;
        if (n <= 0) n = 240;
        let t = sentence.slice(0, n);
        sentence = sentence.slice(n).trim();
        let st = style || infer(t);
        let guide = (personal(line.voice) || /^ms[1-9]$/.test(line.voice)) && !style ? "" : instruction(st, w);
        if (line.mode === "director" && line.direction && st === line.direction)
          guide = st;
        const prev = res.at(-1);
        // Keep a short thought together. Never join across explicit tags or pauses.
        if (!preset && !pending && res.length > start && prev.style === guide &&
            prev.text.length + t.length < 156 && /[.!?…]$/.test(prev.text)) {
          prev.text += " " + t;
          continue;
        }
        res.push({
          text: (preset ? "" : pending) + t,
          style: preset ? "" : guide,
          manual: force,
        });
        pending = "";
      }
    }
  };
  for (let tok of line.text.split(/(\[[^\]\n]{1,220}\])/g)) {
    if (!tok.startsWith("[") || !tok.endsWith("]")) {
      addText(tok);
      continue;
    }
    let tag = tok.slice(1, -1).trim(),
      low = tag.toLowerCase();
    const pause = low.match(
      /^(?:jeda|pause)\s*:?\s*(\d+(?:[.,]\d+)?)\s*(ms|s|detik)?$/,
    );
    if (pause) {
      res.push({
        pause: Math.min(
          8,
          parseFloat(pause[1].replace(",", ".")) /
            (pause[2] === "ms" ? 1000 : 1),
        ),
      });
      continue;
    }
    if (Object.hasOwn(effects, low)) {
      let fx = effects[low];
      if (!preset && res.length && res.at(-1).text) res.at(-1).text += " " + fx;
      else pending += fx + " ";
      continue;
    }
    let m = tag.match(/^(.+?)(?::\s*(\d{1,3})%?)?$/);
    if (m) {
      style = m[1];
      w = m[2] === undefined ? line.intensity : Math.min(100, +m[2]);
      force = true;
    }
  }
  if (pending.trim() && !preset)
    res.push({ text: pending.trim(), style: "", manual: true });
  return res;
}
