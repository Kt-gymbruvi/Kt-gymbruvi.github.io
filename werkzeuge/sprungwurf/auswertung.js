/* Sprungwurf-Check – Auswertung eines Wurfs aus Körperpunkten. Reine Rechnung ohne Kamera und ohne Seite,
   damit sie sich mit künstlichen Bewegungen prüfen lässt (pruefen-auswertung.mjs).

   Eingabe: bilder = [{ t: Sekunden, p: [33 Punkte { x, y, v }] | null }], x/y in Bildpunkten (y nach unten), v = Sicherheit 0–1.
   Aufnahme von der Seite, Kamera steht still.

   Kriterien und Grenzwerte sind ein fachlicher Vorschlag (Technikleitbild Schlagwurf im Sprung) und NICHT an echten
   Würfen geeicht. Vor dem Einsatz im Unterricht von der Lehrkraft zu prüfen; kein Ersatz für eine Bewertung. */

export const GRENZEN = {
  flughoehe: 0.12, // Fuß gilt ab dieser Höhe als in der Luft (Anteil der Rumpflänge)
  flugzeit: 0.18, // kürzer = Laufschritt, kein Sprung (s)
  handtempo: 4, // langsamer = kein Wurf (Rumpflängen je Sekunde)
  sicherheit: 0.5, // Punkte darunter gelten als nicht erkannt
  ausholen: { gut: 0.45, mittel: 0.15 }, // Hand hinter der Schulter (Rumpflängen)
  schwungbein: { gut: 65, mittel: 40 }, // Oberschenkel vor der Senkrechten (Grad)
  ellenbogen: { gut: -8, mittel: -25 }, // Oberarm gegen die Waagerechte (Grad, + = höher)
  abwurf: { gut: 0.09, mittel: 0.16 }, // Abstand zum höchsten Punkt (s)
}

// Punktnummern der Körpererkennung
const N = {
  rechts: { schulter: 12, ellenbogen: 14, hand: 16, huefte: 24, knie: 26, fuss: [28, 30, 32] },
  links: { schulter: 11, ellenbogen: 13, hand: 15, huefte: 23, knie: 25, fuss: [27, 29, 31] },
}
const andere = (s) => (s === 'rechts' ? 'links' : 'rechts')
const GRAD = 180 / Math.PI
const median = (w) => {
  const s = [...w].sort((a, b) => a - b)
  return s.length ? s[s.length >> 1] : NaN
}

/** Lücken bis 0,2 s geradlinig füllen, dann Ausreißer (Median 3) und Zittern (Mittel 1-2-1) glätten */
function glaetten(bilder) {
  const n = bilder.length
  const aus = bilder.map((b) => ({ t: b.t, p: new Array(33) }))
  for (let k = 0; k < 33; k++) {
    const roh = bilder.map((b) => (b.p && b.p[k] ? { ...b.p[k] } : null))
    for (let i = 0; i < n; i++) {
      if (roh[i]) continue
      let a = i - 1
      let e = i + 1
      while (a >= 0 && !roh[a]) a--
      while (e < n && !roh[e]) e++
      if (a < 0 || e >= n || bilder[e].t - bilder[a].t > 0.2) continue
      const f = (bilder[i].t - bilder[a].t) / (bilder[e].t - bilder[a].t)
      roh[i] = { x: roh[a].x + f * (roh[e].x - roh[a].x), y: roh[a].y + f * (roh[e].y - roh[a].y), v: Math.min(roh[a].v, roh[e].v) * 0.8 }
    }
    const lauf = (w, f) => w.map((p, i) => (p && w[i - 1] && w[i + 1] ? { ...p, x: f(w[i - 1].x, p.x, w[i + 1].x), y: f(w[i - 1].y, p.y, w[i + 1].y) } : p))
    const glatt = lauf(lauf(roh, (a, b, c) => median([a, b, c])), (a, b, c) => (a + 2 * b + c) / 4)
    glatt.forEach((p, i) => (aus[i].p[k] = p))
  }
  return aus.filter((b) => b.p[11] && b.p[12] && b.p[23] && b.p[24] && b.p[27] && b.p[28])
}

const mitte = (p, a, b) => ({ x: (p[a].x + p[b].x) / 2, y: (p[a].y + p[b].y) / 2 })
const fussTief = (p, seite) => Math.max(...N[seite].fuss.map((k) => (p[k] ? p[k].y : -Infinity)))

