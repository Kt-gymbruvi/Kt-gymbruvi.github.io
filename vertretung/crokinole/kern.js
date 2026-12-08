/*
 * Crokinole – Spielkern: Brett, Schnipp-Physik, Regeln, Wertung und Rechnerspieler.
 * Browser: window.Crokinole, Node: module.exports. Keine Zufallszahlen im Kern außer über `zufall` (für Tests wiederholbar).
 *
 * Maße in Zoll wie beim echten Brett (Spielfläche 26″, Schusslinie 24″, 10er-Ring 16″, 15er-Ring 8″,
 * Loch 1 3/8″, Scheiben 1 1/4″), Ursprung = Mitte, y zeigt nach unten (wie auf dem Bildschirm).
 * Sitze: 0 unten, 1 links, 2 oben, 3 rechts (Spielrichtung im Uhrzeigersinn). Zu zweit sitzen sich 0 und 2 gegenüber
 * (Team 0 und 1), zu viert spielen die Gegenüber zusammen (Team = Sitz % 2).
 *
 * Scheibe: { id, team, sitz, x, y, vx, vy, ort }  ort: 'vorrat' | 'brett' | 'loch' (20 Punkte) | 'graben' | 'weg' (nach Regel entfernt)
 * Welt:    { team: { sitz: team }, scheiben, schuss: { id, gegnerDa, kontaktGegner, bewegt:Set } | null }
 */
