/* Bard & Beckmann – gemeinsames Skript: Menü, Kopf-Knopf, Aktionsleiste, Erreichbarkeit (Europe/Berlin,
   Feiertage Saarland), Platzhalter-Schalter, Bild-Enthüllung, JSON-LD und die 3D-Bühne (lädt bei Bedarf). */
import { DATEN } from "./daten.js";

const html = document.documentElement;
const params = new URLSearchParams(location.search);
html.classList.add("js");
if (params.has("quick")) html.classList.add("quick");
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches || params.has("quick");

/* ---------- Zeit (Europe/Berlin, simulierbar mit ?zeit=2026-12-24T18:30) ---------- */
function jetztBerlin() {
  const z = params.get("zeit");
  if (z && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(z)) {
    const [d, t] = z.split("T"); const [J, M, T] = d.split("-").map(Number); const [h, m] = t.split(":").map(Number);
    return { jahr: J, monat: M, tag: T, wochentag: new Date(Date.UTC(J, M - 1, T)).getUTCDay(), minuten: h * 60 + m };
  }
  const teile = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const J = +teile.year, M = +teile.month, T = +teile.day;
  return { jahr: J, monat: M, tag: T, wochentag: new Date(Date.UTC(J, M - 1, T)).getUTCDay(), minuten: +teile.hour * 60 + +teile.minute };
}
function ostersonntag(J) {
  const a = J % 19, b = Math.floor(J / 100), c = J % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return Date.UTC(J, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}
function istFeiertagSaarland(J, M, T) {
  if (["1-1", "5-1", "8-15", "10-3", "11-1", "12-25", "12-26"].includes(`${M}-${T}`)) return true;
  const os = ostersonntag(J), heute = Date.UTC(J, M - 1, T);
  return [-2, 1, 39, 50, 60].some(o => os + o * 864e5 === heute); // Karfreitag, Ostermontag, Himmelfahrt, Pfingstmontag, Fronleichnam
}
const zuMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

/* Liefert { offen: true|false|null, text } – null = keine belegten Zeiten */
export function erreichbarkeit() {
  const demo = params.has("demo");
  const zeiten = DATEN.zeiten || (demo ? DATEN.beispielzeiten : null);
  if (!zeiten) return { offen: null, text: "Bürozeiten folgen" };
  const n = jetztBerlin(), feiertag = istFeiertagSaarland(n.jahr, n.monat, n.tag), gestern = (n.wochentag + 6) % 7;
  let offen = false, bis = null;
  if (!feiertag) for (const [v, b] of zeiten[n.wochentag] || []) {
    const von = zuMin(v), ende = zuMin(b);
    if (ende > von ? (n.minuten >= von && n.minuten < ende) : n.minuten >= von) { offen = true; bis = b; }
  }
  for (const [v, b] of zeiten[gestern] || []) { const von = zuMin(v), ende = zuMin(b); if (ende <= von && n.minuten < ende) { offen = true; bis = b; } }
  let text;
  if (offen) text = `Jetzt erreichbar, heute bis ${bis} Uhr`;
  else {
    // nächster Termin (bis 7 Tage voraus, Feiertage übersprungen)
    let naechst = null;
    for (let i = 0; i < 8 && !naechst; i++) {
      const ms = Date.UTC(n.jahr, n.monat - 1, n.tag) + i * 864e5, dt = new Date(ms), wt = dt.getUTCDay();
      if (istFeiertagSaarland(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate())) continue;
      for (const [v] of zeiten[wt] || []) if (i > 0 || zuMin(v) > n.minuten) { naechst = i === 0 ? `heute ab ${v} Uhr` : i === 1 ? `morgen ab ${v} Uhr` : `${TAGE[wt]} ab ${v} Uhr`; break; }
    }
    text = feiertag ? `Heute Feiertag – wieder erreichbar ${naechst || "bald"}` : `Wieder erreichbar ${naechst || "bald"}`;
  }
  if (demo && !DATEN.zeiten) text = "Beispielzeiten: " + text;
  return { offen, text };
}
function erreichbarkeitAnzeigen() {
  const e = erreichbarkeit();
  document.querySelectorAll("[data-erreichbar]").forEach(el => {
    el.textContent = e.text;
    if (e.offen === null) el.setAttribute("data-platzhalter", "Bürozeiten nicht belegt"); else el.removeAttribute("data-platzhalter");
  });
  // Außerhalb der Zeiten wechselt „Anrufen“ zur E-Mail (nur wenn Zeiten belegt sind)
  if (e.offen === false) document.querySelectorAll("[data-anruf-wechsel]").forEach(a => {
    a.href = `mailto:${DATEN.email}?subject=${encodeURIComponent("Anfrage an Bard & Beckmann")}`;
    const t = a.querySelector("[data-label]"); if (t) t.textContent = "E-Mail";
    a.dataset.cta = a.dataset.cta.replace("anruf", "email");
  });
}

/* ---------- Menü ---------- */
function menue() {
  const knopf = document.querySelector(".menue-knopf"), m = document.getElementById("menue");
  if (!knopf || !m) return;
  const label = knopf.querySelector("[data-label]");
  const zu = () => { m.removeAttribute("data-offen"); m.inert = true; knopf.setAttribute("aria-expanded", "false"); label.textContent = "Menü"; };
  const auf = () => { m.setAttribute("data-offen", ""); m.inert = false; knopf.setAttribute("aria-expanded", "true"); label.textContent = "Schließen"; m.querySelector("a")?.focus(); };
  zu();
  knopf.addEventListener("click", () => (m.hasAttribute("data-offen") ? zu() : auf()));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && m.hasAttribute("data-offen")) { zu(); knopf.focus(); } });
  m.addEventListener("click", e => { if (e.target.closest("a")) zu(); });
  matchMedia("(min-width: 64em)").addEventListener("change", zu);
}

