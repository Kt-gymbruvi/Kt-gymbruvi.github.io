/* Umgezogene Lernangebote und Spiele: leitet von der alten Adresse (/lernen/<ordner>/, /vertretung/<spiel>/,
   /spielen/<spiel>/) auf dieselbe Adresse der getrennten Lernseite weiter.
   QR-Codes, Lesezeichen, Start-Knöpfe der Tafel und „Mitmachen“ zeigen weiter auf die alte Adresse; Zusätze wie
   ?blatt und ?tafel=… und der Anker bleiben erhalten.
   Die Lernseite hat eine eigene Adresse und kann die Anmeldung nicht lesen. Deshalb gibt diese Seite zwei Angaben mit:
   lehrkraft=1 (eine Lehrkraft ist hier angemeldet: Hinweise zeigen) und design=hell|dunkel. Nie das Token selbst. */
;(function () {
  'use strict'
  // Adresse der Lernseite im Netz (GitHub-Organisation lehrraum-lernwelt). Leer = keine Weiterleitung.
  const LERNSEITE = 'https://lehrraum-lernwelt.github.io'
  // lokale Probe beider Seiten nebeneinander: Startseite auf Port 5181, Lernseite auf Port 5191
  const lokal = location.hostname === 'localhost' && location.port === '5181'
  const ziel = lokal ? 'http://127.0.0.1:5191' : LERNSEITE

  const [, pfad, bereich] = /^(\/(lernen|vertretung|spielen)(?:\/[a-z0-9-]{1,60}){1,2}\/)(?:index\.html)?$/.exec(location.pathname) || []
  if (!ziel || !pfad) return

  function weiter(angemeldet) {
    const zusatz = location.search.replace(/^\?/, '').split('&').filter((t) => t && !/^(lehrkraft|design)(=|$)/.test(t))
    if (angemeldet) zusatz.push('lehrkraft=1')
    try {
      const d = localStorage.getItem('lehrraum-design')
      if (d === 'hell' || d === 'dunkel') zusatz.push('design=' + d)
    } catch {
      /* ohne Speicher gilt die Einstellung des Geräts */
    }
    location.replace(ziel + pfad + (zusatz.length ? '?' + zusatz.join('&') : '') + location.hash)
  }

  if (bereich !== 'lernen') return weiter(false) // Spiele haben keine Lehrkraft-Hinweise: nichts über die Anmeldung mitgeben
  const S = window.LehrraumSitzung
  if (!S || !S.lesen()) return weiter(false) // Gäste und Schüler: sofort
  if (S.gueltig(S.lesen())) return weiter(true)
  // abgelaufene Anmeldung erneuern, höchstens 3 Sekunden warten
  Promise.race([S.erneuern(), new Promise((ok) => setTimeout(() => ok(null), 3000))]).then((s) => weiter(!!s))
})()
