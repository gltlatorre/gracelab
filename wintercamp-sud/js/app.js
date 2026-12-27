import { PROGRAMMA_DEFAULT } from "./programma.js";
import { block } from "./blocco.js";

/* =========================================================
   Costanti e utilità
   ========================================================= */
const TZ = "Europe/Rome";
const INSTAGRAM = "https://www.instagram.com/pdg.young/";
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;

// Icone a tema per i momenti del programma (tratto 24×24).
const ICONS = {
  caffe:    { label: "Tazza (colazione)", svg: '<path d="M4 9h12v4.5a5.5 5.5 0 0 1-5.5 5.5h-1A5.5 5.5 0 0 1 4 13.5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c0 1 1 1.4 1 2.5M12 3.5c0 1 1 1.4 1 2.5"/>' },
  posate:   { label: "Posate (pranzo, cena)", svg: '<path d="M7 3v6.5a2 2 0 0 0 2 2V21M11 3v6.5a2 2 0 0 1-2 2M9 3v5"/><path d="M17 21V3c-2 1.4-3 4-3 7.5V13h3"/>' },
  bibbia:   { label: "Bibbia (sessioni)", svg: '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v14H7.5A2.5 2.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-4"/><path d="M12 6.5v7M9.5 9h5"/>' },
  fiamma:   { label: "Fiamma (preghiera)", svg: '<path d="M12 21c3.6 0 6-2.5 6-5.8 0-3.7-2.6-5.6-3.6-8.7-.4 2-1.5 3.2-2.6 3.8.2-2.8-1-5.3-3.3-7.3.3 3.2-3.5 6-3.5 10.5C5 18.7 8.4 21 12 21z"/>' },
  alba:     { label: "Alba (devozionale)", svg: '<path d="M3 19h18M6.5 19a5.5 5.5 0 0 1 11 0M12 5v3.5M5.6 10.6l1.6 1.6M18.4 10.6l-1.6 1.6M2.5 15.5h2M19.5 15.5h2"/>' },
  persone:  { label: "Persone (gruppi)", svg: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 4.9a3.2 3.2 0 0 1 0 6.2M17.5 14.7c2.1.7 3.5 2.6 3.5 5.3"/>' },
  valigia:  { label: "Valigia (check-in/out)", svg: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A2.5 2.5 0 0 1 11.5 3h1A2.5 2.5 0 0 1 15 5.5V7M3 12.5h18"/>' },
  musica:   { label: "Musica (lode)", svg: '<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>' },
  lampadina:{ label: "Lampadina (workshop)", svg: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.1V16h5v-.1c0-.8.4-1.5 1.1-2.1A6 6 0 0 0 12 3z"/>' },
  stelline: { label: "Stelline (festa, serata)", svg: '<path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z"/><path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>' },
  luna:     { label: "Luna (notte, pigiama)", svg: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>' },
  neve:     { label: "Fiocco (tempo libero)", svg: '<path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5"/><path d="M9.6 4.2L12 6.6l2.4-2.4M9.6 19.8l2.4-2.4 2.4 2.4"/>' },
  punto:    { label: "Generica", svg: '<circle cx="12" cy="12" r="4"/>' },
};
const COLORS = {
  blu: "#007aff", indaco: "#5856d6", viola: "#af52de", rosa: "#ff2d55", rosso: "#ff3b30",
  arancio: "#ff9500", giallo: "#e6a700", verde: "#34c759", acqua: "#30b0c7", grigio: "#8e8e93",
};
const ICON_COLOR = {
  caffe: "arancio", posate: "arancio", bibbia: "indaco", fiamma: "rosso", alba: "giallo", persone: "verde",
  valigia: "grigio", musica: "viola", lampadina: "giallo", stelline: "rosa", luna: "viola", neve: "acqua", punto: "grigio",
};
// Icona automatica in base al titolo (l'ordine conta: "Cena di gala" → posate, "Pigiama Party" → luna).
const ICON_RULES = [
  [/colazion|caff|break|pausa/i, "caffe"],
  [/pranzo|cena|merenda|aperitiv|pasto|brunch/i, "posate"],
  [/sessione|predica|messaggio|parola|studio biblico/i, "bibbia"],
  [/intercession|preghiera|prayer|one hour/i, "fiamma"],
  [/workshop|laboratori|seminari/i, "lampadina"],
  [/devozional|quiet time|meditazion/i, "alba"],
  [/grupp|condivision|tavola/i, "persone"],
  [/check|arrivo|partenza|registrazion|accoglienza/i, "valigia"],
  [/lode|adorazione|worship|concerto/i, "musica"],
  [/pigiama|notte|buonanotte/i, "luna"],
  [/party|night|fest|serata|gala|show|talent/i, "stelline"],
  [/pomeriggio|libero|giochi|sport|neve|sci|passeggiata/i, "neve"],
];
const iconOf = (it) => (ICONS[it.icon] ? it.icon : (ICON_RULES.find(([re]) => re.test(it.title || "")) || [, "punto"])[1]);
const colorOf = (it) => COLORS[it.color] || COLORS[ICON_COLOR[iconOf(it)]];
const iconChip = (it, cls = "") =>
  `<span class="ichip ${cls}" style="--c:${colorOf(it)}" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS[iconOf(it)].svg}</svg></span>`;

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const ls = {
  get(k, d = null) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage non disponibile */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* */ } },
};

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));

const state = {
  programma: ls.get("wc.programma") || PROGRAMMA_DEFAULT,
  programmaCustom: false,
  avvisi: ls.get("wc.avvisi") || [],
  token: ls.get("wc.token"),
  admin: ls.get("wc.admin"),
  name: ls.get("wc.name", ""),
  clientId: ls.get("wc.client") || (() => { const id = uid(); ls.set("wc.client", id); return id; })(),
  liked: new Set(ls.get("wc.liked", [])),
  myPosts: ls.get("wc.myposts", {}),
  posts: [], next: null, wallLoaded: false, pending: [],
  openComments: new Set(), comments: {},
  expanded: new Set(), day: null, route: "home",
  draftImage: null,
  deleted: new Set(),
};

/* =========================================================
   Ora di Roma (con simulazione ?ora=2026-12-28T11:30)
   Tutti i tempi sono "ms di orologio a muro" codificati come UTC.
   ========================================================= */
const partsFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});
function romeWall(d = new Date()) {
  const p = Object.fromEntries(partsFmt.formatToParts(d).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
}
const wall = (date, hhmm) => {
  const [y, m, d] = date.split("-").map(Number);
  const [h, mi] = hhmm.split(":").map(Number);
  return Date.UTC(y, m - 1, d, h, mi);
};

let simOffset = 0;
const simParam = new URLSearchParams(location.search).get("ora");
if (simParam && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(simParam)) {
  const [d, t] = simParam.split("T");
  simOffset = wall(d, t) - romeWall();
  const b = $("#sim-banner");
  b.hidden = false;
  b.textContent = `Simulazione: orario impostato a ${d.split("-").reverse().join("/")} ${t}`;
}
const now = () => romeWall() + simOffset;
const dateOf = (ms) => new Date(ms).toISOString().slice(0, 10);
const hhmm = (ms) => new Date(ms).toISOString().slice(11, 16);

const weekday = new Intl.DateTimeFormat("it-IT", { weekday: "long", timeZone: "UTC" });
const dayMonth = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", timeZone: "UTC" });
const dayShort = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", timeZone: "UTC" });
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* =========================================================
   Programma: timeline e stato corrente
   ========================================================= */
function timeline(prog = state.programma) {
  const out = [];
  prog.days.forEach((d, di) => {
    const items = [...d.items].sort((a, b) => a.start.localeCompare(b.start));
    items.forEach((it, i) => {
      const start = wall(d.date, it.start);
      let end, openEnd = false;
      if (it.end) {
        end = wall(d.date, it.end);
        if (end <= start) end += DAY;
      } else if (items[i + 1]) {
        end = wall(d.date, items[i + 1].start);
      } else if (di < prog.days.length - 1) {
        end = wall(d.date, prog.curfew || "00:00");
        if (end <= start) end += DAY;
      } else {
        end = start + 2 * HOUR;
        openEnd = true;
      }
      out.push({ ...it, date: d.date, dayName: d.name, startMs: start, endMs: end, openEnd });
    });
  });
  return out.sort((a, b) => a.startMs - b.startMs);
}

function status(t = now()) {
  const tl = timeline();
  if (!tl.length) return { phase: "empty" };
  const current = [...tl].reverse().find((x) => x.startMs <= t && t < x.endMs);
  const next = tl.find((x) => x.startMs > t);
  if (t < tl[0].startMs) return { phase: "before", next: tl[0], t };
  if (t >= tl.at(-1).endMs) return { phase: "after", t };
  if (current) return { phase: "live", current, next, t };
  const prev = [...tl].reverse().find((x) => x.endMs <= t);
  if (prev && next && prev.date !== next.date) return { phase: "night", next, t };
  return { phase: "pause", next, t };
}

function untilText(ms, t) {
  const m = Math.max(0, Math.round((ms - t) / MIN));
  if (m < 1) return "tra poco";
  if (m < 60) return `tra ${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  if (m < 4 * 60) return `tra ${h} h${r ? ` ${r} min` : ""}`;
  return "";
}

function whenText(item, t) {
  const time = item.timeLabel ? `${item.timeLabel.toLowerCase()} (~${hhmm(item.startMs)})` : `${item.approx ? "verso le" : "alle"} ${hhmm(item.startMs)}`;
  const today = dateOf(t), tomorrow = dateOf(t + DAY);
  const day = item.date === today ? "" : item.date === tomorrow ? "domani " : `${cap(weekday.format(item.startMs))} `;
  const rel = untilText(item.startMs, t);
  return `${cap(day + time)}${rel ? ` · ${rel}` : ""}`;
}

function rangeText(item) {
  if (item.timeLabel) return `${item.timeLabel} · dalle ~${hhmm(item.startMs)}`;
  const a = `${item.approx ? "~" : ""}${hhmm(item.startMs)}`;
  return item.openEnd ? `dalle ${a}` : `${a} – ${hhmm(item.endMs)}`;
}

/* =========================================================
   API
   ========================================================= */
async function api(path, { method = "GET", body, form, headers = {} } = {}) {
  const h = { ...headers };
  if (state.token) h["x-camp-token"] = state.token;
  if (state.admin) h["x-admin-token"] = state.admin;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { h["content-type"] = "application/json"; payload = JSON.stringify(body); }
  const res = await fetch(path, { method, headers: h, body: payload });
  let data = null;
  try { data = await res.json(); } catch { /* risposta vuota */ }
  if (!res.ok) {
    const err = new Error(data?.error || `Errore ${res.status}`);
    err.status = res.status;
    if (res.status === 401 && path !== "/api/accesso") logoutCamp();
    throw err;
  }
  return data;
}
const k = () => `k=${encodeURIComponent(state.token || "")}`;

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 2600);
}

/* =========================================================
   Router
   ========================================================= */
const ROUTES = { "": "home", "#/": "home", "#/programma": "programma", "#/wall": "muro", "#/muro": "muro" };
function route() {
  const r = ROUTES[location.hash] || "home";
  state.route = r;
  document.body.dataset.route = r;
  $$(".view").forEach((v) => (v.hidden = v.dataset.view !== r));
  $$(".tabs a").forEach((a) => (a.dataset.route === r ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  $(".tabs").style.setProperty("--i", ["home", "programma", "muro"].indexOf(r));
  render();
  window.scrollTo(0, 0);
  if (r === "muro" && state.token) loadWall();
  if (r === "home") { loadAvvisi(); if (state.token && !state.wallLoaded) loadWall(); }
}

function render() {
  $("#staff-banner").hidden = !state.admin;
  if (state.route === "home") renderHome();
  if (state.route === "programma") renderProgramma();
  if (state.route === "muro") renderMuro();
}

/* =========================================================
   HOME
   ========================================================= */
function renderHome() {
  const v = $("#view-home");
  if (!v.dataset.built) {
    v.innerHTML = `
      <header class="hero">
        <span class="pdg-logo" role="img" aria-label="PDG Young"></span>
        <h1 class="hero-title" aria-label="Winter Camp 2026"><img src="/icons/winter.svg" alt="">${block("CAMP", "hl")}</h1>
        <p class="hero-date">28–30 dicembre 2026</p>
      </header>
      <div id="live"></div>
      <div class="home-cols">
      <div class="section sec-avvisi">
        <div class="section-head"><h2>Avvisi</h2><span id="avvisi-tools"></span></div>
        <div id="avvisi" class="avvisi"></div>
      </div>
      <div class="section sec-wall">
        <div class="wall-card">
          <h2 aria-label="The Wall">${block(["THE", "WALL"], "two")}${block("THE WALL", "one")}</h2>
          <div id="mini-wall"></div>
        </div>
      </div>
      <div class="section sec-insta">
        <a class="insta" href="${INSTAGRAM}" target="_blank" rel="noopener">
          <span class="insta-icon"><svg viewBox="0 0 24 24"><use href="#i-insta"/></svg></span>
          <span class="insta-text"><b>Seguici su Instagram</b><span>@pdg.young</span></span>
        </a>
      </div>
      </div>`;
    v.dataset.built = "1";
  }
  renderLive();
  renderAvvisi();
  renderMiniWall();
}

function liveCard({ cls = "", item = null, eyebrow, title, when, extra = "" }) {
  return `<div class="card live-card ${cls} ${item ? "has-art" : ""}" ${item ? `style="--c:${colorOf(item)}"` : ""}>
    ${item ? momentArt(item) : ""}
    <div class="eyebrow">${eyebrow}</div>
    <h3>${title}</h3>
    ${when ? `<div class="when">${when}</div>` : ""}
    ${extra}
  </div>`;
}

function renderLive() {
  const el = $("#live");
  if (!el) return;
  const s = status();
  let html = "";

  if (s.phase === "before") {
    const diff = s.next.startMs - s.t;
    const d = Math.floor(diff / DAY), h = Math.floor((diff % DAY) / HOUR), m = Math.floor((diff % HOUR) / MIN);
    html = `<div class="live is-count"><div class="live-count">
      <h2>Il camp inizia tra</h2>
      <div class="countdown">
        ${[[d, "giorni"], [h, "ore"], [m, "minuti"]].map(([n, u]) => `<div>${block(String(n).padStart(2, "0"), "", String(n))}<span>${u}</span></div>`).join("")}
      </div>
      <div class="when">Primo appuntamento: ${esc(s.next.title)},<br>${weekday.format(s.next.startMs)} ${dayMonth.format(s.next.startMs)} alle ${hhmm(s.next.startMs)}</div>
    </div></div>`;
  } else if (s.phase === "after") {
    html = `<div class="live"><div class="card live-card" style="grid-column:1/-1">
      <div class="eyebrow">Winter Camp 2026</div><h3>Il camp è finito. Grazie a tutti! 🙌</h3>
      <div class="when">Rivivi i momenti più belli su The Wall e su Instagram.</div></div></div>`;
  } else {
    let left;
    if (s.phase === "live") {
      const c = s.current;
      const pct = Math.min(100, Math.max(0, ((s.t - c.startMs) / (c.endMs - c.startMs)) * 100));
      const ends = c.openEnd ? "" : ` · finisce ${c.approx || c.timeLabel ? "circa " : ""}${untilText(c.endMs, s.t) || `alle ${hhmm(c.endMs)}`}`;
      left = liveCard({
        cls: "now", item: c, eyebrow: `<span class="dot"></span> Adesso`,
        title: esc(c.title) + (c.tbd ? ` <span class="tag">da definire</span>` : ""),
        when: `${esc(rangeText(c))}${ends}${c.place ? ` · ${esc(c.place)}` : ""}`,
        extra: `<div class="progress"><div style="width:${pct.toFixed(1)}%"></div></div>`,
      });
    } else if (s.phase === "night") {
      left = liveCard({ cls: "now", eyebrow: `<svg viewBox="0 0 24 24"><use href="#i-moon"/></svg> Coprifuoco`, title: "Buonanotte! 🌙", when: "È ora di riposare: domani si riparte." });
    } else {
      left = liveCard({ cls: "now", eyebrow: "Adesso", title: "Pausa", when: "Nessuna attività in programma in questo momento." });
    }
    const right = s.next
      ? liveCard({ cls: "next", item: s.next, eyebrow: "Dopo", title: esc(s.next.title), when: esc(whenText(s.next, s.t)) })
      : liveCard({ cls: "next", eyebrow: "Dopo", title: "Fine del camp", when: "" });
    html = `<div class="live">${left}${right}</div>`;
  }
  el.innerHTML = html + `<div class="live-link"><a class="btn-prog" href="#/programma" aria-label="Programma completo">${block("PROGRAMMA")}<svg class="arrow" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="6" aria-hidden="true"><path d="M3 17h26M18 5l12 12-12 12"/></svg></a></div>`;
}

/* ---------- Avvisi ---------- */
async function loadAvvisi() {
  try {
    const { avvisi } = await api("/api/avvisi");
    state.avvisi = avvisi;
    ls.set("wc.avvisi", avvisi);
    renderAvvisi();
  } catch { /* resta l'ultima copia salvata */ }
}

function renderAvvisi() {
  const el = $("#avvisi");
  if (!el) return;
  $("#avvisi-tools").innerHTML = state.admin ? `<button class="btn small" data-action="new-avviso">+ Nuovo avviso</button>` : "";
  if (!state.avvisi.length) {
    el.innerHTML = `<div class="card empty">Nessun avviso per ora. Torna a controllare durante il camp!</div>`;
    return;
  }
  const sorted = [...state.avvisi].sort((a, b) => (b.important - a.important) || (b.ts - a.ts));
  el.innerHTML = sorted.map((a) => `
    <article class="card avviso ${a.important ? "important" : ""}">
      <div class="avviso-body">
        ${a.title ? `<h3>${a.important ? `<span class="badge">Importante</span>` : ""}${esc(a.title)}</h3>` : a.important ? `<span class="badge">Importante</span>` : ""}
        ${a.text ? `<p>${esc(a.text)}</p>` : ""}
        <time>${esc(ago(a.ts))}</time>
      </div>
      ${state.admin ? `<button class="icon-btn" title="Elimina avviso" data-action="del-avviso" data-id="${esc(a.id)}"><svg viewBox="0 0 24 24"><use href="#i-trash"/></svg></button>` : ""}
    </article>`).join("");
}

/* ---------- Anteprima The Wall ---------- */
function renderMiniWall() {
  const el = $("#mini-wall");
  if (!el) return;
  if (!state.token) {
    el.innerHTML = `<div class="wall-cta">
      <p>Foto e pensieri dei partecipanti. Serve il codice del camp.</p>
      <a class="btn dark" href="#/wall">Condividi il tuo camp</a></div>`;
    return;
  }
  const recent = state.posts.slice(0, 6);
  if (!recent.length) {
    el.innerHTML = `<div class="card empty">${state.wallLoaded ? "Nessun post ancora: sii il primo!" : `<div class="spinner"></div>`}</div>`;
    return;
  }
  // Collage: le foto prendono le tessere più grandi, i testi riempiono gli spazi.
  const tiles = [...recent.filter((p) => p.image), ...recent.filter((p) => !p.image)];
  const LAYOUTS = {
    1: [[4, 2]],
    2: [[2, 2], [2, 2]],
    3: [[2, 2], [2, 1], [2, 1]],
    4: [[2, 2], [2, 1], [1, 1], [1, 1]],
    5: [[2, 2], [1, 1], [1, 1], [2, 1], [4, 1]],
    6: [[2, 2], [2, 1], [1, 1], [1, 1], [2, 1], [2, 1]],
  };
  const layout = LAYOUTS[tiles.length];
  el.innerHTML = `<a class="collage" href="#/wall" aria-label="Apri The Wall">${tiles.map((p, i) => {
    const [c, r] = layout[i];
    const size = c * r >= 4 ? "xl" : c * r === 2 ? "md" : "sm";
    return p.image
      ? `<figure class="tile photo ${size}" style="grid-column:span ${c};grid-row:span ${r}">
          <img src="/api/img/${p.image}?${k()}" alt="Foto di ${esc(p.name)}" loading="lazy">
          <figcaption>${esc(p.name)}</figcaption></figure>`
      : `<figure class="tile note ${size}" style="grid-column:span ${c};grid-row:span ${r};--h:${hue(p.name)}">
          <blockquote>${esc(p.text.slice(0, size === "sm" ? 50 : 140))}</blockquote>
          <figcaption>${esc(p.name)}</figcaption></figure>`;
  }).join("")}</a><a class="btn dark wall-all" href="#/wall">Vedi tutto</a>`;
}

/* =========================================================
   PROGRAMMA
   ========================================================= */
async function loadProgramma() {
  try {
    const { programma, custom } = await api("/api/programma");
    const changed = JSON.stringify(programma) !== JSON.stringify(state.programma) || custom !== state.programmaCustom;
    state.programma = programma;
    state.programmaCustom = custom;
    ls.set("wc.programma", programma);
    if (changed) refreshClock();
  } catch { /* uso la copia locale */ }
}

function renderProgramma() {
  const v = $("#view-programma");
  const prog = state.programma;
  const t = now();
  const today = dateOf(t);
  if (!state.day || !prog.days.some((d) => d.date === state.day)) {
    state.day = prog.days.some((d) => d.date === today) ? today : prog.days[0]?.date;
  }
  const s = status(t);
  const currentId = s.phase === "live" ? s.current.id : null;
  const tl = timeline().filter((x) => x.date === state.day);
  const dayIdx = prog.days.findIndex((d) => d.date === state.day);

  v.innerHTML = `
    <div class="prog-head">
      <h1 aria-label="Programma">${block("PROGRAMMA", "fill")}</h1>
    </div>
    <div class="day-tabs" role="tablist">
      ${prog.days.map((d) => `<button class="day-tab" role="tab" aria-selected="${d.date === state.day}" data-action="day" data-date="${d.date}">
        ${block(String(new Date(wall(d.date, "12:00")).getUTCDate()), "", String(new Date(wall(d.date, "12:00")).getUTCDate()))}
        <b>${esc(d.name || cap(weekday.format(wall(d.date, "12:00"))))}</b>${d.date === today ? `<span class="today" title="Oggi"></span>` : ""}</button>`).join("")}
    </div>
    <ol class="moments">
      ${tl.map((it) => itemHTML(it, t, currentId)).join("") || `<li class="card empty">Nessuna attività in questo giorno.</li>`}
      ${dayIdx > -1 && dayIdx < prog.days.length - 1 ? `<li class="moment curfew-card">
          <h3 aria-label="Coprifuoco">${block("COPRIFUOCO")}</h3>
          <span class="m-time">${esc(prog.curfew || "00:00")}</span>
          <p class="curfew-sub">Tutti in camera, luci spente. Buonanotte!</p>
        </li>` : ""}
    </ol>
    ${state.admin ? `<div class="staff-tools">
      <button class="btn small" data-action="add-item">+ Aggiungi attività</button>
      ${state.programmaCustom ? `<button class="btn small secondary" data-action="reset-prog">Ripristina programma originale</button>` : ""}
    </div>` : ""}`;
}

// Icona grande "in filigrana" dentro la scheda del momento
const momentArt = (it) => `<svg class="m-art" viewBox="0 0 24 24" aria-hidden="true">${ICONS[iconOf(it)].svg}</svg>`;

function momentTime(it) {
  if (it.timeLabel) return `${esc(it.timeLabel)} <span>· ~${hhmm(it.startMs)}</span>`;
  return `${it.approx ? "~" : ""}${hhmm(it.startMs)}${it.end ? ` <span>fino alle ${hhmm(it.endMs)}</span>` : ""}`;
}

function itemHTML(it, t, currentId) {
  const isCurrent = it.id === currentId;
  const isPast = !isCurrent && it.endMs <= t;
  const open = state.expanded.has(it.id);
  const pct = isCurrent ? Math.min(100, ((t - it.startMs) / (it.endMs - it.startMs)) * 100) : 0;
  const details = [
    it.place ? `<p>📍 ${esc(it.place)}</p>` : "",
    it.note ? `<p>${esc(it.note)}</p>` : "",
    it.approx || it.timeLabel ? `<p class="m-hint">Orario indicativo</p>` : "",
  ].join("");
  const hasDetails = !!details;
  return `<li class="moment ${it.color && it.color !== "grigio" ? "has-color" : ""} ${isCurrent ? "is-now" : ""} ${isPast ? "is-past" : ""} ${hasDetails ? "has-details" : ""} ${open ? "is-open" : ""}"
      style="--c:${colorOf(it)}" ${hasDetails ? `data-action="toggle-item"` : ""} data-id="${esc(it.id)}">
    ${momentArt(it)}
    <div class="m-top">
      <span class="m-time">${momentTime(it)}</span>
      ${isCurrent ? `<span class="m-live"><i></i>In corso</span>` : ""}
      ${it.tbd ? `<span class="m-tbd">Da definire</span>` : ""}
    </div>
    <h3>${esc(it.title)}</h3>
    ${hasDetails ? `<div class="m-details">${details}</div>` : ""}
    ${isCurrent ? `<div class="m-progress"><div style="width:${pct.toFixed(1)}%"></div></div>` : ""}
    ${state.admin ? `<button class="m-edit" title="Modifica" data-action="edit-item" data-id="${esc(it.id)}"><svg viewBox="0 0 24 24"><use href="#i-edit"/></svg></button>` : ""}
  </li>`;
}

/* =========================================================
   MURO
   ========================================================= */
function hue(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}
const avatar = (name) => `<span class="avatar" style="--h:${hue(name)}">${esc((name.trim()[0] || "?").toUpperCase())}</span>`;

const shortDate = new Intl.DateTimeFormat("it-IT", { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: TZ });
function ago(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return "adesso";
  if (s < 3600) return `${Math.floor(s / 60)} min fa`;
  if (s < 6 * 3600) return `${Math.floor(s / 3600)} h fa`;
  return shortDate.format(ts);
}

function renderMuro() {
  const v = $("#view-muro");
  if (!state.token) {
    v.innerHTML = `
      <div class="gate">
        <h1 aria-label="The Wall">${block(["THE", "WALL"])}</h1>
        <p class="gate-sub">Condividi il tuo camp</p>
        <p>The Wall è riservato ai partecipanti. Inserisci il codice del camp.</p>
        <form data-form="gate">
          <div class="gate-box">
            <input aria-label="Codice del camp" class="input" name="code" placeholder="Codice del camp" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" required>
            <button class="btn" type="submit" aria-label="Entra">${block("ENTRA")}</button>
          </div>
        </form>
        <p class="error small" id="gate-error" style="color:var(--danger)"></p>
      </div>`;
    return;
  }
  if (!v.dataset.built) {
    v.innerHTML = `
      <div class="prog-head" style="margin-bottom:14px">
        <h1 aria-label="The Wall">${block("THE WALL")}</h1>
      </div>
      <form class="card composer" data-form="post">
        <div class="who">${avatar(state.name || "?")}<input name="name" value="${esc(state.name)}" placeholder="Il tuo nome" maxlength="40" aria-label="Il tuo nome"></div>
        <textarea class="input" name="text" maxlength="1500" placeholder="Cosa vuoi condividere?" aria-label="Testo del post"></textarea>
        <div class="preview" hidden><img alt="Anteprima"><button type="button" class="btn small secondary" data-action="remove-image">Rimuovi foto</button></div>
        <div class="composer-actions">
          <label class="btn secondary small"><svg viewBox="0 0 24 24"><use href="#i-photo"/></svg> Foto<input type="file" accept="image/*" name="image"></label>
          <button class="btn" type="submit">Pubblica</button>
        </div>
        <div class="note-box">Sii gentile 🙏 Pubblica solo foto di persone d'accordo a comparire. Lo staff può rimuovere i contenuti non adatti.</div>
      </form>
      <button class="btn small new-pill" data-action="show-new" hidden></button>
      <div class="feed" id="feed"></div>
      <div class="load-more" id="load-more"></div>`;
    v.dataset.built = "1";
  }
  renderFeed();
}

function postHTML(p) {
  const liked = state.liked.has(p.id);
  const canDelete = state.admin || state.myPosts[p.id];
  const ratio = p.w && p.h ? `aspect-ratio:${p.w}/${p.h}` : "";
  return `<article class="card post" data-post="${esc(p.id)}">
    <div class="post-head">
      ${avatar(p.name)}
      <div class="who"><b>${esc(p.name)}</b><time>${esc(ago(p.ts))}</time></div>
      ${canDelete ? `<button class="icon-btn" title="Elimina post" data-action="del-post" data-id="${esc(p.id)}"><svg viewBox="0 0 24 24"><use href="#i-trash"/></svg></button>` : ""}
    </div>
    ${p.text ? `<div class="post-text ${!p.image && p.text.length < 90 ? "big" : ""}">${esc(p.text)}</div>` : ""}
    ${p.image ? `<div class="post-img" data-action="zoom" data-src="/api/img/${esc(p.image)}?${k()}"><img src="/api/img/${esc(p.image)}?${k()}" alt="Foto di ${esc(p.name)}" loading="lazy" style="${ratio}"></div>` : `<div style="height:6px"></div>`}
    <div class="post-actions">
      <button data-action="like" data-id="${esc(p.id)}" class="${liked ? "liked" : ""}" aria-pressed="${liked}"><svg viewBox="0 0 24 24"><use href="#i-heart"/></svg><span data-likes>${p.likes || ""}</span></button>
      <button data-action="comments" data-id="${esc(p.id)}"><svg viewBox="0 0 24 24"><use href="#i-comment"/></svg><span data-ccount>${p.comments || ""}</span></button>
    </div>
    <div class="comments" data-comments="${esc(p.id)}" ${state.openComments.has(p.id) ? "" : "hidden"}></div>
  </article>`;
}

function renderFeed() {
  const feed = $("#feed");
  if (!feed) return;
  if (!state.wallLoaded) { feed.innerHTML = `<div class="spinner"></div>`; return; }
  feed.innerHTML = state.posts.length ? state.posts.map(postHTML).join("") : `<div class="card empty">Ancora nessun post. Rompi il ghiaccio! ❄️</div>`;
  state.openComments.forEach(renderComments);
  $("#load-more").innerHTML = state.next ? `<button class="btn secondary" data-action="more">Carica altri</button>` : "";
  renderPill();
}

function renderPill() {
  const pill = $(".new-pill");
  if (!pill) return;
  pill.hidden = !state.pending.length;
  pill.textContent = `↑ ${state.pending.length} ${state.pending.length === 1 ? "nuovo post" : "nuovi post"}`;
}

async function loadWall({ silent = false } = {}) {
  if (!state.token) return;
  try {
    const data = await api(`/api/posts?${k()}`);
    // La risposta può arrivare dalla cache (pochi secondi): ignora i post che ho appena eliminato.
    data.posts = data.posts.filter((p) => !state.deleted.has(p.id));
    if (!state.wallLoaded) {
      state.posts = data.posts;
      state.next = data.next;
      state.wallLoaded = true;
      if (state.route === "muro") renderFeed();
      renderMiniWall();
      return;
    }
    // Aggiornamento: nuovi post in cima, conteggi aggiornati sugli esistenti.
    const known = new Set(state.posts.map((p) => p.id));
    const fresh = data.posts.filter((p) => !known.has(p.id) && !state.pending.some((x) => x.id === p.id));
    const byId = new Map(data.posts.map((p) => [p.id, p]));
    state.posts.forEach((p) => {
      const u = byId.get(p.id);
      if (!u) return;
      // Conteggi dal server, ma senza scendere sotto quelli appena aggiornati qui (cache di pochi secondi).
      if (Date.now() - (p.touched || 0) > 20_000) { p.likes = u.likes; p.comments = u.comments; }
      const el = $(`[data-post="${CSS.escape(p.id)}"]`);
      if (el) {
        el.querySelector("[data-likes]").textContent = p.likes || "";
        el.querySelector("[data-ccount]").textContent = p.comments || "";
      }
    });
    // Post eliminati (solo nella prima pagina, che è quella che vediamo aggiornata)
    const oldestShown = data.posts.at(-1)?.id;
    const recent = Date.now() - 60_000;
    const removed = state.posts.filter((p) => oldestShown && p.id <= oldestShown && !byId.has(p.id) && p.ts < recent);
    if (removed.length) {
      state.posts = state.posts.filter((p) => !removed.includes(p));
      if (state.route === "muro") renderFeed();
    }
    if (fresh.length) {
      if (state.route === "muro" && window.scrollY > 300) {
        state.pending = [...fresh, ...state.pending];
        renderPill();
      } else {
        state.posts = [...fresh, ...state.posts];
        if (state.route === "muro") renderFeed();
      }
    }
    renderMiniWall();
  } catch (e) {
    if (!silent && e.status !== 401) toast(e.message);
  }
}

async function loadMore() {
  try {
    const data = await api(`/api/posts?${k()}&dopo=${encodeURIComponent(state.next)}`);
    const known = new Set(state.posts.map((p) => p.id));
    state.posts.push(...data.posts.filter((p) => !known.has(p.id)));
    state.next = data.next;
    renderFeed();
  } catch (e) { toast(e.message); }
}

async function renderComments(postId) {
  const box = $(`[data-comments="${CSS.escape(postId)}"]`);
  if (!box) return;
  box.hidden = false;
  const list = state.comments[postId];
  const formHTML = `<form class="comment-form" data-form="comment" data-id="${esc(postId)}">
      <input class="input" name="text" maxlength="500" placeholder="Scrivi un commento…" autocomplete="off" required>
      <button class="btn small" type="submit">Invia</button></form>`;
  if (!list) {
    box.innerHTML = `<div class="spinner" style="margin:6px auto"></div>`;
    try {
      const { comments } = await api(`/api/posts/${postId}/comments?${k()}&t=${Math.floor(Date.now() / 5000)}`);
      state.comments[postId] = comments;
    } catch (e) {
      box.innerHTML = `<div class="muted small">${esc(e.message)}</div>`;
      return;
    }
    return renderComments(postId);
  }
  const draft = box.querySelector("input")?.value || "";
  box.innerHTML = list.map((c) => `<div class="comment">${avatar(c.name)}
      <div class="comment-bubble"><b>${esc(c.name)}</b> <time>${esc(ago(c.ts))}</time><p>${esc(c.text)}</p></div>
      ${state.admin ? `<button class="icon-btn" title="Elimina commento" data-action="del-comment" data-id="${esc(postId)}" data-cid="${esc(c.id)}"><svg viewBox="0 0 24 24"><use href="#i-trash"/></svg></button>` : ""}
    </div>`).join("") + formHTML;
  box.querySelector("input").value = draft;
}

/* ---------- Immagini: ridimensiona e ricomprimi (toglie anche i dati GPS) ---------- */
async function compressImage(file, max = 1600, quality = 0.82) {
  let src;
  try {
    src = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    src = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Formato immagine non supportato"));
      img.src = URL.createObjectURL(file);
    });
  }
  const w0 = src.width, h0 = src.height;
  const scale = Math.min(1, max / Math.max(w0, h0));
  const w = Math.round(w0 * scale), h = Math.round(h0 * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  canvas.getContext("2d").drawImage(src, 0, 0, w, h);
  const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", quality));
  if (!blob) throw new Error("Impossibile elaborare la foto");
  return { blob, w, h, url: URL.createObjectURL(blob) };
}

/* =========================================================
   Modali (staff, avvisi, attività)
   ========================================================= */
function openModal(html, onSubmit) {
  const dlg = $("#modal");
  dlg.innerHTML = html;
  const form = dlg.querySelector("form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    const err = form.querySelector(".error");
    btn.disabled = true;
    if (err) err.textContent = "";
    try {
      await onSubmit(new FormData(form), e.submitter);
      dlg.close();
    } catch (ex) {
      if (err) err.textContent = ex.message;
    } finally {
      btn.disabled = false;
    }
  });
  dlg.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => dlg.close()));
  dlg.showModal();
  form.querySelector("input, textarea")?.focus();
}

function staffLogin() {
  openModal(`<form>
    <h2>Area staff</h2>
    <div class="field"><label for="pin">PIN staff</label><input class="input" id="pin" name="pin" type="password" autocomplete="current-password" required></div>
    <p class="error"></p>
    <div class="actions"><button type="button" class="btn secondary" data-close>Annulla</button><button class="btn" type="submit">Entra</button></div>
  </form>`, async (fd) => {
    const r = await api("/api/accesso", { method: "POST", body: { pin: fd.get("pin") } });
    state.admin = r.adminToken; state.token = r.token;
    ls.set("wc.admin", r.adminToken); ls.set("wc.token", r.token);
    if (!state.name) { state.name = "Staff"; ls.set("wc.name", "Staff"); }
    rebuild();
    toast("Modalità staff attiva");
  });
}

function newAvviso() {
  openModal(`<form>
    <h2>Nuovo avviso</h2>
    <div class="field"><label for="a-title">Titolo</label><input class="input" id="a-title" name="title" maxlength="80" placeholder="Es. Cambio sala per la Sessione 3"></div>
    <div class="field"><label for="a-text">Testo</label><textarea class="input" id="a-text" name="text" maxlength="800"></textarea></div>
    <label class="check"><input type="checkbox" name="important"> Segna come importante (resta in cima)</label>
    <p class="error"></p>
    <div class="actions"><button type="button" class="btn secondary" data-close>Annulla</button><button class="btn" type="submit">Pubblica</button></div>
  </form>`, async (fd) => {
    const { avviso } = await api("/api/avvisi", { method: "POST", body: { title: fd.get("title"), text: fd.get("text"), important: fd.get("important") === "on" } });
    state.avvisi = [avviso, ...state.avvisi];
    ls.set("wc.avvisi", state.avvisi);
    renderAvvisi();
    toast("Avviso pubblicato");
  });
}

function editItem(id) {
  const prog = state.programma;
  const day = id ? prog.days.find((d) => d.items.some((i) => i.id === id)) : prog.days.find((d) => d.date === state.day) || prog.days[0];
  const it = id ? day.items.find((i) => i.id === id) : { start: "", title: "" };
  const opt = (v, cur, label) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(label)}</option>`;
  openModal(`<form>
    <h2>${id ? "Modifica attività" : "Nuova attività"}</h2>
    <div class="field"><label for="e-title">Titolo</label><input class="input" id="e-title" name="title" maxlength="80" required value="${esc(it.title)}"></div>
    <div class="row">
      <div class="field"><label for="e-day">Giorno</label><select class="input" id="e-day" name="date">${prog.days.map((d) => opt(d.date, day.date, `${d.name} ${dayMonth.format(wall(d.date, "12:00"))}`)).join("")}</select></div>
      <div class="field"><label for="e-icon">Icona</label><select class="input" id="e-icon" name="icon">${opt("", it.icon || "", "Automatica (dal titolo)")}${Object.entries(ICONS).map(([k2, v]) => opt(k2, it.icon, v.label)).join("")}</select></div>
    </div>
    <div class="field"><span class="label">Colore etichetta</span>
      <div class="swatches">
        <label class="swatch auto" title="Automatico"><input type="radio" name="color" value="" ${!it.color ? "checked" : ""}><span>Auto</span></label>
        ${Object.entries(COLORS).map(([k2, c]) => `<label class="swatch" title="${k2}" style="--c:${c}"><input type="radio" name="color" value="${k2}" ${it.color === k2 ? "checked" : ""}><span></span></label>`).join("")}
      </div>
    </div>
    <div class="field"><span class="label">Anteprima</span><div class="icon-preview" id="e-preview"></div></div>
    <div class="row">
      <div class="field"><label for="e-start">Inizio</label><input class="input" id="e-start" name="start" type="time" required value="${esc(it.start)}"></div>
      <div class="field"><label for="e-end">Fine (facoltativa)</label><input class="input" id="e-end" name="end" type="time" value="${esc(it.end || "")}"></div>
    </div>
    <div class="field"><label for="e-label">Etichetta orario (facoltativa)</label><input class="input" id="e-label" name="timeLabel" maxlength="20" placeholder="Es. Dopo cena" value="${esc(it.timeLabel || "")}"></div>
    <div class="field"><label for="e-place">Luogo</label><input class="input" id="e-place" name="place" maxlength="60" value="${esc(it.place || "")}"></div>
    <div class="field"><label for="e-note">Note</label><textarea class="input" id="e-note" name="note" maxlength="300">${esc(it.note || "")}</textarea></div>
    <div class="row" style="margin-bottom:14px">
      <label class="check"><input type="checkbox" name="tbd" ${it.tbd ? "checked" : ""}> Da definire</label>
      <label class="check"><input type="checkbox" name="approx" ${it.approx ? "checked" : ""}> Orario indicativo</label>
    </div>
    <p class="error"></p>
    <div class="actions">
      ${id ? `<button type="submit" class="btn danger" value="delete">Elimina</button><span class="spacer"></span>` : ""}
      <button type="button" class="btn secondary" data-close>Annulla</button>
      <button class="btn" type="submit" value="save">Salva</button>
    </div>
  </form>`, async (fd, submitter) => {
    const copy = structuredClone(prog);
    copy.days.forEach((d) => (d.items = d.items.filter((i) => i.id !== id)));
    if (submitter?.value === "delete") {
      if (!confirm(`Eliminare "${it.title}" dal programma?`)) throw new Error("Eliminazione annullata");
    } else {
      const item = {
        id: id || `x-${uid().slice(0, 8)}`,
        start: fd.get("start"), title: fd.get("title"),
        icon: fd.get("icon") || undefined, color: fd.get("color") || undefined,
        end: fd.get("end") || undefined, timeLabel: fd.get("timeLabel") || undefined,
        place: fd.get("place") || undefined, note: fd.get("note") || undefined,
        tbd: fd.get("tbd") === "on", approx: fd.get("approx") === "on",
      };
      copy.days.find((d) => d.date === fd.get("date")).items.push(item);
    }
    await saveProgramma(copy);
    toast(submitter?.value === "delete" ? "Attività eliminata" : "Programma aggiornato");
  });
  const form = $("#modal form");
  const preview = () => {
    const fd = new FormData(form);
    const p = { title: fd.get("title"), icon: fd.get("icon"), color: fd.get("color") };
    $("#e-preview").innerHTML = `<div class="moment" style="--c:${colorOf(p)}">${momentArt(p)}<div class="m-top"><span class="m-time">${esc(fd.get("start") || "--:--")}</span></div><h3>${esc(p.title || "Titolo")}</h3></div>`;
  };
  form.addEventListener("input", preview);
  form.addEventListener("change", preview);
  preview();
}

async function saveProgramma(p) {
  const { programma, custom } = await api("/api/programma", { method: "PUT", body: { programma: p } });
  state.programma = programma;
  state.programmaCustom = custom;
  ls.set("wc.programma", programma);
  render();
}

/* =========================================================
   Sessione
   ========================================================= */
function logoutCamp() {
  state.token = null; state.admin = null; state.wallLoaded = false; state.posts = [];
  ls.del("wc.token"); ls.del("wc.admin");
  rebuild();
}
function rebuild() {
  $$(".view").forEach((v) => delete v.dataset.built);
  state.comments = {};
  render();
  if (state.token) loadWall();
}

/* =========================================================
   Eventi
   ========================================================= */
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const { action, id } = el.dataset;

  switch (action) {
    case "staff-login": return staffLogin();
    case "staff-logout":
      state.admin = null; ls.del("wc.admin"); rebuild(); return toast("Modalità staff disattivata");
    case "new-avviso": return newAvviso();
    case "del-avviso":
      if (!confirm("Eliminare questo avviso?")) return;
      try {
        await api(`/api/avvisi/${id}`, { method: "DELETE" });
        state.avvisi = state.avvisi.filter((a) => a.id !== id);
        ls.set("wc.avvisi", state.avvisi);
        renderAvvisi();
      } catch (ex) { toast(ex.message); }
      return;
    case "day": state.day = el.dataset.date; return renderProgramma();
    case "toggle-item":
      if (e.target.closest('[data-action="edit-item"]')) return;
      state.expanded.has(id) ? state.expanded.delete(id) : state.expanded.add(id);
      return renderProgramma();
    case "edit-item": e.stopPropagation(); return editItem(id);
    case "add-item": return editItem(null);
    case "reset-prog":
      if (!confirm("Ripristinare il programma originale? Le modifiche fatte andranno perse.")) return;
      try {
        const r = await api("/api/programma", { method: "DELETE" });
        state.programma = r.programma; state.programmaCustom = false; ls.set("wc.programma", r.programma);
        render(); toast("Programma ripristinato");
      } catch (ex) { toast(ex.message); }
      return;
    case "remove-image": return setDraftImage(null);
    case "zoom": {
      const lb = $("#lightbox");
      lb.querySelector("img").src = el.dataset.src;
      return lb.showModal();
    }
    case "show-new":
      state.posts = [...state.pending, ...state.posts];
      state.pending = [];
      renderFeed();
      return window.scrollTo({ top: 0, behavior: "smooth" });
    case "more": el.disabled = true; return loadMore();
    case "like": return toggleLike(id, el);
    case "comments":
      if (state.openComments.has(id)) {
        state.openComments.delete(id);
        $(`[data-comments="${CSS.escape(id)}"]`).hidden = true;
      } else {
        state.openComments.add(id);
        delete state.comments[id];
        renderComments(id);
      }
      return;
    case "del-post": {
      if (!confirm("Eliminare questo post?")) return;
      try {
        await api(`/api/posts/${id}`, { method: "DELETE", headers: state.myPosts[id] ? { "x-delete-key": state.myPosts[id] } : {} });
        state.posts = state.posts.filter((p) => p.id !== id);
        state.deleted.add(id);
        delete state.myPosts[id]; ls.set("wc.myposts", state.myPosts);
        renderFeed(); renderMiniWall(); toast("Post eliminato");
      } catch (ex) { toast(ex.message); }
      return;
    }
    case "del-comment": {
      if (!confirm("Eliminare questo commento?")) return;
      try {
        await api(`/api/posts/${id}/comments/${el.dataset.cid}`, { method: "DELETE" });
        state.comments[id] = state.comments[id].filter((c) => c.id !== el.dataset.cid);
        bumpComments(id, -1);
        renderComments(id);
      } catch (ex) { toast(ex.message); }
      return;
    }
  }
});

