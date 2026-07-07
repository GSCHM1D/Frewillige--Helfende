# helferboerse.ch

Die kostenlose **Freiwilligen- und Helfer-Börse** für Vereine, Anlässe und
Jugendliche in der Schweiz – von Schülern für Schüler. Eine Schwesterplattform
von [holidayjob.ch](https://www.holidayjob.ch).

## Was die Plattform kann

- **Helfende finden** – Turnvereine, Musikfeste, Jugendtreffs, Quartierfeste
  und NGOs inserieren ihre Einsätze: Festwirtschaft, Auf-/Abbau,
  Trainerassistenz, Digital-Hilfe für Senioren u. v. m.
- **Einsätze finden** – Jugendliche sammeln Erfahrung, Vereinsleben und eine
  **Helferbestätigung fürs Bewerbungsdossier** (zählt bei Lehrstellen- und
  Studienbewerbungen!) – die Währung ist hier nicht (nur) Lohn
- **Filter:** Einsatzart, Helferbestätigung ja/nein, Entschädigung, Volltext
  (Ort, Verein, Anlass)
- **Ohne Login:** Jede*r kann ein Inserat erfassen; es erscheint als Karte in
  der passenden Rubrik, inklusive Kontaktangaben für die direkte
  Kontaktaufnahme.

## Aufbau

| Datei                      | Zweck                                                        |
| -------------------------- | ------------------------------------------------------------ |
| `index.html`               | Startseite: Page-Header, So funktioniert's, Suche/Filter, zwei Rubriken (Einsätze & Anlässe, Helferinnen & Helfer), Formular, Disclaimer |
| `about.html`               | Über uns (inkl. Abschnitt für Vereine)                       |
| `impressum.html`           | Impressum (Platzhalter ausfüllen)                            |
| `agb.html`                 | Allgemeine Geschäftsbedingungen (inkl. Pflichten der Organisationen) |
| `nutzungsbedingungen.html` | Nutzungsbedingungen (inkl. Jugendschutz & Helferbestätigung) |
| `datenschutz.html`         | Datenschutzerklärung                                         |
| `styles.css`               | Design (Struktur wie holidayjob.ch, Akzentfarbe Orange)      |
| `legal.css`                | Design der Rechtstexte (Impressum, AGB, Datenschutz, Über uns) |
| `app.js`                   | Laden, Filtern, Rendern der Karten, Formular-Logik           |
| `api.js`                   | Verbindung zum Google Apps Script Backend                    |
| `appscript.md`             | **Anleitung & Code fürs Backend** (Google Apps Script + Google Sheets) |
| `assets/`                  | Platzhalter für Logo und Favicon                             |

## Backend anschliessen

1. `appscript.md` folgen: Google Sheet anlegen, Apps Script einfügen, als Web-App deployen.
2. Die Web-App-URL in `api.js` bei `API_URL` eintragen.
3. Solange `API_URL` leer ist, zeigt die Seite Demo-Inserate an (Demo-Modus).

## Lokal testen

Einfach `index.html` im Browser öffnen – die Seite ist rein statisch.

## Vor dem Livegang

- Platzhalter in `impressum.html`, `about.html` und den Rechtsseiten ausfüllen
  (gelb markiert: `[so aussehende Stellen]`).
- Eigenes Logo/Favicon in `assets/` ersetzen.
