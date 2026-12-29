# Entscheidungen – Startseite kt-gymbruvi.github.io

Neue Entscheidungen oben anfügen: Datum, Entscheidung, Grund, verworfene Alternativen.

## 2026-12-29 – Sprungwurf-Check: Webseite statt App, Auswertung nach dem Wurf (Prototyp)
- **Webseite statt iPad-App:** braucht weder Mac noch Geräteverwaltung und passt zur Plattform. Verworfen: eigene App.
- **MediaPipe 0.10.35 statt der neuesten Fassung 1.5.0:** 1.5.0 sendet Nutzungszahlen an Google (`odml.pa.googleapis.com`). Vor jeder Aktualisierung prüfen (`erkennung/LIESMICH.md`).
- **Erst merken, dann rechnen:** Die letzten 3 Sekunden bleiben im Arbeitsspeicher und werden nach dem Tippen Bild für Bild ausgewertet. So gehen bei langsamen Geräten keine Bilder verloren, und es gibt eine Zeitlupe.
- **Nur ein Tipp je Versuch, keine Punkte und keine Note:** Die Grenzwerte sind ein fachlicher Vorschlag und nicht an echten Würfen geeicht. Unsichere Punkte heißen „unklar“, statt zu raten.

## 2026-12-29 – Lernangebote: Niveau, Lehrkraft-Teile, Farben (mit Zustimmung der Lehrkraft veröffentlicht)
- **Angebote mit zwei Niveaus starten mit dem niedrigeren** (Herzzyklus: Sek I, Gasaustausch: Basis). Grund: Die Übersicht führt sie unter Klasse 7; `#sek2` und eine gespeicherte Wahl gelten weiter.
- **Punktzahlen und Hinweise zum Einsatz gelten als Lehrkraft-Teil** und sind für Gäste ausgeblendet (`teacher`/`data-lehrkraft`).
- **Texte nennen die Farbe, die man sieht:** `lernstil.css` macht aus Gelb Orange und aus Blau Grün; Aufgabentexte wurden daran angepasst, nicht der Stil. Verworfen: Ausnahmen je Angebot im Stil.

## 2026-12-23 – Startseite holt Klassen nach dem Anmelden selbst (Meldung der Lehrkraft)
- **Ursache:** Seit Abmelden das Gerät leert, lagen nach dem Anmelden keine Klassen mehr dort; geholt wurden sie erst unter „Verwalten“.
- **Die Tafel-App läuft dafür kurz unsichtbar mit** (iframe `/Lehrraum/#/holen`) und meldet nur „klassen“/„fertig“/„fehler“. Verworfen: Entschlüsseln und Zusammenführen auf der Startseite nachbauen (doppelter Code, Gefahr für Daten); bei jedem Öffnen laden (kostet Zeit, nur nötig ohne Klassen und nach der Passworteingabe).
- Ohne Passwort steht dort „Deine Klassen sind noch gesperrt“ mit Knopf statt „Noch keine Klassen“.

## 2026-12-23 – Jedes Lehrkraft-Konto hat auf dem Gerät einen eigenen Speicher (Zustimmung der Lehrkraft)
- **Grund:** Am selben PC sah eine zweite Lehrkraft Klassen und Namen der ersten, und der Abgleich mischte die Konten. Einzelheiten in den DECISIONS von `Lehrraum` und `Notenbuch`.
- `gemeinsam/konto.js` nennt die Datenbank des angemeldeten Kontos; ohne Anmeldung liest die Startseite nichts. Bewusst doppelt zu `konto.ts` der Lehrraum-App (kein gemeinsamer Build), wie beim Schlüsselbund.
- **Abmelden führt über die Tafel-App** (`/Lehrraum/#/abmelden`): Nur sie kann prüfen, ob alles auf dem Server liegt. Ist sie nicht erreichbar, wird hier abgemeldet und nichts gelöscht.
- „Gruppen & Zufall“ merkt Namen je Konto und lädt bei einem Kontowechsel neu. Die Stoppuhr nicht, damit ein laufender Lauf nicht abbricht.

## 2026-12-22 – Lernangebote auf eigener Adresse (lehrraum-lernwelt.github.io)
- **Grund:** Alles unter einer Adresse teilt sich den Browserspeicher. Ein Fehler in einem Lernangebot oder Spiel könnte Anmeldung, Klassen und Notenbuch lesen. Vor dem Teilen mit Kolleg:innen soll das getrennt sein.
- **Die Lernangebote ziehen um, nicht Tafel und Notenbuch:** Umgekehrt müssten Daten auf jedem Gerät umziehen. So bleiben alle Daten, und alte Adressen leiten weiter.
- **Zweite GitHub-Organisation statt eigener Domain:** kostenlos; `github.io`-Namen gelten im Browser als getrennte Seiten.
- **Lehrkraft-Hinweise über `lehrkraft=1` in der Adresse**, sofort wieder entfernt: nur Sichtschutz wie bisher, nie das Token.
- **Schrittweise:** zuerst fünf Angebote, dann die übrigen.
- **Acht Angebote bleiben auf der Startseite** (Liste in `PROJECT-STATUS.md`): Sie speichern Namen, Planungen oder eigene Arbeit der Lehrkraft auf dem Gerät. Umziehen erst, wenn Gespeichertes mitgenommen werden kann.
- **Spiele und Spielraum ziehen zusammen um**, die Übersicht `vertretung/` bleibt: Lobby und Spiele tauschen Angaben über `sessionStorage` aus und brauchen dieselbe Adresse; die Liste lädt auch die Suche der Startseite. Spiele bekommen kein `lehrkraft=1`, sie haben keine Lehrkraft-Hinweise.

## 2026-12-22 – Lernangebote: Fachfarben mit eigenen Namen, plastische Organzeichnungen
- **Fachfarben bekommen eigene Variablennamen** (`--blutblau`, `--mutter`, `--buehne`): `lernstil.css` überschreibt allgemeine Namen wie `--blue`, `--mat`, `--stage`. Dadurch war sauerstoffarmes Blut grün und das mütterliche Chromosom fast unsichtbar. Verworfen: die Namen aus `lernstil.css` entfernen – andere Angebote brauchen sie.
- **Organe in natürlichen Farben statt Grün/Violett:** besser erkennbar; Hilfsorgane sind an violetter Schrift und in der Legende erkennbar. Nicht mehr Beschriftungen als vorher.
- **Kopf von der Seite, Rumpf von vorn** (übliche Lehrbuchdarstellung), auf der Seite als Vereinfachung genannt.

