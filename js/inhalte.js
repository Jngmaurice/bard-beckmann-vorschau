/* Wechselnde Inhalte – hier in Minuten änderbar.
   REFERENZEN: Galerie auf referenzen.html (Reihenfolge = Anzeige). Neues Foto: Datei nach
   _unterlagen/material/kanaele/<name>.jpg legen, `perl tools/bilder.pl` ausführen, Eintrag hier ergänzen,
   Zeile in bildquellen.csv anlegen.
   BAUTEILE: Bauteil-Wähler (Startseite) und Anfrage (kontakt.html). Texte stammen aus den Leistungsseiten
   der bisherigen Website; nichts ergänzt, was dort nicht steht. */

export const BAUTEILE = {
  treppe: {
    name: "Treppe", mehrzahl: "Treppen", kurz: "Pos. 1",
    satz: "Innen oder außen, gerade, gewendelt oder als Fluchttreppe – in jeder Form und Dimension, nach den baurechtlichen Vorschriften.",
    optionen: ["Beläge: Gitterrost, Riffelblech, Holz oder Naturstein", "Geländer: Edelstahl, Glas oder Füllungen aus Blech", "Industrie-, Flucht- und Wendeltreppen"],
    brauchen: ["Geschosshöhe (Fertigfußboden zu Fertigfußboden)", "Verfügbare Grundfläche oder Lauflänge", "Innen oder außen, privat oder gewerblich"],
    foto: { stamm: "treppe-glas-badkreuznach", w: 908, h: 1210, alt: "Treppe mit Ganzglasgeländer, Handlauf aus Holz und Wangenverkleidung aus Edelstahl", ort: "Treppenanlage mit Ganzglasgeländer, Bad Kreuznach" },
  },
  gelaender: {
    name: "Geländer", mehrzahl: "Geländer", kurz: "Pos. 2",
    satz: "Treppen-, Balkon- und Innengeländer – aus Stahl, Edelstahl oder mit Glas, passend zum Gebäude.",
    optionen: ["Edelstahl, Stahl verzinkt oder beschichtet", "Glasgeländer und Ganzglasgeländer", "Handläufe aus Holz oder Edelstahl, auch beleuchtet"],
    brauchen: ["Laufmeter und Höhe", "Untergrund und Befestigung (Beton, Stahl, Holz)", "Fotos der Einbausituation"],
    foto: { stamm: "handlauf-licht-badkreuznach", w: 908, h: 1210, alt: "Beleuchteter Handlauf aus Edelstahl an einer weißen Wand im Treppenhaus", ort: "Beleuchteter Edelstahl-Handlauf, Bad Kreuznach" },
  },
  balkon: {
    name: "Balkon", mehrzahl: "Balkone", kurz: "Pos. 3",
    satz: "Vorgestellte oder angehängte Balkone mit tragfähiger Stahlunterkonstruktion – Geländer aus Edelstahl, Glas oder HPL-Platten.",
    optionen: ["Beläge aus Holz, Kunststoffpaneelen oder Blechprofilen", "Füllungen aus Glas, Lochblech oder HPL-Platten", "Rund- und Sonderformen, auch im Altbau"],
    brauchen: ["Anzahl und ungefähre Größe der Balkone", "Geschosse und Fassade (Neubau oder Bestand)", "Fotos oder Ansicht des Gebäudes"],
    foto: { stamm: "rundbalkon-frankfurt", w: 944, h: 708, alt: "Runder Stahlbalkon mit Stabgeländer und Holzbelag an einer hellen Altbaufassade", ort: "Rundbalkon, Altbau, Frankfurt" },
  },
  buehne: {
    name: "Bühne / Podest", mehrzahl: "Stahlbühnen", kurz: "Pos. 4",
    satz: "Stahlbühnen, Wartungsgänge und Podeste nach den jeweiligen Normen und Sicherheitsvorschriften.",
    optionen: ["Beläge: Gitterrost, Riffelblech", "Edelstahl für die Lebensmittelindustrie", "Mit Treppen, Geländern und Absturzsicherung"],
    brauchen: ["Fläche und Höhe", "Nutzlast oder Einsatzzweck", "Hallenplan oder Fotos"],
    foto: { stamm: "wartungsgang-saarlouis", w: 908, h: 1210, alt: "Langer Wartungsgang mit Gitterrost zwischen gelochten Fassadenpaneelen", ort: "Wartungsgang, Hotel, Saarlouis" },
  },
  tor: {
    name: "Tor / Tür", mehrzahl: "Tore und Türen", kurz: "Pos. 5",
    satz: "Tor- und Türanlagen von namhaften Systemherstellern, geliefert und montiert – bis zum Brandschutz.",
    optionen: ["Sektional-, Schnelllauf-, Roll-, Schiebe- und Drehtore", "Feuerschutztüren T30, T60, T90", "Panik- und Sicherheitstüren"],
    brauchen: ["Öffnungsmaße (Breite × Höhe)", "Einsatz: Halle, Garage, Technikraum, Fluchtweg", "Anforderungen an Brand- oder Einbruchschutz"],
    foto: null,
  },
  sonder: {
    name: "Sonderkonstruktion", mehrzahl: "Sonderkonstruktionen", kurz: "Pos. 6",
    satz: "Was es so noch nicht gibt: Maschinenunterkonstruktionen, Übergänge für Förderanlagen, Einhausungen, Trennwände.",
    optionen: ["Unterkonstruktionen für Maschinen und Bühnentechnik", "Einhausungen mit Streckmetall, Trapezblech, Sandwichelementen", "Sicherheitsrelevante Trennwände"],
    brauchen: ["Skizze, Plan oder Foto der Aufgabe", "Lasten und Abmessungen, soweit bekannt", "Gewünschter Zeitraum"],
    foto: { stamm: "buehne-unterkonstruktion-saarlouis", w: 908, h: 1210, alt: "Verschraubte Stahlunterkonstruktion aus Doppel-T-Trägern in einem Rohbauraum", ort: "Unterkonstruktion für eine Bühne, Saarlouis" },
  },
};