;(function () {
  'use strict'

  const K = {
    R_BRETT: 13, // Rand der Spielfläche, dahinter der Graben
    R_SCHUSS: 12, // Schusslinie (äußere Linie des 5er-Rings)
    R10: 8,
    R15: 4,
    R_LOCH: 0.6875,
    R: 0.625, // Scheibe
    R_STIFT: 0.22,
    REIBUNG: 30, // Zoll/s² Bremsung
    E_SCHEIBE: 0.9,
    E_STIFT: 0.7,
    DT: 1 / 240,
    WEITE_MIN: 1.5,
    WEITE_MAX: 44, // so weit rollt eine Scheibe ohne Hindernis bei voller Kraft
    LOCH_FANG: 0.3, // so nah an der Mitte fällt eine langsame Scheibe ins Loch
    LOCH_TEMPO: 6, // schnellere Scheiben springen über das Loch
  }
  // Acht Stifte auf dem 15er-Ring, je zwei vor jedem Sitz – die gerade Bahn zur Mitte bleibt frei
  const STIFTE = Array.from({ length: 8 }, (_, k) => {
    const a = Math.PI / 8 + (k * Math.PI) / 4
    return { x: K.R15 * Math.cos(a), y: K.R15 * Math.sin(a) }
  })
  const RAND = Math.asin(K.R / K.R_SCHUSS) + 0.004 // Abstand der Scheibe zu den Viertellinien

  /** Blickrichtung eines Sitzes (Winkel seiner Brettmitte von der Mitte aus). */
  const sitzWinkel = (sitz) => Math.PI / 2 + (sitz * Math.PI) / 2
  /** Erlaubter Bereich auf der Schusslinie: [von, bis] als Winkel. */
  const bereich = (sitz) => {
    const m = sitzWinkel(sitz)
    return [m - Math.PI / 4 + RAND, m + Math.PI / 4 - RAND]
  }
  const tempo = (s) => Math.hypot(s.vx, s.vy)
  const abstand = (s) => Math.hypot(s.x, s.y)

  /** Neue Runde: jede Person bekommt ihre Scheiben (zu zweit 12, zu viert 6). */
  function neueWelt(sitze) {
    const je = sitze.length === 4 ? 6 : 12
    const team = {}
    sitze.forEach((sitz, i) => (team[sitz] = sitze.length === 4 ? sitz % 2 : i))
    const scheiben = []
    sitze.forEach((sitz) => {
      for (let k = 0; k < je; k++) scheiben.push({ id: scheiben.length, team: team[sitz], sitz, x: 0, y: 0, vx: 0, vy: 0, ort: 'vorrat' })
    })
    return { team, scheiben, schuss: null }
  }

  const kopie = (w) => ({ team: w.team, scheiben: w.scheiben.map((s) => ({ ...s })), schuss: null })
  const vorrat = (w, sitz) => w.scheiben.filter((s) => s.sitz === sitz && s.ort === 'vorrat').length
  const aufBrett = (w) => w.scheiben.filter((s) => s.ort === 'brett')

  /** Startpunkt auf der Schusslinie. */
  const startpunkt = (phi) => ({ x: K.R_SCHUSS * Math.cos(phi), y: K.R_SCHUSS * Math.sin(phi) })

  /** Darf hier eine Scheibe angesetzt werden (im eigenen Viertel, nicht auf einer anderen)? */
  function platzFrei(w, sitz, phi) {
    const [von, bis] = bereich(sitz)
    const d = normWinkel(phi - sitzWinkel(sitz)) + sitzWinkel(sitz)
    if (d < von - 1e-9 || d > bis + 1e-9) return false
    const p = startpunkt(phi)
    return aufBrett(w).every((s) => Math.hypot(s.x - p.x, s.y - p.y) >= 2 * K.R)
  }
  function normWinkel(a) {
    while (a > Math.PI) a -= 2 * Math.PI
    while (a < -Math.PI) a += 2 * Math.PI
    return a
  }
  /** Zeigt die Richtung ins Brett hinein? (nach innen, nicht entlang der Linie) */
  function richtungOk(phi, richtung) {
    return Math.cos(richtung - (phi + Math.PI)) > 0.17
  }
  /** Weite (wie weit die Scheibe frei rollen würde) → Anfangstempo. */
  const tempoAusWeite = (weite) => Math.sqrt(2 * K.REIBUNG * weite)

  /** Setzt die nächste Scheibe des Sitzes an und gibt ihr Schwung. Gibt die Scheibe zurück (oder null). */
  function schiesse(w, sitz, phi, richtung, weite) {
    const s = w.scheiben.find((t) => t.sitz === sitz && t.ort === 'vorrat')
    if (!s) return null
    const p = startpunkt(phi)
    const v = tempoAusWeite(Math.max(K.WEITE_MIN, Math.min(K.WEITE_MAX, weite)))
    Object.assign(s, { x: p.x, y: p.y, vx: v * Math.cos(richtung), vy: v * Math.sin(richtung), ort: 'brett' })
    w.schuss = {
      id: s.id,
      team: s.team,
      gegnerDa: w.scheiben.some((t) => t.ort === 'brett' && t.team !== s.team),
      kontaktGegner: false,
      bewegt: new Set(),
    }
    return s
  }

  /** Ein Zeitschritt. Gibt true zurück, solange sich noch etwas bewegt. */
  function schritt(w) {
    const dt = K.DT
    const bremse = K.REIBUNG * dt
    const aktiv = w.scheiben.filter((s) => s.ort === 'brett')
    let laeuft = false
    for (const s of aktiv) {
      const v = tempo(s)
      if (v === 0) continue
      if (v <= bremse) {
        s.vx = s.vy = 0
        continue
      }
      const f = (v - bremse) / v
      s.vx *= f
      s.vy *= f
      s.x += s.vx * dt
      s.y += s.vy * dt
      laeuft = true
    }
    if (!laeuft) return false
    const zwei = 2 * K.R
    for (let i = 0; i < aktiv.length; i++) {
      const a = aktiv[i]
      for (let j = i + 1; j < aktiv.length; j++) {
        const b = aktiv[j]
        if (a.vx === 0 && a.vy === 0 && b.vx === 0 && b.vy === 0) continue
        const dx = b.x - a.x
        const dy = b.y - a.y
        const d2 = dx * dx + dy * dy
        if (d2 >= zwei * zwei || d2 === 0) continue
        const d = Math.sqrt(d2)
        const nx = dx / d
        const ny = dy / d
        const vrel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
        const ueber = (zwei - d) / 2
        a.x -= nx * ueber
        a.y -= ny * ueber
        b.x += nx * ueber
        b.y += ny * ueber
        if (vrel > 0) {
          const j2 = ((1 + K.E_SCHEIBE) / 2) * vrel
          a.vx -= j2 * nx
          a.vy -= j2 * ny
          b.vx += j2 * nx
          b.vy += j2 * ny
          beruehrung(w, a, b)
        }
      }
    }
    const zs = K.R + K.R_STIFT
    for (const s of aktiv) {
      if (s.vx === 0 && s.vy === 0) continue
      for (const p of STIFTE) {
        const dx = s.x - p.x
        const dy = s.y - p.y
        const d2 = dx * dx + dy * dy
        if (d2 >= zs * zs) continue
        const d = Math.sqrt(d2) || 1e-6
        const nx = dx / d
        const ny = dy / d
        const vn = s.vx * nx + s.vy * ny
        if (vn < 0) {
          s.vx -= (1 + K.E_STIFT) * vn * nx
          s.vy -= (1 + K.E_STIFT) * vn * ny
        }
        s.x = p.x + nx * zs
        s.y = p.y + ny * zs
      }
      const r = abstand(s)
      if (r < K.LOCH_FANG && tempo(s) < K.LOCH_TEMPO) {
        Object.assign(s, { ort: 'loch', x: 0, y: 0, vx: 0, vy: 0 })
      } else if (r > K.R_BRETT) {
        insGraben(s)
      }
    }
    return true
  }

  function beruehrung(w, a, b) {
    const sch = w.schuss
    if (!sch) return
    if (a.team !== b.team) sch.kontaktGegner = true
    for (const s of [a, b]) if (s.id !== sch.id && s.team === sch.team) sch.bewegt.add(s.id)
  }

  function insGraben(s, ort) {
    const a = Math.atan2(s.y, s.x)
    const r = K.R_BRETT + 0.75
    Object.assign(s, { ort: ort || 'graben', x: r * Math.cos(a), y: r * Math.sin(a), vx: 0, vy: 0 })
  }

  /** Lässt den Schuss bis zum Stillstand laufen (für Rechner und Tests). */
  function simuliere(w, grenze = 6000) {
    let n = 0
    while (schritt(w) && n++ < grenze);
    for (const s of w.scheiben) s.vx = s.vy = 0
  }

  /**
   * Regeln nach dem Schuss anwenden. Gibt { foul, entfernt: [ids], zwanzig: [ids], grund } zurück.
   *  - Lagen gegnerische Scheiben auf dem Brett, muss der Schuss eine davon treffen (direkt oder über eine eigene).
   *    Sonst kommen die geschossene und alle dabei bewegten eigenen Scheiben vom Brett.
   *  - Lag keine gegnerische Scheibe da, muss die geschossene Scheibe den 15er-Ring erreichen (Linie berühren reicht).
   *  - Scheiben, die die Schusslinie berühren oder außerhalb liegen, kommen vom Brett.
   */
  function auswerten(w, vorher) {
    const sch = w.schuss
    const erg = { foul: false, entfernt: [], zwanzig: [], grund: '' }
    if (!sch) return erg
    const geschossen = w.scheiben[sch.id]
    const warImLoch = new Set((vorher || []).filter((s) => s.ort === 'loch').map((s) => s.id))
    if (sch.gegnerDa && !sch.kontaktGegner) {
      erg.foul = true
      erg.grund = 'keine gegnerische Scheibe getroffen'
      for (const s of [geschossen, ...[...sch.bewegt].map((id) => w.scheiben[id])]) {
        if (s.ort === 'brett' || (s.ort === 'loch' && !warImLoch.has(s.id))) {
          insGraben(s, 'weg')
          erg.entfernt.push(s.id)
        }
      }
    } else if (!sch.gegnerDa && geschossen.ort === 'brett' && abstand(geschossen) - K.R > K.R15) {
      erg.grund = 'leeres Brett: die Scheibe muss den 15er-Ring erreichen'
      insGraben(geschossen, 'weg')
      erg.entfernt.push(geschossen.id)
    }
    for (const s of w.scheiben) {
      if (s.ort === 'brett' && abstand(s) + K.R >= K.R_SCHUSS) {
        insGraben(s, 'weg')
        erg.entfernt.push(s.id)
      }
      if (s.ort === 'loch' && !warImLoch.has(s.id)) erg.zwanzig.push(s.id)
    }
    w.schuss = null
    return erg
  }

  /** Wert einer liegenden Scheibe: Wer eine Linie berührt, zählt den kleineren Ring. */
  function wertVon(s) {
    if (s.ort === 'loch') return 20
    if (s.ort !== 'brett') return 0
    const r = abstand(s) + K.R
    if (r <= K.R15) return 15
    if (r <= K.R10) return 10
    if (r < K.R_SCHUSS) return 5
    return 0
  }
  /** Punkte beider Teams in dieser Runde (vor dem Verrechnen). */
  function zaehlen(w) {
    const p = [0, 0]
    for (const s of w.scheiben) p[s.team] += wertVon(s)
    return p
  }
  /** Verrechnen: Nur die Differenz zählt, für das Team mit mehr Punkten. */
  function rundenErgebnis(w) {
    const p = zaehlen(w)
    const d = p[0] - p[1]
    return { roh: p, gewinn: [Math.max(0, d), Math.max(0, -d)] }
  }

  // ---------- Rechnerspieler ----------
  const STUFEN = {
    1: { orte: 5, ziele: 3, streuWinkel: 0.05, streuWeite: 0.15, proben: 0 },
    2: { orte: 7, ziele: 6, streuWinkel: 0.03, streuWeite: 0.09, proben: 0 },
    3: { orte: 9, ziele: 8, streuWinkel: 0.018, streuWeite: 0.06, proben: 4 },
  }

  /** Probiert einen Schuss in einer Kopie aus und gibt den Vorteil des eigenen Teams zurück. */
  function probiere(w, sitz, phi, richtung, weite) {
    const k = kopie(w)
    const vorher = k.scheiben.map((s) => ({ ...s }))
    if (!schiesse(k, sitz, phi, richtung, weite)) return -1e9
    simuliere(k)
    auswerten(k, vorher)
    const p = zaehlen(k)
    const team = k.team[sitz]
    let wert = p[team] - p[1 - team]
    // kleine Vorliebe für eigene Scheiben nah der Mitte (schwerer zu treffen) und gegen Scheiben in offener Bahn
    for (const s of k.scheiben) if (s.ort === 'brett' && s.team === team) wert += 0.15 * (K.R10 - Math.min(K.R10, abstand(s)))
    return wert
  }

  /** Kandidaten für Schüsse: Mitte, gegnerische Scheiben (gerade und seitlich anschneiden), eigene antippen. */
  function kandidaten(w, sitz, st, zufall) {
    const [von, bis] = bereich(sitz)
    const orte = []
    for (let i = 0; i < st.orte; i++) orte.push(von + ((bis - von) * (i + 0.5)) / st.orte)
    orte.push(von + (bis - von) * zufall())
    const team = w.team[sitz]
    const brett = aufBrett(w)
    const gegner = brett.filter((s) => s.team !== team).sort((a, b) => wertVon(b) - wertVon(a) || abstand(a) - abstand(b))
    const eigene = brett.filter((s) => s.team === team).sort((a, b) => abstand(a) - abstand(b))
    const liste = []
    for (const phi of orte) {
      if (!platzFrei(w, sitz, phi)) continue
      const p = startpunkt(phi)
      const zu = (zx, zy, weiten) => {
        const r = Math.atan2(zy - p.y, zx - p.x)
        if (!richtungOk(phi, r)) return
        for (const weite of weiten) liste.push({ phi, richtung: r, weite })
      }
      const dMitte = Math.hypot(p.x, p.y)
      zu(0, 0, [dMitte - 0.4, dMitte, dMitte + 0.6, dMitte - 2.5])
      for (const g of gegner.slice(0, st.ziele)) {
        const d = Math.hypot(g.x - p.x, g.y - p.y)
        const nx = -(g.y - p.y) / d
        const ny = (g.x - p.x) / d
        for (const seit of [0, -0.7, 0.7]) zu(g.x + nx * seit * K.R, g.y + ny * seit * K.R, [d + 3, d + 9, d + 20, K.WEITE_MAX])
      }
      for (const e of eigene.slice(0, 2)) {
        const d = Math.hypot(e.x - p.x, e.y - p.y)
        zu(e.x, e.y, [d + 1.5, d + 5])
      }
    }
    return liste
  }

  /**
   * Wählt einen Schuss für den Rechner. stufe 1–3. Gibt { phi, richtung, weite } zurück (schon mit Streuung).
   * Läuft synchron; im Browser in einem Zug (ca. 0,1–0,8 s je nach Stellung).
   */
  function rechnerSchuss(w, sitz, stufe, zufall = Math.random) {
    const st = STUFEN[stufe] || STUFEN[2]
    const liste = kandidaten(w, sitz, st, zufall)
    if (!liste.length) {
      // Notfall: irgendein freier Platz, gerade zur Mitte
      const [von, bis] = bereich(sitz)
      for (let i = 0; i <= 40; i++) {
        const phi = von + ((bis - von) * i) / 40
        if (platzFrei(w, sitz, phi)) return { phi, richtung: phi + Math.PI, weite: K.R_SCHUSS }
      }
      const phi = sitzWinkel(sitz)
      return { phi, richtung: phi + Math.PI, weite: K.R_SCHUSS }
    }
    for (const k of liste) k.wert = probiere(w, sitz, k.phi, k.richtung, k.weite)
    liste.sort((a, b) => b.wert - a.wert)
    let wahl = liste[0]
    if (st.proben) {
      // Schwer: die besten Schüsse auch mit kleinen Fehlern prüfen – lieber sicher als knapp
      let best = -1e9
      for (const k of liste.slice(0, 6)) {
        let summe = k.wert
        for (let i = 0; i < st.proben; i++) {
          summe += probiere(w, sitz, k.phi, k.richtung + (zufall() - 0.5) * 2 * st.streuWinkel * 2, k.weite * (1 + (zufall() - 0.5) * 2 * st.streuWeite * 2))
        }
        const mittel = summe / (st.proben + 1)
        if (mittel > best) {
          best = mittel
          wahl = k
        }
      }
    } else if (stufe === 1 && liste.length > 3 && zufall() < 0.35) {
      wahl = liste[1 + Math.floor(zufall() * Math.min(4, liste.length - 1))]
    }
    const streu = (a) => (zufall() + zufall() - 1) * a
    let richtung = wahl.richtung + streu(st.streuWinkel)
    if (!richtungOk(wahl.phi, richtung)) richtung = wahl.richtung
    return { phi: wahl.phi, richtung, weite: Math.max(K.WEITE_MIN, Math.min(K.WEITE_MAX, wahl.weite * (1 + streu(st.streuWeite)))) }
  }

  const api = {
    K,
    STIFTE,
    sitzWinkel,
    bereich,
    neueWelt,
    kopie,
    vorrat,
    aufBrett,
    startpunkt,
    platzFrei,
    richtungOk,
    normWinkel,
    schiesse,
    schritt,
    simuliere,
    auswerten,
    wertVon,
    zaehlen,
    rundenErgebnis,
    rechnerSchuss,
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else window.Crokinole = api
})()