## 2026-12-22 – Krawall-Karts online: direkt von Gerät zu Gerät, Server nur als Ausweichweg
- **Direktverbindung (WebRTC) zuerst:** Ein Rennspiel braucht viele Stände je Sekunde. Der Gratis-Tarif von Supabase erlaubt 100 Echtzeit-Nachrichten je Sekunde und 2 Mio. im Monat für alle Anwendungen zusammen; ein Rennen mit sechs Personen und 20 Ständen je Sekunde läge bei 720 je Sekunde und würde auch Quizzo und Klassenfunk stören (Supabase trennt dann Verbindungen).
- **Ausweichweg mit festem Budget** (70 Nachrichten je Sekunde für alle Rennen einer Lobby): bleibt unter der Grenze, die anderen Karts ruckeln dafür. Mehrere Lobbys gleichzeitig wissen nichts voneinander.
- **Kein Vermittlungsserver (STUN/TURN):** wäre ein fremder Server. Folge: direkt geht es nur im selben Netz.
- **Jedes Gerät rechnet sein eigenes Kart**, statt alles auf dem Gerät des Anbieters: Lenken fühlt sich sofort an. Schummeln wäre möglich, ist für ein Vertretungsspiel unwichtig.
- **Computergegner wählt der Anbieter im Spiel**, nicht in der Lobby (dort würden sie Plätze belegen).

## 2026-12-08 – Feinschliff nach den Apple-Skills (apple-design, apple-motion)
- **Grüne Karte in beiden Modi Dunkelgrün** (`var(--navy)` statt `--kopf`): Im dunklen Modus war sie fast so dunkel wie die Seite und verlor ihr Erkennungszeichen.
- **Hell/dunkel blendet über** (View Transitions in `gemeinsam/design.js`, Standard-Überblendung des Browsers): Der schlagartige Wechsel blendet am Beamer den Raum. Nicht bei „Bewegung reduzieren“; Browser ohne die Funktion schalten wie bisher.
- **Fenster erscheinen weich** (Einblenden + Vergrößern von 96 %, auf demselben Weg zurück; `@starting-style` in `grundlage.css`). Verworfen fürs Erste: Fenster vom auslösenden Knopf aus wachsen lassen (braucht Skript je Fenster).
- **Neues Token `--glas-filter`** in `tokens.css`; bei „Transparenz reduzieren“ und „Kontrast erhöhen“ wird Glas zur festen Fläche, bei „Kontrast erhöhen“ zusätzlich kräftige Ränder und kein blasser Nebentext. Tafel und Notenbuch (eigene Kopien der Tokens) ziehen bei Gelegenheit nach.
- **Impressum als Textlink im Fuß** statt Schild-Symbol im Kopf: Das Symbol war ohne Beschriftung nicht verständlich.
- Bewusst beibehalten, obwohl Apple es anders empfiehlt: eigener Umschalter hell/dunkel (für den Beamer nötig), Glas-Docks und QR-Symbole auf den Kacheln.

## 2026-12-08 – Evidenzlabor Klima: echte Studien, ausgedachte Modelldaten nur beschriftet
- **Fall Nordsee** (Plankton → Sandaal → Seevögel) als Kern, weil es dort Langzeitstudien auf allen Ebenen gibt, die sich teils widersprechen – gut für evidenzbasiertes Diskutieren. Vergleichsfall an Land (CO₂ und Blattqualität, Trauerschnäpper).
- **Keine erfundenen Messwerte:** Zahlen nur, wenn sie in den Zusammenfassungen der Studien stehen. Die Zeitreihen der Station „Störfaktor“ sind ausgedacht und auf der Seite als Modelldaten gekennzeichnet; sie zeigen nur das Prinzip der Trendbereinigung.
- **Mustertext und Einordnung erst nach der eigenen Antwort**; Erwartungshorizont nur für die Lehrkraft (Sichtschutz, keine Prüfungslösung).
- **Eingaben nur im Tab** (`sessionStorage`, ohne Namen, nichts gesendet), damit beim Neuladen nichts verloren geht; beim Schließen des Tabs gelöscht. Verworfen: `localStorage` (bliebe auf geteilten Schulgeräten liegen).
- **eA-Werte aus Wynes u. a. 2017** als Größenordnungen; „ein Kind weniger“ bewusst weggelassen (für Schülerinnen und Schüler unpassend und methodisch umstritten).

## 2026-12-08 – Kerncurriculum Biologie Sek II als Übersicht der Lernangebote
- **Wunsch der Lehrkraft:** Kompetenzen des KC nach den Themen Zellatmung, Fotosynthese, Genetik, Evolution, Ökologie, Neurobiologie auflisten, passende Angebote anwählbar; wo nichts existiert, sieht man die Lücke.
- **Quelle:** KC Biologie gymnasiale Oberstufe 2022 (cuvo.nibis.de, einzige gültige Fassung in der Suche). Wortlaut übernommen mit Quellenangabe; Annahme: als amtliches Werk zulässig (nicht juristisch geprüft).
- **Gliederung nach den Themen der Lehrkraft**, KC-Nummer an jedem Abschnitt. QP 2.5 (PCR, Stammbäume) steht wie im KC bei Evolution, QP 4.2 (Hormone) bei Neurobiologie. Einführungsphase (Zelle, Immunbiologie) zusätzlich aufgenommen, sonst hätten fünf Angebote keinen Platz.
- **Lücken nur für die angemeldete Lehrkraft:** Gäste sehen eine Kompetenzliste mit Links (Abi-Checkliste), keine „fehlt noch“-Marken. Verworfen: Lücken öffentlich (wirkt unfertig), Seite nur für die Lehrkraft (Schüler verlören die Übersicht).
- **Zuordnung als Datei im Repo** (`kc-biologie.js`), nicht in der Datenbank. Ein Angebot darf mehreren Kompetenzen zugeordnet sein. Bearbeiten in der Oberfläche (`#bearbeiten`) wäre ein späterer Schritt.