export const WERKSTOFFE = ["Stahl verzinkt", "Stahl beschichtet", "Edelstahl", "Cortenstahl", "mit Glas", "mit Holz", "noch offen"];
export const EINSATZ = { privat: "Privat (Haus, Wohnung)", gewerbe: "Gewerbe oder Industrie", oeffentlich: "Öffentlich (Kommune, Schule, Klinik)", architekt: "Für Architekten oder Bauunternehmen" };
export const ZEITRAUM = { bald: "So bald wie möglich", monate: "In den nächsten 1–3 Monaten", spaeter: "Später in diesem Jahr", offen: "Noch offen – erst einmal ein Preisrahmen" };

// kat: stahlbau | treppen | balkone | gelaender | sonder
// breit: true = Hochformat in der Galerie quer über 2 Spalten zeigen (Querformate sind es automatisch). Zusammen 6 breite Bilder ergeben volle Reihen.
export const REFERENZEN = [
  { stamm: "mensa-steg-corten", w: 944, h: 708, kat: "treppen", titel: "Fluchttreppen-Anlage aus Cortenstahl", ort: "Uni-Mensa, Saarbrücken", alt: "Steg mit Gitterrost zwischen Geländern und geschwungenen Wänden aus rostrotem Cortenstahl" },
  { stamm: "treppenauge-frankfurt", w: 908, h: 1210, kat: "gelaender", titel: "Gewendeltes Stahltreppengeländer", ort: "Altbau, Frankfurt", alt: "Blick von unten in ein Treppenauge mit geschwungenem dunklem Stahlgeländer" },
  { stamm: "wartungsgang-saarlouis", w: 908, h: 1210, kat: "stahlbau", titel: "Wartungsgang", ort: "Hotel, Saarlouis", alt: "Langer Wartungsgang mit Gitterrost zwischen gelochten Fassadenpaneelen" },
  { stamm: "rundbalkon-frankfurt", w: 944, h: 708, kat: "balkone", titel: "Rundbalkon", ort: "Altbau, Frankfurt", alt: "Runder Stahlbalkon mit Stabgeländer und Holzbelag an einer hellen Altbaufassade" },
  { stamm: "mensa-montage", w: 944, h: 708, kat: "stahlbau", titel: "Montage der Stahlkonstruktion", ort: "Uni-Mensa, Saarbrücken", alt: "Monteure richten in einer Baugrube eine gebogene Stahlkonstruktion aus, die am Kran hängt" },
  { stamm: "treppe-glas-badkreuznach", w: 908, h: 1210, kat: "treppen", titel: "Treppe mit Ganzglasgeländer und Edelstahl-Verkleidung", ort: "Bad Kreuznach", alt: "Treppe mit Ganzglasgeländer, Handlauf aus Holz und Wangenverkleidung aus Edelstahl" },
  { stamm: "buehne-unterkonstruktion-saarlouis", w: 908, h: 1210, kat: "sonder", titel: "Unterkonstruktion für eine Bühne", ort: "Saarlouis", alt: "Verschraubte Stahlunterkonstruktion aus Doppel-T-Trägern in einem Rohbauraum" },
  { stamm: "balkone-saarbruecken", w: 908, h: 1210, breit: true, kat: "balkone", titel: "Vorgestellte Stahlbalkone", ort: "Saarbrücken", alt: "Mehrgeschossige vorgestellte Stahlbalkone mit gelochten Brüstungsblechen an einem Wohnhaus" },
  { stamm: "streckmetall-frankfurt", w: 908, h: 1210, kat: "sonder", titel: "Einhausung Lüftungsanlage, Streckmetall", ort: "Frankfurt", alt: "Einhausung aus Streckmetall-Paneelen auf einem Kiesdach" },
  { stamm: "dach-frankfurt", w: 908, h: 1210, breit: true, kat: "sonder", titel: "Unterkonstruktion Einhausung Lüftungsanlage", ort: "Frankfurt", alt: "Verzinkte Geländer und Unterkonstruktion auf einem Flachdach, im Hintergrund Hochhäuser" },
  { stamm: "handlauf-licht-badkreuznach", w: 908, h: 1210, kat: "gelaender", titel: "Beleuchteter Edelstahl-Handlauf", ort: "Bad Kreuznach", alt: "Beleuchteter Handlauf aus Edelstahl an einer weißen Wand im Treppenhaus" },
  { stamm: "fluchttreppe-schule-saarbruecken", w: 944, h: 532, kat: "treppen", titel: "Fluchttreppenanlage", ort: "Schule, Saarbrücken", alt: "Verzinkte Fluchttreppe und Laubengang-Geländer an einem zweigeschossigen Schulgebäude" },
  { stamm: "mensa-corten-geruest", w: 908, h: 1210, kat: "stahlbau", titel: "Stahlkonstruktion aus Cortenstahl im Bau", ort: "Uni-Mensa, Saarbrücken", alt: "Hohe Wände aus Cortenstahl mit Querträgern, eingerüstet während der Montage" },
  { stamm: "gelaender-gitterrost-saarbruecken", w: 908, h: 1210, kat: "gelaender", titel: "Geländer und Gitterrost-Abdeckung", ort: "Saarbrücken", alt: "Verzinktes Geländer mit Tür und Gitterrost-Abdeckung vor einem Treppenaufgang" },
];
export const KATEGORIEN = { alle: "Alle", stahlbau: "Stahlbau", treppen: "Treppen", gelaender: "Geländer", balkone: "Balkone", sonder: "Sonderkonstruktionen" };

/* Referenzliste (Text) – laut bisheriger Website, Jahre nicht belegt */
export const PROJEKTLISTE = [
  ["Max-Planck-Institut, Kaiserslautern", "Treppenanlagen"],
  ["Forensische Klinik, Merzig", "Fassade und Stahlbauarbeiten"],
  ["Uni-Mensa, Saarbrücken", "Fluchttreppen aus Cortenstahl"],
  ["Europäischer Gerichtshof, Luxemburg", "Dolmetscherkabinen"],
  ["KfW-Bank, Frankfurt", "Geländer"],
  ["Wohn- und Geschäftshaus, Luxemburg", "Geländer, Trennwände"],
  ["Wohn- und Geschäftshaus, Bad Mondorf", "Treppenhaus- und Balkongeländer"],
  ["Bahnhof, Esch-sur-Alzette", "Fluchttreppe"],
];
