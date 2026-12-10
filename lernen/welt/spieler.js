/* Lernwelten – gemeinsamer Spieler.
   Eine Lernwelt ist reine Daten (window.LERNWELT aus <ordner>/welt.js); dieser Spieler zeichnet Karte, Rucksack,
   Orte mit ihren Schritten und das Forschertagebuch. Konzept: docs/KONZEPT-LERNWELTEN.md.

   Fortschritt (erledigte Orte und Schritte, Tagebuch) liegt nur im localStorage dieses Geräts
   („lernwelt-<id>“), ohne Namen, und wird nie gesendet. Der Fortschrittscode enthält nur die erledigten Orte.
   Lösungen stehen in welt.js im Quelltext: Sichtschutz, kein Schutz – keine Klausurinhalte in eine Welt.

   Braucht: gemeinsam/symbole.js, lernen/lehrkraft.js (window.LehrkraftAngemeldet), welt/welt.css.
   Inhalte in welt.js sind eigene, geprüfte Texte des Repos und dürfen einfaches HTML enthalten. */
;(function () {
  'use strict'

  const W = window.LERNWELT
  const wurzel = document.getElementById('welt')
  if (!W || !wurzel) return

  const SVG = 'http://www.w3.org/2000/svg'
  const SPEICHER = 'lernwelt-' + W.id
  const orte = W.orte
  const ortNach = Object.fromEntries(orte.map((o) => [o.id, o]))
  const faehigkeitNach = Object.fromEntries((W.faehigkeiten || []).map((f) => [f.id, f]))
  const lehrkraft = !!window.LehrkraftAngemeldet
  let loesungenZeigen = false
  let alleOffen = false

  /* ---------- Hilfen ---------- */
  function el(tag, attr, ...kinder) {
    const e = document.createElement(tag)
    for (const [k, v] of Object.entries(attr || {})) {
      if (v == null || v === false) continue
      if (k === 'class') e.className = v
      else if (k === 'html') e.innerHTML = v
      else if (k === 'text') e.textContent = v
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
      else e.setAttribute(k, v === true ? '' : v)
    }
    for (const k of kinder.flat()) if (k != null && k !== false) e.append(k)
    return e
  }
  const EIGENE_SYMBOLE = {
    haken: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    schloss: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    rucksack:
      '<path d="M7 8a5 5 0 0 1 10 0v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M10 4.5V3h4v1.5"/><path d="M7 13h10"/><path d="M11 13v2h2v-2"/>',
    karte: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
    licht: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    stift: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    drucken: '<path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    rede: '<path d="M4 5h16v11H9l-5 4z"/>',
    neu: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>',
    'w-sonne': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    'w-haus': '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    'w-netz': '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><circle cx="12" cy="13" r="2"/><path d="M12 7.5V11M10.5 14.5l-4 2M13.5 14.5l4 2M7.5 18h9"/>',
    'w-turm': '<path d="M9 21l2-17h2l2 17"/><path d="M8 9h8M7 15h10"/><path d="M9 4h6"/><path d="M5 3c-1 1.5-1 3.5 0 5M19 3c1 1.5 1 3.5 0 5"/>',
    'w-maus': '<path d="M4 15c0-4 3.5-7 8-7s7 3 7 6c0 1.5-1 2-2 2H6c-1.2 0-2-.5-2-1z"/><circle cx="9" cy="8" r="2.5"/><path d="M19 15c2 0 3 1.5 2 3.5"/><circle cx="7" cy="12.5" r=".5"/>',
  }
  const ohne = (...k) => k.filter((x) => x != null && x !== false)
  function sym(name) {
    if (EIGENE_SYMBOLE[name]) {
      const s = document.createElementNS(SVG, 'svg')
      s.setAttribute('viewBox', '0 0 24 24')
      s.setAttribute('class', 'symbol')
      s.setAttribute('fill', 'none')
      s.setAttribute('stroke', 'currentColor')
      s.setAttribute('stroke-width', '2')
      s.setAttribute('stroke-linecap', 'round')
      s.setAttribute('stroke-linejoin', 'round')
      s.setAttribute('aria-hidden', 'true')
      s.innerHTML = EIGENE_SYMBOLE[name]
      return s
    }
    return window.LehrraumSymbol ? window.LehrraumSymbol(name) : null
  }
  function svgEl(tag, attr) {
    const e = document.createElementNS(SVG, tag)
    for (const [k, v] of Object.entries(attr || {})) e.setAttribute(k, v)
    return e
  }
  const zahlLesen = (t) => parseFloat(String(t).trim().replace(/\s/g, '').replace(',', '.'))
  const zahlText = (z) => String(z).replace('.', ',')

  /* ---------- Fortschritt ---------- */
  function leer() {
    return { fertig: {}, schritt: {}, tagebuch: {}, fehler: {} }
  }
  function laden() {
    try {
      const z = JSON.parse(localStorage.getItem(SPEICHER) || 'null')
      if (z && typeof z === 'object') return Object.assign(leer(), z)
    } catch {
      /* gesperrter Speicher: ohne Speichern spielen */
    }
    return leer()
  }
  let zustand = laden()
  function speichern() {
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(zustand))
    } catch {
      /* ohne Speicher geht der Fortschritt beim Schließen verloren */
    }
  }

  /** Fähigkeiten und Abzeichen ergeben sich aus den erledigten Orten */
  function besitz() {
    const s = new Set()
    for (const o of orte) if (zustand.fertig[o.id]) for (const f of o.gibt || []) s.add(f)
    return s
  }
  const hat = (f) => besitz().has(f)
  const offen = (o) => alleOffen || (o.braucht || []).every(hat)
  const fehlend = (o) => (o.braucht || []).filter((f) => !hat(f))
  /** Wo gibt es diese Fähigkeit? */
  const quelleVon = (f) => orte.filter((o) => (o.gibt || []).includes(f)).map((o) => o.name)

  /* Fortschrittscode: erledigte Orte als Bitmaske, Basis 32, mit Prüfzeichen */
  const ZEICHEN = '0123456789ABCDEFGHJKLMNPQRSTUVWX'
  function code() {
    let maske = 0
    orte.forEach((o, i) => {
      if (zustand.fertig[o.id]) maske |= 1 << i
    })
    let t = ''
    let m = maske
    do {
      t = ZEICHEN[m % 32] + t
      m = Math.floor(m / 32)
    } while (m > 0)
    const pruef = ZEICHEN[[...t].reduce((s, c, i) => s + ZEICHEN.indexOf(c) * (i + 3), 7) % 32]
    return `${W.kurz}-${t}${pruef}`
  }
  function codeLesen(text) {
    const t = String(text).toUpperCase().replace(/\s/g, '').replace(/O/g, '0').replace(/I/g, '1')
    const m = t.match(/^([A-Z]+)-([0-9A-X]+)$/)
    if (!m || m[1] !== W.kurz) return null
    const rumpf = m[2].slice(0, -1)
    const pruef = m[2].slice(-1)
    if (!rumpf || [...rumpf].some((c) => ZEICHEN.indexOf(c) < 0)) return null
    if (ZEICHEN[[...rumpf].reduce((s, c, i) => s + ZEICHEN.indexOf(c) * (i + 3), 7) % 32] !== pruef) return null
    let maske = 0
    for (const c of rumpf) maske = maske * 32 + ZEICHEN.indexOf(c)
    const fertig = {}
    orte.forEach((o, i) => {
      if (maske & (1 << i)) fertig[o.id] = true
    })
    return fertig
  }

  /* ---------- Ansichten ---------- */
  const hauptbereich = el('div')
  wurzel.append(hauptbereich)

  function ansicht() {
    const h = decodeURIComponent(location.hash.slice(1))
    if (h.startsWith('ort=') && ortNach[h.slice(4)]) return zeigeOrt(ortNach[h.slice(4)])
    if (h === 'gutachten') return zeigeGutachten()
    zeigeUebersicht()
  }
  window.addEventListener('hashchange', () => {
    ansicht()
    window.scrollTo(0, 0)
  })
  function geheZu(hash) {
    if (location.hash === '#' + hash || (!hash && !location.hash)) ansicht()
    else location.hash = hash
  }

  function lehrkraftLeiste() {
    if (!lehrkraft) return null
    return el(
      'div',
      { class: 'lehrkraft-leiste' },
      el('strong', { text: 'Für Lehrkräfte:' }),
      el('button', {
        class: 'w-knopf klein zweit',
        type: 'button',
        text: loesungenZeigen ? 'Lösungen ausblenden' : 'Lösungen zeigen',
        onclick: () => {
          loesungenZeigen = !loesungenZeigen
          ansicht()
        },
      }),
      el('button', {
        class: 'w-knopf klein zweit',
        type: 'button',
        text: alleOffen ? 'Sperren wieder beachten' : 'Alle Orte öffnen (Vorschau)',
        onclick: () => {
          alleOffen = !alleOffen
          ansicht()
        },
      }),
      W.lehrkraft ? el('span', { html: W.lehrkraft }) : null
    )
  }

  /* ----- Übersicht mit Karte ----- */
  function zeigeUebersicht() {
    document.title = W.titel
    const b = besitz()
    const kern = orte.filter((o) => !o.art || o.art === 'kern' || o.art === 'finale')
    const erledigt = kern.filter((o) => zustand.fertig[o.id]).length

    const rucksack = el('div', { class: 'rucksack-liste' })
    for (const f of W.faehigkeiten || [])
      if (b.has(f.id)) rucksack.append(el('span', { class: 'w-chip ' + (f.abzeichen ? 'abzeichen' : 'faehigkeit'), title: f.text }, sym(f.abzeichen ? 'pokal' : 'schluessel'), f.name))
    if (!rucksack.children.length) rucksack.append(el('p', { class: 'rucksack-leer', text: 'Noch leer. Fähigkeiten bekommst du, wenn du einen Ort meisterst.' }))

    const naechster = orte.find((o) => (o.art || 'kern') === 'kern' && !zustand.fertig[o.id] && offen(o))
    hauptbereich.replaceChildren(
      ...ohne(
      el(
        'header',
        { class: 'welt-kopf' },
        el('p', { class: 'pfad', text: W.untertitel || 'Lernwelt' }),
        el('h2', { text: W.titel }),
        el('p', { class: 'leitfrage', html: '<strong>Leitfrage:</strong> ' + W.leitfrage })
      ),
      lehrkraftLeiste(),
      el(
        'div',
        { class: 'welt-uebersicht' },
        el('div', {}, el('div', { class: 'w-karte weltkarte' }, karte()), el('div', { class: 'welt-handyliste' }, ortliste())),
        el(
          'aside',
          { class: 'welt-seite' },
          el(
            'div',
            { class: 'w-karte' },
            el('p', { class: 'w-kleintitel', text: 'Fortschritt' }),
            el('div', { class: 'fortschritt-balken', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': kern.length, 'aria-valuenow': erledigt }, el('span', { style: `width:${(100 * erledigt) / kern.length}%` })),
            el('p', { class: 'fortschritt-text', text: `${erledigt} von ${kern.length} Hauptorten erledigt` }),
            naechster
              ? el('div', { class: 'w-knopfzeile' }, el('a', { class: 'w-knopf', href: '#ort=' + naechster.id }, zustand.fertig[orte[0].id] ? 'Weiter: ' + naechster.name : 'Starten'))
              : null
          ),
          el('div', { class: 'w-karte' }, el('p', { class: 'w-kleintitel', text: 'Rucksack' }), rucksack),
          el(
            'div',
            { class: 'w-karte' },
            el('p', { class: 'w-kleintitel', text: 'Forschertagebuch' }),
            el('p', { class: 'rucksack-leer', text: 'Deine Notizen von allen Orten – am Ende dein Gutachten.' }),
            el(
              'div',
              { class: 'w-knopfzeile' },
              el('a', { class: 'w-knopf zweit klein', href: '#gutachten' }, sym('stift'), 'Tagebuch ansehen'),
              el('button', { class: 'w-knopf leise klein', type: 'button', onclick: fortschrittFenster, text: 'Fortschrittscode' }),
              el('button', { class: 'w-knopf leise klein', type: 'button', onclick: neuBeginnenFenster }, sym('neu'), 'Neu beginnen')
            )
          )
        )
      ),
      fuss()
      )
    )
  }

  function ortStatus(o) {
    if (zustand.fertig[o.id]) return 'fertig'
    return offen(o) ? 'offen' : 'gesperrt'
  }
  function sperrText(o) {
    return fehlend(o)
      .map((f) => `„${faehigkeitNach[f]?.name || f}“ (gibt es: ${quelleVon(f).join(' oder ')})`)
      .join(' und ')
  }

  function karte() {
    const svg = svgEl('svg', { viewBox: '0 0 1000 620', role: 'group', 'aria-label': 'Karte der Lernwelt' })
    svg.append(svgEl('rect', { class: 'wk-grund', x: 0, y: 0, width: 1000, height: 620, rx: 24 }))
    for (const [x, y, r] of W.karte?.baeume || []) svg.append(svgEl('circle', { class: 'wk-baum', cx: x, cy: y, r }))
    for (const s of W.karte?.seen || []) svg.append(svgEl('ellipse', { class: 'wk-see', cx: s[0], cy: s[1], rx: s[2], ry: s[3] }))
    for (const [a, z] of W.karte?.wege || []) {
      const A = ortNach[a].pos
      const Z = ortNach[z].pos
      const frei = zustand.fertig[a] || zustand.fertig[z]
      const mx = (A[0] + Z[0]) / 2 + (A[1] - Z[1]) * 0.12
      const my = (A[1] + Z[1]) / 2 + (Z[0] - A[0]) * 0.12
      svg.append(svgEl('path', { class: 'wk-weg' + (frei ? ' frei' : ''), d: `M${A[0]} ${A[1]} Q${mx} ${my} ${Z[0]} ${Z[1]}` }))
    }
    for (const o of orte) {
      const st = ortStatus(o)
      const art = o.art || 'kern'
      const g = svgEl('g', {
        class: `wk-ort ${st} ${art === 'neben' ? 'neben' : ''} ${art === 'hilfe' ? 'hilfe' : ''}`,
        tabindex: 0,
        role: 'link',
        transform: `translate(${o.pos[0]} ${o.pos[1]})`,
        'aria-label': `${o.name}, ${o.methode}${st === 'fertig' ? ', erledigt' : st === 'gesperrt' ? ', gesperrt' : ''}`,
      })
      const titel = svgEl('title', {})
      titel.textContent = st === 'gesperrt' ? `${o.name} – braucht ${sperrText(o)}` : `${o.name} – ${o.methode}`
      g.append(titel, svgEl('circle', { class: 'wk-kreis', r: 34 }))
      const s = sym(o.symbol || 'blatt')
      if (s) {
        s.setAttribute('class', 'wk-symbol')
        s.setAttribute('x', -18)
        s.setAttribute('y', -18)
        s.setAttribute('width', 36)
        s.setAttribute('height', 36)
        g.append(s)
      }
      if (st !== 'offen') {
        g.append(svgEl('circle', { class: st === 'fertig' ? 'wk-haken' : 'wk-schloss', cx: 26, cy: -26, r: 14 }))
        const z = sym(st === 'fertig' ? 'haken' : 'schloss')
        z.setAttribute('class', 'wk-zeichen')
        z.setAttribute('x', 17)
        z.setAttribute('y', -35)
        z.setAttribute('width', 18)
        z.setAttribute('height', 18)
        g.append(z)
      }
      const name = svgEl('text', { class: 'wk-name', y: 62 })
      name.textContent = o.name
      const methode = svgEl('text', { class: 'wk-art', y: 84 })
      methode.textContent = art === 'neben' ? 'Nebenauftrag' : art === 'hilfe' ? 'Hilfe' : art === 'finale' ? 'Finale' : o.methode
      g.append(name, methode)
      const oeffnen = () => geheZu('ort=' + o.id)
      g.addEventListener('click', oeffnen)
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          oeffnen()
        }
      })
      svg.append(g)
    }
    return svg
  }

  function ortliste() {
    const ul = el('ul', { class: 'ortliste' })
    for (const o of orte) {
      const st = ortStatus(o)
      const art = o.art || 'kern'
      ul.append(
        el(
          'li',
          {},
          el(
            'button',
            { type: 'button', class: st, onclick: () => geheZu('ort=' + o.id) },
            el('span', { class: 'ol-symbol' }, sym(st === 'fertig' ? 'haken' : st === 'gesperrt' ? 'schloss' : o.symbol || 'blatt')),
            el('span', {}, el('span', { class: 'ol-name', text: o.name }), el('span', { class: 'ol-text', text: st === 'gesperrt' ? 'Braucht ' + sperrText(o) : o.methode })),
            el('span', { class: 'ol-status', text: art === 'neben' ? 'Neben' : art === 'hilfe' ? 'Hilfe' : art === 'finale' ? 'Finale' : '' })
          )
        )
      )
    }
    return ul
  }

  function fuss() {
    return el('footer', { class: 'w-fuss', html: 'Lernwelt · Gymnasium Bruchhausen-Vilsen · Dein Fortschritt bleibt nur auf diesem Gerät.' })
  }

  /* ----- Fortschrittscode ----- */
  function fortschrittFenster() {
    const eingabe = el('input', { class: 'w-eingabe', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Fortschrittscode eingeben', placeholder: W.kurz + '-…' })
    const meldung = el('p', { class: 'rueckmeldung', hidden: true })
    const d = el(
      'dialog',
      { class: 'w-fenster', 'aria-label': 'Fortschrittscode' },
      el('h2', { text: 'Fortschrittscode' }),
      el('p', { text: 'Mit diesem Code machst du auf einem anderen Gerät weiter. Er enthält nur die erledigten Orte, nicht dein Tagebuch.' }),
      el('div', { class: 'code-anzeige', text: code() }),
      el('p', { class: 'w-kleintitel', text: 'Code von einem anderen Gerät übernehmen' }),
      el('div', { class: 'zahl-zeile' }, eingabe, el('button', {
        class: 'w-knopf',
        type: 'button',
        text: 'Übernehmen',
        onclick: () => {
          const fertig = codeLesen(eingabe.value)
          meldung.hidden = false
          if (!fertig) {
            meldung.className = 'rueckmeldung falsch'
            meldung.textContent = 'Dieser Code passt nicht zu dieser Lernwelt. Bitte genau abschreiben.'
            return
          }
          zustand.fertig = fertig
          zustand.schritt = {}
          speichern()
          meldung.className = 'rueckmeldung richtig'
          meldung.textContent = 'Übernommen. Die erledigten Orte sind wiederhergestellt.'
          ansicht()
        },
      })),
      meldung,
      el('div', { class: 'w-knopfzeile' }, el('button', { class: 'w-knopf zweit', type: 'button', text: 'Schließen', onclick: () => d.close() }))
    )
    d.addEventListener('close', () => d.remove())
    document.body.append(d)
    d.showModal()
  }

  /* ----- Fortschritt zurücksetzen ----- */
  /** Kleines Bestätigungsfenster; knoepfe: [{ text, klasse, aktion }] – „Abbrechen“ kommt immer dazu */
  function bestaetigen(titel, absaetze, knoepfe) {
    const d = el(
      'dialog',
      { class: 'w-fenster', 'aria-label': titel },
      el('h2', { text: titel }),
      ...absaetze.map((t) => el('p', { html: t })),
      el(
        'div',
        { class: 'w-knopfzeile' },
        ...knoepfe.map((k) =>
          el('button', {
            class: 'w-knopf ' + (k.klasse || ''),
            type: 'button',
            text: k.text,
            onclick: () => {
              d.close()
              k.aktion()
            },
          })
        ),
        el('button', { class: 'w-knopf leise', type: 'button', text: 'Abbrechen', onclick: () => d.close() })
      )
    )
    d.addEventListener('close', () => d.remove())
    document.body.append(d)
    d.showModal()
  }

  function neuBeginnenFenster() {
    const eintraege = Object.values(zustand.tagebuch).filter((t) => String(t).trim()).length
    bestaetigen(
      'Neu beginnen',
      [
        'Alle Orte werden wieder verschlossen bzw. unerledigt, der Rucksack wird geleert. Du startest am Anfang der Karte.',
        eintraege
          ? `Dein Forschertagebuch hat <strong>${eintraege} ${eintraege === 1 ? 'Eintrag' : 'Einträge'}</strong>. Du kannst es behalten (deine Texte stehen dann schon in den Feldern) oder mitlöschen – zum Beispiel, wenn nach dir jemand anderes an diesem Gerät arbeitet. Sichere es vorher über „Tagebuch ansehen“ als PDF, wenn du es noch brauchst.`
          : 'Dein Forschertagebuch ist noch leer.',
        'Das lässt sich nicht rückgängig machen. Nur ein vorher notierter Fortschrittscode stellt die erledigten Orte wieder her.',
      ],
      [
        eintraege ? { text: 'Neu beginnen, Tagebuch behalten', klasse: 'zweit', aktion: () => zuruecksetzen(false) } : null,
        { text: eintraege ? 'Alles löschen, auch das Tagebuch' : 'Neu beginnen', klasse: 'gefahr', aktion: () => zuruecksetzen(true) },
      ].filter(Boolean)
    )
  }

  function zuruecksetzen(mitTagebuch) {
    const tagebuch = mitTagebuch ? {} : zustand.tagebuch
    zustand = leer()
    zustand.tagebuch = tagebuch
    if (mitTagebuch) {
      try {
        localStorage.removeItem(SPEICHER)
      } catch {
        /* gesperrter Speicher: nichts zu löschen */
      }
    } else speichern()
    geheZu('')
    window.scrollTo(0, 0)
  }

  /** Einen erledigten Ort noch einmal durchlaufen; Tagebuch und andere Orte bleiben */
  function ortNeuFenster(o) {
    bestaetigen(
      o.name + ' wiederholen',
      [
        'Du durchläufst diesen Ort noch einmal von vorn. Deine Tagebuch-Einträge bleiben erhalten, ebenso alle anderen erledigten Orte.',
        (o.gibt || []).length ? 'Bis du den Ort erneut schaffst, fehlt die Fähigkeit von hier im Rucksack. Orte, die du damit schon erledigt hast, bleiben erledigt.' : '',
      ].filter(Boolean),
      [
        {
          text: 'Ort wiederholen',
          aktion: () => {
            delete zustand.fertig[o.id]
            delete zustand.schritt[o.id]
            for (const k of Object.keys(zustand.fehler)) if (k.startsWith(o.id + ':')) delete zustand.fehler[k]
            speichern()
            zeigeOrt(o)
            window.scrollTo(0, 0)
          },
        },
      ]
    )
  }

  /* ----- Ein Ort ----- */
  function zeigeOrt(o) {
    document.title = o.name + ' – ' + W.titel
    const zurKarte = el('a', { class: 'w-knopf zweit klein', href: '#' }, sym('karte'), 'Zur Karte')
    const kopf = el(
      'div',
      { class: 'ort-kopf' },
      el('div', {}, el('h2', { text: o.name }), el('p', { class: 'ort-art', text: o.methode })),
      zurKarte
    )
    const bereich = el('div', { class: 'ort-ansicht' }, lehrkraftLeiste(), kopf)
    hauptbereich.replaceChildren(bereich, fuss())

    if (!offen(o) && !zustand.fertig[o.id]) {
      bereich.append(
        el(
          'div',
          { class: 'w-karte schritt' },
          el('h3', {}, 'Noch verschlossen'),
          el('p', { html: o.sperre || 'Hier kommst du noch nicht weiter.' }),
          el('p', { text: 'Dir fehlt: ' + sperrText(o) + '.' }),
          el('div', { class: 'w-knopfzeile' }, el('a', { class: 'w-knopf', href: '#' }, 'Zurück zur Karte'))
        )
      )
      return
    }

    const liste = el('div', { class: 'schritte' })
    bereich.append(liste)
    const schritte = o.schritte.filter((s) => !s.braucht || s.braucht.every(hat) || alleOffen)
    const aktuell = zustand.fertig[o.id] ? schritte.length : Math.min(zustand.schritt[o.id] || 0, schritte.length)

    schritte.forEach((s, i) => {
      if (i > aktuell) return
      const schluessel = o.id + ':' + o.schritte.indexOf(s)
      if (i < aktuell) {
        const d = el('details', { class: 'schritt-erledigt' }, el('summary', {}, sym('haken'), s.titel || kurzTitel(s)))
        const k = el('div', { class: 'w-karte schritt' })
        zeichneSchritt(k, s, schluessel, null, true)
        d.append(k)
        liste.append(d)
        return
      }
      const k = el('div', { class: 'w-karte schritt' })
      liste.append(k)
      zeichneSchritt(k, s, schluessel, () => {
        zustand.schritt[o.id] = i + 1
        if (i + 1 >= schritte.length) zustand.fertig[o.id] = true
        speichern()
        if (zustand.fertig[o.id]) zeigeBelohnung(o)
        else {
          zeigeOrt(o)
          const karten = document.querySelectorAll('.schritte > .w-karte')
          karten[karten.length - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
    })
    if (zustand.fertig[o.id]) liste.append(belohnungKarte(o, false))
  }

  function kurzTitel(s) {
    if (s.kurz) return s.kurz
    const frage = (s.frage || '').replace(/<[^>]+>/g, '')
    if (frage) return frage.length > 80 ? frage.slice(0, 78) + ' …' : frage
    return { text: 'Gelesen', tagebuch: 'Tagebuch-Eintrag', begruendung: 'Begründung', labor: 'Labor', streit: 'Streitgespräch' }[s.typ] || 'Aufgabe gelöst'
  }

  function zeigeBelohnung(o) {
    zeigeOrt(o)
    const b = document.querySelector('.belohnung')
    if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  function belohnungKarte(o) {
    const neu = (o.gibt || []).map((f) => faehigkeitNach[f]).filter(Boolean)
    const k = el(
      'div',
      { class: 'w-karte belohnung', role: 'status' },
      el('div', { class: 'belohnung-symbol' }, sym(o.art === 'finale' ? 'pokal' : 'haken')),
      el('h3', { text: o.abschlussTitel || (o.art === 'finale' ? 'Geschafft – das Gutachten ist fertig!' : o.name + ' gemeistert') })
    )
    if (o.abschluss) k.append(el('p', { class: 'faehigkeit-text', html: o.abschluss }))
    if (neu.length) {
      k.append(el('p', { class: 'faehigkeit-text', text: 'Neu in deinem Rucksack:' }))
      k.append(el('div', { class: 'rucksack-liste' }, neu.map((f) => el('span', { class: 'w-chip ' + (f.abzeichen ? 'abzeichen' : 'faehigkeit') }, sym(f.abzeichen ? 'pokal' : 'schluessel'), f.name))))
      for (const f of neu) k.append(el('p', { class: 'faehigkeit-text', text: f.text }))
      const jetztOffen = orte.filter((x) => !zustand.fertig[x.id] && (x.braucht || []).some((b) => (o.gibt || []).includes(b)) && offen(x))
      if (jetztOffen.length) k.append(el('p', { class: 'faehigkeit-text', html: '<strong>Jetzt offen:</strong> ' + jetztOffen.map((x) => x.name).join(', ') }))
    }
    k.append(
      el(
        'div',
        { class: 'w-knopfzeile' },
        o.art === 'finale' ? el('a', { class: 'w-knopf', href: '#gutachten' }, sym('drucken'), 'Gutachten ansehen') : el('a', { class: 'w-knopf', href: '#' }, sym('karte'), 'Zur Karte'),
        o.art === 'finale' ? el('a', { class: 'w-knopf zweit', href: '#' }, 'Zur Karte') : null,
        el('button', { class: 'w-knopf leise', type: 'button', onclick: () => ortNeuFenster(o) }, sym('neu'), 'Ort wiederholen')
      )
    )
    return k
  }

  /* ---------- Bausteine (Inhalt) ---------- */
  function bloecke(liste) {
    const frag = document.createDocumentFragment()
    for (const b of liste || []) frag.append(block(b))
    return frag
  }
  function block(b) {
    if (typeof b === 'string') return el('p', { html: b })
    switch (b.art) {
      case 'figur':
        return el(
          'div',
          { class: 'figur' },
          el('span', { class: 'figur-bild', 'aria-hidden': 'true', text: (b.name || '?').slice(0, 1) }),
          el('div', { class: 'figur-rede' }, el('span', { class: 'figur-name', text: b.name }), el('span', { html: b.text }))
        )
      case 'merke':
        return el('p', { class: 'merke', html: b.text })
      case 'formel':
        return el('p', { class: 'formel', html: b.text })
      case 'tabelle':
        return tabelle(b)
      case 'diagramm':
        return diagramm(b)
      case 'liste':
        return el('ul', {}, b.punkte.map((p) => el('li', { html: p })))
      default:
        return el('p', { html: b.text || '' })
    }
  }
  function tabelle(b) {
    const istZahl = (v) => typeof v === 'number'
    const t = el(
      'table',
      { class: 'w-tabelle' },
      b.titel ? el('caption', { class: 'w-kleintitel', text: b.titel }) : null,
      el('thead', {}, el('tr', {}, b.kopf.map((k, i) => el('th', { scope: 'col', class: i > 0 && b.zeilen.every((z) => istZahl(z[i])) ? 'zahl' : null, html: k })))),
      el('tbody', {}, b.zeilen.map((z) => el('tr', {}, z.map((v, i) => el(i === 0 ? 'th' : 'td', { scope: i === 0 ? 'row' : null, class: istZahl(v) ? 'zahl' : null, html: istZahl(v) ? zahlText(v) : v })))))
    )
    return el('div', {}, el('div', { class: 'w-tabelle-rahmen' }, t), b.quelle ? el('p', { class: 'w-quelle', text: b.quelle }) : null)
  }
  function diagramm(b) {
    const B = 640
    const H = 330
    const L = 64
    const R = 16
    const O = 28
    const U = 56
    const xs = b.x.werte
    const xmin = b.x.min ?? Math.min(...xs)
    const xmax = b.x.max ?? Math.max(...xs)
    const ymin = b.y.min
    const ymax = b.y.max
    const px = (x) => L + ((x - xmin) / (xmax - xmin)) * (B - L - R)
    const py = (y) => O + (1 - (y - ymin) / (ymax - ymin)) * (H - O - U)
    const svg = svgEl('svg', { viewBox: `0 0 ${B} ${H}`, role: 'img', 'aria-label': b.titel || 'Diagramm' })
    const text = (cls, x, y, t, anker) => {
      const e = svgEl('text', { class: cls, x, y, 'text-anchor': anker || 'middle' })
      e.textContent = t
      return e
    }
    for (const t of b.y.striche) {
      svg.append(svgEl('line', { class: t === 0 && ymin < 0 ? 'wd-null' : 'wd-gitter', x1: L, x2: B - R, y1: py(t), y2: py(t) }))
      svg.append(text('wd-text', L - 8, py(t) + 4, zahlText(t), 'end'))
    }
    for (const t of b.x.striche || xs) svg.append(text('wd-text', px(t), H - U + 20, b.x.format ? b.x.format(t) : zahlText(t)))
    svg.append(svgEl('line', { class: 'wd-achse', x1: L, x2: L, y1: O, y2: H - U }))
    svg.append(svgEl('line', { class: 'wd-achse', x1: L, x2: B - R, y1: H - U, y2: H - U }))
    svg.append(text('wd-titel', (L + B - R) / 2, H - 10, b.x.titel))
    const yt = text('wd-titel', 14, (O + H - U) / 2, b.y.titel)
    yt.setAttribute('transform', `rotate(-90 14 ${(O + H - U) / 2})`)
    svg.append(yt)
    b.reihen.forEach((r, i) => {
      const punkte = r.werte.map((y, j) => [px(xs[j]), py(y)]).filter((p, j) => r.werte[j] != null)
      svg.append(svgEl('path', { class: `wd-linie wd-farbe-${i}`, d: 'M' + punkte.map((p) => p.join(' ')).join(' L') }))
      for (const p of punkte) svg.append(svgEl('circle', { class: `wd-punkt wd-farbe-${i}`, cx: p[0], cy: p[1], r: 4 }))
    })
    return el(
      'figure',
      { class: 'w-diagramm' },
      b.titel ? el('figcaption', { class: 'w-kleintitel', text: b.titel }) : null,
      svg,
      el('div', { class: 'wd-legende' }, b.reihen.map((r, i) => el('span', { class: 'wd-l-' + i, text: r.name }))),
      b.quelle ? el('p', { class: 'w-quelle', text: b.quelle }) : null
    )
  }

  /* ---------- Schritte (Aufgaben) ---------- */
  function zeichneSchritt(k, s, schluessel, fertig, erledigt) {
    if (s.titel) k.append(el('h3', { text: s.titel }))
    k.append(bloecke(s.inhalt))
    const typ = TYPEN[s.typ]
    if (!typ) {
      k.append(el('p', { text: 'Unbekannter Aufgabentyp: ' + s.typ }))
      return
    }
    typ(k, s, {
      schluessel,
      erledigt,
      fertig: () => fertig && fertig(),
      fehler: () => fehlversuch(k, s, schluessel),
    })
    if (s.loesung && loesungenZeigen) k.append(el('div', { class: 'loesung', html: '<strong>Lösung:</strong> ' + s.loesung }))
    if (!erledigt && s.hinweise && s.hinweise.length) hinweisKnopf(k, s)
  }

  function hinweisKnopf(k, s) {
    const box = el('div', { class: 'hinweise' })
    let n = 0
    const knopf = el('button', {
      class: 'w-knopf leise klein',
      type: 'button',
      onclick: () => {
        box.append(el('p', { class: 'hinweis-text', html: `<strong>${n + 1 === s.hinweise.length && s.hinweise.length > 1 ? 'Lösungsweg' : 'Tipp ' + (n + 1)}:</strong> ${s.hinweise[n]}` }))
        n++
        if (n >= s.hinweise.length) knopf.remove()
        else knopf.lastChild.textContent = n + 1 === s.hinweise.length && s.hinweise.length > 1 ? 'Lösungsweg zeigen' : 'Noch ein Tipp'
      },
    }, sym('licht'), el('span', { text: 'Tipp' }))
    k.append(el('div', { class: 'w-knopfzeile' }, knopf), box)
  }

  function fehlversuch(k, s, schluessel) {
    zustand.fehler[schluessel] = (zustand.fehler[schluessel] || 0) + 1
    speichern()
    const hilfe = orte.find((o) => o.art === 'hilfe')
    if (hilfe && zustand.fehler[schluessel] === 2 && !k.querySelector('.foerder-hinweis') && !location.hash.endsWith(hilfe.id))
      k.append(el('p', { class: 'foerder-hinweis', html: `Hängst du fest? In der <a href="#ort=${hilfe.id}">${hilfe.name}</a> kannst du die Grundlagen auffrischen. Dein Stand hier bleibt erhalten.` }))
  }

  function rueckmeldung(k, richtig, text) {
    let r = k.querySelector(':scope > .rueckmeldung')
    if (!r) {
      r = el('div', { class: 'rueckmeldung', role: 'status' })
      const tipps = k.querySelector(':scope > .w-knopfzeile')
      tipps ? k.insertBefore(r, tipps) : k.append(r)
    }
    r.className = 'rueckmeldung ' + (richtig ? 'richtig' : 'falsch')
    r.innerHTML = `<strong>${richtig ? 'Richtig.' : 'Noch nicht.'}</strong>${text ? ' ' + text : ''}`
    return r
  }
  function weiterKnopf(k, ctx, text) {
    if (ctx.erledigt) return
    const b = el('button', { class: 'w-knopf', type: 'button', onclick: () => ctx.fertig() }, text || 'Weiter', sym('weiter'))
    k.append(el('div', { class: 'w-knopfzeile' }, b))
    b.focus({ preventScroll: true })
  }
  function sperreEingaben(k) {
    k.querySelectorAll('input, select, textarea, .option, .reihe button, .pruefen').forEach((e) => (e.disabled = true))
  }

  const TYPEN = {
    /* Lesen */
    text(k, s, ctx) {
      weiterKnopf(k, ctx, s.weiter || 'Weiter')
    },

    /* Auswahl: eine richtige Antwort (Erklärung je Antwort) oder mehrere (mehrere: true) */
    auswahl(k, s, ctx) {
      if (s.frage) k.append(el('p', { class: 'frage', html: s.frage }))
      const box = el('div', { class: 'optionen' })
      k.append(box)
      if (!s.mehrere) {
        s.optionen.forEach((op) => {
          const b = el('button', { class: 'option', type: 'button', html: op.text })
          if (ctx.erledigt && op.richtig) b.classList.add('richtig')
          b.addEventListener('click', () => {
            if (op.richtig) {
              b.classList.add('richtig')
              rueckmeldung(k, true, op.erklaerung)
              sperreEingaben(k)
              weiterKnopf(k, ctx)
            } else {
              b.classList.add('falsch')
              b.disabled = true
              rueckmeldung(k, false, op.erklaerung)
              ctx.fehler()
            }
          })
          box.append(b)
        })
      } else {
        const kaesten = s.optionen.map((op) => {
          const c = el('input', { type: 'checkbox' })
          if (ctx.erledigt && op.richtig) c.checked = true
          const l = el('label', { class: 'option' }, c, el('span', { html: op.text }))
          box.append(l)
          return [op, c, l]
        })
        const pruefen = el('button', {
          class: 'w-knopf pruefen',
          type: 'button',
          text: 'Prüfen',
          onclick: () => {
            const falsche = kaesten.filter(([op, c]) => !!op.richtig !== c.checked)
            kaesten.forEach(([op, c, l]) => {
              l.classList.remove('richtig', 'falsch')
              if (c.checked) l.classList.add(op.richtig ? 'richtig' : 'falsch')
            })
            if (!falsche.length) {
              rueckmeldung(k, true, s.erklaerung)
              sperreEingaben(k)
              weiterKnopf(k, ctx)
            } else {
              const zuviel = falsche.filter(([op]) => !op.richtig)
              const text =
                zuviel.length && zuviel[0][0].erklaerung
                  ? zuviel[0][0].erklaerung
                  : `${falsche.length === 1 ? 'Eine Aussage ist' : falsche.length + ' Aussagen sind'} noch falsch eingeordnet.`
              rueckmeldung(k, false, text)
              ctx.fehler()
            }
          },
        })
        if (!ctx.erledigt) k.append(el('div', { class: 'w-knopfzeile' }, pruefen))
      }
      if (ctx.erledigt) sperreEingaben(k)
    },

    /* Zahl mit Toleranz */
    zahl(k, s, ctx) {
      if (s.frage) k.append(el('p', { class: 'frage', html: s.frage }))
      const ein = el('input', { class: 'w-eingabe', type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Ergebnis' + (s.einheit ? ' in ' + s.einheit : '') })
      const pruefen = el('button', { class: 'w-knopf pruefen', type: 'button', text: 'Prüfen' })
      k.append(el('div', { class: 'zahl-zeile' }, ein, s.einheit ? el('span', { html: s.einheit }) : null, ctx.erledigt ? null : pruefen))
      if (ctx.erledigt) {
        ein.value = zahlText(s.antwort)
        sperreEingaben(k)
        return
      }
      const pr = () => {
        const z = zahlLesen(ein.value)
        if (Number.isNaN(z)) {
          rueckmeldung(k, false, 'Bitte eine Zahl eingeben.')
          return
        }
        if (Math.abs(z - s.antwort) <= (s.toleranz ?? 0)) {
          ein.classList.remove('falsch')
          rueckmeldung(k, true, s.erklaerung)
          sperreEingaben(k)
          weiterKnopf(k, ctx)
        } else {
          ein.classList.add('falsch')
          const typisch = (s.typischeFehler || []).find((f) => Math.abs(z - f.wert) <= (s.toleranz ?? 0))
          rueckmeldung(k, false, typisch ? typisch.text : s.falsch || 'Rechne noch einmal nach – ein Tipp hilft.')
          ctx.fehler()
        }
      }
      pruefen.addEventListener('click', pr)
      ein.addEventListener('keydown', (e) => e.key === 'Enter' && pr())
    },

    /* Codeschloss */
    code(k, s, ctx) {
      if (s.frage) k.append(el('p', { class: 'frage', html: s.frage }))
      const ein = el('input', { class: 'w-eingabe code-eingabe', type: 'text', inputmode: s.nurZiffern ? 'numeric' : 'text', autocomplete: 'off', spellcheck: 'false', maxlength: String(s.antwort).length, 'aria-label': 'Code' })
      const pruefen = el('button', { class: 'w-knopf pruefen', type: 'button' }, sym('schluessel'), 'Öffnen')
      k.append(el('div', { class: 'zahl-zeile' }, ein, ctx.erledigt ? null : pruefen))
      if (ctx.erledigt) {
        ein.value = s.antwort
        sperreEingaben(k)
        return
      }
      const pr = () => {
        if (ein.value.trim().toUpperCase().replace(/\s/g, '') === String(s.antwort).toUpperCase()) {
          rueckmeldung(k, true, s.erklaerung)
          sperreEingaben(k)
          weiterKnopf(k, ctx)
        } else {
          ein.classList.add('falsch')
          rueckmeldung(k, false, s.falsch || 'Das Schloss bleibt zu. Prüfe deine Ziffern noch einmal.')
          ctx.fehler()
        }
      }
      pruefen.addEventListener('click', pr)
      ein.addEventListener('keydown', (e) => e.key === 'Enter' && pr())
      ein.addEventListener('input', () => ein.classList.remove('falsch'))
    },

    /* Reihenfolge mit Knöpfen hoch/runter (Finger, Stift, Tastatur) */
    reihenfolge(k, s, ctx) {
      if (s.frage) k.append(el('p', { class: 'frage', html: s.frage }))
      const n = s.elemente.length
      let ordnung = ctx.erledigt ? s.elemente.map((_, i) => i) : s.start || s.elemente.map((_, i) => (i * 3 + 1) % n)
      if (!ctx.erledigt && ordnung.every((v, i) => v === i)) ordnung = ordnung.slice().reverse()
      const ol = el('ol', { class: 'reihe' })
      k.append(ol)
      const zeichnen = (markieren) => {
        ol.replaceChildren(
          ...ordnung.map((idx, pos) =>
            el(
              'li',
              { class: markieren ? (idx === pos ? 'richtig' : 'falsch') : null },
              el('span', { html: s.elemente[idx] }),
              ctx.erledigt
                ? el('span')
                : el(
                    'span',
                    { class: 'schieber' },
                    el('button', { class: 'hoch', type: 'button', 'aria-label': 'Nach oben', disabled: pos === 0, onclick: () => tausch(pos, pos - 1) }, sym('zurueck')),
                    el('button', { class: 'runter', type: 'button', 'aria-label': 'Nach unten', disabled: pos === n - 1, onclick: () => tausch(pos, pos + 1) }, sym('zurueck'))
                  )
            )
          )
        )
      }
      const tausch = (a, b) => {
        ;[ordnung[a], ordnung[b]] = [ordnung[b], ordnung[a]]
        zeichnen(false)
        const knopf = ol.children[b]?.querySelector(b < a ? '.hoch' : '.runter')
        ;(knopf && !knopf.disabled ? knopf : ol.children[b]?.querySelector('button:not(:disabled)'))?.focus()
      }
      zeichnen(ctx.erledigt)
      if (ctx.erledigt) return
      k.append(
        el('div', { class: 'w-knopfzeile' }, el('button', {
          class: 'w-knopf pruefen',
          type: 'button',
          text: 'Prüfen',
          onclick: () => {
            const ok = ordnung.every((v, i) => v === i)
            zeichnen(true)
            if (ok) {
              rueckmeldung(k, true, s.erklaerung)
              sperreEingaben(k)
              ol.querySelectorAll('.schieber').forEach((x) => x.remove())
              weiterKnopf(k, ctx)
            } else {
              const richtig = ordnung.filter((v, i) => v === i).length
              rueckmeldung(k, false, `${richtig} von ${n} stehen schon an der richtigen Stelle (grün).`)
              ctx.fehler()
            }
          },
        }))
      )
    },

    /* Zuordnung: jedes Element bekommt eine Kategorie */
    zuordnung(k, s, ctx) {
      if (s.frage) k.append(el('p', { class: 'frage', html: s.frage }))
      const box = el('div', { class: 'zuordnung' })
      k.append(box)
      const zeilen = s.elemente.map((e) => {
        const sel = el('select', { class: 'w-eingabe', 'aria-label': 'Zuordnung für ' + e.text.replace(/<[^>]+>/g, '') }, el('option', { value: '', text: 'bitte wählen …' }), s.kategorien.map((kat, i) => el('option', { value: i, text: kat })))
        if (ctx.erledigt) sel.value = String(e.loesung)
        const z = el('div', { class: 'zuordnung-zeile' + (ctx.erledigt ? ' richtig' : '') }, el('span', { html: e.text }), sel)
        sel.addEventListener('change', () => z.classList.remove('richtig', 'falsch'))
        box.append(z)
        return [e, sel, z]
      })
      if (ctx.erledigt) {
        sperreEingaben(k)
        return
      }
      k.append(
        el('div', { class: 'w-knopfzeile' }, el('button', {
          class: 'w-knopf pruefen',
          type: 'button',
          text: 'Prüfen',
          onclick: () => {
            if (zeilen.some(([, sel]) => sel.value === '')) {
              rueckmeldung(k, false, 'Ordne zuerst alle Elemente zu.')
              return
            }
            let falsch = 0
            let erklaerung = ''
            for (const [e, sel, z] of zeilen) {
              const ok = Number(sel.value) === e.loesung
              z.classList.toggle('richtig', ok)
              z.classList.toggle('falsch', !ok)
              if (!ok) {
                falsch++
                if (!erklaerung && e.erklaerung) erklaerung = e.erklaerung
              }
            }
            if (!falsch) {
              rueckmeldung(k, true, s.erklaerung)
              sperreEingaben(k)
              weiterKnopf(k, ctx)
            } else {
              rueckmeldung(k, false, `${falsch} ${falsch === 1 ? 'Zuordnung ist' : 'Zuordnungen sind'} noch falsch (rot markiert).${erklaerung ? ' ' + erklaerung : ''}`)
              ctx.fehler()
            }
          },
        }))
      )
    },

    /* Streitgespräch: eine Figur behauptet, man antwortet mit dem passenden Argument */
    streit(k, s, ctx) {
      let zug = ctx.erledigt ? s.zuege.length : 0
      const verlauf = el('div')
      k.append(verlauf)
      const figur = (text) => block({ art: 'figur', name: s.figur, text })
      const ich = (text) => el('div', { class: 'figur' }, el('span', { class: 'figur-bild', text: 'Du' }), el('div', { class: 'figur-rede' }, el('span', { class: 'figur-name', text: 'Du' }), el('span', { html: text })))
      const zeichneZug = () => {
        if (zug >= s.zuege.length) {
          if (s.schluss) verlauf.append(figur(s.schluss))
          weiterKnopf(k, ctx)
          return
        }
        const z = s.zuege[zug]
        verlauf.append(figur(z.behauptung))
        const box = el('div', { class: 'optionen' })
        verlauf.append(box)
        z.optionen.forEach((op) => {
          const gesperrt = op.braucht && !op.braucht.every(hat) && !alleOffen
          const b = el(
            'button',
            { class: 'option' + (gesperrt ? ' gesperrt' : ''), type: 'button', 'aria-disabled': gesperrt ? 'true' : null },
            gesperrt ? sym('schloss') : sym('rede'),
            el('span', { html: gesperrt ? `Dir fehlt noch ein Argument. Es braucht die Fähigkeit „${faehigkeitNach[op.braucht[0]]?.name}“ (gibt es: ${quelleVon(op.braucht[0]).join(' oder ')}).` : op.text })
          )
          b.addEventListener('click', () => {
            if (gesperrt) return
            if (op.richtig) {
              box.remove()
              verlauf.append(ich(op.text))
              if (op.antwort) verlauf.append(figur(op.antwort))
              zug++
              zeichneZug()
            } else {
              b.classList.add('falsch')
              b.disabled = true
              verlauf.append(figur(op.antwort || 'Das überzeugt mich nicht.'))
              verlauf.append(box)
              ctx.fehler()
            }
          })
          box.append(b)
        })
      }
      if (ctx.erledigt) {
        for (const z of s.zuege) {
          verlauf.append(figur(z.behauptung))
          const r = z.optionen.find((o) => o.richtig)
          verlauf.append(ich(r.text))
        }
        if (s.schluss) verlauf.append(figur(s.schluss))
        return
      }
      zeichneZug()
    },

    /* Eingebettetes Lernangebot */
    labor(k, s, ctx) {
      const adresse = '../' + s.angebot + '/'
      const rahmen = el('div', { class: 'labor-rahmen', hidden: !ctx.erledigt ? null : true })
      const oeffnen = el('button', {
        class: 'w-knopf',
        type: 'button',
        onclick: () => {
          if (!rahmen.firstChild) {
            const f = el('iframe', { src: adresse, title: s.laborName || 'Labor' })
            f.addEventListener('load', () => {
              try {
                f.contentDocument.querySelector('.lernangebot-leiste')?.remove()
              } catch {
                /* andere Herkunft (z. B. Datei geöffnet): Leiste bleibt */
              }
            })
            rahmen.append(f)
          }
          rahmen.hidden = false
          oeffnen.remove()
          rahmen.scrollIntoView({ behavior: 'smooth', block: 'start' })
        },
      }, sym('mikroskop'), (s.laborName || 'Labor') + ' öffnen')
      k.append(
        el('div', { class: 'w-knopfzeile' }, ctx.erledigt ? null : oeffnen, el('a', { class: 'w-knopf leise', href: adresse, target: '_blank', rel: 'noopener' }, sym('verweis'), 'In neuem Tab')),
        rahmen
      )
      if (!rahmen.firstChild) rahmen.hidden = true
      weiterKnopf(k, ctx, s.weiter || 'Ich habe untersucht – weiter')
    },

    /* Begründen und vergleichen: eigene Antwort schreiben, sie anhand der Checkliste selbst prüfen (jeder Punkt
       „steht drin“ oder „fehlt noch“, dabei darf ergänzt werden), erst dann erscheint die Musterlösung.
       Die Antwort landet im Forschertagebuch (Gutachten). Die Einschätzung wird nicht gespeichert. */
    begruendung(k, s, ctx) {
      if (s.frage) k.append(el('p', { class: 'frage', html: s.frage }))
      const feld = el('textarea', { class: 'w-eingabe', 'aria-label': 'Deine Antwort', placeholder: s.platzhalter || 'Schreibe deine Antwort in ganzen Sätzen …' })
      feld.value = zustand.tagebuch[ctx.schluessel] || ''
      feld.addEventListener('input', () => {
        zustand.tagebuch[ctx.schluessel] = feld.value
        speichern()
      })
      k.append(feld)
      const kriterien = s.kriterien || []
      const urteil = kriterien.map(() => null) // true = steht drin, false = fehlt noch

      const vergleich = () => {
        feld.readOnly = true
        k.append(
          el('p', { class: 'w-kleintitel', style: 'margin-top:1rem', text: 'Musterlösung' }),
          el('div', { class: 'merke', html: s.musterloesung })
        )
        if (ctx.erledigt) {
          if (kriterien.length) {
            k.append(el('p', { class: 'w-kleintitel', style: 'margin-top:1rem', text: 'Checkliste' }))
            k.append(el('ul', { class: 'kriterien' }, kriterien.map((t) => el('li', {}, el('label', {}, el('input', { type: 'checkbox' }), el('span', { html: t }))))))
          }
          return
        }
        if (kriterien.length) {
          const drin = urteil.filter(Boolean).length
          const fehlt = kriterien.filter((_, i) => urteil[i] === false)
          k.append(
            el(
              'div',
              { class: 'selbstcheck-ergebnis' },
              el('p', { html: `<strong>Deine Einschätzung:</strong> ${drin} von ${kriterien.length} Punkten stehen in deiner Antwort.` }),
              el('p', { text: 'Vergleiche jetzt mit der Musterlösung: Steht das, was du als „drin“ markiert hast, wirklich so klar und fachlich richtig da?' }),
              fehlt.length ? el('p', { html: '<strong>Ergänze vor dem Weitergehen:</strong>' }) : null,
              fehlt.length ? el('ul', {}, fehlt.map((t) => el('li', { html: t }))) : null
            )
          )
        } else k.append(el('p', { class: 'foerder-hinweis', text: 'Fehlt dir etwas Wichtiges? Ergänze es jetzt in deinem Tagebuch, bevor du weitergehst.' }))
        const ergaenzen = el('button', {
          class: 'w-knopf zweit',
          type: 'button',
          text: 'Antwort ergänzen',
          onclick: () => {
            feld.readOnly = false
            feld.focus()
            ergaenzen.remove()
          },
        })
        const weiter = el('button', { class: 'w-knopf', type: 'button', onclick: () => {
          zustand.tagebuch[ctx.schluessel] = feld.value
          speichern()
          ctx.fertig()
        } }, 'Weiter', sym('weiter'))
        k.append(el('div', { class: 'w-knopfzeile' }, weiter, ergaenzen))
      }
      if (ctx.erledigt) {
        vergleich()
        return
      }

      const zeigeMuster = () => {
        zustand.tagebuch[ctx.schluessel] = feld.value
        speichern()
        k.querySelector(':scope > .rueckmeldung')?.remove()
        zeile.remove()
        check?.remove()
        vergleich()
      }

      /* Checkliste: jeden Punkt selbst einschätzen, bevor die Musterlösung erscheint */
      let check = null
      const checkliste = () => {
        const musterKnopf = el('button', { class: 'w-knopf', type: 'button', disabled: true, onclick: zeigeMuster }, 'Musterlösung zeigen')
        const offenText = el('p', { class: 'selbstcheck-rest' })
        const aktualisieren = () => {
          const rest = urteil.filter((u) => u === null).length
          musterKnopf.disabled = rest > 0
          offenText.textContent = rest ? `Noch ${rest} ${rest === 1 ? 'Punkt' : 'Punkte'} einschätzen.` : 'Fehlt etwas? Ergänze es jetzt oben in deiner Antwort – danach siehst du die Musterlösung.'
        }
        check = el(
          'div',
          { class: 'selbstcheck' },
          el('p', { class: 'w-kleintitel', text: 'Checkliste: Prüfe deine Antwort' }),
          el('p', { class: 'selbstcheck-hilfe', text: 'Lies deine Antwort Punkt für Punkt durch. Markiere ehrlich – die Einschätzung bleibt bei dir. Was fehlt, kannst du oben noch ergänzen.' }),
          el(
            'ol',
            { class: 'selbstcheck-liste' },
            kriterien.map((t, i) => {
              const knoepfe = [true, false].map((wert) =>
                el('button', {
                  type: 'button',
                  'aria-pressed': 'false',
                  text: wert ? 'steht drin' : 'fehlt noch',
                  onclick: (e) => {
                    urteil[i] = wert
                    for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget))
                    e.currentTarget.closest('li').className = wert ? 'drin' : 'fehlt'
                    aktualisieren()
                  },
                })
              )
              return el('li', {}, el('span', { class: 'selbstcheck-text', html: t }), el('span', { class: 'segmente', role: 'group', 'aria-label': 'Einschätzung' }, knoepfe))
            })
          ),
          offenText,
          el('div', { class: 'w-knopfzeile' }, musterKnopf)
        )
        aktualisieren()
        k.append(check)
        check.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }

      const mindestens = s.mindestens ?? 80
      const knopf = el('button', {
        class: 'w-knopf',
        type: 'button',
        onclick: () => {
          if (feld.value.trim().length < mindestens) {
            rueckmeldung(k, false, 'Schreib zuerst deine eigene Antwort – mindestens zwei bis drei vollständige Sätze. Erst dann geht es weiter.')
            feld.focus()
            return
          }
          zustand.tagebuch[ctx.schluessel] = feld.value
          speichern()
          k.querySelector(':scope > .rueckmeldung')?.remove()
          if (kriterien.length) {
            zeile.remove()
            checkliste()
          } else zeigeMuster()
        },
      }, sym('stift'), kriterien.length ? 'Antwort prüfen' : 'Mit Musterlösung vergleichen')
      const zeile = el('div', { class: 'w-knopfzeile' }, knopf)
      k.append(zeile)
    },

    /* Forschertagebuch: eigener Text, Kriterien zur Selbstprüfung */
    tagebuch(k, s, ctx) {
      if (s.zeige) {
        const frueher = zustand.tagebuch[s.zeige]
        if (frueher) k.append(el('p', { class: 'w-kleintitel', text: s.zeigeTitel || 'Deine frühere Notiz' }), el('p', { class: 'fruehere-notiz', text: frueher }))
      }
      if (s.frage) k.append(el('p', { class: 'frage', html: s.frage }))
      const feld = el('textarea', { class: 'w-eingabe', 'aria-label': 'Tagebuch-Eintrag', placeholder: s.platzhalter || 'Schreibe in ganzen Sätzen …' })
      feld.value = zustand.tagebuch[ctx.schluessel] || ''
      feld.addEventListener('input', () => {
        zustand.tagebuch[ctx.schluessel] = feld.value
        speichern()
      })
      k.append(feld)
      if (s.kriterien) {
        k.append(el('p', { class: 'w-kleintitel', style: 'margin-top:1rem', text: 'Prüfe selbst' }))
        k.append(el('ul', { class: 'kriterien' }, s.kriterien.map((t) => el('li', {}, el('label', {}, el('input', { type: 'checkbox' }), el('span', { html: t }))))))
      }
      if (ctx.erledigt) return
      const mindestens = s.mindestens ?? 40
      const knopf = el('button', {
        class: 'w-knopf',
        type: 'button',
        onclick: () => {
          if (feld.value.trim().length < mindestens) {
            rueckmeldung(k, false, `Schreib noch etwas mehr – mindestens ein bis zwei vollständige Sätze.`)
            feld.focus()
            return
          }
          zustand.tagebuch[ctx.schluessel] = feld.value
          speichern()
          ctx.fertig()
        },
      }, sym('stift'), s.weiter || 'Ins Tagebuch übernehmen')
      k.append(el('div', { class: 'w-knopfzeile' }, knopf))
    },
  }

  /* ----- Gutachten / Forschertagebuch ----- */
  function zeigeGutachten() {
    document.title = 'Forschertagebuch – ' + W.titel
    const b = besitz()
    const g = el(
      'article',
      { class: 'w-karte gutachten gutachten-ansicht' },
      el('h2', { text: W.gutachtenTitel || 'Forschertagebuch' }),
      el('p', { class: 'g-unter', text: W.titel + ' · ' + new Date().toLocaleDateString('de-DE') })
    )
    g.append(el('section', {}, el('h3', { text: 'Leitfrage' }), el('p', { html: W.leitfrage })))
    const chips = (W.faehigkeiten || []).filter((f) => b.has(f.id))
    g.append(
      el(
        'section',
        {},
        el('h3', { text: 'Gesammelte Fähigkeiten' }),
        chips.length ? el('div', { class: 'rucksack-liste' }, chips.map((f) => el('span', { class: 'w-chip ' + (f.abzeichen ? 'abzeichen' : 'faehigkeit') }, f.name))) : el('p', { class: 'g-leer', text: 'Noch keine.' })
      )
    )
    for (const o of orte) {
      const eintraege = o.schritte
        .map((s, i) => [s, zustand.tagebuch[o.id + ':' + i]])
        .filter(([s, t]) => (s.typ === 'tagebuch' || s.typ === 'begruendung') && t && t.trim())
      if (!eintraege.length) continue
      g.append(
        el(
          'section',
          {},
          el('h3', { text: o.name }),
          eintraege.map(([s, t]) => el('div', { class: 'g-eintrag' }, el('p', { class: 'g-frage', html: s.kurz || s.frage || '' }), el('p', { class: 'g-antwort', text: t })))
        )
      )
    }
    if (g.querySelectorAll('.g-eintrag').length === 0) g.append(el('p', { class: 'g-leer', text: 'Dein Tagebuch ist noch leer. Einträge entstehen an den Orten.' }))
    hauptbereich.replaceChildren(
      el('div', { class: 'w-knopfzeile', style: 'margin:0 0 1rem' }, el('a', { class: 'w-knopf zweit klein', href: '#' }, sym('karte'), 'Zur Karte'), el('button', { class: 'w-knopf klein', type: 'button', onclick: () => window.print() }, sym('drucken'), 'Drucken / als PDF sichern')),
      g,
      fuss()
    )
  }

  ansicht()
})()