/* ---------- Kopf-Knopf + Aktionsleiste ---------- */
function sichtbarkeit() {
  const heroKnopf = document.querySelector("[data-hero-primaer]");
  const istAnderer = k => !k.matches("[data-hero-primaer], .kopf__knopf") && !k.closest("[data-aktionsleiste]");
  const andere = [...document.querySelectorAll("[data-primaer]")].filter(istAnderer);
  const sichtbarePrimaer = new Set(), stopperSichtbar = new Set();
  const kopfKnopf = document.querySelector(".kopf__knopf");
  const leiste = document.querySelector("[data-aktionsleiste]");
  let heroSichtbar = !!heroKnopf, fokusInFeld = false;
  const aktualisiere = () => {
    sichtbarePrimaer.forEach(k => { if (!k.isConnected) sichtbarePrimaer.delete(k); });
    if (kopfKnopf) kopfKnopf.classList.toggle("ist-primaer", !heroSichtbar && sichtbarePrimaer.size === 0);
    if (!leiste) return;
    const weg = heroSichtbar || stopperSichtbar.size > 0 || fokusInFeld;
    leiste.toggleAttribute("data-versteckt", weg); leiste.inert = weg;
  };
  if ("IntersectionObserver" in window) {
    if (heroKnopf) new IntersectionObserver(([e]) => { heroSichtbar = e.isIntersecting; aktualisiere(); }).observe(heroKnopf);
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? stopperSichtbar.add(e.target) : stopperSichtbar.delete(e.target)); aktualisiere(); });
    document.querySelectorAll("[data-leiste-aus], .fuss").forEach(s => io.observe(s));
    const iop = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? sichtbarePrimaer.add(e.target) : sichtbarePrimaer.delete(e.target)); aktualisiere(); }, { rootMargin: "-90px 0px 0px 0px" });
    andere.forEach(k => iop.observe(k));
    const beobachtet = new WeakSet(andere);
    new MutationObserver(() => document.querySelectorAll("[data-primaer]").forEach(k => { if (istAnderer(k) && !beobachtet.has(k)) { beobachtet.add(k); iop.observe(k); } })).observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
  } else heroSichtbar = false;
  document.addEventListener("focusin", e => { fokusInFeld = e.target.matches("input:not([type=radio]):not([type=checkbox]), select, textarea"); aktualisiere(); });
  document.addEventListener("focusout", () => { fokusInFeld = false; setTimeout(aktualisiere, 50); });
  aktualisiere();
}

/* ---------- Platzhalter-Schalter ---------- */
function platzhalter() {
  const k = document.querySelector("[data-platzhalter-schalter]");
  if (!k) return;
  const zaehle = () => { k.querySelector("[data-anzahl]").textContent = document.querySelectorAll("[data-platzhalter]").length; };
  zaehle(); setTimeout(zaehle, 1500);
  k.addEventListener("click", () => { const an = k.getAttribute("aria-pressed") !== "true"; k.setAttribute("aria-pressed", String(an)); html.classList.toggle("zeige-platzhalter", an); zaehle(); });
}

/* ---------- Bild-Enthüllung (clip-path) ---------- */
function enthuellen() {
  const els = document.querySelectorAll(".enthuellen");
  if (ruhig || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("sichtbar")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("sichtbar"); io.unobserve(e.target); } }), { threshold: 0.15 });
  els.forEach(e => io.observe(e));
}

