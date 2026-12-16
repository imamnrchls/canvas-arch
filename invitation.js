const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const params = new URLSearchParams(location.search);
const guest = params.get("to")?.trim().slice(0, 100) || "";

const cover = document.querySelector("#cover");
const mainEl = document.querySelector("#undangan");
const openBtn = document.querySelector("#open-invitation");
const floatControls = document.querySelector("#float-controls");
const toTop = document.querySelector("#to-top");
const toast = document.querySelector("#toast");

/* 1. Personalisasi Tamu (?to=) & Pasangan (?a=&b=) */
if (guest) document.querySelector("#guest-name").textContent = guest;

window.lkSampleNames = (first, second) => {
  const aFull = String(first || "Klara Nathania").trim().slice(0, 32);
  const bFull = String(second || "Adrian Pratama").trim().slice(0, 32);
  const aShort = aFull.split(/\s+/)[0];
  const bShort = bFull.split(/\s+/)[0];
  const aInit = Array.from(aShort)[0]?.toLocaleUpperCase("id") || "K";
  const bInit = Array.from(bShort)[0]?.toLocaleUpperCase("id") || "A";

  document.querySelectorAll('[data-couple-name="a"]').forEach((el) => { el.textContent = aFull; });
  document.querySelectorAll('[data-couple-name="b"]').forEach((el) => { el.textContent = bFull; });
  document.querySelectorAll('[data-couple-short="a"]').forEach((el) => { el.textContent = aShort; });
  document.querySelectorAll('[data-couple-short="b"]').forEach((el) => { el.textContent = bShort; });
  document.querySelectorAll('[data-couple-initial="a"]').forEach((el) => { el.textContent = aInit; });
  document.querySelectorAll('[data-couple-initial="b"]').forEach((el) => { el.textContent = bInit; });
  document.querySelector("#couple-hashtag").textContent = `#${aShort}${bShort}`.replace(/[^#\p{L}\p{M}\p{N}]/gu, "");
  document.title = `${aShort} & ${bShort} — 19 Juni 2027`;
  document.querySelector(".hero-portrait img")?.setAttribute("alt", `${aShort} dan ${bShort} berpelukan di bawah lengkung batu taman`);
  document.querySelector("#message")?.setAttribute("placeholder", `Tuliskan doa restu untuk ${aShort} & ${bShort}...`);
};
if (params.has("a") || params.has("b")) window.lkSampleNames(params.get("a"), params.get("b"));

/* 2. Toast & Salin */
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.append(field);
    field.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    field.remove();
    return ok;
  }
}

document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
  const idle = btn.textContent;
  let timer;
  btn.addEventListener("click", async () => {
    const ok = await copyText(btn.dataset.copy);
    showToast(ok ? `Tersalin: ${btn.dataset.label || "teks"}` : "Salin secara manual");
    if (!ok) return;
    btn.classList.add("done");
    btn.textContent = "Tersalin";
    const row = btn.closest(".gift-row");
    if (row) { row.classList.remove("flash"); void row.offsetWidth; row.classList.add("flash"); }
    window.clearTimeout(timer);
    timer = window.setTimeout(() => { btn.classList.remove("done"); btn.textContent = idle; }, 2200);
  });
});

