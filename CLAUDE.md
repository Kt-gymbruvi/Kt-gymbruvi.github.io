# Startseite kt-gymbruvi.github.io – Projektregeln

Öffentliche Startseite „Lehrraum“ einer Lehrkraft (Biologie/Sport, Gymnasium Bruchhausen-Vilsen):
Übersicht der Unterrichtsplattform (ohne Seitenleiste: grüne Karte, Meine Klassen, Kacheln, Docks für Werkzeuge und Links), Suche und zwei Fassungen: angemeldete Lehrkräfte sehen
alles (Tafel, Meine Klassen), ohne Anmeldung gibt es Mitmachen per PIN, Quizzo, Klassenfunk,
Lernangebote (übernommene Claude-Artefakte) und Werkzeuge.
Stand und offene Aufgaben: `docs/PROJECT-STATUS.md`, Entscheidungen: `docs/DECISIONS.md` – beide nach größeren
Änderungen aktualisieren. Ausbau zur Unterrichtsplattform (Tafel, Klassen, Unterrichtseinheiten):
`docs/IMPLEMENTATION_ROADMAP.md`, `docs/ARCHITECTURE.md`; die Lehrkraft-App entsteht als eigenes Repo `Lehrraum`.

## Architektur
- Reines HTML/CSS/JavaScript ohne Build-Schritt und ohne npm-Abhängigkeiten. Was im Repo liegt, wird so ausgeliefert.
- Hosting: GitHub Pages, Repository `Kt-gymbruvi/Kt-gymbruvi.github.io`, „Deploy from a branch“ (`main`, Root). `.nojekyll` vorhanden.
- Gleiche Herkunft (Origin) wie Quizzo (`/Quizzo/`) und Klassenfunk (`/Klassenfunk/`) – diese sind eigene Repos und werden hier nie geändert.
- Inhalte der Startseite: `js/inhalte.js` (`SEITE`, `NAVIGATION` = Seitenleiste, `MITMACHEN`, `LINKS` = Kacheln, `KLASSEN`, `WERKZEUGE`, `MATERIALIEN`; `nur: 'lehrkraft'` zeigt einen Eintrag nur angemeldet), gezeichnet von `js/app.js`, Aussehen `startseite.css`.
- Gemeinsame Gestaltung ohne Build in `gemeinsam/`: `tokens.css` (Dunkelgrün/Orange aus dem Logo, hell/dunkel, Bereichsfarben, Maße), `grundlage.css` (Seitengerüst mit Kopfzeile, Seitenleiste, Suche, Konto; Knöpfe, Fenster), `logo.png`/`logo-klein.png`, `symbole.js` (eigene SVG-Symbole, `LehrraumSymbol(name)`), `design.js` (Umschalter hell/dunkel, im `<head>` laden), `klassen.js` (liest die Klassen der Lehrkraft aus dem IndexedDB-Speicher der Lehrraum-App auf dem Gerät, nur lesend), `sitzung.js` (gemeinsame Anmeldung der Lehrkraft: liest, erneuert mit dem Erneuerungstoken und schreibt die Supabase-Sitzung zurück, damit morgens nicht die Gastfassung erscheint), `stundenplan.js` (Stundenpläne aus dem Notenbuch-Auszug „namen“, Version 1 und 2 mit „gültig ab“: welche Klasse gerade läuft, in „Meine Klassen“ dunkelgrün), `tafelablage.js` (legt eine Tabelle in die Ablage der Tafel – einziger Schreibzugriff auf den Speicher der Lehrraum-App; genutzt von der Stoppuhr, Knopf „Auf die Tafel“), `themen.js` (Thema der Stunde: liest die Vorschau `startseite:themen`, die die Lehrraum-App in ihr Lager `einstellungen` legt, nur lesend; Zeile in der grünen Karte statt „Bereit für die nächste Stunde?“: laufende, nächste heute oder – abends – nächste an einem späteren Tag), `schluesselbund.js` (gemeinsamer Schlüsselbund mit Tafel und Notenbuch: Notenbuch-Passwort einmal je Gerät nach der Anmeldung, nur als nicht exportierbarer Schlüssel; Abmelden löscht ihn).
- Werkzeuge: `werkzeuge/<ordner>/index.html`, gemeinsames Aussehen `gemeinsam/` + `werkzeuge/werkzeug.css`, Kopfzeile ergänzt von `werkzeuge/werkzeug.js` (Pfeil, Umschalter hell/dunkel).
- Lernangebote: `lernen/<ordner>/index.html`, Liste in `lernen/angebote.js` (Fach › Jahrgang › Thema), Übersicht `lernen/index.html` + `lernen/lernen.js`.
- Getrennte Lernseite `https://lehrraum-lernwelt.github.io/` (eigenes Repo, lokal `../Lehrraum-Trennung/lernseite`): Umgezogene Angebote und alle Spiele (`vertretung/<spiel>/`, `spielen/`) sind hier nur noch Weiterleitungsseiten mit `lernen/weiterleitung.js` – nicht löschen, Inhalte nur dort ändern. Einträge in `lernen/angebote.js` und `vertretung/angebote.js` bleiben hier.
- Lernwelten (Unterrichtsreihen als erkundbare Karte mit Orten, Fähigkeiten und Sperren): gemeinsamer Spieler `lernen/welt/` (`spieler.js`, `welt.css`), jede Welt als Daten in `lernen/<ordner>/welt.js`; vor dem Veröffentlichen `node lernen/welt/pruefen-welt.mjs` (muss „Keine Fehler gefunden“ melden). Konzept: `docs/KONZEPT-LERNWELTEN.md`.
- Ordnung der Lernangebote (Titel, Text, Fach, Stufen, Thema, Reihenfolge, sichtbar) kann die angemeldete Lehrkraft unter `lernen/#bearbeiten` ändern; gespeichert in der Quizzo-Supabase-Tabelle `lernangebote` (Migration 009 im Quizzo-Repo), Zugriff über REST in `lernen/datenbank.js`. Ohne Datenbank gilt `angebote.js`. Ein Angebot erscheint nur, wenn es in `angebote.js` steht (Dateien müssen existieren).
- Lehrkraft-Hinweise in Lernangeboten (Erwartungshorizonte, „Für Lehrkräfte“) nur mit Anmeldung: als `<details class="teacher">` oder mit `data-lehrkraft` auszeichnen; `lernen/lehrkraft.js` (von `lernen/werkzeug/stil.mjs` eingesetzt) und `lernen/lernstil.css` blenden sie für Gäste aus. Nur Sichtschutz – keine Prüfungslösungen hineinschreiben.

