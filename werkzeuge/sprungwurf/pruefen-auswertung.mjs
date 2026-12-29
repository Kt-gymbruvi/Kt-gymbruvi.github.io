// Prüft auswertung.js mit künstlichen Bewegungen (keine echten Würfe!). Aufruf: node werkzeuge/sprungwurf/pruefen-auswertung.mjs
import { auswerten, wichtigsterTipp } from './auswertung.js'
import { beispielwurf, MIT_FEHLERN } from './beispiel.js'

let fehler = 0
const status = (e) => Object.fromEntries((e.kriterien || []).map((k) => [k.id, k.status]))
function pruefe(name, einstellung, erwartet, arm = 'rechts', aendern = (b) => b) {
  const b = aendern(beispielwurf(einstellung))
  const e = auswerten(b, arm)
  const s = { ok: e.ok, grund: e.grund, tipp: e.ok ? (wichtigsterTipp(e.kriterien)?.id ?? null) : undefined, ...status(e) }
  const falsch = Object.entries(erwartet).filter(([k, w]) => s[k] !== w)
  if (falsch.length) fehler++
  console.log(falsch.length ? '✗' : '✓', name, falsch.length ? `erwartet ${JSON.stringify(Object.fromEntries(falsch))}` : '')
  if (process.argv.includes('--werte') || falsch.length) console.log('   ', e.ok ? e.kriterien.map((k) => `${k.id}: ${k.status} (${k.wert})`).join('; ') + ' | ' + JSON.stringify(e.werte) + JSON.stringify(e.momente) : e.grund)
  return e
}
const alles = { ok: true, absprungbein: 'gut', schwungbein: 'gut', ausholen: 'gut', ellenbogen: 'gut', abwurf: 'gut', landung: 'gut', tipp: null }
pruefe('sauberer Wurf', {}, alles)
pruefe('sauberer Wurf, 60 Bilder/s', { rate: 60 }, alles)
pruefe('sauberer Wurf, 24 Bilder/s', { rate: 24 }, { ok: true, absprungbein: 'gut', ellenbogen: 'gut', schwungbein: 'gut' })
pruefe('sauberer Wurf, Zittern 2 Bildpunkte', { zittern: 2 }, alles)
pruefe('sauberer Wurf nach links', { spiegeln: true }, alles)
pruefe('falsches Absprungbein', { beinFalsch: true }, { absprungbein: 'tipp', schwungbein: 'offen', tipp: 'absprungbein' })
pruefe('Knie bleibt unten', { knie: 30 }, { schwungbein: 'tipp', absprungbein: 'gut', tipp: 'schwungbein' })
pruefe('Ellenbogen tief', { arm: -38 }, { ellenbogen: 'tipp', tipp: 'ellenbogen' })
pruefe('kein Ausholen', { hinten: -0.6 }, { ausholen: 'tipp' })
pruefe('Wurf zu früh', { abwurf: -0.2 }, { abwurf: 'tipp' })
pruefe('Wurf im Fallen', { abwurf: 0.25 }, { abwurf: 'tipp' })
pruefe('Landung auf dem anderen Bein', { landungFalsch: true }, { landung: 'mittel' })
pruefe('mehrere Fehler: nur ein Tipp, der wichtigste', MIT_FEHLERN, { tipp: 'ellenbogen', schwungbein: 'tipp' })
const tausch = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 11, 14, 13, 16, 15, 18, 17, 20, 19, 22, 21, 24, 23, 26, 25, 28, 27, 30, 29, 32, 31]
pruefe('Linkshänder', { spiegeln: true }, alles, 'links', (b) => b.map((x) => ({ ...x, p: tausch.map((k) => x.p[k]) })))
pruefe('Bein unsicher erkannt', {}, { absprungbein: 'offen', landung: 'offen', ellenbogen: 'gut' }, 'rechts', (b) => b.map((x) => ({ ...x, p: x.p.map((q, k) => (k > 26 ? { ...q, v: 0.2 } : q)) })))
pruefe('einzelne Bilder fehlen', {}, { ok: true, absprungbein: 'gut', ellenbogen: 'gut' }, 'rechts', (b) => b.map((x, i) => (i % 9 === 4 ? { t: x.t, p: null } : x)))
pruefe('niemand im Bild', {}, { ok: false, grund: 'person' }, 'rechts', (b) => b.map((x) => ({ t: x.t, p: null })))
pruefe('nur Anlauf', {}, { ok: false, grund: 'sprung' }, 'rechts', (b) => b.filter((x) => x.t < 1.4))
pruefe('Absprung fehlt', {}, { ok: false, grund: 'anfang' }, 'rechts', (b) => b.filter((x) => x.t > 1.6))
pruefe('Sprung ohne Wurf', {}, { ok: false, grund: 'wurf' }, 'rechts', (b) => b.map((x) => ({ ...x, p: x.p.map((q, k) => ([14, 16].includes(k) ? { ...x.p[12], y: x.p[12].y + (k - 12) * 15 } : q)) })))
console.log(fehler ? `\n${fehler} Fehler gefunden.` : '\nKeine Fehler gefunden.')
process.exit(fehler ? 1 : 0)
