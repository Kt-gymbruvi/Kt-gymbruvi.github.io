/* Sprungwurf-Check – Kamera, Ringspeicher, Erkennung und Anzeige.
   Die letzten Sekunden liegen als kleine Bilder im Arbeitsspeicher. Erst nach dem Tippen wird gerechnet, alles auf dem Gerät.
   Es gibt keinen Speicher- und keinen Sendeaufruf; geladen werden nur die Dateien aus erkennung/. */
import { auswerten, wichtigsterTipp, TEXTE } from './auswertung.js'
import { beispielwurf, FEHLERFREI, MIT_FEHLERN } from './beispiel.js'

const $ = (id) => document.getElementById(id)
const SEKUNDEN = 3 // so viel bleibt im Ringspeicher
const MAX_BILDER = 180
const KANTE = 640 // längere Seite der gemerkten Bilder
const VORLAUF = 10 // Selbstauslöser: Zeit bis zum Start
const ALLEIN_DAUER = 5 // danach so lange filmen, alles davon wird ausgewertet

let wurfarm = 'rechts'
let art = 'partner'
let kamera = 'environment'
let strom = null
let lauf = 0 // zählt Aufnahmen; alte Rückrufe erkennen daran, dass sie vorbei sind
let ring = [] // { t, bild: canvas }
let vorrat = [] // freie Leinwände, damit nicht ständig neuer Speicher belegt wird
let erkenner = null
let uhr = 0 // Zeitstempel für die Erkennung, muss immer steigen
let ergebnis = null
let vorher = {} // Messwerte des letzten Versuchs (nur Zahlen, nur bis zum Schließen der Seite)
let spielt = null
let quelle = 'kamera'

/* ---------- Ansichten ---------- */
function zeige(id) {
  for (const a of ['einrichten', 'filmen', 'rechnen', 'ergebnis']) $(a).hidden = a !== id
  window.scrollTo(0, 0)
}
function melde(text) {
  $('meldung').textContent = text || ''
  $('meldung').hidden = !text
}
function waehle(name, wert) {
  document.querySelectorAll(`[data-${name}]`).forEach((k) => k.setAttribute('aria-pressed', String(k.dataset[name] === wert)))
}
document.querySelectorAll('[data-arm]').forEach((k) => k.addEventListener('click', () => {
  wurfarm = k.dataset.arm
  vorher = {}
  waehle('arm', wurfarm)
  $('armseite').textContent = wurfarm === 'rechts' ? 'rechten' : 'linken'
}))
document.querySelectorAll('[data-art]').forEach((k) => k.addEventListener('click', () => { art = k.dataset.art; waehle('art', art) }))

