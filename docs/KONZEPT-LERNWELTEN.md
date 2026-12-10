# Konzept: Lernwelten – Unterrichtsreihen als erkundbare Abenteuer

Stand: 08.12.2026 · Pilot gebaut auf dem Zweig `lernwelten-pilot` (Abschnitt 12), nicht veröffentlicht
Bezug: `IMPLEMENTATION_ROADMAP.md` (Phase 9 „verzweigte Lernpfade“), `LERNWERKSTATT-PROMPT.md` (Module als JSON + fester Spieler)

## 1. Die Idee in einem Absatz

Eine Unterrichtsreihe wird zu einer **Lernwelt**: einer Karte mit Orten, die die Schüler selbstständig erkunden.
Alle beginnen am selben Startpunkt, etwa mit einem Infotext, einem Phänomen oder einer Geschichte. Danach wählen sie
ihre Wege selbst. An jedem Ort wartet eine andere Methode: mal ein Escape-Rätsel, mal eine Simulation, mal ein Mystery,
mal ein Streitgespräch. Wer einen Ort meistert, bekommt eine **Fähigkeit** in seinen Rucksack, z. B. „Kann
Allelfrequenzen berechnen“. Manche Orte öffnen sich erst, wenn man die passende Fähigkeit von einem anderen Ort
mitbringt, so wie man in klassischen Point-and-Click-Adventures einen Gegenstand von der einen Insel braucht, um auf
der anderen weiterzukommen. Am Ende steht ein Finale, das nur lösen kann, wer die Fähigkeiten **kombiniert**.

## 2. Didaktische Leitlinien

Das Spiel ist die Verpackung, das Lernen bleibt der Kern. Daraus folgen sieben Regeln:

1. **Fähigkeiten verdient man durch Können, nicht durch Klicken.** Eine Fähigkeit gibt es nur für eine Leistung, die
   die Kompetenz zeigt: erklären, anwenden, auswerten, begründen. Reines Durchlesen schaltet nichts frei.
2. **Fähigkeiten müssen später benutzt werden.** Wie ein Gegenstand im Adventure hat jede Fähigkeit mindestens eine
   Stelle, an der man sie anwendet (Transfer). Eine Fähigkeit, die nie wieder gebraucht wird, ist eine Trophäe ohne
   Lernwert und wird gestrichen.
3. **Abhängigkeiten folgen der Sache.** Ein Ort ist gesperrt, weil man das Wissen dort fachlich wirklich braucht
   („Ohne Allelfrequenzen kannst du die Gendrift-Daten im Nebelwald nicht lesen“), nicht aus Willkür.
4. **Keine Sackgassen.** Jeder gesperrte Ort sagt, *welche* Fähigkeit fehlt und *wo* man sie bekommt. Jede Aufgabe
   hat gestufte Hinweise (Tipp → stärkerer Tipp → Lösungsweg mit Erklärung). Niemand bleibt allein stecken.
5. **Abwechslung mit Absicht.** Die Methode passt zum Lernziel: Daten → Auswertung, Fehlvorstellung → Streitgespräch,
   Zusammenhänge → Mystery, Verfahren → Escape-Rätsel. Nie zweimal dieselbe Methode hintereinander auf dem Hauptweg.
6. **Raten lohnt sich nicht.** Codeschlösser verlangen ein Ergebnis, das man nur durch Nachdenken erhält. Nach drei
   Fehlversuchen kommt ein Hinweis statt eines weiteren Versuchs. Wo möglich, muss die Antwort begründet werden.
7. **Sicherung ist Teil des Spiels.** Das **Forschertagebuch** sammelt an jedem Ort einen Satz oder eine Skizze der
   Schüler. Am Ende entsteht daraus ihre eigene Zusammenfassung, das Heft-Ergebnis der Reihe.

## 3. Bausteine einer Lernwelt

| Baustein | Was es ist | Entspricht im Adventure |
|---|---|---|
| **Start** | Einstiegsszene: Infotext, Phänomen, Leitfrage, Auftrag | Intro |
| **Ort** | Eine Station mit einer Methode und einem Lernziel | Schauplatz |
| **Weg** | Verbindung zwischen Orten, ggf. mit Bedingung | Pfad, Tür |
| **Fähigkeit** | Kompetenz oder Wissen, das man gewinnt und später braucht | Gegenstand im Inventar |
| **Sperre** | Bedingung an einem Ort oder Weg: „braucht Fähigkeit X (und Y)“ | verschlossene Tür |
| **Kombination** | Zwei Fähigkeiten ergeben eine neue Einsicht („Mutation“ + „Selektion“ → „Evolution erklären“) | Gegenstände kombinieren |
| **Figur** | Person mit festem Dialog: gibt Hinweise, stellt Fragen, vertritt eine Fehlvorstellung | Gesprächspartner |
| **Nebenauftrag** | Freiwillige Vertiefung, belohnt mit Abkürzung oder Bonus-Fähigkeit | Nebenrätsel |
| **Förderort** | Ort mit Grundlagen für alle, die etwas nachholen möchten | – |
| **Finale** | Abschlussaufgabe, die die Kernfähigkeiten kombiniert | Endrätsel |
| **Forschertagebuch** | Eigene Notizen je Ort, am Ende Zusammenfassung zum Drucken | Tagebuch |