export function auswerten(roh, wurfarm = 'rechts') {
  const fehler = (grund, text) => ({ ok: false, grund, text })
  const erkannt = roh.filter((b) => b.p).length
  if (roh.length < 15 || erkannt < roh.length * 0.35 || erkannt < 12) {
    return fehler('person', 'Ich konnte die Person nicht durchgehend erkennen. Der ganze Körper muss im Bild sein, von den Füßen bis zur Hand. Es darf nur eine Person zu sehen sein.')
  }
  const b = glaetten(roh)
  if (b.length < 12) return fehler('person', 'Ich konnte die Person nicht durchgehend erkennen. Geht näher heran oder sorgt für mehr Licht.')
  const n = b.length
  const dauer = b[n - 1].t - b[0].t
  const bildrate = dauer > 0 ? (n - 1) / dauer : 0
  const rumpf = median(b.map(({ p }) => { const s = mitte(p, 11, 12), h = mitte(p, 23, 24); return Math.hypot(s.x - h.x, s.y - h.y) }))

  // Boden: dort stehen die Füße meistens (oberes Zehntel der tiefsten Fußpunkte ohne Ausreißer)
  const tief = b.map(({ p }) => Math.max(fussTief(p, 'rechts'), fussTief(p, 'links')))
  const boden = [...tief].sort((x, y) => x - y)[Math.floor(n * 0.85)]
  const hoehe = tief.map((y) => (boden - y) / rumpf)

  // Längste Flugphase = Sprung
  let sprung = null
  for (let i = 0; i < n; i++) {
    if (hoehe[i] <= GRENZEN.flughoehe) continue
    let e = i
    while (e + 1 < n && hoehe[e + 1] > GRENZEN.flughoehe) e++
    const lang = b[e].t - b[i].t
    if (!sprung || lang > sprung.lang) sprung = { von: i, bis: e, lang }
    i = e
  }
  if (!sprung || sprung.lang < GRENZEN.flugzeit) return fehler('sprung', 'Ich habe keinen Sprung erkannt. Stellt das iPad fest auf und filmt genau von der Seite, sodass auch die Füße zu sehen sind.')
  if (sprung.von === 0) return fehler('anfang', 'Der Absprung fehlt in der Aufnahme. Tippt direkt nach der Landung, nicht später.')
  const absprung = sprung.von - 1
  const landung = sprung.bis + 1 < n ? sprung.bis + 1 : null
  let hoch = sprung.von
  for (let i = sprung.von; i <= sprung.bis; i++) if (mitte(b[i].p, 23, 24).y < mitte(b[hoch].p, 23, 24).y) hoch = i

  const A = N[wurfarm]
  const zeit = (i) => b[i].t
  // Wurfrichtung aus der Bewegung der Hüfte; bei Sprung auf der Stelle aus der Bewegung der Hand
  const ende = landung ?? sprung.bis
  const weg = mitte(b[ende].p, 23, 24).x - mitte(b[Math.max(0, absprung - 5)].p, 23, 24).x
  const relHand = (i) => (b[i].p[A.hand] ? { x: b[i].p[A.hand].x - b[i].p[A.schulter].x, y: b[i].p[A.hand].y - b[i].p[A.schulter].y } : null)
  const tempo = (i) => {
    const a = relHand(i - 1), c = relHand(i + 1)
    return a && c ? { x: (c.x - a.x) / rumpf / (zeit(i + 1) - zeit(i - 1)), y: (c.y - a.y) / rumpf / (zeit(i + 1) - zeit(i - 1)) } : { x: 0, y: 0 }
  }
  let ab = 1, bis = n - 2
  while (ab < n - 2 && zeit(ab) < zeit(absprung) - 0.1) ab++
  while (bis > ab && zeit(bis) > zeit(ende) + 0.1) bis--
  let r = Math.sign(weg)
  if (Math.abs(weg) < rumpf * 0.3) {
    let m = 0
    for (let i = ab; i <= bis; i++) if (Math.abs(tempo(i).x) > Math.abs(m)) m = tempo(i).x
    r = Math.sign(m) || 1
  }
  // Abwurf = schnellste Handbewegung nach vorn. Der Ball verlässt die Hand eher ein bis zwei Bilder später.
  let abwurf = ab
  for (let i = ab; i <= bis; i++) if (tempo(i).x * r > tempo(abwurf).x * r) abwurf = i
  const handtempo = tempo(abwurf).x * r
  if (handtempo < GRENZEN.handtempo) return fehler('wurf', 'Ich habe einen Sprung erkannt, aber keinen Wurf. Ist der richtige Wurfarm eingestellt und ist der Arm im Bild?')

  // Ausholen: Hand am weitesten hinter der Schulter, von kurz vor dem Absprung bis zum Abwurf
  let ausholen = abwurf
  for (let i = abwurf; i >= 0 && zeit(i) > zeit(absprung) - 0.35; i--) if (relHand(i) && relHand(i).x * r < relHand(ausholen).x * r) ausholen = i

  const sicher = (von, zu, punkte) => {
    let s = 0, z = 0
    for (let i = Math.max(0, von); i <= Math.min(n - 1, zu); i++) for (const k of punkte) { z++; s += b[i].p[k]?.v ?? 0 }
    return z ? s / z : 0
  }
  const stufe = (w, g) => (w >= g.gut ? 'gut' : w >= g.mittel ? 'mittel' : 'tipp')
  const stufeKlein = (w, g) => (w <= g.gut ? 'gut' : w <= g.mittel ? 'mittel' : 'tipp')
  const beinpunkte = [...N.rechts.fuss, ...N.links.fuss]
  // Standfuß: welcher Fuß ist im Bodenkontakt tiefer? Unterschied unter 8 % der Rumpflänge = nicht zu entscheiden
  const standfuss = (von, zu) => {
    let d = 0, z = 0
    for (let i = Math.max(0, von); i <= Math.min(n - 1, zu); i++) { d += (fussTief(b[i].p, 'rechts') - fussTief(b[i].p, 'links')) / rumpf; z++ }
    d /= z || 1
    return Math.abs(d) < 0.08 ? null : d > 0 ? 'rechts' : 'links'
  }

  const kriterien = []
  const dazu = (id, von, zu, punkte, bild, status, wert, zahl) => {
    if (status !== 'offen' && sicher(von, zu, punkte) < GRENZEN.sicherheit) status = 'offen'
    kriterien.push({ id, status, wert: status === 'offen' ? 'nicht sicher erkannt' : wert, zahl: status === 'offen' ? null : zahl, bild })
  }

  // 1 Absprungbein
  const sprungbein = standfuss(absprung - 1, absprung)
  const richtig = andere(wurfarm)
  dazu('absprungbein', absprung - 1, absprung + 1, beinpunkte, absprung, sprungbein ? (sprungbein === richtig ? 'gut' : 'tipp') : 'offen', `Absprung mit ${sprungbein}`, null)

  // 2 Schwungbein (Seite des Wurfarms): größter Winkel des Oberschenkels nach vorn, Absprung bis Abwurf
  let knieWinkel = -180, knieBild = absprung
  for (let i = Math.max(0, absprung - 1); i <= Math.max(abwurf, hoch); i++) {
    const h = b[i].p[A.huefte], k = b[i].p[A.knie]
    if (!h || !k) continue
    const w = Math.atan2((k.x - h.x) * r, k.y - h.y) * GRAD
    if (w > knieWinkel && w < 170) { knieWinkel = w; knieBild = i }
  }
  dazu('schwungbein', knieBild - 1, knieBild + 1, [A.huefte, A.knie], knieBild, sprungbein && sprungbein !== richtig ? 'offen' : stufe(knieWinkel, GRENZEN.schwungbein), `Oberschenkel ${Math.round(knieWinkel)}° nach vorn`, knieWinkel)

  // 3 Ausholen
  const hinten = (-relHand(ausholen).x * r) / rumpf
  dazu('ausholen', ausholen - 1, ausholen + 1, [A.schulter, A.hand], ausholen, stufe(hinten, GRENZEN.ausholen), hinten > 0 ? `Hand ${Math.round(hinten * 100)} % der Rumpflänge hinter der Schulter` : 'Hand nicht hinter der Schulter', hinten * 100)

  // 4 Ellenbogen beim Abwurf (Median über drei Bilder)
  const oben = median([-2, -1, 0].map((d) => b[Math.max(0, abwurf + d)].p).filter((p) => p[A.ellenbogen]).map((p) => Math.atan2(p[A.schulter].y - p[A.ellenbogen].y, Math.abs(p[A.ellenbogen].x - p[A.schulter].x)) * GRAD))
  dazu('ellenbogen', abwurf - 2, abwurf, [A.schulter, A.ellenbogen], abwurf, stufe(oben, GRENZEN.ellenbogen), Math.abs(oben) < 5 ? 'Ellenbogen auf Schulterhöhe' : `Ellenbogen ${Math.abs(Math.round(oben))}° ${oben > 0 ? 'über' : 'unter'} Schulterhöhe`, oben)

  // 5 Abwurf am höchsten Punkt
  const versatz = zeit(abwurf) - zeit(hoch)
  dazu('abwurf', abwurf - 1, abwurf + 1, [A.hand], abwurf, stufeKlein(Math.abs(versatz), GRENZEN.abwurf), Math.abs(versatz) < 0.045 ? 'Abwurf am höchsten Punkt' : `${Math.abs(versatz).toFixed(2).replace('.', ',')} s ${versatz < 0 ? 'vor' : 'nach'} dem höchsten Punkt`, versatz)

  // 6 Landung auf dem Absprungbein
  const landebein = landung === null ? null : standfuss(landung, landung + 1)
  dazu('landung', landung ?? n - 1, (landung ?? n - 1) + 1, beinpunkte, landung ?? n - 1, landebein && sprungbein ? (landebein === sprungbein ? 'gut' : 'mittel') : 'offen', `Landung auf ${landebein}`, null)

  const hinweise = []
  if (bildrate < 24) hinweise.push(`Nur ${Math.round(bildrate)} Bilder pro Sekunde erkannt. Der Zeitpunkt des Abwurfs ist deshalb ungenau.`)
  if ((wurfarm === 'rechts' && r < 0) || (wurfarm === 'links' && r > 0)) hinweise.push('Das iPad stand auf der Rückseite des Wurfs. Filmt von der Seite des Wurfarms, dann ist der Arm nicht verdeckt.')
  return {
    ok: true, bilder: b, kriterien, hinweise, richtung: r,
    momente: { ausholen, absprung, hoch, abwurf, landung },
    werte: { bildrate, flugzeit: (landung ? zeit(landung) : zeit(sprung.bis)) - zeit(absprung), handtempo },
  }
}

