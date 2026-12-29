/* Sprungwurf-Check – künstliche Strichfigur: zeigt die Auswertung ohne Kamera und dient als Prüfbewegung.
   Winkel in Grad gegen „senkrecht nach unten“, + = in Wurfrichtung. Rechtshänder, Wurf nach rechts. */
const rad = Math.PI / 180
const M = 105 // Bildpunkte je Meter
const L = { rumpf: 0.5, oberarm: 0.3, unterarm: 0.36, oberschenkel: 0.43, unterschenkel: 0.43, fuss: 0.2 }

function kurve(t, stuetzen) {
  if (t <= stuetzen[0][0]) return stuetzen[0][1]
  for (let i = 1; i < stuetzen.length; i++) {
    const [t1, w1] = stuetzen[i], [t0, w0] = stuetzen[i - 1]
    if (t > t1) continue
    const f = (t - t0) / (t1 - t0)
    return w0 + (w1 - w0) * f * f * (3 - 2 * f)
  }
  return stuetzen.at(-1)[1]
}

export const FEHLERFREI = { beinFalsch: false, knie: 82, arm: 0, hinten: 1, abwurf: 0, landungFalsch: false, rate: 30, zittern: 0, spiegeln: false }
export const MIT_FEHLERN = { ...FEHLERFREI, knie: 30, arm: -38, abwurf: 0.13 }

