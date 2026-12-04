/* Lehrraum – Stundenplan der Lehrkraft für „Meine Klassen“ (welche Klasse läuft gerade?).
   Quelle: der verschlüsselte Auszug „namen“, den das Notenbuch für Tafel und Startseite schreibt (lr_tresore).
   Entschlüsselt mit dem Schlüsselbund dieses Geräts; behalten wird nur `stundenplan` (Zeiten der Doppelstunden und
   Zuordnung zu Lerngruppen-Kennungen), die Namen im Auszug werden sofort verworfen. Nichts wird gespeichert oder
   gesendet; ohne Anmeldung, Bund oder Stundenplan bleibt alles wie bisher. Gleiche Regeln wie im Notenbuch:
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

  /** Prüft den Stundenplan aus dem Auszug; null, wenn er fehlt oder nicht stimmt */
  function pruefe(roh) {
    if (!roh || typeof roh !== 'object' || !Array.isArray(roh.stunden) || !roh.plan || typeof roh.plan !== 'object') return null
    const stunden = roh.stunden.slice(0, 12).map((s) => (s && istZeit(s.von) && istZeit(s.bis) ? { von: s.von, bis: s.bis } : null))
    const plan = {}
    for (const [k, v] of Object.entries(roh.plan)) {
      if (/^(Mo|Di|Mi|Do|Fr)-\d{1,2}(@[gu])?$/.test(k) && typeof v === 'string' && v.length <= 64) plan[k] = v
    }
    return { stunden, plan }
  }

  /** Lädt den Stundenplan; `holeTresor(art)` liefert die verschlüsselte Zeile. Nie ein Fehler – notfalls null. */
  async function laden(holeTresor) {
    try {
      const SB = window.LehrraumSchluessel
      if (!SB || !SB.entschluessle) return null
      const auszug = await SB.entschluessle(await holeTresor('namen'))
      if (!auszug || auszug.schema !== 'notenbuch/namen') return null
      return pruefe(auszug.stundenplan)
    } catch {
      return null
    }
  }

  function isoWoche(dt) {
    const d = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()))
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7))
    const jahresanfang = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil(((d - jahresanfang) / 864e5 + 1) / 7)
  }

  /** Kennung der Notenbuch-Lerngruppe, die jetzt (oder zum Zeitpunkt `jetzt`) Unterricht hat, sonst null */
  function laufende(stundenplan, jetzt = new Date()) {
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

  window.LehrraumStundenplan = { laden, laufende }
})()