/* 3. Musik Latar (Warm Piano & Harp Ambient + MP3 opsional) */
class SoftAmbient {
  constructor() {
    this.ctx = null;
    this.timer = null;
    this.stopTimer = null;
    this.step = 0;
    this.chords = [
      [146.83, 220.00, 293.66, 369.99, 440.00, 587.33],
      [123.47, 185.00, 246.94, 293.66, 369.99, 440.00],
      [98.00,  196.00, 246.94, 293.66, 369.99, 493.88],
      [110.00, 220.00, 277.18, 329.63, 440.00, 554.37],
    ];
    this.beat = 0.7;
  }
  setup() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    const reverb = ctx.createConvolver();
    const len = ctx.sampleRate * 3;
    const imp = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const data = imp.getChannelData(ch);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    }
    reverb.buffer = imp;
    const wet = ctx.createGain();
    wet.gain.value = 0.45;
    reverb.connect(wet).connect(this.master);
    this.bus = ctx.createGain();
    this.bus.connect(this.master);
    this.bus.connect(reverb);
    return true;
  }
  pluck(freq, time, gain, decay, type = "triangle") {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 3.6, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.2), time + decay);
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gain, time + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    osc.connect(filter).connect(env).connect(this.bus);
    osc.start(time);
    osc.stop(time + decay + 0.06);
  }
  scheduleStep(time) {
    const chord = this.chords[Math.floor(this.step / 8) % this.chords.length];
    const pos = this.step % 8;
    const arp = [0, 1, 2, 3, 4, 3, 5, 2];
    if (pos === 0) this.pluck(chord[0], time, 0.13, 4.2, "sine");
    if (chord[arp[pos]]) this.pluck(chord[arp[pos]], time, 0.075, 2.8, "triangle");
    this.step += 1;
  }
  scheduler() {
    while (this.nextTime < this.ctx.currentTime + 0.35) {
      this.scheduleStep(this.nextTime);
      this.nextTime += this.beat;
    }
  }
  async play() {
    if (!this.ctx && !this.setup()) return false;
    window.clearTimeout(this.stopTimer);
    await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.42, now + 1.8);
    if (!this.timer) {
      this.nextTime = now + 0.1;
      this.timer = window.setInterval(() => this.scheduler(), 95);
    }
    return true;
  }
  pause() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.65);
    window.clearTimeout(this.stopTimer);
    this.stopTimer = window.setTimeout(() => {
      window.clearInterval(this.timer);
      this.timer = null;
      this.ctx.suspend();
    }, 700);
  }
}

const audioEl = document.querySelector("#bg-music");
const musicToggle = document.querySelector("#music-toggle");
const synth = new SoftAmbient();
let musicPlaying = false;
let pausedByTab = false;

async function startMusic() {
  if (musicPlaying) return;
  let ok = false;
  if (audioEl?.getAttribute("src")) {
    try { audioEl.volume = 0.55; await audioEl.play(); ok = true; } catch {}
  } else {
    ok = await synth.play();
  }
  if (ok) {
    musicPlaying = true;
    musicToggle.classList.add("is-playing");
    musicToggle.setAttribute("aria-pressed", "true");
  }
}
function stopMusic() {
  if (!musicPlaying) return;
  if (audioEl?.getAttribute("src")) audioEl.pause();
  else synth.pause();
  musicPlaying = false;
  musicToggle.classList.remove("is-playing");
  musicToggle.setAttribute("aria-pressed", "false");
}
musicToggle.addEventListener("click", () => {
  if (musicPlaying) { stopMusic(); showToast("Musik dijeda"); }
  else { startMusic(); showToast("Memutar musik latar"); }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && musicPlaying) { pausedByTab = true; stopMusic(); }
  else if (!document.hidden && pausedByTab) { pausedByTab = false; startMusic(); }
});

/* 4. Pembukaan Sampul Tenang */
const heroSection = document.querySelector("#beranda");
let opened = false;

async function openInvitation() {
  if (opened || cover.classList.contains("is-leaving")) return;
  opened = true;
  startMusic();
  heroSection.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("reveal-in-view"));

  if (reduceMotion.matches) {
    cover.hidden = true;
    floatControls.hidden = false;
    document.body.classList.remove("cover-active");
    mainEl.focus({ preventScroll: true });
    return;
  }

  // "Melangkah menembus lengkung": luruh → menembus → hadir (lihat styles.css)
  window.scrollTo({ top: 0, behavior: "instant" });
  document.body.classList.add("is-entering");
  cover.classList.add("is-leaving");
  document.body.classList.remove("cover-active");

  await new Promise((r) => window.setTimeout(r, 2000));
  cover.hidden = true;
  mainEl.focus({ preventScroll: true });

  await new Promise((r) => window.setTimeout(r, 1400));
  floatControls.hidden = false;
}

openBtn.addEventListener("click", openInvitation);

function revealForHash() {
  if (location.hash && location.hash !== "#undangan" && document.querySelector(location.hash)) {
    cover.hidden = true;
    floatControls.hidden = false;
    document.body.classList.remove("cover-active");
    opened = true;
    document.querySelector(location.hash).scrollIntoView({ behavior: "instant" });
  }
}
revealForHash();
window.addEventListener("hashchange", revealForHash);

