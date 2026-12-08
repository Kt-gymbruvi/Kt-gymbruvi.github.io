/* Kerncurriculum Biologie (Sek II) als Übersicht: Themen › KC-Abschnitte › Kompetenzen, an jeder Kompetenz die
   passenden Lernangebote (Zuordnung in kc-biologie.js). Gäste sehen nur vorhandene Angebote; die angemeldete
   Lehrkraft sieht zusätzlich „fehlt noch“, die Abdeckung je Thema und kann auf fehlende Kompetenzen filtern.
   Das gewählte Thema steht in der Adresse (?thema=genetik), damit man es per Link oder QR-Code teilen kann.
   Titel und Sichtbarkeit der Angebote kommen wie in der Lernübersicht aus der Datenbank, sonst aus angebote.js. */
;(function () {
  'use strict'

  const KC = window.KC_BIOLOGIE
  const ARTEN = {
    S: 'Sachkompetenz',
    E: 'Erkenntnisgewinnung',
    K: 'Kommunikation',
    B: 'Bewertung',
  }
  const STUFEN = window.STUFEN || []

  const $ = (id) => document.getElementById(id)
  function el(tag, klasse, text) {
    const e = document.createElement(tag)
    if (klasse) e.className = klasse
    if (text != null) e.textContent = text
    return e
  }
  const sym = (n) => window.LehrraumSymbol && window.LehrraumSymbol(n)

  // ---------- Zustand ----------
  const p = new URLSearchParams(location.search)
  const zustand = {
    thema: KC.themen.some((t) => t.id === p.get('thema')) ? p.get('thema') : null,
    niveau: p.get('niveau') === 'gA' ? 'gA' : 'eA',
    luecken: false,
  }
  let lehrkraft = false
  // Angebote nach Ordner; Datenbank kann Titel ändern und Angebote verstecken (wie in lernen.js)
  let angebote = new Map((window.ANGEBOTE || []).map((a) => [a.ordner, { ...a, sichtbar: a.sichtbar !== false }]))

  // ---------- Hilfen ----------
  const kompetenzen = (t) => t.abschnitte.flatMap((a) => a.kompetenzen)
  const imNiveau = (k) => zustand.niveau === 'eA' || !k[1]
  // nur Angebote, die es gibt und die (für Gäste) sichtbar sind
  const links = (k) => k[3].map((o) => angebote.get(o)).filter((a) => a && (lehrkraft || a.sichtbar))
  const abgedeckt = (k) => links(k).length > 0

  function stufenText(a) {
    const s = a.stufen || []
    if (!s.length || s.includes('sek2')) return ''
    return (STUFEN.find((x) => x.id === s[0]) || { name: 'Klasse ' + s[0] }).name.replace('Klasse ', 'Kl. ')
  }

  function adresse() {
    const q = new URLSearchParams()
    if (zustand.thema) q.set('thema', zustand.thema)
    if (zustand.niveau === 'gA') q.set('niveau', 'gA')
    const s = q.toString()
    history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash)
  }

  function waehle(thema) {
    zustand.thema = thema
    adresse()
    zeichne()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ---------- Seitenleiste ----------
  function ast(text, zahl, aktiv, onClick, mitSymbol) {
    const li = el('li')
    const b = el('button', 'ast')
    b.type = 'button'
    if (aktiv) b.setAttribute('aria-current', 'true')
    if (mitSymbol) {
      const feld = el('span', 'symbol-feld klein')
      feld.style.setProperty('--farbe', 'var(--bibliothek)')
      feld.style.setProperty('--farbe-hell', 'var(--bibliothek-hell)')
      const s = sym('blatt')
      if (s) feld.append(s)
      b.append(feld)
    }
    b.append(el('span', 'name', text))
    if (zahl != null) b.append(el('span', 'zahl', zahl))
    b.addEventListener('click', onClick)
    li.append(b)
    return li
  }

  function zahlFuer(t) {
    const ks = kompetenzen(t).filter(imNiveau)
    const mit = ks.filter(abgedeckt).length
    return lehrkraft ? `${mit}/${ks.length}` : String(new Set(ks.flatMap((k) => links(k).map((a) => a.ordner))).size)
  }

  function baum() {
    const nav = $('baum')
    nav.textContent = ''
    const ul = el('ul', 'ebene-1')
    ul.append(ast('Übersicht', null, !zustand.thema, () => waehle(null), true))
    let phase = null
    KC.themen.forEach((t) => {
      if (t.phase !== phase) {
        phase = t.phase
        ul.append(el('li', 'kc-phase', phase))
      }
      ul.append(ast(t.name, zahlFuer(t), zustand.thema === t.id, () => waehle(t.id)))
    })
    nav.append(ul)
    nav.title = lehrkraft ? 'Zahl: Kompetenzen mit Lernangebot / alle Kompetenzen' : 'Zahl: passende Lernangebote'
  }

  // ---------- Übersicht: eine Karte je Thema ----------
  function uebersicht(ziel) {
    const raster = el('div', 'kc-raster')
    KC.themen.forEach((t) => {
      const ks = kompetenzen(t).filter(imNiveau)
      const mit = ks.filter(abgedeckt).length
      const angeboteZahl = new Set(ks.flatMap((k) => links(k).map((a) => a.ordner))).size
      const karte = el('button', 'karte-flaeche kc-karte')
      karte.type = 'button'
      karte.addEventListener('click', () => waehle(t.id))
      karte.append(el('span', 'kc-karte-kopf', `${t.phase} · KC ${t.kc}`), el('h2', null, t.name))
      karte.append(el('span', 'kc-karte-text', `${ks.length} Kompetenzen · ${angeboteZahl ? angeboteZahl + (angeboteZahl === 1 ? ' Lernangebot' : ' Lernangebote') : 'noch keine Lernangebote'}`))
      if (lehrkraft) {
        const balken = el('span', 'kc-balken')
        balken.setAttribute('role', 'img')
        balken.setAttribute('aria-label', `${mit} von ${ks.length} Kompetenzen mit Lernangebot`)
        const fuell = el('span')
        fuell.style.width = (ks.length ? (100 * mit) / ks.length : 0) + '%'
        balken.append(fuell)
        karte.append(balken, el('span', 'kc-karte-abdeckung', `${mit} von ${ks.length} abgedeckt`))
      }
      raster.append(karte)
    })
    ziel.append(raster)
  }

  // ---------- Ein Thema: Abschnitte mit Kompetenzen ----------
  function thema(ziel, t) {
    ziel.append(el('p', 'kc-thema-info', `${t.phase} · KC ${t.kc}`))
    let gezeigt = 0
    t.abschnitte.forEach((a) => {
      const ks = a.kompetenzen.filter(imNiveau).filter((k) => !zustand.luecken || !abgedeckt(k))
      if (!ks.length) return
      gezeigt += ks.length
      const kopf = el('div', 'kc-abschnitt')
      kopf.append(el('h2', 'kc-nr', a.nr), el('p', 'kc-titel', a.titel))
      const liste = el('ul', 'liste-gruppe kc-liste')
      ks.forEach((k) => liste.append(zeile(k)))
      ziel.append(kopf, liste)
    })
    if (!gezeigt) ziel.append(el('p', 'kc-leer', zustand.luecken ? 'Zu allen Kompetenzen gibt es ein Lernangebot.' : 'Keine Kompetenzen auf diesem Niveau.'))
  }

  function zeile(k) {
    const [art, eA, text] = k
    const li = el('li', 'kc-kompetenz')
    const marke = el('span', 'kc-art kc-art-' + art, art)
    marke.title = ARTEN[art]
    marke.setAttribute('aria-label', ARTEN[art] + ':')
    const rumpf = el('div', 'kc-rumpf')
    const satz = el('p', 'kc-text')
    if (eA) {
      const e = el('span', 'kc-ea', 'eA')
      e.title = 'Nur auf erhöhtem Anforderungsniveau'
      satz.append(e, ' ')
    }
    satz.append(text)
    rumpf.append(satz)
    const ls = links(k)
    if (ls.length || lehrkraft) {
      const reihe = el('div', 'kc-angebote')
      ls.forEach((a) => {
        const link = el('a', 'kc-angebot' + (a.sichtbar ? '' : ' versteckt'))
        link.href = '../' + a.ordner + '/'
        link.append(el('span', null, a.titel))
        const st = stufenText(a)
        if (st) link.append(el('span', 'kc-stufe', st))
        if (!a.sichtbar) link.title = 'Für Gäste ausgeblendet'
        reihe.append(link)
      })
      if (!ls.length) reihe.append(el('span', 'kc-fehlt', 'fehlt noch'))
      rumpf.append(reihe)
    }
    li.append(marke, rumpf)
    return li
  }

  // ---------- Zeichnen ----------
  function zeichne() {
    baum()
    const t = KC.themen.find((x) => x.id === zustand.thema)
    $('ueberschrift').textContent = t ? t.name : 'Kerncurriculum'
    document.title = (t ? t.name + ' – ' : '') + 'Kerncurriculum Biologie – Oberstufe'
    $('pfad').textContent = t ? 'Kerncurriculum Biologie · Oberstufe' : 'Biologie · gymnasiale Oberstufe'
    const inhalt = $('inhalt')
    inhalt.textContent = ''
    if (t) thema(inhalt, t)
    else uebersicht(inhalt)
    $('luecken-schalter').hidden = !lehrkraft || !t
    document.querySelectorAll('[data-niveau]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.niveau === zustand.niveau)))
    document.querySelectorAll('[data-luecken]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.luecken === 'ja') === zustand.luecken)))
  }

  // Legende und Quelle
  const legende = $('legende')
  Object.entries(ARTEN).forEach(([k, n]) => {
    const s = el('span', 'kc-legende-eintrag')
    s.append(el('span', 'kc-art kc-art-' + k, k), n)
    legende.append(s)
  })
  const eaLeg = el('span', 'kc-legende-eintrag')
  eaLeg.append(el('span', 'kc-ea', 'eA'), 'nur erhöhtes Niveau')
  legende.append(eaLeg)
  const quelle = $('quelle')
  const q = el('a', null, 'Kerncurriculum Biologie, gymnasiale Oberstufe (Niedersachsen 2022)')
  q.href = KC.quelleAdresse
  q.rel = 'noopener'
  quelle.append('Wortlaut der Kompetenzen aus dem ', q, ', Kapitel 3.3 und 3.4. Die Zuordnung der Lernangebote ist eine Auswahl der Lehrkraft.')

  // Schalter
  document.querySelectorAll('[data-niveau]').forEach((b) =>
    b.addEventListener('click', () => {
      zustand.niveau = b.dataset.niveau
      adresse()
      zeichne()
    }),
  )
  document.querySelectorAll('[data-luecken]').forEach((b) =>
    b.addEventListener('click', () => {
      zustand.luecken = b.dataset.luecken === 'ja'
      zeichne()
    }),
  )

  // Navigationsleiste: Symbole, hell/dunkel, kleiner Titel beim Scrollen
  if (sym('zurueck')) $('zurueck-symbol').replaceChildren(sym('zurueck'))
  const designKnopf = $('design-knopf')
  function designSymbol() {
    const dunkel = window.LehrraumDesign && window.LehrraumDesign.aktuell() === 'dunkel'
    designKnopf.replaceChildren(sym(dunkel ? 'sonne' : 'mond') || document.createTextNode(dunkel ? '☀' : '☾'))
    designKnopf.setAttribute('aria-label', dunkel ? 'Heller Modus' : 'Dunkler Modus')
    designKnopf.title = dunkel ? 'Heller Modus' : 'Dunkler Modus'
  }
  if (window.LehrraumDesign) {
    designKnopf.addEventListener('click', () => window.LehrraumDesign.umschalten())
    document.addEventListener('lehrraum-design', designSymbol)
    designSymbol()
  } else designKnopf.hidden = true
  if ('IntersectionObserver' in window)
    new IntersectionObserver(([e]) => document.body.classList.toggle('gescrollt', !e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' }).observe($('ueberschrift'))

  zeichne() // sofort als Gast mit dem Stand aus angebote.js
  ;(async () => {
    let sitzung = null
    if (window.LernDB) sitzung = await window.LernDB.sitzung().catch(() => null)
    lehrkraft = !!sitzung
    try {
      const zeilen = window.LernDB ? await window.LernDB.laden(sitzung && sitzung.access_token) : []
      ;(zeilen || []).forEach((z) => {
        const a = angebote.get(z.ordner)
        if (!a) return // nur Angebote, deren Dateien es gibt
        if (z.titel) a.titel = z.titel
        if (z.sichtbar === false) a.sichtbar = false
      })
    } catch {
      /* ohne Datenbank: Stand aus angebote.js */
    }
    zeichne()
  })()
})()