### Wege durch die Welt

- **Kernweg:** die Orte mit den Fähigkeiten, die das Finale braucht. Die Reihenfolge ist frei, soweit die Sperren es
  zulassen.
- **Wahlwege:** Zwei Orte vermitteln dieselbe Fähigkeit auf verschiedene Weise, etwa über Texte und Daten oder über
  eine Simulation. Die Schüler wählen selbst.
- **Abkürzung:** Wer eine Fähigkeit schon hat, kann sie an einem „Prüfstein“ direkt zeigen und den Ort überspringen.
- **Umweg mit Hilfe:** Wer an einem Ort zweimal scheitert, bekommt einen Förderort angeboten, ohne Zwang.

## 4. Stationstypen (Methoden)

Jeder Ort nutzt einen Stationstyp. Die Typen gibt es einmal als getesteten Baustein, die Inhalte kommen aus der Welt.

| Typ | Kurz | Typische Fähigkeit | Vorhanden? |
|---|---|---|---|
| Infotext | Text, Bild, Leitfragen, danach Kontrollfragen | Grundwissen | neu, einfach |
| Escape-Rätsel | Zahlen-/Buchstabenschloss, Zuordnung, Reihenfolge | Verfahren anwenden | Modul 1 Lernwerkstatt; `escape-room-evolution` als Vorbild |
| Mystery | Infokarten ordnen, Leitfrage erklären | Zusammenhänge erklären | Modul 2 Lernwerkstatt; `mystery-fischsterben` |
| Fehlerdetektiv | Fehler im Text finden und begründen | Fachsprache, Fehlvorstellungen | Modul 3 Lernwerkstatt |
| Streitgespräch | Eine Figur vertritt eine Fehlvorstellung, man kontert mit dem passenden Fachargument aus einer Auswahl | Argumentieren | neu |
| Untersuchen | Bild oder Diagramm mit antippbaren Stellen | Beobachten, Beschreiben | neu |
| Datenauswertung | Tabelle/Diagramm, Frage, Rechnung | Auswerten, Rechnen | `diagramm-trainer` als Vorbild |
| Simulation | Ein bestehendes Lernangebot wird eingebettet, danach Abschlussfrage oder Code | Hypothesen prüfen | **über 40 Lernangebote** |
| Entscheidung | Fall mit Wahlmöglichkeiten und Folgen | Beurteilen | Modul 4 Lernwerkstatt |
| Tagebuch-Eintrag | Eigene Erklärung schreiben, Selbstprüfung mit Kriterien | Sichern | neu |

**Die vorhandenen Lernangebote sind der größte Schatz.** Evolutionslabor, Gendrift, Zuchtsimulator, Artbildung,
Stammbaumanalyse, Enzymaktivität, Herzzyklus und die übrigen werden zu Orten einer Lernwelt, ohne dass man sie neu
baut. Damit die Welt weiß, dass ein Ort geschafft ist, gibt es zwei Wege:
1. **Sofort ohne Änderung:** Nach der Simulation stellt der Ort eine Abschlussfrage, die man nur mit der Simulation
   beantworten kann.
2. **Später:** Ein kleines Skript (eingesetzt wie `lehrkraft.js` über `stil.mjs`) meldet „Ziel erreicht“ per
   `postMessage` an die Welt.

## 5. Beispiel: „Die vergessene Insel“ (Evolution, Sek II)

Das Thema Evolution eignet sich als Pilot, weil dafür schon die meisten Lernangebote vorliegen.

**Start – Am Hafen:** Ein Logbuch einer verschollenen Forscherin. Auf der Insel leben drei Finkenarten, auf dem
Festland nur eine. Leitfrage: *Wie sind die drei Arten entstanden?* Man erhält das Forschertagebuch und die Karte.

```mermaid
flowchart LR
  H[Hafen<br/>Infotext, Leitfrage] --> S[Strand<br/>Datenauswertung]
  H --> L[Alte Station<br/>Fehlerdetektiv]
  H --> Z[Züchterdorf<br/>Simulation Zuchtsimulator]
  S -- Selektion --> T
  L -- Variation --> N[Nebelwald<br/>Simulation Gendrift]
  N -- Zufall --> T[Zwei Täler<br/>Simulation Artbildung]
  L --> A[Archiv<br/>Escape-Rätsel Stammbäume]
  Z -. Nebenauftrag .-> Hö[Höhle der Irrtümer<br/>Streitgespräch]
  T -- Isolation --> F[Leuchtturm<br/>Finale Mystery]
  A -- Stammbäume --> F
  S -- Selektion --> F
```

