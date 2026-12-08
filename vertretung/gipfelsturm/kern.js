/*
 * Gipfelsturm – Spielkern: Würfeln, Klettern, Absturz, Lager, Sturm, Wertung und Rechnerspieler.
 * Browser: window.Gipfelsturm, Node: module.exports. Zufall nur über `zufall` (für Tests wiederholbar).
 *
 * Regeln (eigenes Spiel der Plattform):
 *  - Sechs Routen, Route k gehört zur Augenzahl k. Länge, Lager und Punkte stehen in ROUTEN.
 *  - Gewürfelt wird mit drei Würfeln. Pro Zug klettert man auf höchstens zwei Routen; jeder Wurf darf eine neue
 *    Route hinzunehmen. Jeder Würfel mit der Zahl einer eigenen Route bringt 1 Schritt, zwei gleiche 3, drei gleiche 5.
 *  - Passt kein Würfel (Route schon bestiegen, Sturm, schon zwei andere Routen): Absturz. Man fällt auf den Stand vom
 *    Zugbeginn zurück – oder nur bis zum Lager, wenn man es in diesem Zug erreicht hat.
 *  - Nach jedem Wurf: weiterwürfeln oder sichern. Sichern übernimmt alle Schritte.
 *  - Sturm: In jeder Runde ist eine Route gesperrt (für alle).
 *  - Gipfel: Wer zuerst oben ist, bekommt die vollen Punkte der Route, alle Späteren die Hälfte (aufgerundet).
 *  - Sieg: Wer nach dem Sichern die Zielpunkte erreicht. Sind alle Gipfel von allen bestiegen, gewinnt, wer mehr hat.
 */