export function beispielwurf(einstellung = {}) {
  const e = { ...FEHLERFREI, ...einstellung }
  const AB = 1.45, V0 = 2.7, G = 9.81, HOCH = AB + V0 / G // Absprung, Abfluggeschwindigkeit, höchster Punkt
  const WURF = HOCH + e.abwurf
  const bilder = []
  let zufall = 7
  const rausch = () => ((zufall = (zufall * 16807) % 2147483647) / 2147483647 - 0.5) * 2 * e.zittern
  const lauf = (t, phase) => 34 * Math.sin((t / 0.62) * 2 * Math.PI + phase)
  // Laufschritte so gelegt, dass beim Absprung das Sprungbein hinten steht
  const phase = -Math.PI / 2 - (AB / 0.62) * 2 * Math.PI
  for (let i = 0; i / e.rate <= 2.6; i++) {
    const t = i / e.rate
    const x = 0.9 + 1.55 * t
    // Sprungbein und Schwungbein: Oberschenkel, Beugung im Knie
    const sprung = { o: t < AB - 0.25 ? lauf(t, phase) : kurve(t, [[AB - 0.25, lauf(AB - 0.25, phase)], [AB, -14], [AB + 0.2, -8], [AB + 0.55, 14], [2.6, 0]]), k: t < AB - 0.2 ? 25 + 25 * Math.max(0, Math.cos((t / 0.62) * 2 * Math.PI + phase)) : kurve(t, [[AB - 0.2, 28], [AB, 4], [AB + 0.25, 22], [AB + 0.5, 10], [2.6, 12]]) }
    const vorAbsprung = lauf(AB - 0.25, phase + Math.PI)
    const schwung = { o: t < AB - 0.25 ? lauf(t, phase + Math.PI) : kurve(t, [[AB - 0.25, vorAbsprung], [AB, e.knie * 0.62], [AB + 0.16, e.knie], [AB + 0.36, e.knie * 0.75], [AB + 0.62, e.landungFalsch ? 6 : 28], [2.6, 5]]), k: t < AB - 0.25 ? 25 + 25 * Math.max(0, Math.cos((t / 0.62) * 2 * Math.PI + phase + Math.PI)) : kurve(t, [[AB - 0.25, 45], [AB, 80], [AB + 0.2, 95], [AB + 0.62, e.landungFalsch ? 5 : 55], [2.6, 15]]) }
    if (e.landungFalsch && t > AB + 0.35) { sprung.o = kurve(t, [[AB + 0.35, 5], [AB + 0.55, 30], [2.6, 0]]); sprung.k = kurve(t, [[AB + 0.35, 20], [AB + 0.55, 60], [2.6, 12]]) }
    // Wurfarm: nach hinten oben, dann über die Schulter nach vorn; e.arm senkt den Oberarm beim Abwurf
    const hinten = -100 * e.hinten
    const wurf = {
      o: kurve(t, [[AB - 0.35, 25], [WURF - 0.17, hinten], [WURF - 0.05, e.arm < 0 ? -(90 + e.arm) : -140], [WURF, e.arm < 0 ? 90 + e.arm : -230], [WURF + 0.2, 25 - (e.arm < 0 ? 0 : 360)]]),
      k: kurve(t, [[AB - 0.35, 80], [WURF - 0.17, e.hinten > 0.5 ? -55 : 100], [WURF - 0.05, e.arm < 0 ? -100 : -80], [WURF + 0.02, e.arm < 0 ? -285 : -10], [WURF + 0.2, e.arm < 0 ? -340 : 20]]),
    }
    const gegen = { o: kurve(t, [[AB - 0.35, -20], [AB + 0.05, 80], [WURF, 40], [WURF + 0.2, -30]]), k: 30 }
    const neigung = kurve(t, [[0, 6], [WURF - 0.12, -6], [WURF + 0.1, 16], [2.6, 6]])
    const p = Array.from({ length: 33 }, () => ({ x: 0, y: 0, v: 0.95 }))
    const weiter = (von, winkel, lang) => ({ x: von.x + Math.sin(winkel * rad) * lang, y: von.y + Math.cos(winkel * rad) * lang })
    const setze = (k, q) => { p[k].x = q.x; p[k].y = q.y }
    const huefte = { x: 0, y: 0 }
    const schulter = weiter(huefte, 180 - neigung, L.rumpf)
    const bein = (w, h, k, f, ferse, spitze) => {
      const knie = weiter(huefte, w.o, L.oberschenkel), kn = weiter(knie, w.o - w.k, L.unterschenkel)
      setze(h, huefte); setze(k, knie); setze(f, kn); setze(ferse, { x: kn.x - 0.05, y: kn.y + 0.04 }); setze(spitze, { x: kn.x + 0.14, y: kn.y + 0.05 })
    }
    const [sb, sw] = e.beinFalsch ? [schwung, sprung] : [sprung, schwung]
    bein(sb, 23, 25, 27, 29, 31); bein(sw, 24, 26, 28, 30, 32)
    const arm = (w, s, el, h) => {
      const elle = weiter(schulter, w.o, L.oberarm), hand = weiter(elle, w.o + w.k, L.unterarm)
      setze(s, schulter); setze(el, elle); setze(h, hand); return hand
    }
    const hand = arm(wurf, 12, 14, 16)
    arm(gegen, 11, 13, 15)
    const kopf = weiter(schulter, 180 - neigung, 0.24)
    for (let k = 0; k <= 10; k++) setze(k, { x: kopf.x + 0.06, y: kopf.y })
    for (const [k, q] of [[17, 15], [19, 15], [21, 15], [18, 16], [20, 16], [22, 16]]) setze(k, p[q])
    // Höhe: Standfuß am Boden, im Flug Wurfparabel
    const tiefster = Math.max(...[27, 28, 29, 30, 31, 32].map((k) => p[k].y))
    let hoehe = tiefster
    if (t > AB) {
      const start = bilder.start ?? (bilder.start = tiefster)
      hoehe = Math.max(tiefster, start + V0 * (t - AB) - (G / 2) * (t - AB) ** 2)
    }
    for (const q of p) {
      q.x = (e.spiegeln ? 6.1 - (q.x + x) : q.x + x) * M + rausch()
      q.y = 318 + (q.y - hoehe) * M + rausch()
    }
    const ball = t < WURF + 0.02 ? { x: p[16].x, y: p[16].y } : (() => { const d = t - WURF; const s = bilder.ball; return { x: s.x + (e.spiegeln ? -1 : 1) * d * 900, y: s.y + d * 60 } })()
    if (t < WURF + 0.02) bilder.ball = ball
    bilder.push({ t, p, ball })
  }
  bilder.wahr = { absprung: AB, hoch: HOCH, abwurf: WURF }
  return bilder
}