| Ort | Methode | Sperre | Gewinn (Fähigkeit) |
|---|---|---|---|
| Hafen | Infotext, Leitfrage | – | Forschertagebuch |
| Strand der Finken | Datenauswertung: Schnabeltiefe vor und nach einer Dürre | – | **Selektion erklären** |
| Alte Station | Fehlerdetektiv: Protokoll über Mutationen mit Fehlern | – | **Variation begründen** |
| Züchterdorf | Simulation `zuchtsimulator` + Abschlussfrage | – | Künstliche Selektion (Wahlweg zu „Selektion erklären“) |
| Nebelwald | Simulation `gendrift-hardy-weinberg` | Variation begründen | **Zufall in Populationen** |
| Zwei Täler | Simulation `artbildung` | Selektion + Zufall | **Isolation und Artbildung** |
| Archiv | Escape-Rätsel mit `stammbaumanalyse` | Variation begründen | **Stammbäume lesen** |
| Höhle der Irrtümer | Streitgespräch gegen eine Figur, die Lamarck vertritt | – (Nebenauftrag) | Bonus: einen Hinweis im Finale gratis |
| Leuchtturm | Finale: Mystery zur Leitfrage, danach eigene Erklärung im Tagebuch | alle vier Kernfähigkeiten | Abschluss, Zusammenfassung zum Drucken |

Umfang: etwa 3–4 Doppelstunden. Schnelle Schüler machen Nebenaufträge, langsamere bekommen Förderorte.

## 6. Ablauf im Unterricht

1. **Lehrkraft** öffnet in der Tafel das Fenster „Lernwelt“ und zeigt den QR-Code. Der Einstieg kann gemeinsam am
   Beamer stattfinden (Start-Szene vorlesen, Leitfrage notieren).
2. **Schüler** scannen den QR-Code. Es gibt keine Anmeldung und keinen Namen. Der Fortschritt bleibt auf ihrem Gerät.
3. In jeder Stunde arbeiten die Schüler weiter, wo sie aufgehört haben. Beim Wechsel des Geräts hilft ein
   **Fortschrittscode** (z. B. `INSEL-7K3P`), der den Stand wiederherstellt. Er enthält nur besuchte Orte und
   Fähigkeiten, nichts Persönliches.
4. **Optional, später: Live-Übersicht** für die Lehrkraft. Die Geräte melden anonym „Ort erreicht / hängt fest“ über
   den vorhandenen Echtzeit-Raum (`spielen/echtzeit.js`, `raum.js`). Die Tafel zeigt eine Karte: wie viele sind wo,
   wo hängen viele fest. Gespeichert wird nichts.
5. **Abschluss:** Das Forschertagebuch wird als Zusammenfassung angezeigt und kann gedruckt oder als PDF gesichert
   werden. In der letzten Stunde Besprechung der Leitfrage im Plenum.

## 7. Einbindung in die bestehende Homepage

Grundsatz: **Eine Lernwelt ist ein Lernangebot.** Damit gilt alles, was es schon gibt: Ordnung nach Fach › Jahrgang
› Thema, Suche, Bearbeitung unter `lernen/#bearbeiten`, Lehrkraft-Hinweise nur mit Anmeldung, Leiste „‹ Lernangebote“.

### Ablage im Repo

```
lernen/
  welt/                       ← gemeinsamer Spieler (einmal gebaut, für alle Welten)
    spieler.js                   Karte, Rucksack, Sperren, Fortschritt, Tagebuch
    stationen/                   ein Modul je Stationstyp (infotext.js, escape.js, mystery.js, …)
    welt.css                     Aussehen, nur Werte aus gemeinsam/tokens.css
    pruefen-welt.mjs             prüft eine Welt: jedes Ziel erreichbar? jede Fähigkeit benutzt? keine Sackgasse?
  vergessene-insel/           ← eine Lernwelt = ein normaler Angebotsordner
    index.html                   lädt den Spieler
    welt.js                      die Welt als Daten (Orte, Wege, Fähigkeiten, Texte, Aufgaben)
    bilder/                      Karte, Ortsbilder (selbst erstellt, keine Schulbuch-Scans)
  zuchtsimulator/ …           ← bestehende Angebote, eingebettet als Simulations-Orte
```

- **Die Welt ist reine Daten** (`welt.js`), der Spieler ist Code. Das ist dasselbe Prinzip wie in der Lernwerkstatt:
  Eine Welt lässt sich so mit Claude entwerfen, von Hand bearbeiten und automatisch prüfen, ohne neuen Code.
- Ein Prüfskript stellt sicher, dass die Welt lösbar ist: Vom Start aus ist jeder Ort erreichbar, jede Sperre lässt
  sich öffnen, das Finale ist auf jedem Weg erreichbar, jede Fähigkeit wird mindestens einmal gebraucht. Das ist
  das wichtigste Werkzeug gegen Sackgassen.

### Lernübersicht (`lernen/`)