## 2026-12-08 – Kein Nachbau von „Can't Stop“, stattdessen eigenes Spiel „Gipfelsturm“
- **Wunsch der Lehrkraft:** „Can't Stop“ (Sid Sackson) mit dessen Regeln, Name egal. Claude baut veröffentlichte Spiele bestimmter Autoren nicht mit ihren Regeln nach, auch nicht umbenannt; traditionelle Spiele ohne Autor (Schach, Mühle, Crokinole) und eigene Spiele derselben Gattung schon. Die Lehrkraft hat dem eigenen Spiel zugestimmt.
- Hinweis: Einige ältere Spiele der Vertretung (u. a. Inselhandel, Farbenjagd, Kachelland, Schienennetz) sind bekannten Spielen sehr nah; nach diesem Maßstab ging das zu weit. Geändert wird daran nur auf Wunsch der Lehrkraft.
- **Gipfelsturm** unterscheidet sich bewusst: drei Würfel, Augenzahl = Route (keine Paarsummen), Pasch/Drilling als Sprünge, Lager fangen Abstürze auf, Sturm sperrt Routen, Gipfel bleiben für andere offen (halbe Punkte), Sieg über Punkte statt Anzahl Gipfel.

## 2026-12-08 – Crokinole: digital an einem Gerät, ohne Online-Spiel
- **Wunsch der Lehrkraft:** Crokinole zu den Spielen der Vertretung ergänzen. Umgesetzt als digitales Schnippspiel (`vertretung/crokinole/`), Name „Crokinole“ beibehalten (traditionelles Spiel, kein geschützter Markenname, wie Schach oder Mühle).
- **An einem Gerät** (zu zweit, zu viert in Teams, gegen Rechner). Verworfen fürs Erste: Online im Spielraum – die Physik müsste auf einem Gerät laufen und an die Handys übertragen werden (wie bei Flip 7), deutlich mehr Aufwand.
- **Schießen durch Ziehen nach vorn (08.12.2026):** Schussrichtung = Zugrichtung, Kraft = Zuglänge (voll bei halber Brettbreite). Grund: Beim Ziehen nach hinten (Schleuder) sitzt die Scheibe am unteren Rand, auf dem iPad bleibt dort kein Platz. Verworfen: Kraftregler oder Knopf zum Gedrückthalten (weniger Spielgefühl, ein Schritt mehr).
- **Physik vereinfacht:** gleiten mit fester Bremsung, Stöße mit Rückprall, keine Drehung der Scheiben. Loch nur für langsame Scheiben nah der Mitte, damit 20er selten bleiben (erste Fassung: Rechner „schwer“ traf jedes Mal).

## 2026-12-08 – Lernwelten: Grundsätze für den Pilot
- Konzept in `docs/KONZEPT-LERNWELTEN.md`: Unterrichtsreihen als erkundbare Welten mit Orten, Fähigkeiten und Sperren; eine Welt ist ein Lernangebot (Daten in `welt.js`, ein gemeinsamer Spieler).
- **Fortschritt im `localStorage` des Schülergeräts** (besuchte Orte, Fähigkeiten, Tagebuch), ohne Namen, nie an einen Server; dazu ein Fortschrittscode für den Gerätewechsel. Grund: Reihen laufen über mehrere Stunden. Verworfen: nur Fortschrittscode (Codes gehen verloren), Speicherung auf dem Server (Schülerdaten).
- Allein oder als Team an einem Gerät, ohne Rollen im Team. Verworfen: Teams mit verteilten Rollen (deutlich aufwendiger).
- Rahmengeschichte mit Leitfrage, wenigen Figuren und Finale. Verworfen: durchgehendes Abenteuer (zu viel Text), rein sachliche Karte (zu wenig Sog).
- Pilot mit einem Thema, das die Lehrkraft demnächst unterrichtet.

## 2026-12-04 – Stoppuhr für Läufe: Kacheln zum Antippen, Lauf nur im Tab
- **Wunsch der Lehrkraft:** elegante Stoppuhr für bis zu 30 Kinder mit Rundenzähler, fürs iPad, ganze Seite. Umgesetzt als Werkzeug `werkzeuge/stoppuhr/` im Dock „Werkzeuge“.
- **Eine Kachel je Person, feste Reihenfolge**, Größe passt sich der Fläche an (30 Kacheln auf dem iPad quer ca. 187 × 134 px). Antippen zählt eine Runde; die Zeit gilt ab dem Auflegen des Fingers. Feste Plätze statt Sortierung nach Rang, damit die Hand die Kachel blind findet. Doppeltipp-Schutz (Vorgabe 5 s), Rückgängig für den letzten Schritt, lange drücken für Korrekturen (Runde streichen/nachtragen, ins Ziel, aufgegeben).
- **Massenstart**, Ziel nach n Runden und/oder Zeitlimit (Cooper-Test mit Restmetern in den Ergebnissen). Einzelstart und Zwischenzeiten an mehreren Messpunkten bewusst weggelassen.
- **Namen aus „Meine Klassen“** wie bei Gruppen & Zufall (angemeldet, `mitNamen`, nur lokal) – die Regel in `CLAUDE.md` ist entsprechend erweitert. Alternativ Nummern oder eingetippte Namen.
- **Lauf in `sessionStorage`:** Ein versehentliches Neuladen mitten im Lauf darf nichts kosten. Bei Klassen stehen dort nur Kennungen; eingetippte Namen liegen dort, bis der Tab geschlossen wird. Einstellungen ohne Namen in `localStorage` (`lehrraum-stoppuhr`). Ergebnisse verlassen das Gerät nur durch Kopieren, CSV oder Drucken.
- **Laufende Klasse in „Meine Klassen“ dunkelgrün (04.12.2026):** Quelle ist der Stundenplan im Notenbuch – kein zweiter Stundenplan auf der Startseite. Das Notenbuch legt ihn als Feld `stundenplan` (Zeiten der Doppelstunden, Zuordnung „Mo-0“/„Mo-0@g“/„Mo-0@u“ → Lerngruppen-Kennung, nur aktive Lerngruppen) in den verschlüsselten Auszug „namen“, den es schon für die Tafel schreibt; die Tafel liest das Feld nicht. Die Startseite entschlüsselt diesen Auszug mit dem Schlüsselbund und behält nur den Stundenplan. Verworfen: den ganzen Notenbuch-Tresor entschlüsseln (Noten im Speicher der Startseite, hebelt die Passwortabfrage des Notenbuchs aus) und Stundenplan per Screenshot ins Repo (öffentlich, doppelte Pflege). Zuordnung über `herkunft.notenbuch` der Tafel-Klasse. Laufend = 5 Minuten vor Beginn bis Ende, gerade/ungerade ISO-KW wie im Notenbuch. Hell: Dunkelgrün; dunkel: helleres Grün mit orangem Rand (sonst kaum von den grünen Flächen zu unterscheiden).
- **Shuttle-Run (20 m) als Vorlage (04.12.2026):** Die Stoppuhr gibt die Signale selbst (Web Audio, vorausgeplant auf der Audio-Uhr; ein Ton je Bahn, drei Töne und Sprachansage je Stufe). Ablauf nach Léger u. a. (1988, J Sports Sci 6:93–101, doi:10.1080/02640418808729800): Start 8,5 km/h, jede Minute +0,5 km/h. Antippen heißt hier „ausgeschieden“; gezählt werden die Bahnen bis dahin, auf Bahnen gerundet über die Signalzeiten. Ergebnis: Stufe, Bahn, Bahnen, Meter, Zeit, geschätzte VO₂max (31,025 + 3,238·X − 3,248·A + 0,1536·A·X, X = Geschwindigkeit der angekündigten Stufe, A = Alter, ab 18 gilt 18). Bahnen je Stufe als feste Tabelle aus dem Leichtathletik-Rechner der Lehrkraft (Claude-Artefakt, „Standardprotokoll“): 7, 8, 8, 9, 9, 10, 10, 11, 11, 11, 12, 12, 13, 13, 13, 14, 14, 15, 15, 16, 16 (Stufe 1–21; ersetzt am selben Tag die gerechnete Regel round(60 s / Bahnzeit)). Damit stimmen Stoppuhr und Notenrechner überein; mit der eigenen Audiodatei abgleichen. Verworfen: fremde Audiodatei (Urheberrecht, Server).
- **Notenpunkte beim Shuttle-Run nur angemeldet (04.12.2026):** Die Ergebnisse zeigen für angemeldete Lehrkräfte NP (m) und NP (w) nebeneinander – Schwellen „Version A (anspruchsvoll), nicht amtlich“ und Faktoren für Klasse 5–11 aus dem Leichtathletik-Rechner der Lehrkraft, in `werkzeuge/stoppuhr/wertung.js`. Beide Spalten statt Geschlecht je Kind abzufragen: keine zusätzlichen Personendaten. Vorauswahl = Jahrgang der gewählten Klasse (5–11), sonst „keine“. Gäste sehen weder Auswahl noch Spalten; die Tabelle selbst ist öffentlich lesbar (nur Sichtschutz, enthält keine Noten von Personen). Vor dem Einsatz Beschluss der Fachkonferenz.
- Verworfen: Ergebnisse direkt ins Notenbuch schreiben (anderes Repo, verschlüsselter Tresor; später über Einfügen aus der Zwischenablage denkbar).

