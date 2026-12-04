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
  const zahl = (wert, min, max, vorgabe) => {
    const n = Number(String(wert).replace(',', '.'))
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : vorgabe
  }

  // ---------- Einstellungen (localStorage, ohne Namen) ----------
  const VORGABE = { quelle: 'nummern', anzahl: 20, zielRunden: 0, zeitlimit: 0, laenge: 0, sperre: 5, ton: true, klasseId: '' }
  let einst = { ...VORGABE }
  try {
    const roh = JSON.parse(localStorage.getItem(SPEICHER_EINST) || 'null')
    if (roh && typeof roh === 'object') {
      einst = {
        quelle: ['nummern', 'klasse', 'namen'].includes(roh.quelle) ? roh.quelle : VORGABE.quelle,
        anzahl: zahl(roh.anzahl, 1, MAX, VORGABE.anzahl),
        zielRunden: zahl(roh.zielRunden, 0, 99, 0),
        zeitlimit: zahl(roh.zeitlimit, 0, 180, 0),
        laenge: zahl(roh.laenge, 0, 10000, 0),
        sperre: zahl(roh.sperre, 0, 60, VORGABE.sperre),
        ton: roh.ton !== false,
        klasseId: typeof roh.klasseId === 'string' ? roh.klasseId.slice(0, 64) : '',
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

  async function klassenLaden() {
    const S = window.LehrraumSitzung
    const sitzung = S && S.lesen()
    if (!sitzung || !(S.gueltig(sitzung) || sitzung.refresh_token) || !window.LehrraumKlassen) return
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
      const dabei = k.schueler.filter((s) => !fehlen.has(s.id)).slice(0, MAX)
      return { ids: dabei.map((s) => s.id), namen: dabei.map((s) => anzeige.get(s.id)) }
    }
    if (einst.quelle === 'namen') {
      const liste = $('namen')
        .value.split(/\r?\n/)
        .map((z) => z.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, MAX)
      return liste.length ? { namen: liste } : null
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
      zielRunden: einst.zielRunden,
      zeitlimit: Math.round(einst.zeitlimit * 60000),
      laenge: einst.laenge,
      sperre: einst.sperre * 1000,
      ton: einst.ton,
      start: null,
      ende: null,
      endeGrund: null,
      laeufer: t.namen.map(() => ({ runden: [], ziel: null, raus: false, rest: 0 })),
      verlauf: [],
    }
    namen = t.namen
  }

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
  }
  const klick = () => lauf && lauf.ton && piep(1400, 0.05, 0.12)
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
    k.schueler.forEach((s) => {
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
    cooper: { zielRunden: 0, zeitlimit: 12, laenge: 400 },
    800: { zielRunden: 2, zeitlimit: 0, laenge: 400 },
    offen: { zielRunden: 0, zeitlimit: 0, laenge: 0 },
  }
  function vorlageMarkieren() {
    document.querySelectorAll('[data-vorlage]').forEach((k) => {
      const v = VORLAGEN[k.dataset.vorlage]
      const passt = v.zielRunden === einst.zielRunden && v.zeitlimit === einst.zeitlimit && v.laenge === einst.laenge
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
      einstSpeichern()
      vorlageMarkieren()
    })
  feldAendern('ziel-runden', 'zielRunden', 0, 99)
  feldAendern('zeitlimit', 'zeitlimit', 0, 180)
  feldAendern('laenge', 'laenge', 0, 10000)
  feldAendern('sperre', 'sperre', 0, 60)
  $('ton').addEventListener('change', (e) => {
    einst.ton = e.target.checked
    einstSpeichern()
  })

  $('zur-uhr').addEventListener('click', () => {
    const t = teilnehmende()
    if (!t || !t.namen.length) return
    if (einst.zielRunden && einst.zeitlimit) melden('Mit Zeitlimit und Ziel: Wer das Ziel erreicht, ist fertig; die Uhr stoppt nach dem Limit.')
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

  function starten() {
    tonVorbereiten()
    lauf.start = Date.now()
    lauf.ende = null
    lauf.endeGrund = null
    piep(1046, 0.25, 0.35)
    wachHalten(true)
    leisteZeichnen()
    alleZeichnen()
    laufSpeichern()
  }

  function beenden(zeitpunkt, grund) {
    if (!laeuft()) return
    lauf.ende = zeitpunkt
    lauf.endeGrund = grund
    wachHalten(false)
    if (grund !== 'hand') gong()
    melden(grund === 'zeit' ? 'Zeit ist um.' : grund === 'alle' ? 'Alle sind im Ziel.' : 'Lauf beendet.')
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
    if (lauf.start == null) {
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
    $('zum-einrichten').disabled = laeuft()
    $('zu-ergebnissen').classList.toggle('wichtig', lauf.ende != null)
    $('rueckgaengig').disabled = !lauf.verlauf.length
    const teile = [
      `${lauf.laeufer.length} ${lauf.laeufer.length === 1 ? 'Person' : 'Personen'}`,
      lauf.zielRunden ? `Ziel nach ${lauf.zielRunden} ${lauf.zielRunden === 1 ? 'Runde' : 'Runden'}` : '',
      lauf.laenge ? `${lauf.laenge} m je Runde` : '',
      lauf.zeitlimit ? `Limit ${zeit(lauf.zeitlimit, false)}` : '',
    ]
    infoBasis = teile.filter(Boolean).join(' · ')
    uhrZeichnen()
  }
  let infoBasis = ''

  function uhrZeichnen() {
    if (!lauf) return
    const ms = vergangen()
    $('hauptzeit').textContent = zeit(ms)
    $('hauptzeit').classList.toggle('vorbei', lauf.ende != null)
    let info = infoBasis
    if (lauf.zielRunden) {
      const imZiel = lauf.laeufer.filter((l) => l.ziel != null).length
      if (lauf.start != null) info += ` · ${imZiel} im Ziel`
    }
    if (lauf.zeitlimit && laeuft()) info += ` · noch ${zeit(Math.max(0, lauf.zeitlimit - ms), false)}`
    if (lauf.ende != null) info += ' · beendet'
    $('lauf-info').textContent = info
  }

  function takt() {
    if (phase === 'messen' && lauf) {
      pruefeZeitlimit()
      uhrZeichnen()
    }
    requestAnimationFrame(takt)
  }

  $('start').addEventListener('click', () => {
    if (!lauf) return
    if (lauf.start == null) return starten()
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
    if (laeuft()) return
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
    if (laeuft()) runde(i, Date.now() - lauf.start, true)
  })
  $('menue-streichen').addEventListener('click', () => {
    const i = menueI
    menueZu()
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

  function ergebnisDaten() {
    const mitStrecke = !!lauf.laenge
    const mitRest = mitStrecke && !!lauf.zeitlimit
    const maxRunden = Math.max(0, ...lauf.laeufer.map((l) => l.runden.length))
    const kopf = ['Platz', 'Name', 'Runden']
    if (mitRest) kopf.push('Rest (m)')
    if (mitStrecke) kopf.push('Strecke (m)')
    kopf.push('Zeit', 'Schnitt je Runde', 'Beste Runde')
    for (let r = 1; r <= maxRunden; r++) kopf.push('Runde ' + r)
    const zeilen = rangliste().map((z) => {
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
    rangliste().forEach((z) => {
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
    const datum = lauf.start ? new Date(lauf.start) : new Date()
    $('ergebnis-info').textContent =
      `${datum.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}, ${datum.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr · ` +
      infoBasis +
      (lauf.start != null ? ` · Dauer ${zeit(vergangen())}` : ' · noch nicht gestartet') +
      (laeuft() ? ' · läuft noch' : '')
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
  $('drucken').addEventListener('click', () => window.print())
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
      zeigePhase(alt.phase)
      if (laeuft()) melden('Der Lauf läuft weiter.')
    } else zeigePhase('einrichten')
    requestAnimationFrame(takt)
  }
  los()
})()
