/*
 * Evidenzlabor: Klimawandel und Stofffluss in Nahrungsketten – Inhalte.
 * KC Biologie Sek II, QP 3.3: „diskutieren evidenzbasiert zu den Auswirkungen des anthropogenen Treibhauseffekts auf den
 * Stofffluss in einer Nahrungskette“ (Kommunikation) und eA-Zusatz „entwickeln auf Basis des ökologischen Fußabdrucks
 * Handlungsoptionen … zur Kohlenstoffdioxidbilanz und wägen sie ab“ (Bewertung).
 *
 * Alle Befunde stammen aus den Zusammenfassungen der genannten Studien (Stand der Recherche: 08.12.2026).
 * Zahlen nur, wenn sie dort genannt sind. Die Diagramme in Station 3 zeigen ausgedachte Modelldaten und sind so beschriftet.
 */
window.EVIDENZ = {
  these: 'Der anthropogene Treibhauseffekt verringert den Stofffluss von der Basis der Nordsee-Nahrungskette bis zu den Seevögeln.',

  wirkungsorte: [
    { id: 'menge', name: 'Menge', text: 'Es kommt weniger Biomasse auf der nächsten Ebene an (weniger Beutetiere, kleinere Bestände).' },
    { id: 'qualitaet', name: 'Qualität', text: 'Die Biomasse enthält pro Gramm weniger Energie oder weniger Stickstoff (z. B. fettärmere oder kleinere Beute).' },
    { id: 'zeitpunkt', name: 'Zeitpunkt', text: 'Beute ist nicht dann verfügbar, wenn der Bedarf am größten ist (zeitliche Fehlanpassung, „Mismatch“).' },
  ],

  // Station 2: Zuordnungsübung zu den Wirkungsorten
  zuordnung: [
    { text: 'Kaltwasser-Ruderfußkrebse werden durch kleinere, fettärmere Warmwasserarten ersetzt.', richtig: 'qualitaet', warum: 'Gleiche Menge Beute, aber weniger Energie pro Gramm: Die Qualität sinkt.' },
    { text: 'Junge Sandaale sind zur Zeit der Kükenaufzucht noch zu klein.', richtig: 'zeitpunkt', warum: 'Die Beute ist vorhanden, wächst aber zu spät heran – Bedarf und Angebot fallen zeitlich auseinander.' },
    { text: 'In warmen Herbsten überleben weniger einjährige Sandaale.', richtig: 'menge', warum: 'Es gibt weniger Beutetiere: Die Menge, die zu den Räubern fließt, sinkt.' },
    { text: 'Raupen schlüpfen früher, die Zugvögel kommen aber zur gewohnten Zeit an.', richtig: 'zeitpunkt', warum: 'Der Nahrungsgipfel verschiebt sich, der Bedarf nicht – klassischer Mismatch.' },
    { text: 'Blätter enthalten bei mehr CO₂ weniger Stickstoff.', richtig: 'qualitaet', warum: 'Pro Gramm Blatt kommt weniger Stickstoff beim Pflanzenfresser an.' },
  ],

  // Einschränkungen, die man bei jeder Karte prüfen kann
  einschraenkungen: [
    { id: 'korrelation', name: 'nur Zusammenhang, keine Ursache belegt' },
    { id: 'region', name: 'nur eine Region oder Kolonie' },
    { id: 'andere', name: 'andere Ursachen möglich (z. B. Fischerei, natürliche Schwankungen)' },
    { id: 'widerspruch', name: 'widerspricht einer anderen Studie' },
    { id: 'neu', name: 'neu und noch nicht von anderen bestätigt' },
    { id: 'keinefolge', name: 'Folge für die Seevögel nicht nachgewiesen' },
  ],

  // Station 3: Evidenzkarten Nordsee
  karten: [
    {
      id: 'beaugrand',
      kurz: 'Plankton verschiebt sich',
      titel: 'Warmwasser-Ruderfußkrebse wandern nach Norden',
      studie: 'Beaugrand u. a. (2002), Science',
      art: 'Langzeitbeobachtung mit Planktonrekorder, Nordostatlantik und europäische Schelfmeere',
      befund:
        'Die Lebensgemeinschaften der calanoiden Ruderfußkrebse haben sich stark verschoben: Warmwasserarten breiteten sich um mehr als 10 Breitengrade nach Norden aus, Kaltwasserarten wurden seltener. Die Autoren bringen das mit dem Anstieg der Temperatur auf der Nordhalbkugel und mit der Nordatlantischen Oszillation (einer natürlichen Luftdruckschwankung) in Verbindung.',
      wirkung: ['stuetzt'],
      orte: ['qualitaet', 'menge'],
      grenzen: ['korrelation', 'andere', 'widerspruch'],
      einordnung:
        'Stützt die These an der Basis der Kette: Ruderfußkrebse sind die Nahrung der Sandaallarven. Warmwasserarten gelten als kleiner und fettärmer (so beschrieben bei Aarflot u. a. 2026) – das betrifft vor allem die Qualität. Einschränkung: Es ist eine Beobachtung; ein Teil der Verschiebung hängt auch mit der natürlichen Nordatlantischen Oszillation zusammen. Eine neuere Studie findet für Norwegens Küstengewässer keine Verschiebung.',
    },
    {
      id: 'aarflot',
      kurz: 'Keine Verschiebung vor Norwegen',
      titel: '30 Jahre Messungen: keine Umstellung bei Calanus',
      studie: 'Aarflot u. a. (2026), Limnology and Oceanography Letters',
      art: 'Langzeitbeobachtung über 30 Jahre auf drei Messstrecken vor Norwegen (nördliche Nordsee bis Barentssee)',
      befund:
        'Entgegen der Erwartung fanden die Autoren keine Umstellung der Ruderfußkrebse: Die Kaltwasserart Calanus finmarchicus ging bis etwa 2010 zurück und ist inzwischen wieder auf früherem Niveau, die Warmwasserart C. helgolandicus blieb rund zehnmal seltener. Sie warnen davor, regionale Ergebnisse auf den ganzen Nordostatlantik zu übertragen.',
      wirkung: ['schwaecht', 'differenziert'],
      orte: ['qualitaet', 'menge'],
      grenzen: ['region', 'widerspruch', 'neu'],
      einordnung:
        'Schwächt die These für den Norden der Nordsee und differenziert sie insgesamt: Was großräumig gilt, muss nicht überall gelten. Die Studie ist sehr neu und noch nicht von anderen bestätigt; sie widerspricht aber nicht der Ausbreitung von Warmwasserarten in anderen Regionen. Gute Diskussionsfrage: Welche Aussage gilt für welches Gebiet?',
    },
    {
      id: 'frederiksen',
      kurz: 'Plankton – Sandaal – Seevögel',
      titel: 'Von unten gesteuert: vom Plankton bis zum Seevogel',
      studie: 'Frederiksen u. a. (2006), Journal of Animal Ecology',
      art: 'Langzeitdaten 1973–2003: Bruterfolg von Seevögeln (Isle of May, Schottland), Plankton und Fischlarven',
      befund:
        'Die Biomasse der Sandaallarven stieg im Untersuchungszeitraum auf das Zwei- bis Dreifache und hing mit der Menge ihres Planktonfutters zusammen. Der Bruterfolg von vier Seevogelarten hing mit der Sandaallarven-Biomasse des Vorjahres zusammen. Den extrem schlechten Bruterfolg 2004 erklärte die Larvenmenge allerdings nicht.',
      wirkung: ['stuetzt', 'differenziert'],
      orte: ['menge'],
      grenzen: ['korrelation', 'region', 'andere'],
      einordnung:
        'Zeigt den Weg, auf dem eine Klimawirkung überhaupt bis zu den Seevögeln gelangen kann: Die Kette wird „von unten“ gesteuert, also über die Menge des Futters. Den Treibhauseffekt selbst untersucht die Studie nicht. Und: Der Zusammenbruch 2004 hatte offenbar andere Ursachen (z. B. Fraßdruck oder fehlende Nahrung nach der Metamorphose) – Ketten sind nicht nur von unten gesteuert.',
    },
    {
      id: 'henriksen',
      kurz: 'Warme Herbste kosten Sandaale',
      titel: 'Temperatur und Überleben des Sandaals',
      studie: 'Henriksen u. a. (2021), ICES Journal of Marine Science',
      art: 'Auswertung von Bestandsdaten aus der ganzen Nordsee',
      befund:
        'Im ersten Lebensjahr hing das Überleben vor allem von der Größe der Fische ab (größer = bessere Überlebenschance). Im zweiten Lebensjahr waren die Bestände nach warmen Herbsten (Bodentemperatur) kleiner – die Autoren schließen auf eine höhere Sterblichkeit. Am stärksten war der Zusammenhang im wärmeren Süden der Nordsee.',
      wirkung: ['stuetzt'],
      orte: ['menge'],
      grenzen: ['korrelation', 'keinefolge'],
      einordnung:
        'Stützt die These auf der Ebene des Sandaals: Erwärmung geht mit weniger Fischen einher, also weniger Biomasse für die Räuber (Menge). Der Mechanismus ist noch nicht sicher („höhere Sterblichkeit“ ist ein Schluss aus den Daten). Die Folgen für Seevögel untersucht die Studie nicht.',
    },
    {
      id: 'burthe',
      kurz: 'Zeitliche Fehlanpassung',
      titel: 'Trophic Mismatch in der Nordsee',
      studie: 'Burthe u. a. (2011), Marine Ecology Progress Series',
      art: 'Langzeitdaten über 24 Jahre, vier Ebenen der Nahrungskette, Seevogelkolonie an der Nordsee',
      befund:
        'Die Wassertemperatur stieg deutlich. Die jungen Sandaale erreichten eine bestimmte Länge immer später; die Seevögel verschoben ihre Brutzeit nicht ausreichend mit. Dadurch hatten die Sandaale zur Zeit der Kükenaufzucht im Mittel weniger Energie pro Fisch (Krähenscharbe: 4,80 kJ weniger, Dreizehenmöwe: 2,46 kJ weniger). Einen Effekt auf den Bruterfolg fanden die Autoren bei keiner Art.',
      wirkung: ['differenziert'],
      orte: ['zeitpunkt', 'qualitaet'],
      grenzen: ['region', 'keinefolge'],
      einordnung:
        'Differenziert die These: Die Qualität der Beute zum entscheidenden Zeitpunkt ist gesunken – ein Mechanismus, der zur These passt. Gleichzeitig war keine Folge für den Bruterfolg nachweisbar. Wichtig: „kein Effekt gefunden“ heißt nicht „kein Effekt vorhanden“; es kann auch heißen, dass die Vögel (noch) ausgleichen können.',
    },
    {
      id: 'carroll',
      kurz: 'Fischerei als Störfaktor',
      titel: 'Dreizehenmöwen, Sandaal, Temperatur – und Fischerei',
      studie: 'Carroll u. a. (2017), Aquatic Conservation',
      art: 'Statistische Auswertung von Zeitreihen, größte Dreizehenmöwen-Kolonie Großbritanniens (Flamborough Head)',
      befund:
        'Der Bruterfolg war höher, wenn im Winter davor der Bestand laichreifer Sandaale groß war und wenn zwei Jahre vorher weniger Sandaal gefischt wurde. Nachdem die Autoren die zeitlichen Trends herausgerechnet hatten, blieb nur der Zusammenhang mit der Fischerei übrig. Größere Sandaalbestände gingen mit niedrigeren Temperaturen und weniger Fischerei einher.',
      wirkung: ['schwaecht', 'differenziert'],
      orte: ['menge'],
      grenzen: ['andere', 'region', 'korrelation'],
      einordnung:
        'Schwächt eine einfache Klimaerklärung für diese Kolonie: Der direkte Einfluss auf den Bruterfolg ließ sich nach Trendbereinigung der Fischerei zuordnen. Gleichzeitig stützt sie, dass Wärme mit kleineren Sandaalbeständen zusammenhängt. Die Ursachen überlagern sich – genau das macht Station 4 sichtbar.',
    },
    {
      id: 'regnier',
      kurz: 'Zeitpunkt und Menge zusammen',
      titel: 'Wann schadet eine Fehlanpassung?',
      studie: 'Régnier u. a. (2024), Marine Ecology Progress Series',
      art: 'Auswertung von Bruterfolg (Schlupf, Ausfliegen) von fünf Seevogelarten und Sandaal-Daten',
      befund:
        'Bei vier von fünf Arten senkte eine zeitliche Fehlanpassung zwischen Sandaal und Brutzeit den Bruterfolg. Ob das schadete, hing auch von der Sandaalmenge ab: Bei vielen Sandaalen ließ sich die Fehlanpassung teilweise ausgleichen (z. B. beim früh brütenden Papageitaucher). Die spät brütende Dreizehenmöwe brütete nur gut, wenn beides passte: viel Sandaal und richtiger Zeitpunkt.',
      wirkung: ['stuetzt', 'differenziert'],
      orte: ['zeitpunkt', 'menge'],
      grenzen: ['region', 'korrelation'],
      einordnung:
        'Stützt die These (Fehlanpassung kostet Bruterfolg) und differenziert sie: Die Folgen hängen davon ab, ob Menge und Zeitpunkt zusammen ungünstig sind. Das erklärt auch, warum andere Studien keinen Effekt finden – etwa wenn genug Beute da ist.',
    },
  ],

  // Station 5: Vergleichsfall an Land
  land: {
    befunde: [
      {
        studie: 'Bezemer u. a. (1998), Oikos – Auswertung von 61 Pflanze-Insekt-Paaren',
        text: 'Bei erhöhtem CO₂ sank der Stickstoffgehalt der Pflanzen im Mittel um 15 %, Kohlenhydrate stiegen um 47 %, Phenole (Abwehrstoffe) um 31 %. Blattfressende Insekten glichen den geringeren Stickstoffgehalt aus, indem sie rund 30 % mehr fraßen; ihr Puppengewicht litt nicht.',
      },
      {
        studie: 'Zvereva u. a. (2005), Global Change Biology – Metaanalyse',
        text: 'Erhöhtes CO₂ allein schadete den Pflanzenfressern, Erwärmung allein förderte sie. Beides zusammen – das realistischere Szenario – veränderte ihre Leistung nicht.',
      },
      {
        studie: 'Robinson u. a. (2012), New Phytologist – Metaanalyse mit über 5000 Datenpunkten',
        text: 'Viele Effekte waren kleiner als früher berichtet. Häufig hingen sie von weiteren Faktoren ab (Bodenstickstoff, Temperatur, Trockenheit, Pflanzenart).',
      },
      {
        studie: 'Both u. a. (2006), Nature – neun Populationen des Trauerschnäppers in den Niederlanden',
        text: 'Wo der Raupengipfel früh im Jahr liegt und die Vögel zeitlich nicht mehr passen, gingen die Populationen in zwei Jahrzehnten um etwa 90 % zurück; wo er spät liegt, kaum.',
      },
    ],
  },

  // Station 6: Stellungnahme
  bausteine: {
    position: ['Die These trifft weitgehend zu, weil …', 'Die These trifft nur eingeschränkt zu, weil …', 'Die These lässt sich mit den vorliegenden Belegen nicht halten, weil …'],
    beleg: ['Dafür spricht der Befund von …, nach dem …', 'Ein Hinweis darauf ist, dass …', 'Belegt ist zumindest, dass …'],
    einschraenkung: ['Allerdings handelt es sich nur um einen Zusammenhang, …', 'Dagegen spricht, dass …', 'Unklar bleibt, ob …', 'Hinzu kommt, dass auch … eine Rolle spielt.'],
    fazit: ['Insgesamt …', 'Die Belege sprechen eher dafür, dass …', 'Um die Frage sicher zu beantworten, bräuchte man …'],
  },
  muster:
    'Die These trifft nur eingeschränkt zu. Belegt ist, dass die Erwärmung der Nordsee an mehreren Stellen den Stofffluss verändert: An der Basis breiten sich Warmwasser-Ruderfußkrebse aus (Beaugrand u. a. 2002), in warmen Herbsten überleben weniger einjährige Sandaale (Henriksen u. a. 2021), und zur Kükenaufzucht enthalten die Sandaale weniger Energie, weil sie später heranwachsen (Burthe u. a. 2011). Menge, Qualität und Zeitpunkt der Nahrung können sich also verschlechtern. Ob das die Seevögel erreicht, ist weniger eindeutig: Burthe u. a. fanden keinen Effekt auf den Bruterfolg, und in der Kolonie Flamborough Head ließ sich der Bruterfolg nach Trendbereinigung eher mit der Fischerei erklären (Carroll u. a. 2017). Régnier u. a. (2024) zeigen, dass eine Fehlanpassung vor allem dann schadet, wenn zugleich wenig Beute da ist. Zudem sind die Befunde Beobachtungen aus einzelnen Regionen; vor Norwegen fand sich keine Umstellung im Plankton (Aarflot u. a. 2026). Insgesamt sprechen die Belege dafür, dass der Treibhauseffekt den Stofffluss zu den Seevögeln eher verringert, die Wirkung aber von Region, Art und weiteren Faktoren wie der Fischerei abhängt.',

  // eA-Zusatz: Handlungsoptionen (Werte: Wynes u. a. 2017, Mittel für Industrieländer, t CO₂-Äquivalente)
  optionen: [
    { id: 'auto', name: 'ohne eigenes Auto leben', wert: 2.4, einheit: 'pro Jahr' },
    { id: 'flug', name: 'auf einen Hin- und Rückflug über den Atlantik verzichten', wert: 1.6, einheit: 'je Reise' },
    { id: 'pflanzlich', name: 'sich pflanzlich ernähren', wert: 0.8, einheit: 'pro Jahr' },
    { id: 'recycling', name: 'konsequent recyceln', wert: 0.2, einheit: 'pro Jahr', abgeleitet: 'laut Studie etwa viermal weniger wirksam als pflanzliche Ernährung' },
    { id: 'lampen', name: 'Glühlampen gegen sparsame Lampen tauschen', wert: 0.1, einheit: 'pro Jahr', abgeleitet: 'laut Studie etwa achtmal weniger wirksam als pflanzliche Ernährung' },
  ],
  situationen: [
    {
      id: 'auto',
      titel: 'Führerschein mit 18 – und dann ein eigenes Auto?',
      lage: 'Du wohnst in einer Kleinstadt, Ausbildung oder Studium beginnen bald. Die Familie überlegt, dir ein gebrauchtes Auto zu kaufen.',
      optionen: ['eigenes Auto', 'Carsharing und Bahn', 'E-Bike und Bahn, Auto nur geliehen'],
    },
    {
      id: 'reise',
      titel: 'Die Abi-Reise',
      lage: 'Der Jahrgang plant eine Abschlussreise. Zur Wahl stehen eine Fernreise mit Flug und Ziele in Europa.',
      optionen: ['Fernreise mit Flug', 'Europa mit Bahn oder Bus', 'Europa mit Kurzstreckenflug'],
    },
    {
      id: 'essen',
      titel: 'Was kommt auf den Teller?',
      lage: 'Deine Schule überlegt, in der Mensa nur noch an zwei Tagen pro Woche Fleisch anzubieten.',
      optionen: ['wie bisher jeden Tag Fleisch', 'zwei Fleischtage pro Woche', 'ganz pflanzlich'],
    },
  ],
  kriterien: ['CO₂-Bilanz', 'Kosten', 'Zeit und Bequemlichkeit', 'Machbarkeit für mich', 'Folgen für andere'],

  quellen: [
    'Aarflot, J. M. u. a. (2026): No evidence of Calanus reorganization across three Northeast Atlantic transects during 30 years of monitoring. Limnology and Oceanography Letters.',
    'Beaugrand, G. u. a. (2002): Reorganization of North Atlantic marine copepod biodiversity and climate. Science.',
    'Bezemer, T. M. u. a. (1998): Plant-insect herbivore interactions in elevated atmospheric CO₂: quantitative analyses and guild effects. Oikos.',
    'Both, C. u. a. (2006): Climate change and population declines in a long-distance migratory bird. Nature 441, 81–83. doi:10.1038/nature04539',
    'Burthe, S. u. a. (2011): Phenological trends and trophic mismatch across multiple levels of a North Sea pelagic food web. Marine Ecology Progress Series.',
    'Carroll, M. J. u. a. (2017): Kittiwake breeding success in the southern North Sea correlates with prior sandeel fishing mortality. Aquatic Conservation.',
    'Frederiksen, M. u. a. (2006): From plankton to top predators: bottom-up control of a marine food web across four trophic levels. Journal of Animal Ecology.',
    'Goldwert, D. u. a. (2025): Climate action literacy interventions increase commitments to more effective mitigation behaviors. PNAS Nexus.',
    'Henriksen, O. u. a. (2021): Temperature and body size affect recruitment and survival of sandeel across the North Sea. ICES Journal of Marine Science.',
    'Kranz, J. u. a. (2022): The (un)political perspective on climate change in education – a systematic review. Sustainability.',
    'Régnier, T. u. a. (2024): Effect of timing and abundance of lesser sandeel on the breeding success of a North Sea seabird community. Marine Ecology Progress Series.',
    'Robinson, E. A. u. a. (2012): A meta-analytical review of the effects of elevated CO₂ on plant–arthropod interactions … New Phytologist.',
    'Wynes, S. u. a. (2017): The climate mitigation gap: education and government recommendations miss the most effective individual actions. Environmental Research Letters.',
    'Zvereva, E. L. u. a. (2005): Consequences of simultaneous elevation of carbon dioxide and temperature for plant–herbivore interactions: a metaanalysis. Global Change Biology.',
  ],
}