/** Texte zu den Kriterien; „tipp“ ist die Bewegungsanweisung für den nächsten Versuch */
export const TEXTE = {
  absprungbein: { name: 'Absprungbein', gut: 'Du springst mit dem richtigen Bein ab.', tipp: (arm) => `Spring mit dem ${andere(arm) === 'links' ? 'linken' : 'rechten'} Bein ab.`, warum: 'Das Bein gegenüber dem Wurfarm drückt dich ab. Nur so kann sich dein Oberkörper zum Wurf aufdrehen.' },
  ellenbogen: { name: 'Ellenbogen', gut: 'Dein Ellenbogen ist beim Abwurf hoch genug.', tipp: () => 'Nimm den Ellenbogen beim Wurf mindestens auf Schulterhöhe.', warum: 'Mit tiefem Ellenbogen wird der Wurf langsamer und ist leichter zu blocken.' },
  schwungbein: { name: 'Schwungbein', gut: 'Dein Schwungbein zieht kräftig nach oben.', tipp: () => 'Zieh das Knie auf der Wurfarmseite beim Absprung kräftig hoch.', warum: 'Das hohe Knie gibt dir mehr Höhe und hält dich in der Luft stabil.' },
  ausholen: { name: 'Ausholen', gut: 'Du holst weit genug nach hinten aus.', tipp: () => 'Führe den Ball vor dem Wurf weiter nach hinten.', warum: 'Je länger der Weg des Balls, desto mehr Tempo bekommt er.' },
  abwurf: { name: 'Zeitpunkt', gut: 'Du wirfst nahe am höchsten Punkt.', tipp: (arm, zahl) => (zahl < 0 ? 'Warte mit dem Wurf, bis du ganz oben bist.' : 'Wirf früher, nicht erst im Fallen.'), warum: 'Am höchsten Punkt siehst du am meisten und wirfst über den Block.' },
  landung: { name: 'Landung', gut: 'Du landest auf dem Absprungbein.', tipp: () => 'Lande zuerst auf dem Bein, mit dem du abgesprungen bist.', warum: 'So fängst du den Schwung ab und bist schnell wieder bereit.' },
}

/** Reihenfolge, in der ein Tipp gegeben wird: Grundlagen zuerst, immer nur einer */
export const RANG = ['absprungbein', 'ellenbogen', 'schwungbein', 'ausholen', 'abwurf', 'landung']
export function wichtigsterTipp(kriterien) {
  for (const s of ['tipp', 'mittel']) for (const id of RANG) {
    const k = kriterien.find((x) => x.id === id && x.status === s)
    if (k) return k
  }
  return null
}
