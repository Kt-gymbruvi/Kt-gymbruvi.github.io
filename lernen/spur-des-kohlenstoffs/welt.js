/* Lernwelt „Die Spur des Kohlenstoffs“ – Kohlenstoffkreislauf, Energiefluss und Nahrungsnetz im Wald (Sek II).
   Konzept: docs/KONZEPT-LERNWELTEN.md, Abschnitt 11. Gezeichnet von lernen/welt/spieler.js.
   Lösbarkeit prüfen: node lernen/welt/pruefen-welt.mjs lernen/spur-des-kohlenstoffs

   Alle Zahlen sind vereinfachte Modellwerte in realistischen Größenordnungen (gekennzeichnet).
   Lösungen stehen hier im Quelltext: nur Sichtschutz, keine Klausurinhalte. */
window.LERNWELT = {
  id: 'spur-des-kohlenstoffs',
  kurz: 'SPUR',
  titel: 'Die Spur des Kohlenstoffs',
  untertitel: 'Lernwelt · Biologie Sek II · Ökologie',
  leitfrage:
    'Ist der alte Buchenwald eine Kohlenstoffsenke – und warum braucht er trotzdem jeden Tag neues Sonnenlicht, während sein Kohlenstoff immer wieder verwendet wird?',
  gutachtenTitel: 'Gutachten für den Gemeinderat',
  lehrkraft:
    'Zwei Doppelstunden. Ablauf, Lösungen und typische Fehler: docs/KONZEPT-LERNWELTEN.md, Abschnitt 11. Fortschritt liegt nur auf den Schülergeräten.',

  faehigkeiten: [
    { id: 'fixieren', name: 'Kohlenstoff fixieren', text: 'Pflanzen binden CO₂ aus der Luft durch Fotosynthese. Was du misst, ist die Netto-Fotosynthese: Brutto-Fotosynthese minus Atmung des Blattes.' },
    { id: 'netz', name: 'Nahrungsnetz analysieren', text: 'Du kannst Arten Trophiestufen zuordnen, Pfeile richtig lesen und indirekte Folgen im Netz vorhersagen.' },
    { id: 'zersetzer', name: 'Destruenten bilanzieren', text: 'Im Wald läuft der größte Teil der Biomasse nicht über Pflanzenfresser, sondern über die Zersetzer. Sie geben den Kohlenstoff als CO₂ zurück – ein Teil bleibt als Humus im Boden.' },
    { id: 'atmung', name: 'Atmung bilanzieren', text: 'BPP − Atmung der Pflanzen = NPP. NPP − Atmung von Tieren und Zersetzern = NEP. Ist die NEP positiv, ist der Wald eine Senke.' },
    { id: 'energie', name: 'Energiefluss quantifizieren', text: 'Von Stufe zu Stufe geht der größte Teil der Energie als Wärme (Atmung) und über Kot an die Zersetzer verloren. Die ökologische Effizienz liegt meist bei 5–20 %.' },
    { id: 'streit', name: 'Streitgespräch gewonnen', abzeichen: true, text: 'Du hast den Waldbesitzer mit Fachargumenten überzeugt.' },
    { id: 'maeuse', name: 'Mäusejahr erforscht', abzeichen: true, text: 'Du weißt, warum Räuber ihrer Beute zeitversetzt folgen.' },
    { id: 'see', name: 'Waldsee aufgeklärt', abzeichen: true, text: 'Du hast dieselben Prozesse in einem anderen Ökosystem wiedererkannt.' },
    { id: 'gutachten', name: 'Gutachten geschrieben', abzeichen: true, text: 'Du hast die Leitfrage mit Belegen beantwortet.' },
  ],

  karte: {
    wege: [
      ['forsthaus', 'lichtung'],
      ['forsthaus', 'waldboden'],
      ['forsthaus', 'fuchsbau'],
      ['forsthaus', 'grundlagen'],
      ['lichtung', 'atem'],
      ['waldboden', 'atem'],
      ['fuchsbau', 'hochsitz'],
      ['lichtung', 'altebuche'],
      ['lichtung', 'waldsee'],
      ['fuchsbau', 'maeusejahr'],
      ['atem', 'gemeinderat'],
      ['hochsitz', 'gemeinderat'],
    ],
    baeume: [
      [60, 80, 46], [150, 60, 38], [250, 90, 44], [400, 50, 34], [620, 40, 40], [840, 70, 50], [950, 140, 40],
      [40, 380, 40], [90, 440, 30], [960, 420, 44], [900, 470, 30], [380, 470, 36], [640, 470, 34], [560, 230, 30],
      [180, 300, 30], [820, 290, 30], [440, 160, 26], [700, 280, 24], [300, 590, 36], [720, 600, 40], [980, 600, 30],
    ],
    seen: [[110, 470, 90, 55]],
  },

  orte: [
    /* ---------------- Start ---------------- */
    {
      id: 'forsthaus',
      name: 'Forsthaus',
      methode: 'Auftrag und Leitfrage',
      symbol: 'w-haus',
      pos: [500, 490],
      gibt: [],
      abschlussTitel: 'Auftrag angenommen',
      abschluss: 'Wähle auf der Karte deinen ersten Ort: <strong>Lichtung</strong>, <strong>Waldboden</strong> oder <strong>Fuchsbau</strong>. Die Reihenfolge bestimmst du.',
      schritte: [
        {
          typ: 'text',
          titel: 'Ein Brief aus dem Rathaus',
          inhalt: [
            { art: 'figur', name: 'Försterin Brandt', text: 'Gut, dass ihr da seid! Der Gemeinderat streitet über unseren alten Buchenwald. Die einen wollen ihn als Klimaschützer unter Schutz stellen. Die anderen sagen: <em>„Alte Bäume binden kaum noch CO₂ – lieber ernten, das Holz verbauen und neu pflanzen.“</em>' },
            { art: 'figur', name: 'Försterin Brandt', text: 'Ich soll bis nächste Woche ein Gutachten schreiben und habe keine Zeit. Ihr seid ab heute mein Forschungsteam. Folgt dem Kohlenstoff – und der Energie – durch den Wald und sammelt Belege.' },
            'Auf der Karte siehst du die Orte des Waldes. Manche sind noch verschlossen: Dort kommst du erst weiter, wenn du an einem anderen Ort die nötige <strong>Fähigkeit</strong> gesammelt hast. Die Reihenfolge bestimmst du selbst.',
            { art: 'merke', text: '<strong>Leitfrage:</strong> Ist der alte Buchenwald eine Kohlenstoffsenke – und warum braucht er trotzdem jeden Tag neues Sonnenlicht, während sein Kohlenstoff immer wieder verwendet wird?' },
          ],
          weiter: 'Auftrag annehmen',
        },
        {
          typ: 'tagebuch',
          titel: 'Deine Vermutung',
          kurz: 'Vermutung zu Beginn',
          frage: 'Was vermutest du: Nimmt ein alter Buchenwald insgesamt mehr CO₂ auf, als er abgibt? Begründe kurz mit dem, was du schon weißt.',
          platzhalter: 'Ich vermute, dass …, weil …',
          mindestens: 30,
          weiter: 'Vermutung notieren',
        },
      ],
    },

    /* ---------------- Lichtung ---------------- */
    {
      id: 'lichtung',
      name: 'Lichtung',
      methode: 'Simulation und Lichtkurve',
      symbol: 'w-sonne',
      pos: [270, 375],
      gibt: ['fixieren'],
      schritte: [
        {
          typ: 'labor',
          titel: 'Im Labor: Wovon hängt die Fotosynthese ab?',
          inhalt: [
            'Auf der Lichtung steht ein kleines Feldlabor. Bevor du die Buchen untersuchst, prüfst du an der Wasserpest, wovon die Fotosynthese abhängt.',
            { art: 'liste', punkte: ['Verändere den Lampenabstand und beobachte die Gasblasen pro Minute.', 'Probiere mindestens einen weiteren Faktor aus (z. B. Temperatur oder CO₂).', 'Merke dir: Ab wann bringt mehr Licht nichts mehr?'] },
          ],
          angebot: 'wasserpest-labor',
          laborName: 'Wasserpest-Labor',
        },
        {
          typ: 'auswahl',
          frage: 'Die Gasblasen der Wasserpest bestehen vor allem aus Sauerstoff. Was zeigt ihre Anzahl genau an?',
          optionen: [
            { text: 'Den Sauerstoff, den die Pflanze insgesamt durch Fotosynthese bildet.', erklaerung: 'Fast – aber einen Teil dieses Sauerstoffs verbraucht die Pflanze sofort selbst bei der Zellatmung. Er steigt nie als Blase auf.' },
            { text: 'Den Sauerstoff, der nach Abzug der eigenen Zellatmung übrig bleibt (Netto-Fotosynthese).', richtig: true, erklaerung: 'Gemessen wird immer die Netto-Fotosynthese. Die Brutto-Fotosynthese ist größer – um genau den Teil, den die Pflanze selbst veratmet.' },
            { text: 'Das CO₂, das die Pflanze bei der Atmung abgibt.', erklaerung: 'Die Blasen bilden sich bei Licht und werden mit mehr Licht mehr. Das passt zur Fotosynthese, nicht zur Atmung.' },
          ],
          hinweise: ['Atmet eine Pflanze auch, während sie Fotosynthese betreibt?', 'Ja – Zellatmung läuft Tag und Nacht. Ein Teil des gebildeten Sauerstoffs wird also gleich wieder verbraucht.'],
          loesung: 'Netto-Fotosynthese.',
        },
        {
          typ: 'text',
          titel: 'Lichtkurven der Buche',
          inhalt: [
            'Eine Buche hat zwei Sorten Blätter: <strong>Sonnenblätter</strong> in der Krone und <strong>Schattenblätter</strong> innen und unten. An beiden wurde die CO₂-Aufnahme bei verschiedener Beleuchtungsstärke gemessen. Negative Werte bedeuten: Das Blatt gibt CO₂ ab.',
            {
              art: 'diagramm',
              titel: 'Netto-CO₂-Aufnahme von Buchenblättern',
              x: { titel: 'Beleuchtungsstärke in 1000 Lux', werte: [0, 1, 2, 5, 10, 20, 40, 60], striche: [0, 10, 20, 30, 40, 50, 60] },
              y: { titel: 'mg CO₂ / (dm² · h)', min: -2, max: 16, striche: [-2, 0, 2, 4, 6, 8, 10, 12, 14, 16] },
              reihen: [
                { name: 'Sonnenblatt', werte: [-1, 0, 1.5, 5, 9, 13, 15, 15.5] },
                { name: 'Schattenblatt', werte: [-0.3, 1.2, 2.6, 4.4, 5.2, 5.4, 5.4, 5.4] },
              ],
              quelle: 'Vereinfachte Modellwerte in realistischer Größenordnung.',
            },
            {
              art: 'tabelle',
              titel: 'Die Messwerte',
              kopf: ['Beleuchtungsstärke (Lux)', '0', '1000', '2000', '5000', '10 000', '20 000', '40 000', '60 000'],
              zeilen: [
                ['Sonnenblatt', -1, 0, 1.5, 5, 9, 13, 15, 15.5],
                ['Schattenblatt', -0.3, 1.2, 2.6, 4.4, 5.2, 5.4, 5.4, 5.4],
              ],
            },
          ],
          weiter: 'Kurven auswerten',
        },
        {
          typ: 'zahl',
          frage: 'Bei welcher Beleuchtungsstärke liegt der <strong>Lichtkompensationspunkt</strong> des Sonnenblatts?',
          einheit: 'Lux',
          antwort: 1000,
          toleranz: 150,
          typischeFehler: [{ wert: 0, text: 'Bei 0 Lux gibt das Blatt CO₂ ab – das ist die Atmung im Dunkeln. Gesucht ist der Punkt, an dem Aufnahme und Abgabe gleich groß sind.' }],
          erklaerung: 'Bei etwa 1000 Lux nimmt das Blatt genauso viel CO₂ auf, wie es veratmet – die Kurve schneidet die Nulllinie.',
          hinweise: ['Am Kompensationspunkt ist die Netto-CO₂-Aufnahme genau null.', 'Lies ab, wo die Kurve des Sonnenblatts die Nulllinie schneidet.'],
          loesung: 'etwa 1000 Lux',
        },
        {
          typ: 'zahl',
          frage: 'Wie groß ist die <strong>Brutto-Fotosynthese</strong> des Sonnenblatts bei 20 000 Lux? Nimm an, dass die Atmung bei Licht genauso groß ist wie im Dunkeln.',
          einheit: 'mg CO₂ / (dm² · h)',
          antwort: 14,
          toleranz: 0.3,
          typischeFehler: [
            { wert: 13, text: '13 ist die Netto-Fotosynthese, die du direkt abliest. Brutto heißt: einschließlich der CO₂-Menge, die das Blatt gleichzeitig veratmet.' },
            { wert: 12, text: 'Die Atmung muss addiert werden, nicht abgezogen: Die Pflanze hat mehr CO₂ gebunden, als die Messung zeigt.' },
          ],
          erklaerung: 'Netto 13 + Atmung 1 = Brutto 14 mg CO₂ pro dm² und Stunde.',
          hinweise: ['Brutto = Netto + Atmung.', 'Die Atmung liest du bei 0 Lux ab: 1 mg CO₂ pro dm² und Stunde.'],
          loesung: '14',
        },
        {
          typ: 'auswahl',
          frage: 'Warum kommen Schattenblätter im dunklen Inneren der Krone besser zurecht als Sonnenblätter?',
          optionen: [
            { text: 'Sie haben eine geringere Atmung und erreichen deshalb schon bei weniger Licht den Kompensationspunkt.', richtig: true, erklaerung: 'Genau: niedrigere Atmung, niedrigerer Kompensationspunkt (ca. 300 Lux). Dafür ist ihre maximale Fotosyntheseleistung viel kleiner.' },
            { text: 'Sie betreiben bei jeder Beleuchtungsstärke mehr Fotosynthese.', erklaerung: 'Schau auf hohe Beleuchtungsstärken: Dort ist das Sonnenblatt fast dreimal so leistungsfähig.' },
            { text: 'Sie brauchen gar kein Licht.', erklaerung: 'Auch Schattenblätter haben im Dunkeln eine negative Bilanz – nur eine kleinere.' },
          ],
          hinweise: ['Vergleiche die beiden Kurven bei 0 Lux und bei 1000 Lux.'],
          loesung: 'Geringere Atmung → niedrigerer Kompensationspunkt.',
        },
        {
          typ: 'tagebuch',
          kurz: 'Belege von der Lichtung',
          frage: 'Was nimmst du für das Gutachten mit? Erkläre in zwei Sätzen, woher der Kohlenstoff im Holz der Buche kommt und warum die Messung im Wald immer kleiner ist als die tatsächliche Fotosynthese.',
          mindestens: 50,
        },
      ],
    },

    /* ---------------- Waldboden ---------------- */
    {
      id: 'waldboden',
      name: 'Waldboden',
      methode: 'Versuch auswerten, Codeschloss',
      symbol: 'mikroskop',
      pos: [500, 340],
      gibt: ['zersetzer'],
      schritte: [
        {
          typ: 'text',
          titel: 'Die verschlossene Kiste',
          inhalt: [
            'Unter einer Buche findest du eine verschlossene Kiste mit einem Zahlenschloss. Daneben liegen die Aufzeichnungen eines <strong>Streubeutel-Versuchs</strong>: Buchenlaub wurde in Netzbeutel gefüllt und ein Jahr lang auf den Waldboden gelegt.',
            { art: 'liste', punkte: ['<strong>Feines Netz</strong> (0,05 mm): Nur Pilze und Bakterien kommen hinein.', '<strong>Grobes Netz</strong> (5 mm): Auch Bodentiere wie Regenwürmer, Asseln und Springschwänze kommen hinein.', 'Zwei Standorte: <strong>saurer Boden</strong> (Moder) und <strong>kalkreicher Boden</strong> (Mull, viele Regenwürmer).'] },
            {
              art: 'tabelle',
              titel: 'Verbleibende Laubmasse in % der Ausgangsmasse',
              kopf: ['Beutel / Standort', '0 Monate', '3', '6', '9', '12'],
              zeilen: [
                ['fein, sauer', 100, 95, 90, 86, 82],
                ['grob, sauer', 100, 88, 78, 70, 62],
                ['fein, kalkreich', 100, 92, 85, 79, 74],
                ['grob, kalkreich', 100, 75, 55, 40, 28],
              ],
              quelle: 'Vereinfachte Modellwerte in realistischer Größenordnung.',
            },
            'Jede richtige Antwort verrät dir eine Ziffer des Schlosses.',
          ],
          weiter: 'Aufzeichnungen auswerten',
        },
        {
          typ: 'auswahl',
          frage: 'Ziffer 1: Was zeigt der Vergleich von feinem und grobem Netz?',
          optionen: [
            { text: 'Nur Bodentiere bauen Laub ab; Pilze und Bakterien spielen keine Rolle.', erklaerung: 'Auch im feinen Netz nimmt die Masse ab – dort arbeiten nur Mikroorganismen.' },
            { text: 'Mikroorganismen bauen auch allein ab, aber Bodentiere beschleunigen den Abbau deutlich, weil sie das Laub zerkleinern.', richtig: true, erklaerung: 'Richtig – die erste Ziffer ist <strong>3</strong>. Zerkleinertes Laub hat eine viel größere Oberfläche für Pilze und Bakterien.' },
            { text: 'Das grobe Netz lässt Laub herausfallen; der Unterschied ist ein Messfehler.', erklaerung: 'Möglicher Einwand – aber dann wäre der Unterschied am kalkreichen Standort mit vielen Regenwürmern nicht so viel größer.' },
          ],
          hinweise: ['Vergleiche „fein, sauer“ mit „grob, sauer“ nach 12 Monaten. Was ist in beiden Beuteln passiert?'],
          loesung: 'Bodentiere beschleunigen (Ziffer 3).',
        },
        {
          typ: 'auswahl',
          frage: 'Ziffer 2: Am kalkreichen Standort sind nach einem Jahr nur noch 28 % übrig, am sauren noch 62 %. Was folgt daraus für den Waldboden?',
          optionen: [
            { text: 'Am sauren Standort sammelt sich mehr Streu an; der Kohlenstoff bleibt dort länger im Boden gespeichert.', richtig: true, erklaerung: 'Richtig – die zweite Ziffer ist <strong>7</strong>. Langsamer Abbau bedeutet dicke Streu- und Humusauflagen.' },
            { text: 'Am kalkreichen Standort wächst weniger Laub nach.', erklaerung: 'Der Versuch misst den Abbau, nicht das Wachstum.' },
            { text: 'Am sauren Standort leben mehr Regenwürmer.', erklaerung: 'Umgekehrt: Regenwürmer meiden saure Böden. Deshalb ist der Abbau dort langsamer.' },
          ],
          hinweise: ['Was passiert mit Laub, das nicht abgebaut wird? Es bleibt liegen – Jahr für Jahr kommt neues dazu.'],
          loesung: 'Mehr Streu, längere Speicherung (Ziffer 7).',
        },
        {
          typ: 'auswahl',
          frage: 'Ziffer 3: Wohin gelangt der Kohlenstoff aus dem abgebauten Laub überwiegend?',
          optionen: [
            { text: 'Er wird vernichtet.', erklaerung: 'Atome werden in der Biologie nicht vernichtet. Wo ist er hin?' },
            { text: 'Er wird als Mineralstoff von den Wurzeln wieder aufgenommen.', erklaerung: 'Mineralstoffe wie Nitrat oder Phosphat werden frei und wieder aufgenommen – Kohlenstoff nehmen Pflanzen aber nicht über die Wurzel auf.' },
            { text: 'Die Zersetzer veratmen ihn größtenteils zu CO₂; ein kleinerer Teil wird zu Humus.', richtig: true, erklaerung: 'Richtig – die dritte Ziffer ist <strong>5</strong>. Zersetzer sind Lebewesen mit Zellatmung. Ihr CO₂ steigt aus dem Boden auf – die „Bodenatmung“.' },
          ],
          hinweise: ['Pilze und Bakterien gewinnen Energie aus dem Laub. Mit welchem Prozess?'],
          loesung: 'Zellatmung der Zersetzer → CO₂, Rest Humus (Ziffer 5).',
        },
        {
          typ: 'code',
          titel: 'Das Zahlenschloss',
          frage: 'Gib die drei Ziffern in der richtigen Reihenfolge ein.',
          antwort: '375',
          nurZiffern: true,
          erklaerung: 'Klick! In der Kiste liegt eine Notiz der Försterin: <em>„Von unserem Buchenlaub fressen Raupen und Rehe nur einen kleinen Teil. Fast alles fällt im Herbst zu Boden.“</em>',
          hinweise: ['Die Ziffern stehen in den Rückmeldungen zu den drei richtigen Antworten.'],
          loesung: '375',
        },
        {
          typ: 'auswahl',
          frage: 'Schätze mithilfe der Notiz: Welcher Anteil der jährlich gebildeten Blattmasse eines Buchenwaldes wird von Pflanzenfressern gefressen?',
          optionen: [
            { text: 'etwa 50–70 %', erklaerung: 'Das wäre ein kahl gefressener Wald – das kommt nur bei Massenvermehrungen vor.' },
            { text: 'etwa 5–10 %; über 90 % gehen an die Zersetzer', richtig: true, erklaerung: 'Im Wald ist die <strong>Zersetzernahrungskette</strong> viel wichtiger als die Weidekette über Pflanzenfresser. Der größte Teil des Kohlenstoffs und der Energie läuft über den Boden.' },
            { text: 'fast nichts – Laub wird nur zersetzt', erklaerung: 'Raupen, Rehe und andere Pflanzenfresser fressen durchaus Laub – nur eben einen kleinen Teil.' },
          ],
          loesung: 'etwa 5–10 %',
        },
        {
          typ: 'tagebuch',
          kurz: 'Belege vom Waldboden',
          frage: 'Was nimmst du für das Gutachten mit? Beschreibe die Rolle der Zersetzer für den Kohlenstoff im Wald und nenne eine Zahl aus dem Versuch.',
          mindestens: 50,
        },
      ],
    },

    /* ---------------- Fuchsbau ---------------- */
    {
      id: 'fuchsbau',
      name: 'Fuchsbau',
      methode: 'Nahrungsnetz analysieren',
      symbol: 'w-netz',
      pos: [740, 375],
      gibt: ['netz'],
      schritte: [
        {
          typ: 'text',
          titel: 'Wer frisst wen?',
          inhalt: [
            'Am Fuchsbau hat jemand Beobachtungen notiert. Damit kannst du das Nahrungsnetz des Buchenwaldes knüpfen.',
            {
              art: 'tabelle',
              kopf: ['Art', 'frisst vor allem'],
              zeilen: [
                ['Rotbuche, Stieleiche', '– (Fotosynthese)'],
                ['Reh', 'Knospen, Blätter, Kräuter'],
                ['Frostspanner-Raupe', 'junge Buchen- und Eichenblätter'],
                ['Rötelmaus', 'Bucheckern, Samen, Kräuter'],
                ['Kohlmeise', 'im Sommer Raupen, im Winter Samen'],
                ['Eichelhäher', 'Eicheln, Bucheckern, aber auch Raupen und Jungvögel'],
                ['Wildschwein', 'Eicheln, Bucheckern, Wurzeln, Würmer, Mäuse'],
                ['Waldkauz', 'Mäuse, kleine Vögel'],
                ['Fuchs', 'Mäuse, Kaninchen, Aas, im Herbst auch Beeren'],
                ['Habicht', 'Eichelhäher, Tauben, Eichhörnchen, Meisen'],
                ['Regenwurm, Hallimasch', 'abgestorbenes Laub und Holz'],
              ],
            },
          ],
          weiter: 'Netz knüpfen',
        },
        {
          typ: 'zuordnung',
          frage: 'Ordne jede Art ihrer Rolle im Nahrungsnetz zu.',
          kategorien: ['Produzent', 'Pflanzenfresser (Konsument 1. Ordnung)', 'Fleischfresser (Konsument höherer Ordnung)', 'Allesfresser (mehrere Stufen)', 'Destruent / Zersetzer'],
          elemente: [
            { text: 'Rotbuche', loesung: 0 },
            { text: 'Reh', loesung: 1 },
            { text: 'Frostspanner-Raupe', loesung: 1 },
            { text: 'Rötelmaus', loesung: 1 },
            { text: 'Kohlmeise', loesung: 3, erklaerung: 'Achte auf Arten, die je nach Jahreszeit Pflanzen und Tiere fressen.' },
            { text: 'Eichelhäher', loesung: 3, erklaerung: 'Achte auf Arten, die Pflanzen und Tiere fressen – sie stehen auf mehreren Stufen zugleich.' },
            { text: 'Wildschwein', loesung: 3 },
            { text: 'Waldkauz', loesung: 2 },
            { text: 'Habicht', loesung: 2 },
            { text: 'Hallimasch (Pilz)', loesung: 4, erklaerung: 'Pilze betreiben keine Fotosynthese – sie leben von abgestorbener Biomasse.' },
          ],
          erklaerung: 'Allesfresser stehen auf mehreren Trophiestufen zugleich. Deshalb ist ein Nahrungs<em>netz</em> realistischer als eine Kette.',
          hinweise: ['Lies in der Tabelle genau, ob eine Art nur Pflanzen, nur Tiere oder beides frisst.', 'Kohlmeise, Eichelhäher und Wildschwein fressen Pflanzen und Tiere.'],
          loesung: 'Produzent: Rotbuche · Pflanzenfresser: Reh, Raupe, Rötelmaus · Allesfresser: Kohlmeise, Eichelhäher, Wildschwein · Fleischfresser: Waldkauz, Habicht · Destruent: Hallimasch',
        },
        {
          typ: 'auswahl',
          frage: 'Im Nahrungsnetz steht ein Pfeil: <strong>Rötelmaus → Waldkauz</strong>. Was bedeutet er?',
          optionen: [
            { text: 'Die Rötelmaus jagt den Waldkauz.', erklaerung: 'Ein häufiger Lesefehler. Der Pfeil zeigt nicht, wer angreift.' },
            { text: 'Stoffe und Energie gehen von der Rötelmaus auf den Waldkauz über – die Maus wird gefressen.', richtig: true, erklaerung: 'Pfeile im Nahrungsnetz zeigen die Richtung des Stoff- und Energieflusses: vom Gefressenen zum Fresser.' },
            { text: 'Der Waldkauz ist auf die Rötelmaus angewiesen und frisst nichts anderes.', erklaerung: 'Der Pfeil sagt nichts darüber, ob es die einzige Nahrung ist. Der Kauz frisst auch kleine Vögel.' },
          ],
          loesung: 'Stoff- und Energiefluss vom Gefressenen zum Fresser.',
        },
        {
          typ: 'auswahl',
          mehrere: true,
          titel: 'Ein Jahr ohne Bucheckern',
          inhalt: ['Buchen bilden nicht jedes Jahr viele Samen. Nach einem Mastjahr folgt oft ein Jahr fast ohne Bucheckern. Was ist im folgenden Winter und Frühjahr zu erwarten?'],
          frage: 'Wähle alle zutreffenden Aussagen.',
          optionen: [
            { text: 'Die Rötelmäuse werden deutlich weniger.', richtig: true },
            { text: 'Waldkäuze ziehen weniger Junge groß.', richtig: true },
            { text: 'Füchse und Wildschweine sind weniger betroffen, weil sie auf andere Nahrung ausweichen können.', richtig: true },
            { text: 'Die Rehe sterben aus, weil sie keine Bucheckern bekommen.', erklaerung: 'Rehe fressen vor allem Knospen, Blätter und Kräuter – Bucheckern sind für sie nicht entscheidend.' },
            { text: 'Der Habicht ist nicht betroffen, weil er keine Bucheckern frisst.', erklaerung: 'Indirekt schon: Eichelhäher und Eichhörnchen, seine Beute, leben stark von Samen. Im Netz wirken Ausfälle über mehrere Stufen.' },
          ],
          erklaerung: 'Spezialisten trifft ein Ausfall hart, Allesfresser können ausweichen. Und über das Netz sind auch Arten betroffen, die die fehlende Nahrung selbst gar nicht fressen.',
          hinweise: ['Gehe vom Ausfall der Bucheckern Schritt für Schritt die Pfeile entlang nach oben.'],
          loesung: 'Richtig: Mäuse weniger, Käuze weniger Junge, Füchse/Wildschweine weichen aus.',
        },
        {
          typ: 'tagebuch',
          kurz: 'Belege vom Fuchsbau',
          frage: 'Was nimmst du für das Gutachten mit? Erkläre an einem Beispiel aus dem Buchenwald, warum ein Nahrungsnetz stabiler ist als eine einzelne Nahrungskette.',
          mindestens: 50,
        },
      ],
    },

    /* ---------------- Atem des Waldes ---------------- */
    {
      id: 'atem',
      name: 'Messturm',
      methode: 'CO₂-Bilanz über ein Jahr',
      symbol: 'w-turm',
      pos: [330, 180],
      braucht: ['fixieren', 'zersetzer'],
      sperre: 'Am Messturm hängen Kurven und Jahreswerte. Ohne zu wissen, wie Fotosynthese gemessen wird und was die Zersetzer tun, kannst du sie nicht deuten.',
      gibt: ['atmung'],
      schritte: [
        {
          typ: 'text',
          titel: 'Der Atem des Waldes',
          inhalt: [
            'Ein 40 Meter hoher Messturm ragt über die Kronen. Er misst Tag und Nacht den CO₂-Gehalt der Luft im Wald.',
            {
              art: 'diagramm',
              titel: 'CO₂-Gehalt der Luft im Bestand (2 m über dem Boden)',
              x: { titel: 'Uhrzeit', werte: [0, 3, 6, 9, 12, 15, 18, 21, 24], striche: [0, 6, 12, 18, 24], format: (t) => t + ' Uhr' },
              y: { titel: 'CO₂ in ppm', min: 380, max: 470, striche: [380, 400, 420, 440, 460] },
              reihen: [
                { name: 'Sommertag (belaubt)', werte: [455, 460, 445, 410, 398, 400, 410, 435, 455] },
                { name: 'Wintertag (unbelaubt)', werte: [428, 429, 428, 425, 423, 423, 425, 427, 428] },
              ],
              quelle: 'Vereinfachte Modellwerte in realistischer Größenordnung.',
            },
          ],
          weiter: 'Kurven deuten',
        },
        {
          typ: 'auswahl',
          frage: 'Warum steigt der CO₂-Gehalt im Sommer nachts so stark an?',
          optionen: [
            { text: 'Nachts atmen nur die Tiere.', erklaerung: 'Tiere atmen – aber ihr Anteil ist klein. Wer atmet noch?' },
            { text: 'Nachts findet keine Fotosynthese statt, aber alle Lebewesen atmen weiter – Bäume, Tiere und vor allem die Zersetzer im Boden.', richtig: true, erklaerung: 'Ohne Licht überwiegt die Atmung des ganzen Ökosystems. Ein großer Teil kommt aus dem Boden.' },
            { text: 'Nachts atmen die Bäume, tagsüber betreiben sie Fotosynthese – beides gleichzeitig geht nicht.', erklaerung: 'Pflanzen atmen auch am Tag. Tagsüber ist nur die Fotosynthese größer als die Atmung.' },
          ],
          hinweise: ['Erinnere dich an den Waldboden: Woher kommt das CO₂ der Bodenatmung?'],
          loesung: 'Keine Fotosynthese, Atmung aller Lebewesen geht weiter.',
        },
        {
          typ: 'auswahl',
          frage: 'Warum ist die Winterkurve so flach?',
          optionen: [
            { text: 'Die Buchen haben kein Laub, und bei Kälte atmen Pflanzen, Tiere und Zersetzer langsamer.', richtig: true, erklaerung: 'Fast keine Fotosynthese und eine temperaturbedingt geringe Atmung – deshalb kaum Schwankung.' },
            { text: 'Im Winter gibt es keinen Kohlenstoff im Wald.', erklaerung: 'Der Kohlenstoff ist im Holz, in der Streu und im Humus gespeichert – er wird nur langsamer umgesetzt.' },
            { text: 'Im Winter scheint die Sonne nicht.', erklaerung: 'Die Sonne scheint auch im Winter – aber die Buchen haben keine Blätter.' },
          ],
          loesung: 'Kein Laub, Kälte bremst die Atmung.',
        },
        {
          typ: 'text',
          titel: 'Die Jahresbilanz',
          inhalt: [
            'Aus den Messungen eines ganzen Jahres berechnet die Forschungsgruppe am Turm eine Kohlenstoffbilanz für einen Quadratmeter Wald.',
            {
              art: 'tabelle',
              titel: 'Kohlenstoffflüsse im Buchenwald',
              kopf: ['Fluss', 'g Kohlenstoff pro m² und Jahr'],
              zeilen: [
                ['Brutto-Primärproduktion (BPP): von den Pflanzen insgesamt fixiert', 1400],
                ['Atmung der Pflanzen selbst', 700],
                ['Atmung von Tieren und Zersetzern (heterotrophe Atmung)', 500],
              ],
              quelle: 'Vereinfachte Modellwerte in realistischer Größenordnung für einen mitteleuropäischen Buchenwald.',
            },
            { art: 'merke', text: '<strong>Netto-Primärproduktion (NPP)</strong> = BPP − Atmung der Pflanzen: das, was als Biomasse übrig bleibt.<br><strong>Netto-Ökosystemproduktion (NEP)</strong> = NPP − Atmung von Tieren und Zersetzern: was der ganze Wald unter dem Strich speichert.' },
          ],
          weiter: 'Bilanz berechnen',
        },
        {
          typ: 'zahl',
          frage: 'Berechne die Netto-Primärproduktion (NPP).',
          einheit: 'g C / (m² · a)',
          antwort: 700,
          toleranz: 0,
          typischeFehler: [{ wert: 200, text: 'Das ist schon die NEP. Für die NPP ziehst du nur die Atmung der Pflanzen ab.' }],
          erklaerung: '1400 − 700 = 700 g Kohlenstoff pro m² und Jahr werden zu neuer Biomasse: Holz, Laub, Wurzeln, Früchte.',
          hinweise: ['NPP = BPP − Atmung der Pflanzen.'],
          loesung: '700',
        },
        {
          typ: 'zahl',
          frage: 'Berechne die Netto-Ökosystemproduktion (NEP).',
          einheit: 'g C / (m² · a)',
          antwort: 200,
          toleranz: 0,
          typischeFehler: [{ wert: -500, text: 'Prüfe, ob du von der NPP ausgehst und nicht noch einmal von der BPP subtrahierst.' }],
          erklaerung: '700 − 500 = 200 g Kohlenstoff pro m² und Jahr bleiben im Wald – in Holz, Streu und Humus.',
          hinweise: ['NEP = NPP − Atmung von Tieren und Zersetzern.'],
          loesung: '200',
        },
        {
          typ: 'zahl',
          frage: 'Der Gemeindewald ist 50 Hektar groß (1 ha = 10 000 m²). Wie viele <strong>Tonnen Kohlenstoff</strong> speichert er pro Jahr zusätzlich?',
          einheit: 't C pro Jahr',
          antwort: 100,
          toleranz: 1,
          typischeFehler: [
            { wert: 10, text: 'Prüfe die Umrechnung: 50 ha sind 500 000 m².' },
            { wert: 1000, text: 'Prüfe die Umrechnung: 1 t = 1 000 000 g.' },
          ],
          erklaerung: '200 g × 500 000 m² = 100 000 000 g = 100 t Kohlenstoff. Das entspricht rund 370 t CO₂ (× 44/12).',
          hinweise: ['Zuerst die Fläche in m², dann mit 200 g multiplizieren.', '200 g/m² × 500 000 m² = 100 000 000 g. Jetzt noch in Tonnen umrechnen (1 t = 1 000 000 g).'],
          loesung: '100 t C (≈ 370 t CO₂)',
        },
        {
          typ: 'auswahl',
          frage: 'Ein Hitzesommer: Die Buchen schließen ihre Spaltöffnungen, im warmen Boden arbeiten die Zersetzer schneller. Was kann mit der Bilanz passieren?',
          optionen: [
            { text: 'Nichts – ein Wald ist immer eine Senke.', erklaerung: 'Die NEP hängt davon ab, ob Fixierung oder Atmung überwiegt. Das kann sich ändern.' },
            { text: 'Die BPP sinkt, die Atmung steigt – die NEP kann negativ werden. Der Wald wird in diesem Jahr zur Kohlenstoffquelle.', richtig: true, erklaerung: 'Genau das wurde in Dürrejahren wie 2018 an europäischen Messtürmen beobachtet.' },
            { text: 'Die NEP steigt, weil Wärme die Fotosynthese immer beschleunigt.', erklaerung: 'Ohne Wasser schließen die Spaltöffnungen – dann kommt kaum CO₂ ins Blatt.' },
          ],
          hinweise: ['Überlege für beide Größen einzeln: Was passiert mit der Fixierung, was mit der Atmung?'],
          loesung: 'NEP kann negativ werden → Quelle.',
        },
        {
          typ: 'tagebuch',
          kurz: 'Belege vom Messturm',
          frage: 'Was nimmst du für das Gutachten mit? Ist der Wald eine Senke? Nenne die NEP und erkläre, wovon es abhängt, ob er eine Senke bleibt.',
          mindestens: 60,
        },
      ],
    },

    /* ---------------- Hochsitz ---------------- */
    {
      id: 'hochsitz',
      name: 'Hochsitz',
      methode: 'Energieflussdiagramm',
      symbol: 'blitz',
      pos: [700, 175],
      braucht: ['netz'],
      sperre: 'Vom Hochsitz aus beobachtet man, wie Energie von Stufe zu Stufe weitergegeben wird. Dafür musst du zuerst wissen, wer wen frisst.',
      gibt: ['energie'],
      schritte: [
        {
          typ: 'text',
          titel: 'Wohin geht die Energie?',
          inhalt: [
            'Vom Hochsitz aus beobachtest du Frostspanner-Raupen im Kronendach und Kohlmeisen, die sie fressen. Forscher haben für beide bestimmt, was mit der aufgenommenen Energie passiert.',
            {
              art: 'tabelle',
              titel: 'Energiebilanz (Werte pro Fläche und Jahr)',
              kopf: ['Posten', 'Raupen (kJ)', 'Kohlmeisen (kJ)'],
              zeilen: [
                ['mit der Nahrung aufgenommen', 1000, 100],
                ['als Kot ausgeschieden', 650, 25],
                ['veratmet (als Wärme abgegeben)', 210, 73.5],
              ],
              quelle: 'Vereinfachte Modellwerte in realistischer Größenordnung.',
            },
            { art: 'merke', text: '<strong>assimiliert</strong> = aufgenommen − Kot&nbsp;&nbsp;·&nbsp;&nbsp;<strong>Zuwachs</strong> (neue Körpermasse) = assimiliert − Atmung' },
          ],
          weiter: 'Rechnen',
        },
        {
          typ: 'zahl',
          frage: 'Wie viel Energie bauen die <strong>Raupen</strong> in neue Körpermasse ein (Zuwachs)?',
          einheit: 'kJ',
          antwort: 140,
          toleranz: 0,
          typischeFehler: [{ wert: 350, text: '350 kJ sind assimiliert. Davon geht noch die Atmung ab.' }, { wert: 790, text: 'Ziehe den Kot von der Nahrung ab, nicht die Atmung allein.' }],
          erklaerung: '1000 − 650 = 350 kJ assimiliert, davon 350 − 210 = 140 kJ Zuwachs. Nur dieser Teil steht den Meisen überhaupt zur Verfügung.',
          hinweise: ['Erst assimiliert berechnen, dann die Atmung abziehen.'],
          loesung: '140',
        },
        {
          typ: 'zahl',
          frage: 'Wie viel Prozent der Energie, die die <strong>Kohlmeisen</strong> aufnehmen, wird zu neuer Meisen-Körpermasse?',
          einheit: '%',
          antwort: 1.5,
          toleranz: 0.1,
          typischeFehler: [{ wert: 75, text: '75 kJ sind assimiliert. Davon verbrennt die Meise fast alles in der Atmung.' }, { wert: 2, text: 'Fast – rechne genau: (75 − 73,5) / 100.' }],
          erklaerung: '100 − 25 = 75 kJ assimiliert, 75 − 73,5 = 1,5 kJ Zuwachs, also 1,5 % der aufgenommenen Energie.',
          hinweise: ['Zuwachs berechnen wie bei den Raupen, dann durch die aufgenommene Energie teilen.'],
          loesung: '1,5 %',
        },
        {
          typ: 'auswahl',
          frage: 'Raupen bauen 14 % der aufgenommenen Energie ein, Meisen nur 1,5 %. Woran liegt das vor allem?',
          optionen: [
            { text: 'Meisen sind gleichwarm: Sie verbrauchen viel Energie, um ihre Körpertemperatur zu halten und zu fliegen.', richtig: true, erklaerung: 'Gleichwarme Tiere geben einen großen Teil der Energie als Wärme ab. Wechselwarme Tiere wie Raupen arbeiten viel „sparsamer“.' },
            { text: 'Raupen fressen mehr.', erklaerung: 'Es geht um Anteile, nicht um Mengen.' },
            { text: 'Meisen scheiden mehr Kot aus.', erklaerung: 'Schau in die Tabelle: Meisen scheiden anteilig sogar weniger Kot aus als Raupen.' },
          ],
          loesung: 'Gleichwarm → hohe Atmung.',
        },
        {
          typ: 'zuordnung',
          frage: 'Wohin gelangt die Energie aus den einzelnen Posten?',
          kategorien: ['geht als Wärme verloren', 'gelangt zu den Zersetzern', 'steht der nächsten Trophiestufe zur Verfügung'],
          elemente: [
            { text: 'Energie, die die Raupe veratmet', loesung: 0 },
            { text: 'Energie im Kot der Raupe', loesung: 1 },
            { text: 'Energie im Zuwachs der Raupe', loesung: 2 },
            { text: 'Energie in Raupen, die sterben, ohne gefressen zu werden', loesung: 1 },
            { text: 'Energie, die die Zersetzer selbst veratmen', loesung: 0, erklaerung: 'Auch Zersetzer atmen – am Ende wird jede Energie im Wald zu Wärme.' },
          ],
          erklaerung: 'Am Ende landet jede Energie als Wärme in der Umgebung. Sie kann nicht wieder zu Licht werden – deshalb braucht der Wald täglich neues Sonnenlicht.',
          loesung: 'Wärme: Atmung Raupe, Atmung Zersetzer · Zersetzer: Kot, tote Raupen · nächste Stufe: Zuwachs',
        },
        {
          typ: 'auswahl',
          frage: 'In vielen Büchern steht: „Von jeder Stufe gelangen 10 % zur nächsten.“ Wie ist diese Regel nach deinen Rechnungen zu bewerten?',
          optionen: [
            { text: 'Sie ist ein Naturgesetz und gilt immer genau.', erklaerung: 'Deine Rechnungen ergeben 14 % und 1,5 %. Ein Naturgesetz sähe anders aus.' },
            { text: 'Sie ist eine Faustregel. Die tatsächliche Effizienz schwankt je nach Tiergruppe stark, meist zwischen 5 und 20 %, bei Gleichwarmen oft darunter.', richtig: true, erklaerung: 'Die Faustregel erklärt gut, warum Nahrungsketten selten mehr als vier oder fünf Stufen haben – mehr nicht.' },
            { text: 'Sie ist falsch, weil Energie im Kreislauf zurückkommt.', erklaerung: 'Energie kommt nicht zurück – Stoffe kreisen, Energie fließt.' },
          ],
          loesung: 'Faustregel, 5–20 %.',
        },
        {
          typ: 'tagebuch',
          kurz: 'Belege vom Hochsitz',
          frage: 'Was nimmst du für das Gutachten mit? Erkläre, warum Energie im Wald nicht kreisen kann, und nenne eine Zahl aus deiner Rechnung.',
          mindestens: 50,
        },
      ],
    },

    /* ---------------- Nebenauftrag: Alte Buche ---------------- */
    {
      id: 'altebuche',
      name: 'Alte Buche',
      methode: 'Streitgespräch',
      symbol: 'megafon',
      art: 'neben',
      pos: [100, 250],
      gibt: ['streit'],
      schritte: [
        {
          typ: 'streit',
          titel: 'Ein Waldbesitzer hat eine Meinung',
          inhalt: ['Unter der ältesten Buche des Waldes – 220 Jahre alt – steht Herr Holzapfel, dem der Nachbarwald gehört. Überzeuge ihn mit Fachargumenten.'],
          figur: 'Herr Holzapfel',
          zuege: [
            {
              behauptung: 'Dieser Baum ist steinalt. Alte Bäume wachsen kaum noch – also nehmen sie auch kein CO₂ mehr auf.',
              optionen: [
                { text: 'Bäume nehmen gar kein CO₂ auf, sie geben nur Sauerstoff ab.', antwort: 'Na, jetzt wird es aber abenteuerlich. Woher soll das Holz denn kommen?' },
                { text: 'Alte Buchen fixieren weiter sehr viel CO₂. Sie veratmen aber auch viel. Entscheidend ist die Bilanz des ganzen Waldes.', richtig: true, antwort: 'Hm. Bilanz, sagst du …' },
                { text: 'Stimmt, alte Bäume sind für das Klima egal.', antwort: 'Na also, sag ich doch. Aber bist du dir da sicher?' },
              ],
            },
            {
              behauptung: 'Gut, aber wenn ich ernte und neu pflanze, bindet der junge Wald doch viel schneller CO₂.',
              optionen: [
                { text: 'Junge Bäume betreiben keine Fotosynthese.', antwort: 'Unsinn. Meine jungen Fichten sind grün wie nur was.' },
                { text: 'Beim Ernten wird ein großer Speicher abgebaut. Es dauert Jahrzehnte, bis ein junger Wald so viel Kohlenstoff gebunden hat wie der alte.', richtig: true, antwort: 'Jahrzehnte … Das ist natürlich ein Punkt.' },
              ],
            },
            {
              behauptung: 'Aber das Holz verbaue ich in Häusern. Dann ist der Kohlenstoff doch gespeichert!',
              optionen: [
                { text: 'Holz im Haus gibt sofort CO₂ ab.', antwort: 'Mein Dachstuhl ist hundert Jahre alt und hat noch nie geatmet.' },
                { text: 'Verbautes Holz speichert Kohlenstoff für Jahrzehnte – aber Äste, Wurzeln und der aufgewühlte Boden geben nach der Ernte viel CO₂ ab.', richtig: true, antwort: 'Der Boden? Was soll denn im Boden sein?' },
              ],
            },
            {
              behauptung: 'Im Boden ist doch kaum Kohlenstoff. Der steckt im Holz.',
              optionen: [
                { text: 'Stimmt, der Boden spielt keine Rolle.', antwort: 'Dann sind wir uns ja einig … oder?' },
                { text: 'Im Boden eines Buchenwaldes stecken in Streu und Humus etwa so viele Tonnen Kohlenstoff wie in den Bäumen. Die Zersetzer setzen ihn nach einer Ernte schneller frei.', richtig: true, braucht: ['zersetzer'], antwort: 'So viel? Das wusste ich nicht.' },
              ],
            },
          ],
          schluss: 'Gut, gut. Ich gebe zu: So einfach ist es nicht. Schreib das ruhig in euer Gutachten.',
          hinweise: ['Denke an alles, was du über Fotosynthese, Atmung und Bilanzen weißt.', 'Das letzte Argument findest du am Waldboden.'],
          loesung: 'Jeweils die fachlich ausgewogene Antwort; das letzte Argument braucht „Destruenten bilanzieren“.',
        },
      ],
    },

    /* ---------------- Nebenauftrag: Mäusejahr ---------------- */
    {
      id: 'maeusejahr',
      name: 'Mäusejahr',
      methode: 'Simulation Räuber und Beute',
      symbol: 'w-maus',
      art: 'neben',
      pos: [900, 250],
      gibt: ['maeuse'],
      schritte: [
        {
          typ: 'labor',
          titel: 'Nach der Buchenmast',
          inhalt: ['Nach einem Mastjahr mit vielen Bucheckern vermehren sich die Rötelmäuse stark. Untersuche im Modell, wie Räuber und Beute zusammenhängen.'],
          angebot: 'raeuber-beute',
          laborName: 'Räuber-Beute-Modell',
        },
        {
          typ: 'auswahl',
          frage: 'Was erwartest du für die Waldkäuze nach einem Mäusejahr?',
          optionen: [
            { text: 'Sie nehmen gleichzeitig mit den Mäusen zu.', erklaerung: 'Räuber brauchen Zeit, um sich zu vermehren – sie reagieren verzögert.' },
            { text: 'Sie nehmen zeitversetzt zu; wenn danach die Mäuse zusammenbrechen, gehen auch die Käuze wieder zurück.', richtig: true, erklaerung: 'Die Schwankungen der Räuber folgen denen der Beute phasenverschoben.' },
            { text: 'Sie nehmen ab, weil die Mäuse ihnen die Nahrung wegfressen.', erklaerung: 'Käuze fressen Mäuse, keine Bucheckern.' },
          ],
          loesung: 'Zeitversetzte Zunahme.',
        },
      ],
    },

    /* ---------------- Nebenauftrag: Waldsee ---------------- */
    {
      id: 'waldsee',
      name: 'Waldsee',
      methode: 'Mystery',
      symbol: 'raetsel',
      art: 'neben',
      pos: [110, 480],
      gibt: ['see'],
      schritte: [
        {
          typ: 'labor',
          titel: 'Tote Fische im See',
          inhalt: ['Am Rand des Waldes liegt ein Badesee. Dort sind über Nacht Hunderte Fische gestorben. Löse das Mystery – es geht um dieselben Prozesse wie im Wald.'],
          angebot: 'mystery-fischsterben',
          laborName: 'Mystery Fischsterben',
        },
        {
          typ: 'auswahl',
          frage: 'Welcher Prozess verbraucht nachts den Sauerstoff im See?',
          optionen: [
            { text: 'Die Fotosynthese der Algen.', erklaerung: 'Fotosynthese bildet Sauerstoff – und läuft nachts nicht.' },
            { text: 'Die Zellatmung von Algen, Tieren und vor allem den Zersetzern, die abgestorbene Algen abbauen.', richtig: true, erklaerung: 'Wie im Wald: Nachts überwiegt die Atmung. Viel tote Biomasse heißt viel Atmung der Zersetzer.' },
            { text: 'Der Sauerstoff entweicht nachts in die Luft.', erklaerung: 'Gasaustausch mit der Luft gibt es – er erklärt aber nicht den starken Abfall.' },
          ],
          loesung: 'Atmung, besonders der Zersetzer.',
        },
      ],
    },

    /* ---------------- Förderort ---------------- */
    {
      id: 'grundlagen',
      name: 'Grundlagenhütte',
      methode: 'Wiederholung',
      symbol: 'bibliothek',
      art: 'hilfe',
      pos: [880, 480],
      gibt: [],
      schritte: [
        {
          typ: 'text',
          titel: 'Die wichtigsten Grundlagen',
          inhalt: [
            '<strong>Fotosynthese</strong> – in den Chloroplasten, nur bei Licht:',
            { art: 'formel', text: '6 CO₂ + 6 H₂O &nbsp;→ <small>(Lichtenergie)</small>→&nbsp; C₆H₁₂O₆ + 6 O₂' },
            '<strong>Zellatmung</strong> – in den Mitochondrien aller Lebewesen, Tag und Nacht:',
            { art: 'formel', text: 'C₆H₁₂O₆ + 6 O₂ &nbsp;→&nbsp; 6 CO₂ + 6 H₂O + Energie (ATP, Wärme)' },
            { art: 'liste', punkte: ['<strong>Produzenten</strong> bauen aus anorganischen Stoffen mit Lichtenergie organische Stoffe auf.', '<strong>Konsumenten</strong> ernähren sich von anderen Lebewesen.', '<strong>Destruenten</strong> (Zersetzer) bauen tote Biomasse zu anorganischen Stoffen ab.'] },
            { art: 'merke', text: 'Stoffe wie Kohlenstoff werden immer wieder verwendet: <strong>Sie kreisen.</strong> Energie kommt als Licht und geht als Wärme: <strong>Sie fließt.</strong>' },
          ],
          weiter: 'Verstanden',
        },
        {
          typ: 'auswahl',
          frage: 'Welche Lebewesen betreiben Zellatmung?',
          optionen: [
            { text: 'Nur Tiere.', erklaerung: 'Auch Pflanzen, Pilze und Bakterien brauchen ATP – und gewinnen es durch Zellatmung.' },
            { text: 'Alle Lebewesen, auch Pflanzen.', richtig: true, erklaerung: 'Pflanzen atmen ständig. Bei Licht überdeckt die Fotosynthese das nur.' },
            { text: 'Pflanzen nur nachts.', erklaerung: 'Pflanzen atmen rund um die Uhr. Nachts fällt es nur auf, weil die Fotosynthese fehlt.' },
          ],
        },
        {
          typ: 'auswahl',
          frage: 'Woher stammt der Kohlenstoff im Traubenzucker einer Pflanze?',
          optionen: [
            { text: 'Aus dem Boden, über die Wurzeln.', erklaerung: 'Über die Wurzeln kommen Wasser und Mineralstoffe – aber kein Kohlenstoff.' },
            { text: 'Aus dem CO₂ der Luft.', richtig: true, erklaerung: 'Eine Buche baut ihr ganzes Holz aus Luft und Wasser – mit der Energie des Sonnenlichts.' },
            { text: 'Aus dem Sonnenlicht.', erklaerung: 'Licht liefert Energie, aber keine Atome.' },
          ],
        },
      ],
    },

    /* ---------------- Finale ---------------- */
    {
      id: 'gemeinderat',
      name: 'Gemeinderat',
      methode: 'Gutachten',
      symbol: 'pokal',
      art: 'finale',
      pos: [515, 75],
      braucht: ['atmung', 'energie'],
      sperre: 'Der Gemeinderat erwartet Belege. Du brauchst die Bilanz vom Messturm und die Rechnungen vom Hochsitz.',
      gibt: ['gutachten'],
      schritte: [
        {
          typ: 'text',
          titel: 'Die Sitzung beginnt',
          inhalt: [
            { art: 'figur', name: 'Försterin Brandt', text: 'Ihr habt alles zusammen? Wunderbar. Der Gemeinderat will drei Dinge sehen: den Weg des Kohlenstoffs, den Weg der Energie – und eine klare Empfehlung.' },
          ],
          weiter: 'Los geht’s',
        },
        {
          typ: 'zuordnung',
          titel: 'Der Weg des Kohlenstoffs',
          frage: 'Welcher Prozess gehört zu welchem Pfeil im Kohlenstoffkreislauf des Waldes?',
          kategorien: ['Fotosynthese', 'Fressen', 'Zellatmung (Pflanzen, Tiere)', 'Absterben, Laubfall, Ausscheidung', 'Zersetzung (Atmung der Destruenten)', 'Humusbildung'],
          elemente: [
            { text: 'CO₂ der Luft → Buche', loesung: 0 },
            { text: 'Buche → Reh', loesung: 1 },
            { text: 'Reh → CO₂ der Luft', loesung: 2 },
            { text: 'Buche → Laubstreu', loesung: 3 },
            { text: 'Laubstreu → CO₂ der Luft', loesung: 4, erklaerung: 'Laub atmet nicht mehr – aber die Pilze und Bakterien, die es abbauen.' },
            { text: 'Laubstreu → Humus im Boden', loesung: 5 },
          ],
          erklaerung: 'Der Kohlenstoff kehrt auf mehreren Wegen in die Luft zurück und wird dort wieder fixiert: ein Kreislauf.',
          hinweise: ['Jeder Prozess kommt genau einmal vor.'],
          loesung: 'Fotosynthese, Fressen, Zellatmung, Absterben, Zersetzung, Humusbildung – in dieser Reihenfolge.',
        },
        {
          typ: 'auswahl',
          mehrere: true,
          titel: 'Der Weg der Energie',
          frage: 'Welche Aussagen über die Energie im Wald stimmen?',
          optionen: [
            { text: 'Energie gelangt als Sonnenlicht in den Wald.', richtig: true },
            { text: 'Energie verlässt den Wald als Wärme.', richtig: true },
            { text: 'Die Zersetzer machen aus der Energie im Laub wieder Licht für die Buchen.', erklaerung: 'Zersetzer geben Kohlenstoff zurück – Energie aber nur als Wärme. Wärme kann keine Fotosynthese antreiben.' },
            { text: 'Ein Kohlenstoff-Atom kann viele Male durch den Wald kreisen.', richtig: true },
            { text: 'Energie kreist genauso wie der Kohlenstoff.', erklaerung: 'Das ist die zentrale Verwechslung: Stoffe kreisen, Energie fließt.' },
          ],
          erklaerung: '<strong>Stoffe kreisen, Energie fließt.</strong> Deshalb braucht der Wald jeden Tag neues Licht, obwohl sein Kohlenstoff immer wieder verwendet wird.',
          loesung: 'Richtig: Licht hinein, Wärme hinaus, Kohlenstoff kreist.',
        },
        {
          typ: 'auswahl',
          titel: 'Ein Fall für den Gemeinderat',
          frage: 'Ein Reh frisst ein Buchenblatt. Was wird aus dem Kohlenstoff und der Energie im Blatt?',
          optionen: [
            { text: 'Beides wird vollständig zu Reh.', erklaerung: 'Denk an den Hochsitz: Nur ein kleiner Teil wird zu Körpermasse.' },
            { text: 'Kohlenstoff: teils veratmet (CO₂), teils im Kot (zu den Zersetzern), wenig im Körper. Energie: der größte Teil wird als Wärme abgegeben, ein Teil geht mit dem Kot an die Zersetzer – und wird dort ebenfalls zu Wärme.', richtig: true, erklaerung: 'Genau: Den Kohlenstoff kann eine Buche später wieder fixieren. Die Energie ist als Wärme für den Wald verloren.' },
            { text: 'Kohlenstoff und Energie gelangen beide über die Atmung zurück zur Buche.', erklaerung: 'Der Kohlenstoff ja (als CO₂ über die Luft). Energie aber nicht – Wärme kann die Buche nicht nutzen.' },
          ],
          loesung: 'Kohlenstoff verteilt sich und kann zurück; Energie endet als Wärme.',
        },
        {
          typ: 'tagebuch',
          titel: 'Das Gutachten',
          kurz: 'Gutachten: Empfehlung an den Gemeinderat',
          frage: 'Schreibe deine Empfehlung an den Gemeinderat: Soll der alte Buchenwald geschützt, bewirtschaftet oder teilweise genutzt werden? Begründe mit deinen Belegen.',
          platzhalter: 'Wir empfehlen dem Gemeinderat …, weil … Zwar …, aber … Unsicher ist …',
          mindestens: 200,
          kriterien: [
            'Meine Empfehlung ist eindeutig formuliert.',
            'Ich nenne mindestens zwei Belege mit Zahlen (z. B. NEP, Streuabbau, Energieeffizienz).',
            'Ich unterscheide den Weg des Kohlenstoffs vom Weg der Energie.',
            'Ich gehe auf ein Gegenargument ein (z. B. Holz als Baustoff).',
            'Ich nenne eine Unsicherheit (z. B. Modellwerte, Hitzesommer).',
          ],
          weiter: 'Gutachten abschließen',
        },
        {
          typ: 'tagebuch',
          titel: 'Rückblick',
          kurz: 'Vergleich mit der Vermutung',
          zeige: 'forsthaus:1',
          zeigeTitel: 'Deine Vermutung vom Anfang',
          frage: 'Vergleiche mit deiner Vermutung vom Anfang: Was hat sich bestätigt, was siehst du jetzt anders?',
          mindestens: 40,
          weiter: 'Fertig',
        },
      ],
    },
  ],
}