;(function () {
  'use strict'

  const ROUTEN = [
    { name: 'Waldsteig', laenge: 4, lager: 2, punkte: 2 },
    { name: 'Geröllfeld', laenge: 5, lager: 3, punkte: 3 },
    { name: 'Gletscher', laenge: 6, lager: 3, punkte: 4 },
    { name: 'Nordwand', laenge: 7, lager: 4, punkte: 5 },
    { name: 'Eisgrat', laenge: 8, lager: 4, punkte: 6 },
    { name: 'Gipfelgrat', laenge: 9, lager: 5, punkte: 7 },
  ]
  const SCHRITTE = [0, 1, 3, 5]

  /** Neues Spiel. spieler: [{ name, mensch, stufe }] */
  function neuesSpiel(spieler, ziel, zufall = Math.random) {
    const s = {
      spieler: spieler.map((p) => ({ ...p, pos: ROUTEN.map(() => 0), punkte: 0 })),
      ziel,
      gipfel: ROUTEN.map(() => []), // Reihenfolge der Spieler, die oben sind
      dran: 0,
      runde: 1,
      sturm: -1,
      zug: null,
      sieger: -1,
    }
    s.sturm = neuerSturm(s, zufall)
    zugBeginn(s)
    return s
  }

  /** Sturm auf einer Route, auf der noch jemand klettern kann. */
  function neuerSturm(s, zufall) {
    const offen = ROUTEN.map((_, k) => k).filter((k) => s.spieler.some((p) => p.pos[k] < ROUTEN[k].laenge))
    if (offen.length <= 2) return -1
    let k
    do k = offen[Math.floor(zufall() * offen.length)]
    while (k === s.sturm && offen.length > 1)
    return k
  }

  function zugBeginn(s) {
    s.zug = { aktiv: [], tmp: s.spieler[s.dran].pos.slice(), wurf: null, wahl: null, absturz: false, wuerfe: 0 }
  }

  /** Kann der Spieler auf Route k klettern (Zahl k+1)? */
  function frei(s, k) {
    const z = s.zug
    return k !== s.sturm && z.tmp[k] < ROUTEN[k].laenge && (z.aktiv.includes(k) || z.aktiv.length < 2)
  }

  /** Möglichkeiten für einen Wurf: Liste der Routen, die neu hinzukommen könnten (leer = nur bekannte Routen). */
  function moeglichkeiten(s, wurf) {
    const z = s.zug
    const zahlen = [...new Set(wurf.map((w) => w - 1))].filter((k) => frei(s, k))
    const bekannt = zahlen.filter((k) => z.aktiv.includes(k) && z.tmp[k] < ROUTEN[k].laenge)
    const neu = zahlen.filter((k) => !z.aktiv.includes(k))
    return { geht: zahlen.length > 0, bekannt, neu }
  }

  /** Würfeln. Gibt { wurf, absturz, neu } zurück; ist `neu` länger als 1, muss wähle() gerufen werden. */
  function wuerfeln(s, zufall = Math.random) {
    const z = s.zug
    const wurf = [0, 0, 0].map(() => 1 + Math.floor(zufall() * 6))
    z.wurf = wurf
    z.wuerfe++
    const m = moeglichkeiten(s, wurf)
    if (!m.geht) {
      absturz(s)
      return { wurf, absturz: true, neu: [] }
    }
    if (m.neu.length <= 1 || z.aktiv.length >= 2) {
      // nichts zu entscheiden: höchstens eine neue Route, die kommt automatisch dazu
      ziehe(s, m.neu.length && z.aktiv.length < 2 ? m.neu[0] : -1)
      return { wurf, absturz: false, neu: [] }
    }
    // Neue Route wählen; bekannte Routen werden in jedem Fall bewegt
    z.wahl = m.neu
    return { wurf, absturz: false, neu: m.neu }
  }

  /** Neue Route k nehmen (aus z.wahl) und Würfel anwenden. */
  function waehle(s, k) {
    if (!s.zug.wahl || !s.zug.wahl.includes(k)) return false
    s.zug.wahl = null
    ziehe(s, k)
    return true
  }

  function ziehe(s, neu) {
    const z = s.zug
    if (neu >= 0 && !z.aktiv.includes(neu)) z.aktiv.push(neu)
    for (const k of z.aktiv) {
      const n = z.wurf.filter((w) => w - 1 === k).length
      if (!n || k === s.sturm) continue
      z.tmp[k] = Math.min(ROUTEN[k].laenge, z.tmp[k] + SCHRITTE[n])
    }
  }

  /** Wohin fällt man auf Route k zurück? */
  function rueckfall(s, k) {
    const alt = s.spieler[s.dran].pos[k]
    const l = ROUTEN[k].lager
    return alt < l && s.zug.tmp[k] >= l ? l : alt
  }

  function absturz(s) {
    const z = s.zug
    const p = s.spieler[s.dran]
    for (const k of z.aktiv) p.pos[k] = rueckfall(s, k)
    z.absturz = true
  }

  /** Sichern: Schritte übernehmen, Gipfel werten. Gibt neu bestiegene Gipfel zurück. */
  function sichern(s) {
    const p = s.spieler[s.dran]
    const oben = []
    for (const k of s.zug.aktiv) {
      p.pos[k] = s.zug.tmp[k]
      if (p.pos[k] >= ROUTEN[k].laenge && !s.gipfel[k].includes(s.dran)) {
        const erster = s.gipfel[k].length === 0
        s.gipfel[k].push(s.dran)
        const pkt = erster ? ROUTEN[k].punkte : Math.ceil(ROUTEN[k].punkte / 2)
        p.punkte += pkt
        oben.push({ k, punkte: pkt, erster })
      }
    }
    if (p.punkte >= s.ziel) s.sieger = s.dran
    else if (s.spieler.every((x) => x.pos.every((v, k) => v >= ROUTEN[k].laenge))) {
      const best = Math.max(...s.spieler.map((x) => x.punkte))
      s.sieger = s.spieler.findIndex((x) => x.punkte === best)
    }
    return oben
  }

  /** Nächster Spieler (nach Sichern oder Absturz). Neue Runde: neuer Sturm. */
  function weiter(s, zufall = Math.random) {
    s.dran = (s.dran + 1) % s.spieler.length
    if (s.dran === 0) {
      s.runde++
      s.sturm = neuerSturm(s, zufall)
    }
    zugBeginn(s)
  }

  // ---------- Rechnerspieler ----------
  const ALLE_WUERFE = []
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) ALLE_WUERFE.push([a, b, c])

  /** Wahrscheinlichkeit, beim nächsten Wurf abzustürzen. */
  function absturzRisiko(s) {
    let n = 0
    for (const w of ALLE_WUERFE) if (!moeglichkeiten(s, w).geht) n++
    return n / ALLE_WUERFE.length
  }

  /** Wert eines Schritts auf Route k für den Spieler am Zug (Punkte je Schritt, mehr bei offenem Erstgipfel). */
  function schrittWert(s, k) {
    const r = ROUTEN[k]
    const voll = s.gipfel[k].length === 0 ? r.punkte : Math.ceil(r.punkte / 2)
    return voll / r.laenge
  }

  /** Was wäre beim Absturz verloren? */
  function einsatz(s) {
    let v = 0
    for (const k of s.zug.aktiv) v += (s.zug.tmp[k] - rueckfall(s, k)) * schrittWert(s, k)
    return v
  }

  /** Erwarteter Gewinn des nächsten Wurfs (grob: mittlere Schritte auf den aktiven bzw. möglichen Routen). */
  function erwartung(s) {
    let summe = 0
    for (const w of ALLE_WUERFE) {
      const m = moeglichkeiten(s, w)
      if (!m.geht) continue
      let best = 0
      const kandidaten = s.zug.aktiv.length < 2 && m.neu.length ? m.neu : [-1]
      for (const neu of kandidaten) {
        let v = 0
        const aktiv = neu >= 0 ? [...s.zug.aktiv, neu] : s.zug.aktiv
        for (const k of aktiv) {
          const n = w.filter((x) => x - 1 === k).length
          if (!n || k === s.sturm) continue
          const rest = ROUTEN[k].laenge - s.zug.tmp[k]
          v += Math.min(rest, SCHRITTE[n]) * schrittWert(s, k)
        }
        best = Math.max(best, v)
      }
      summe += best
    }
    return summe / ALLE_WUERFE.length
  }

  /** Neue Route wählen: lieber Routen, auf denen man schon weit ist oder die viel wert sind. */
  function rechnerWahl(s, wahl) {
    let best = wahl[0]
    let bw = -1
    for (const k of wahl) {
      const r = ROUTEN[k]
      const rest = r.laenge - s.zug.tmp[k]
      const w = schrittWert(s, k) * (1 + 1.5 / rest) + (s.zug.tmp[k] >= r.lager ? 0.05 : 0)
      if (w > bw) {
        bw = w
        best = k
      }
    }
    return best
  }

  /** Weiterwürfeln? stufe 1–3. */
  function rechnerWeiter(s, stufe, zufall = Math.random) {
    const z = s.zug
    const p = s.spieler[s.dran]
    // Gipfel erreicht, der zum Sieg reicht: sofort sichern
    let gewinn = 0
    for (const k of z.aktiv) {
      if (z.tmp[k] >= ROUTEN[k].laenge && p.pos[k] < ROUTEN[k].laenge) gewinn += s.gipfel[k].length ? Math.ceil(ROUTEN[k].punkte / 2) : ROUTEN[k].punkte
    }
    if (gewinn && p.punkte + gewinn >= s.ziel) return false
    if (stufe === 1) {
      // Leicht: würfelt nach Gefühl 2–4 Mal
      return z.wuerfe < 2 + Math.floor(zufall() * 3)
    }
    const risiko = absturzRisiko(s)
    const verlust = einsatz(s)
    const plus = erwartung(s)
    // Mittel ist vorsichtig, Schwer mutiger (in Simulationen gewinnt Mut: ca. 58 % gegen Mittel)
    const mut = stufe === 3 ? 1.6 : 0.85
    return plus * mut > risiko * verlust
  }

  const api = {
    ROUTEN,
    SCHRITTE,
    neuesSpiel,
    wuerfeln,
    waehle,
    sichern,
    weiter,
    frei,
    moeglichkeiten,
    rueckfall,
    absturzRisiko,
    einsatz,
    erwartung,
    rechnerWahl,
    rechnerWeiter,
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else window.Gipfelsturm = api
})()
