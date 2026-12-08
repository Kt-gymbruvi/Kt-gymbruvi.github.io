/*
 * Evidenzlabor: Klimawandel und Stofffluss in Nahrungsketten – Ablauf in sechs Stationen und eA-Zusatz.
 * Inhalte in inhalte.js (window.EVIDENZ). Eingaben bleiben nur in diesem Browser-Tab (sessionStorage, ohne Namen,
 * nichts wird gesendet) und verschwinden beim Schließen. Mustertexte erscheinen erst nach der eigenen Antwort.
 */
;(function () {
  'use strict'

  const E = window.EVIDENZ
  const SPEICHER = 'evidenzlabor-klima'
  const $ = (id) => document.getElementById(id)
  const sym = (n) => window.LehrraumSymbol && window.LehrraumSymbol(n)
  function el(tag, klasse, text) {
    const e = document.createElement(tag)
    if (klasse) e.className = klasse
    if (text != null) e.textContent = text
    return e
  }
  const zahl = (x, stellen = 1) => x.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen }).replace('-', '−')
  const ortName = (id) => (E.wirkungsorte.find((o) => o.id === id) || {}).name || id
  const grenzName = (id) => (E.einschraenkungen.find((g) => g.id === id) || {}).name || id
  const WIRKUNG = { stuetzt: 'stützt die These', schwaecht: 'schwächt die These', differenziert: 'differenziert die These' }

  // ---------- Zustand (nur im Tab) ----------
  const LEER = {
    station: 0,
    start: { zust: 50, sicher: 50, gesetzt: false },
    orte: {},
    karten: {},
    aktKarte: E.karten[0].id,
    stoer: { bereinigt: false, wahl: null, text: '' },
    land: { rechnung: '', transfer: '', gezeigt: false },
    stellung: { position: '', posText: '', belegFuer: '', textFuer: '', belegGegen: '', textGegen: '', abwaegung: '', fazit: '', fertig: false, muster: false },
    ende: { zust: 50, sicher: 50, gesetzt: false, refl: '' },
    ea: { reihe: ['recycling', 'pflanzlich', 'lampen', 'flug', 'auto'], aufgeloest: false, situation: 'auto', gewichte: {}, noten: {}, abwaegung: {}, refl: '', refl2: '' },
  }
  let z
  try {
    z = Object.assign(structuredClone(LEER), JSON.parse(sessionStorage.getItem(SPEICHER) || '{}'))
  } catch {
    z = structuredClone(LEER)
  }
  function speichern() {
    try {
      sessionStorage.setItem(SPEICHER, JSON.stringify(z))
    } catch {
      /* Speicher gesperrt: dann eben ohne */
    }
  }

  const STATIONEN = [...document.querySelectorAll('.station')]
  const ZEICHNER = { 'station-start': start, 'station-orte': orte, 'station-karten': karten, 'station-stoer': stoer, 'station-land': land, 'station-stellung': stellung, 'station-ea': ea }

  // ---------- Bausteine ----------
  function kopf(sec, nr, titel, dauer, auftrag) {
    const h = el('div', 'station-kopf')
    const n = el('p', 'station-nr', nr + (dauer ? ' · etwa ' + dauer + ' Minuten' : ''))
    const h2 = el('h2', null, titel)
    h2.id = 't-' + sec.id.replace('station-', '')
    h2.tabIndex = -1
    h.append(n, h2)
    if (auftrag) h.append(el('p', 'auftrag', auftrag))
    sec.append(h)
  }
  function textfeld(beschriftung, wert, aendern, zeilen = 3, platzhalter = '') {
    const l = el('label', 'feld')
    l.append(el('span', 'feld-name', beschriftung))
    const t = el('textarea', 'eingabe')
    t.rows = zeilen
    t.value = wert || ''
    t.placeholder = platzhalter
    t.addEventListener('input', () => {
      aendern(t.value)
      speichern()
    })
    t.addEventListener('focus', () => (letztesFeld = t))
    l.append(t)
    return l
  }
  let letztesFeld = null
  function regler(beschriftung, links, rechts, wert, aendern) {
    const l = el('label', 'regler')
    l.append(el('span', 'feld-name', beschriftung))
    const r = el('input')
    r.type = 'range'
    r.min = 0
    r.max = 100
    r.step = 5
    r.value = wert
    const skala = el('span', 'skala')
    skala.append(el('span', null, links), el('span', null, rechts))
    r.addEventListener('input', () => {
      aendern(+r.value)
      speichern()
    })
    l.append(r, skala)
    return l
  }
  function knopf(text, klick, klasse = 'knopf') {
    const b = el('button', klasse, text)
    b.type = 'button'
    b.addEventListener('click', klick)
    return b
  }
  function auswahl(name, optionen, gewaehlt, mehrfach, aendern) {
    // Gruppe aus Ankreuzfeldern oder Optionsfeldern, als Pillen dargestellt
    const g = el('div', 'pillen')
    optionen.forEach(([wert, text]) => {
      const l = el('label', 'pille')
      const i = el('input')
      i.type = mehrfach ? 'checkbox' : 'radio'
      i.name = name
      i.value = wert
      i.checked = mehrfach ? (gewaehlt || []).includes(wert) : gewaehlt === wert
      i.addEventListener('change', () => {
        if (mehrfach) aendern([...g.querySelectorAll('input:checked')].map((x) => x.value))
        else aendern(wert)
        speichern()
      })
      l.append(i, el('span', null, text))
      g.append(l)
    })
    return g
  }
  function hinweis(text, art = '') {
    return el('p', 'rueckmeldung ' + art, text)
  }

  // ---------- Station 1: Start ----------
  function start(sec) {
    kopf(sec, 'Station 1', 'Die These', 5, 'Lies die These und schau dir die Nahrungskette an. Wie siehst du das – bevor du die Belege kennst?')
    const t = el('blockquote', 'these', E.these)
    sec.append(t)

    const kette = el('ol', 'kette')
    kette.setAttribute('aria-label', 'Nahrungskette der Nordsee')
    ;[
      ['Phytoplankton', 'Kieselalgen u. a.', 'erzeuger'],
      ['Ruderfußkrebse', 'z. B. Calanus', 'konsument'],
      ['Sandaal', 'kleiner Schwarmfisch', 'konsument'],
      ['Seevögel', 'Dreizehenmöwe, Papageitaucher', 'konsument'],
    ].forEach(([name, text, art]) => {
      const li = el('li', 'glied ' + art)
      li.append(el('strong', null, name), el('span', null, text))
      kette.append(li)
    })
    const rahmen = el('div', 'kette-rahmen')
    const klima = el('p', 'kette-einfluss klima', 'Erwärmung durch den Treibhauseffekt wirkt auf jede Ebene')
    const fisch = el('p', 'kette-einfluss fischerei', 'Fischerei entnimmt Sandaal')
    rahmen.append(klima, kette, fisch)
    sec.append(rahmen)

    sec.append(
      regler('Wie sehr stimmst du der These zu?', 'gar nicht', 'völlig', z.start.zust, (v) => {
        z.start.zust = v
        z.start.gesetzt = true
      }),
      regler('Wie sicher bist du dir?', 'unsicher', 'sehr sicher', z.start.sicher, (v) => {
        z.start.sicher = v
        z.start.gesetzt = true
      }),
    )
    sec.append(el('p', 'klein', 'Am Ende der Stellungnahme schätzt du noch einmal ein und vergleichst.'))
  }

  // ---------- Station 2: Wirkungsorte ----------
  function orte(sec) {
    kopf(sec, 'Station 2', 'Wo kann der Stofffluss leiden?', 10, 'Der Stofffluss zur nächsten Ebene kann auf drei Wegen kleiner werden. Ordne die Beispiele zu.')
    const liste = el('dl', 'orte-liste')
    E.wirkungsorte.forEach((o) => {
      liste.append(el('dt', null, o.name), el('dd', null, o.text))
    })
    sec.append(liste)

    let richtig = 0
    E.zuordnung.forEach((a, i) => {
      const k = el('div', 'aufgabe karte-flaeche')
      k.append(el('p', 'aufgabe-text', a.text))
      const seg = el('div', 'segmente')
      seg.setAttribute('role', 'group')
      seg.setAttribute('aria-label', 'Wirkungsort wählen')
      E.wirkungsorte.forEach((o) => {
        const b = knopf(o.name, () => {
          z.orte[i] = o.id
          speichern()
          neu()
        }, '')
        b.setAttribute('aria-pressed', z.orte[i] === o.id ? 'true' : 'false')
        seg.append(b)
      })
      k.append(seg)
      if (z.orte[i]) {
        const ok = z.orte[i] === a.richtig
        if (ok) richtig++
        k.append(hinweis((ok ? 'Richtig. ' : 'Noch nicht: gemeint ist ' + ortName(a.richtig) + '. ') + a.warum, ok ? 'gut' : 'falsch'))
      }
      sec.append(k)
    })
    if (Object.keys(z.orte).length === E.zuordnung.length) {
      sec.append(hinweis(richtig + ' von ' + E.zuordnung.length + ' richtig. Merke: „Zeitpunkt“ heißt in der Fachsprache Mismatch (zeitliche Fehlanpassung).', 'gut'))
    }
  }

  // ---------- Station 3: Evidenzkarten ----------
  function karten(sec) {
    kopf(
      sec,
      'Station 3',
      'Evidenzkarten Nordsee',
      25,
      'Wähle eine Karte und lies den Befund. Entscheide dann: Was bedeutet er für die These, wo wirkt er und welche Einschränkungen hat er? Erst danach kannst du die Einordnung ansehen.',
    )
    const wahl = el('div', 'kartenwahl')
    wahl.setAttribute('role', 'group')
    wahl.setAttribute('aria-label', 'Evidenzkarte wählen')
    E.karten.forEach((k, i) => {
      const b = knopf('', () => {
        z.aktKarte = k.id
        speichern()
        neu()
      }, 'kartenknopf')
      b.setAttribute('aria-pressed', z.aktKarte === k.id ? 'true' : 'false')
      const erledigt = z.karten[k.id] && z.karten[k.id].gezeigt
      b.append(el('span', 'kartennr', String(i + 1)), el('span', null, k.kurz))
      if (erledigt) {
        b.classList.add('erledigt')
        b.title = 'bearbeitet'
      }
      wahl.append(b)
    })
    sec.append(wahl)

    const k = E.karten.find((x) => x.id === z.aktKarte) || E.karten[0]
    const a = (z.karten[k.id] = z.karten[k.id] || { wirkung: [], orte: [], grenzen: [], gezeigt: false })
    const karte = el('article', 'evidenzkarte karte-flaeche')
    karte.append(el('p', 'studie', k.studie), el('h3', null, k.titel), el('p', 'art', k.art), el('p', 'befund', k.befund))
    sec.append(karte)

    const form = el('div', 'bewertung')
    form.append(el('p', 'feld-name', 'Was bedeutet der Befund für die These? (auch mehreres möglich)'))
    form.append(auswahl('w-' + k.id, Object.entries(WIRKUNG), a.wirkung, true, (v) => ((a.wirkung = v), knopfZeigen())))
    form.append(el('p', 'feld-name', 'Wo wirkt er im Stofffluss?'))
    form.append(auswahl('o-' + k.id, E.wirkungsorte.map((o) => [o.id, o.name]), a.orte, true, (v) => (a.orte = v)))
    form.append(el('p', 'feld-name', 'Welche Einschränkungen hat er?'))
    form.append(auswahl('g-' + k.id, E.einschraenkungen.map((g) => [g.id, g.name]), a.grenzen, true, (v) => (a.grenzen = v)))
    const zeigen = knopf(a.gezeigt ? 'Einordnung aktualisieren' : 'Einordnung zeigen', () => {
      a.gezeigt = true
      speichern()
      neu()
      const e = $('einordnung')
      if (e) e.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
    function knopfZeigen() {
      zeigen.disabled = !a.wirkung.length
      zeigen.title = a.wirkung.length ? '' : 'Erst selbst entscheiden: stützt, schwächt oder differenziert?'
    }
    knopfZeigen()
    form.append(zeigen)
    sec.append(form)

    if (a.gezeigt) {
      const box = el('div', 'einordnung karte-flaeche')
      box.id = 'einordnung'
      box.append(el('h3', null, 'Einordnung'))
      const vergleich = el('dl', 'vergleich')
      const zeile = (titel, eigen, muster, name) => {
        const treffer = muster.filter((m) => eigen.includes(m))
        const fehlt = muster.filter((m) => !eigen.includes(m))
        const extra = eigen.filter((m) => !muster.includes(m))
        const dd = el('dd')
        dd.append(el('span', null, 'Vorschlag: ' + muster.map(name).join(', ') + '.'))
        if (treffer.length === muster.length && !extra.length) dd.append(el('span', 'gleich', ' Genau wie bei dir.'))
        else {
          if (fehlt.length) dd.append(el('span', 'abweichung', ' Bei dir fehlt: ' + fehlt.map(name).join(', ') + '.'))
          if (extra.length) dd.append(el('span', 'abweichung', ' Zusätzlich bei dir: ' + extra.map(name).join(', ') + ' – begründbar?'))
        }
        vergleich.append(el('dt', null, titel), dd)
      }
      zeile('Bedeutung', a.wirkung, k.wirkung, (w) => WIRKUNG[w])
      zeile('Wirkungsort', a.orte, k.orte, ortName)
      zeile('Einschränkungen', a.grenzen, k.grenzen, grenzName)
      box.append(vergleich, el('p', null, k.einordnung))
      box.append(el('p', 'klein', 'Der Vorschlag ist eine begründete Lesart, keine einzig richtige Lösung. Abweichungen sind gut, wenn du sie begründen kannst.'))
      sec.append(box)
    }

    // Übersicht aller Karten
    const fertig = E.karten.filter((x) => z.karten[x.id] && z.karten[x.id].gezeigt)
    const ueber = el('div', 'uebersicht')
    ueber.append(el('h3', null, 'Deine Evidenzübersicht (' + fertig.length + ' von ' + E.karten.length + ')'))
    const spalten = el('div', 'matrix')
    Object.entries(WIRKUNG).forEach(([w, text]) => {
      const sp = el('div', 'matrix-spalte ' + w)
      sp.append(el('h4', null, text.replace(' die These', '')))
      const ul = el('ul')
      E.karten.forEach((x) => {
        const s = z.karten[x.id]
        if (s && s.wirkung.includes(w)) ul.append(el('li', null, x.kurz))
      })
      if (!ul.children.length) ul.append(el('li', 'matrix-leer', '–'))
      sp.append(ul)
      spalten.append(sp)
    })
    ueber.append(spalten)
    sec.append(ueber)
  }

  // ---------- Station 4: Störfaktor (Modelldaten) ----------
  // Ausgedachte Zeitreihen, die das Prinzip zeigen: Temperatur und Bruterfolg haben beide einen Trend über die Jahre,
  // der Bruterfolg hängt im Modell aber nur an der Fischerei. Feste Zufallszahlen, damit alle dasselbe sehen.
  const MODELL = (function () {
    let s = 20171
    const zufall = () => {
      s = (s * 1664525 + 1013904223) % 4294967296
      return s / 4294967296 - 0.5
    }
    const jahre = [],
      temp = [],
      fisch = [],
      brut = []
    for (let i = 0; i < 26; i++) {
      jahre.push(1991 + i)
      temp.push(0.045 * i + zufall() * 0.5)
      const f = 45 + 35 * Math.sin((Math.PI * (i + 2)) / 22) + zufall() * 14
      fisch.push(Math.max(2, f))
    }
    const fm = fisch.reduce((a, b) => a + b, 0) / fisch.length
    for (let i = 0; i < 26; i++) brut.push(1.45 - 0.032 * i - 0.011 * (fisch[i] - fm) + zufall() * 0.22)
    return { jahre, temp, fisch, brut }
  })()
  function trendWeg(y) {
    const n = y.length,
      xm = (n - 1) / 2,
      ym = y.reduce((a, b) => a + b, 0) / n
    let sxy = 0,
      sxx = 0
    y.forEach((v, i) => {
      sxy += (i - xm) * (v - ym)
      sxx += (i - xm) ** 2
    })
    const m = sxy / sxx
    return y.map((v, i) => v - (ym + m * (i - xm)))
  }
  function korrelation(a, b) {
    const n = a.length,
      am = a.reduce((x, y) => x + y, 0) / n,
      bm = b.reduce((x, y) => x + y, 0) / n
    let s = 0,
      sa = 0,
      sb = 0
    for (let i = 0; i < n; i++) {
      s += (a[i] - am) * (b[i] - bm)
      sa += (a[i] - am) ** 2
      sb += (b[i] - bm) ** 2
    }
    return s / Math.sqrt(sa * sb)
  }
  function linie(werte, titel, klasse, bereinigt) {
    const B = 600,
      H = 110,
      R = 8
    const min = Math.min(...werte),
      max = Math.max(...werte)
    const y = (v) => R + (H - 2 * R) * (1 - (v - min) / (max - min || 1))
    const x = (i) => R + ((B - 2 * R) * i) / (werte.length - 1)
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`)
    svg.setAttribute('class', 'diagramm ' + klasse)
    svg.setAttribute('role', 'img')
    svg.setAttribute('aria-label', titel + (bereinigt ? ', ohne Trend' : '') + ' (Modelldaten)')
    if (bereinigt && min < 0 && max > 0) {
      const null0 = document.createElementNS(ns, 'line')
      null0.setAttribute('x1', R)
      null0.setAttribute('x2', B - R)
      null0.setAttribute('y1', y(0))
      null0.setAttribute('y2', y(0))
      null0.setAttribute('class', 'nulllinie')
      svg.append(null0)
    }
    const p = document.createElementNS(ns, 'polyline')
    p.setAttribute('points', werte.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' '))
    p.setAttribute('class', 'verlauf')
    svg.append(p)
    werte.forEach((v, i) => {
      const c = document.createElementNS(ns, 'circle')
      c.setAttribute('cx', x(i).toFixed(1))
      c.setAttribute('cy', y(v).toFixed(1))
      c.setAttribute('r', 3.5)
      c.setAttribute('class', 'punkt')
      svg.append(c)
    })
    const f = el('figure', 'reihe')
    f.append(el('figcaption', null, titel), svg)
    return f
  }
  function stoer(sec) {
    kopf(
      sec,
      'Station 4',
      'Störfaktor: Zusammenhang oder Ursache?',
      10,
      'Carroll u. a. (2017) fanden: Nachdem die zeitlichen Trends herausgerechnet waren, hing der Bruterfolg der Dreizehenmöwen nur noch mit der Fischerei zusammen. Die Diagramme zeigen das Prinzip an einem ausgedachten Beispiel.',
    )
    sec.append(el('p', 'modell-hinweis', 'Modelldaten (ausgedacht) – sie zeigen das Prinzip, es sind keine Messwerte.'))
    const b = z.stoer.bereinigt
    const T = b ? trendWeg(MODELL.temp) : MODELL.temp
    const F = b ? trendWeg(MODELL.fisch) : MODELL.fisch
    const Br = b ? trendWeg(MODELL.brut) : MODELL.brut

    const seg = el('div', 'segmente')
    seg.setAttribute('role', 'group')
    seg.setAttribute('aria-label', 'Darstellung')
    ;[
      [false, 'Rohdaten'],
      [true, 'Trend entfernt'],
    ].forEach(([w, t]) => {
      const k = knopf(t, () => {
        z.stoer.bereinigt = w
        speichern()
        neu()
      }, '')
      k.setAttribute('aria-pressed', b === w ? 'true' : 'false')
      seg.append(k)
    })
    sec.append(seg)

    const reihen = el('div', 'reihen karte-flaeche')
    reihen.append(
      linie(T, 'Wassertemperatur', 'temp', b),
      linie(F, 'Sandaal-Fischerei', 'fisch', b),
      linie(Br, 'Bruterfolg der Möwen', 'brut', b),
    )
    const achse = el('p', 'achse')
    achse.append(el('span', null, String(MODELL.jahre[0])), el('span', null, 'Jahre (Modell)'), el('span', null, String(MODELL.jahre[MODELL.jahre.length - 1])))
    reihen.append(achse)
    sec.append(reihen)

    const rT = korrelation(T, Br),
      rF = korrelation(F, Br)
    const werte = el('dl', 'korrelationen')
    werte.append(el('dt', null, 'Temperatur und Bruterfolg'), el('dd', null, 'r = ' + zahl(rT, 2)), el('dt', null, 'Fischerei und Bruterfolg'), el('dd', null, 'r = ' + zahl(rF, 2)))
    sec.append(werte)
    sec.append(el('p', 'klein', 'r ist der Korrelationskoeffizient: −1 = perfekt gegenläufig, 0 = kein linearer Zusammenhang, +1 = perfekt gleichläufig.'))

    if (!b) sec.append(hinweis('Schalte auf „Trend entfernt“: Was passiert mit den beiden Werten?'))
    else {
      sec.append(el('p', 'feld-name', 'Was zeigt der Vergleich? Wähle die beste Deutung.'))
      const deutungen = [
        ['a', 'Die Temperatur ist die Ursache für den sinkenden Bruterfolg, das zeigen die Rohdaten.', 'Die Rohdaten zeigen nur, dass beide Größen über die Jahre einen Trend haben. Ein gemeinsamer Trend kann einen Zusammenhang vortäuschen.'],
        ['b', 'Der Zusammenhang mit der Temperatur kam vor allem durch den gemeinsamen Trend zustande; von Jahr zu Jahr passt der Bruterfolg eher zur Fischerei.', 'Genau. Ohne Trend bleibt der Zusammenhang mit der Fischerei, der mit der Temperatur verschwindet fast. Aber: Auch das ist nur ein Zusammenhang. Und Wärme kann trotzdem indirekt wirken – bei Carroll u. a. gingen größere Sandaalbestände mit kühlerem Wasser einher.'],
        ['c', 'Damit ist bewiesen, dass der Klimawandel für Seevögel keine Rolle spielt.', 'Zu weit geschlossen. Der Befund gilt für eine Kolonie und eine Auswertung. Andere Studien (Burthe, Régnier) zeigen Wirkungen über den Zeitpunkt und die Qualität der Beute.'],
      ]
      sec.append(auswahl('deutung', deutungen.map(([w, t]) => [w, t]), z.stoer.wahl, false, (v) => ((z.stoer.wahl = v), neu())))
      const d = deutungen.find((x) => x[0] === z.stoer.wahl)
      if (d) sec.append(hinweis(d[2], d[0] === 'b' ? 'gut' : 'falsch'))
      sec.append(
        textfeld('Erkläre in zwei Sätzen, warum eine Korrelation allein keine Ursache belegt.', z.stoer.text, (v) => (z.stoer.text = v), 3),
      )
    }
  }

  // ---------- Station 5: Vergleich Land ----------
  function land(sec) {
    kopf(sec, 'Station 5', 'Vergleichsfall an Land', 10, 'Auch an Land verändert der Mensch die Nahrungsketten – hier direkt über mehr CO₂ in der Luft. Lies die Befunde und rechne nach.')
    const ul = el('ul', 'befunde')
    E.land.befunde.forEach((b) => {
      const li = el('li', 'karte-flaeche')
      li.append(el('p', 'studie', b.studie), el('p', null, b.text))
      ul.append(li)
    })
    sec.append(ul)

    const r = el('div', 'rechnung karte-flaeche')
    r.append(el('h3', null, 'Rechenbeispiel'))
    r.append(
      el(
        'p',
        null,
        'Mit den Mittelwerten von Bezemer u. a.: Ein Gramm Blatt enthält 15 % weniger Stickstoff (Faktor 0,85), die Insekten fressen 30 % mehr (Faktor 1,30). Wie viel Stickstoff nehmen sie im Vergleich zu vorher auf (vorher = 1)?',
      ),
    )
    const zeile = el('div', 'rechen-zeile')
    const l = el('label', 'feld kurz')
    l.append(el('span', 'feld-name', 'Stickstoffaufnahme (vorher = 1)'))
    const inp = el('input', 'eingabe')
    inp.inputMode = 'decimal'
    inp.value = z.land.rechnung
    inp.addEventListener('input', () => {
      z.land.rechnung = inp.value
      speichern()
    })
    l.append(inp)
    zeile.append(l, knopf('Prüfen', () => ((z.land.gezeigt = true), speichern(), neu()), 'knopf zweit'))
    r.append(zeile)
    if (z.land.gezeigt) {
      const v = parseFloat(String(z.land.rechnung).replace(',', '.'))
      const ok = Math.abs(v - 1.105) < 0.02
      r.append(
        hinweis(
          (ok ? 'Richtig: ' : 'Rechne noch einmal: ') +
            '0,85 × 1,30 ≈ 1,1. Die Insekten nehmen im Mittel sogar etwa 10 % mehr Stickstoff auf – sie gleichen durch mehr Fressen aus. Dafür fressen sie mehr Blattmasse; für die Pflanze bedeutet das mehr Fraß. Das Beispiel rechnet mit Mittelwerten, einzelne Arten weichen ab.',
          ok ? 'gut' : 'falsch',
        ),
      )
    }
    sec.append(r)

    sec.append(
      textfeld(
        'Übertrage auf die Nordsee: Was entspricht dort dem „stickstoffarmen Blatt“? Können Seevögel so ausgleichen wie die Insekten?',
        z.land.transfer,
        (v) => (z.land.transfer = v),
        4,
      ),
    )
    const tipp = el('details', 'tipp')
    tipp.append(el('summary', null, 'Denkanstoß'))
    tipp.append(
      el(
        'p',
        null,
        'Fettärmere Ruderfußkrebse und Sandaale mit weniger Energie pro Fisch sind „Beute mit geringerer Qualität“. Ausgleichen hieße: mehr Fische zum Nest bringen. Überlege, was das für Eltern bedeutet, die weit fliegen müssen – und was passiert, wenn zugleich wenig Sandaal da ist (Régnier u. a.). Der Trauerschnäpper (Both u. a.) zeigt, dass ein falscher Zeitpunkt an Land ganze Bestände schrumpfen lassen kann.',
      ),
    )
    sec.append(tipp)
  }

  // ---------- Station 6: Stellungnahme ----------
  function stellung(sec) {
    const s = z.stellung
    kopf(
      sec,
      'Station 6',
      'Deine Stellungnahme',
      25,
      'Schreibe eine begründete Stellungnahme zur These. Nutze mindestens einen stützenden und einen einschränkenden Beleg mit Quelle. Die Satzbausteine helfen: Tippe in ein Feld und dann auf einen Baustein.',
    )
    sec.append(el('blockquote', 'these klein-these', E.these))

    const bausteine = el('div', 'bausteine')
    const gruppen = { position: 'Position', beleg: 'Beleg', einschraenkung: 'Einschränkung', fazit: 'Fazit' }
    Object.entries(E.bausteine).forEach(([g, saetze]) => {
      const zeile = el('div', 'baustein-zeile')
      zeile.append(el('span', 'baustein-name', gruppen[g]))
      saetze.forEach((satz) => {
        const b = knopf(satz, () => einsetzen(satz), 'chip baustein')
        b.addEventListener('mousedown', (e) => e.preventDefault()) // Fokus im Textfeld lassen
        zeile.append(b)
      })
      bausteine.append(zeile)
    })
    const bd = el('details', 'tipp')
    bd.append(el('summary', null, 'Satzbausteine'), bausteine)
    sec.append(bd)

    const kartenOpt = [['', '– Karte wählen –'], ...E.karten.map((k) => [k.id, k.kurz + ' (' + k.studie.split(',')[0] + ')'])]
    function waehler(name, wert, aendern) {
      const l = el('label', 'feld')
      l.append(el('span', 'feld-name', name))
      const s2 = el('select', 'eingabe')
      kartenOpt.forEach(([v, t]) => {
        const o = el('option', null, t)
        o.value = v
        o.selected = v === wert
        s2.append(o)
      })
      s2.addEventListener('change', () => {
        aendern(s2.value)
        speichern()
        neu()
      })
      l.append(s2)
      return l
    }

    sec.append(el('p', 'feld-name', '1 · Position'))
    sec.append(
      auswahl(
        'position',
        [
          ['ja', 'trifft weitgehend zu'],
          ['teils', 'trifft eingeschränkt zu'],
          ['nein', 'lässt sich nicht halten'],
        ],
        s.position,
        false,
        (v) => (s.position = v),
      ),
    )
    sec.append(textfeld('Formuliere deine Position in einem Satz.', s.posText, (v) => (s.posText = v), 2))

    sec.append(el('p', 'feld-name', '2 · Stützender Beleg'))
    sec.append(waehler('Evidenzkarte', s.belegFuer, (v) => (s.belegFuer = v)))
    const kf = E.karten.find((k) => k.id === s.belegFuer)
    if (kf && !kf.wirkung.includes('stuetzt')) sec.append(hinweis('Diese Karte stützt die These eher nicht. Prüfe noch einmal deine Einordnung aus Station 3.', 'falsch'))
    sec.append(textfeld('Was zeigt der Befund, und wie hängt er mit dem Stofffluss zusammen?', s.textFuer, (v) => (s.textFuer = v), 3))

    sec.append(el('p', 'feld-name', '3 · Einschränkender Beleg'))
    sec.append(waehler('Evidenzkarte', s.belegGegen, (v) => (s.belegGegen = v)))
    const kg = E.karten.find((k) => k.id === s.belegGegen)
    if (kg && kg.wirkung.length === 1 && kg.wirkung[0] === 'stuetzt') sec.append(hinweis('Diese Karte stützt die These. Wähle eine, die sie schwächt oder differenziert.', 'falsch'))
    sec.append(textfeld('Was schränkt die These ein (Region, Störfaktor, fehlender Effekt …)?', s.textGegen, (v) => (s.textGegen = v), 3))

    sec.append(el('p', 'feld-name', '4 · Abwägung'))
    sec.append(textfeld('Welche Belege wiegen schwerer – und warum? (Art der Studie, Umfang, Ursache oder nur Zusammenhang)', s.abwaegung, (v) => (s.abwaegung = v), 4))
    sec.append(el('p', 'feld-name', '5 · Fazit'))
    sec.append(textfeld('Beantworte die Frage begrenzt und nenne, was man noch wissen müsste.', s.fazit, (v) => (s.fazit = v), 3))

    const knoepfe = el('div', 'knopfreihe')
    knoepfe.append(
      knopf('Text zusammensetzen', () => {
        s.fertig = true
        speichern()
        neu()
        const a = $('ausgabe')
        if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }),
    )
    sec.append(knoepfe)

    if (s.fertig) {
      const quelle = (k) => (k ? ' (' + k.studie.split(',')[0] + ')' : '')
      const text = [s.posText, s.textFuer && s.textFuer + quelle(kf), s.textGegen && s.textGegen + quelle(kg), s.abwaegung, s.fazit].filter((t) => t && t.trim()).map((t) => t.trim()).join(' ')
      const box = el('div', 'ausgabe karte-flaeche')
      box.id = 'ausgabe'
      box.append(el('h3', null, 'Deine Stellungnahme'))
      const p = el('p', 'ausgabe-text', text || 'Noch leer – fülle die Felder oben aus.')
      box.append(p)
      const fehlt = []
      if (!s.belegFuer) fehlt.push('ein stützender Beleg')
      if (!s.belegGegen) fehlt.push('ein einschränkender Beleg')
      if (!s.fazit.trim()) fehlt.push('ein Fazit')
      if (fehlt.length) box.append(hinweis('Es fehlt noch: ' + fehlt.join(', ') + '.', 'falsch'))
      const reihe = el('div', 'knopfreihe')
      reihe.append(
        knopf('Kopieren', async (e) => {
          try {
            await navigator.clipboard.writeText(text)
            e.target.textContent = 'Kopiert'
          } catch {
            const r = document.createRange()
            r.selectNodeContents(p)
            getSelection().removeAllRanges()
            getSelection().addRange(r)
            e.target.textContent = 'Markiert – jetzt kopieren'
          }
        }, 'knopf zweit klein'),
        knopf('Drucken', () => {
          document.body.classList.add('druck-stellungnahme')
          window.print()
          document.body.classList.remove('druck-stellungnahme')
        }, 'knopf zweit klein'),
        knopf(s.muster ? 'Mustertext ausblenden' : 'Mustertext zeigen', () => ((s.muster = !s.muster), speichern(), neu()), 'knopf zweit klein'),
      )
      box.append(reihe)
      if (s.muster) {
        const m = el('div', 'muster')
        m.append(el('h4', null, 'Ein möglicher Mustertext'), el('p', null, E.muster))
        m.append(el('p', 'klein', 'Vergleiche: Welche Belege nutzt der Mustertext, die bei dir fehlen? Wo bist du vorsichtiger oder mutiger?'))
        box.append(m)
      }
      sec.append(box)

      const ende = el('div', 'ende karte-flaeche')
      ende.append(el('h3', null, 'Noch einmal einschätzen'))
      ende.append(
        regler('Wie sehr stimmst du der These jetzt zu?', 'gar nicht', 'völlig', z.ende.zust, (v) => ((z.ende.zust = v), (z.ende.gesetzt = true), vergleich())),
        regler('Wie sicher bist du dir jetzt?', 'unsicher', 'sehr sicher', z.ende.sicher, (v) => ((z.ende.sicher = v), (z.ende.gesetzt = true), vergleich())),
      )
      const vg = el('p', 'vergleich-start')
      function vergleich() {
        vg.textContent = 'Am Anfang: Zustimmung ' + z.start.zust + ' %, Sicherheit ' + z.start.sicher + ' %. Jetzt: Zustimmung ' + z.ende.zust + ' %, Sicherheit ' + z.ende.sicher + ' %.'
      }
      vergleich()
      ende.append(vg)
      ende.append(textfeld('Was hat deine Einschätzung verändert – oder warum ist sie gleich geblieben?', z.ende.refl, (v) => (z.ende.refl = v), 3))
      sec.append(ende)
    }
  }

  function einsetzen(satz) {
    const t = letztesFeld && document.contains(letztesFeld) ? letztesFeld : null
    if (!t) return
    const a = t.selectionStart ?? t.value.length
    const vor = t.value.slice(0, a)
    const einfueg = (vor && !/\s$/.test(vor) ? ' ' : '') + satz.replace(/ …$/, ' ')
    t.setRangeText(einfueg, a, t.selectionEnd ?? a, 'end')
    t.focus()
    t.dispatchEvent(new Event('input'))
  }

  // ---------- eA-Zusatz: Fußabdruck ----------
  function ea(sec) {
    const e = z.ea
    kopf(
      sec,
      'Zusatz für das erhöhte Anforderungsniveau',
      'Vom Fußabdruck zur Entscheidung',
      45,
      'Der ökologische Fußabdruck zeigt, wie viel ein Lebensstil die Erde belastet; hier geht es um seinen CO₂-Anteil. Du schätzt zuerst, was am meisten bringt, und wägst dann eine echte Entscheidung ab.',
    )

    // Teil A: Rangfolge
    const a = el('div', 'teil karte-flaeche')
    a.append(el('h3', null, 'A · Was spart am meisten CO₂?'), el('p', null, 'Ordne die Handlungen: oben die mit der größten Einsparung.'))
    const liste = el('ol', 'rangliste')
    e.reihe.forEach((id, i) => {
      const o = E.optionen.find((x) => x.id === id)
      const li = el('li')
      li.append(el('span', 'rang-name', o.name))
      const hoch = knopf('↑', () => tausche(i, i - 1), 'rund-knopf klein-rund')
      hoch.setAttribute('aria-label', o.name + ' nach oben')
      hoch.disabled = i === 0 || e.aufgeloest
      const runter = knopf('↓', () => tausche(i, i + 1), 'rund-knopf klein-rund')
      runter.setAttribute('aria-label', o.name + ' nach unten')
      runter.disabled = i === e.reihe.length - 1 || e.aufgeloest
      li.append(hoch, runter)
      liste.append(li)
    })
    function tausche(i, j) {
      ;[e.reihe[i], e.reihe[j]] = [e.reihe[j], e.reihe[i]]
      speichern()
      neu()
    }
    a.append(liste)
    if (!e.aufgeloest) a.append(knopf('Auflösen', () => ((e.aufgeloest = true), speichern(), neu())))
    else {
      const max = Math.max(...E.optionen.map((o) => o.wert))
      const balken = el('ul', 'balken-liste')
      ;[...E.optionen]
        .sort((x, y) => y.wert - x.wert)
        .forEach((o, rang) => {
          const li = el('li')
          const kopfz = el('span', 'balken-kopf')
          kopfz.append(el('span', null, o.name), el('span', 'balken-wert', 'etwa ' + zahl(o.wert) + ' t ' + o.einheit + (o.abgeleitet ? '*' : '')))
          const b = el('span', 'balken')
          const f = el('span')
          f.style.width = (100 * o.wert) / max + '%'
          b.append(f)
          const eigen = e.reihe.indexOf(o.id)
          li.append(kopfz, b, el('span', 'klein', 'Platz ' + (rang + 1) + ' – bei dir Platz ' + (eigen + 1)))
          balken.append(li)
        })
      a.append(balken)
      a.append(
        el(
          'p',
          'klein',
          'Werte: Wynes u. a. (2017), t CO₂-Äquivalente, Mittelwerte für Industrieländer – Größenordnungen, keine genauen Werte für dich. * aus der Studie abgeleitet (Verhältnis zur pflanzlichen Ernährung). Achtung: Der Flug zählt je Reise, die anderen Werte pro Jahr.',
        ),
      )
      a.append(
        textfeld('Was überrascht dich? Warum werden die wirksamsten Handlungen in Schulbüchern seltener genannt, wie die Studie feststellt?', e.refl, (v) => (e.refl = v), 3),
      )
      a.append(knopf('Neu ordnen', () => ((e.aufgeloest = false), speichern(), neu()), 'knopf leise klein'))
    }
    sec.append(a)

    // Teil B: Entscheidungsmatrix
    const b = el('div', 'teil karte-flaeche')
    b.append(el('h3', null, 'B · Eine Entscheidung abwägen'))
    const seg = el('div', 'segmente umbrechen')
    seg.setAttribute('role', 'group')
    seg.setAttribute('aria-label', 'Situation wählen')
    E.situationen.forEach((s) => {
      const k = knopf(s.titel, () => ((e.situation = s.id), speichern(), neu()), '')
      k.setAttribute('aria-pressed', e.situation === s.id ? 'true' : 'false')
      seg.append(k)
    })
    b.append(seg)
    const sit = E.situationen.find((s) => s.id === e.situation) || E.situationen[0]
    b.append(el('p', 'lage', sit.lage))
    b.append(
      el(
        'p',
        'klein',
        'Gib jedem Kriterium ein Gewicht (0 = egal, 3 = sehr wichtig) und bewerte jede Möglichkeit mit 1 (schlecht) bis 5 (gut). Die Summe ist Gewicht × Bewertung.',
      ),
    )
    const g = (e.gewichte[sit.id] = e.gewichte[sit.id] || {})
    const n = (e.noten[sit.id] = e.noten[sit.id] || {})
    const tabelleRahmen = el('div', 'tabelle-rahmen')
    const tab = el('table', 'matrix-tabelle')
    const thead = el('thead')
    const kr = el('tr')
    kr.append(el('th', null, 'Kriterium'), el('th', null, 'Gewicht'))
    sit.optionen.forEach((o) => kr.append(el('th', null, o)))
    thead.append(kr)
    tab.append(thead)
    const tbody = el('tbody')
    function wahlfeld(werte, wert, beschr, aendern) {
      const s = el('select', 'eingabe klein-wahl')
      s.setAttribute('aria-label', beschr)
      ;[['', '–'], ...werte.map((w) => [String(w), String(w)])].forEach(([v, t]) => {
        const o = el('option', null, t)
        o.value = v
        o.selected = String(wert ?? '') === v
        s.append(o)
      })
      s.addEventListener('change', () => {
        aendern(s.value === '' ? undefined : +s.value)
        speichern()
        summen()
      })
      return s
    }
    E.kriterien.forEach((k, ki) => {
      const tr = el('tr')
      tr.append(el('th', null, k))
      const tg = el('td')
      tg.append(wahlfeld([0, 1, 2, 3], g[ki], 'Gewicht ' + k, (v) => (g[ki] = v)))
      tr.append(tg)
      sit.optionen.forEach((o, oi) => {
        const td = el('td')
        td.append(wahlfeld([1, 2, 3, 4, 5], n[ki + '-' + oi], k + ': ' + o, (v) => (n[ki + '-' + oi] = v)))
        tr.append(td)
      })
      tbody.append(tr)
    })
    const sr = el('tr', 'summe')
    sr.append(el('th', null, 'Summe'), el('td'))
    const zellen = sit.optionen.map(() => el('td', 'summe-wert'))
    sr.append(...zellen)
    tbody.append(sr)
    tab.append(tbody)
    tabelleRahmen.append(tab)
    b.append(tabelleRahmen)
    function summen() {
      const s = sit.optionen.map((_, oi) => E.kriterien.reduce((acc, _k, ki) => acc + (g[ki] || 0) * (n[ki + '-' + oi] || 0), 0))
      const best = Math.max(...s)
      zellen.forEach((c, i) => {
        c.textContent = String(s[i])
        c.classList.toggle('vorn', best > 0 && s[i] === best)
      })
    }
    summen()
    b.append(el('p', 'klein', 'Für die Zeile CO₂-Bilanz hilft Teil A. Die Summe entscheidet nicht für dich – sie macht sichtbar, was dir wichtig ist.'))
    if (!e.abwaegung || typeof e.abwaegung !== 'object') e.abwaegung = {}
    b.append(
      textfeld(
        'Deine Entscheidung: Welche Möglichkeit wählst du, und was nimmst du dafür in Kauf? Wo widerspricht dein Bauchgefühl der Summe?',
        e.abwaegung[sit.id],
        (v) => (e.abwaegung[sit.id] = v),
        4,
      ),
    )
    sec.append(b)

    // Teil C: Reichweite
    const c = el('div', 'teil karte-flaeche')
    c.append(el('h3', null, 'C · Wie weit reicht der eigene Fußabdruck?'))
    c.append(
      el(
        'p',
        null,
        'Der Fußabdruck rechnet Emissionen Einzelnen zu. Viele Entscheidungen fallen aber gemeinsam: Fahrpläne, Mensa-Angebote, Gesetze. Studien zur Klimabildung betonen, dass Wissen über die Wirksamkeit von Handlungen Vorsätze zu wirksameren Handlungen fördern kann (Goldwert u. a. 2025) und dass Klimabildung auch die politische, gemeinsame Seite einbeziehen sollte (Kranz u. a. 2022).',
      ),
    )
    c.append(
      textfeld(
        'Verknüpfe mit der Nahrungskette: Welche Handlung aus B hätte – über viele Menschen gerechnet – Folgen für Sandaal und Seevögel? Welche Entscheidung müsste eher gemeinsam getroffen werden (z. B. Fischereiregeln)?',
        e.refl2,
        (v) => (e.refl2 = v),
        4,
      ),
    )
    sec.append(c)
  }

  // ---------- Stationen umschalten ----------
  const liste = $('stationen-liste')
  STATIONEN.forEach((s, i) => {
    const li = el('li')
    const b = knopf('', () => gehe(i), 'stationsknopf')
    b.append(el('span', 'stationsnr', i < 6 ? String(i + 1) : 'eA'), el('span', 'stationsname', s.dataset.titel))
    li.append(b)
    liste.append(li)
  })

  function neu() {
    const sec = STATIONEN[z.station]
    const y = window.scrollY
    sec.replaceChildren()
    ZEICHNER[sec.id](sec)
    window.scrollTo(0, y)
  }
  function gehe(i, fokus = true) {
    z.station = Math.max(0, Math.min(STATIONEN.length - 1, i))
    speichern()
    STATIONEN.forEach((s, j) => (s.hidden = j !== z.station))
    ;[...liste.querySelectorAll('button')].forEach((b, j) => b.setAttribute('aria-current', j === z.station ? 'step' : 'false'))
    neu()
    $('zurueck-knopf').disabled = z.station === 0
    $('weiter-knopf').textContent = z.station === 5 ? 'eA-Zusatz ›' : 'Weiter ›'
    $('weiter-knopf').hidden = z.station === STATIONEN.length - 1
    if (fokus) {
      document.querySelector('.stationen').scrollIntoView({ behavior: 'smooth', block: 'start' })
      const h = STATIONEN[z.station].querySelector('h2')
      if (h) h.focus({ preventScroll: true })
    }
  }
  $('zurueck-knopf').addEventListener('click', () => gehe(z.station - 1))
  $('weiter-knopf').addEventListener('click', () => gehe(z.station + 1))

  // Quellen
  E.quellen.forEach((q) => $('quellen-liste').append(el('li', null, q)))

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

  gehe(z.station, false)
})()