/* Scroll reveal & tombol atas */
if (!reduceMotion.matches && "IntersectionObserver" in window) {
  const obs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("reveal-in-view");
      obs.unobserve(e.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll("[data-reveal]").forEach((el) => obs.observe(el));

  const heroObs = new IntersectionObserver((entries) => {
    toTop.hidden = entries[0].isIntersecting;
  }, { threshold: 0.18 });
  heroObs.observe(heroSection);
} else {
  document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("reveal-in-view"));
  toTop.hidden = false;
}

/* 5. Hitung Mundur */
const countdownEl = document.querySelector("#countdown");
const countdownEnded = document.querySelector("#countdown-ended");
const eventTs = Date.parse(countdownEl.dataset.eventAt);
const cdIds = ["cd-days", "cd-hours", "cd-minutes", "cd-seconds"].map((id) => document.getElementById(id));

function updateCountdown() {
  const rem = Math.max(0, Math.ceil((eventTs - Date.now()) / 1000));
  if (!rem) { countdownEl.hidden = true; countdownEnded.hidden = false; return; }
  const vals = [Math.floor(rem / 86400), Math.floor(rem / 3600) % 24, Math.floor(rem / 60) % 60, rem % 60];
  cdIds.forEach((el, i) => {
    const next = String(vals[i]).padStart(2, "0");
    if (el.textContent === next) return;
    el.textContent = next;
    if (reduceMotion.matches) return;
    el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
  });
  window.setTimeout(updateCountdown, Math.max(30, (eventTs - Date.now()) % 1000 + 20));
}
updateCountdown();

/* 6. Tanda Kasih & Lightbox Galeri */
const giftSection = document.querySelector("#hadiah");
if (giftSection?.dataset.showGift === "false") giftSection.hidden = true;

const gItems = [...document.querySelectorAll(".g-item")];
const dialog = document.querySelector("#gallery-dialog");
const gImg = document.querySelector("#gallery-image");
const gCap = document.querySelector("#gallery-caption");
const gCount = document.querySelector("#gallery-counter");
let gIdx = 0;
let gTrigger;

function showGallery(index) {
  gIdx = (index + gItems.length) % gItems.length;
  const item = gItems[gIdx];
  gImg.src = item.getAttribute("href");
  gImg.alt = item.querySelector("img").alt;
  gCap.textContent = item.querySelector(".g-cap").textContent;
  gCount.textContent = `${gIdx + 1} / ${gItems.length}`;
}

gItems.forEach((item, idx) => {
  item.addEventListener("click", (e) => {
    if (typeof dialog.showModal !== "function" || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    gTrigger = item;
    showGallery(idx);
    dialog.showModal();
  });
});
document.querySelector("#gallery-prev").addEventListener("click", () => showGallery(gIdx - 1));
document.querySelector("#gallery-next").addEventListener("click", () => showGallery(gIdx + 1));
dialog.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  showGallery(gIdx + (e.key === "ArrowLeft" ? -1 : 1));
});
dialog.addEventListener("close", () => gTrigger?.focus({ preventScroll: true }));

/* 7. RSVP & Ucapan */
const form = document.querySelector("#rsvp-form");
const nameInput = document.querySelector("#rsvp-name");
const attendanceField = form.elements.namedItem("attendance");
const countGroup = document.querySelector("#guest-count");
const countSelect = document.querySelector("#count");
const messageInput = document.querySelector("#message");
const statusEl = document.querySelector("#rsvp-status");
const wishListEl = document.querySelector("#guest-wishes");
const summaryEl = document.querySelector("#guestbook-summary");

const storagePrefix = "kanvas-klara-adrian:rsvp:";
const storageKey = storagePrefix + (guest ? guest.toLocaleLowerCase("id-ID") : "tamu");