- Eintrag in `angebote.js` wie bisher, dazu `art: 'lernwelt'`. Die Karte bekommt eine eigene Kennzeichnung
  (Symbol „Karte“ aus `symbole.js`) und den Umfang („9 Orte · ca. 4 Doppelstunden“).
- Oben in der Lernübersicht kann ein Filter oder ein eigener Abschnitt **„Lernwelten“** stehen.
- Lehrkraft-Ansicht (angemeldet): Übersichtskarte mit allen Lösungen und Hinweisen, Ablaufplan für die Stunden,
  Kopiervorlage der Karte. Für Gäste ausgeblendet wie bisher (`data-lehrkraft`).

### Startseite

- **Keine neue Kachel**, damit die Startseite kompakt bleibt (Regel: iPad quer ohne Scrollen). Lernwelten sind über
  die Kachel „Lernangebote“ und die Suche erreichbar.
- Später, wenn es mehrere Welten gibt: In der Gastfassung könnte die Tafel-Karte „Weiterspielen: Die vergessene
  Insel“ zeigen, wenn auf dem Gerät eine begonnene Welt liegt.

### Tafel (Repo `Lehrraum`)

- Das vorhandene Fenster „Lernangebote“ zeigt Lernwelten mit QR-Code wie jedes Angebot. Dafür ist keine Änderung nötig.
- Später ein eigenes Fenster „Lernwelt“ mit der Live-Übersicht (Abschnitt 6, Punkt 4). Das ist der Anknüpfungspunkt
  an Phase 2 „Live-Unterrichtszentrale“ aus deiner Roadmap.

### Lernwerkstatt

Die Module der Lernwerkstatt (Escape Room, Mystery, Fehlerdetektiv, Entscheidungsmission) und die Stationstypen der
Lernwelt sollen **dasselbe Datenformat** nutzen. Dann ist ein einzelnes Lernprodukt aus der Lernwerkstatt auch ein
Ort, den man in eine Welt setzen kann, und beide Vorhaben bauen aufeinander auf statt nebeneinander.

## 8. Datenschutz und Regeln

- Keine Anmeldung, keine Namen, keine Daten auf dem Server. Der Fortschritt liegt im `localStorage` des
  Schülergeräts. **Das ist eine Erweiterung der bisherigen Regel** („`localStorage` nur für Einstellungen/Listen“)
  und braucht deine Zustimmung (Eintrag in `DECISIONS.md` und `CLAUDE.md`).
- Was die Schüler ins Tagebuch schreiben, bleibt auf ihrem Gerät und geht nirgendwohin.
- Lösungen stehen in `welt.js` und sind damit für findige Schüler im Quelltext lesbar. Gegen schnelles Nachsehen
  werden Antworten nur als Prüfsumme (SHA-256) gespeichert. Das ist Sichtschutz, kein Schutz: keine Klausurinhalte.
- Keine KI auf der Schülerseite. Alle Rückmeldungen sind vorab geschrieben (gestufte Hinweise, Musterlösungen,
  Kriterien zur Selbstprüfung).
- Bilder selbst erstellt oder frei lizenziert, keine Scans aus Schulbüchern.
- Handy, iPad und Beamer müssen funktionieren. Die Karte muss auch im Hochformat am Handy bedienbar sein (dort als
  Liste der erreichbaren Orte statt als große Karte).

## 9. Umsetzung in Schritten

| Schritt | Inhalt | Ergebnis |
|---|---|---|
| **1 Pilot klein** | Spieler mit Karte, Rucksack, Sperren, Fortschritt im Gerät; Stationstypen Infotext, Escape-Rätsel (Schloss, Zuordnung), Simulation mit Abschlussfrage; Prüfskript für Lösbarkeit; „Die vergessene Insel“ mit 5 Orten | im Unterricht erprobbar |
| **2 Methodenvielfalt** | Mystery, Fehlerdetektiv, Streitgespräch, Untersuchen, Datenauswertung; Figuren mit Dialog; Kombinieren von Fähigkeiten; Forschertagebuch mit Druckansicht; Fortschrittscode | volle Pilotwelt mit 9 Orten |
| **3 Lehrkraft** | Lehrkraft-Ansicht mit Lösungen und Ablaufplan; Eintrag `art: 'lernwelt'` in der Lernübersicht | alltagstauglich |
| **4 Live** | Anonyme Live-Übersicht in der Tafel über den Echtzeit-Raum | Lehrkraft sieht, wo Hilfe nötig ist |
| **5 Erstellen** | Vorlage und Kopier-Prompt, mit dem Claude aus Thema und Lernzielen eine `welt.js` entwirft; später ein Editor mit Kartenansicht in `Lehrraum` | neue Welten in wenigen Stunden statt Tagen |

Alles auf einem eigenen Zweig, veröffentlicht erst nach deiner Zustimmung.

## 10. Entscheidungen der Lehrkraft (08.12.2026)