## 2026-11-23 – Spiele für mehrere: eigene Spiele statt Nachbauten, Spielleitung auf einem Gerät
- **Eigene Namen und eigenes Aussehen.** Gewünscht waren bekannte Brett- und Kartenspiele (Kniffel, Uno, Blokus, Risiko, Catan, Zug um Zug, Carcassonne). Gebaut sind eigene Spiele mit ähnlichen Abläufen (Würfelglück, Farbenjagd, Ecke an Ecke, Grenzland, Inselhandel, Schienennetz, Kachelland): Namen, Karten, Bretter und Grafiken der Originale sind geschützt und gehören nicht auf eine öffentliche Seite. Regeln teils vereinfacht (z. B. Inselhandel nur mit Bankhandel 4:1, ohne Häfen und Handel unter Spielern; seine Erweiterung heißt „Ritter & Piraten“ statt wie das Original, Denkmäler werden sofort aufgedeckt, Fortschrittskarten sind die Entwicklungskarten ohne Wächter, Kartenabwurf bei der 7 geschieht per Zufall, die geplünderte Stadt wählt das Spiel (zuerst eine ohne Mauer); Grenzland mit Rundenzahl, damit es in eine Stunde passt).
- **Spielleitung beim Anbieter (host-autoritativ).** Bei 2 bis 6 Personen und verdeckten Karten taugt das Zwei-Personen-Verfahren (jeder prüft selbst) nicht. Ein Gerät rechnet, alle anderen schicken nur Wünsche. Verworfen: Stand in der Datenbank (Speicherung, Datenschutz), jeder rechnet selbst (verdeckte Karten wären sichtbar, Abweichungen). Bewusst hingenommen: Wer es darauf anlegt, kann im Browser die Karten der anderen sehen – ein Unterrichtsspiel, kein Wettbewerb.
- **Regeln getrennt von der Darstellung** (`regeln.js` ohne DOM), damit sie in Node ohne Browser geprüft werden können.

## 2026-11-23 – Gruppen & Zufall: Klassennamen auf der Startseite, Glücksrad
- **Namen aus dem Gerätespeicher, nur angemeldet.** Die Startseite liest die Namen der Klasse (Vor-/Nachname, keine Noten) direkt aus dem IndexedDB-Lager `klassen` der Lehrraum-App – lokal, nur im Speicher der Seite, nie gesendet, nie in `localStorage`. Das lockert die frühere Regel „nie die Namen lesen“ ausdrücklich nur für dieses Werkzeug (`laden({ mitNamen: true })`); Standard bleibt ohne Namen. Verworfen: Namen vom Server holen (bräuchte Entschlüsselung und das Notenbuch-Passwort), Namen in die Adresse legen (nie).
- **Ohne Anmeldung unverändert:** Eigene Namen, optional auf dem Gerät gemerkt.
- **Glücksrad: erst losen, dann drehen.** Der Zufall liegt allein in `crypto`-Auslosung; die Animation läuft nur auf das Ergebnis zu und ist daher nicht manipulierbar oder „verschieblich“. Dieselbe Rechnung in Tafel (`kern/zufall.ts`) und Startseite.
- **Rad zweimal gebaut (TS in der Tafel, JS hier):** Beide Repos haben keinen gemeinsamen Build; die Rechnung ist klein und in der Tafel getestet.