/* ---------- Erkennung laden (einmal, etwa 17 MB, danach aus dem Zwischenspeicher des Browsers) ---------- */
async function lade(adresse, fortschritt) {
  const antwort = await fetch(new URL(adresse, import.meta.url))
  if (!antwort.ok) throw new Error(`${adresse}: ${antwort.status}`)
  const leser = antwort.body.getReader()
  const teile = []
  for (;;) {
    const { done, value } = await leser.read()
    if (done) break
    teile.push(value)
    fortschritt(value.length)
  }
  return new Blob(teile, { type: adresse.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' })
}
let ladevorgang = null
const GESAMT = 11153617 + 5777746
let geladen = 0
function erkennungLaden() {
  ladevorgang ??= (async () => {
    geladen = 0
    const mehr = (n) => { geladen += n }
    const [bibliothek, wasm, modell] = await Promise.all([import('./erkennung/vision_bundle.js'), lade('erkennung/vision_wasm_internal.wasm', mehr), lade('erkennung/koerper_lite.bin', mehr)])
    const pfad = (d) => new URL('erkennung/' + d, import.meta.url).href
    const blob = URL.createObjectURL(wasm)
    const daten = new Uint8Array(await modell.arrayBuffer())
    const erzeuge = (delegate, wasmBinaryPath) => bibliothek.PoseLandmarker.createFromOptions({ wasmLoaderPath: pfad('vision_wasm_internal.js'), wasmBinaryPath }, {
      baseOptions: { modelAssetBuffer: daten.slice(), delegate }, runningMode: 'VIDEO', numPoses: 1,
      minPoseDetectionConfidence: 0.4, minPosePresenceConfidence: 0.4, minTrackingConfidence: 0.4,
    })
    // Erst Grafikchip, dann Prozessor; der direkte Pfad hilft, wo der Browser blob:-Adressen sperrt
    let grund
    for (const [delegate, adresse] of [['GPU', blob], ['GPU', pfad('vision_wasm_internal.wasm')], ['CPU', pfad('vision_wasm_internal.wasm')]]) {
      try { erkenner = await erzeuge(delegate, adresse); break } catch (e) { grund = e }
    }
    URL.revokeObjectURL(blob)
    if (!erkenner) throw grund
    return erkenner
  })()
  ladevorgang.catch(() => { ladevorgang = null })
  return ladevorgang
}

/* ---------- Bilder merken ---------- */
function leinwand(b, h) {
  const c = vorrat.pop() || document.createElement('canvas')
  const f = Math.min(1, KANTE / Math.max(b, h))
  const [w, k] = [Math.round(b * f), Math.round(h * f)]
  if (c.width !== w || c.height !== k) { c.width = w; c.height = k }
  return c
}
function merke(video, t) {
  if (!video.videoWidth) return
  const bild = leinwand(video.videoWidth, video.videoHeight)
  bild.getContext('2d', { alpha: false }).drawImage(video, 0, 0, bild.width, bild.height)
  ring.push({ t, bild })
}
function leeren() {
  spielt && cancelAnimationFrame(spielt)
  spielt = null
  for (const { bild } of ring) if (bild) { bild.getContext('2d').clearRect(0, 0, bild.width, bild.height); vorrat.push(bild) }
  ring = []
  ergebnis = null
}

/* ---------- Kamera ---------- */
async function kameraStarten() {
  melde('')
  leeren()
  if (!navigator.mediaDevices?.getUserMedia) return kameraFehlt()
  try {
    strom = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: kamera, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } } })
  } catch (e) {
    return kameraFehlt(e)
  }
  const video = $('video')
  video.srcObject = strom
  zeige('filmen')
  try { await video.play() } catch { /* wird beim ersten Bild sichtbar */ }
  quelle = 'kamera'
  erkennungLaden().catch(() => {})
  aufnehmen()
}
function kameraFehlt(e) {
  zeige('einrichten')
  melde(e?.name === 'NotFoundError' ? 'An diesem Gerät habe ich keine Kamera gefunden.' : 'Die Kamera ist hier nicht freigegeben. Öffne die Seite in Safari und erlaube den Zugriff auf die Kamera. In der Claude-App geht es nicht.')
}
function kameraAus() {
  lauf++
  strom?.getTracks().forEach((s) => s.stop())
  strom = null
  $('video').srcObject = null
}
function aufnehmen() {
  const dieser = ++lauf
  const video = $('video')
  const allein = art === 'allein'
  let letzte = -1
  let halten = !allein // im Alleinmodus erst nach dem Vorlauf merken
  $('ausloesen').hidden = allein
  $('countdown').hidden = !allein
  $('filmhinweis').textContent = allein ? `Stell dich auf. Nach dem Herunterzählen hast du ${ALLEIN_DAUER} Sekunden für Anlauf und Wurf.` : 'Erst laufen und werfen, dann sofort nach der Landung tippen. Ausgewertet werden die letzten 3 Sekunden.'
  $('anzeige').textContent = allein ? 'Gleich geht es los' : 'Bereit'
  const beginn = performance.now()
  const grenze = allein ? ALLEIN_DAUER : SEKUNDEN
  const abstand = grenze / MAX_BILDER

  const schritt = (jetzt, meta) => {
    if (dieser !== lauf) return
    const t = (meta?.mediaTime ?? jetzt / 1000)
    if (halten && t !== letzte && t - letzte >= abstand * 0.9) {
      merke(video, t)
      letzte = t
      while (ring.length > MAX_BILDER || (ring.length && t - ring[0].t > grenze)) vorrat.push(ring.shift().bild)
    }
    if (allein) {
      const s = (performance.now() - beginn) / 1000
      const rest = Math.ceil(VORLAUF - s)
      if (rest > 0) $('countdown').textContent = rest
      else if (!halten) { halten = true; $('countdown').hidden = true; $('anzeige').textContent = 'Los! Es wird gefilmt' }
      if (s > VORLAUF + ALLEIN_DAUER) return rechne()
    }
    naechstes()
  }
  const naechstes = () => (video.requestVideoFrameCallback ? video.requestVideoFrameCallback(schritt) : requestAnimationFrame((j) => schritt(j, null)))
  naechstes()
}

