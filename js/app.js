/* Startseite „Lehrraum“: baut grüne Begrüßungskarte, Meine Klassen, Kacheln, die Docks (Werkzeuge, Links) und die Materialliste
   aus js/inhalte.js. Zwei Fassungen: angemeldete Lehrkräfte sehen alles, ohne Anmeldung gibt es die schlanke
   Fassung (Mitmachen mit PIN, Lernangebote, Werkzeuge).
   Zum Server geht nur die Anmeldung (lernen/datenbank.js). Die Suche läuft im Gerät. */
;(function () {
  'use strict'

  const SEITE = window.SEITE || {}
  const NAVIGATION = window.NAVIGATION || []
  const MITMACHEN = window.MITMACHEN || {}
  const LINKS = window.LINKS || []
  const KLASSEN = window.KLASSEN || null
  const WERKZEUGE = window.WERKZEUGE || []
  const VERTRETUNG = window.VERTRETUNG || []
  const MATERIALIEN = window.MATERIALIEN || []
  const ANGEBOTE = window.ANGEBOTE || []

  const $ = (id) => document.getElementById(id)
  /** kleines Hilfsmittel: Element mit Klasse und Text */
  function el(tag, klasse, text) {
    const e = document.createElement(tag)
    if (klasse) e.className = klasse
    if (text != null) e.textContent = text
    return e
  }

  /** Symbol aus gemeinsam/symbole.js; unbekannte Namen (z. B. ein Emoji) erscheinen als Text */
  function zeichen(name, klasse, bild) {
    const huelle = el('span', klasse)
    huelle.setAttribute('aria-hidden', 'true')
    if (bild) {
      // eigenes Logo (Quizzo, Klassenfunk) statt Symbol
      const b = el('img', 'logo-bild')
      b.src = bild
      b.alt = ''
      huelle.classList.add('hat-bild')
      if (bild.endsWith('.svg')) huelle.classList.add('bild-rund') // Form und Rand sind schon im Bild
      huelle.append(b)
      return huelle
    }
    const svg = name && window.LehrraumSymbol ? window.LehrraumSymbol(name) : null
    if (svg) huelle.append(svg)
    else huelle.textContent = name || ''
    return huelle
  }

  const volleAdresse = (pfad) => new URL(pfad, location.href).href
  const klein = (s) => (s || '').replace(/­/g, '').toLocaleLowerCase('de') // ohne Trennstellen suchen

  /** Wer sieht einen Eintrag? nur: 'lehrkraft' | 'gast' | 'material' (nur wenn es Materialien gibt) | nichts = alle */
  let lehrkraft = false
  const sichtbar = (e) => (e.nur === 'lehrkraft' ? lehrkraft : e.nur === 'gast' ? !lehrkraft : e.nur === 'material' ? MATERIALIEN.length > 0 : true)

  // Die frühere Liste „Zuletzt benutzt“ gibt es nicht mehr: alten Eintrag im Gerät aufräumen
  try {
    localStorage.removeItem('lehrraum-zuletzt')
  } catch {
    /* egal */
  }
  /** Verweis; fremde Seiten ohne Rückgriff auf diese Seite öffnen */
  function verweis(klasse, adresse) {
    const a = el('a', klasse)
    a.href = adresse
    if (/^https?:/i.test(adresse) && !adresse.startsWith(location.origin)) a.rel = 'noopener'
    return a
  }

  const TYPEN = {
    pdf: 'PDF',
    doc: 'Word', docx: 'Word', odt: 'Text',
    ppt: 'Folien', pptx: 'Folien', odp: 'Folien',
    xls: 'Tabelle', xlsx: 'Tabelle', ods: 'Tabelle', csv: 'Tabelle',
    png: 'Bild', jpg: 'Bild', jpeg: 'Bild', gif: 'Bild', svg: 'Bild', webp: 'Bild',
    mp3: 'Audio', m4a: 'Audio', ogg: 'Audio',
    mp4: 'Video', webm: 'Video',
    zip: 'ZIP', txt: 'Text', html: 'Seite',
  }
  function typ(datei) {
    if (/^https?:/i.test(datei) && !/\.[a-z0-9]{2,4}([?#].*)?$/i.test(new URL(datei).pathname)) return 'Link'
    const endung = (datei.split(/[?#]/)[0].split('.').pop() || '').toLowerCase()
    return TYPEN[endung] || 'Datei'
  }

  // ---------- QR-Code groß anzeigen ----------
  const dialog = $('qr-dialog')
  // ziele (optional): mehrere Adressen zur Auswahl, z. B. [{ titel: 'Bochum', adresse }, …]; dann zeigt das Fenster eine Umschaltung
  function zeigeQr(titel, adresse, ziele) {
    const wahl = $('qr-wahl')
    wahl.textContent = ''
    wahl.hidden = !(ziele && ziele.length > 1)
    function zeichne(name, url) {
      $('qr-titel').textContent = ziele && ziele.length > 1 ? titel : name
      $('qr-adresse').textContent = url.replace(/^https?:\/\//, '')
      const bild = $('qr-bild')
      bild.textContent = ''
      window.QRCode.toString(url, { type: 'svg', margin: 2, errorCorrectionLevel: 'M' }, (fehler, svg) => {
        if (fehler) {
          bild.textContent = 'QR-Code konnte nicht erstellt werden.'
          return
        }
        bild.innerHTML = svg // SVG kommt aus der QR-Bibliothek, nicht aus Nutzereingaben
        bild.firstElementChild.setAttribute('role', 'img')
        bild.firstElementChild.setAttribute('aria-label', 'QR-Code für ' + name)
      })
    }
    if (!wahl.hidden) {
      ziele.forEach((z, i) => {
        const k = el('button', 'qr-wahl-knopf', z.titel)
        k.type = 'button'
        k.addEventListener('click', () => {
          wahl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === k)))
          zeichne(z.titel, volleAdresse(z.adresse))
        })
        k.setAttribute('aria-pressed', String(i === 0))
        wahl.append(k)
      })
      zeichne(ziele[0].titel, volleAdresse(ziele[0].adresse))
    } else {
      zeichne(titel, adresse)
    }
    dialog.showModal()
  }
  $('qr-schliessen').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close() // Klick neben das Fenster
  })

  function qrKnopf(titel, adresse, ziele) {
    const k = el('button', 'qr-knopf', 'QR')
    k.type = 'button'
    k.title = 'QR-Code groß zeigen'
    k.setAttribute('aria-label', 'QR-Code für „' + titel + '“ zeigen')
    k.addEventListener('click', (e) => {
      e.preventDefault()
      zeigeQr(titel, adresse, ziele)
    })
    return k
  }

  // QR-Knopf im Kopf: Startseite schnell teilen
  const seiteQr = $('seite-qr')
  seiteQr.append(zeichen('qr'))
  seiteQr.addEventListener('click', () => zeigeQr(SEITE.titel || 'Lehrraum', 'https://kt-gymbruvi.github.io/'))

  // ---------- Kopf ----------
  if (SEITE.titel) {
    $('titel').textContent = SEITE.titel
    document.title = SEITE.titel
  }
  $('zeile').textContent = SEITE.zeile || ''
  $('such-symbol').replaceWith(zeichen('suche'))
  $('klassen-symbol').replaceWith(zeichen('klassen', 'titel-symbol'))

  // ---------- Heller und dunkler Modus ----------
  const designKnopf = $('design-knopf')
  function zeichneDesignKnopf() {
    const dunkel = window.LehrraumDesign && window.LehrraumDesign.aktuell() === 'dunkel'
    designKnopf.textContent = ''
    designKnopf.append(zeichen(dunkel ? 'sonne' : 'mond'))
    designKnopf.title = dunkel ? 'Heller Modus' : 'Dunkler Modus'
    designKnopf.setAttribute('aria-label', designKnopf.title)
  }
  if (window.LehrraumDesign) {
    designKnopf.addEventListener('click', () => window.LehrraumDesign.umschalten())
    document.addEventListener('lehrraum-design', zeichneDesignKnopf)
    if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', zeichneDesignKnopf)
    zeichneDesignKnopf()
  } else {
    designKnopf.hidden = true
  }

  // ---------- Begrüßung (grüne Karte) ----------
  /** Zeichnung der Tafel im Logo-Stil */
  const bildTafel = el('img')
  bildTafel.src = 'gemeinsam/tafel-logo.svg'
  bildTafel.alt = ''
  $('begruessung-bild').append(bildTafel)

  function tageszeitGruss() {
    const h = new Date().getHours()
    return h < 11 ? 'Guten Morgen' : h < 18 ? 'Guten Tag' : 'Guten Abend'
  }

  function zeichneBegruessung() {
    $('begruessung-titel').textContent = lehrkraft ? tageszeitGruss() : SEITE.gastTitel || 'Mitmachen und lernen'
    $('begruessung-zeile').textContent = lehrkraft ? SEITE.willkommenZeile || '' : SEITE.gastText || ''
    $('begruessung-datum').textContent = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
    // Knöpfe: Tafel (aus den Kacheln mit oben: true) und Notenbuch (aus der Navigation)
    const knoepfe = $('begruessung-knoepfe')
    knoepfe.textContent = ''
    if (!lehrkraft) return
    const tafel = LINKS.find((l) => l.oben && l.symbol === 'bildschirm' && l.adresse && sichtbar(l))
    if (tafel) {
      const k = verweis('knopf knopf-hell', tafel.adresse)
      k.textContent = 'Tafel öffnen'
      knoepfe.append(k)
    }
    const notenbuch = NAVIGATION.find((n) => n.symbol === 'notenbuch' && n.adresse && sichtbar(n))
    if (notenbuch) {
      const k = verweis('knopf knopf-glas', notenbuch.adresse)
      k.append(zeichen(notenbuch.symbol, 'knopf-logo', notenbuch.bild), el('span', null, notenbuch.titel))
      knoepfe.append(k)
    }
  }

  // Gast: große Karte „Tafel als Gast“ rechts neben der PIN
  function zeichneObenGast() {
    const ziel = $('oben-gast')
    ziel.textContent = ''
    const l = LINKS.find((x) => x.oben && x.nur === 'gast' && x.adresse)
    if (!l) return (ziel.hidden = true)
    ziel.hidden = false
    const a = verweis('gast-karte', l.adresse)
    a.append(zeichen(l.symbol, 'gast-karte-symbol', l.bild))
    const text = el('span', 'gast-karte-text')
    text.append(el('span', 'gast-karte-titel', l.titel), el('span', 'gast-karte-info', l.textGast || l.text || ''))
    a.append(text)
    ziel.append(a)
  }

  // ---------- Mitmachen mit PIN (schlanke Fassung) ----------
  const pinFeld = $('pin')
  const pinFehler = $('pin-fehler')
  function pinMeldung(text) {
    pinFehler.textContent = text
    pinFehler.hidden = !text
    pinFeld.setAttribute('aria-invalid', String(!!text))
  }
  pinFeld.addEventListener('input', () => {
    pinFeld.value = pinFeld.value.replace(/\D/g, '').slice(0, 6)
    pinMeldung('')
  })
  document.querySelectorAll('#pin-form [data-ziel]').forEach((knopf) => {
    const basis = MITMACHEN[knopf.dataset.ziel]
    if (!basis) {
      knopf.hidden = true
      return
    }
    knopf.addEventListener('click', () => {
      if (!/^\d{6}$/.test(pinFeld.value)) {
        pinMeldung('Die PIN hat sechs Ziffern. Sie steht am Beamer.')
        pinFeld.focus()
        return
      }
      location.href = basis + pinFeld.value
    })
  })
  $('pin-form').addEventListener('submit', (e) => {
    e.preventDefault() // Eingabetaste: Quiz und Abstimmung haben getrennte PINs, also erst wählen lassen
    pinMeldung(/^\d{6}$/.test(pinFeld.value) ? 'Bitte wählen: Quiz oder Abstimmung.' : 'Die PIN hat sechs Ziffern. Sie steht am Beamer.')
  })

  // ---------- Kacheln ----------
  function zeichneKacheln() {
    const liste = $('links')
    liste.textContent = ''
    LINKS.filter(sichtbar).forEach((l) => {
      if (l.oben) return // steht oben (Meine Klassen, Tafel)
      if (!l.adresse && !SEITE.geplantesZeigen) return
      const li = el('li', l.handy === false ? 'nicht-handy' : null)
      const a = l.adresse ? verweis('kachel', l.adresse) : el('div', 'kachel geplant')
      if (l.farbe) a.classList.add('farbe-' + l.farbe)
      a.append(zeichen(l.symbol || 'verweis', 'kachel-symbol', l.bild))
      a.append(el('span', 'kachel-titel', l.titel))
      const text = (!lehrkraft && l.textGast) || l.text
      if (text) a.append(el('span', 'kachel-text', text))
      a.append(l.adresse ? zeichen('pfeil', 'kachel-pfeil') : el('small', 'kachel-folgt', 'folgt'))
      li.append(a)
      // QR-Knopf liegt neben dem Link über der Kachel (Knöpfe in Links wären ungültig)
      if (l.adresse && l.qr !== false) li.append(qrKnopf(l.titel, volleAdresse(l.adresse)))
      liste.append(li)
    })
    markiereAllein()
  }

  // Handy: zwei Kacheln je Reihe. Bleibt in der letzten Reihe eine einzelne sichtbare Kachel übrig, bekommt sie die Klasse „allein“
  // (startseite.css zeigt sie dann über die ganze Breite). Ausgeblendete Kacheln zählen nicht mit.
  function markiereAllein() {
    const sichtbareKacheln = [...$('links').children].filter((li) => li.offsetParent !== null)
    sichtbareKacheln.forEach((li) => li.classList.remove('allein'))
    if (sichtbareKacheln.length % 2 === 1) sichtbareKacheln[sichtbareKacheln.length - 1].classList.add('allein')
  }
  window.addEventListener('resize', markiereAllein)

  // ---------- Meine Klassen (nur Lehrkraft; die Klassen liegen auf diesem Gerät) ----------
  let klassenLauf = 0
  // Stundenplan aus dem Notenbuch (gemeinsam/stundenplan.js): die laufende Klasse wird dunkelgrün hinterlegt.
  // Nur im Speicher der Seite; geladen einmal je Anmeldung (bzw. nachdem das Notenbuch-Passwort eingegeben wurde).
  let stundenplan = null
  let stundenplanLaden = null
  function ladeStundenplan() {
    const SP = window.LehrraumStundenplan
    const S = window.LehrraumSitzung
    const sitzung = S && S.lesen()
    if (!SP || !window.LernDB || !sitzung || !S.gueltig(sitzung)) return Promise.resolve(null)
    return SP.laden((art) => window.LernDB.tresor(art, sitzung.access_token))
  }
  function markiereLaufende() {
    const id = lehrkraft && window.LehrraumStundenplan ? window.LehrraumStundenplan.laufende(stundenplan) : null
    document.querySelectorAll('.klassen-karte').forEach((a) => {
      const jetzt = !!id && a.dataset.notenbuch === id
      a.classList.toggle('jetzt', jetzt)
      if (jetzt) a.setAttribute('aria-current', 'true')
      else a.removeAttribute('aria-current')
    })
  }
  // Thema der Stunde (gemeinsam/themen.js) in der grünen Karte: Vorschau, die die Lehrraum-App auf dieses Gerät legt; nur gelesen
  let themen = null
  let klassenListe = []
  function zeigeThema() {
    const zeile = $('klassen-thema')
    const T = window.LehrraumThemen
    const mitNotenbuch = klassenListe.filter((k) => k.notenbuch)
    const a = lehrkraft && T ? T.aktuell(themen, mitNotenbuch.map((k) => k.notenbuch)) : null
    if (!a) {
      zeile.hidden = true
      $('begruessung-zeile').hidden = false
      return
    }
    const t = a.termin
    const k = mitNotenbuch.find((x) => x.notenbuch === t.notenbuch)
    const name = [k.bezeichnung, k.fach].filter(Boolean).join(' ')
    zeile.href = KLASSEN.tafel + k.id
    zeile.className = 'klassen-thema nur-lehrkraft' + (a.art === 'jetzt' ? ' jetzt' : '')
    zeile.textContent = ''
    const vorn = a.art === 'jetzt' ? 'Jetzt' : (a.art === 'spaeter' ? T.tag(t.datum) : 'Als Nächstes') + ' · ' + T.stunde(t.platz)
    const heute = new Date()
    const heuteISO = heute.getFullYear() + '-' + String(heute.getMonth() + 1).padStart(2, '0') + '-' + String(heute.getDate()).padStart(2, '0')
    const alt = themen.stand.slice(0, 10) < heuteISO ? ' (Stand: ' + themen.stand.slice(8, 10) + '.' + themen.stand.slice(5, 7) + '.)' : ''
    zeile.append(el('span', 'klassen-thema-wann', vorn), el('span', 'klassen-thema-text', name + ': ' + T.beschreibe(t) + alt))
    zeile.setAttribute('aria-label', vorn + ' – ' + name + ': ' + T.beschreibe(t) + alt + ' – zur Tafel')
    zeile.title = name + ': ' + T.beschreibe(t) + alt
    zeile.hidden = false
    $('begruessung-zeile').hidden = true // das Thema ersetzt „Bereit für die nächste Stunde?“
  }
  setInterval(markiereLaufende, 30000)
  setInterval(zeigeThema, 30000)
  async function zeichneKlassen() {
    const bereich = document.querySelector('.klassen')
    const liste = $('klassen')
    if (!KLASSEN || !window.LehrraumKlassen) return (bereich.hidden = true)
    $('klassen-alle').href = KLASSEN.verwalten
    const neuKnopf = $('klassen-neu')
    neuKnopf.href = KLASSEN.neu
    if (!neuKnopf.firstChild) neuKnopf.append(zeichen('plus'))
    if (!lehrkraft) {
      beendeHolen()
      geholt = false
      klassenLauf++ // ein noch laufendes Zeichnen verwerfen
      klassenListe = []
      liste.textContent = ''
      stundenplan = null
      stundenplanLaden = null
      themen = null
      $('klassen-thema').hidden = true
      $('begruessung-zeile').hidden = false
      return
    }
    const lauf = ++klassenLauf
    const klassen = await window.LehrraumKlassen.laden()
    if (lauf !== klassenLauf) return // inzwischen wurde neu gezeichnet
    klassenListe = klassen
    themen = window.LehrraumThemen ? await window.LehrraumThemen.laden() : null
    if (lauf !== klassenLauf) return
    zeigeThema()
    liste.textContent = ''
    // immer alle Klassen in einer Reihe; die Karten werden dafür schmaler (startseite.css)
    klassen.forEach((k) => {
      const name = [k.bezeichnung, k.fach].filter(Boolean).join(' ')
      const li = el('li')
      const a = verweis('klassen-karte', KLASSEN.tafel + k.id)
      a.setAttribute('aria-label', 'Zur Tafel von ' + name)
      a.title = 'Tafel für ' + name + ' starten'
      if (k.notenbuch) a.dataset.notenbuch = k.notenbuch
      a.append(el('span', 'klassen-name', k.bezeichnung), el('span', 'klassen-fach', k.fach || 'ohne Fach'), zeichen('pfeil', 'klassen-pfeil'))
      li.append(a)
      liste.append(li)
    })
    // Noch keine Klasse: Hinweis statt leerer Karte (das + steht oben neben der Überschrift)
    if (!klassen.length) {
      const zeile = el('li', 'klassen-leer', 'Klassen werden geladen …')
      zeile.setAttribute('role', 'status')
      liste.append(zeile)
      void klassenFehlen(zeile, lauf)
    }
    markiereLaufende()
    if (!stundenplanLaden) {
      stundenplanLaden = ladeStundenplan().then((plan) => {
        if (lehrkraft) stundenplan = plan
        if (!plan) stundenplanLaden = null // später noch einmal versuchen (z. B. nach der Passworteingabe)
        markiereLaufende()
      })
    }
  }

  // ---------- Klassen vom Server holen ----------
  // Abmelden leert das Gerät. Entschlüsseln und zusammenführen kann nur die Tafel-App – sie läuft dafür kurz unsichtbar
  // mit (/Lehrraum/#/holen, src/konto/Holen.tsx) und meldet „klassen“, dann „fertig“ oder „fehler“ (keine Inhalte).
  let holen = null // { rahmen, uhr }, solange geladen wird
  let geholt = false // je Anmeldung höchstens einmal von selbst
  let holenFehler = false
  function beendeHolen() {
    if (!holen) return
    clearTimeout(holen.uhr)
    holen.rahmen.remove()
    holen = null
  }
  function holeKlassen() {
    beendeHolen()
    geholt = true
    holenFehler = false
    const rahmen = el('iframe')
    rahmen.hidden = true
    rahmen.title = 'Klassen laden'
    rahmen.src = '/Lehrraum/#/holen'
    const uhr = setTimeout(() => holenStand('fehler'), 30000)
    holen = { rahmen, uhr }
    document.body.append(rahmen)
  }
  function holenStand(stand) {
    if (stand === 'fehler') holenFehler = true
    if (stand !== 'klassen') beendeHolen()
    void zeichneKlassen()
  }
  window.addEventListener('message', (e) => {
    if (!holen || e.origin !== location.origin || e.source !== holen.rahmen.contentWindow) return
    const stand = e.data && e.data.lehrraumHolen
    if (['klassen', 'fertig', 'fehler'].includes(stand)) holenStand(stand)
  })
  /** Keine Klassen auf dem Gerät: laden, nach dem Passwort fragen oder sagen, dass es noch keine gibt */
  async function klassenFehlen(zeile, lauf) {
    const knopf = (text, beschriftung, tun) => {
      const k = el('button', 'klassen-leer-knopf', beschriftung)
      k.type = 'button'
      k.addEventListener('click', tun)
      zeile.textContent = text + ' '
      zeile.append(k)
    }
    const bund = SB ? await SB.laden() : null
    if (lauf !== klassenLauf) return
    if (bund) {
      if (!geholt) holeKlassen()
      if (holen) return // „Klassen werden geladen …“ bleibt stehen
      if (holenFehler) {
        return knopf('Die Klassen konnten nicht geladen werden.', 'Erneut versuchen', () => {
          holeKlassen()
          void zeichneKlassen()
        })
      }
    } else {
      const noetig = await passwortNoetig(sitzungJetzt)
      if (lauf !== klassenLauf) return
      if (noetig === null) return knopf('Keine Verbindung zum Server.', 'Erneut versuchen', () => void zeichneKlassen())
      // Sitzung frisch holen: Die Seite kann schon länger offen sein als der Zugang gilt
      if (noetig) return knopf('Deine Klassen sind noch gesperrt.', 'Passwort eingeben', async () => fragePasswort((await DB.sitzung().catch(() => null)) || sitzungJetzt))
    }
    if (lauf === klassenLauf) zeile.textContent = 'Noch keine Klassen – mit + eine anlegen.'
  }

  // ---------- Werkzeuge und Links: je Bereich ein Dock (Logo + kurze Beschriftung) ----------
  // QR-Codes: Der QR-Knopf am Ende eines Docks schaltet den QR-Modus ein; dann zeigt ein Tipp auf ein Symbol
  // den QR-Code statt die Seite zu öffnen. Mehrere Ziele (w.ziele): ein Tipp öffnet eine kleine Auswahl.
  const dockBereich = $('werkzeuge')
  if (!WERKZEUGE.length) $('werkzeuge-bereich').hidden = true
  let qrModus = false
  const offeneAuswahl = () => dockBereich.querySelector('.dock-auswahl:not([hidden])')
  function schliesseAuswahl() {
    const offen = offeneAuswahl()
    if (!offen) return
    offen.hidden = true
    offen.previousElementSibling.setAttribute('aria-expanded', 'false')
  }
  function setzeQrModus(an) {
    qrModus = an
    dockBereich.classList.toggle('qr-modus', an)
    dockBereich.querySelectorAll('.dock-qr').forEach((k) => {
      k.setAttribute('aria-pressed', String(an))
      k.title = an ? 'QR-Modus beenden' : 'QR-Codes zeigen: danach ein Symbol antippen'
    })
    schliesseAuswahl()
  }
  const dockBereiche = [...new Set(WERKZEUGE.map((w) => w.bereich || 'Werkzeuge'))]
  dockBereiche.forEach((b) => {
    const nav = el('nav', 'dock-gruppe')
    nav.setAttribute('aria-label', b)
    nav.append(el('span', 'dock-titel', b))
    const ul = el('ul', 'dock')
    WERKZEUGE.filter((w) => (w.bereich || 'Werkzeuge') === b).forEach((w) => {
      const li = el('li', 'dock-eintrag')
      const mehrere = Array.isArray(w.ziele) && w.ziele.length > 1
      const punkt = mehrere ? el('button', 'dock-punkt') : verweis('dock-punkt', w.adresse)
      punkt.title = w.titel.replace(/­/g, '') + (w.text ? ' – ' + w.text : '')
      punkt.append(zeichen(w.symbol || 'werkzeug', 'dock-symbol', w.bild), el('span', 'dock-name', w.kurz || w.titel))
      li.append(punkt)
      if (mehrere) {
        punkt.type = 'button'
        punkt.setAttribute('aria-expanded', 'false')
        const auswahl = el('div', 'dock-auswahl')
        auswahl.hidden = true
        w.ziele.forEach((z) => {
          const p = verweis('dock-ziel', z.adresse)
          p.append(el('b', null, z.titel), el('small', null, z.text || ''))
          auswahl.append(p)
        })
        li.append(auswahl)
        punkt.addEventListener('click', () => {
          if (qrModus) return zeigeQr(w.titel, null, w.ziele)
          const war = !auswahl.hidden
          schliesseAuswahl()
          auswahl.hidden = war
          punkt.setAttribute('aria-expanded', String(!war))
          if (!war) {
            // am Bildschirmrand (z. B. letztes Symbol im Dock) nach innen schieben
            auswahl.style.removeProperty('--versatz')
            const r = auswahl.getBoundingClientRect()
            const rand = 8
            const rechts = document.documentElement.clientWidth - rand
            const versatz = r.right > rechts ? rechts - r.right : r.left < rand ? rand - r.left : 0
            if (versatz) auswahl.style.setProperty('--versatz', Math.round(versatz) + 'px')
          }
        })
      } else {
        punkt.addEventListener('click', (e) => {
          if (!qrModus) return
          e.preventDefault()
          zeigeQr(w.titel.replace(/­/g, ''), volleAdresse(w.adresse))
        })
      }
      ul.append(li)
    })
    // QR-Modus an/aus
    const qrLi = el('li', 'dock-eintrag dock-qr-platz')
    const qr = el('button', 'dock-qr')
    qr.type = 'button'
    qr.setAttribute('aria-label', 'QR-Modus')
    qr.append(zeichen('qr'))
    qr.addEventListener('click', () => setzeQrModus(!qrModus))
    qrLi.append(qr)
    ul.append(qrLi)
    nav.append(ul)
    dockBereich.append(nav)
  })
  setzeQrModus(false)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      schliesseAuswahl()
      if (qrModus) setzeQrModus(false)
    }
  })

  // ---------- Materialien ----------
  const ziel = $('materialien')
  const faecherLeiste = $('faecher')
  const suchFeld = $('suche')
  const faecher = [...new Set(MATERIALIEN.map((m) => m.fach || 'Allgemein'))].sort((a, b) => a.localeCompare(b, 'de'))
  let gewaehltesFach = null

  function fachKnopf(name, wert) {
    const k = el('button', 'fach-knopf', name)
    k.type = 'button'
    k.setAttribute('aria-pressed', String(gewaehltesFach === wert))
    k.addEventListener('click', () => {
      gewaehltesFach = wert
      zeichneMaterial()
    })
    return k
  }

  function zeichneMaterial() {
    // Fach-Filter (nur wenn es mehr als ein Fach gibt)
    faecherLeiste.textContent = ''
    if (faecher.length > 1) {
      faecherLeiste.append(fachKnopf('Alle', null))
      faecher.forEach((f) => faecherLeiste.append(fachKnopf(f, f)))
    }

    const suche = klein(suchFeld.value.trim())
    const treffer = MATERIALIEN.filter((m) => {
      if (gewaehltesFach && (m.fach || 'Allgemein') !== gewaehltesFach) return false
      if (!suche) return true
      return [m.titel, m.text, m.fach, m.klasse && 'klasse ' + m.klasse].some((t) => klein(t).includes(suche))
    })

    ziel.textContent = ''
    if (!MATERIALIEN.length) {
      // ohne Materialien den ganzen Bereich ausblenden
      $('material-bereich').hidden = true
      return
    }
    if (!treffer.length) {
      ziel.append(el('p', 'leer', 'Nichts gefunden.'))
      return
    }

    faecher.forEach((fach) => {
      const eintraege = treffer.filter((m) => (m.fach || 'Allgemein') === fach)
      if (!eintraege.length) return
      const gruppe = el('section', 'fach-gruppe')
      gruppe.append(el('h3', null, fach))
      const ul = el('ul', 'liste')
      eintraege.forEach((m) => {
        const li = el('li', 'eintrag')
        li.append(el('span', 'typ', typ(m.datei)))
        const a = verweis('eintrag-link', m.datei)
        a.append(el('span', 'eintrag-titel', m.titel))
        const info = [m.klasse && 'Klasse ' + m.klasse, m.text].filter(Boolean).join(' · ')
        if (info) a.append(el('span', 'eintrag-info', info))
        li.append(a, qrKnopf(m.titel, volleAdresse(m.datei)))
        ul.append(li)
      })
      gruppe.append(ul)
      ziel.append(gruppe)
    })
  }
  suchFeld.addEventListener('input', zeichneMaterial)
  zeichneMaterial()

  // ---------- Suche über die ganze Plattform (läuft im Gerät) ----------
  const FACHNAMEN = Object.fromEntries((window.FAECHER || []).map((f) => [f.id, f.name]))
  function suchbestand() {
    return [
      ...LINKS.filter((l) => l.adresse && sichtbar(l)).map((l) => ({ titel: l.titel, text: (!lehrkraft && l.textGast) || l.text, adresse: l.adresse, symbol: l.symbol, art: 'Bereich' })),
      ...WERKZEUGE.map((w) => ({ titel: w.titel, text: w.text, adresse: w.adresse, symbol: w.symbol, art: 'Werkzeug' })),
      ...VERTRETUNG.map((v) => ({ titel: v.titel, text: v.text, adresse: v.adresse, symbol: v.logo, art: 'Vertretung' })),
      ...ANGEBOTE.filter((a) => a.sichtbar !== false).map((a) => ({ titel: a.titel, text: a.text, adresse: 'lernen/' + a.ordner + '/', symbol: 'lernen', art: 'Lernangebot · ' + (FACHNAMEN[a.fach] || a.fach || '') })),
      ...MATERIALIEN.map((m) => ({ titel: m.titel, text: m.text, adresse: m.datei, symbol: 'datei', art: 'Material' })),
    ]
  }
  const sucheFeld = $('plattform-suche')
  const trefferListe = $('suchtreffer')
  const MAX_TREFFER = 8
  function suche() {
    const worte = klein(sucheFeld.value.trim()).split(/\s+/).filter(Boolean)
    trefferListe.textContent = ''
    trefferListe.hidden = !worte.length
    if (!worte.length) return
    // Treffer im Titel zuerst
    const treffer = suchbestand()
      .map((e) => ({ e, imTitel: worte.every((w) => klein(e.titel).includes(w)), ueberhaupt: worte.every((w) => klein(e.titel + ' ' + (e.text || '') + ' ' + e.art).includes(w)) }))
      .filter((t) => t.ueberhaupt)
      .sort((a, b) => Number(b.imTitel) - Number(a.imTitel))
    treffer.slice(0, MAX_TREFFER).forEach(({ e }) => {
      const li = el('li')
      const a = verweis(null, e.adresse)
      a.append(el('b', null, e.titel), el('small', null, e.art))
      li.append(a)
      trefferListe.append(li)
    })
    if (!treffer.length) trefferListe.append(el('li', 'leer', 'Nichts gefunden.'))
    else if (treffer.length > MAX_TREFFER) trefferListe.append(el('li', 'leer', `und ${treffer.length - MAX_TREFFER} weitere – bitte genauer suchen`))
  }
  sucheFeld.addEventListener('input', suche)
  sucheFeld.addEventListener('focus', suche)
  sucheFeld.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      sucheFeld.value = ''
      suche()
    }
    if (e.key === 'Enter') trefferListe.querySelector('a')?.click() // Eingabetaste öffnet den ersten Treffer
  })
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.suchfeld')) trefferListe.hidden = true
    if (!e.target.closest('.konto')) schliesseKonto()
    if (!e.target.closest('.dock-eintrag')) schliesseAuswahl()
  })

  // ---------- Anmeldung der Lehrkraft ----------
  const DB = window.LernDB
  const GEMEINSAM = 'sb-ifdqfndsvgiyvxvxtoga-auth-token' // dieselbe Anmeldung wie Quizzo, Klassenfunk und die Tafel
  const kontoKnopf = $('konto-knopf')
  const kontoMenue = $('konto-menue')
  function schliesseKonto() {
    kontoMenue.hidden = true
    kontoKnopf.setAttribute('aria-expanded', 'false')
  }
  kontoKnopf.addEventListener('click', () => {
    kontoMenue.hidden = !kontoMenue.hidden
    kontoKnopf.setAttribute('aria-expanded', String(!kontoMenue.hidden))
  })

  /** Kürzel aus der E-Mail-Adresse: „max.kruse@…“ → MK, „stephan@…“ → ST */
  function kuerzel(email) {
    const teile = String(email || '').split('@')[0].split(/[._-]+/).filter(Boolean)
    const k = teile.length > 1 ? teile[0][0] + teile[1][0] : (teile[0] || '').slice(0, 2)
    return k.toUpperCase() || '?'
  }

  let sitzungJetzt = null
  function setzeRolle(sitzung) {
    sitzungJetzt = sitzung
    lehrkraft = !!sitzung
    document.body.dataset.rolle = lehrkraft ? 'lehrkraft' : 'gast'
    $('anmelde-knopf').hidden = lehrkraft || !DB
    $('konto').hidden = !lehrkraft
    if (lehrkraft) {
      const email = (sitzung.user && sitzung.user.email) || ''
      kontoKnopf.textContent = kuerzel(email)
      kontoKnopf.setAttribute('aria-label', 'Konto: ' + (email || 'angemeldet'))
      $('konto-name').textContent = email ? 'Angemeldet als ' + email : 'Angemeldet'
    }
    schliesseKonto()
    zeichneBegruessung()
    zeichneObenGast()
    zeichneKacheln()
    void zeichneKlassen()
    suche()
  }

  const anmeldeDialog = $('anmelde-dialog')
  const anmeldeFehler = $('anmelde-fehler')
  function fehlerText(e) {
    const m = String((e && e.message) || e)
    if (/invalid login|invalid_credentials/i.test(m)) return 'E-Mail-Adresse oder Passwort ist falsch.'
    if (/rate limit|too many/i.test(m)) return 'Zu viele Versuche. Bitte warte einen Moment.'
    if (/failed to fetch|network/i.test(m)) return 'Keine Verbindung zum Server.'
    return 'Die Anmeldung hat nicht geklappt: ' + m
  }
  $('anmelde-knopf').addEventListener('click', () => {
    anmeldeFehler.hidden = true
    anmeldeDialog.showModal()
    $('anmelde-email').focus()
  })
  $('anmelde-abbrechen').addEventListener('click', () => anmeldeDialog.close())
  $('anmelde-form').addEventListener('submit', async (e) => {
    e.preventDefault()
    const email = $('anmelde-email').value.trim()
    const passwort = $('anmelde-passwort').value
    const zeige = (text) => {
      anmeldeFehler.textContent = text
      anmeldeFehler.hidden = !text
    }
    if (!email || !passwort) return zeige('Bitte E-Mail-Adresse und Passwort eingeben.')
    const knopf = $('anmelde-senden')
    knopf.disabled = true
    zeige('')
    try {
      const sitzung = await DB.anmelden(email, passwort)
      // Die Anmeldung auch dort ablegen, wo Quizzo, Klassenfunk und die Tafel sie suchen – dann gilt sie überall
      if (window.LehrraumSitzung) {
        window.LehrraumSitzung.speichern(sitzung)
        // Nur noch die gemeinsame Anmeldung gilt: Sonst bliebe dieser Tab angemeldet, wenn in Quizzo o. Ä. abgemeldet wird
        if (window.LehrraumSitzung.lesen()) DB.abmelden()
      } else {
        try {
          localStorage.setItem(GEMEINSAM, JSON.stringify(sitzung))
        } catch {
          /* dann gilt sie nur hier */
        }
      }
      $('anmelde-passwort').value = ''
      anmeldeDialog.close()
      if (window.LehrraumKonto) konto = window.LehrraumKonto.jetzt()
      setzeRolle(sitzung)
      void fragePasswort(sitzung)
    } catch (err) {
      zeige(fehlerText(err))
    } finally {
      knopf.disabled = false
    }
  })
  // ---------- Notenbuch-Passwort einmal je Gerät (gemeinsamer Schlüsselbund, gemeinsam/schluesselbund.js) ----------
  const SB = window.LehrraumSchluessel
  const passwortDialog = $('passwort-dialog')
  let passwortSitzung = null
  /** Direkt nach der Anmeldung: gibt es schon Notenbuch oder Klassen, aber noch keinen Bund, einmal fragen. */
  async function passwortNoetig(sitzung) {
    if (!SB || !DB || !sitzung || (await SB.laden())) return false
    try {
      const t = sitzung.access_token
      // Nichts davon da: Das Passwort wird erst in Tafel oder Notenbuch festgelegt
      return !!((await DB.tresor('namen', t)) || (await DB.tresor('klassen', t)) || (await DB.tresor('notenbuch', t)))
    } catch {
      return null // ohne Verbindung nicht fragen – Tafel und Notenbuch fragen dann selbst
    }
  }
  async function fragePasswort(sitzung) {
    if (!(await passwortNoetig(sitzung)) || passwortDialog.open || !lehrkraft) return
    passwortSitzung = sitzung
    $('passwort-feld').value = ''
    $('passwort-fehler').hidden = true
    passwortDialog.showModal()
    $('passwort-feld').focus()
  }
  $('passwort-spaeter').addEventListener('click', () => passwortDialog.close())
  $('passwort-form').addEventListener('submit', async (e) => {
    e.preventDefault()
    const feld = $('passwort-feld')
    const fehler = $('passwort-fehler')
    const zeige = (text) => {
      fehler.textContent = text
      fehler.hidden = !text
    }
    if (!feld.value) return zeige('Bitte das Passwort eingeben.')
    const knopf = $('passwort-senden')
    knopf.disabled = true
    zeige('Wird geprüft …')
    try {
      const t = passwortSitzung && passwortSitzung.access_token
      const erg = await SB.entsperre(feld.value, (art) => DB.tresor(art, t))
      if (erg === 'falsch') return zeige('Das Passwort passt nicht zum Notenbuch.')
      feld.value = ''
      passwortDialog.close()
      stundenplanLaden = null // jetzt gibt es den Schlüsselbund: Stundenplan und Klassen laden
      holeKlassen()
      void zeichneKlassen()
    } catch {
      zeige('Keine Verbindung zum Server.')
    } finally {
      knopf.disabled = false
    }
  })

  // Abmelden: Die Tafel-App sichert Klassen und Tafeln, nimmt sie von diesem Gerät und meldet überall ab (#/abmelden),
  // danach geht es hierher zurück. Ist sie nicht erreichbar, wird hier abgemeldet; die Klassen bleiben dann in ihrem
  // Speicher liegen, den nur dieses Konto wieder öffnet (gemeinsam/konto.js).
  $('abmelde-knopf').addEventListener('click', async () => {
    $('abmelde-knopf').disabled = true
    try {
      const abbruch = new AbortController()
      const uhr = setTimeout(() => abbruch.abort(), 5000)
      const r = await fetch('/Lehrraum/', { cache: 'reload', signal: abbruch.signal }) // nie eine ältere Fassung aus dem Zwischenspeicher
      clearTimeout(uhr)
      if (!r.ok) throw new Error('Fehler ' + r.status)
      if (DB) DB.abmelden()
      location.href = '/Lehrraum/#/abmelden'
    } catch {
      hierAbmelden()
    } finally {
      $('abmelde-knopf').disabled = false
    }
  })
  function hierAbmelden() {
    if (SB) void SB.loeschen() // Schlüsselbund weg: Tafel und „Meine Klassen“ fragen wieder nach dem Passwort
    if (DB) DB.abmelden()
    try {
      localStorage.removeItem(GEMEINSAM) // meldet auch bei Quizzo, Klassenfunk und der Tafel ab
    } catch {
      /* egal */
    }
    setzeRolle(null)
  }
  // In einem anderen Tab an-, ab- oder umgemeldet
  let konto = window.LehrraumKonto ? window.LehrraumKonto.jetzt() : null
  const kontoPruefen = () => {
    if (!window.LehrraumKonto || !DB) return
    const neu = window.LehrraumKonto.jetzt()
    if (neu === konto) return
    konto = neu
    if (passwortDialog.open) passwortDialog.close()
    DB.abmelden() // eine eigene Anmeldung dieses Tabs gilt nicht mehr
    setzeRolle(null) // nichts vom vorigen Konto stehen lassen
    if (neu) DB.sitzung().then(setzeRolle, () => setzeRolle(null))
  }
  window.addEventListener('storage', kontoPruefen)
  window.addEventListener('pageshow', kontoPruefen)
  document.addEventListener('visibilitychange', kontoPruefen)

  // ---------- Start: erst die schlanke Fassung, dann nachsehen, ob jemand angemeldet ist ----------
  setzeRolle(null)
  try {
    // Abgemeldet (auch in Quizzo, Klassenfunk, Tafel oder Notenbuch): dann gehört auch der Schlüsselbund weg
    if (SB && localStorage.getItem(GEMEINSAM) === null) void SB.loeschen()
  } catch {
    /* egal */
  }
  if (DB) DB.sitzung().then(setzeRolle, () => setzeRolle(null))
})()