1. **Pilotthema:** Kohlenstoffkreislauf und Energiefluss im Wald mit Nahrungsnetz, Umfang zwei Doppelstunden
   (Entwurf in Abschnitt 11), **Sek II**. „Die vergessene Insel“ bleibt als Beispiel im Konzept.
2. **Fortschritt im Schülergerät:** ja. Besuchte Orte, Fähigkeiten und Tagebuch liegen ohne Namen im `localStorage`
   des Schülergeräts; dazu ein Fortschrittscode für den Gerätewechsel. Regel in `CLAUDE.md` und `DECISIONS.md` ergänzt.
3. **Sozialform:** beides möglich. Jede Welt funktioniert allein oder als Team an einem Gerät; keine Rollen im Team.
4. **Erzählung:** Rahmengeschichte. Einstieg mit Leitfrage, wenige Figuren an einzelnen Orten, Finale; kein
   durchgehendes Abenteuer mit viel Text.
5. **Name:** noch offen, Arbeitstitel „Lernwelten“.

## 11. Pilotwelt: „Die Spur des Kohlenstoffs“ (Wald, Sek II, zwei Doppelstunden)

Stufe: **Sek II**. Vorausgesetzt werden die Summengleichungen von Fotosynthese und Zellatmung aus der Sek I (die
Grundlagenhütte frischt sie auf). Schwerpunkt sind Bilanzen und Bewertung: Brutto- und Nettoprimärproduktion,
Atmungsverluste, ökologische Effizienz, Wald als Kohlenstoffsenke oder -quelle.

### Rahmengeschichte

Die Gemeinde streitet über ihren alten Buchenwald. Die einen wollen ihn als Klimaschützer unter Schutz stellen, die
anderen sagen: „Alte Bäume binden kaum noch CO₂ – lieber ernten, Holz verbauen und neu pflanzen.“ Die Försterin soll
ein Gutachten schreiben und schickt den Kurs als Forschungsteam los. Die Schüler folgen dem Kohlenstoff und der
Energie durch den Wald und sammeln Belege.

**Leitfrage:** *Ist der alte Buchenwald eine Kohlenstoffsenke – und warum braucht er trotzdem jeden Tag neues
Sonnenlicht, während sein Kohlenstoff immer wieder verwendet wird?* Kern der Reihe: **Stoffe kreisen, Energie fließt**,
und beides lässt sich bilanzieren.

### Fähigkeiten

| Fähigkeit | Inhalt | Gebraucht in |
|---|---|---|
| **Kohlenstoff fixieren** | Fotosynthese als CO₂-Fixierung; Abhängigkeit von Licht und CO₂; Kompensationspunkt; Brutto- vs. Netto-Fotosynthese | Atem des Waldes, Finale |
| **Nahrungsnetz analysieren** | Trophiestufen, Allesfresser auf mehreren Stufen, Weide- und Zersetzernahrungskette, indirekte Folgen beim Ausfall einer Art | Hochsitz, Finale |
| **Destruenten bilanzieren** | Im Wald läuft der größte Teil der Biomasse über die Zersetzer; Mineralisierung, Humus als Speicher; Abbaurate hängt von Temperatur und Feuchte ab | Atem des Waldes, Finale |
| **Atmung bilanzieren** | BPP − Atmung der Pflanzen = NPP; NPP − Atmung der Konsumenten und Destruenten = Netto-Ökosystemproduktion (NEP); NEP > 0 heißt Senke | Finale |
| **Energiefluss quantifizieren** | Energieflussdiagramm einer Trophiestufe (aufgenommen, assimiliert, veratmet, ausgeschieden, nicht genutzt); ökologische Effizienz meist 5–20 %, „10 %“ ist eine Faustregel | Finale |

Kombinationen im Finale: *Kohlenstoff fixieren + Destruenten bilanzieren + Atmung bilanzieren* → **Kohlenstoffbilanz
des Waldes**; *Nahrungsnetz analysieren + Energiefluss quantifizieren* → **Energiefluss durch das Ökosystem**.

### Karte

```mermaid
flowchart LR
  F0[Forsthaus<br/>Start: Streitfall, Leitfrage] --> L[Lichtung<br/>Simulation Wasserpest-Labor + Lichtkurve]
  F0 --> B[Waldboden<br/>Streubeutel-Versuch auswerten]
  F0 --> N[Fuchsbau<br/>Nahrungsnetz analysieren]
  L -- Kohlenstoff fixieren --> A[Atem des Waldes<br/>CO₂-Bilanz über ein Jahr]
  B -- Destruenten bilanzieren --> A
  N -- Nahrungsnetz analysieren --> H[Hochsitz<br/>Energieflussdiagramm]
  N -. Nebenauftrag .-> R[Mäusejahr<br/>Simulation Räuber-Beute]
  L -. Nebenauftrag .-> S[Waldsee<br/>Mystery Fischsterben]
  F0 -. Nebenauftrag .-> K[Alte Buche<br/>Streitgespräch]
  A -- Atmung bilanzieren --> Z[Gutachten im Forsthaus<br/>Finale]
  H -- Energiefluss quantifizieren --> Z
  F0 -. Förderort .-> G[Grundlagenhütte<br/>Wiederholung Sek I]
```