## 2026-11-18 – Eine Gestaltung für die ganze Plattform, Vorbild Tafel („wie Apple“)
- Auf Wunsch der Lehrkraft: möglichst schöne, einheitliche Oberfläche. Tafel und Notenbuch waren schon ruhig im Apple-Stil, Startseite und Lernangebote nicht (andere Schrift, sehr fett, Lernangebote noch dunkel mit Gelb). Quizzo und Klassenfunk bleiben bei ihren eigenen Farben.
- **Quelle ist `gemeinsam/tokens.css`.** Tafel (`Lehrraum/src/index.css`) und Notenbuch (`index.html`) behalten eine Kopie, weil es eigene Repos mit eigenem Build bzw. eigener Vorschau sind. Entsprechungen: `--seite` = Tafel `--umgebung` = Notenbuch `--bg`; `--flaeche` = `--leiste` / `--surface`; `--schwebe`/`--druecken` = `--leiste-2`/`--leiste-3`; `--haarlinie` = Tafel `--linie`; `--gewaehlt`, `--glas`, `--schatten`, `--schatten-hoch`, `--rund`, `--schnell`, `--fokus`, `--fehler` gleich benannt.
- Schrift: die des Geräts (SF Pro / Segoe UI Variable) statt `ui-rounded`/Nunito; Überschriften 700, Betontes 600 statt 800–900.
- Reihenfolge: Basis → Lernangebote → Startseite → Werkzeuge, alles auf dem Zweig `gestaltung-basis`, veröffentlicht erst nach Zustimmung.
- Übernommene Lernangebote laden `tokens.css` nicht (eigenes CSS des Artefakts); ihre Leiste „‹ Lernangebote“ hat deshalb feste Werte mit `!important` in `lernen/werkzeug/leiste.mjs` – die einzige Stelle mit festen Farben, entsprechend den Tokens.
- Verworfen: Tafel und Notenbuch laden `tokens.css` zur Laufzeit von der Startseite – in der lokalen Vorschau laufen sie auf anderen Ports, und ein Fehler hier würde beide Apps mit verändern.

## 2026-11-15 – Notenbuch fragt bei jedem Öffnen nach dem Passwort
- Auf Wunsch der Lehrkraft (Sicherheit am unbeaufsichtigten Gerät). Umgesetzt im Notenbuch-Repo; die Startseite fragt nach der Anmeldung weiterhin einmal je Gerät, der Schlüssel gilt aber nur noch für Tafel und „Meine Klassen“. Hinweistext im Passwort-Dialog angepasst.

## 2026-11-15 – Startseite kompakter, ohne Schnellzugriff und „Zuletzt benutzt“
- Auf Wunsch der Lehrkraft: übersichtlicher, vor allem auf dem iPad; Symbole kleiner. **Schnellzugriff und „Zuletzt benutzt“ entfallen ganz** – sie wiederholten nur, was Kacheln und Seitenleiste schon bieten. Der Geräteeintrag `lehrraum-zuletzt` wird beim Öffnen der Seite gelöscht.
- **Alles nebeneinander:** Kacheln immer in einer Reihe (Handy: drei je Reihe, nur Symbol und Titel), Werkzeuge nebeneinander mit höchstens zwei Zeilen Beschreibung (Handy: drei je Reihe), Klassen als kleine Karten in einer Reihe (Handy: zum Wischen). Die Startseite zeigt höchstens sechs Klassen, damit sie mit „Neue Klasse“ auf dem iPad hochkant in eine Reihe passen.
- Die ganze Klassenkarte führt zur Tafel der Klasse (statt eines eigenen Knopfs) – das spart Platz bei gleicher Funktion.
- Begrüßung flacher; die Tafel-Zeichnung erscheint erst ab Querformat/Rechner.

## 2026-11-12 – Veröffentlichung und Rückwege zur Startseite
- Auf Wunsch der Lehrkraft führen alle Anwendungen zur neuen Startseite „Lehrraum“ (`https://kt-gymbruvi.github.io/`), nicht mehr zu einer alten Übersicht. Da die neue Startseite unter derselben Adresse liegt wie die alte, stimmten die vorhandenen Verweise; ergänzt wurde der fehlende Rückweg in Quizzo, in Klassenfunk nur die Beschriftung („Lehrraum“ statt „Homepage – Lernen mit Spaß“).
- In Quizzo steht der Knopf bewusst nicht in den Spielansichten (Beamer, Handy im Spiel), damit ihn niemand mitten im Quiz antippt.
- Reihenfolge der Veröffentlichung: erst Lehrraum, Quizzo und Klassenfunk, dann die Startseite – so verweist die Startseite nie auf Seiten, die es noch nicht gibt.
- Der Zweig `lehrraum-phase-1` wurde ohne Umweg in `main` übernommen; weitere Arbeit wieder auf einem eigenen Zweig, veröffentlicht wird nur nach Zustimmung.

## 2026-11-12 – „Meine Klassen“ auf der Startseite
- Die Startseite zeigt angemeldeten Lehrkräften ihre Klassen mit „Zur Tafel“. Die Klassen liegen im IndexedDB-Speicher der Lehrraum-App auf dem Gerät; `gemeinsam/klassen.js` liest sie nur (gleiche Adresse), ändert nichts und schließt die Verbindung sofort.
- Anlegen und Verwalten geschieht in der Lehrraum-App – dort gibt es Tests und das Datenmodell; die Startseite bleibt ohne Build und ohne eigene Klassenlogik.
- Auf einem Gerät ohne Klassen (z. B. Schülerhandy, falls sich dort jemand anmeldete) ist die Liste leer; es wird nichts übertragen.
- Kein QR-Knopf an der Kachel „Meine Klassen“: Die Klassen gibt es nur auf dem eigenen Gerät.

