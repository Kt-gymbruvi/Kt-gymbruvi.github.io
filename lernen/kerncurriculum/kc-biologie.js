/*
 * Kerncurriculum Biologie, gymnasiale Oberstufe Niedersachsen (Niedersächsisches Kultusministerium 2022,
 * verbindlich ab 1.8.2022 in der Einführungsphase, ab 1.8.2024 in der ganzen Qualifikationsphase).
 * Quelle: https://cuvo.nibis.de (Datei 20220801_KC_Biologie.pdf), Kapitel 3.3 und 3.4.
 *
 * Wortlaut der Kompetenzen aus dem KC übernommen; „Die Lernenden …“ ist jeweils weggelassen.
 * eA = im KC fett gedruckt, also nur auf erhöhtem Anforderungsniveau verbindlich.
 *
 * Aufbau einer Kompetenz: [art, eA, text, angebote]
 *   art:      'S' Sachkompetenz, 'E' Erkenntnisgewinnung, 'K' Kommunikation, 'B' Bewertung
 *   eA:       true = nur erhöhtes Anforderungsniveau
 *   angebote: Ordnernamen aus lernen/angebote.js, die zu dieser Kompetenz passen (leer = fehlt noch)
 *
 * Die Themen folgen der Gliederung der Lehrkraft (nicht der des KC); die KC-Nummer steht an jedem Abschnitt.
 */
