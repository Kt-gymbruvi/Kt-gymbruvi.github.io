/* Lehrraum – Stundenplan der Lehrkraft für „Meine Klassen“ (welche Klasse läuft gerade?).
   Quelle: der verschlüsselte Auszug „namen“, den das Notenbuch für Tafel und Startseite schreibt (lr_tresore).
   Entschlüsselt mit dem Schlüsselbund dieses Geräts; behalten werden nur die Stundenpläne (Zeiten der Doppelstunden
   und Zuordnung zu Lerngruppen-Kennungen), die Namen im Auszug werden sofort verworfen. Nichts wird gespeichert oder
   gesendet; ohne Anmeldung, Bund oder Stundenplan bleibt alles wie bisher.
   Version 1 hat einen Plan (`stundenplan`), Version 2 mehrere mit „gültig ab“ (`stundenplaene`, SPEC-auszug-namen-v2
   im Lehrraum-Repo). Gleiche Regeln wie im Notenbuch und in Lehrraum (src/kern/stundenplan.ts):
   am Tag d gilt der Plan mit dem spätesten `ab` ≤ d (`ab: null` gilt ohne Anfang);
   „Mo-0“ gilt jede Woche, „Mo-0@g“/„Mo-0@u“ in gerader/ungerader ISO-Kalenderwoche ('__none' = frei);
   eine Stunde gilt ab 5 Minuten vor Beginn bis zum Ende als laufend. */
;(function () {
  'use strict'

  const TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr']
  const istZeit = (x) => typeof x === 'string' && /^\d{1,2}:\d{2}$/.test(x)
  const minuten = (t) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }

  const istDatum = (x) => {
    if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false
    const [j, m, t] = x.split('-').map(Number)
    const d = new Date(Date.UTC(j, m - 1, t))
    return d.getUTCFullYear() === j && d.getUTCMonth() === m - 1 && d.getUTCDate() === t
  }

  /** Prüft einen Plan aus dem Auszug; null, wenn er nicht stimmt */
  function pruefeEinen(roh, ab) {
    if (!roh || typeof roh !== 'object' || !Array.isArray(roh.stunden) || !roh.plan || typeof roh.plan !== 'object' || Array.isArray(roh.plan)) return null
    const stunden = roh.stunden.slice(0, 12).map((s) => (s && istZeit(s.von) && istZeit(s.bis) ? { von: s.von, bis: s.bis } : null))
    const plan = {}
    for (const [k, v] of Object.entries(roh.plan)) {
      if (/^(Mo|Di|Mi|Do|Fr)-\d{1,2}(@[gu])?$/.test(k) && typeof v === 'string' && v.length > 0 && v.length <= 64) plan[k] = v
    }
    return { ab, stunden, plan }
  }

  /** Stundenpläne aus dem Auszug (Version 1 oder 2): sortiert nach `ab`, null zuerst, höchstens 6; leer, wenn keiner */
  function pruefe(auszug) {
    if (!auszug || auszug.schema !== 'notenbuch/namen') return []
    if (auszug.version === 1) {
      const p = pruefeEinen(auszug.stundenplan, null)
      return p ? [p] : []
    }
    if (auszug.version !== 2 || !Array.isArray(auszug.stundenplaene)) return []
    const plaene = []
    for (const roh of auszug.stundenplaene) {
      const ab = roh && typeof roh === 'object' ? roh.ab : undefined
      if (ab !== null && !istDatum(ab)) continue
      if (plaene.some((p) => p.ab === ab)) continue
      const p = pruefeEinen(roh, ab)
      if (p) plaene.push(p)
    }
    plaene.sort((x, y) => (x.ab === y.ab ? 0 : x.ab === null ? -1 : y.ab === null ? 1 : x.ab < y.ab ? -1 : 1))
    return plaene.slice(0, 6)
  }

  /** Lädt die Stundenpläne; `holeTresor(art)` liefert die verschlüsselte Zeile. Nie ein Fehler – notfalls null. */
  async function laden(holeTresor) {
    try {
      const SB = window.LehrraumSchluessel
      if (!SB || !SB.entschluessle) return null
      const plaene = pruefe(await SB.entschluessle(await holeTresor('namen')))
      return plaene.length ? plaene : null
    } catch {
      return null
    }
  }

  const zweistellig = (n) => String(n).padStart(2, '0')
  const datumVon = (dt) => dt.getFullYear() + '-' + zweistellig(dt.getMonth() + 1) + '-' + zweistellig(dt.getDate())

  /** Der am Tag `datum` (JJJJ-MM-TT) gültige Plan, sonst null */
  function planAm(plaene, datum) {
    let gilt = null
    for (const p of plaene || []) if (p.ab === null || p.ab <= datum) gilt = p
    return gilt
  }

  function isoWoche(dt) {
    const d = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()))
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7))
    const jahresanfang = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil(((d - jahresanfang) / 864e5 + 1) / 7)
  }

  /** Kennung der Notenbuch-Lerngruppe, die jetzt (oder zum Zeitpunkt `jetzt`) Unterricht hat, sonst null */
  function laufende(plaene, jetzt = new Date()) {
    const stundenplan = planAm(plaene, datumVon(jetzt))
    if (!stundenplan) return null
    const tag = jetzt.getDay() - 1
    if (tag < 0 || tag > 4) return null
    const min = jetzt.getHours() * 60 + jetzt.getMinutes()
    const woche = isoWoche(jetzt) % 2 === 0 ? 'g' : 'u'
    for (let i = 0; i < stundenplan.stunden.length; i++) {
      const s = stundenplan.stunden[i]
      if (!s || min < minuten(s.von) - 5 || min > minuten(s.bis)) continue
      const schluessel = TAGE[tag] + '-' + i
      const besonders = stundenplan.plan[schluessel + '@' + woche]
      const id = besonders === '__none' ? null : besonders || stundenplan.plan[schluessel]
      if (id && id !== '__none') return id
    }
    return null
  }

  window.LehrraumStundenplan = { laden, laufende, pruefe, planAm }
})()