$("#lightbox").addEventListener("click", () => $("#lightbox").close());

function bumpComments(id, delta) {
  const p = state.posts.find((x) => x.id === id);
  if (!p) return;
  p.comments = Math.max(0, (p.comments || 0) + delta);
  p.touched = Date.now();
  const el = $(`[data-post="${CSS.escape(id)}"] [data-ccount]`);
  if (el) el.textContent = p.comments || "";
}

async function toggleLike(id, btn) {
  const p = state.posts.find((x) => x.id === id);
  if (!p) return;
  const liking = !state.liked.has(id);
  liking ? state.liked.add(id) : state.liked.delete(id);
  ls.set("wc.liked", [...state.liked]);
  p.likes = Math.max(0, (p.likes || 0) + (liking ? 1 : -1));
  p.touched = Date.now();
  btn.classList.toggle("liked", liking);
  btn.setAttribute("aria-pressed", liking);
  btn.querySelector("[data-likes]").textContent = p.likes || "";
  try {
    const r = await api(`/api/posts/${id}/like`, { method: liking ? "POST" : "DELETE", body: { clientId: state.clientId } });
    p.likes = r.likes;
    btn.querySelector("[data-likes]").textContent = p.likes || "";
  } catch (ex) { toast(ex.message); }
}

function setDraftImage(img) {
  if (state.draftImage) URL.revokeObjectURL(state.draftImage.url);
  state.draftImage = img;
  const prev = $(".composer .preview");
  if (!prev) return;
  prev.hidden = !img;
  if (img) prev.querySelector("img").src = img.url;
  const input = $('.composer input[type="file"]');
  if (!img && input) input.value = "";
}

