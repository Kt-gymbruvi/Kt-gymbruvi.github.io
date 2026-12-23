/* Lehrraum – Schlüsselbund dieses Geräts, gemeinsam mit Notenbuch und Tafel (gleiche Adresse, gleicher Speicher).
   IndexedDB „lehrraum-schluessel“, Lager „bund“, Eintrag „bund“: { version: 1, basis: CryptoKey, am: ISO-Zeit, konto? }.
   `konto`: Kennung des Lehrkraft-Kontos (gemeinsam/konto.js); für ein anderes Konto gilt der Bund als nicht vorhanden.
   `basis` ist das Notenbuch-Passwort als nicht exportierbarer PBKDF2-Schlüssel; das Passwort selbst wird nie gespeichert.
   Daraus leiten Tafel und „Meine Klassen“ ihre Schlüssel ab – einmal je Gerät eingegeben, öffnen sie ohne Rückfrage.
   Das Notenbuch fragt dagegen bei jedem Öffnen nach dem Passwort (es legt den Bund nur an).
   Hier wird das Passwort geprüft (an den verschlüsselten Tresoren) und der Bund angelegt bzw. beim Abmelden gelöscht.
   Einzige Ausnahme beim Lesen: Aus dem Auszug „namen“ nimmt die Startseite den Stundenplan (gemeinsam/stundenplan.js);
   die Namen darin werden verworfen. Gleiches Format in ../Lehrraum (schluesselbund.ts) und
   ../Notenbuch (index.html). */
;(function () {
  'use strict'

  const NAME = 'lehrraum-schluessel'
  const LAGER = 'bund'
  const RUNDEN = 250000

  function oeffne() {
    return new Promise((ok, fehler) => {
      const a = indexedDB.open(NAME, 1)
      a.onupgradeneeded = () => {
        if (!a.result.objectStoreNames.contains(LAGER)) a.result.createObjectStore(LAGER)
      }
      a.onsuccess = () => ok(a.result)
      a.onerror = () => fehler(a.error)
      a.onblocked = () => fehler(new Error('blockiert'))
    })
  }

  async function vorgang(art, tun) {
    const db = await oeffne()
    try {
      return await new Promise((ok, fehler) => {
        const t = db.transaction(LAGER, art)
        const anfrage = tun(t.objectStore(LAGER))
        t.oncomplete = () => ok(anfrage.result)
        t.onerror = () => fehler(t.error)
      })
    } finally {
      db.close()
    }
  }

  const konto = () => (window.LehrraumKonto ? window.LehrraumKonto.jetzt() : null)

  async function laden() {
    try {
      const b = await vorgang('readonly', (l) => l.get(LAGER))
      return b && b.version === 1 && b.basis instanceof CryptoKey && (!b.konto || b.konto === konto()) ? b : null
    } catch {
      return null
    }
  }

  async function loeschen() {
    try {
      await vorgang('readwrite', (l) => l.delete(LAGER))
    } catch {
      /* nichts zu löschen */
    }
  }

  function unb64(s) {
    const bin = atob(s)
    const b = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i)
    return b
  }

  async function passt(basis, zeile) {
    try {
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: unb64(zeile.salt), iterations: RUNDEN, hash: 'SHA-256' },
        basis,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt'],
      )
      await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(zeile.iv) }, key, unb64(zeile.daten))
      return true
    } catch {
      return false
    }
  }

  /**
   * Prüft das Notenbuch-Passwort und legt den Bund an.
   * `holeTresor(art)` liefert die verschlüsselte Zeile aus lr_tresore oder null.
   * Ergebnis: 'ok' | 'falsch' | 'keins' (noch weder Notenbuch noch Klassen – nichts zu prüfen, nichts gespeichert)
   */
  async function entsperre(passwort, holeTresor) {
    const basis = await crypto.subtle.importKey('raw', new TextEncoder().encode(passwort), 'PBKDF2', false, ['deriveKey'])
    for (const art of ['namen', 'klassen', 'notenbuch']) {
      const zeile = await holeTresor(art)
      if (!zeile) continue
      if (!(await passt(basis, zeile))) return 'falsch'
      await vorgang('readwrite', (l) => l.put({ version: 1, basis, am: new Date().toISOString(), ...(konto() ? { konto: konto() } : {}) }, LAGER))
      return 'ok'
    }
    return 'keins'
  }

  /**
   * Entschlüsselt eine Zeile aus lr_tresore mit dem Bund dieses Geräts; null ohne Bund oder bei falschem Schlüssel.
   * Nur für den Auszug „namen“ des Notenbuchs, aus dem die Startseite allein den Stundenplan nimmt.
   */
  async function entschluessle(zeile) {
    const bund = await laden()
    if (!bund || !zeile) return null
    try {
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: unb64(zeile.salt), iterations: RUNDEN, hash: 'SHA-256' },
        bund.basis,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt'],
      )
      const klar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(zeile.iv) }, key, unb64(zeile.daten))
      return JSON.parse(new TextDecoder().decode(klar))
    } catch {
      return null
    }
  }

  window.LehrraumSchluessel = { laden, loeschen, entsperre, entschluessle }
})()