/* ---------- Rechnen ---------- */
const pause = () => new Promise((r) => setTimeout(r))
async function rechne() {
  kameraAus()
  zeige('rechnen')
  $('rechnen-titel').textContent = 'Dein Wurf wird ausgewertet'
  const dieser = lauf
  const balken = $('fortschritt')
  try {
    if (!erkenner) {
      $('rechnen-text').textContent = 'Die Körpererkennung wird einmalig geladen (17 MB).'
      const takt = setInterval(() => { balken.value = Math.min(1, geladen / GESAMT) }, 150)
      try { await erkennungLaden() } finally { clearInterval(takt) }
    }
    $('rechnen-text').textContent = 'Bild für Bild, direkt auf diesem Gerät.'
    const bilder = []
    const start = ring[0]?.t ?? 0
    uhr += 2000
    const basis = uhr
    let zuletzt = performance.now()
    for (let i = 0; i < ring.length; i++) {
      const { t, bild } = ring[i]
      uhr = Math.max(uhr + 1, Math.round(basis + (t - start) * 1000))
      const p = erkenner.detectForVideo(bild, uhr).landmarks[0]
      bilder.push({ t: t - start, p: p ? p.map((q) => ({ x: q.x * bild.width, y: q.y * bild.height, v: q.visibility ?? 1 })) : null })
      if (performance.now() - zuletzt > 60) {
        balken.value = (i + 1) / ring.length
        await pause()
        if (dieser !== lauf) return
        zuletzt = performance.now()
      }
    }
    zeigeErgebnis(bilder)
  } catch (e) {
    console.warn('Auswertung nicht möglich:', e)
    leeren()
    zeige('einrichten')
    melde('Die Körpererkennung ließ sich nicht starten. Prüfe die Internetverbindung und lade die Seite neu.')
  }
}

/* ---------- Video aus einer Datei ---------- */
async function dateiLesen(datei) {
  leeren()
  melde('')
  quelle = 'datei'
  zeige('rechnen')
  $('rechnen-titel').textContent = 'Das Video wird gelesen'
  $('rechnen-text').textContent = 'Es bleibt auf diesem Gerät.'
  $('fortschritt').value = 0
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  const adresse = URL.createObjectURL(datei)
  const warte = (ereignis) => new Promise((ok, nein) => {
    const ende = setTimeout(() => nein(new Error('Zeit abgelaufen')), 15000)
    video.addEventListener(ereignis, () => { clearTimeout(ende); ok() }, { once: true })
    video.addEventListener('error', () => { clearTimeout(ende); nein(new Error('nicht lesbar')) }, { once: true })
  })
  try {
    const bereit = warte('loadeddata')
    video.src = adresse
    await bereit
    if (video.duration > 12) throw new Error('zu lang')
    const abstand = Math.max(1 / 30, video.duration / MAX_BILDER)
    for (let t = abstand / 2; t < video.duration; t += abstand) {
      const fertig = warte('seeked')
      video.currentTime = t
      await fertig
      merke(video, t)
      $('fortschritt').value = t / video.duration
    }
    erkennungLaden().catch(() => {})
    await rechne()
  } catch (e) {
    leeren()
    zeige('einrichten')
    melde(e.message === 'zu lang' ? 'Das Video ist länger als 12 Sekunden. Schneide es auf den Wurf zu.' : 'Dieses Video kann der Browser nicht lesen.')
  } finally {
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(adresse)
  }
}

/* ---------- Ergebnis ---------- */
const STAND = { gut: 'passt', mittel: 'fast', tipp: 'üben', offen: 'unklar' }
const MOMENTE = { ausholen: 'Ausholen', absprung: 'Absprung', hoch: 'Höchster Punkt', abwurf: 'Abwurf', landung: 'Landung' }
let bilderRoh = []