document.addEventListener("change", async (e) => {
  if (e.target.matches('.composer input[type="file"]')) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      toast("Preparo la foto…");
      setDraftImage(await compressImage(file));
    } catch (ex) {
      setDraftImage(null);
      toast(ex.message || "Foto non supportata");
    }
  }
});

document.addEventListener("input", (e) => {
  if (e.target.matches('.composer input[name="name"]')) {
    const a = $(".composer .avatar");
    const n = e.target.value || "?";
    a.textContent = n.trim()[0]?.toUpperCase() || "?";
    a.style.setProperty("--h", hue(n));
  }
});

document.addEventListener("submit", async (e) => {
  const form = e.target.closest("[data-form]");
  if (!form) return;
  e.preventDefault();
  const btn = form.querySelector('[type="submit"]');
  const fd = new FormData(form);
  btn.disabled = true;
  try {
    if (form.dataset.form === "gate") {
      const r = await api("/api/accesso", { method: "POST", body: { code: fd.get("code") } });
      state.token = r.token; ls.set("wc.token", r.token);
      rebuild();
      toast("Benvenuto su The Wall! ❄️");
    }

    if (form.dataset.form === "post") {
      const name = String(fd.get("name") || "").trim();
      const text = String(fd.get("text") || "").trim();
      if (!name) throw new Error("Scrivi il tuo nome");
      if (!text && !state.draftImage) throw new Error("Scrivi qualcosa o aggiungi una foto");
      state.name = name; ls.set("wc.name", name);
      const body = new FormData();
      body.set("name", name);
      body.set("text", text);
      body.set("clientId", state.clientId);
      if (state.draftImage) {
        body.set("image", state.draftImage.blob, "foto.jpg");
        body.set("w", state.draftImage.w);
        body.set("h", state.draftImage.h);
      }
      btn.textContent = "Pubblico…";
      const { post, deleteKey } = await api("/api/posts", { method: "POST", form: body });
      state.myPosts[post.id] = deleteKey; ls.set("wc.myposts", state.myPosts);
      state.posts = [post, ...state.posts];
      form.querySelector("textarea").value = "";
      setDraftImage(null);
      renderFeed();
      toast("Pubblicato! 🎉");
    }

    if (form.dataset.form === "comment") {
      const id = form.dataset.id;
      const text = String(fd.get("text") || "").trim();
      if (!text) return;
      // Il nome si chiede solo la prima volta che si scrive qualcosa (poi resta salvato).
      let name = state.name || $('.composer input[name="name"]')?.value.trim() || "";
      if (!name) name = (prompt("Come ti chiami? (comparirà accanto al commento)") || "").trim().slice(0, 40);
      if (!name) return;
      if (name !== state.name) {
        state.name = name; ls.set("wc.name", name);
        const field = $('.composer input[name="name"]');
        if (field && !field.value) field.value = name;
      }
      const { comment } = await api(`/api/posts/${id}/comments`, { method: "POST", body: { name, text } });
      form.querySelector("input").value = "";
      (state.comments[id] ||= []).push(comment);
      bumpComments(id, 1);
      renderComments(id);
    }
  } catch (ex) {
    if (form.dataset.form === "gate") $("#gate-error").textContent = ex.message;
    else toast(ex.message);
  } finally {
    btn.disabled = false;
    if (form.dataset.form === "post") btn.textContent = "Pubblica";
  }
});

