/* Stoppuhr für Läufe – Shuttle-Run: Bahnen je Stufe und Notenpunkte.
   Übernommen aus dem Leichtathletik-Rechner der Lehrkraft (Claude-Artefakt), damit beide gleich zählen und werten.
   Notenpunkte: Vorschlag „Version A (anspruchsvoll)“, NICHT amtlich – vor dem Einsatz Beschluss der Fachkonferenz.
   Die Stoppuhr zeigt sie nur angemeldeten Lehrkräften (Sichtschutz; die Tabelle selbst ist öffentlich lesbar).
   Hier stehen keine Daten von Schülerinnen und Schülern. */
;(function () {
  'use strict'

  // Bahnen je Stufe (Index = Stufe 1–21) nach dem Standardprotokoll, wie im Leichtathletik-Rechner
  const BAHNEN_JE_STUFE = [0, 7, 8, 8, 9, 9, 10, 10, 11, 11, 11, 12, 12, 13, 13, 13, 14, 14, 15, 15, 16, 16]

  // Schwellen für 15 … 01 NP als [Stufe, Bahn], Original-Tabelle (Leistungskurs); dazwischen gilt der niedrigere Wert
  const SCHWELLEN = {
    m: [[12, 12], [12, 6], [11, 12], [11, 6], [10, 11], [10, 6], [9, 11], [9, 6], [8, 11], [8, 6], [7, 10], [7, 5], [6, 10], [6, 5], [5, 9]],
    w: [[9, 11], [9, 6], [8, 11], [8, 6], [7, 10], [7, 5], [6, 10], [6, 5], [5, 9], [5, 5], [4, 9], [4, 5], [3, 8], [3, 4], [2, 8]],
  }
  // Faktoren für Klasse 5–11 (Index 0–6), aus der Original-Tabelle hochgerechnet – Vorschlag, nicht amtlich
  const FAKTOR = {
    m: [0.45, 0.52, 0.59, 0.66, 0.74, 0.83, 0.91],
    w: [0.5, 0.57, 0.64, 0.71, 0.78, 0.85, 0.93],
  }

  /** Bahnen insgesamt bis Stufe s, Bahn b */
  const gesamt = (s, b) => {
    let t = 0
    for (let i = 1; i < s; i++) t += BAHNEN_JE_STUFE[i]
    return t + b
  }

  /** Schwellen in Bahnen insgesamt; stufe = 'LK' (Original) oder 5–11 (hochgerechnet wie im Rechner) */
  function schwellen(geschlecht, stufe) {
    const roh = SCHWELLEN[geschlecht].map(([s, b]) => gesamt(s, b))
    const n = Number(stufe)
    if (!(n >= 5 && n <= 11)) return roh
    const k = FAKTOR[geschlecht][n - 5]
    const t = roh.map((x) => Math.round(x * k))
    for (let i = 1; i < t.length; i++) if (t[i] >= t[i - 1]) t[i] = t[i - 1] - 1 // jede Stufe bleibt unterscheidbar
    return t
  }

  /** Notenpunkte (0–15) für geschaffte Bahnen insgesamt */
  function notenpunkte(bahnen, geschlecht, stufe) {
    const t = schwellen(geschlecht, stufe)
    for (let i = 0; i < t.length; i++) if (bahnen >= t[i]) return 15 - i
    return 0
  }

  window.ShuttleWertung = { BAHNEN_JE_STUFE, notenpunkte, schwellen }
})()