### Orte

| Ort | Methode | Sperre | Aufgabe (Kurzfassung) | Gewinn |
|---|---|---|---|---|
| **Forsthaus** (Start) | Infotext, Rahmengeschichte | – | Streitfall der Gemeinde, Leitfrage; eigene Vermutung „Senke oder nicht?“ mit Begründung ins Tagebuch | Forschertagebuch, Karte |
| **Lichtung** | Simulation `wasserpest-labor` + Datenauswertung | – | Mit der Simulation die Lichtabhängigkeit prüfen; dann eine Lichtkurve eines Buchenblatts (Sonnen- und Schattenblatt) deuten: Kompensationspunkt, Sättigung, warum Netto- kleiner als Brutto-Fotosynthese ist | Kohlenstoff fixieren |
| **Waldboden** | Datenauswertung + Escape-Rätsel | – | Streubeutel-Versuch: Masseverlust von Buchenlaub über 12 Monate bei zwei Maschenweiten (mit/ohne Bodentiere) und zwei Standorten; Schlüsse ergeben den Code. Frage: „Welcher Anteil der jährlichen Laubmenge wird nie gefressen, sondern zersetzt?“ | Destruenten bilanzieren |
| **Fuchsbau** | Zuordnung + Entscheidung | – | Nahrungsnetz aus 12 Waldarten knüpfen, Trophiestufen bestimmen (Eichelhäher und Wildschwein auf mehreren Stufen); dann: „Ein Pilz befällt die Buchen und die Mast fällt aus. Was passiert mit Mäusen, Eichelhähern, Füchsen, Habichten?“ – Folgen in Reihenfolge und mit Begründung | Nahrungsnetz analysieren |
| **Atem des Waldes** | Datenauswertung, Rechnen | Kohlenstoff fixieren + Destruenten bilanzieren | Vereinfachte Messdaten eines Messturms: CO₂-Tagesgang im Sommer und Winter, dazu Jahreswerte (Modellwerte, z. B. BPP 1400, Atmung der Pflanzen 700, Atmung von Tieren und Zersetzern 500 g C/m²·a). NPP und NEP berechnen; entscheiden, ob der Wald eine Senke ist | Atmung bilanzieren |
| **Hochsitz** | Datenauswertung, Rechnen | Nahrungsnetz analysieren | Energieflussdiagramm für Raupen und Meisen aus einer Tabelle vervollständigen; ökologische Effizienz berechnen; erklären, warum Meisen (gleichwarm) weniger weitergeben als Raupen; „Wo ist die Energie geblieben?“ | Energiefluss quantifizieren |
| **Alte Buche** (Nebenauftrag) | Streitgespräch | – | Ein Waldbesitzer behauptet: „Alte Wälder sind CO₂-neutral, also abholzen und neu pflanzen.“ Mit Argumenten aus einer Auswahl antworten; erst mit „Atmung bilanzieren“ lässt sich das letzte Argument freischalten (Bodenkohlenstoff, Zeit bis zum Ausgleich der Ernte) | Hinweis-Joker für das Finale |
| **Mäusejahr** (Nebenauftrag) | Simulation `raeuber-beute` | – | Nach einer Buchenmast: Wie entwickeln sich Mäuse und Füchse? Modell und Wirklichkeit vergleichen | Hinweis-Joker für das Finale |
| **Waldsee** (Nebenauftrag) | Mystery `mystery-fischsterben` | – | Transfer: dieselben Prozesse (Fotosynthese, Atmung, Zersetzung) im Gewässer | Hinweis-Joker für das Finale |
| **Grundlagenhütte** (Förderort) | Infotext mit Kontrollfragen | – | Summengleichungen von Fotosynthese und Zellatmung, Produzent/Konsument/Destruent, Energieformen | – (wird nach zwei Fehlversuchen angeboten) |
| **Gutachten im Forsthaus** (Finale) | Zuordnung + Bilanz + Bewertung + Tagebuch | Atmung bilanzieren + Energiefluss quantifizieren | 1. Kohlenstoffkreislauf mit Speichern (Atmosphäre, Biomasse, Streu, Humus, Holzprodukte) und Flüssen legen. 2. Energiefluss dazulegen: Sonne hinein, Wärme hinaus. 3. Fall: „Ein Reh frisst ein Buchenblatt“ – Kohlenstoff und Energie getrennt verfolgen. 4. Gutachten: Empfehlung an die Gemeinde (schützen, ernten und verbauen, oder Mischform) mit Kriterien, Gegenargument und Unsicherheiten. 5. Vergleich mit der Vermutung vom Start | Gutachten (Zusammenfassung zum Drucken) |

### Fehlvorstellungen, die die Welt gezielt aufgreift

