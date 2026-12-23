/* Lehrraum – Thema der Stunde für „Meine Klassen“ (SPEC-thema-startseite im Lehrraum-Repo, Etappe T2).
   Die Lehrraum-App rechnet die Jahrespläne und legt eine Vorschau der nächsten 14 Tage auf dieses Gerät
   (IndexedDB des angemeldeten Kontos, gemeinsam/konto.js; Lager „einstellungen“, Schlüssel „startseite:themen“). Hier wird sie nur gelesen und geprüft –
   nichts wird geändert oder gesendet. Darin stehen nur Reihe, Stunde, Stichwort und Uhrzeit, keine Namen.
   Gleiche Prüfregeln wie `pruefeThemen` in Lehrraum (src/kern/startseite.ts). */
;(function () {
  'use strict'

  const istText = (x, max) => typeof x === 'string' && x.length > 0 && x.length <= max
  const istDatum = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)
  const istZahl = (x, max) => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= max
  const istZeit = (x) => typeof x === 'string' && /^\d{1,2}:\d{2}$/.test(x)
  const minuten = (t) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  const zwei = (n) => String(n).padStart(2, '0')
  const datumVon = (dt) => dt.getFullYear() + '-' + zwei(dt.getMonth() + 1) + '-' + zwei(dt.getDate())

  /** Prüft die gespeicherte Vorschau; null, wenn sie nicht stimmt */
  function pruefe(roh) {
    if (!roh || typeof roh !== 'object' || roh.schema !== 'lehrraum/startseite-themen' || roh.version !== 1) return null
    if (!istText(roh.stand, 40) || !Array.isArray(roh.termine)) return null
    const termine = []
    for (const x of roh.termine.slice(0, 400)) {
      if (!x || typeof x !== 'object' || !istText(x.notenbuch, 64) || !istDatum(x.datum) || !istZahl(x.platz, 20)) continue
      if (x.status !== 'gehalten' && x.status !== 'ausgefallen' && x.status !== 'klausur') continue
      const t = { notenbuch: x.notenbuch, datum: x.datum, platz: x.platz, status: x.status }
      if (istZeit(x.beginn) && istZeit(x.ende)) Object.assign(t, { beginn: x.beginn, ende: x.ende })
      if (istText(x.reihe, 80) && istZahl(x.nr, 200) && istZahl(x.von, 200)) Object.assign(t, { reihe: x.reihe, nr: x.nr, von: x.von })
      if (istText(x.stichwort, 120)) t.stichwort = x.stichwort
      if (istText(x.sonder, 80)) t.sonder = x.sonder
      termine.push(t)
    }
    return { stand: roh.stand, termine }
  }

  /** Liest die Vorschau aus dem Speicher der Lehrraum-App. Nie ein Fehler – notfalls null. */
  async function laden() {
    const name = window.LehrraumKonto ? await window.LehrraumKonto.datenbank() : null
    if (!name) return null
    return new Promise((fertig) => {
      let anfrage
      try {
        anfrage = indexedDB.open(name) // ohne Versionsnummer: die Datenbank bleibt, wie die App sie angelegt hat
      } catch {
        return fertig(null)
      }
      anfrage.onerror = () => fertig(null)
      anfrage.onblocked = () => fertig(null)
      anfrage.onsuccess = () => {
        const db = anfrage.result
        if (!db.objectStoreNames.contains('einstellungen')) {
          db.close()
          return fertig(null)
        }
        try {
          const a = db.transaction('einstellungen', 'readonly').objectStore('einstellungen').get('startseite:themen')
          a.onerror = () => {
            db.close()
            fertig(null)
          }
          a.onsuccess = () => {
            db.close()
            fertig(pruefe(a.result))
          }
        } catch {
          db.close()
          fertig(null)
        }
      }
    })
  }

  /**
   * Was die Zeile zeigt: die laufende Stunde („jetzt“, ab 5 Minuten vor Beginn bis zum Ende) unter den Lerngruppen
   * `notenbuch` (Kennungen der Klassen auf diesem Gerät), sonst die nächste Stunde heute („naechste“), sonst die nächste
   * an einem späteren Tag der Vorschau („spaeter“, z. B. abends); sonst null.
   */
  function aktuell(themen, notenbuch, jetzt = new Date()) {
    if (!themen) return null
    const heute = datumVon(jetzt)
    const min = jetzt.getHours() * 60 + jetzt.getMinutes()
    const heutige = themen.termine.filter((t) => t.datum === heute && t.beginn && notenbuch.includes(t.notenbuch))
    const laeuft = heutige.find((t) => min >= minuten(t.beginn) - 5 && min <= minuten(t.ende))
    if (laeuft) return { art: 'jetzt', termin: laeuft }
    const naechste = heutige.filter((t) => minuten(t.beginn) - 5 > min).sort((a, b) => minuten(a.beginn) - minuten(b.beginn))[0]
    if (naechste) return { art: 'naechste', termin: naechste }
    // heute nichts mehr (z. B. abends): die nächste Doppelstunde an einem späteren Tag
    const spaeter = themen.termine
      .filter((t) => t.datum > heute && notenbuch.includes(t.notenbuch))
      .sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : a.platz - b.platz))[0]
    return spaeter ? { art: 'spaeter', termin: spaeter } : null
  }

  const WOCHENTAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
  /** Wann ein späterer Termin ist: „Morgen“, innerhalb einer Woche der Wochentag, sonst „Mo. 04.01.“ */
  function tag(datum, jetzt = new Date()) {
    const [j, m, d] = datum.split('-').map(Number)
    const ziel = new Date(j, m - 1, d)
    const heute = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate())
    const abstand = Math.round((ziel - heute) / 86400000)
    if (abstand === 1) return 'Morgen'
    if (abstand > 1 && abstand < 7) return WOCHENTAGE[ziel.getDay()]
    return WOCHENTAGE[ziel.getDay()].slice(0, 2) + '. ' + zwei(d) + '.' + zwei(m) + '.'
  }

  /** Text zum Termin, z. B. „Zellkern und Zellteilung, Stunde 3/13 – Mitose am Mikroskop“ */
  function beschreibe(t) {
    if (t.status === 'klausur') return t.sonder ? 'Klausur – ' + t.sonder : 'Klausur'
    if (t.status === 'ausgefallen') return t.sonder ? 'fällt aus – ' + t.sonder : 'fällt aus'
    if (!t.reihe) return 'noch nichts geplant (Reserve)'
    return t.reihe + ', Stunde ' + t.nr + '/' + t.von + (t.stichwort ? ' – ' + t.stichwort : '')
  }

  /** Stunden der Doppelstunde zum Platz, z. B. „3./4. Stunde“ (wie in der Jahresplanung) */
  const stunde = (platz) => 2 * platz + 1 + './' + (2 * platz + 2) + '. Stunde'

  window.LehrraumThemen = { laden, pruefe, aktuell, beschreibe, stunde, tag }
})()