const seedWishes = [
  { name: "Dina & Reza", attendance: "yes", count: "2", message: "Selamat menempuh hidup baru, Klara dan Adrian. Semoga rumah tangga kalian selalu tenang dan penuh kasih.", updatedAt: 1734000000000 },
  { name: "Kevin Saputra", attendance: "yes", count: "1", message: "Turut berbahagia untuk hari istimewa kalian. Sampai jumpa di acara nanti.", updatedAt: 1733900000000 },
  { name: "Ibu Larasati", attendance: "yes", count: "2", message: "Semoga langkah baru Klara dan Adrian senantiasa diberkahi dan menjadi keluarga yang sakinah.", updatedAt: 1733800000000 },
];

function getSaved() {
  let keys = [];
  try { keys = Object.keys(localStorage).filter((k) => k.startsWith(storagePrefix)); } catch { return []; }
  const seen = new Set();
  return keys.flatMap((k) => {
    try {
      const o = JSON.parse(localStorage.getItem(k));
      if (o && typeof o.name === "string" && o.name.trim()) {
        const id = o.name.trim().toLocaleLowerCase("id-ID");
        if (seen.has(id)) return [];
        seen.add(id);
        return [o];
      }
    } catch {}
    return [];
  });
}

function renderWishes() {
  const all = [...getSaved(), ...seedWishes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const msgs = all.filter((w) => w.message && w.message.trim());
  const guests = all.reduce((s, w) => s + (w.attendance === "no" ? 0 : (Number.parseInt(w.count, 10) || 1)), 0);
  summaryEl.textContent = `${guests} hadir · ${msgs.length} ucapan`;

  wishListEl.replaceChildren(...msgs.map((w) => {
    const li = document.createElement("li");
    li.className = "wish-row";
    const top = document.createElement("div");
    top.className = "wish-top";
    const author = document.createElement("strong");
    author.textContent = w.name;
    const tag = document.createElement("span");
    tag.className = w.attendance === "no" ? "wish-tag is-no" : "wish-tag";
    tag.textContent = w.attendance === "no" ? "Berhalangan" : `Hadir · ${w.count || 1} orang`;
    top.append(author, tag);
    const p = document.createElement("p");
    p.textContent = w.message;
    li.append(top, p);
    return li;
  }));
}

function syncCount() {
  const absent = attendanceField.value === "no";
  countGroup.hidden = absent;
  countSelect.disabled = absent;
}

nameInput.value = guest;
try {
  const prev = JSON.parse(localStorage.getItem(storageKey));
  if (prev && ["yes", "no"].includes(prev.attendance)) {
    nameInput.value = prev.name || guest;
    attendanceField.value = prev.attendance;
    if (prev.count) countSelect.value = String(prev.count);
    if (prev.message) messageInput.value = prev.message;
    statusEl.textContent = "Konfirmasi sebelumnya tersimpan di perangkat ini.";
  }
} catch {}

syncCount();
renderWishes();
form.addEventListener("change", (e) => { if (e.target.name === "attendance") syncCount(); });

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) { nameInput.focus(); statusEl.textContent = "Mohon tuliskan nama Anda terlebih dahulu."; return; }
  const entry = {
    name,
    attendance: attendanceField.value || "yes",
    count: countSelect.disabled ? "0" : countSelect.value,
    message: messageInput.value.trim(),
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(storagePrefix + name.toLocaleLowerCase("id-ID"), JSON.stringify(entry));
    localStorage.setItem(storageKey, JSON.stringify(entry));
    statusEl.textContent = "Terima kasih, konfirmasi dan ucapan Anda telah tersimpan.";
    showToast("Konfirmasi tersimpan");
    burstPetals(form.querySelector(".submit-btn"));
  } catch {
    statusEl.textContent = "Konfirmasi tercatat.";
  }
  renderWishes();
});

/* 8. Ornamen hidup & mikro-interaksi */
const motionOk = !reduceMotion.matches && "IntersectionObserver" in window;