| Fehlvorstellung | Wo sie auftaucht |
|---|---|
| Alte Wälder binden gar kein CO₂ mehr. | Atem des Waldes, Alte Buche |
| Pflanzen atmen nur nachts (oder gar nicht). | Lichtung (Netto- vs. Brutto-Fotosynthese), Atem des Waldes |
| Energie kreist wie der Kohlenstoff. | Hochsitz, Finale Schritt 2 |
| Der meiste Kohlenstoff im Wald steckt in den Bäumen. | Waldboden, Finale Schritt 1 (Humus) |
| Die 10-%-Regel ist ein festes Naturgesetz. | Hochsitz |
| Was gefressen wird, wird vollständig in Körpermasse umgesetzt. | Hochsitz (Energieflussdiagramm) |

### Zeitplan

| Stunde | Ablauf |
|---|---|
| **Doppelstunde 1** | 10 min gemeinsamer Start am Beamer (Streitfall, Vermutung notieren) · 70 min freie Erkundung: Lichtung, Waldboden, Fuchsbau in beliebiger Reihenfolge, Schnelle weiter zu Hochsitz oder Atem des Waldes · 10 min Blitzlicht: „Senke oder nicht – was spricht bisher wofür?“ |
| **Doppelstunde 2** | 50 min Weiterspielen: Atem des Waldes, Hochsitz; Nebenaufträge für Schnelle · 25 min Finale mit Gutachten · 15 min Plenum: Empfehlungen vergleichen, Merksatz „Stoffe kreisen, Energie fließt“ |

Pro Ort 10–15 Minuten, Atem des Waldes und Hochsitz eher 15–20. Das Gutachten aus dem Finale eignet sich als
Hausaufgabe oder als Grundlage einer Klausuraufgabe mit anderen Daten.

### Was für den Pilot zu bauen ist

- Spieler mit Karte, Rucksack, Sperren (auch zwei Fähigkeiten zugleich), Fortschritt im Gerät und Forschertagebuch.
- Stationstypen: Infotext, Simulation mit Abschlussfrage, Datenauswertung mit Rechnung (Diagramm, Tabelle,
  Zahleneingabe mit Toleranz), Escape-Rätsel (Code), Zuordnung mit Pfeilen (Nahrungsnetz, Kreislauf,
  Energieflussdiagramm), Entscheidung mit Begründung, Streitgespräch, Tagebuch-Eintrag mit Kriterien zur Selbstprüfung.
- Bilder: Waldkarte, Arten des Nahrungsnetzes, Messturm – als eigene SVG-Zeichnungen.
- Daten: Lichtkurve, Streubeutel-Versuch, CO₂-Tagesgang, Jahresbilanz, Energiewerte – als „vereinfachte Modellwerte“
  gekennzeichnet; Größenordnungen vor dem Bau gegen Literatur prüfen.
- Eingebettete Lernangebote: `wasserpest-labor`, `raeuber-beute`, `mystery-fischsterben` (unverändert).
- Lehrkraft-Ansicht: Lösungen, Rechenwege, Zeitplan, typische Fehler, Erwartungshorizont für das Gutachten.

## 12. Stand des Pilots (08.12.2026, Zweig `lernwelten-pilot`)

Gebaut und im Browser durchgespielt (alle 11 Orte über die Oberfläche gelöst, hell/dunkel, Handy 375 px, Desktop):

- **Spieler** `lernen/welt/spieler.js` + `welt.css`: Karte (SVG, auf dem Handy als Liste), Rucksack, Sperren mit
  Hinweis „gibt es: …“, Fortschritt im `localStorage`, Fortschrittscode (`SPUR-…`), Forschertagebuch mit
  Druckansicht, Lehrkraft-Leiste (nur angemeldet: Lösungen zeigen, alle Orte öffnen), Förderort-Hinweis nach zwei
  Fehlversuchen. Seit 10.12.2026: „Neu beginnen“ (alles zurücksetzen, Tagebuch wahlweise behalten) und
  „Ort wiederholen“ (einen erledigten Ort neu durchlaufen; andere Orte und Tagebuch bleiben).
  Aufgabentyp `begruendung` mit `kriterien`: erst Checkliste (jeden Punkt „steht drin“ oder „fehlt noch“ einschätzen,
  dabei ergänzen), dann Musterlösung; die Einschätzung wird nicht gespeichert. Regel für Auswahlaufgaben: Die richtige
  Antwort darf nicht die längste sein (Details in die Erklärung).
- **Aufgabentypen:** `text`, `auswahl` (eine oder mehrere richtig, Erklärung je Antwort), `zahl` (Toleranz,
  typische Fehler mit eigener Rückmeldung), `code`, `reihenfolge`, `zuordnung`, `streit` (Argumente können eine
  Fähigkeit verlangen), `labor` (Lernangebot eingebettet, Leiste darin ausgeblendet), `tagebuch` (Kriterien zur
  Selbstprüfung, frühere Notiz anzeigen). Inhaltsbausteine: Absatz, Figur, Merke, Formel, Liste, Tabelle, Diagramm.
