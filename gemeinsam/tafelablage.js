/* Lehrraum – legt eine Tabelle in die Ablage der Tafel („Kopieren und Einfügen“ der Lehrraum-App), damit die Lehrkraft
   sie auf der Tafel einer Klasse einfügen kann (lange drücken › Einfügen, am PC Strg + V).
   Die Ablage liegt im Speicher dieses Geräts (IndexedDB des angemeldeten Kontos, gemeinsam/konto.js; Lager „einstellungen“, Schlüssel „ablage“) – derselbe
   Speicher, aus dem gemeinsam/klassen.js die Klassen liest. Hier wird nur dieser eine Wert geschrieben; er ersetzt die
   vorige Kopie, wie beim Kopieren in der Tafel. Nichts wird gesendet.
   Format wie in der Lehrraum-App (src/kern/ablage.ts, src/kern/modell.ts): { schema: 'lehrraum/ablage', version: 1,
   elemente: [...] }. Die App prüft die Ablage beim Laden und lässt Ungültiges weg – ändert sie das Format, kommt auf der
   Tafel nichts an, aber es geht nichts kaputt. */
;(function () {
  'use strict'

  const MAX_ZEILEN = 20 // je Tabelle, mit Kopfzeile (Grenze der Tafel)
  const MAX_SPALTEN = 10
  const MAX_ZELLTEXT = 500
  const FARBE = '#111111' // „Schwarz“ aus den Farben der Tafel
  const GROESSE = 20 // etwas kleiner als „dünn“ (24): 15 Zeilen und Titel passen auf eine Tafelseite
  const JE_TEIL = 14 // Personen je Tabelle; mehr stehen in weiteren Tabellen daneben
  const ZEILENHOEHE = 1.25
  const RAND = 0.35 // Innenabstand einer Zelle (Anteil der Schriftgröße), wie in der Tafel
  const ABSTAND = 40 // zwischen den Teilen einer langen Tabelle

  function neueId() {
    const z = new Uint8Array(12)
    crypto.getRandomValues(z)
    return Array.from(z, (b) => b.toString(16).padStart(2, '0')).join('')
  }
  /** Breite einer Spalte: so breit wie ihr längster Text (grob geschätzt) */
  function spaltenBreite(texte, groesse) {
    const zeichen = Math.max(2, ...texte.map((t) => Math.max(...String(t).split('\n').map((z) => z.length))))
    return Math.round(Math.min(10000, zeichen * groesse * 0.62 + 2 * RAND * groesse + 4))
  }

  /**
   * Elemente für die Tafel: optional ein Titel, darunter die Tabelle; mehr als 19 Zeilen werden auf mehrere Tabellen
   * nebeneinander verteilt (jede mit Kopfzeile, je höchstens 14 bzw. o.jeTeil Zeilen). Alles ist eine Gruppe und lässt sich zusammen verschieben.
   * kopf: Spaltenüberschriften, zeilen: Arrays von Zellwerten (werden zu Text)
   */
  function tabelle(kopf, zeilen, optionen) {
    const o = optionen || {}
    const groesse = o.groesse || GROESSE
    const gruppe = neueId()
    const spalten = kopf.slice(0, MAX_SPALTEN).map((t) => String(t).slice(0, MAX_ZELLTEXT))
    const daten = zeilen.map((z) => spalten.map((_, i) => (z[i] == null ? '' : String(z[i]).slice(0, MAX_ZELLTEXT))))
    const breiten = spalten.map((t, i) => spaltenBreite([t, ...daten.map((z) => z[i])], groesse))
    const gesamt = breiten.reduce((a, b) => a + b, 0)
    const elemente = []
    let y = 0
    if (o.titel) {
      elemente.push({ art: 'text', id: neueId(), x: 0, y: 0, text: String(o.titel).slice(0, 300), groesse: Math.round(groesse * 1.25), farbe: FARBE, gruppe })
      y = Math.round(groesse * 1.25 * ZEILENHOEHE + groesse)
    }
    const jeTeil = Math.min(MAX_ZEILEN - 1, Math.max(1, o.jeTeil || JE_TEIL))
    const teile = Math.max(1, Math.ceil(daten.length / jeTeil))
    for (let t = 0; t < teile; t++) {
      const stueck = daten.slice(t * jeTeil, (t + 1) * jeTeil)
      elemente.push({
        art: 'tabelle',
        id: neueId(),
        x: t * (gesamt + ABSTAND),
        y,
        spalten: breiten.slice(),
        zellen: [spalten.slice(), ...stueck],
        groesse,
        farbe: FARBE,
        kopf: true,
        gruppe,
      })
    }
    return elemente
  }

  /** Schreibt die Elemente als Ablage der Tafel. Liefert true, wenn es geklappt hat. */
  async function ablegen(elemente) {
    const name = window.LehrraumKonto ? await window.LehrraumKonto.datenbank() : null
    if (!name) return false
    return new Promise((fertig) => {
      let anfrage
      try {
        anfrage = indexedDB.open(name) // ohne Versionsnummer: die Datenbank bleibt, wie die App sie angelegt hat
      } catch {
        return fertig(false)
      }
      anfrage.onerror = () => fertig(false)
      anfrage.onblocked = () => fertig(false)
      anfrage.onupgradeneeded = () => {
        // Die Datenbank gab es noch nicht (die Tafel wurde auf diesem Gerät nie geöffnet): nichts anlegen
        anfrage.transaction.abort()
      }
      anfrage.onsuccess = () => {
        const db = anfrage.result
        if (!db.objectStoreNames.contains('einstellungen')) {
          db.close()
          return fertig(false)
        }
        try {
          const t = db.transaction('einstellungen', 'readwrite')
          t.objectStore('einstellungen').put({ schema: 'lehrraum/ablage', version: 1, elemente }, 'ablage')
          t.oncomplete = () => {
            db.close() // gleich wieder freigeben, damit die App die Datenbank umbauen kann
            fertig(true)
          }
          t.onerror = t.onabort = () => {
            db.close()
            fertig(false)
          }
        } catch {
          db.close()
          fertig(false)
        }
      }
    })
  }

  /** Text, den die Tafel in der Zwischenablage des Systems erkennt: „Einfügen“ nimmt dann die Ablage (src/kern/einfuegen.ts) */
  const HINWEIS = 'Aus einer Lehrraum-Tafel kopiert – einfügen lässt es sich nur in einer Lehrraum-Tafel.'
  /** Muss direkt im Antippen aufgerufen werden (sonst lehnt Safari ab); ein Fehler ist egal */
  function zwischenablageVorbereiten() {
    try {
      const p = navigator.clipboard && navigator.clipboard.writeText(HINWEIS)
      if (p && p.catch) p.catch(() => undefined)
    } catch {
      /* egal: Strg + V und langes Drücken nehmen die Ablage dann, wenn die Zwischenablage leer ist */
    }
  }

  const adresse = (klasseId) => '/Lehrraum/#/tafel?klasse=' + encodeURIComponent(klasseId)

  window.LehrraumTafelablage = { tabelle, ablegen, zwischenablageVorbereiten, adresse }
})()