## 2026-11-12 – Startseite nach dem Entwurf der Lehrkraft: Seitenleiste, Logo, Türkis, zwei Fassungen
Vorlage: Bildentwurf der Lehrkraft (Seitenleiste links, Kopfzeile mit Logo und Suche, Begrüßung, fünf Kacheln, Klassen, Schnellzugriff). Entscheidungen der Lehrkraft dazu:
- **Zwei Fassungen einer Seite:** Angemeldete Lehrkräfte sehen alles; ohne Anmeldung erscheint die schlanke Fassung (Mitmachen mit PIN, Quizzo, Klassenfunk, Lernangebote, Werkzeuge). Umgeschaltet wird über `<body data-rolle>` und `nur:` in `js/inhalte.js`. Die Seite selbst bleibt öffentlich – geschützt sind Daten, nicht Seiten.
- **Türkis ersetzt Gelb** (Farben aus dem Logo: Dunkelblau `#0a2d53`, Türkis `#2cb69c`). Für Knöpfe mit weißer Schrift gilt das kräftigere `#0f7f6c`, weil Weiß auf dem Logo-Türkis zu schwach kontrastiert. Quizzo behält sein Gelb, Klassenfunk seine Farben.
- **Logo als zugeschnittenes PNG** aus der Datei der Lehrkraft (`gemeinsam/logo.png`, `logo-klein.png`), nicht nachgezeichnet – so ist es genau das entworfene. Es hat weißen Grund und steht deshalb auch im dunklen Modus auf Weiß.
- **Weggelassen:** Glocke/Benachrichtigungen, „Unsere Vision“, „Noch mehr Möglichkeiten/Community“, Status „Aktiv“ bei Klassen – dahinter stünde keine Funktion.
- **„Zuletzt benutzt“ statt „Neuigkeiten“** (am 15.11.2026 wieder entfernt): merkt sich nur im Gerät (`lehrraum-zuletzt`, höchstens sechs Einträge), was auf der Startseite geöffnet wurde.
- **Suche läuft im Gerät** über Bereiche, Werkzeuge, alle Lernangebote (`lernen/angebote.js`) und Materialien; Quizze und Klassen noch nicht.
- **Anmeldung über `lernen/datenbank.js`** (vorhanden). Nach dem Anmelden wird die Sitzung zusätzlich unter dem Namen abgelegt, unter dem Quizzo, Klassenfunk und die Tafel sie suchen; „Abmelden“ entfernt sie dort wieder. Das Kürzel im Konto-Knopf entsteht aus der E-Mail-Adresse.
- **Begrüßungsbild ist eine eigene Zeichnung** (Tafel), kein Foto: Für das Foto im Entwurf liegt keine Datei vor, und auf einer öffentlichen Seite bräuchte es geklärte Rechte.
- **Noch nicht gebaut und deshalb „folgt“:** „Meine Klassen“ (Kachel und Seitenleiste). „Materialien“ erscheint, sobald es Materialien gibt. „Einstellungen“ ist vorerst der Umschalter hell/dunkel in der Seitenleiste; „Hilfe & Support“ fehlt.
- Die Hauptnavigation aus Etappe 1.1 (fünf Punkte oben) ist damit durch die Seitenleiste ersetzt.

## 2026-11-11 – Startseite heißt „Lehrraum“, hell und dunkel (Etappe 1.1)
- Gestaltungswerte in `gemeinsam/tokens.css`, Grundlage (Kopfleiste, Knöpfe, QR-Fenster) in `gemeinsam/grundlage.css`, Symbole als eigene SVG-Zeichnungen in `gemeinsam/symbole.js`, Umschalter in `gemeinsam/design.js`. Alles ohne Build, damit Startseite, Lernübersicht und Werkzeuge es gleich nutzen können.
- Heller Modus ist die Grundlage, dunkel folgt dem Gerät oder dem Umschalter (gemerkt nur im Gerät, `lehrraum-design`). Die Kopfleiste bleibt in beiden Modi dunkelblau.
- `style.css` bleibt unverändert, solange Lernübersicht und Werkzeuge noch nicht umgestellt sind (Etappe 1.2) – so ändert sich dort nichts.
- Navigation: Bereiche ohne Adresse (`NAVIGATION` in `js/inhalte.js`) erscheinen als „folgt“ und sind kein Link; auf dem Handy werden sie ausgeblendet. Abschaltbar über `SEITE.geplantesZeigen`.
- „Mitmachen“ mit PIN: zwei Knöpfe (Quiz / Abstimmung), weil Quizzo und Klassenfunk getrennte PINs haben. Eine gemeinsame Beitrittsseite braucht eine Datenbankfunktion (Roadmap Phase 8.1).
- Verworfen: Emojis als Symbole (sehen je nach Gerät anders aus); externe Symbol-Datei mit `<use>` (funktioniert nicht beim Öffnen per Doppelklick).

## 2026-11-11 – Ausbau zur Unterrichtsplattform: Freigabe des Audits
Grundlage: `docs/PROJECT_AUDIT.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_ROADMAP.md`. Entscheidungen der Lehrkraft:
1. Die neue Lehrkraft-App (Tafel, Unterrichten, Bibliothek) wird ein **eigenes Repository `Lehrraum`** unter `/Lehrraum/`, gleicher Stack wie Quizzo. Diese Startseite bleibt ohne Build.
2. **Schülernamen nur auf dem Gerät** (IndexedDB), Weitergabe per Exportdatei. Nie im Repository, nie auf dem Server im Klartext.
3. **Eigene Zeichenfläche** mit `perfect-freehand`, PDF.js und `pdf-lib` statt eines fertigen Whiteboard-Pakets.
4. Die Startseite ist die **Übersicht „Lehrraum“** (nicht mehr „Lernen mit Spaß“): Einstieg in die Tafeln der Klassen („Klassen zuerst“). Klassen-Kacheln erscheinen nur auf dem Gerät der Lehrkraft, Schüler sehen Mitmachen und Lernangebote. Der Name der Tafel ist noch offen.
5. **Quizzo und Klassenfunk behalten ihre Farben.**
6. Reihenfolge wie in der Roadmap: Tafel früh am iPad erproben, „Starten aus der Tafel“ vorziehen.
- Gearbeitet wird auf dem Zweig `lehrraum-phase-1`; `main` bleibt der veröffentlichte Stand.

## 2026-11-08 – Herzfrequenz-Zonen als Lernangebot statt Werkzeug
- Gehört fachlich zu Sport/Oberstufe; Werkzeuge bleiben fächerübergreifende Unterrichtshelfer (Timer, Gruppen, Lautstärkeampel).
- Alte Adresse bleibt als Weiterleitung (`meta refresh`), weil QR-Codes und Lesezeichen existieren können.

## 2026-11-08 – Lautstärkeampel rein im Browser
- Pegel per Web Audio (RMS → 0–100), Mikrofon ohne Echo-/Rauschunterdrückung und ohne automatische Verstärkung (sonst „rechnet“ der Browser laute Klassen leiser).
- Nichts aufnehmen oder senden; nur Einstellungen in `localStorage`.
- Umschalten erst nach einstellbarer Dauer (0,5/1,5/3 s), damit einzelne Geräusche nicht sofort Rot auslösen.

## 2026-11-07 – Je eine Kachel für Quizzo und Klassenfunk
- Kacheln führen auf die jeweilige App-Startseite (Wahl Mitspielen/Lehrkraft bzw. Mitmachen/Präsentieren) statt direkt zur PIN-Eingabe.
- Verworfen: getrennte Kacheln für Schüler und Lehrkraft – unübersichtlich; der QR-Code am Beamer führt ohnehin direkt zur PIN.