- **Prüfskript** `node lernen/welt/pruefen-welt.mjs [ordner]`: Erreichbarkeit aller Orte, genau ein Finale, jede
  Fähigkeit vergeben und gebraucht, Aufgaben vollständig, eingebettete Angebote vorhanden.
- **Pilotwelt** `lernen/spur-des-kohlenstoffs/` mit Eintrag in `lernen/angebote.js`.

Abweichungen vom Entwurf oben:
- Ortsnamen: „Atem des Waldes“ heißt **Messturm**, das Finale findet im **Gemeinderat** statt (nicht im Forsthaus).
- Waldboden: Streubeutel-Versuch mit drei Fragen, deren Ziffern das Codeschloss öffnen (statt „Bild untersuchen“).
  Der Aufgabentyp „Untersuchen“ (Bild mit antippbaren Stellen) ist noch nicht gebaut.
- Lösungen stehen im Klartext in `welt.js` (nicht als Prüfsumme). Bei Zahlen und Zuordnungen braucht die
  Rückmeldung den Wert; der Schutz wäre ohnehin nur Sichtschutz.
- Abzeichen der Nebenaufträge erscheinen im Gutachten, geben aber keinen Hinweis-Joker (Tipps sind ohnehin frei).
- Ein Streitgespräch beginnt nach dem Neuladen von vorn (nur ganze Schritte werden gespeichert).

Offen: Fachliche Durchsicht der Texte und Modellwerte durch die Lehrkraft; Erprobung auf iPad und am Beamer;
Fortschritt auf Schülergeräten im Schul-WLAN; Live-Übersicht für die Lehrkraft (Schritt 4); Name der Reihe.

## 13. Überarbeitung auf Oberstufenniveau (08.12.2026)

Eine Durchsicht ergab: Viele Aufgaben waren Auswahlfragen mit offensichtlich falschen Ablenkern, Fuchsbau und
Waldboden lagen eher auf Sek-I-Niveau, und am Hochsitz wurden Wachstumseffizienzen fälschlich mit der 10-%-Regel
verglichen. Überarbeitet:

- **Neuer Aufgabentyp `begruendung`:** Die Schülerin oder der Schüler schreibt zuerst eine eigene Antwort (Mindestlänge,
  Standard 80 Zeichen). Erst danach erscheinen Musterlösung und Kriterien zum Selbstvergleich; die Antwort kann
  ergänzt werden und landet im Gutachten. Prüfskript verlangt `frage` und `musterloesung`.
- **Operatoren der Oberstufe:** Erläutern, Beurteilen, Bewerten, Erklären mit Musterlösung an Lichtung (Sonnen-/
  Schattenblatt), Waldboden (saure Böden als Speicher), Fuchsbau (Mastjahr, bottom-up), Hochsitz (Sperber),
  Alte Buche (stärkstes Gegenargument) und Gemeinderat (Kohlenstoff und Energie eines Buchenblatts getrennt).
- **Fachfehler behoben:** Am Hochsitz werden Wachstumseffizienz (innerhalb einer Stufe) und ökologische Effizienz
  (zwischen Stufen, hier 1,5 ÷ 140 ≈ 1,1 %) getrennt berechnet; die 10-%-Regel gilt als Faustregel (real etwa 1–20 %).
- **Neue Inhalte:** Lichtsättigung (Calvin-Zyklus begrenzt), Brutto mit Hinweis auf Fotorespiration; Streubeutel
  mit Anteilsrechnung (53 %), exponentiellem Abbau und Versuchskritik (Code 524); Individuen-, Biomasse- und
  Energiepyramide (umgekehrte Pyramiden); Ernte-Rechnung am Messturm (Ausgleich nach 25 Jahren, Vorteil ohne Ernte
  50 t C/ha) und globale Einordnung (≈ 1,1 ha Buchenwald je 8 t CO₂, Umrechnung C → CO₂, Bundeswaldinventur 2022);
  Verbrennung und fossiler Kohlenstoff im Kreislauf; Energie-Aussagen auf Sek-II-Niveau.
- **Streitgespräch:** Je Zug zwei plausible Argumente, das fachlich stärkere ist zu wählen; die Holznutzung
  (Substitution) wird als echtes Gegenargument anerkannt.
- Mäusejahr und Waldsee: anspruchsvollere Abschlussfragen (Grenzen von Lotka-Volterra; Kausalkette der
  Eutrophierung).

**Zeit:** Die Hauptorte sind länger geworden. Ob zwei Doppelstunden reichen, zeigt erst die Erprobung; die drei Nebenaufträge eignen
sich als Zusatz für Schnelle oder als Hausaufgabe. Alle Zahlen sind als vereinfachte Modellwerte gekennzeichnet –
bitte fachlich gegenlesen, vor allem Streubeutel-, Pyramiden- und Ernte-Werte.
