/* Referenz-Galerie aus inhalte.js: Filter nach Kategorie, Großansicht im <dialog>. */
import { REFERENZEN, KATEGORIEN } from "./inhalte.js";

const liste = document.querySelector("[data-galerie]");
if (liste) {
  const filter = document.querySelector("[data-filter]");
  const dlg = document.querySelector("dialog.grossansicht");
  const quelle = (r, b) => `assets/img/${r.stamm}-${b}`;
  const srcset = r => [480, 800, r.w].filter((b, i, a) => b <= r.w && a.indexOf(b) === i).map(b => `${quelle(r, b)}.avif ${b}w`).join(", ");
  const BILD_LADEN = (r, eager) => `<picture><source type="image/avif" srcset="${srcset(r)}" sizes="(min-width: 64em) ${r.breit || r.w > r.h ? 48 : 24}vw, (min-width: 40em) 45vw, 92vw"><img src="${quelle(r, 480)}.jpg" alt="${r.alt}" width="${r.w}" height="${r.h}" ${eager ? "" : 'loading="lazy" '}decoding="async"></picture>`;

  const zeichne = kat => {
    const auswahl = REFERENZEN.map((r, i) => ({ r, i })).filter(({ r }) => kat === "alle" || r.kat === kat);
    liste.innerHTML = auswahl.map(({ r, i }, k) => `<li${r.breit || r.w > r.h ? ' class="ist-breit"' : ""}><button type="button" data-i="${i}" aria-haspopup="dialog">${BILD_LADEN(r, k < 2)}<span class="titel">${r.titel}</span><span class="ort">${r.ort}</span></button></li>`).join("");
  };
  filter.innerHTML = Object.entries(KATEGORIEN).map(([k, n], i) => `<button type="button" data-kat="${k}" aria-pressed="${i === 0}">${n}</button>`).join("");
  filter.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    filter.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    zeichne(b.dataset.kat);
  });
  zeichne("alle");

  liste.addEventListener("click", e => {
    const b = e.target.closest("button[data-i]"); if (!b || !dlg?.showModal) return;
    const r = REFERENZEN[+b.dataset.i];
    dlg.querySelector("[data-gross]").innerHTML = `<picture><source type="image/avif" srcset="${quelle(r, r.w)}.avif"><img src="${quelle(r, 800)}.jpg" alt="${r.alt}" width="${r.w}" height="${r.h}"></picture>`;
    dlg.querySelector("[data-titel]").textContent = `${r.titel} – ${r.ort}`;
    dlg.showModal(); dlg.querySelector("button[data-zu]").focus();
    dlg.dataset.von = b.dataset.i;
  });
  dlg?.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-zu]")) dlg.close(); });
  dlg?.addEventListener("close", () => liste.querySelector(`button[data-i="${dlg.dataset.von}"]`)?.focus());
}