window.KC_BIOLOGIE = {
  titel: 'Kerncurriculum Biologie – gymnasiale Oberstufe',
  quelle: 'Niedersächsisches Kultusministerium (2022): Kerncurriculum für das Gymnasium – gymnasiale Oberstufe … Biologie, Kapitel 3.3 und 3.4',
  quelleAdresse: 'https://cuvo.nibis.de/index.php?p=detail_view&docid=1787',
  themen: [
    {
      id: 'zelle',
      name: 'Biologie der Zelle',
      phase: 'Einführungsphase',
      kc: 'EP 1',
      abschnitte: [
        {
          nr: 'EP 1.1',
          titel: 'Biomembranen grenzen Zellkompartimente ab und ermöglichen Stofftransport.',
          kompetenzen: [
            ['S', false, 'stellen die Struktur einer Pflanze auf Organ-, Gewebe- und Zellebene dar.', []],
            ['E', false, 'stellen pflanzliche Gewebepräparate her, untersuchen sie lichtmikroskopisch und zeichnen einen geeigneten Zellverband.', []],
            ['K', false, 'nutzen Skizzen zur Darstellung der Struktur der pflanzlichen Zelle mit Zellwand, Zellmembran, Vakuole, Zellkern, Chloroplasten, Zellplasma auch im Vergleich zur Tierzelle und unter Berücksichtigung von Größenrelationen.', ['zelle-3d']],
            ['S', false, 'erläutern Diffusion und Osmose.', ['diffusion-osmose']],
            ['E', false, 'untersuchen Plasmolyse und Deplasmolyse mikroskopisch.', ['plasmolyse']],
            ['K', false, 'stellen Befunde zur Plasmolyse und Deplasmolyse unter Beachtung von Stoff- und Teilchenebene dar.', ['plasmolyse', 'diffusion-osmose']],
            ['S', false, 'beschreiben die Struktur und die daraus resultierenden unpolaren und polaren Eigenschaften von Lipiden und Phospholipiden und erläutern die Struktur der Biomembran mit dem Fluid-Mosaik-Modell.', []],
            ['E', false, 'planen ein hypothesengeleitetes Experiment zum indirekten Nachweis von Lipiden und Proteinen als Bestandteile der Biomembran, führen dieses unter Berücksichtigung des Variablengefüges durch, protokollieren die Ergebnisse und werten sie aus.', []],
            ['K', false, 'erklären Kompartimentierung durch Biomembranen funktional.', []],
            ['S', false, 'erläutern passiven und aktiven Transport durch Biomembranen.', []],
            ['K', false, 'erklären Energieübertragung durch ATP funktional.', []],
          ],
        },
        {
          nr: 'EP 1.2',
          titel: 'Enzyme steuern Lebensvorgänge in Zellen.',
          kompetenzen: [
            ['S', false, 'beschreiben die räumliche Struktur von Proteinen am Beispiel eines Enzyms.', ['enzymaktivitaet']],
            ['E', false, 'stellen Substrat-, Wirkungsspezifität und kompetitive Hemmung bei Enzymen auf Basis des Schlüssel-Schloss-Prinzips modellhaft dar.', ['enzymaktivitaet']],
            ['K', false, 'stellen die Funktion von Enzymen als Biokatalysatoren mithilfe von Energiediagrammen dar.', []],
            ['S', false, 'erläutern die Abhängigkeit der Enzymaktivität von Temperatur, pH-Wert und Substratkonzentration.', ['enzymaktivitaet']],
            ['E', false, 'entwickeln Fragestellungen zur Abhängigkeit der Enzymaktivität, planen ein hypothesengeleitetes Experiment unter Berücksichtigung des Variablengefüges, führen dieses durch, nehmen Daten auf, werten sie auch unter Berücksichtigung von Fehlerquellen aus, widerlegen oder stützen Hypothesen und reflektieren die Grenzen der Aussagekraft der eigenen experimentellen Daten.', []],
            ['K', false, 'präsentieren ihre Lern- und Arbeitsergebnisse sachgerecht.', []],
          ],
        },
      ],
    },
    {
      id: 'immun',
      name: 'Immunbiologie',
      phase: 'Einführungsphase',
      kc: 'EP 2',
      abschnitte: [
        {
          nr: 'EP 2.1',
          titel: 'Bei Immunreaktionen kommunizieren Zellen über Moleküle.',
          kompetenzen: [
            ['S', false, 'erläutern Phagozytose von Viren und Antigenpräsentation auf MHC-II-Komplexen von Makrophagen sowie die nachfolgende Produktion spezifischer Antikörper in Plasmazellen nach B-Zellaktivierung durch T-Helferzellen als Immunantwort auf eine virale Infektion.', ['immunsystem']],
            ['S', false, 'erläutern Antigenpräsentation auf MHC-I-Komplexen einer Wirtszelle und nachfolgende Apoptose durch Enzyme aus zytotoxischen T-Zellen als Immunantwort auf eine virale Infektion.', ['immunsystem']],
            ['S', false, 'beschreiben Zelldifferenzierung am Beispiel von B- und T-Lymphozyten.', []],
            ['E', false, 'stellen den Vorgang des Membranflusses modellhaft dar.', []],
            ['K', false, 'stellen die zellulären und molekularen Vorgänge der Immunabwehr bei einer Virusinfektion unter Berücksichtigung des Schlüssel-Schloss-Prinzips grafisch dar.', ['immunsystem']],
          ],
        },
        {
          nr: 'EP 2.2',
          titel: 'Der Kontakt mit spezifischen Antigenen führt zu Immunität.',
          kompetenzen: [
            ['S', false, 'erläutern die Informationsspeicherung bei der Bildung von B-Gedächtniszellen nach erfolgter Immunreaktion sowie deren Funktion bei erneuten Infektionen.', ['immunsystem']],
            ['E', false, 'leiten das Phänomen der erworbenen Immunität aus Daten zur Antikörperkonzentration bei primärer und sekundärer Immunantwort im Blut ab.', []],
            ['K', false, 'beurteilen impfkritische Aussagen und argumentieren dabei wissenschaftlich.', []],
            ['B', false, 'bewerten eine Impfpflicht als präventive Maßnahme unter Berücksichtigung deskriptiver und normativer Aussagen, bilden sich kriteriengeleitet Meinungen, treffen Entscheidungen und reflektieren Entscheidungsprozesse.', []],
          ],
        },
      ],
    },
    {
      id: 'zellatmung',
      name: 'Zellatmung',
      phase: 'Qualifikationsphase',
      kc: 'QP 1.1–1.3',
      abschnitte: [
        {
          nr: 'QP 1.1',
          titel: 'Energienutzung ermöglicht die Aufrechterhaltung von Lebensprozessen.',
          kompetenzen: [
            ['S', false, 'erläutern Energieübertragung auf molekularer Ebene durch das ATP/ADP-System.', []],
            ['K', false, 'nutzen eine geeignete Darstellungsform für das Prinzip der energetischen Kopplung.', []],
            ['S', false, 'erläutern die Abgabe von Wärme bei der Nutzung von Energie als Energieentwertung.', []],
            ['K', false, 'unterscheiden bei der Thermogenese zwischen kausalen und funktionalen Erklärungen.', []],
          ],
        },
        {
          nr: 'QP 1.2',
          titel: 'Die Oxidation von Nährstoffen stellt Energie in Zellen bereit.',
          kompetenzen: [
            ['S', false, 'beschreiben Redoxreaktionen als Elektronenübertragungen.', []],
            ['E', false, 'führen ein Experiment zur modellhaften Veranschaulichung von Redoxreaktionen bei Stoffwechselreaktionen durch.', []],
            ['S', false, 'erläutern die Bildung von CO₂, ATP sowie NADH + H⁺ und FADH₂ beim oxidativen Abbau von Glucose.', []],
            ['E', false, 'werten Befunde zur Wirkung der Phosphofructokinase im Hinblick auf das Prinzip der Rückkopplung aus.', []],
            ['K', false, 'stellen die Stoff- und Energiebilanz der vier Teilschritte der Zellatmung strukturiert dar.', []],
            ['S', false, 'erläutern die Synthese von ATP anhand des chemiosmotischen Modells sowie die Bildung von Wasser bei der Atmungskette.', []],
            ['E', true, 'diskutieren Möglichkeiten und Grenzen des energetischen Modells der Atmungskette.', []],
            ['K', false, 'skizzieren die Struktur des Mitochondriums unter Berücksichtigung von Kompartimentierung und Oberflächenvergrößerung.', []],
          ],
        },
        {
          nr: 'QP 1.3',
          titel: 'Gärung stellt Energie unter anaeroben Bedingungen bereit.',
          kompetenzen: [
            ['S', true, 'erläutern die ATP-Synthese beim Glucoseabbau unter anaeroben Bedingungen bei Milchsäuregärung und alkoholischer Gärung.', []],
            ['S', true, 'erläutern die Abhängigkeit der Gärung von Temperatur und Substratkonzentration auf Enzymebene.', []],
            ['E', true, 'planen ein hypothesengeleitetes Experiment zur alkoholischen Gärung unter Berücksichtigung des Variablengefüges, führen dieses durch, nehmen Daten auf, werten sie aus und widerlegen oder stützen Hypothesen.', []],
            ['K', true, 'erklären die Regeneration des NAD⁺ bei der Gärung als Angepasstheit an anaerobe Bedingungen funktional.', []],
          ],
        },
      ],
    },
    {
      id: 'fotosynthese',
      name: 'Fotosynthese',
      phase: 'Qualifikationsphase',
      kc: 'QP 1.4–1.5',
      abschnitte: [
        {
          nr: 'QP 1.4',
          titel: 'Fotoautotrophe Lebewesen stellen energetisch nutzbare Stoffe her.',
          kompetenzen: [
            ['S', false, 'beschreiben die Absorption von Licht verschiedener Wellenlängen durch Blattpigmente.', []],
            ['E', false, 'führen eine Dünnschichtchromatografie zur Trennung von Fotosynthesepigmenten durch und werten das Chromatogramm aus.', []],
            ['K', false, 'leiten das Wirkungsspektrum aus den Absorptionsspektren verschiedener Pigmente ab.', []],
            ['S', false, 'erläutern die ATP-Synthese der Primärreaktionen der Fotosynthese anhand des chemiosmotischen Modells.', []],
            ['K', false, 'skizzieren die Struktur eines Chloroplasten unter Berücksichtigung der Kompartimentierung.', []],
            ['S', true, 'beschreiben energetische Anregung der Elektronen in Lichtsammelkomplexen von Fotosystemen.', []],
            ['E', true, 'planen ein Experiment zur Funktion von Chlorophyll als lichtsensibles Redoxpigment unter Berücksichtigung des Variablengefüges, nehmen Daten auf und werten sie unter Berücksichtigung von Redoxpotenzialen aus.', []],
            ['K', true, 'stellen das energetische Modell der Primärreaktionen schematisch dar.', []],
            ['S', false, 'erläutern Fixierungs-, Reduktions- und Regenerationsphase als Teilschritte der Sekundärreaktionen.', []],
            ['E', true, 'leiten anhand vorliegender Daten aus einer Tracer-Untersuchung Teilschritte von Stoffwechselwegen ab.', []],
            ['K', false, 'stellen den Zusammenhang zwischen Primär- und Sekundärreaktionen auf stofflicher und energetischer Ebene schematisch dar.', []],
            ['S', false, 'erläutern die Abhängigkeiten der Fotosyntheserate von Lichtintensität, Temperatur und Kohlenstoffdioxidkonzentration.', ['wasserpest-labor']],
            ['E', false, 'entwickeln Fragestellungen mit Bezug auf Abhängigkeit der Fotosynthese-Rate von einem ausgewählten abiotischen Faktor, planen ein hypothesengeleitetes Experiment unter Berücksichtigung des Variablengefüges, führen dieses durch, nehmen Daten auf, werten sie auch unter Berücksichtigung von Fehlerquellen aus, widerlegen oder stützen Hypothesen und reflektieren die Grenzen der Aussagekraft der eigenen experimentellen Daten.', ['wasserpest-labor']],
            ['K', false, 'präsentieren ihre Lern- und Arbeitsergebnisse sachgerecht.', []],
          ],
        },
        {
          nr: 'QP 1.5',
          titel: 'Laubblätter grüner Pflanzen zeigen spezifische strukturelle und funktionale Angepasstheiten.',
          kompetenzen: [
            ['S', false, 'beschreiben die Struktur eines bifazialen Laubblatts.', []],
            ['E', false, 'mikroskopieren und zeichnen den selbstständig angefertigten Blattquerschnitt eines bifazialen Laubblatts.', []],
            ['K', false, 'erklären Modifikationen bei Sonnen- und Schattenblättern funktional.', []],
            ['S', false, 'erläutern Struktur-Funktionsbeziehungen bei meso- und xerophytischen Laubblättern.', []],
            ['E', true, 'werten Daten zu unterschiedlichen Fotosyntheseraten in C₃- und C₄-Pflanzen im Hinblick auf Angepasstheiten aus.', []],
          ],
        },
      ],
    },
    {
      id: 'genetik',
      name: 'Genetik',
      phase: 'Qualifikationsphase',
      kc: 'QP 2.1–2.4',
      abschnitte: [
        {
          nr: 'QP 2.1',
          titel: 'Durch spezifische Basenabfolgen in der DNA werden Informationen für die Struktur von Proteinen gespeichert und über die Proteinbiosynthese exprimiert.',
          kompetenzen: [
            ['S', false, 'beschreiben die molekulare Struktur der DNA und erläutern die komplementäre Basenpaarung durch Wasserstoffbrücken.', ['genetiklabor-3d']],
            ['E', false, 'leiten aus Daten die Vervielfältigung von genetisch gespeicherter Information durch semikonservative Replikation ab.', []],
            ['S', false, 'erläutern Transkription und Translation als Realisierung von genetisch gespeicherten Informationen.', ['codesonne', 'genetiklabor-3d']],
            ['K', false, 'erklären Proteinvielfalt durch alternatives Spleißen in der eukaryotischen Proteinbiosynthese funktional.', ['genetiklabor-3d']],
          ],
        },
        {
          nr: 'QP 2.2',
          titel: 'Die Steuerung der Genexpression führt zur Bildung spezifischer Proteine.',
          kompetenzen: [
            ['S', false, 'erläutern die Steuerung der Genexpression durch Hormone als Transkriptionsfaktoren.', []],
            ['E', false, 'leiten aus umweltbedingten Methylierungsmustern der DNA ab, dass Genexpression über Methylierung gesteuert wird.', ['genetiklabor-3d']],
            ['K', true, 'erklären Genexpression durch Histonmodifikation proximat.', ['genetiklabor-3d']],
            ['S', true, 'erläutern RNA-Interferenz als Mechanismus zur Hemmung der Genexpression.', []],
          ],
        },
        {
          nr: 'QP 2.3',
          titel: 'Mutationen in den Basensequenzen der DNA können zu hereditären Erkrankungen führen. Gentechnische Verfahren werden zur Diagnose und Behandlung genetisch bedingter Erkrankungen genutzt.',
          kompetenzen: [
            ['S', false, 'erläutern Genmutationen und ihre Auswirkungen auf Zell-, Organ- und Organismus-Ebene.', ['codesonne']],
            ['K', false, 'leiten aus Familienstammbäumen die Wahrscheinlichkeit des Auftretens hereditärer Erkrankungen ab.', ['stammbaumanalyse']],
            ['B', false, 'bewerten bioethische Aspekte eines Gentests in der genetischen Beratung auch unter Unterscheidung deskriptiver und normativer Aussagen, bilden sich kriteriengeleitet Meinungen, treffen Entscheidungen und reflektieren Entscheidungen.', []],
            ['S', false, 'beschreiben ein gentherapeutisches Verfahren zum Austausch von DNA-Sequenzen.', []],
          ],
        },
        {
          nr: 'QP 2.4',
          titel: 'Der fehlgesteuerte Zellzyklus kann zur Bildung von Krebszellen führen.',
          kompetenzen: [
            ['S', true, 'beschreiben die Entstehung von Krebs als unkontrollierte Teilungen und Wachstum von Zellen.', ['zellzyklus']],
            ['E', true, 'werten Forschungsbefunde zur Beeinflussung des Zellzyklus durch mutierte oder epigenetisch modifizierte Onkogene und Anti-Onkogene beziehungsweise ihrer Genprodukte aus.', []],
            ['K', true, 'recherchieren zu einem Verfahren der personalisierten Krebsmedizin und wählen passende Quellen aus.', []],
          ],
        },
      ],
    },
    {
      id: 'evolution',
      name: 'Evolution',
      phase: 'Qualifikationsphase',
      kc: 'QP 2.5–2.8',
      abschnitte: [
        {
          nr: 'QP 2.5',
          titel: 'Abgestufte Ähnlichkeiten von Organismen dienen als Belege für die Rekonstruktion der gemeinsamen Abstammung.',
          kompetenzen: [
            ['S', false, 'erläutern die molekularen Vorgänge bei PCR und Gelelektrophorese.', ['genetiklabor-3d']],
            ['E', false, 'deuten Aminosäure- und DNA-Sequenzen als molekularbiologische Homologien für phylogenetische Verwandtschaft.', []],
            ['K', false, 'erstellen und interpretieren Stammbäume auf der Grundlage von ursprünglichen und abgeleiteten Merkmalen zur Darstellung von phylogenetischer Verwandtschaft.', []],
          ],
        },
        {
          nr: 'QP 2.6',
          titel: 'Genetische Variabilität innerhalb von Populationen ändert sich von Generation zu Generation. Evolution führt über die Bildung neuer Arten zu Biodiversität.',
          kompetenzen: [
            ['S', false, 'erläutern das Zusammenwirken von Rekombination, Mutation, genetischer Variabilität und phänotypischer Variation, reproduktive Fitness, Isolation und Drift bei Selektion und Artbildung.', ['artbildung', 'inselwelt', 'evolutionslabor', 'gendrift-hardy-weinberg', 'escape-room-evolution']],
            ['E', false, 'simulieren evolutive Prozesse und diskutieren Möglichkeiten und Grenzen des Modells.', ['inselwelt', 'evolutionslabor', 'gendrift-hardy-weinberg']],
            ['K', false, 'grenzen die synthetische Evolutionstheorie von nichtwissenschaftlichen Vorstellungen ab.', []],
            ['K', false, 'erklären Koevolution ultimat und vermeiden dabei finale Begründungen.', ['escape-room-evolution']],
            ['S', false, 'beschreiben den populationsgenetischen Artbegriff.', ['artbildung', 'escape-room-evolution']],
          ],
        },
        {
          nr: 'QP 2.7',
          titel: 'Das Verhalten eines Individuums beeinflusst seine Überlebenswahrscheinlichkeit und reproduktive Fitness.',
          kompetenzen: [
            ['S', false, 'analysieren Kosten und Nutzen von Verhaltensweisen hinsichtlich ihrer Konsequenzen für die reproduktive Fitness.', []],
            ['K', false, 'erklären Verhaltensweisen aus ultimater und proximater Sicht und vermeiden finale Aussagen.', ['escape-room-evolution']],
            ['S', true, 'erläutern exogene und endogene Ursachen für das Sozialverhalten von Primaten.', []],
            ['E', true, 'beobachten und dokumentieren geschlechtsspezifische Verhaltensweisen von Primaten und leiten deren adaptiven Wert ab.', []],
            ['K', true, 'erklären Maximierung der reproduktiven Fitness anhand von Paarungssystemen bei Primaten funktional.', []],
          ],
        },
        {
          nr: 'QP 2.8',
          titel: 'Biologische und kulturelle Evolution führten zum Auftreten des rezenten Menschen.',
          kompetenzen: [
            ['S', true, 'vergleichen Hypothesen zum evolutiven Ursprung und zur Ausbreitung des rezenten Menschen.', []],
            ['E', true, 'rekonstruieren einen Stammbaum der menschlichen Evolution auf Basis ausgewählter morphologischer Merkmale.', []],
            ['K', true, 'prüfen Fossilfunde hinsichtlich ihrer Aussagekraft bei der Rekonstruktion von phylogenetischer Verwandtschaft des Menschen.', []],
            ['B', true, 'beurteilen den Einfluss der kulturellen Evolution anhand von Sprach- und Werkzeuggebrauch auf die menschliche Evolution.', []],
          ],
        },
      ],
    },
    {
      id: 'oekologie',
      name: 'Ökologie',
      phase: 'Qualifikationsphase',
      kc: 'QP 3',
      abschnitte: [
        {
          nr: 'QP 3.1',
          titel: 'Wechselbeziehungen zwischen Organismen und Lebensraum bilden Ökosysteme. Biodiversität dient der Beschreibung des Zustands von Ökosystemen.',
          kompetenzen: [
            ['S', false, 'erläutern das Ökosystem als Beziehungsgefüge zwischen Biotop und Biozönose unter Einbeziehung der spezifischen biotischen und abiotischen Faktoren.', ['biotische-umweltfaktoren', 'mystery-fischsterben']],
            ['E', false, 'wenden labor- und freilandbiologische Geräte und Techniken zur qualitativen und quantitativen Erfassung von Arten in einem Areal sachgerecht an.', ['oekologie-labor']],
            ['K', false, 'interpretieren die Ergebnisse freilandbiologischer Untersuchungen und leiten Aussagen zur Biodiversität ab.', ['oekologie-labor']],
            ['S', false, 'vergleichen unter Bezug auf biotische und abiotische Faktoren physiologische und ökologische Potenz.', ['biotische-umweltfaktoren', 'oekologie-labor']],
            ['E', false, 'planen ein Experiment zur Toleranz von Organismen gegenüber einem ausgewählten abiotischen Faktor und führen es unter Berücksichtigung des Variablengefüges durch, nehmen quantitative Daten auf und werten sie aus.', ['oekologie-labor']],
            ['K', false, 'präsentieren die erhobenen Daten zur Toleranz von Organismen gegenüber einem abiotischen Faktor mithilfe einer geeigneten Darstellungsform.', ['oekologie-labor']],
            ['S', false, 'erläutern inter- und intraspezifische Konkurrenz, Räuber-Beute-Beziehung, Parasitismus und Symbiose als Wechselbeziehungen zwischen Organismen an konkreten Beispielen.', ['biotische-umweltfaktoren', 'raeuber-beute']],
            ['E', false, 'werten Ökogramme im Hinblick auf interspezifische Konkurrenz aus.', ['biotische-umweltfaktoren']],
            ['K', false, 'stellen die ökologische Nische als Beziehungsgefüge zwischen einer Art und ihrer Umwelt mithilfe einer geeigneten Darstellungsform dar.', ['biotische-umweltfaktoren']],
          ],
        },
        {
          nr: 'QP 3.2',
          titel: 'Die Rückwirkungen zwischen Individuenanzahl und Umweltbedingungen regulieren das Populationswachstum in Ökosystemen.',
          kompetenzen: [
            ['S', true, 'erläutern exponentielle und logistische Entwicklungen von Populationen vor dem Hintergrund von Regulation in Ökosystemen.', ['oekologie-labor', 'raeuber-beute']],
            ['K', true, 'erklären r- und K-Fortpflanzungsstrategien funktional.', ['oekologie-labor']],
          ],
        },
        {
          nr: 'QP 3.3',
          titel: 'Die Wechselwirkungen in Ökosystemen lassen sich mithilfe von Stoff- und Energieflüssen beschreiben.',
          kompetenzen: [
            ['S', false, 'erläutern Biomassetransfer und Energienutzung in Nahrungsketten und -netzen.', ['waldnahrungsnetz', 'spur-des-kohlenstoffs']],
            ['K', true, 'wählen Daten zu einer hormonartig wirkenden Substanz in einer Nahrungskette aus und erschließen dazu Informationen aus Quellen mit verschiedenen, auch komplexen Darstellungsformen.', []],
            ['S', false, 'erläutern Stoffflüsse in Ökosystemen der Biosphäre anhand des Kohlenstoffkreislaufs.', ['spur-des-kohlenstoffs']],
            ['K', false, 'diskutieren evidenzbasiert zu den Auswirkungen des anthropogenen Treibhauseffekts auf den Stofffluss in einer Nahrungskette.', ['evidenzlabor-klima']],
            ['B', true, 'entwickeln auf Basis des ökologischen Fußabdrucks Handlungsoptionen in alltagsrelevanten Entscheidungssituationen zur Kohlenstoffdioxidbilanz und wägen sie ab.', ['evidenzlabor-klima']],
            ['S', true, 'erläutern mikrobielle Stickstoff-Fixierung, Nitrifikation, Denitrifikation und Ammonifikation durch Mikroorganismen als Chemosynthese.', []],
            ['K', true, 'stellen einen Stickstoffkreislauf auf molekularer Ebene unter Berücksichtigung von Produzenten, Konsumenten und Destruenten schematisch dar.', []],
          ],
        },
        {
          nr: 'QP 3.4',
          titel: 'Die anthropogene Nutzung verändert die Stabilität von Ökosystemen. Eine nachhaltige Nutzung von Ressourcen kann unter Berücksichtigung der Regenerationsfähigkeit von Ökosystemen erreicht werden.',
          kompetenzen: [
            ['S', false, 'erläutern die Nutzung von Ressourcen im Sinne einer nachhaltigen Entwicklung unter Berücksichtigung von Biodiversität.', []],
            ['B', false, 'reflektieren kurz- und langfristige sowie lokale und globale Folgen einer Erhaltungs- und Renaturierungsmaßnahme und bewerten deren Auswirkungen im Hinblick auf Nachhaltigkeit aus ökologischer, ökonomischer und sozialer Perspektive.', []],
          ],
        },
      ],
    },
    {
      id: 'neurobiologie',
      name: 'Neurobiologie',
      phase: 'Qualifikationsphase',
      kc: 'QP 4',
      abschnitte: [
        {
          nr: 'QP 4.1',
          titel: 'Reize lösen in Sinneszellen Erregung aus. Nervenzellen übertragen elektrisch und chemisch codierte Information.',
          kompetenzen: [
            ['S', false, 'erläutern die Entstehung und Aufrechterhaltung des Ruhepotenzials auch unter Berücksichtigung des Prinzips des Fließgleichgewichts sowie den Ablauf des Aktionspotenzials.', ['neurobiologie-labor']],
            ['E', false, 'leiten aus Potenzialmessungen Ionenströme an Axonen ab.', ['neurobiologie-labor']],
            ['K', false, 'skizzieren die Struktur eines Neurons schematisch.', ['neurobiologie-labor']],
            ['S', false, 'erläutern die Codierung von Information bei der Übertragung von Erregung zwischen Nervenzellen sowie Nerven- und Muskelzellen an cholinergen Synapsen.', ['synapse', 'neurobiologie-labor']],
            ['E', false, 'simulieren kontinuierliche und saltatorische Erregungsleitung am Axon und diskutieren Möglichkeiten und Grenzen des Modells.', []],
            ['K', false, 'recherchieren zu neuronalen Störungen durch Stoffeinwirkungen an Synapsen und wählen passende Quellen aus.', ['synapse', 'neurobiologie-labor']],
            ['S', true, 'beschreiben die molekularen Vorgänge an einer hemmenden Synapse.', []],
            ['E', true, 'interpretieren Daten zur neuronalen Verrechnung, indem sie aus ihnen räumliche und zeitliche Summation ableiten.', ['neurobiologie-labor']],
            ['S', true, 'erläutern die Bildung von Rezeptorpotenzialen an primären sowie sekundären Sinneszellen als Folge von Signaltransduktion.', []],
          ],
        },
        {
          nr: 'QP 4.2',
          titel: 'Das Zusammenspiel von neuronaler und hormoneller Informationsübertragung ermöglicht Kommunikation zwischen Zellen.',
          kompetenzen: [
            ['S', true, 'erläutern die chemische Informationsübertragung durch Peptid- und Steroidhormone, die aus Drüsenzellen in das Blut sezerniert werden und Reaktionen in anderen Zellen bewirken.', []],
            ['K', true, 'leiten aus komplexen Darstellungsformen die Verknüpfung neuronaler und hormoneller Informationsübertragung ab.', []],
          ],
        },
        {
          nr: 'QP 4.3',
          titel: 'Erfahrungen bewirken strukturelle Veränderungen des Gehirns.',
          kompetenzen: [
            ['S', true, 'erläutern neuronale Plastizität als Umbau zellulärer Strukturen des Gehirns beim Lernen.', []],
          ],
        },
      ],
    },
  ],
}