/* ---------- JSON-LD aus daten.js ---------- */
function jsonLd() {
  const d = DATEN, ld = {
    "@context": "https://schema.org", "@type": ["LocalBusiness", "HomeAndConstructionBusiness"],
    name: d.name, foundingDate: String(d.gruendung), numberOfEmployees: { "@type": "QuantitativeValue", value: d.mitarbeiter },
    telephone: d.telefon.link.replace("tel:", ""), email: d.email, url: d.domain + "/",
    address: { "@type": "PostalAddress", streetAddress: d.adresse.strasse, postalCode: d.adresse.plz, addressLocality: d.adresse.ort, addressRegion: d.adresse.region, addressCountry: d.adresse.land },
    areaServed: [{ "@type": "AdministrativeArea", name: "Saarland" }],
    knowsAbout: ["Stahlbau", "Schlosserei", "Metallbau", "Treppen", "Geländer", "Balkone", "Stahlbühnen", "Tore", "Türen", "Metallfenster", "Edelstahl"],
    image: d.domain + "/assets/img/og-bild.jpg",
  };
  const s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(ld); document.head.append(s);
}

/* ---------- Story mit 3D-Bühne ---------- */
const LEGENDE = [
  "Stahlbühne mit Treppe, 6,00 × 3,60 m – mit der Maus drehbar",
  "Pos. 1 – Aufmaß: Achsen, Stützenpunkte, Höhenkoten",
  "Pos. 2 – Konstruktion: das Drahtmodell aus der CAD",
  "Pos. 3 – Fertigung: Bauteile grundiert, bereit zur Verladung",
  "Pos. 4 – Montage: verzinkt, verschraubt, begehbar",
];
function story() {
  const buehne = document.querySelector("[data-buehne]");
  if (!buehne) return;
  const canvas = buehne.querySelector("canvas"), fort = buehne.querySelector(".buehne__fortschritt i"), legende = buehne.querySelector("[data-legende]"), pause = buehne.querySelector(".buehne__pause");
  const schritte = [...document.querySelectorAll("[data-schritt]")];
  let ctrl = null, aktiv = 0;
  const setze = i => {
    aktiv = i; fort?.style.setProperty("--anteil", `${(i / 4) * 100}%`);
    if (legende) legende.textContent = LEGENDE[i];
    if (pause) pause.hidden = !(ctrl && ctrl.dreht && i === 0);
    ctrl?.setze(i);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setze(+e.target.dataset.schritt); }), { rootMargin: matchMedia("(min-width: 64em)").matches ? "-45% 0px -45% 0px" : "-58% 0px -30% 0px" });
    schritte.forEach(s => io.observe(s));
  }
  const poster = () => import("./stahl3d.js").then(m => { buehne.querySelector(".buehne__poster").innerHTML = m.posterSvg(1200, 900); canvas.hidden = true; });
  const laden = () => import("./stahl3d.js").then(m => {
    ctrl = m.starte(canvas, { ruhig, beschriftung: buehne.querySelector(".buehne__masse"), onFehler: poster });
    if (!ctrl) return;
    buehne.dataset.bereit = "";
    window.__buehne = ctrl; // für Prüfungen (renderer-Info)
    ctrl.beiAenderung(() => { if (pause) { pause.hidden = !(ctrl.dreht && aktiv === 0); pause.textContent = "Drehung anhalten"; } });
    setze(aktiv);
  }).catch(poster);
  if (pause) pause.addEventListener("click", () => { ctrl?.drehen(false); pause.hidden = true; });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); laden(); } }, { rootMargin: "200px" });
    io.observe(buehne);
  } else laden();
}

/* ---------- Werte aus daten.js in [data-wert] ---------- */
function werte() {
  document.querySelectorAll("[data-wert]").forEach(el => {
    const v = el.dataset.wert.split(".").reduce((o, k) => (o ? o[k] : null), DATEN);
    if (v != null) el.textContent = v;
  });
}

menue();
sichtbarkeit();
erreichbarkeitAnzeigen();
platzhalter();
enthuellen();
jsonLd();
werte();
story();

/* ---------- Test-Helfer ?to=<abschnitt-id>: springt ohne Animation zum Abschnitt ---------- */
if (params.get("to")) {
  const ziel = document.getElementById(params.get("to"));
  if (ziel) requestAnimationFrame(() => ziel.scrollIntoView({ behavior: "instant", block: "start" }));
}
