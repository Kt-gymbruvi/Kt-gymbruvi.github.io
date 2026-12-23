/* Lehrraum – welches Lehrkraft-Konto ist auf diesem Gerät angemeldet, und in welcher Datenbank liegen seine Klassen?
   Jedes Konto hat auf dem Gerät einen eigenen Speicher der Lehrraum-App (IndexedDB):
     „lehrraum“               aus der Zeit vor der Trennung; gehört dem Konto in localStorage „lehrraum-altbestand“
     „lehrraum-konto-<Konto>“ jedes weitere Konto auf diesem Gerät
   Ohne Anmeldung liest die Startseite nichts. Dieselben Regeln stehen in der Lehrraum-App (src/speicher/konto.ts) –
   immer beide ändern.
   LehrraumKonto.jetzt()     Kennung des angemeldeten Kontos oder null
   LehrraumKonto.datenbank() Promise: Name der Datenbank dieses Kontos oder null (nie ein Fehler) */
;(function () {
  'use strict'

  const SITZUNG = 'sb-ifdqfndsvgiyvxvxtoga-auth-token'
  const ALTBESTAND = 'lehrraum'
  const BESITZER = 'lehrraum-altbestand'
  const NICHT_MEINS = 'lehrraum-altbestand-nein:'
  const WARTEN_MS = 6000

  function nutzer() {
    try {
      return (JSON.parse(localStorage.getItem(SITZUNG) || 'null') || {}).user || {}
    } catch {
      return {}
    }
  }
  function jetzt() {
    const id = nutzer().id
    return typeof id === 'string' && /^[0-9a-zA-Z-]{1,64}$/.test(id) ? id : null
  }

  /** Kennungen wie auf dem Server („k-…“) und letzte Änderung; null: nichts Eigenes darin */
  function inhaltVon(name) {
    return new Promise((ok, fehler) => {
      const a = indexedDB.open(name) // ohne Version: nichts umbauen
      a.onerror = () => fehler(a.error)
      a.onsuccess = () => {
        const db = a.result
        const lager = ['klassen', 'tafeln', 'einstellungen'].filter((l) => db.objectStoreNames.contains(l))
        if (!lager.length) {
          db.close()
          return ok(null)
        }
        const t = db.transaction(lager, 'readonly')
        const kennungen = []
        let zuletzt = ''
        let leer = true
        for (const l of lager) {
          if (l === 'einstellungen') {
            t.objectStore(l).getAllKeys().onsuccess = (e) => {
              for (const k of e.target.result) {
                const m = /^(stunde|jahresplan):(.+)$/.exec(String(k))
                if (!m) continue
                leer = false
                kennungen.push('k-' + m[1] + '-' + m[2])
              }
            }
          } else {
            t.objectStore(l).getAll().onsuccess = (e) => {
              for (const x of e.target.result) {
                leer = false
                if (typeof x.geaendertAm === 'string' && x.geaendertAm > zuletzt) zuletzt = x.geaendertAm
                if (l === 'klassen') kennungen.push('k-' + x.id)
              }
            }
          }
        }
        t.oncomplete = () => {
          db.close()
          ok(leer ? null : { kennungen, zuletzt })
        }
        t.onerror = () => {
          db.close()
          fehler(t.error)
        }
      }
    })
  }

  /** Gehört der Altbestand dem angemeldeten Konto? true, false oder null (nicht zu klären, z. B. ohne Netz) */
  async function gehoertMir() {
    try {
      const hier = await inhaltVon(ALTBESTAND)
      if (!hier) return true
      const seit = Date.parse(nutzer().last_sign_in_at || '')
      if (seit && hier.zuletzt > new Date(seit).toISOString()) return true // seit der Anmeldung geändert
      const S = window.LehrraumSitzung
      const sitzung = S && (await S.erneuern())
      if (!sitzung || !sitzung.user || sitzung.user.id !== jetzt()) return null
      const abbruch = new AbortController()
      const uhr = setTimeout(() => abbruch.abort(), WARTEN_MS)
      try {
        const dort = new Set(await S.tafelKennungen(sitzung.access_token, abbruch.signal))
        return hier.kennungen.some((k) => dort.has(k))
      } finally {
        clearTimeout(uhr)
      }
    } catch {
      return null
    }
  }

  async function bestimme(ich) {
    const eigener = 'lehrraum-konto-' + ich
    const besitzer = localStorage.getItem(BESITZER)
    if (besitzer) return besitzer === ich ? ALTBESTAND : eigener
    if (localStorage.getItem(NICHT_MEINS + ich)) return eigener
    const meins = await gehoertMir()
    if (meins === false) localStorage.setItem(NICHT_MEINS + ich, '1')
    if (!meins || jetzt() !== ich || (await inhaltVon(eigener).catch(() => null))) return eigener
    localStorage.setItem(BESITZER, ich)
    return ALTBESTAND
  }

  const laufend = new Map()
  async function datenbank() {
    const ich = jetzt()
    if (!ich) return null
    if (!laufend.has(ich)) laufend.set(ich, bestimme(ich).finally(() => laufend.delete(ich)))
    try {
      const name = await laufend.get(ich)
      return jetzt() === ich ? name : null // inzwischen ab- oder umgemeldet
    } catch {
      return null
    }
  }

  window.LehrraumKonto = { jetzt, datenbank }
})()
