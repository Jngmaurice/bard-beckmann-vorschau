/* Werkzeug „Bauteil-Wähler“: Bauteil wählen → Linienzeichnung, Möglichkeiten, was fürs Angebot gebraucht wird,
   Referenzfoto – und der Weg in die vorausgefüllte Anfrage (kontakt.html?bauteil=…#anfrage). */
import { BAUTEILE } from "./inhalte.js";

const AKK = { treppe: "eine Treppe", gelaender: "ein Geländer", balkon: "einen Balkon", buehne: "eine Bühne", tor: "Tor oder Tür", sonder: "eine Sonderkonstruktion" };
const KURZ = { treppe: "Treppe", gelaender: "Geländer", balkon: "Balkon", buehne: "Bühne", tor: "Tor oder Tür", sonder: "Sonderbau" };

// Linienzeichnungen (viewBox 0 0 400 300), Maßlinien in Klasse "mass"
const ZEICHNUNG = {
  treppe: `<polyline points="40,250 40,250 ${Array.from({ length: 10 }, (_, i) => `${60 + i * 26},${250 - i * 18} ${86 + i * 26},${250 - i * 18} ${86 + i * 26},${232 - i * 18}`).join(" ")} 330,70"/><line x1="40" y1="262" x2="330" y2="82"/><line x1="40" y1="250" x2="40" y2="262"/><line x1="330" y1="70" x2="360" y2="70"/><line x1="60" y1="190" x2="330" y2="22"/><line x1="60" y1="190" x2="60" y2="240"/><line x1="195" y1="106" x2="195" y2="157"/><line x1="330" y1="22" x2="330" y2="70"/><line class="mass" x1="372" y1="70" x2="372" y2="250"/><line class="mass" x1="365" y1="250" x2="379" y2="250"/><line class="mass" x1="365" y1="70" x2="379" y2="70"/><text x="300" y="165">Geschoss&#173;höhe</text><line class="mass" x1="40" y1="285" x2="330" y2="285"/><text x="150" y="280">Lauflänge</text>`,
  gelaender: `<line x1="20" y1="230" x2="380" y2="230"/>${[40, 130, 220, 310].map(x => `<line x1="${x}" y1="230" x2="${x}" y2="90"/>`).join("")}<line x1="30" y1="90" x2="370" y2="90"/><line x1="40" y1="150" x2="310" y2="150"/>${Array.from({ length: 27 }, (_, i) => `<line x1="${50 + i * 10}" y1="98" x2="${50 + i * 10}" y2="142"/>`).join("")}<line class="mass" x1="355" y1="90" x2="355" y2="230"/><line class="mass" x1="348" y1="90" x2="362" y2="90"/><text x="328" y="165">Höhe</text><line class="mass" x1="40" y1="262" x2="310" y2="262"/><text x="150" y="282">Länge</text>`,
  balkon: `<rect x="40" y="30" width="40" height="240"/><line x1="80" y1="170" x2="330" y2="170"/><line x1="80" y1="185" x2="330" y2="185"/><line x1="330" y1="170" x2="330" y2="185"/><line x1="80" y1="185" x2="200" y2="250"/><line x1="200" y1="250" x2="80" y2="250"/><line x1="320" y1="170" x2="320" y2="80"/><line x1="90" y1="80" x2="330" y2="80"/>${Array.from({ length: 11 }, (_, i) => `<line x1="${110 + i * 20}" y1="88" x2="${110 + i * 20}" y2="162"/>`).join("")}<line class="mass" x1="80" y1="215" x2="330" y2="215"/><text x="230" y="208">Auskragung</text>`,
  buehne: `<line x1="20" y1="260" x2="380" y2="260"/><rect x="40" y="130" width="220" height="16"/>${[50, 150, 250].map(x => `<line x1="${x}" y1="146" x2="${x}" y2="260"/><line x1="${x - 8}" y1="260" x2="${x + 8}" y2="260"/>`).join("")}<line x1="50" y1="150" x2="150" y2="255"/><line x1="150" y1="150" x2="50" y2="255"/><line x1="40" y1="70" x2="260" y2="70"/>${[40, 113, 186, 260].map(x => `<line x1="${x}" y1="70" x2="${x}" y2="130"/>`).join("")}<line x1="40" y1="100" x2="260" y2="100"/><polyline points="260,146 ${Array.from({ length: 6 }, (_, i) => `${260 + i * 18},${146 + i * 19} ${278 + i * 18},${146 + i * 19}`).join(" ")} 368,260"/><line class="mass" x1="16" y1="130" x2="16" y2="260"/><text x="22" y="200">OK</text>`,
  tor: `<rect x="70" y="40" width="260" height="220"/><rect x="82" y="52" width="236" height="208"/>${[104, 156, 208].map(y => `<line x1="82" y1="${y}" x2="318" y2="${y}"/>`).join("")}<line x1="40" y1="260" x2="360" y2="260"/><line class="mass" x1="82" y1="282" x2="318" y2="282"/><text x="160" y="277">Breite</text><line class="mass" x1="350" y1="52" x2="350" y2="260"/><text x="356" y="160">Höhe</text>`,
  sonder: `<path d="M60 70h120M60 82h120M114 82v116M60 198h120M60 210h120M60 70v12M180 70v12M60 198v12M180 198v12"/><rect x="220" y="90" width="140" height="90"/><line x1="220" y1="180" x2="200" y2="250"/><line x1="360" y1="180" x2="380" y2="250"/><line x1="190" y1="250" x2="390" y2="250"/><line x1="235" y1="105" x2="345" y2="165"/><line class="mass" x1="60" y1="240" x2="180" y2="240"/><text x="98" y="262">Profil</text>`,
};