## Lernangebote: Ordnung in der Datenbank, Dateien im Repo
- Dateien liegen statisch im Repo (`lernen/<ordner>/`), die Einordnung kann die Lehrkraft ohne Code-Änderung im Browser anpassen (Tabelle `lernangebote` in der Quizzo-Datenbank, Lesen für alle, Ändern nur durch die Lehrkraft, der der Eintrag gehört).
- `angebote.js` bleibt Grundlage: Nur dort eingetragene Ordner werden angezeigt, die Datenbank überschreibt nur Felder. Fällt die Datenbank aus, gilt `angebote.js`.
- Anmeldung: eigene (sessionStorage) oder vorhandene Quizzo-Anmeldung (gleiche Origin).
- Bewusst kein eigenes Supabase-Projekt: Die Lehrkraft-Konten von Quizzo existieren schon.

## Claude-Artefakte übernehmen statt verlinken
- Artefakte werden heruntergeladen und lokal gehostet; Google Fonts durch lokale Schriften (`lernen/schriften/`), Bibliotheken lokal (z. B. `three.min.js`).
- Grund: Datenschutz (kein Kontakt zu fremden Servern), Unabhängigkeit vom Claude-Konto. `window.claude`-Speicher/KI-Aufrufe werden entfernt.

## Kein Build-Schritt, GitHub Pages aus dem Branch
- Reines HTML/CSS/JS, damit die Lehrkraft Inhalte direkt in `js/inhalte.js` bzw. `lernen/angebote.js` pflegen kann.
- Bewusst kein Vite/React wie bei Quizzo: Für eine Inhaltsseite wäre ein Build- und Actions-Schritt nur zusätzlicher Aufwand.

## Tafel als Gast (ohne Anmeldung)
- Ohne Anmeldung zeigt die Startseite „Tafel als Gast“ → `/Lehrraum/#/tafel?gast=1`. Der Gast arbeitet in einer eigenen, beim Start geleerten IndexedDB (`lehrraum-gast`), ohne Klassen, ohne Server-Abgleich; die Daten der Lehrkraft auf dem Gerät bleiben unberührt.
- Umgesetzt im Repo `Lehrraum` (`src/speicher/gast.ts`); dort noch nicht veröffentlicht – erst Lehrraum veröffentlichen, dann die Startseite, sonst führt der Link in die normale Tafel.

## Gemeinsame Sitzung erneuern (22.11.2026)
- `gemeinsam/sitzung.js` erneuert eine abgelaufene Supabase-Sitzung mit dem Erneuerungstoken und schreibt sie im Format von supabase-js zurück (gleicher Schlüssel wie Quizzo, Klassenfunk, Tafel). Grund: Der Zugriffstoken gilt etwa eine Stunde; wer morgens direkt die Startseite oder ein Lernangebot öffnet, wurde als Gast behandelt.
- Erneuerungstoken werden vom Server rotiert (einmal gültig, kurzes Wiederverwendungsfenster). Deshalb erneuert in einem Browser immer nur ein Tab (Web Lock `lehrraum-sitzung`), und vor dem Erneuern wird der Speicher noch einmal gelesen.
- Ist der Erneuerungstoken widerrufen oder fehlt das Netz, bleibt die gespeicherte Sitzung unverändert (Quizzo entscheidet) und die Seite zeigt die Gastfassung.
- `lernen/lehrkraft.js` lädt das Modul nur bei abgelaufener Sitzung mit Erneuerungstoken und lädt die Seite danach einmal neu (Sperre 60 s gegen Schleifen).

## Darstellungsprüfung im Browser (22.11.2026)
- `werkzeuge/darstellung.mjs` startet lokal Chrome/Edge (DevTools-Protokoll, ohne npm-Pakete), liefert die Seiten über einen Mini-Server auf 127.0.0.1 aus und misst Überlauf, Textkontrast und Konsolenfehler. Anlass: `pruefen.mjs` liest nur Quelltext und übersah unlesbare Titel und Überlauf. An der Version vor dem Sofort-Paket getestet: findet alle damaligen Fehler.
- Kontrast: unter 3:1 Fehler, 3–4,5:1 Hinweis (`--streng` macht daraus Fehler). Reine Symbole (●●●) und aus dem Bild geschobene Screenreader-Texte zählen nicht.

## Lehrkraft-Hinweise in Lernangeboten nur mit Anmeldung (21.11.2026)
- Erwartungshorizonte, Hinweise „Für Lehrkräfte“ und Lehrkraft-Ansichten erscheinen nur, wenn auf dem Gerät eine Lehrkraft angemeldet ist (gemeinsame Supabase-Sitzung oder Anmeldung der Lernübersicht). Entscheidung der Lehrkraft nach dem Audit.
- Umsetzung ohne Umbau der Artefakte: `lernen/lehrkraft.js` (im `<head>`, setzt `html.lehrkraft-an` und `window.LehrkraftAngemeldet`), `lernstil.css` blendet `.teacher` und `[data-lehrkraft]` aus. Eigene Lehrkraft-Ansichten (`#lehrkraft` in Fallakten und Lebensmittel sortieren, Inselwelt, Bosskampf) fragen `window.LehrkraftAngemeldet`.
- Nur Sichtschutz: Die Texte bleiben im Quelltext der öffentlichen Seite. Echter Schutz hieße, sie in die Datenbank (RLS) zu verlegen – derzeit nicht nötig, weil es keine Prüfungslösungen sind.
- Geprüft wird, ob eine noch gültige Sitzung im Gerät liegt (gleiche Regel wie die Startseite; zuerst ohne Ablaufprüfung gebaut, dann angeglichen, weil Gäste mit abgelaufener Sitzung die Hinweise sahen).
- Musterlösungen zu Übungsaufgaben bleiben sichtbar (Selbstkontrolle der Schüler).
- Neue Angebote: Lehrkraft-Inhalte als `<details class="teacher">` oder mit `data-lehrkraft` auszeichnen; `stil.mjs` setzt `lehrkraft.js` ein.

