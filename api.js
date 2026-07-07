/* ============================================================
   api.js – Verbindung zum Google Apps Script Backend
   helferboerse.ch

   Das Backend ist eine Google Apps Script Web-App, welche die
   Inserate in einem Google Sheet speichert. Was genau im
   Apps Script stehen muss, ist in appscript.md beschrieben.

   1. Apps Script gemäss appscript.md erstellen und deployen
   2. Die Web-App-URL unten bei API_URL eintragen
   ============================================================ */

// TODO: Nach dem Deployment die URL der Apps Script Web-App eintragen,
// z. B. "https://script.google.com/macros/s/AKfycb.../exec"
const API_URL = "";

/**
 * Lädt alle freigegebenen Inserate vom Backend.
 * Erwartete Antwort: { ok: true, entries: [ { ... }, ... ] }
 * Solange API_URL leer ist, werden Demo-Inserate angezeigt.
 */
async function apiFetchEntries() {
  if (!API_URL) {
    console.warn("api.js: API_URL ist noch nicht gesetzt – es werden Demo-Inserate angezeigt.");
    return DEMO_EINTRAEGE;
  }
  const response = await fetch(API_URL + "?action=list");
  if (!response.ok) {
    throw new Error("Inserate konnten nicht geladen werden (HTTP " + response.status + ")");
  }
  const data = await response.json();
  if (!data.ok || !Array.isArray(data.entries)) {
    throw new Error("Unerwartete Antwort vom Backend");
  }
  return data.entries;
}

/**
 * Sendet ein neues Inserat an das Backend.
 * Wichtig: Content-Type "text/plain" verhindert den CORS-Preflight,
 * den Google Apps Script nicht beantworten kann.
 * Erwartete Antwort: { ok: true } oder { ok: false, error: "..." }
 */
async function apiCreateEntry(entry) {
  if (!API_URL) {
    console.warn("api.js: API_URL ist noch nicht gesetzt – das Inserat wird nur lokal angezeigt.");
    return { ok: true, demo: true };
  }
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "create", entry: entry })
  });
  if (!response.ok) {
    throw new Error("Inserat konnte nicht gespeichert werden (HTTP " + response.status + ")");
  }
  return response.json();
}

/* ------------------------------------------------------------
   Demo-Inserate: werden nur angezeigt, solange API_URL leer ist.
   Sobald das Backend angeschlossen ist, kommen die Karten aus
   dem Google Sheet.
   ------------------------------------------------------------ */
const DEMO_EINTRAEGE = [
  {
    id: "demo-1",
    typ: "einsatz",
    titel: "10 Helfende für die Festwirtschaft am Dorffest gesucht",
    organisation: "Turnverein Musterlingen",
    einsatzart: "Festwirtschaft & Service",
    datum: "5.–7. September 2026",
    ort: "Musterlingen AG",
    anzahl: "10",
    bestaetigung: "Ja, wird ausgestellt",
    entschaedigung: "Helferfest + Verpflegung inklusive",
    beschreibung: "Service, Buffet und Kasse in Schichten à 4 Stunden. Ideal ab 15 Jahren, Einführung vor Ort. Gute Stimmung garantiert – das halbe Dorf ist auf den Beinen.",
    name: "Peter M. (OK Dorffest)",
    email: "peter.demo@example.com",
    telefon: "079 000 00 05",
    erstellt: "2026-06-27"
  },
  {
    id: "demo-2",
    typ: "einsatz",
    titel: "Auf- und Abbau fürs Open-Air-Kino – kräftige Hände gesucht",
    organisation: "Kulturverein Sommerlicht",
    einsatzart: "Auf- & Abbau",
    datum: "24. Juli und 3. August 2026",
    ort: "Brugg AG",
    anzahl: "6",
    bestaetigung: "Ja, wird ausgestellt",
    entschaedigung: "50 CHF pro Einsatztag",
    beschreibung: "Leinwand, Bestuhlung und Barzelt aufstellen bzw. abbauen. Jeweils 8–12 Uhr. Znüni gibt's von uns, Muskelkater von alleine.",
    name: "Sandra L.",
    email: "sandra.demo@example.com",
    telefon: "",
    erstellt: "2026-07-01"
  },
  {
    id: "demo-3",
    typ: "einsatz",
    titel: "Digital-Hilfe: Jugendliche erklären Senioren das Smartphone",
    organisation: "Quartierverein Rosengarten",
    einsatzart: "Digital-Hilfe für Senioren",
    datum: "laufend, jeden ersten Samstag im Monat",
    ort: "Aarau AG",
    anzahl: "4",
    bestaetigung: "Ja, wird ausgestellt",
    entschaedigung: "keine – aber Kaffee, Kuchen und sehr dankbare Gesichter",
    beschreibung: "Im Quartiertreff hilfst du Seniorinnen und Senioren bei WhatsApp, E-Mail und Fotos. Geduld ist wichtiger als Technikwissen.",
    name: "Ruth B.",
    email: "ruth.demo@example.com",
    telefon: "062 000 00 06",
    erstellt: "2026-07-03"
  },
  {
    id: "demo-4",
    typ: "helfer",
    titel: "Motivierter Schüler (16) hilft bei Anlässen und im Sport",
    einsatzart: "Trainerassistenz & Sport",
    verfuegbarkeit: "Wochenenden und Sommerferien",
    ort: "Region Baden AG",
    alter: "16",
    beschreibung: "Ich spiele selbst Unihockey und helfe gerne bei Trainings mit Kindern oder an Turnieren – Aufbau, Zeitmessung, Betreuung. Zuverlässig und pünktlich.",
    name: "David K.",
    email: "david.demo@example.com",
    telefon: "",
    erstellt: "2026-06-30"
  },
  {
    id: "demo-5",
    typ: "helfer",
    titel: "Zwei Freundinnen (15) packen an Festen mit an",
    einsatzart: "Festwirtschaft & Service",
    verfuegbarkeit: "Freitagabend und Wochenenden",
    ort: "Region Zürich Oberland",
    alter: "15",
    beschreibung: "Wir suchen Helfereinsätze am liebsten zu zweit: Service, Buffet, Kinderschminken – wir sind flexibel. Eine Helferbestätigung fürs Dossier wäre super.",
    name: "Livia & Nora",
    email: "livia.demo@example.com",
    telefon: "",
    erstellt: "2026-07-04"
  }
];