// Elemen yang muncul bertahap saat digulir (lihat [data-a] di styles.css)
const animGroups = [
  ["unveil", ".folio .orn-crown, .part-sep, .painting-interlude .orn-crown-light, .closing-canvas .orn-crown-light"],
  ["rise", ".person, .sched, .venue-block, .dress-line, .g-item, .gift-row, .rsvp-form > .field, .field-pair > *"],
  ["pop", ".pair-amp, .dots li, .gift-art, .closing-portrait"],
  ["blur", ".painting-interlude p, .closing-names"],
];
const animEls = [];
for (const [type, sel] of animGroups) {
  document.querySelectorAll(sel).forEach((el) => {
    el.dataset.a = type;
    const sibs = [...el.parentElement.children].filter((c) => c.matches(sel));
    el.style.setProperty("--d", `${Math.max(0, sibs.indexOf(el)) * 0.12}s`);
    animEls.push(el);
  });
}
if (motionOk) {
  const animObs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("is-in");
      animObs.unobserve(e.target);
    }
  }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
  animEls.forEach((el) => animObs.observe(el));
} else {
  animEls.forEach((el) => el.classList.add("is-in"));
}

// Serbuk emas melayang di jeda lukisan & penutup
if (!reduceMotion.matches) {
  document.querySelectorAll(".painting-interlude, .closing-canvas").forEach((host) => {
    const dust = document.createElement("div");
    dust.className = "dust";
    dust.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 9; i++) {
      const p = document.createElement("i");
      p.style.cssText = `--x:${8 + Math.random() * 84}%;--y:${20 + Math.random() * 70}%;--s:${1.5 + Math.random() * 1.8}px;--d:${(Math.random() * 7).toFixed(2)}s`;
      dust.append(p);
    }
    host.prepend(dust);
  });
}

// Benang emas penanda progres gulir
const thread = document.querySelector(".scroll-thread i");
let threadRaf = 0;
function updateThread() {
  threadRaf = 0;
  const max = document.documentElement.scrollHeight - innerHeight;
  thread.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
}
window.addEventListener("scroll", () => { if (!threadRaf) threadRaf = requestAnimationFrame(updateThread); }, { passive: true });
updateThread();

// Kelopak beterbangan dari tombol saat RSVP terkirim
function burstPetals(origin) {
  if (!origin || reduceMotion.matches) return;
  const r = origin.getBoundingClientRect();
  const colors = ["#ebddb8", "#f5f0e5", "#d2c4a8", "#e9cfc4", "#fffaf0"];
  for (let i = 0; i < 22; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
    const dist = 90 + Math.random() * 140;
    p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--pc:${colors[i % colors.length]};--tx:${(Math.cos(angle) * dist).toFixed(0)}px;--ty:${(Math.sin(angle) * dist + 60).toFixed(0)}px;--r:${(Math.random() * 540 - 270).toFixed(0)}deg;animation-delay:${(Math.random() * 0.12).toFixed(2)}s`;
    document.body.append(p);
    p.addEventListener("animationend", () => p.remove(), { once: true });
  }
}

// Kunang-kunang melayang & berkedip di atas lukisan (di belakang semua konten)
if (!reduceMotion.matches) {
  const stage = document.querySelector(".painting-stage");
  const swarm = document.createElement("div");
  swarm.className = "fireflies";
  const count = innerWidth < 640 ? 16 : 26;
  const rnd = (min, max) => min + Math.random() * (max - min);
  const off = () => `${rnd(-90, 90).toFixed(0)}px`;
  for (let i = 0; i < count; i++) {
    const f = document.createElement("i");
    f.className = "firefly";
    // Lebih banyak di bagian bawah (rerumputan & tepi danau), sebagian di atas
    const y = Math.random() < 0.7 ? rnd(48, 96) : rnd(8, 48);
    f.style.cssText = [
      `--x:${rnd(2, 98).toFixed(1)}%`, `--y:${y.toFixed(1)}%`,
      `--s:${rnd(2.2, 4).toFixed(1)}px`,
      `--dx1:${off()}`, `--dy1:${off()}`, `--dx2:${off()}`, `--dy2:${off()}`, `--dx3:${off()}`, `--dy3:${off()}`,
      `--dur:${rnd(14, 26).toFixed(1)}s`, `--delay:${rnd(-20, 0).toFixed(1)}s`,
      `--blink:${rnd(2.6, 5.2).toFixed(1)}s`, `--bdelay:${rnd(-5, 0).toFixed(1)}s`,
    ].join(";");
    swarm.append(f);
  }
  stage.append(swarm);
}