## Konventionen
- Oberfläche, Bezeichner, Kommentare und Commit-Nachrichten auf Deutsch.
- Ordnernamen klein, ohne Umlaute/Leerzeichen (`a-z0-9-`).
- Design: Dunkelgrün (`#0f5c47`) und Orange (`#ff8a14`) aus dem Lehrraum-Logo (seit 20.11.2026; davor Dunkelblau/Türkis – die Token-Namen `--navy`/`--tuerkis` stammen noch daher und meinen heute Grün/Orange), helle Arbeitsflächen, heller und dunkler Modus – Werte nur aus `gemeinsam/tokens.css`, keine festen Farben in Seiten. Quizzo und Klassenfunk behalten ihre eigenen Farben. Symbole aus `gemeinsam/symbole.js` statt Emojis.
- Vorbild für das Aussehen ist die Tafel (ruhig wie bei Apple): Systemschrift, weiße Flächen mit Haarlinie, Glasleisten, Pillenknöpfe; Bausteine dafür in `gemeinsam/grundlage.css`. Startseite, Lernübersicht (`lernen/lernen.css`), Werkzeuge und Impressum nutzen sie.
- Werkzeuge mit Glas-Kopfzeile „‹ Startseite“, Lernangebote mit Leiste „‹ Lernangebote“ aus `lernen/werkzeug/leiste.mjs` (Aussehen dort ändern, dann `node lernen/werkzeug/leiste.mjs` erneuert sie in allen Angeboten). Aus der Tafel geöffnet (`?tafel=…`) wird der erste Verweis `../` zu „‹ Tafel“ – auch in Angeboten mit eigener Kopfzeile; neue Angebote mit eigener Kopfzeile danach einmal mit `node lernen/werkzeug/leiste.mjs` versehen.
- Navigationspunkte ohne `adresse` sind noch nicht gebaute Bereiche („folgt“); nie auf eine Seite verlinken, die es nicht gibt.
- Handy (Hochformat), iPad und Beamer müssen funktionieren. Startseite kompakt halten: auf dem iPad quer (1180 × 820) passt alles ohne Scrollen; Kacheln, Klassen und Docks stehen nebeneinander, nicht untereinander.
- Claude-Artefakt übernehmen: `node lernen/werkzeug/uebernehmen.mjs <datei.html> <ordner>` (lokale Schriften, Leiste, Prüfung), danach `node lernen/werkzeug/stil.mjs <ordner>` (Stil und Lehrkraft-Prüfung), dann Eintrag in `lernen/angebote.js`. Anleitung: `werkzeuge/ANLEITUNG.md`.
- Wird ein Werkzeug/Angebot verschoben: alte Adresse als Weiterleitungsseite stehen lassen (QR-Codes, Lesezeichen).