const box = document.querySelector("[data-werkzeug]");
if (box) {
  const ziel = box.querySelector("[data-ergebnis]");
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("quick");
  const bild = f => f ? `<figure class="bild"><picture><source type="image/avif" srcset="assets/img/${f.stamm}-480.avif 480w, assets/img/${f.stamm}-800.avif 800w" sizes="(min-width: 64em) 22rem, 90vw"><img src="assets/img/${f.stamm}-480.jpg" alt="${f.alt}" width="${f.w}" height="${f.h}" loading="lazy" decoding="async" style="aspect-ratio:4/3;object-fit:cover"></picture><figcaption>${f.ort}</figcaption></figure>` : `<p class="klein leise">Fotos eigener Tor- und Türanlagen folgen.</p>`;
  const zeige = (key, zeichnen) => {
    const b = BAUTEILE[key];
    ziel.innerHTML = `
      <div>
        <div class="waehler__zeichnung${zeichnen && !ruhig ? " zieht" : ""}"><svg viewBox="0 0 400 300" role="img" aria-label="Linienzeichnung: ${b.name}">${ZEICHNUNG[key]}</svg></div>
        <div style="margin-top:var(--space-5)">${bild(b.foto)}</div>
      </div>
      <div style="display:grid;gap:var(--space-5);align-content:start">
        <h3>${b.mehrzahl} nach Maß</h3>
        <p>${b.satz}</p>
        <div class="waehler__spalten">
          <div><h4>Möglich</h4><ul class="haken">${b.optionen.map(o => `<li>${o}</li>`).join("")}</ul></div>
          <div><h4>Fürs Angebot hilfreich</h4><ul class="haken">${b.brauchen.map(o => `<li>${o}</li>`).join("")}</ul></div>
        </div>
        <div>
          <a class="knopf" href="kontakt.html?bauteil=${key}#anfrage" data-primaer data-cta="werkzeug-anfrage">${KURZ[key]} anfragen</a>
          <p class="reibung">Die Anfrage ist unverbindlich. Fehlende Angaben klären wir mit Ihnen.</p>
        </div>
      </div>`;
  };
  box.addEventListener("change", e => { if (e.target.name === "bauteil-wahl") zeige(e.target.value, true); });
  const start = box.querySelector("input[name=bauteil-wahl]:checked");
  zeige(start ? start.value : "treppe", false);
}