/* =========================================================
   Avvio e aggiornamenti periodici
   ========================================================= */
$("#brand-sud").innerHTML = block("SUD", "", "Sud, Winter Camp 2026");
window.addEventListener("hashchange", route);
route();

// Netlify può inserire un badge fisso in basso a destra: se c'è, alzo la barra delle sezioni
// quanto basta per non farla coprire (il badge non è sotto il nostro controllo).
function avoidBadge() {
  const badge = document.getElementById("nl-badge-frame");
  const r = badge && badge.getBoundingClientRect();
  const lift = r && r.height > 0 && getComputedStyle(badge).display !== "none" ? Math.max(0, innerHeight - r.top - 6) : 0;
  document.documentElement.style.setProperty("--tabbar-lift", `${Math.round(lift)}px`);
}
new MutationObserver(avoidBadge).observe(document.documentElement, { childList: true, subtree: true });
addEventListener("resize", avoidBadge);
avoidBadge();
[500, 1500, 3000, 6000].forEach((ms) => setTimeout(avoidBadge, ms));
loadProgramma();

// Orologio: attività corrente/prossima ogni 20 s (anche il programma, se aperto).
function refreshClock() {
  if (state.route === "home") renderLive();
  if (state.route === "programma" && !$("#modal").open) renderProgramma();
}
setInterval(() => { if (!document.hidden) refreshClock(); }, 20_000);

// Dati dal server: muro ogni 30 s, avvisi e programma ogni 2 minuti.
let tick = 0;
setInterval(() => {
  if (document.hidden) return;
  tick++;
  if (state.token && (state.route === "muro" || state.route === "home")) loadWall({ silent: true });
  if (tick % 4 === 0) { loadAvvisi(); loadProgramma(); }
}, 30_000);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  refreshClock();
  loadAvvisi();
  if (state.token) loadWall({ silent: true });
});