## Datenschutz und Sicherheit
- Alles ist öffentlich: keine Schülerdaten, Noten, Prüfungslösungen, keine Scans aus Schulbüchern.
- Nichts von fremden Servern laden (Schriften, Bibliotheken wie `qrcode.min.js`, `three.min.js` liegen im Repo).
- Keine KI-Aufrufe, keine API-Schlüssel. Einzige Server-Verbindung: Supabase (Frankfurt) in `lernen/datenbank.js`, nur mit dem öffentlichen publishable-Schlüssel. Die verschlüsselten Tresore (`lr_tresore`) liest die Startseite nur, um das Notenbuch-Passwort zu prüfen, und aus dem Auszug „namen“ nur den Stundenplan (`gemeinsam/stundenplan.js`, für die Hervorhebung der laufenden Klasse; die Namen darin werden verworfen, nichts gespeichert oder gesendet). Das Notenbuch selbst (Art `notenbuch`) wird nie entschlüsselt.
- Namen von Klassen: `gemeinsam/klassen.js` liefert sie nur auf ausdrückliche Anfrage (`mitNamen`) und nur „Gruppen & Zufall“ und die „Stoppuhr für Läufe“ nutzen das (angemeldet, lokal gelesen, nie gesendet, nie in `localStorage`; die Stoppuhr legt während eines Laufs nur Kennungen in `sessionStorage`).
- `localStorage` nur für Einstellungen/Listen auf dem Gerät (`lehrraum-design`); nichts davon an Server schicken. Ausnahme: die Anmeldung der Lehrkraft (Supabase-Sitzung, gemeinsam mit Quizzo, Klassenfunk und der Tafel). Außerdem der Fortschritt in Lernwelten (besuchte Orte, Fähigkeiten, Tagebuch) auf dem Schülergerät – ohne Namen, nie gesendet (`docs/KONZEPT-LERNWELTEN.md`).
- Impressum/Datenschutz: `impressum.html` (verweist auf die Schule, enthält Abschnitte zu Quizzo und Klassenfunk).

## Arbeitsweise
- Vor dem Veröffentlichen prüfen: `node werkzeuge/pruefen.mjs` (Quelltext der Werkzeuge) bzw. `node werkzeuge/pruefen.mjs <datei>`; muss „Keine Probleme gefunden“ melden. Zusätzlich `node werkzeuge/darstellung.mjs` (alle Seiten im echten Chrome/Edge: seitlicher Überlauf, Textkontrast, Konsolenfehler bei 375 und 768 px, hell und dunkel; dauert einige Minuten; einzelne Seite: `node werkzeuge/darstellung.mjs lernen/blut`); muss „Keine Fehler gefunden“ melden. Es gibt keine weiteren automatischen Tests.
- Lokal ansehen: `index.html` öffnen oder Vite-Vorschau (`.claude/launch.json`, Eintrag „startseite“, Port 5180; nutzt das Vite aus `../Quizzo`). Neues immer hell und dunkel sowie in Handy- und Beamerbreite ansehen.
- `main` ist der veröffentlichte Stand (jeder Push auf `main` geht sofort live). Größere Umbauten auf einem eigenen Zweig vorbereiten und erst nach Zustimmung in `main` übernehmen.
- Alle Anwendungen der Plattform verweisen auf `https://kt-gymbruvi.github.io/` als Startseite; diese Adresse darf sich nicht ändern.
- Nichts veröffentlichen (Push auf `main`) und nichts löschen ohne ausdrückliche Zustimmung der Lehrkraft.