function zeigeErgebnis(bilder) {
  bilderRoh = bilder
  ergebnis = auswerten(bilder, wurfarm)
  zeige('ergebnis')
  // Die Auswertung lässt Bilder ohne Person weg: Bildnummern über die Zeit wieder zuordnen
  const nummer = (i) => (i === null ? null : bilder.findIndex((b) => b.t === ergebnis.bilder[i].t))
  $('regler').max = bilder.length - 1
  $('momente').replaceChildren()
  $('kriterien').replaceChildren()
  $('alles').hidden = !ergebnis.ok
  $('momente').hidden = !ergebnis.ok
  if (!ergebnis.ok) {
    $('tipp-klein').textContent = 'Noch kein Tipp möglich'
    $('tipp-titel').textContent = 'Filmt den Wurf noch einmal.'
    $('tipp-text').textContent = ergebnis.text
    zeichne(Math.floor(bilder.length / 2))
    return
  }
  const { kriterien, momente, werte, hinweise } = ergebnis
  const tipp = wichtigsterTipp(kriterien)
  const gut = kriterien.filter((k) => k.status === 'gut')
  const unklar = kriterien.filter((k) => k.status === 'offen').length
  if (tipp) {
    $('tipp-klein').textContent = gut.length ? `Das klappt: ${TEXTE[gut[0].id].gut}` : 'Ein Tipp für den nächsten Versuch'
    $('tipp-titel').textContent = TEXTE[tipp.id].tipp(wurfarm, tipp.zahl)
    $('tipp-text').textContent = TEXTE[tipp.id].warum
  } else if (unklar > 2) {
    $('tipp-klein').textContent = 'Zu wenig erkannt'
    $('tipp-titel').textContent = 'Filmt den Wurf noch einmal.'
    $('tipp-text').textContent = 'Zu viele Körperteile waren verdeckt oder unscharf. Mehr Licht und weniger Abstand helfen.'
  } else {
    $('tipp-klein').textContent = 'Stark'
    $('tipp-titel').textContent = unklar ? 'Alles, was ich erkennen konnte, passt.' : 'Alle Punkte passen.'
    $('tipp-text').textContent = 'Versuch denselben Wurf jetzt mit mehr Tempo oder gegen einen Block.'
  }
  for (const [id, name] of Object.entries(MOMENTE)) {
    const i = nummer(momente[id])
    if (i === null || i < 0) continue
    const k = document.createElement('button')
    k.type = 'button'
    k.textContent = name
    k.dataset.bild = i
    k.addEventListener('click', () => { halt(); zeichne(i) })
    $('momente').append(k)
  }
  for (const k of kriterien) {
    const li = document.createElement('li')
    const knopf = document.createElement('button')
    knopf.type = 'button'
    const name = document.createElement('b')
    name.textContent = TEXTE[k.id].name
    const stand = document.createElement('span')
    stand.className = 'stand'
    stand.textContent = STAND[k.status]
    const wert = document.createElement('small')
    const alt = vorher[k.id]
    wert.textContent = k.wert + (['schwungbein', 'ellenbogen'].includes(k.id) && k.zahl !== null && alt !== undefined ? ` (vorher ${Math.round(alt)}°)` : '')
    knopf.append(name, stand, wert)
    knopf.addEventListener('click', () => { halt(); zeichne(nummer(k.bild)) })
    li.append(knopf)
    $('kriterien').append(li)
  }
  if (quelle !== 'beispiel') vorher = Object.fromEntries(kriterien.filter((k) => k.zahl !== null && k.zahl !== undefined).map((k) => [k.id, k.zahl]))
  $('werte').textContent = [`${Math.round(werte.bildrate)} Bilder pro Sekunde, Flugzeit ${werte.flugzeit.toFixed(2).replace('.', ',')} s.`, ...hinweise].join(' ')
  zeichne(nummer(tipp ? tipp.bild : momente.abwurf))
}