## Lernangebote im Stil der Startseite (21.11.2026, Zweig `lernen-neuer-stil`)
- Die übernommenen Artefakte behalten ihr eigenes `<style>`; danach lädt `lernen/lernstil.css` und überschreibt deren Farbvariablen mit den Werten der Startseite (hell, Dunkelgrün `#0f5c47`, Orange `#ff8a14`), setzt die Systemschrift und glättet dicke Ränder/harte Schatten.
- `<html data-theme="light">` schaltet den dunklen Block der Artefakte ab (vorerst nur heller Modus). Dunkel später: Attribut entfernen und passende dunkle Werte in `lernstil.css` ergänzen.
- Fachliche Farben (Blut, Organe, Zellteile, Meer, Allele, Gruppenfarben) bleiben bewusst bestehen; nur Gestaltungsfarben wurden umgestellt.
- Einsetzen/Erneuern in allen Angeboten: `node lernen/werkzeug/stil.mjs` (Angebote mit `gemeinsam/tokens.css`, z. B. Herzfrequenz-Zonen, werden übersprungen). Angebot mit dunkler 3D-Bühne: `data-ls="buehne"` (Genetiklabor 3D).
- Neu übernommene Artefakte: nach `uebernehmen.mjs` zusätzlich `node lernen/werkzeug/stil.mjs <ordner>` ausführen.

## Startseite ohne Seitenleiste, Werkzeuge und Links als Docks (25.11.2026, Zweig `startseite-entwurf-d`)
- Vorgabe der Lehrkraft: auf dem iPad soll alles auf eine Seite passen. Die Seitenleiste zeigte fast nur dieselben Ziele wie die Kacheln und kostete Breite; sie entfällt. Tafel und Notenbuch sitzen als Knöpfe in der grünen Karte, Meine Klassen daneben.
- Werkzeuge und Links stehen als zwei Docks nebeneinander (Logo + kurze Beschriftung) statt als Kartenraster. Alle Dock-Einträge haben eigene Logos im Stil der Werkzeug-Logos (weißes Rundquadrat, Grün/Orange).
- QR-Codes im Dock über einen QR-Modus statt kleiner Knöpfe an jedem Symbol (auf dem iPad gibt es kein Hover; lange Druckgesten wären schwer zu finden).
- Orange Knöpfe auf Grün mit dunkelgrüner Schrift (`--navy-dunkel`), weil weiße Schrift auf Orange zu wenig Kontrast hat.

## Ergebnisse der Stoppuhr auf die Tafel (11.12.2026)
- Übergabe über die Ablage der Tafel („Kopieren und Einfügen“ der Lehrraum-App): `gemeinsam/tafelablage.js` schreibt genau einen Wert (`einstellungen`/`ablage` in IndexedDB „lehrraum“) im Format der App (`lehrraum/ablage`, Version 1) und legt den Kopier-Hinweis der Tafel in die Zwischenablage, damit „Einfügen“ die Ablage nimmt. Grund: keine Änderung am Repo `Lehrraum` nötig, die App prüft die Ablage beim Laden selbst (Ungültiges fällt weg), nichts verlässt das Gerät. Nicht gewählt: direkt in das Tafelbild der Klasse schreiben (Tafel-Schema Version 17, Abgleich zwischen Geräten – zu riskant von außen).
- Folge: Ändert die Lehrraum-App das Ablage-Format, kommt auf der Tafel nichts an (kein Schaden). Dann `tafelablage.js` anpassen. Die Startseite liest „lehrraum“ damit nicht mehr nur, sondern schreibt diesen einen Wert.
- Notenpunkte und VO₂max gehen bewusst nicht mit: Die Tafel wird vor der Klasse gezeigt, Leistungsbewertungen einzelner gehören nicht an die Wand.


## Rückweg aus Lernangeboten zur Tafel (12.12.2026)
- Gleiche Regel wie bei Quizzo und Klassenfunk: Über die Adresse kommt nur `?tafel=frei|<Hex-Kennung>`, die Adresse der Tafel baut die Seite selbst. Der Knopf schließt den Tab, weil die Tafel dahinter noch offen ist; geht das nicht (Tab nicht von der Tafel geöffnet), öffnet er die Tafel im selben Tab.
- Ein Skript für Leiste und eigene Kopfzeilen: Es nimmt den ersten Verweis `../`, damit die 14 Angebote mit eigener Kopfzeile nicht einzeln angepasst werden müssen.

## Thema der Stunde auf der Startseite (16.12.2026)
- Die Lehrraum-App rechnet die Jahrespläne und legt eine fertige Vorschau der nächsten 14 Tage aufs Gerät; die Startseite liest sie nur (`gemeinsam/themen.js`). Grund: Die Rechnung (Kalender, Stundenplan, Abhaken, Nachrücken) bleibt an einer Stelle, ohne Build-Schritt hier nachgebaut wäre sie ein zweiter, auseinanderlaufender Stand. Folge: Die Zeile ist so aktuell wie das letzte Öffnen von Lehrraum auf diesem Gerät; ist sie älter als heute, steht „(Stand: …)“ dahinter.
- Eine Zeile unter den Karten statt Text in jeder Karte (Wunsch der Lehrkraft): Die Karten bleiben schmal, iPad quer passt weiter ohne Scrollen.
- Geändert am selben Tag: Die Zeile steht in der grünen Karte statt „Bereit für die nächste Stunde?“. Grund: Bei 13 Klassen (drei Reihen) schob die Zeile unter den Karten die Seite über den Bildschirm; die grüne Karte ist genauso hoch und hatte Platz. Abends zeigt sie die nächste Stunde an einem späteren Tag statt nichts.

## Synapse: 3D-Modell neben dem Schema (29.12.2026)
- Wunsch der Lehrkraft: Die Schritte der Erregungsübertragung sollen deutlich anschaulicher werden. Das bisherige Angebot war ein flaches Schema mit sehr kleinen Teilchen; deshalb neu gebaut, Simulation, Gifte und Übungen behalten.
- Das Schema bleibt umschaltbar: Vorlage fürs Heft und Ersatz für Geräte ohne WebGL.
- Farben haben feste Bedeutung (Blau Ca²⁺, Violett Na⁺ und Rezeptor, Orange/Gelb ACh, Grün AChE, Rot Gift); neue Teile daran anpassen.

## Neurobiologie-Labor: ein Angebot mit acht Modellen (29.12.2026)
- Wunsch der Lehrkraft: ohne Kapitelnummern, Vorgänge und Strukturen deutlich anschaulicher. Das Artefakt wurde deshalb neu gezeichnet; Texte und Rechnungen im Kern übernommen.
- Eine Seite statt acht Angebote, weil Farben und Bausteine (Membran, Kanäle, Ionen) durchgehend dieselben sind. Jedes Modell wird erst beim Öffnen gebaut.
- „Synapse“ bleibt als eigenes Angebot bestehen: dort Übungen, Bewertung der Gegengifte und das Schema fürs Heft; im Labor der Überblick im Zusammenhang.
