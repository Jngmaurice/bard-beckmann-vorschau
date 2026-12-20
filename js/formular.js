/* Anfrage in fünf Schritten mit Live-Zusammenfassung (Schriftfeld).
   Vorauswahl per ?bauteil=…; Prüfung beim Verlassen des Feldes; Zustände „Wird gesendet …“, Danke, Fehler mit mailto-Ausweg.
   Testmodus (localhost, 127.0.0.1, *-vorschau.*, *.github.io): kein Versand, Danke-Ansicht mit Hinweis.
   Ohne JavaScript: alle Schritte sichtbar, normaler POST an /api/anfrage → 303 auf danke.html (nur auf dem Server). */
import { DATEN } from "./daten.js";
import { BAUTEILE, EINSATZ, ZEITRAUM } from "./inhalte.js";

const form = document.querySelector("form[data-anfrage]");
if (form) {
  const params = new URLSearchParams(location.search);
  const host = location.hostname;
  const TESTMODUS = ["localhost", "127.0.0.1", "[::1]"].includes(host) || /-vorschau\./.test(host) || host.endsWith(".localhost") || host.endsWith(".github.io");
  form.querySelector("[name=_start]").value = String(Date.now());

  const schritte = [...form.querySelectorAll(".formschritt")];
  const nav = [...document.querySelectorAll(".schritte-nav li")];
  let aktuell = 0;

  // Vorauswahl
  const b = params.get("bauteil");
  if (b && BAUTEILE[b]) { const r = form.querySelector(`[name=bauteil][value="${b}"]`); if (r) r.checked = true; }

  const zeigeSchritt = (i, fokus = true) => {
    aktuell = i;
    schritte.forEach((s, k) => s.classList.toggle("aktiv", k === i));
    nav.forEach((li, k) => { li.toggleAttribute("aria-current", k === i); if (k === i) li.setAttribute("aria-current", "step"); li.classList.toggle("erledigt", k < i); });
    if (fokus) { const l = schritte[i].querySelector("legend"); l.setAttribute("tabindex", "-1"); l.focus({ preventScroll: true }); schritte[i].closest("[data-formular-box]").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  };
  zeigeSchritt(0, false);

  /* Prüfungen */
  const fehlerFeld = el => document.getElementById(el.getAttribute("aria-describedby").split(" ").find(id => id.startsWith("fehler-")));
  const setzeFehler = (el, meldung) => {
    const a = fehlerFeld(el);
    if (meldung === true) { el.removeAttribute("aria-invalid"); a.textContent = ""; return true; }
    el.setAttribute("aria-invalid", "true"); a.textContent = meldung; return false;
  };
  const PRUEF = {
    name: v => v.trim().length >= 2 || "Bitte geben Sie Ihren Namen an.",
    erreichbar: v => {
      const s = v.trim();
      if (!s) return "Bitte geben Sie eine Telefonnummer oder E-Mail-Adresse an, damit wir antworten können.";
      if (s.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) || "Die E-Mail-Adresse sieht unvollständig aus – bitte prüfen.";
      return s.replace(/[^\d]/g, "").length >= 6 || "Die Telefonnummer ist zu kurz – bitte prüfen.";
    },
    nachricht: v => v.length <= 2000 || "Bitte fassen Sie sich etwas kürzer (höchstens 2000 Zeichen).",
    masse: v => v.length <= 300 || "Bitte höchstens 300 Zeichen.",
    ort: v => v.length <= 80 || "Bitte höchstens 80 Zeichen.",
  };
  Object.keys(PRUEF).forEach(n => {
    const el = form.querySelector(`[name=${n}]`); if (!el) return;
    el.addEventListener("blur", () => { if (el.value || el.hasAttribute("aria-invalid")) setzeFehler(el, PRUEF[n](el.value)); });
    el.addEventListener("input", () => { if (el.hasAttribute("aria-invalid")) setzeFehler(el, PRUEF[n](el.value)); });
  });
  const bauteilFehler = document.getElementById("fehler-bauteil");
  const pruefeSchritt = i => {
    if (i === 0) {
      const ok = !!form.querySelector("[name=bauteil]:checked");
      bauteilFehler.textContent = ok ? "" : "Bitte wählen Sie ein Bauteil – oder „Sonderkonstruktion“, wenn nichts passt.";
      if (!ok) form.querySelector("[name=bauteil]").focus();
      return ok;
    }
    let erstes = null;
    schritte[i].querySelectorAll("input[name], textarea[name]").forEach(el => { if (PRUEF[el.name] && setzeFehler(el, PRUEF[el.name](el.value)) !== true && !erstes) erstes = el; });
    if (erstes) { erstes.focus(); return false; }
    return true;
  };

  form.addEventListener("click", e => {
    const w = e.target.closest("[data-weiter]"), z = e.target.closest("[data-zurueck]");
    if (w) { e.preventDefault(); if (pruefeSchritt(aktuell)) zeigeSchritt(aktuell + 1); }
    if (z) { e.preventDefault(); zeigeSchritt(aktuell - 1); }
  });
  form.querySelectorAll("[name=bauteil]").forEach(r => r.addEventListener("change", () => { bauteilFehler.textContent = ""; }));

  /* Live-Schriftfeld */
  const feld = n => document.querySelector(`[data-sf="${n}"]`);
  const setze = (n, wert, leer) => { const el = feld(n); if (!el) return; el.textContent = wert || leer; el.classList.toggle("offen", !wert); };
  const zusammenfassung = () => {
    const v = n => form.querySelector(`[name=${n}]:checked`)?.value;
    const werkstoffe = [...form.querySelectorAll("[name=werkstoff]:checked")].map(c => c.value);
    const g = n => form.querySelector(`[name=${n}]`)?.value.trim();
    return {
      bauteil: v("bauteil") ? BAUTEILE[v("bauteil")].name : "", einsatz: v("einsatz") ? EINSATZ[v("einsatz")] : "",
      werkstoff: werkstoffe.join(", "), masse: g("masse"), ort: g("ort"), zeitraum: v("zeitraum") ? ZEITRAUM[v("zeitraum")] : "",
      name: g("name"), erreichbar: g("erreichbar"), firma: g("firma"), nachricht: g("nachricht"),
    };
  };
  const aktualisiere = () => {
    const z = zusammenfassung();
    setze("bauteil", z.bauteil, "noch offen"); setze("einsatz", z.einsatz, "noch offen"); setze("werkstoff", z.werkstoff, "noch offen");
    setze("masse", z.masse, "noch offen"); setze("ort", z.ort, "noch offen"); setze("zeitraum", z.zeitraum, "noch offen");
    setze("name", [z.name, z.firma].filter(Boolean).join(", "), "Sie");
    const m = document.querySelector("[data-mailto]");
    if (m) {
      const text = `Guten Tag,\n\nich möchte ein Angebot anfragen.\n\nBauteil: ${z.bauteil || "-"}\nEinsatz: ${z.einsatz || "-"}\nWerkstoff: ${z.werkstoff || "-"}\nMaße/Umfang: ${z.masse || "-"}\nOrt: ${z.ort || "-"}\nZeitraum: ${z.zeitraum || "-"}\n\n${z.nachricht || ""}\n\n${z.name || ""}\n${z.erreichbar || ""}`;
      m.href = `mailto:${DATEN.email}?subject=${encodeURIComponent("Anfrage: " + (z.bauteil || "Stahlbau/Schlosserei"))}&body=${encodeURIComponent(text)}`;
    }
  };
  form.addEventListener("input", aktualisiere); form.addEventListener("change", aktualisiere); aktualisiere();
  const datum = document.querySelector("[data-sf=datum]");
  if (datum) datum.textContent = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());

  /* Absenden */
  const knopf = form.querySelector("button[type=submit]"), knopfText = knopf.querySelector("[data-label]"), meldung = form.querySelector(".formular-meldung");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.querySelector("[name=bauteil]:checked")) { zeigeSchritt(0); pruefeSchritt(0); return; }
    if (!pruefeSchritt(schritte.length - 1)) return;
    knopf.disabled = true; const alt = knopfText.textContent; knopfText.textContent = "Wird gesendet …"; meldung.hidden = true;
    try {
      if (TESTMODUS) { await new Promise(r => setTimeout(r, 700)); return zeigeDanke(true); }
      const antwort = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!antwort.ok) throw new Error(String(antwort.status));
      zeigeDanke(false);
    } catch {
      knopf.disabled = false; knopfText.textContent = alt; meldung.hidden = false;
      const m = document.querySelector("[data-mailto]")?.href || `mailto:${DATEN.email}`;
      meldung.innerHTML = `<strong>Das hat leider nicht geklappt.</strong> Ihre Angaben sind noch da. Versuchen Sie es bitte noch einmal – oder schicken Sie die Anfrage <a href="${m}" data-cta="formular-fehler-email">mit Ihrem E-Mail-Programm</a>.`;
      meldung.focus();
    }
  });

  function zeigeDanke(test) {
    const z = zusammenfassung(), box = form.closest("[data-formular-box]");
    box.innerHTML = `
      <div class="danke" tabindex="-1">
        <h2>Danke – Ihre Anfrage${z.bauteil ? ` zu „${z.bauteil}“` : ""} ist angekommen.</h2>
        ${test ? '<p class="hinweiskasten"><strong>Entwurf – Versand ist noch nicht aktiv.</strong> In dieser Vorschau wird nichts verschickt.</p>' : ""}
        <p>So geht es weiter: Wir sehen uns Ihre Angaben an und melden uns bei Ihnen – für Rückfragen, einen Termin zum Aufmaß oder direkt mit einem Angebot. <span class="platzhalter-text" data-platzhalter="Antwortzeit nicht bestätigt">Antwortzeit folgt.</span></p>
        <p>Pläne, Skizzen oder Fotos? Gern per E-Mail an <a href="mailto:${DATEN.email}?subject=${encodeURIComponent("Unterlagen zu meiner Anfrage")}" data-cta="danke-email">${DATEN.email}</a>.</p>
        <p>Eilig? <a href="${DATEN.telefon.link}" data-cta="danke-anruf">${DATEN.telefon.anzeige}</a></p>
      </div>`;
    box.querySelector(".danke").focus();
  }
}
