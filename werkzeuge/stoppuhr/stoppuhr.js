/* Stoppuhr für Läufe: Massenstart, bis zu 40 Läuferinnen und Läufer, Runden zählen durch Antippen.
   Datenschutz: Namen kommen aus „Meine Klassen“ (nur angemeldet, nur von diesem Gerät gelesen) oder werden eingetippt.
   Der laufende Lauf liegt in sessionStorage (nur dieser Tab, weg beim Schließen) – damit ein versehentliches Neuladen
   mitten im Lauf nichts verliert. Bei Klassen stehen dort nur Kennungen, keine Namen. In localStorage nur Einstellungen.
   Nichts wird gesendet. */
;(function () {
  'use strict'

  const $ = (id) => document.getElementById(id)
  const el = (tag, klasse, text) => {
    const e = document.createElement(tag)
    if (klasse) e.className = klasse
    if (text != null) e.textContent = text
    return e
  }
  const SPEICHER_LAUF = 'lehrraum-stoppuhr-lauf' // sessionStorage
  const SPEICHER_EINST = 'lehrraum-stoppuhr' // localStorage, nur Einstellungen
  const MAX = 40
  const LANG_DRUECKEN = 500 // ms

  // ---------- Zeit ----------
  /** m:ss,z (Zehntel, abgeschnitten wie bei einer Stoppuhr); ab einer Stunde h:mm:ss,z */
  function zeit(ms, zehntel = true) {
    const z = Math.floor(Math.max(0, ms || 0) / 100)
    const s = Math.floor(z / 10)
    const m = Math.floor(s / 60)
    const h = Math.floor(m / 60)
    const ss = String(s % 60).padStart(2, '0')
    const t = h ? `${h}:${String(m % 60).padStart(2, '0')}:${ss}` : `${m}:${ss}`
    return zehntel ? `${t},${z % 10}` : t
  }
  // ---------- Shuttle-Run 20 m (nach Léger, Mercier, Gadoury & Lambert 1988, J Sports Sci 6:93–101) ----------
  // Stufe k läuft mit 8 + 0,5·k km/h (Stufe 1 = 8,5 km/h) und dauert etwa eine Minute; nach jeder Bahn ertönt ein
  // Signal. Bahnen je Stufe nach dem Standardprotokoll wie im Leichtathletik-Rechner der Lehrkraft
  // (L1: 7, L2–3: 8, L4–5: 9, L6–7: 10, L8–10: 11, L11–12: 12 …); bei einer anderen Tonaufnahme können sie abweichen.
  const BAHN_M = 20
  const WERTUNG = window.ShuttleWertung // wertung.js: Bahnen je Stufe und Notenpunkte
  const BAHNEN_JE_STUFE = WERTUNG.BAHNEN_JE_STUFE
  const SIGNALE = (() => {
    const liste = []
    let t = 0
    for (let stufe = 1; stufe <= 21; stufe++) {
      const kmh = 8 + 0.5 * stufe
      const dauer = (BAHN_M * 3600) / kmh // ms für eine Bahn
      const bahnen = BAHNEN_JE_STUFE[stufe]
      for (let bahn = 1; bahn <= bahnen; bahn++) {
        t += dauer
        liste.push({ t: Math.round(t), stufe, bahn, bahnen, kmh, dauer })
      }
    }
    return liste
  })()
  /** geschaffte Bahnen bis ms nach dem Start */
  const bahnenBis = (ms) => {
    let n = 0
    while (n < SIGNALE.length && SIGNALE[n].t <= ms) n++
    return n
  }
  /** Stufe und Bahn der zuletzt geschafften Bahn (0 Bahnen: Stufe 0) */
  const standNach = (bahnen) => (bahnen ? SIGNALE[Math.min(bahnen, SIGNALE.length) - 1] : { stufe: 0, bahn: 0 })
  /** VO2max-Schätzung nach Léger u. a. (1988): X = Geschwindigkeit der zuletzt angesagten Stufe, A = Alter (ab 18: 18) */
  function vo2max(bahnen, alter) {
    if (!alter || alter < 6) return null
    const angesagt = SIGNALE[Math.min(bahnen, SIGNALE.length - 1)].stufe
    const x = 8 + 0.5 * angesagt
    const a = Math.min(18, alter)
    return 31.025 + 3.238 * x - 3.248 * a + 0.1536 * a * x
  }
  const komma = (n, stellen = 1) => n.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen })

  const zahl = (wert, min, max, vorgabe) => {
    const n = Number(String(wert).replace(',', '.'))
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : vorgabe
  }

  // ---------- Einstellungen (localStorage, ohne Namen) ----------
  // ordnung: Reihenfolge der Kacheln ('liste' = wie in der Klasse/eingetippt, 'vorname' = A–Z); tabelle: Ergebnisse nach 'platz' oder 'name'
  const VORGABE = { quelle: 'nummern', anzahl: 20, art: 'lauf', zielRunden: 0, zeitlimit: 0, laenge: 0, sperre: 5, ton: true, alter: 0, klasseId: '', ordnung: 'liste', tabelle: 'platz', vorlauf: 'regeln' }
  // vorlauf (nur Shuttle-Run): 'regeln' = Regeln ansagen und 3-2-1, 'countdown' = nur 3-2-1, 'sofort' = Start ohne Ansage
  let einst = { ...VORGABE }
  try {
    const roh = JSON.parse(localStorage.getItem(SPEICHER_EINST) || 'null')
    if (roh && typeof roh === 'object') {
      einst = {
        quelle: ['nummern', 'klasse', 'namen'].includes(roh.quelle) ? roh.quelle : VORGABE.quelle,
        anzahl: zahl(roh.anzahl, 1, MAX, VORGABE.anzahl),
        art: roh.art === 'shuttle' ? 'shuttle' : 'lauf',
        alter: zahl(roh.alter, 0, 99, 0),
        zielRunden: zahl(roh.zielRunden, 0, 99, 0),
        zeitlimit: zahl(roh.zeitlimit, 0, 180, 0),
        laenge: zahl(roh.laenge, 0, 10000, 0),
        sperre: zahl(roh.sperre, 0, 60, VORGABE.sperre),
        ton: roh.ton !== false,
        klasseId: typeof roh.klasseId === 'string' ? roh.klasseId.slice(0, 64) : '',
        ordnung: roh.ordnung === 'vorname' ? 'vorname' : 'liste',
        tabelle: roh.tabelle === 'name' ? 'name' : 'platz',
        vorlauf: ['regeln', 'countdown', 'sofort'].includes(roh.vorlauf) ? roh.vorlauf : VORGABE.vorlauf,
      }
    }
  } catch {
    /* Vorgaben */
  }
  function einstSpeichern() {
    try {
      localStorage.setItem(SPEICHER_EINST, JSON.stringify(einst))
    } catch {
      /* egal */
    }
  }

  // ---------- Klassen (nur angemeldet, nur lesend von diesem Gerät) ----------
  let klassen = [] // [{ id, bezeichnung, fach, schueler: [{id, vorname, nachname}] }]
  let fehlen = new Set() // Kennungen der Schülerinnen und Schüler, die heute nicht laufen

  // Anzeigename wie in der Tafel: Vorname; bei gleichen Vornamen „Anna M.“, reicht das nicht, ganzer Name.
  function anzeigeNamen(schueler) {
    const klein = (s) => s.toLocaleLowerCase('de')
    const vorname = (s) => s.vorname || s.nachname
    const zaehle = (werte) => werte.reduce((m, w) => m.set(klein(w), (m.get(klein(w)) || 0) + 1), new Map())
    const vornamen = zaehle(schueler.map(vorname))
    const kurz = (s) => (s.vorname && s.nachname ? `${s.vorname} ${s.nachname[0]}.` : vorname(s))
    const kurze = zaehle(schueler.filter((s) => (vornamen.get(klein(vorname(s))) || 0) > 1).map(kurz))
    const ergebnis = new Map()
    for (const s of schueler) {
      if ((vornamen.get(klein(vorname(s))) || 0) <= 1) ergebnis.set(s.id, vorname(s))
      else if ((kurze.get(klein(kurz(s))) || 0) <= 1) ergebnis.set(s.id, kurz(s))
      else ergebnis.set(s.id, [s.vorname, s.nachname].filter(Boolean).join(' '))
    }
    return ergebnis
  }

  // ---------- Sortieren nach Vorname (deutsche Reihenfolge: Ä wie A, Groß/klein egal, „Nr. 2“ vor „Nr. 10“) ----------
  const ABC = new Intl.Collator('de', { sensitivity: 'base', numeric: true })
  /** Schülerinnen und Schüler nach Vorname, dann Nachname */
  const nachVorname = (schueler) =>
    schueler.slice().sort((a, b) => ABC.compare(a.vorname || a.nachname, b.vorname || b.nachname) || ABC.compare(a.nachname, b.nachname))
  /** Eingetippte Namen: nach dem ganzen Text (beginnt mit dem Vornamen) */
  const textNachVorname = (liste) => liste.slice().sort(ABC.compare)

  let lehrkraft = false // angemeldet: Klassen und Notenpunkte (Shuttle-Run) sichtbar
  async function klassenLaden() {
    const S = window.LehrraumSitzung
    const sitzung = S && S.lesen()
    lehrkraft = !!(sitzung && (S.gueltig(sitzung) || sitzung.refresh_token))
    if (!lehrkraft || !window.LehrraumKlassen) return
    try {
      klassen = (await window.LehrraumKlassen.laden({ mitNamen: true })).filter((k) => k.schueler && k.schueler.length)
    } catch {
      klassen = []
    }
  }
  const gewaehlteKlasse = () => klassen.find((k) => k.id === einst.klasseId) || null

  // ---------- Lauf ----------
  // lauf = { quelle, klasseId, ids[] (Klasse) | namen[] (eingetippt), zielRunden, zeitlimit (ms), laenge (m),
  //          sperre (ms), ton, start (Epoche ms) | null, ende | null, endeGrund, laeufer[], verlauf[] }
  // laeufer = { runden: [ms seit Start, …], ziel: ms | null, raus: bool, rest: m (Restmeter, nur mit Zeitlimit) }
  let lauf = null
  let namen = [] // Anzeigenamen in der Reihenfolge der Kacheln (nur im Speicher der Seite)
  let phase = 'einrichten'

  function laufSpeichern() {
    if (!lauf) return
    try {
      const kopie = { ...lauf, phase, verlauf: lauf.verlauf.slice(-60) }
      if (lauf.quelle !== 'namen') delete kopie.namen
      sessionStorage.setItem(SPEICHER_LAUF, JSON.stringify(kopie))
    } catch {
      /* ohne Speicher geht beim Neuladen der Lauf verloren */
    }
  }
  function laufVergessen() {
    try {
      sessionStorage.removeItem(SPEICHER_LAUF)
    } catch {
      /* egal */
    }
  }

  const laeuft = () => !!(lauf && lauf.start != null && lauf.ende == null)
  const vergangen = () => (!lauf || lauf.start == null ? 0 : (lauf.ende ?? Date.now()) - lauf.start)

  /** Teilnehmende aus den Einstellungen (beim Wechsel zur Uhr) */
  function teilnehmende() {
    if (einst.quelle === 'klasse') {
      const k = gewaehlteKlasse()
      if (!k) return null
      const anzeige = anzeigeNamen(k.schueler)
      const reihe = einst.ordnung === 'vorname' ? nachVorname(k.schueler) : k.schueler
      const dabei = reihe.filter((s) => !fehlen.has(s.id)).slice(0, MAX)
      return { ids: dabei.map((s) => s.id), namen: dabei.map((s) => anzeige.get(s.id)) }
    }
    if (einst.quelle === 'namen') {
      const liste = $('namen')
        .value.split(/\r?\n/)
        .map((z) => z.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, MAX)
      return liste.length ? { namen: einst.ordnung === 'vorname' ? textNachVorname(liste) : liste } : null
    }
    return { namen: Array.from({ length: einst.anzahl }, (_, i) => String(i + 1)) }
  }

  function neuerLauf(t) {
    const quelle = t.quelle || einst.quelle
    lauf = {
      quelle,
      klasseId: quelle === 'klasse' ? t.klasseId || einst.klasseId : '',
      ids: t.ids || null,
      namen: quelle === 'namen' ? t.namen : null,
      art: einst.art,
      alter: einst.art === 'shuttle' ? einst.alter : 0,
      vorlauf: einst.art === 'shuttle' ? einst.vorlauf : 'sofort',
      zielRunden: einst.art === 'shuttle' ? 0 : einst.zielRunden,
      zeitlimit: einst.art === 'shuttle' ? 0 : Math.round(einst.zeitlimit * 60000),
      laenge: einst.art === 'shuttle' ? BAHN_M : einst.laenge,
      sperre: einst.sperre * 1000,
      ton: einst.ton,
      start: null,
      ende: null,
      endeGrund: null,
      laeufer: t.namen.map(() => ({ runden: [], ziel: null, raus: false, rest: 0, bahnen: 0 })),
      verlauf: [],
    }
    namen = t.namen
    naechstesSignal = 0
  }
  const istShuttle = () => !!lauf && lauf.art === 'shuttle'

  // ---------- Ton (Web Audio, ohne Datei) ----------
  let audio = null
  function tonVorbereiten() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)()
      if (audio.state === 'suspended') audio.resume()
    } catch {
      audio = null
    }
  }
  function piep(frequenz, dauer, lautstaerke, versatz = 0) {
    if (!audio) return
    const jetzt = audio.currentTime + versatz
    const o = audio.createOscillator()
    const g = audio.createGain()
    o.type = 'sine'
    o.frequency.value = frequenz
    g.gain.setValueAtTime(0.0001, jetzt)
    g.gain.exponentialRampToValueAtTime(lautstaerke, jetzt + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, jetzt + dauer)
    o.connect(g).connect(audio.destination)
    o.start(jetzt)
    o.stop(jetzt + dauer + 0.02)
    return o
  }
  const klick = () => lauf && lauf.ton && piep(1400, 0.05, 0.12)

  // Signale des Shuttle-Runs: kurz vorher genau auf der Audio-Uhr einplanen (unabhängig vom Bildtakt)
  let naechstesSignal = 0
  function signaleEinplanen() {
    if (!istShuttle() || !laeuft()) return
    const ms = Date.now() - lauf.start
    if (naechstesSignal < bahnenBis(ms) - 1) naechstesSignal = bahnenBis(ms) // nach Neuladen: Vergangenes nicht nachholen
    while (naechstesSignal < SIGNALE.length && SIGNALE[naechstesSignal].t - ms < 250) {
      const s = SIGNALE[naechstesSignal]
      const spaeter = Math.max(0, (s.t - ms) / 1000)
      const neueStufe = s.bahn === s.bahnen && naechstesSignal + 1 < SIGNALE.length
      if (audio && audio.state === 'running') {
        if (neueStufe) [0, 0.18, 0.36].forEach((v) => piep(1175, 0.12, 0.5, spaeter + v))
        else piep(988, 0.22, 0.5, spaeter)
      }
      if (neueStufe) setTimeout(() => stufeAnsagen(s.stufe + 1), spaeter * 1000 + 600)
      naechstesSignal++
    }
    if (naechstesSignal >= SIGNALE.length && ms >= SIGNALE[SIGNALE.length - 1].t) beenden(lauf.start + SIGNALE[SIGNALE.length - 1].t, 'zeit')
  }
  function stufeAnsagen(stufe) {
    if (!laeuft() || !('speechSynthesis' in window)) return
    try {
      const u = new SpeechSynthesisUtterance('Stufe ' + stufe)
      u.lang = 'de-DE'
      u.rate = 1.05
      speechSynthesis.speak(u)
    } catch {
      /* ohne Ansage */
    }
  }
  const gong = () => [880, 660, 880].forEach((f, i) => piep(f, 0.4, 0.4, i * 0.45))

  // ---------- Bildschirm anlassen ----------
  let wachSperre = null
  async function wachHalten(an) {
    try {
      if (an && 'wakeLock' in navigator && !wachSperre) {
        wachSperre = await navigator.wakeLock.request('screen')
        wachSperre.addEventListener('release', () => (wachSperre = null))
      } else if (!an && wachSperre) {
        await wachSperre.release()
        wachSperre = null
      }
    } catch {
      /* nicht schlimm */
    }
  }

  // ---------- Meldung unten ----------
  let meldungUhr = null
  function melden(text) {
    const m = $('meldung')
    m.textContent = text
    m.classList.add('zeigen')
    clearTimeout(meldungUhr)
    meldungUhr = setTimeout(() => m.classList.remove('zeigen'), 2200)
  }

  // =====================================================================
  // 1. Einrichten
  // =====================================================================
  function einrichtenZeichnen() {
    $('quelle-klasse').hidden = !klassen.length
    if (einst.quelle === 'klasse' && !klassen.length) einst.quelle = 'nummern'
    document.querySelectorAll('[data-quelle]').forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.quelle === einst.quelle)))
    document.querySelectorAll('[data-fuer]').forEach((b) => (b.hidden = b.dataset.fuer !== einst.quelle))
    $('anzahl').textContent = einst.anzahl
    $('ziel-runden').value = einst.zielRunden
    $('zeitlimit').value = einst.zeitlimit
    $('laenge').value = einst.laenge || ''
    $('sperre').value = einst.sperre
    $('ton').checked = einst.ton
    $('alter').value = einst.alter || ''
    document.querySelectorAll('[data-vorlauf]').forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.vorlauf === einst.vorlauf)))
    document.querySelectorAll('[data-art]').forEach((b) => (b.hidden = b.dataset.art !== einst.art))
    $('reihenfolge').hidden = einst.quelle === 'nummern'
    document.querySelectorAll('[data-ordnung]').forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.ordnung === einst.ordnung)))
    vorlageMarkieren()
    klassenwahlZeichnen()
    zahlZeigen()
  }

  function klassenwahlZeichnen() {
    const waehler = $('klasse')
    if (waehler.options.length <= 1) {
      klassen.forEach((k) => {
        const o = el('option', null, [k.bezeichnung, k.fach].filter(Boolean).join(' · ') + ` (${k.schueler.length})`)
        o.value = k.id
        waehler.append(o)
      })
    }
    const k = gewaehlteKlasse()
    waehler.value = k ? k.id : ''
    const liste = $('fehlen-liste')
    liste.textContent = ''
    $('fehlen').hidden = !k
    if (!k) return
    const anzeige = anzeigeNamen(k.schueler)
    ;(einst.ordnung === 'vorname' ? nachVorname(k.schueler) : k.schueler).forEach((s) => {
      const b = el('button', null, anzeige.get(s.id))
      b.type = 'button'
      b.setAttribute('aria-pressed', String(fehlen.has(s.id)))
      b.addEventListener('click', () => {
        if (fehlen.has(s.id)) fehlen.delete(s.id)
        else fehlen.add(s.id)
        b.setAttribute('aria-pressed', String(fehlen.has(s.id)))
        zahlZeigen()
      })
      liste.append(b)
    })
  }

  function zahlZeigen() {
    const t = teilnehmende()
    const n = t ? t.namen.length : 0
    const text =
      einst.quelle === 'klasse' && !gewaehlteKlasse()
        ? 'Bitte eine Klasse wählen.'
        : n
          ? `${n} ${n === 1 ? 'Person läuft' : 'Personen laufen'}.`
          : 'Noch niemand eingetragen.'
    $('laeufer-zahl').textContent = text
    $('zur-uhr').disabled = !n
  }

  const VORLAGEN = {
    cooper: { art: 'lauf', zielRunden: 0, zeitlimit: 12, laenge: 400 },
    800: { art: 'lauf', zielRunden: 2, zeitlimit: 0, laenge: 400 },
    offen: { art: 'lauf', zielRunden: 0, zeitlimit: 0, laenge: 0 },
    shuttle: { art: 'shuttle' },
  }
  function vorlageMarkieren() {
    document.querySelectorAll('[data-vorlage]').forEach((k) => {
      const v = VORLAGEN[k.dataset.vorlage]
      const passt =
        v.art === 'shuttle'
          ? einst.art === 'shuttle'
          : einst.art === 'lauf' && v.zielRunden === einst.zielRunden && v.zeitlimit === einst.zeitlimit && v.laenge === einst.laenge
      k.setAttribute('aria-pressed', String(passt))
    })
  }

  document.querySelectorAll('[data-quelle]').forEach((k) =>
    k.addEventListener('click', () => {
      einst.quelle = k.dataset.quelle
      einstSpeichern()
      einrichtenZeichnen()
    }),
  )
  document.querySelectorAll('[data-schritt]').forEach((k) =>
    k.addEventListener('click', () => {
      einst.anzahl = zahl(einst.anzahl + Number(k.dataset.schritt), 1, MAX, einst.anzahl)
      $('anzahl').textContent = einst.anzahl
      einstSpeichern()
      zahlZeigen()
    }),
  )
  $('klasse').addEventListener('change', (e) => {
    einst.klasseId = e.target.value
    fehlen = new Set()
    einstSpeichern()
    klassenwahlZeichnen()
    zahlZeigen()
  })
  $('namen').addEventListener('input', zahlZeigen)
  document.querySelectorAll('[data-vorlauf]').forEach((k) =>
    k.addEventListener('click', () => {
      einst.vorlauf = k.dataset.vorlauf
      einstSpeichern()
      einrichtenZeichnen()
    }),
  )
  document.querySelectorAll('[data-ordnung]').forEach((k) =>
    k.addEventListener('click', () => {
      einst.ordnung = k.dataset.ordnung
      einstSpeichern()
      einrichtenZeichnen()
    }),
  )
  document.querySelectorAll('[data-vorlage]').forEach((k) =>
    k.addEventListener('click', () => {
      Object.assign(einst, VORLAGEN[k.dataset.vorlage])
      einstSpeichern()
      einrichtenZeichnen()
    }),
  )
  const feldAendern = (id, schluessel, min, max) =>
    $(id).addEventListener('change', (e) => {
      einst[schluessel] = zahl(e.target.value || 0, min, max, einst[schluessel])
      if (schluessel !== 'sperre' && schluessel !== 'alter') einst.art = 'lauf' // eigene Werte = normaler Lauf
      einstSpeichern()
      vorlageMarkieren()
    })
  feldAendern('ziel-runden', 'zielRunden', 0, 99)
  feldAendern('zeitlimit', 'zeitlimit', 0, 180)
  feldAendern('laenge', 'laenge', 0, 10000)
  feldAendern('sperre', 'sperre', 0, 60)
  feldAendern('alter', 'alter', 0, 99)
  $('ton').addEventListener('change', (e) => {
    einst.ton = e.target.checked
    einstSpeichern()
  })

  $('zur-uhr').addEventListener('click', () => {
    const t = teilnehmende()
    if (!t || !t.namen.length) return
    if (einst.art === 'lauf' && einst.zielRunden && einst.zeitlimit) melden('Mit Zeitlimit und Ziel: Wer das Ziel erreicht, ist fertig; die Uhr stoppt nach dem Limit.')
    neuerLauf(t)
    zeigePhase('messen')
  })

  // =====================================================================
  // 2. Messen
  // =====================================================================
  const kacheln = []

  function feldAufbauen() {
    const feld = $('feld')
    feld.textContent = ''
    kacheln.length = 0
    lauf.laeufer.forEach((_, i) => {
      // div statt button: in einem button greifen die Größen nach der Kachelfläche (Container-Einheiten) nicht
      const k = el('div', 'kachel')
      k.setAttribute('role', 'button')
      k.tabIndex = 0
      k.dataset.i = i
      const innen = el('div', 'innen')
      const name = el('span', 'name', lauf.quelle === 'nummern' ? 'Nr. ' + namen[i] : namen[i])
      const zahlFeld = el('span', 'zahl')
      const unten = el('span', 'unten')
      const platz = el('span', 'platz')
      const balken = el('span', 'balken')
      balken.append(el('span'))
      innen.append(name, zahlFeld, unten)
      k.append(innen, platz, balken)
      feld.append(k)
      kacheln.push({ k, zahlFeld, unten, platz, balken: balken.firstChild })
      kachelZeichnen(i)
    })
    anordnen()
  }

  /** Spalten so wählen, dass die Kacheln möglichst groß werden (Seitenverhältnis etwa 4 : 3). */
  function anordnen() {
    const feld = $('feld')
    const n = kacheln.length
    if (!n || phase !== 'messen') return
    const breite = feld.clientWidth
    const hoehe = feld.clientHeight
    const luecke = parseFloat(getComputedStyle(feld).rowGap) || 8
    let beste = 1
    let besterWert = -1
    for (let spalten = 1; spalten <= n; spalten++) {
      const reihen = Math.ceil(n / spalten)
      const w = (breite - luecke * (spalten - 1)) / spalten
      const h = (hoehe - luecke * (reihen - 1)) / reihen
      if (w <= 0 || h <= 0) continue
      const wert = Math.min(w / 1.35, h)
      if (wert > besterWert + 0.5) {
        besterWert = wert
        beste = spalten
      }
    }
    // Reicht die Fläche nicht (Handy, sehr viele Personen), bekommen die Kacheln eine Mindestgröße und das Feld scrollt
    const scrollen = besterWert < 76
    feld.classList.toggle('scrollt', scrollen)
    if (scrollen) {
      const spalten = Math.max(2, Math.floor((breite + luecke) / (112 + luecke)))
      feld.style.gridTemplateColumns = `repeat(${spalten}, minmax(0, 1fr))`
      feld.style.gridTemplateRows = ''
      return
    }
    feld.style.gridTemplateColumns = `repeat(${beste}, minmax(0, 1fr))`
    feld.style.gridTemplateRows = `repeat(${Math.ceil(n / beste)}, minmax(0, 1fr))`
  }
  if ('ResizeObserver' in window) new ResizeObserver(anordnen).observe($('feld'))
  else window.addEventListener('resize', anordnen)

  /** Platz im Ziel (nur wer das Ziel erreicht hat, nach Zielzeit) */
  function zielPlatz(i) {
    const z = lauf.laeufer[i].ziel
    if (z == null) return 0
    return 1 + lauf.laeufer.filter((l, j) => j !== i && l.ziel != null && (l.ziel < z || (l.ziel === z && j < i))).length
  }

  function kachelZeichnen(i) {
    if (istShuttle()) return shuttleKachel(i)
    const l = lauf.laeufer[i]
    const { k, zahlFeld, unten, platz, balken } = kacheln[i]
    const n = l.runden.length
    zahlFeld.textContent = String(n)
    zahlFeld.append(el('small', null, lauf.zielRunden ? '/' + lauf.zielRunden : ' Rd.'))
    const letzteZeit = n ? l.runden[n - 1] - (n > 1 ? l.runden[n - 2] : 0) : null
    if (l.ziel != null) unten.textContent = zeit(l.ziel)
    else if (l.raus) unten.textContent = 'aufgegeben'
    else if (n && lauf.laenge && lauf.zeitlimit) unten.textContent = `${n * lauf.laenge} m · letzte ${zeit(letzteZeit)}`
    else if (n) unten.textContent = `letzte ${zeit(letzteZeit)}`
    else unten.textContent = lauf.start == null ? 'bereit' : 'noch keine Runde'
    const p = zielPlatz(i)
    platz.textContent = p ? p + '.' : ''
    platz.hidden = !p
    balken.style.width = lauf.zielRunden ? Math.min(100, (100 * n) / lauf.zielRunden) + '%' : '0'
    k.classList.toggle('ziel', l.ziel != null)
    k.classList.toggle('raus', l.raus)
    k.classList.toggle('letzte', !!lauf.zielRunden && l.ziel == null && !l.raus && n === lauf.zielRunden - 1 && n > 0)
    const beschreibung = [
      lauf.quelle === 'nummern' ? 'Nummer ' + namen[i] : namen[i],
      `${n} ${n === 1 ? 'Runde' : 'Runden'}`,
      l.ziel != null ? `im Ziel, ${p}. Platz, ${zeit(l.ziel)}` : l.raus ? 'aufgegeben' : '',
    ]
    k.setAttribute('aria-label', beschreibung.filter(Boolean).join(', '))
  }
  /** Shuttle-Run: wer noch läuft, steht ruhig; wer ausgeschieden ist, zeigt Stufe und Bahn */
  function shuttleKachel(i) {
    const l = lauf.laeufer[i]
    const { k, zahlFeld, unten, platz, balken } = kacheln[i]
    const draussen = l.ziel != null
    const st = standNach(l.bahnen)
    zahlFeld.textContent = ''
    if (draussen) {
      zahlFeld.append(String(st.stufe), el('small', null, ' / ' + st.bahn))
      unten.textContent = `${l.bahnen} ${l.bahnen === 1 ? 'Bahn' : 'Bahnen'} · ${l.bahnen * BAHN_M} m`
    } else {
      zahlFeld.append(el('small', null, lauf.start == null ? 'bereit' : 'läuft'))
      unten.textContent = lauf.start == null ? '' : 'antippen = ausgeschieden'
    }
    platz.hidden = true
    balken.style.width = '0'
    k.classList.toggle('ziel', draussen)
    k.classList.remove('raus', 'letzte')
    k.classList.add('shuttle')
    const name = lauf.quelle === 'nummern' ? 'Nummer ' + namen[i] : namen[i]
    k.setAttribute('aria-label', draussen ? `${name}, ausgeschieden in Stufe ${st.stufe}, Bahn ${st.bahn}` : `${name}, läuft`)
  }

  /** Shuttle-Run: Person scheidet aus – gezählt werden die bis zum Tipp geschafften Bahnen */
  function ausscheiden(i, t) {
    if (!laeuft()) {
      animieren(i, 'wackeln')
      melden(lauf.ende ? 'Der Test ist beendet.' : vorlauf ? 'Gleich geht es los.' : 'Erst „Start“ drücken.')
      return
    }
    const l = lauf.laeufer[i]
    if (l.ziel != null) {
      animieren(i, 'wackeln')
      melden('Schon ausgeschieden. Lange drücken: korrigieren.')
      return
    }
    merken(i)
    l.ziel = t
    l.bahnen = bahnenBis(t)
    klick()
    animieren(i, 'blitz')
    kachelZeichnen(i)
    laufSpeichern()
    if (alleFertig()) beenden(Date.now(), 'alle')
  }

  // alle Plätze können sich ändern (Rückgängig, Ziel)
  const alleZeichnen = () => lauf.laeufer.forEach((_, i) => kachelZeichnen(i))

  function animieren(i, art) {
    const k = kacheln[i].k
    k.classList.remove('blitz', 'wackeln')
    void k.offsetWidth // Animation neu starten
    k.classList.add(art)
  }

  function merken(i) {
    lauf.verlauf.push({ i, vorher: JSON.parse(JSON.stringify(lauf.laeufer[i])) })
    if (lauf.verlauf.length > 300) lauf.verlauf.shift()
    $('rueckgaengig').disabled = false
  }

  function alleFertig() {
    return lauf.laeufer.every((l) => l.ziel != null || l.raus)
  }

  /** Runde zählen (t = ms seit Start, vom Fingerauflegen) */
  function runde(i, t, ohneSperre) {
    if (!lauf || phase !== 'messen') return
    if (istShuttle()) return ausscheiden(i, t)
    if (!laeuft()) {
      animieren(i, 'wackeln')
      melden(lauf.ende ? 'Der Lauf ist beendet.' : 'Erst „Start“ drücken.')
      return
    }
    if (lauf.zeitlimit && t > lauf.zeitlimit) return pruefeZeitlimit()
    const l = lauf.laeufer[i]
    if (l.ziel != null || l.raus) {
      animieren(i, 'wackeln')
      return
    }
    const vorige = l.runden.length ? l.runden[l.runden.length - 1] : 0
    if (!ohneSperre && t - vorige < lauf.sperre) {
      animieren(i, 'wackeln')
      melden('Doppelt getippt – nicht gezählt. (Lange drücken: Runde nachtragen)')
      return
    }
    merken(i)
    l.runden.push(Math.max(t, vorige))
    if (lauf.zielRunden && l.runden.length >= lauf.zielRunden) l.ziel = l.runden[l.runden.length - 1]
    klick()
    animieren(i, 'blitz')
    if (l.ziel != null) alleZeichnen()
    else kachelZeichnen(i)
    laufSpeichern()
    if (lauf.zielRunden && alleFertig()) beenden(Date.now(), 'alle')
  }

  /** startet die Uhr; nach dem Countdown mit dem Zeitpunkt des „Los“-Pieps (der ist dann schon eingeplant) */
  function starten(zeitpunkt) {
    tonVorbereiten()
    const nachCountdown = zeitpunkt != null
    lauf.start = nachCountdown ? zeitpunkt : Date.now()
    lauf.ende = null
    lauf.endeGrund = null
    naechstesSignal = 0
    if (!nachCountdown) piep(1046, 0.25, 0.35)
    if (istShuttle() && !nachCountdown) stufeAnsagen(1)
    wachHalten(true)
    leisteZeichnen()
    alleZeichnen()
    laufSpeichern()
  }

  // ---------- Shuttle-Run: Ansage der Regeln und Countdown vor dem Start ----------
  // Sprachausgabe des Geräts (deutsche Stimme), Pieps auf der Audio-Uhr. Die Uhr startet genau mit dem „Los“-Piep.
  const REGELN = [
    'Shuttle-Run.',
    'Ihr lauft zwanzig Meter hin und her.',
    'Bei jedem Piep müsst ihr an der Linie sein und dann sofort zur anderen Seite loslaufen.',
    'Wer zu früh an der Linie ist, wartet dort auf den nächsten Piep.',
    'Jede Minute wird es etwas schneller. Dann hört ihr drei Pieps und die neue Stufe.',
    'Wer die Linie nicht mehr rechtzeitig erreicht, hört auf und geht zur Seite.',
  ]
  let vorlauf = null // { uhren: [], toene: [], anzeige: '' } während Ansage oder Countdown

  function sprechen(text) {
    return new Promise((fertig) => {
      if (!('speechSynthesis' in window)) return fertig()
      let erledigt = false
      const ende = () => {
        if (!erledigt) {
          erledigt = true
          fertig()
        }
      }
      try {
        const u = new SpeechSynthesisUtterance(text)
        u.lang = 'de-DE'
        u.rate = 1
        u.onend = ende
        u.onerror = ende
        speechSynthesis.speak(u)
      } catch {
        return ende()
      }
      // Notfalls weiter, falls der Browser das Ende nicht meldet (etwa 9 Zeichen je Sekunde)
      if (vorlauf) vorlauf.uhren.push(setTimeout(ende, 2500 + text.length * 110))
    })
  }
  const warten = (ms) => new Promise((weiter) => (vorlauf ? vorlauf.uhren.push(setTimeout(weiter, ms)) : weiter()))

  async function vorlaufStarten() {
    tonVorbereiten()
    vorlauf = { uhren: [], toene: [], anzeige: '' }
    const meins = vorlauf
    try {
      if ('speechSynthesis' in window) speechSynthesis.cancel()
    } catch {
      /* egal */
    }
    meins.anzeige = lauf.vorlauf === 'regeln' ? 'Regeln' : 'Achtung'
    leisteZeichnen()
    if (lauf.vorlauf === 'regeln') {
      for (const satz of REGELN) {
        await sprechen(satz)
        if (vorlauf !== meins) return
        await warten(250)
        if (vorlauf !== meins) return
      }
    }
    meins.anzeige = 'Achtung'
    await sprechen('Achtung. Auf Los geht’s los.')
    if (vorlauf !== meins) return
    await warten(500)
    if (vorlauf !== meins) return
    // 3 – 2 – 1 – Los: Pieps genau im Sekundentakt auf der Audio-Uhr, Ansage und Anzeige dazu
    const beginn = Date.now()
    ;[3, 2, 1].forEach((n, k) => {
      const o = piep(880, 0.15, 0.4, k)
      if (o) meins.toene.push(o)
      meins.uhren.push(
        setTimeout(() => {
          meins.anzeige = String(n)
          sprechen(['Drei', 'Zwei', 'Eins'][k])
        }, k * 1000),
      )
    })
    const los = piep(1318, 0.45, 0.55, 3)
    if (los) meins.toene.push(los)
    meins.uhren.push(
      setTimeout(() => {
        if (vorlauf !== meins) return
        vorlauf = null
        sprechen('Los!')
        starten(beginn + 3000)
      }, 3000),
    )
  }

  function vorlaufAbbrechen() {
    if (!vorlauf) return
    vorlauf.uhren.forEach(clearTimeout)
    vorlauf.toene.forEach((o) => {
      try {
        o.stop()
      } catch {
        /* schon vorbei */
      }
    })
    vorlauf = null
    try {
      speechSynthesis.cancel()
    } catch {
      /* egal */
    }
    leisteZeichnen()
    melden('Start abgebrochen.')
  }

  function beenden(zeitpunkt, grund) {
    if (!laeuft()) return
    lauf.ende = zeitpunkt
    lauf.endeGrund = grund
    // Shuttle-Run: wer beim Ende noch läuft, bekommt alle bis dahin geschafften Bahnen
    if (istShuttle())
      lauf.laeufer.forEach((l) => {
        if (l.ziel == null) {
          l.ziel = zeitpunkt - lauf.start
          l.bahnen = bahnenBis(l.ziel)
          l.bisEnde = true
        }
      })
    wachHalten(false)
    if (grund !== 'hand') gong()
    melden(
      istShuttle()
        ? grund === 'alle' ? 'Alle sind ausgeschieden.' : grund === 'zeit' ? 'Letzte Stufe geschafft.' : 'Test beendet.'
        : grund === 'zeit' ? 'Zeit ist um.' : grund === 'alle' ? 'Alle sind im Ziel.' : 'Lauf beendet.',
    )
    leisteZeichnen()
    alleZeichnen()
    laufSpeichern()
  }

  function pruefeZeitlimit() {
    if (laeuft() && lauf.zeitlimit && Date.now() - lauf.start >= lauf.zeitlimit) beenden(lauf.start + lauf.zeitlimit, 'zeit')
  }

  function rueckgaengig() {
    const schritt = lauf && lauf.verlauf.pop()
    if (!schritt) return
    lauf.laeufer[schritt.i] = schritt.vorher
    // Hat erst der letzte Zieleinlauf den Lauf beendet, läuft die Uhr weiter
    if (lauf.ende != null && lauf.endeGrund === 'alle' && !alleFertig()) {
      lauf.ende = null
      lauf.endeGrund = null
      wachHalten(true)
    }
    $('rueckgaengig').disabled = !lauf.verlauf.length
    animieren(schritt.i, 'wackeln')
    melden(`Rückgängig: ${anzeigeName(schritt.i)}`)
    alleZeichnen()
    leisteZeichnen()
    laufSpeichern()
  }

  const anzeigeName = (i) => (lauf.quelle === 'nummern' ? 'Nr. ' + namen[i] : namen[i])

  // Leiste: Start/Beenden, Info
  let beendenSicher = null
  function leisteZeichnen() {
    const start = $('start')
    clearTimeout(beendenSicher)
    beendenSicher = null
    start.classList.remove('sicher')
    if (lauf.start == null && vorlauf) {
      start.textContent = 'Abbrechen'
      start.classList.add('stopp')
    } else if (lauf.start == null) {
      start.textContent = 'Start'
      start.classList.remove('stopp')
    } else if (laeuft()) {
      start.textContent = 'Beenden'
      start.classList.add('stopp')
    } else {
      start.textContent = 'Fertig'
      start.classList.remove('stopp')
    }
    start.hidden = lauf.start != null && !laeuft()
    $('zum-einrichten').disabled = laeuft() || !!vorlauf
    $('zu-ergebnissen').classList.toggle('wichtig', lauf.ende != null)
    $('rueckgaengig').disabled = !lauf.verlauf.length
    infoBasis = laufBeschreibung()
    uhrZeichnen()
  }
  let infoBasis = ''
  /** Kurzbeschreibung des Laufs (Uhr und Ergebnisse; auch nach dem Neuladen direkt in den Ergebnissen) */
  function laufBeschreibung() {
    const teile = [
      istShuttle() ? 'Shuttle-Run 20 m' : '',
      `${lauf.laeufer.length} ${lauf.laeufer.length === 1 ? 'Person' : 'Personen'}`,
      lauf.zielRunden ? `Ziel nach ${lauf.zielRunden} ${lauf.zielRunden === 1 ? 'Runde' : 'Runden'}` : '',
      lauf.laenge && !istShuttle() ? `${lauf.laenge} m je Runde` : '',
      lauf.zeitlimit ? `Limit ${zeit(lauf.zeitlimit, false)}` : '',
    ]
    return teile.filter(Boolean).join(' · ')
  }

  function uhrZeichnen() {
    if (!lauf) return
    const ms = vergangen()
    $('hauptzeit').textContent = vorlauf ? vorlauf.anzeige : zeit(ms)
    $('hauptzeit').classList.toggle('vorlauf', !!vorlauf)
    $('hauptzeit').classList.toggle('vorbei', lauf.ende != null)
    let info = infoBasis
    if (lauf.zielRunden) {
      const imZiel = lauf.laeufer.filter((l) => l.ziel != null).length
      if (lauf.start != null) info += ` · ${imZiel} im Ziel`
    }
    if (lauf.zeitlimit && laeuft()) info += ` · noch ${zeit(Math.max(0, lauf.zeitlimit - ms), false)}`
    if (istShuttle() && lauf.start != null) {
      const n = Math.min(bahnenBis(ms), SIGNALE.length - 1)
      const s = SIGNALE[n]
      const draussen = lauf.laeufer.filter((l) => l.ziel != null).length
      $('shuttle-stand').textContent = lauf.ende != null ? '' : `Stufe ${s.stufe} · Bahn ${s.bahn}/${s.bahnen}`
      info += ` · ${komma(s.kmh)} km/h · ${draussen} ausgeschieden`
      const vorher = n ? SIGNALE[n - 1].t : 0
      $('bahn-balken').firstElementChild.style.width = lauf.ende != null ? '0' : Math.min(100, (100 * (ms - vorher)) / (s.t - vorher)) + '%'
    } else $('shuttle-stand').textContent = ''
    $('bahn-balken').hidden = !istShuttle() || lauf.start == null || lauf.ende != null
    if (lauf.ende != null) info += ' · beendet'
    $('lauf-info').textContent = info
  }

  function takt() {
    if (lauf && laeuft()) signaleEinplanen() // auch auf der Ergebnisseite weiter Signale
    if (phase === 'messen' && lauf) {
      pruefeZeitlimit()
      uhrZeichnen()
    }
    requestAnimationFrame(takt)
  }

  $('start').addEventListener('click', () => {
    if (!lauf) return
    if (vorlauf) return vorlaufAbbrechen()
    if (lauf.start == null) return istShuttle() && lauf.vorlauf && lauf.vorlauf !== 'sofort' ? vorlaufStarten() : starten()
    if (!laeuft()) return
    // Beenden braucht einen zweiten Tipp (kein versehentliches Stoppen)
    const start = $('start')
    if (!beendenSicher) {
      start.textContent = 'Wirklich?'
      start.classList.add('sicher')
      beendenSicher = setTimeout(leisteZeichnen, 2500)
      return
    }
    beenden(Date.now(), 'hand')
  })
  $('rueckgaengig').addEventListener('click', rueckgaengig)
  $('zum-einrichten').addEventListener('click', () => {
    if (laeuft() || vorlauf) return
    if (lauf && lauf.start != null && !confirm('Zurück zum Einrichten? Die Zeiten dieses Laufs werden verworfen.')) return
    lauf = null
    laufVergessen()
    zeigePhase('einrichten')
  })
  $('zu-ergebnissen').addEventListener('click', () => zeigePhase('ergebnis'))

  // Vollbild (iPad: Safari ab iPadOS 16.4; sonst bleibt der Knopf weg)
  const vollbildGeht = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)
  $('vollbild').hidden = !vollbildGeht
  $('vollbild').addEventListener('click', () => {
    const d = document
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d)
    else {
      const w = d.documentElement
      const r = (w.requestFullscreen || w.webkitRequestFullscreen).call(w)
      if (r && r.catch) r.catch(() => melden('Vollbild ist hier nicht möglich.'))
    }
  })

  // ---------- Antippen und lange drücken ----------
  const finger = new Map() // pointerId → { i, t, x, y, uhr, lang }
  $('feld').addEventListener('pointerdown', (e) => {
    const k = e.target.closest('.kachel')
    if (!k || !lauf) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const i = Number(k.dataset.i)
    const eintrag = { i, t: lauf.start != null ? Date.now() - lauf.start : 0, x: e.clientX, y: e.clientY, lang: false }
    eintrag.uhr = setTimeout(() => {
      eintrag.lang = true
      menueOeffnen(i)
    }, LANG_DRUECKEN)
    finger.set(e.pointerId, eintrag)
  })
  $('feld').addEventListener('pointermove', (e) => {
    const f = finger.get(e.pointerId)
    if (f && Math.hypot(e.clientX - f.x, e.clientY - f.y) > 24) {
      clearTimeout(f.uhr)
      finger.delete(e.pointerId)
    }
  })
  $('feld').addEventListener('pointerup', (e) => {
    const f = finger.get(e.pointerId)
    if (!f) return
    clearTimeout(f.uhr)
    finger.delete(e.pointerId)
    if (!f.lang) runde(f.i, f.t)
  })
  $('feld').addEventListener('pointercancel', (e) => {
    const f = finger.get(e.pointerId)
    if (f) clearTimeout(f.uhr)
    finger.delete(e.pointerId)
  })
  $('feld').addEventListener('contextmenu', (e) => e.preventDefault())
  // Tastatur: Eingabe- oder Leertaste auf einer Kachel zählt eine Runde, Taste „M“ öffnet die Korrekturen
  $('feld').addEventListener('keydown', (e) => {
    const k = e.target.closest('.kachel')
    if (!k || !lauf || e.repeat) return
    const i = Number(k.dataset.i)
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      runde(i, lauf.start != null ? Date.now() - lauf.start : 0)
    } else if (e.key === 'm' || e.key === 'M') menueOeffnen(i)
  })

  // ---------- Korrekturen ----------
  let menueI = null
  function menueOeffnen(i) {
    if (!lauf) return
    menueI = i
    const l = lauf.laeufer[i]
    const n = l.runden.length
    $('menue-name').textContent = anzeigeName(i)
    if (istShuttle()) return shuttleMenue(i)
    $('menue-ziel').textContent = 'Jetzt ins Ziel'
    $('menue-plus').textContent = 'Runde nachtragen (jetzt)'
    $('menue-info').textContent =
      `${n} ${n === 1 ? 'Runde' : 'Runden'}` + (l.ziel != null ? ` · im Ziel nach ${zeit(l.ziel)}` : '') + (l.raus ? ' · aufgegeben' : '')
    const aktiv = laeuft() && l.ziel == null && !l.raus
    $('menue-ziel').hidden = !aktiv
    $('menue-plus').hidden = !aktiv
    $('menue-streichen').hidden = !n
    $('menue-streichen').textContent = l.ziel != null ? 'Zieleinlauf streichen' : 'Letzte Runde streichen'
    $('menue-raus').hidden = lauf.start == null || l.ziel != null
    $('menue-raus').textContent = l.raus ? 'Wieder im Lauf' : 'Aufgegeben'
    $('menue').showModal()
  }
  function shuttleMenue(i) {
    const l = lauf.laeufer[i]
    const draussen = l.ziel != null
    const st = standNach(l.bahnen)
    $('menue-info').textContent = draussen ? `Ausgeschieden: Stufe ${st.stufe}, Bahn ${st.bahn} (${l.bahnen} Bahnen)` : 'Läuft noch'
    $('menue-ziel').hidden = draussen || !laeuft()
    $('menue-ziel').textContent = 'Ausgeschieden'
    $('menue-plus').hidden = !draussen || l.bahnen >= bahnenBis(vergangen())
    $('menue-plus').textContent = '+1 Bahn'
    $('menue-streichen').hidden = !draussen || !l.bahnen
    $('menue-streichen').textContent = '−1 Bahn'
    $('menue-raus').hidden = !draussen || !laeuft()
    $('menue-raus').textContent = 'Läuft doch weiter'
    $('menue').showModal()
  }
  /** Korrekturen beim Shuttle-Run: true = erledigt */
  function shuttleKorrektur(art, i) {
    if (!istShuttle()) return false
    const l = lauf.laeufer[i]
    if (art === 'ziel') ausscheiden(i, vergangen())
    else {
      merken(i)
      if (art === 'plus') l.bahnen = Math.min(l.bahnen + 1, bahnenBis(vergangen()))
      if (art === 'minus') l.bahnen = Math.max(0, l.bahnen - 1)
      if (art === 'zurueck') {
        l.ziel = null
        l.bahnen = 0
      }
      kachelZeichnen(i)
      laufSpeichern()
    }
    return true
  }
  const menueZu = () => $('menue').close()
  $('menue-schliessen').addEventListener('click', menueZu)
  $('menue').addEventListener('click', (e) => {
    // Tipp neben das Fenster (auf den abgedunkelten Hintergrund) schließt es
    const r = $('menue').getBoundingClientRect()
    if (e.target === $('menue') && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) menueZu()
  })
  $('menue-ziel').addEventListener('click', () => {
    const i = menueI
    menueZu()
    if (shuttleKorrektur('ziel', i)) return
    if (!laeuft()) return
    const l = lauf.laeufer[i]
    merken(i)
    l.runden.push(Date.now() - lauf.start)
    l.ziel = l.runden[l.runden.length - 1]
    klick()
    animieren(i, 'blitz')
    alleZeichnen()
    laufSpeichern()
    if (alleFertig()) beenden(Date.now(), 'alle')
  })
  $('menue-plus').addEventListener('click', () => {
    const i = menueI
    menueZu()
    if (shuttleKorrektur('plus', i)) return
    if (laeuft()) runde(i, Date.now() - lauf.start, true)
  })
  $('menue-streichen').addEventListener('click', () => {
    const i = menueI
    menueZu()
    if (shuttleKorrektur('minus', i)) return
    const l = lauf.laeufer[i]
    if (!l.runden.length) return
    merken(i)
    l.runden.pop()
    l.ziel = null
    if (lauf.ende != null && lauf.endeGrund === 'alle') {
      lauf.ende = null
      lauf.endeGrund = null
      wachHalten(true)
    }
    alleZeichnen()
    leisteZeichnen()
    laufSpeichern()
  })
  $('menue-raus').addEventListener('click', () => {
    const i = menueI
    menueZu()
    if (shuttleKorrektur('zurueck', i)) return
    const l = lauf.laeufer[i]
    merken(i)
    l.raus = !l.raus
    alleZeichnen()
    laufSpeichern()
    if (laeuft() && lauf.zielRunden && alleFertig()) beenden(Date.now(), 'alle')
  })

  // =====================================================================
  // 3. Ergebnisse
  // =====================================================================
  const rundenzeiten = (l) => l.runden.map((t, k) => t - (k ? l.runden[k - 1] : 0))
  const strecke = (l) => (lauf.laenge ? l.runden.length * lauf.laenge + (lauf.zeitlimit ? l.rest || 0 : 0) : null)

  /** Rangfolge: im Ziel nach Zeit; sonst (oder mit Zeitlimit) nach Strecke bzw. Runden, bei Gleichstand wer früher dort war */
  function rangliste() {
    if (istShuttle()) {
      const zeilen = lauf.laeufer.map((l, i) => ({ i, l }))
      zeilen.sort((a, b) => b.l.bahnen - a.l.bahnen || a.i - b.i)
      return zeilen.map((z) => ({ ...z, platz: 1 + zeilen.filter((y) => y.l.bahnen > z.l.bahnen).length })) // gleiche Bahnen = gleicher Platz
    }
    const zeilen = lauf.laeufer.map((l, i) => ({ i, l, letzte: l.runden.length ? l.runden[l.runden.length - 1] : Infinity }))
    const weite = (z) => (lauf.zeitlimit && lauf.laenge ? strecke(z.l) : z.l.runden.length)
    zeilen.sort((a, b) => {
      if (a.l.raus !== b.l.raus) return a.l.raus ? 1 : -1
      const za = a.l.ziel != null
      const zb = b.l.ziel != null
      if (!lauf.zeitlimit || lauf.zielRunden) {
        if (za !== zb) return za ? -1 : 1
        if (za) return a.l.ziel - b.l.ziel || a.i - b.i
      }
      return weite(b) - weite(a) || a.letzte - b.letzte || a.i - b.i
    })
    let platz = 0
    return zeilen.map((z) => ({ ...z, platz: z.l.raus ? null : ++platz }))
  }

  /** Vollständiger Name zum Sortieren: bei Klassen Vorname + Nachname, sonst der angezeigte Name */
  function sortierName(i) {
    if (lauf.quelle === 'klasse' && Array.isArray(lauf.ids)) {
      const k = klassen.find((x) => x.id === lauf.klasseId)
      const s = k && k.schueler.find((x) => x.id === lauf.ids[i])
      if (s) return [s.vorname || s.nachname, s.nachname].filter(Boolean).join(' ')
    }
    return String(namen[i] ?? '')
  }
  /** Zeilen der Ergebnistabelle: Rangliste, auf Wunsch nach Vorname (bzw. Nummer) geordnet; der Platz bleibt erhalten */
  function tabellenZeilen() {
    const zeilen = rangliste()
    if (einst.tabelle !== 'name') return zeilen
    return zeilen.sort((a, b) => ABC.compare(sortierName(a.i), sortierName(b.i)) || a.i - b.i)
  }

  /** Notenpunkte-Tabelle für den Shuttle-Run: 'LK', '5'…'11' oder '' (keine). Nur angemeldet.
      Ohne eigene Wahl: Jahrgang der gewählten Klasse, falls 5–11. */
  function wertungStufe() {
    if (!lehrkraft) return ''
    if (typeof lauf.wertung === 'string') return lauf.wertung
    const k = klassen.find((x) => x.id === lauf.klasseId)
    const n = k ? parseInt(k.jahrgang, 10) : NaN
    return n >= 5 && n <= 11 ? String(n) : ''
  }

  function shuttleDaten() {
    const mitVo2 = !!lauf.alter
    const stufe = wertungStufe()
    const kopf = ['Platz', 'Name', 'Stufe', 'Bahn', 'Bahnen', 'Strecke (m)', 'Zeit']
    if (mitVo2) kopf.push('VO2max geschätzt (ml/kg/min)')
    if (stufe) kopf.push('NP (m)', 'NP (w)')
    const zeilen = tabellenZeilen().map((z) => {
      const st = standNach(z.l.bahnen)
      const reihe = [z.platz, anzeigeName(z.i), st.stufe, st.bahn, z.l.bahnen, z.l.bahnen * BAHN_M, z.l.ziel != null ? zeit(z.l.ziel) : '–']
      if (mitVo2) reihe.push(komma(vo2max(z.l.bahnen, lauf.alter)))
      if (stufe) reihe.push(WERTUNG.notenpunkte(z.l.bahnen, 'm', stufe), WERTUNG.notenpunkte(z.l.bahnen, 'w', stufe))
      return reihe
    })
    return { kopf, zeilen }
  }

  function ergebnisDaten() {
    if (istShuttle()) return shuttleDaten()
    const mitStrecke = !!lauf.laenge
    const mitRest = mitStrecke && !!lauf.zeitlimit
    const maxRunden = Math.max(0, ...lauf.laeufer.map((l) => l.runden.length))
    const kopf = ['Platz', 'Name', 'Runden']
    if (mitRest) kopf.push('Rest (m)')
    if (mitStrecke) kopf.push('Strecke (m)')
    kopf.push('Zeit', 'Schnitt je Runde', 'Beste Runde')
    for (let r = 1; r <= maxRunden; r++) kopf.push('Runde ' + r)
    const zeilen = tabellenZeilen().map((z) => {
      const rz = rundenzeiten(z.l)
      const reihe = [z.platz ?? '–', anzeigeName(z.i), z.l.runden.length]
      if (mitRest) reihe.push(z.l.rest || 0)
      if (mitStrecke) reihe.push(strecke(z.l))
      reihe.push(
        z.l.ziel != null ? zeit(z.l.ziel) : z.l.raus ? 'aufgegeben' : '–',
        rz.length ? zeit(rz.reduce((a, b) => a + b, 0) / rz.length) : '–',
        rz.length ? zeit(Math.min(...rz)) : '–',
      )
      for (let r = 0; r < maxRunden; r++) reihe.push(rz[r] != null ? zeit(rz[r]) : '')
      return reihe
    })
    return { kopf, zeilen }
  }

  function ergebnisZeichnen() {
    const tab = $('ergebnis-tabelle')
    tab.textContent = ''
    const stufe = istShuttle() ? wertungStufe() : ''
    $('wertung-feld').hidden = !(istShuttle() && lehrkraft)
    $('auf-tafel').hidden = !laufKlasse()
    $('wertung').value = stufe
    $('tabelle-name').textContent = lauf.quelle === 'nummern' ? 'Nummer' : 'Vorname'
    document.querySelectorAll('[data-tabelle]').forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.tabelle === einst.tabelle)))
    if (istShuttle()) {
      const { kopf, zeilen } = shuttleDaten()
      const tr = el('tr')
      kopf.forEach((t, k) => tr.append(el('th', k === 1 ? '' : 'zahl', t.replace(' geschätzt (ml/kg/min)', ' (geschätzt)'))))
      const thead = el('thead')
      thead.append(tr)
      const tbody = el('tbody')
      zeilen.forEach((r) => {
        const z = el('tr')
        r.forEach((w, k) => z.append(el('td', k === 1 ? 'name' : 'zahl', k === 0 ? w + '.' : k === 5 ? w + ' m' : String(w))))
        tbody.append(z)
      })
      tab.append(thead, tbody)
    } else normaleTabelle(tab)
    const datum = lauf.start ? new Date(lauf.start) : new Date()
    $('ergebnis-info').textContent =
      `${datum.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}, ${datum.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr · ` +
      laufBeschreibung() +
      (lauf.start != null ? ` · Dauer ${zeit(vergangen())}` : ' · noch nicht gestartet') +
      (laeuft() ? ' · läuft noch' : '') +
      (istShuttle() && lauf.alter ? ` · VO2max geschätzt nach Léger u. a. (1988) für ${lauf.alter} Jahre` : '') +
      (stufe
        ? ` · Notenpunkte: Vorschlag Version A, nicht amtlich, ${stufe === 'LK' ? 'Original-Tabelle' : 'für Klasse ' + stufe + ' hochgerechnet'}`
        : '')
  }
  document.querySelectorAll('[data-tabelle]').forEach((k) =>
    k.addEventListener('click', () => {
      einst.tabelle = k.dataset.tabelle
      einstSpeichern()
      if (lauf) ergebnisZeichnen()
    }),
  )
  $('wertung').addEventListener('change', (e) => {
    if (!lauf) return
    lauf.wertung = e.target.value
    laufSpeichern()
    ergebnisZeichnen()
  })

  function normaleTabelle(tab) {
    const mitStrecke = !!lauf.laenge
    const mitRest = mitStrecke && !!lauf.zeitlimit
    const kopf = el('tr')
    const spalten = [['Platz', 'zahl'], ['Name'], ['Runden', 'zahl']]
    if (mitRest) spalten.push(['Rest (m)', 'zahl'])
    if (mitStrecke) spalten.push(['Strecke', 'zahl'])
    spalten.push(['Zeit', 'zahl'], ['Schnitt', 'zahl'], ['Beste', 'zahl'], ['Rundenzeiten'])
    spalten.forEach(([t, k]) => kopf.append(el('th', k, t)))
    const thead = el('thead')
    thead.append(kopf)
    const tbody = el('tbody')
    tabellenZeilen().forEach((z) => {
      const tr = el('tr', z.l.raus ? 'raus' : '')
      const rz = rundenzeiten(z.l)
      tr.append(el('td', 'zahl', z.platz ? z.platz + '.' : '–'), el('td', 'name', anzeigeName(z.i)), el('td', 'zahl', String(z.l.runden.length)))
      if (mitRest) {
        const td = el('td', 'zahl')
        const ein = el('input')
        ein.type = 'number'
        ein.min = '0'
        ein.max = String(lauf.laenge)
        ein.inputMode = 'numeric'
        ein.value = z.l.rest || ''
        ein.placeholder = '0'
        ein.setAttribute('aria-label', `Restmeter ${anzeigeName(z.i)}`)
        ein.addEventListener('change', () => {
          z.l.rest = zahl(ein.value || 0, 0, lauf.laenge, 0)
          laufSpeichern()
          ergebnisZeichnen()
        })
        td.append(ein)
        tr.append(td)
      }
      if (mitStrecke) tr.append(el('td', 'zahl', strecke(z.l) + ' m'))
      tr.append(
        el('td', 'zahl', z.l.ziel != null ? zeit(z.l.ziel) : z.l.raus ? 'aufgegeben' : '–'),
        el('td', 'zahl', rz.length ? zeit(rz.reduce((a, b) => a + b, 0) / rz.length) : '–'),
        el('td', 'zahl', rz.length ? zeit(Math.min(...rz)) : '–'),
        el('td', 'runden-zeiten', rz.map((x) => zeit(x)).join(' · ') || '–'),
      )
      tbody.append(tr)
    })
    tab.append(thead, tbody)
  }

  const zelle = (w, trenner) => {
    const s = String(w)
    return trenner === ';' && /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
  }
  function alsText(trenner) {
    const { kopf, zeilen } = ergebnisDaten()
    return [kopf, ...zeilen].map((z) => z.map((w) => zelle(w, trenner)).join(trenner)).join('\r\n')
  }
  $('kopieren').addEventListener('click', async () => {
    const text = alsText('\t')
    try {
      await navigator.clipboard.writeText(text)
      melden('Tabelle kopiert.')
    } catch {
      const t = el('textarea')
      t.value = text
      document.body.append(t)
      t.select()
      const ok = document.execCommand && document.execCommand('copy')
      t.remove()
      melden(ok ? 'Tabelle kopiert.' : 'Kopieren ging nicht – bitte „Als Tabelle (CSV)“ nutzen.')
    }
  })
  $('csv').addEventListener('click', () => {
    const d = lauf.start ? new Date(lauf.start) : new Date()
    const p = (n) => String(n).padStart(2, '0')
    const name = `lauf-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.csv`
    const datei = new Blob(['﻿' + alsText(';')], { type: 'text/csv;charset=utf-8' }) // BOM: Umlaute in Excel
    const a = el('a')
    a.href = URL.createObjectURL(datei)
    a.download = name
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  })
  // Drucken. Im Vollbild öffnet Safari kein Druckfenster – vorher verlassen. Öffnet sich trotzdem keins (z. B. als App
  // vom Home-Bildschirm des iPads), erklärt ein Fenster die Auswege.
  let druckOffen = false
  window.addEventListener('beforeprint', () => (druckOffen = true))
  if (window.matchMedia) {
    const m = window.matchMedia('print')
    const merke = (e) => e.matches && (druckOffen = true)
    if (m.addEventListener) m.addEventListener('change', merke)
    else if (m.addListener) m.addListener(merke)
  }
  function druckeJetzt() {
    druckOffen = false
    try {
      window.print()
    } catch {
      /* dann zeigt der Wächter unten die Auswege */
    }
    setTimeout(() => {
      if (!druckOffen && !$('druck-fenster').open) $('druck-fenster').showModal()
    }, 1500)
  }
  $('drucken').addEventListener('click', () => {
    if (!laeuft() && 'speechSynthesis' in window) speechSynthesis.cancel()
    const d = document
    if (d.fullscreenElement || d.webkitFullscreenElement) {
      let r
      try {
        r = (d.exitFullscreen || d.webkitExitFullscreen).call(d)
      } catch {
        /* weiter */
      }
      Promise.resolve(r)
        .catch(() => undefined)
        .then(() => setTimeout(druckeJetzt, 350))
    } else druckeJetzt()
  })
  $('druck-nochmal').addEventListener('click', () => {
    $('druck-fenster').close()
    druckeJetzt()
  })
  $('druck-zu').addEventListener('click', () => $('druck-fenster').close())

  // Auf die Tafel der Klasse: als Tabelle in die Ablage der Tafel legen (nur angemeldet, nur bei Läufen mit Klasse).
  // Notenpunkte und VO2max bleiben weg – die Tafel ist für die Klasse sichtbar.
  const laufKlasse = () => (lehrkraft && lauf && lauf.quelle === 'klasse' && klassen.find((k) => k.id === lauf.klasseId)) || null
  function tafelDaten() {
    const { kopf, zeilen } = ergebnisDaten()
    const behalten = istShuttle()
      ? ['Platz', 'Name', 'Stufe', 'Bahn', 'Bahnen', 'Strecke (m)']
      : ['Platz', 'Name', 'Runden', 'Rest (m)', 'Strecke (m)', 'Zeit']
    const spalten = behalten.map((t) => kopf.indexOf(t)).filter((i) => i >= 0)
    return {
      kopf: spalten.map((i) => kopf[i]),
      zeilen: zeilen.map((z) => spalten.map((i) => (i === 0 && typeof z[i] === 'number' ? z[i] + '.' : z[i]))),
    }
  }
  $('auf-tafel').addEventListener('click', async () => {
    const k = laufKlasse()
    const T = window.LehrraumTafelablage
    if (!k || !T) return
    T.zwischenablageVorbereiten() // direkt im Antippen, sonst lehnt Safari ab
    const { kopf, zeilen } = tafelDaten()
    const datum = new Date(lauf.start || Date.now()).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric', year: 'numeric' })
    const titel = `${istShuttle() ? 'Shuttle-Run 20 m' : 'Lauf'} · ${datum}`
    const ok = await T.ablegen(T.tabelle(kopf, zeilen, { titel }))
    if (!ok) return melden('Die Tafel ist auf diesem Gerät noch nicht eingerichtet – einmal öffnen, dann klappt es.')
    $('tafel-text').textContent = `Die Ergebnisse (${zeilen.length} ${zeilen.length === 1 ? 'Person' : 'Personen'}) liegen bereit zum Einfügen.`
    $('tafel-los').href = T.adresse(k.id)
    $('tafel-los').textContent = `Zur Tafel von ${k.bezeichnung}`
    $('tafel-fenster').showModal()
  })
  $('tafel-zu').addEventListener('click', () => $('tafel-fenster').close())
  $('zur-uhr-zurueck').addEventListener('click', () => zeigePhase('messen'))
  $('neuer-lauf').addEventListener('click', () => {
    if (laeuft() && !confirm('Der Lauf läuft noch. Trotzdem neu beginnen?')) return
    if (!laeuft() && lauf.start != null && !confirm('Neuer Lauf mit denselben Personen? Diese Ergebnisse werden verworfen – vorher kopieren oder speichern.')) return
    wachHalten(false)
    neuerLauf({ quelle: lauf.quelle, klasseId: lauf.klasseId, ids: lauf.ids, namen })
    zeigePhase('messen')
  })

  // =====================================================================
  // Phasen
  // =====================================================================
  function zeigePhase(neu) {
    phase = neu
    $('einrichten').hidden = neu !== 'einrichten'
    $('messen').hidden = neu !== 'messen'
    $('ergebnis').hidden = neu !== 'ergebnis'
    document.body.classList.toggle('ist-messen', neu === 'messen')
    document.title = neu === 'ergebnis' ? 'Ergebnisse – Stoppuhr' : 'Stoppuhr für Läufe'
    if (neu === 'einrichten') einrichtenZeichnen()
    if (neu === 'messen') {
      feldAufbauen()
      leisteZeichnen()
      requestAnimationFrame(anordnen)
    }
    if (neu === 'ergebnis') ergebnisZeichnen()
    if (lauf) laufSpeichern()
    window.scrollTo(0, 0)
  }

  // Bildschirm wieder an, wenn man zurückkommt; Warnung beim Verlassen während des Laufs
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && laeuft()) wachHalten(true)
  })
  window.addEventListener('beforeunload', (e) => {
    if (laeuft()) {
      e.preventDefault()
      e.returnValue = ''
    }
  })

  // ---------- Start der Seite: ggf. laufenden Lauf wiederherstellen ----------
  function gespeicherterLauf() {
    try {
      const roh = JSON.parse(sessionStorage.getItem(SPEICHER_LAUF) || 'null')
      if (!roh || !Array.isArray(roh.laeufer) || !roh.laeufer.length || roh.laeufer.length > MAX) return null
      const gut = roh.laeufer.every((l) => l && Array.isArray(l.runden) && l.runden.every(Number.isFinite))
      return gut ? roh : null
    } catch {
      return null
    }
  }

  async function los() {
    await klassenLaden()
    const alt = gespeicherterLauf()
    if (alt && (alt.phase === 'messen' || alt.phase === 'ergebnis')) {
      lauf = { ...alt, verlauf: Array.isArray(alt.verlauf) ? alt.verlauf : [] }
      delete lauf.phase
      if (lauf.quelle === 'namen' && Array.isArray(lauf.namen)) namen = lauf.namen.map((n) => String(n).slice(0, 40))
      else if (lauf.quelle === 'klasse' && Array.isArray(lauf.ids)) {
        const k = klassen.find((x) => x.id === lauf.klasseId)
        const anzeige = k ? anzeigeNamen(k.schueler) : new Map()
        namen = lauf.ids.map((id, i) => anzeige.get(id) || 'Person ' + (i + 1))
      } else namen = lauf.laeufer.map((_, i) => String(i + 1))
      if (laeuft()) wachHalten(true)
      if (laeuft() && istShuttle()) {
        naechstesSignal = bahnenBis(Date.now() - lauf.start)
        // Ton braucht nach dem Neuladen eine Berührung
        document.addEventListener('pointerdown', tonVorbereiten, { once: true })
        setTimeout(() => melden('Für die Signale einmal auf den Bildschirm tippen.'), 2400)
      }
      zeigePhase(alt.phase)
      if (laeuft()) melden('Der Lauf läuft weiter.')
    } else zeigePhase('einrichten')
    requestAnimationFrame(takt)
  }
  los()
})()