const KNOCHEN = [[11, 12], [23, 24], [11, 23], [12, 24], [11, 13], [13, 15], [23, 25], [25, 27], [27, 31], [12, 14], [14, 16], [24, 26], [26, 28], [28, 32]]
function zeichne(i) {
  if (i === null || i < 0 || i >= bilderRoh.length) return
  const c = $('bild')
  const vorlage = ring[i]?.bild
  const [w, h] = vorlage ? [vorlage.width, vorlage.height] : [640, 360]
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
  const s = c.getContext('2d')
  const farbe = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim()
  s.clearRect(0, 0, w, h)
  if (vorlage) s.drawImage(vorlage, 0, 0)
  else {
    s.fillStyle = farbe('--flaeche-2'); s.fillRect(0, 0, w, h)
    s.strokeStyle = farbe('--linie-stark'); s.lineWidth = 2; s.beginPath(); s.moveTo(0, 320); s.lineTo(w, 320); s.stroke()
  }
  const p = bilderRoh[i].p
  if (p) {
    const wurfseite = (k) => k > 10 && k % 2 === (wurfarm === 'rechts' ? 0 : 1)
    s.lineCap = 'round'
    const strich = (a, b, f, d) => { s.strokeStyle = f; s.lineWidth = d; s.beginPath(); s.moveTo(p[a].x, p[a].y); s.lineTo(p[b].x, p[b].y); s.stroke() }
    const dick = Math.max(3, h / 90)
    for (const [a, b] of KNOCHEN) {
      if (Math.min(p[a].v, p[b].v) < 0.3) continue
      const f = wurfseite(a) && wurfseite(b) ? farbe('--tuerkis') : vorlage ? farbe('--kopf-text') : farbe('--text')
      if (vorlage) strich(a, b, farbe('--navy-dunkel'), dick + 3)
      strich(a, b, f, dick)
    }
    if (!vorlage) { s.fillStyle = farbe('--text'); s.beginPath(); s.arc(p[0].x, p[0].y, 13, 0, 7); s.fill() }
    const ball = bilderRoh[i].ball
    if (ball) { s.fillStyle = farbe('--tuerkis'); s.beginPath(); s.arc(ball.x, ball.y, 9, 0, 7); s.fill() }
  }
  $('regler').value = i
  document.querySelectorAll('#momente button').forEach((k) => k.setAttribute('aria-pressed', String(Number(k.dataset.bild) === i)))
}
function halt() {
  if (spielt) cancelAnimationFrame(spielt)
  spielt = null
  $('spielen').textContent = 'Zeitlupe'
}
function zeitlupe() {
  if (spielt) return halt()
  const n = bilderRoh.length
  let i = Number($('regler').value) >= n - 1 ? 0 : Number($('regler').value)
  const t0 = bilderRoh[i].t
  const beginn = performance.now()
  $('spielen').textContent = 'Anhalten'
  const weiter = () => {
    const t = t0 + (performance.now() - beginn) / 1000 / 4
    while (i < n - 1 && bilderRoh[i + 1].t <= t) i++
    zeichne(i)
    if (i >= n - 1) return halt()
    spielt = requestAnimationFrame(weiter)
  }
  spielt = requestAnimationFrame(weiter)
}

/* ---------- Bedienung ---------- */
$('kamera-start').addEventListener('click', kameraStarten)
$('ausloesen').addEventListener('click', () => {
  if (ring.length < 15) { $('filmhinweis').textContent = 'Noch zu kurz. Erst werfen, dann tippen.'; return }
  rechne()
})
$('wechseln').addEventListener('click', () => { kameraAus(); kamera = kamera === 'environment' ? 'user' : 'environment'; kameraStarten() })
const beenden = () => { halt(); kameraAus(); leeren(); vorher = {}; bilderRoh = []; zeige('einrichten') }
$('abbrechen').addEventListener('click', beenden)
$('fertig').addEventListener('click', beenden)
$('nochmal').addEventListener('click', () => {
  halt()
  if (quelle === 'kamera') return kameraStarten()
  leeren()
  zeige('einrichten')
})
$('spielen').addEventListener('click', zeitlupe)
$('regler').addEventListener('input', () => { halt(); zeichne(Number($('regler').value)) })
$('datei').addEventListener('change', (e) => { const d = e.target.files[0]; e.target.value = ''; if (d) dateiLesen(d) })
document.querySelectorAll('[data-beispiel]').forEach((k) => k.addEventListener('click', () => {
  leeren()
  melde('')
  quelle = 'beispiel'
  wurfarm = 'rechts' // die Strichfigur wirft rechts
  waehle('arm', wurfarm)
  $('armseite').textContent = 'rechten'
  zeigeErgebnis(beispielwurf(k.dataset.beispiel === 'gut' ? FEHLERFREI : MIT_FEHLERN))
}))
document.addEventListener('lehrraum-design', () => ergebnis && zeichne(Number($('regler').value)))
// Seite verlassen oder Gerät sperren: Kamera aus
document.addEventListener('visibilitychange', () => { if (document.hidden && strom) { kameraAus(); leeren(); zeige('einrichten') } })
