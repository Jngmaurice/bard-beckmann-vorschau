/* Betriebsdaten – an EINER Stelle. Anzeige (Kopf, Fuß, Status) und JSON-LD lesen von hier.
   Quellen: bisherige Website bard-beckmann.de (Fuß, Kontakt, Fertigungstechnik, Historie), Stand 19.12.2026.
   Was nicht belegt ist, steht auf null und erscheint auf der Seite als Platzhalter. */
export const DATEN = {
  name: "Bard & Beckmann GmbH",
  kurz: "Bard & Beckmann",
  adresse: { strasse: "Auf Rodert 4", plz: "66636", ort: "Tholey", land: "DE", region: "Saarland" },
  // Route-Link (keine Karteneinbettung)
  route: "https://www.google.com/maps/dir/?api=1&destination=Bard%20%26%20Beckmann%20GmbH%2C%20Auf%20Rodert%204%2C%2066636%20Tholey",
  telefon: { anzeige: "06853 9134-0", link: "tel:+49685391340" },
  email: "info@bard-beckmann.de",
  gruendung: 2001,          // Website; Creditsafe nennt 2002 (Registereintrag?) – vom Kunden bestätigen lassen
  mitarbeiter: 25,
  // Bürozeiten / telefonische Erreichbarkeit: NICHT belegt -> null (Anzeige „Bürozeiten folgen“).
  // Format: Wochentag 0 = Sonntag … 6 = Samstag; Spannen über Mitternacht erlaubt ("22:00","02:00").
  zeiten: null,
  // Nur mit ?demo=1 sichtbar und überall als „Beispielzeiten“ gekennzeichnet. Vor dem Livegang löschen.
  beispielzeiten: { 1: [["07:00", "16:00"]], 2: [["07:00", "16:00"]], 3: [["07:00", "16:00"]], 4: [["07:00", "16:00"]], 5: [["07:00", "13:00"]] },
  antwortzeit: null,        // z. B. "innerhalb von zwei Werktagen" – nicht bestätigt
  whatsapp: null,           // nicht belegt -> nicht angeboten
  kanaele: [],              // keine eigenen Social-Media-Kanäle gefunden
  geo: null,                // Koordinaten nicht belegt
  domain: "https://www.DOMAIN-FOLGT.de",
};
