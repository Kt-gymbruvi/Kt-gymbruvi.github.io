/*
 * Krawall-Karts online: bis zu sechs Personen, jede am eigenen Gerät.
 * Aufruf aus der Lobby (spielen/lobby/): ?raum=CODE&partie=…&host=…  Ohne diese Angaben tut die Datei nichts.
 *
 * Aufgabenteilung
 *   - Jedes Gerät rechnet das eigene Kart, das Gerät des Anbieters zusätzlich die Computergegner.
 *     Karts anderer Geräte (k.fern) werden nur gezeigt: aus dem letzten Stand vorausberechnet und weich nachgeführt.
 *   - Geschosse: Das Gerät des Schützen entscheidet über Treffer („treffer“), auf den anderen fliegen sie nur zur Ansicht.
 *   - Minen und Hindernisse: Das Gerät des Getroffenen entscheidet. Rammen, Stacheln, Stern, Eis: Es zählt, wer die Berührung zuerst sieht.
 *   - Wer erwischt wird, meldet es („aus“); das Gerät des Schützen zählt den Punkt. Die Schlussrangliste kommt vom Anbieter.
 *   - Die Welten entstehen auf jedem Gerät gleich (feste Startwerte im Spiel), Startplätze über einen gemeinsamen Zufallswert.
 *
 * Übertragung
 *   - Aufbau und Start über den Echtzeit-Kanal (spielen/echtzeit.js), danach möglichst direkt von Gerät zu Gerät
 *     (WebRTC ohne fremde Server, geht nur im selben Netz).
 *   - Lässt das Netz das nicht zu, läuft es über den Echtzeit-Kanal, aber sparsam: Die Nachrichten je Sekunde sind begrenzt,
 *     weil sich Quizzo, Klassenfunk und Spielraum dasselbe Kontingent teilen. Dann ruckeln die anderen Karts etwas.
 *   Gespeichert wird nichts.
 *
 * Nachrichten im Kanal: rtc, start, bereit, los, ende, stand (mit Ereignissen in ev). Haken im Spiel (index.html): Suche nach „NETZ“.
 */
;(function () {
  'use strict'
  const R = window.Spielraum
  const par = new URLSearchParams(location.search)
  const code = (par.get('raum') || '').toUpperCase()
  const partie = par.get('partie') || ''
  const HOST = par.get('host') || ''
  const KENNUNG = /^[A-Z0-9]{4,16}$/i
  if (!R || !R.istCode(code) || !KENNUNG.test(partie) || !KENNUNG.test(HOST)) return

  const ICH = R.meineId()
  const istHost = ICH === HOST
  const MAX = R.GRUPPE['krawall-karts'][1]
  const NAME = R.meinName() || 'Gast'
  const SITZ = R.zufallText(6) // je Laden der Seite neu: so fällt auf, wenn jemand neu geladen hat
  const LOBBY = '../../spielen/lobby/?raum=' + code
  const ARTEN = { kampf: 'Kampf', rennen: 'Rennen', io: 'Wachsen' }
  const EXTRAS = Object.keys(ITEMS)
  const BUDGET = 70 // Nachrichten je Sekunde über den Server, für alle Rennen dieser Lobby zusammen (Grenze im Gratis-Tarif: 100)
  const DIREKT_HZ = 20
  const jetzt = () => performance.now() / 1000
  const rund = (x, s) => Math.round((x || 0) * s) / s
  const zahl = (x) => typeof x === 'number' && isFinite(x)

  let personen = [] // Anwesende ohne mich: { id, name, veh, farbe, helm, nr, sitz, welt?, art? }
  let plan = null // Startnachricht der laufenden Runde
  let alle = [] // alle Karts der Runde in fester Reihenfolge
  let bereit = new Set()
  let warteSeit = 0
  let cdAb = 0
  let t0 = 0
  let endeAb = 0
  let endeDaten = null
  let wartEnde = 0
  let vomNetz = false
  let folge = 0
  let letzterStand = {}
  let gesehen = {}
  let bekannt = new Set() // Kennungen schon verarbeiteter Ereignisse (sie können doppelt ankommen: direkt und über den Kanal)
  let evNr = 0
  let hostWeg = 0
  let verbindung = 'verbindet'

  // ---------- Einstellungen ----------
  Object.assign(settings, { players: 1, kids: 'aus', pmode: 'gegen', bots: 3 })
  // Auf dem Gerät nur das eigene Aussehen merken, nicht die Vorgaben des Anbieters
  window.saveSet = function () {
    try {
      const o = JSON.parse(localStorage.getItem('kk_set') || '{}')
      for (const k of ['veh', 'color', 'helm']) o[k] = settings[k]
      localStorage.setItem('kk_set', JSON.stringify(o))
    } catch {
      /* egal */
    }
    melde()
  }

  // ---------- Kanäle ----------
  const lobby = R.betreten(code, { name: NAME })
  const kanal = window.Echtzeit.oeffnen('krawall-' + code + '-' + partie, {
    schluessel: ICH,
    beiNachricht: empfange,
    beiAnwesenheit: (l) => {
      personen = l.filter((p) => p && KENNUNG.test(p.id) && p.id !== ICH).map((p) => Object.assign({}, p, { name: R.bereinige(p.name) || 'Gast' }))
      personen.forEach(pruefePartner)
      freieFarbe()
      Object.keys(partner).forEach((id) => {
        if (!personen.some((p) => p.id === id) && !partner[id].offen()) trenne(id)
      })
      vorraum()
    },
    beiStatus: (s) => {
      verbindung = s
      vorraum()
    },
  })
  // Gleiche Farbe wie jemand anderes: einmal beim Dazukommen auf eine freie wechseln (doppelte löst sonst der Start auf)
  let farbeGeprueft = istHost
  function freieFarbe() {
    if (farbeGeprueft || !personen.some((p) => p.id === HOST)) return
    farbeGeprueft = true
    const belegt = new Set(personen.map((p) => p.farbe))
    if (!belegt.has(settings.color)) return
    const frei = COLORS.findIndex((_, i) => !belegt.has(i))
    if (frei < 0) return
    settings.color = frei
    syncMode()
    if (state === 'demo') fillShow()
  }
  let meldeUhr = 0
  let gemeldet = ''
  function melde() {
    clearTimeout(meldeUhr)
    meldeUhr = setTimeout(() => {
      const m = { id: ICH, name: NAME, sitz: SITZ, veh: settings.veh, farbe: settings.color, helm: settings.helm, nr: imRennen() && plan ? plan.nr : 0 }
      if (istHost) Object.assign(m, { welt: settings.world, art: settings.mode })
      const s = JSON.stringify(m)
      if (s !== gemeldet) kanal.verfolge(m)
      gemeldet = s
    }, 350)
  }
  let lobbyGemeldet = ''
  function meldeLobby() {
    const andere = personen.map((p) => p.name)
    const spielt = { partie, spiel: 'krawall-karts', host: HOST, gegner: andere.length ? 'mit ' + andere.join(', ') : 'wartet auf die anderen', anzahl: andere.length + 1, weg: brauchtServer() ? 'server' : 'direkt' }
    const s = JSON.stringify(spielt)
    if (s !== lobbyGemeldet) lobby.setze({ spielt })
    lobbyGemeldet = s
  }
  const imRennen = () => state === 'warten' || state === 'countdown' || state === 'play'

  // ---------- Direktverbindungen ----------
  const partner = {} // id → { pc, stand, ereignis, sitz, versuche, offen(), aufgegeben }
  function pruefePartner(p) {
    const alt = partner[p.id]
    if (alt && alt.sitz === p.sitz) return
    if (alt) trenne(p.id)
    partner[p.id] = { sitz: p.sitz, versuche: 0, aufgegeben: false, offen: () => false }
    if (!window.RTCPeerConnection) return (partner[p.id].aufgegeben = true)
    if (ICH < p.id) rufeAn(p.id)
    else setTimeout(() => partner[p.id] && partner[p.id].sitz === p.sitz && (partner[p.id].aufgegeben = !partner[p.id].offen()), 32000)
  }
  function trenne(id) {
    const v = partner[id]
    delete partner[id]
    if (v && v.pc) v.pc.close()
  }
  function neuePc(id) {
    const v = partner[id]
    if (v.pc) v.pc.close()
    const pc = (v.pc = new RTCPeerConnection({ iceServers: [] })) // bewusst kein fremder Vermittlungsserver
    v.offen = () => v.pc === pc && !!v.stand && !!v.ereignis && v.stand.readyState === 'open' && v.ereignis.readyState === 'open'
    v.nimm = (dc) => {
      v[dc.label === 'stand' ? 'stand' : 'ereignis'] = dc
      dc.onopen = dc.onclose = () => vorraum()
      dc.onmessage = (e) => {
        try {
          const [art, d] = JSON.parse(e.data)
          if (art === 'stand') beiStand(id, d)
          else if (art === 'ereignis') beiEreignis(id, d)
        } catch {
          /* unlesbar: überspringen */
        }
      }
    }
    pc.ondatachannel = (e) => v.nimm(e.channel)
    return pc
  }
  // Alle Adressen sammeln und zusammen schicken (eine Nachricht statt vieler)
  const adressen = (pc) =>
    new Promise((ok) => {
      if (pc.iceGatheringState === 'complete') return ok()
      const uhr = setTimeout(ok, 1500)
      pc.addEventListener('icegatheringstatechange', () => {
        if (pc.iceGatheringState === 'complete') {
          clearTimeout(uhr)
          ok()
        }
      })
    })
  async function rufeAn(id) {
    const v = partner[id]
    v.versuche++
    try {
      const pc = neuePc(id)
      v.nimm(pc.createDataChannel('stand', { ordered: false, maxRetransmits: 0 }))
      v.nimm(pc.createDataChannel('ereignis'))
      await pc.setLocalDescription(await pc.createOffer())
      await adressen(pc)
      if (partner[id] !== v) return
      kanal.sende('rtc', { von: ICH, an: id, sitz: SITZ, fuer: v.sitz, art: 'offer', sdp: pc.localDescription.sdp })
    } catch {
      /* der nächste Versuch folgt unten */
    }
    setTimeout(() => {
      if (partner[id] !== v || v.offen()) return
      if (v.versuche < 3) rufeAn(id)
      else {
        v.aufgegeben = true
        vorraum()
      }
    }, 9000)
  }
  async function beiRtc(d) {
    if (d.an !== ICH || d.fuer !== SITZ || typeof d.sdp !== 'string' || !KENNUNG.test(d.von)) return
    try {
      if (d.art === 'offer') {
        if (!window.RTCPeerConnection) return
        if (!partner[d.von] || partner[d.von].sitz !== d.sitz) {
          trenne(d.von)
          partner[d.von] = { sitz: d.sitz, versuche: 0, aufgegeben: false, offen: () => false }
        }
        const pc = neuePc(d.von)
        await pc.setRemoteDescription({ type: 'offer', sdp: d.sdp })
        await pc.setLocalDescription(await pc.createAnswer())
        await adressen(pc)
        kanal.sende('rtc', { von: ICH, an: d.von, sitz: SITZ, fuer: d.sitz, art: 'answer', sdp: pc.localDescription.sdp })
      } else if (d.art === 'answer') {
        const v = partner[d.von]
        if (v && v.sitz === d.sitz && v.pc && v.pc.signalingState === 'have-local-offer') await v.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp })
      }
    } catch {
      /* bleibt beim Weg über den Kanal */
    }
  }
  const brauchtServer = () => personen.some((p) => !partner[p.id] || !partner[p.id].offen())
  const serverRennen = () => {
    const s = new Set([partie])
    lobby.anwesend().forEach((p) => p.spielt && p.spielt.spiel === 'krawall-karts' && p.spielt.weg === 'server' && s.add(p.spielt.partie))
    return s.size
  }
  /** Stände je Sekunde über den Server: n Geräte senden, jede Nachricht zählt n-mal (einmal gesendet, n-1-mal empfangen). */
  const serverHz = () => {
    const n = personen.length + 1
    return Math.min(8, BUDGET / (n * n * serverRennen()))
  }
  /** An alle direkt verbundenen Geräte (die anderen bekommen es über den Server, siehe serverDran). */
  function verteile(art, d) {
    let text = ''
    for (const p of personen) {
      const v = partner[p.id]
      if (!v || !v.offen()) continue
      const dc = art === 'stand' ? v.stand : v.ereignis
      if (art === 'stand' && dc.bufferedAmount > 20000) continue // Stau: lieber den nächsten Stand schicken
      try {
        dc.send((text = text || JSON.stringify([art, d])))
      } catch {
        /* Verbindung gerade weg: ab dann über den Server */
      }
    }
  }
  function ereignis(art, d) {
    if (state !== 'play' || !plan) return
    Object.assign(d, { art, nr: plan.nr, e: ++evNr })
    verteile('ereignis', d)
    if (!brauchtServer()) return
    // über den Server zusammen mit dem nächsten Stand: eine Nachricht statt mehrerer
    if (!wartend.length) wartendSeit = jetzt()
    wartend.push(d)
  }
  let wartend = []
  let wartendSeit = 0
  // Guthaben an Server-Nachrichten: wächst mit der erlaubten Rate; Ereignisse dürfen es kurz überziehen, damit Treffer schnell ankommen
  let guthaben = 0
  let guthabenZeit = 0
  function serverDran() {
    const z = jetzt()
    guthaben = Math.min(1, guthaben + Math.min(1, z - guthabenZeit) * serverHz())
    guthabenZeit = z
    if (!brauchtServer()) {
      wartend = []
      return false
    }
    if (guthaben < 1 && !(wartend.length && z - wartendSeit > 0.08 && guthaben > -1.5)) return false
    guthaben--
    return true
  }

  function empfange(art, d) {
    if (!d || typeof d !== 'object') return
    if (art === 'rtc') beiRtc(d)
    else if (art === 'stand') {
      if (Array.isArray(d.ev)) d.ev.slice(0, 60).forEach((e) => beiEreignis(d.von, e))
      beiStand(d.von, d)
    }
    else if (art === 'start' && d.von === HOST && !istHost) beiStart(d)
    else if (art === 'bereit' && istHost && plan && d.nr === plan.nr) bereit.add(d.von)
    else if (art === 'los' && d.von === HOST && plan && d.nr === plan.nr) losfahren()
    else if (art === 'ende' && d.von === HOST && plan && d.nr === plan.nr && Array.isArray(d.k)) {
      endeDaten = d.k
      if (state === 'play') window.endGame()
    }
  }

  // ---------- Start ----------
  function starten() {
    if (!istHost || imRennen()) return
    const mit = personen.slice(0, MAX - 1)
    const frei = COLORS.map((_, i) => i)
    const nimm = (f) => {
      const i = frei.indexOf(f)
      return i >= 0 ? frei.splice(i, 1)[0] : frei.shift()
    }
    const karts = [{ id: ICH, name: NAME, veh: settings.veh, helm: settings.helm, farbe: nimm(settings.color) }]
    mit.forEach((p) => karts.push({ id: p.id, name: p.name, veh: VEH[p.veh] ? p.veh : 'kart', helm: HELME[p.helm] ? p.helm : HKEYS[0], farbe: nimm(COLORS[p.farbe] !== undefined ? p.farbe : 0) }))
    const mische = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
    const namen = mische(BOTNAMES)
    const helme = mische(HKEYS)
    const bots = Math.min(settings.bots, frei.length)
    for (let i = 0; i < bots; i++) karts.push({ bot: true, name: namen[i % namen.length], veh: VKEYS[Math.floor(Math.random() * 3)], helm: helme[i % helme.length], farbe: frei.shift() })
    const d = { von: ICH, nr: Date.now() % 1e9, saat: Math.floor(Math.random() * 1e9), welt: settings.world, art: settings.mode, zeit: settings.time, iozeit: settings.iotime, runden: settings.laps, staerke: settings.diff, karts }
    bereit = new Set()
    kanal.sende('start', d)
    beginne(d)
  }
  function beiStart(d) {
    const eigen = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k)
    if (plan && plan.nr === d.nr) return imRennen() && kanal.sende('bereit', { von: ICH, nr: d.nr })
    if (!zahl(d.nr) || !zahl(d.saat) || !eigen(WORLDS, d.welt) || !eigen(ARTEN, d.art) || !SAVEK.time(d.zeit) || !SAVEK.iotime(d.iozeit) || !SAVEK.laps(d.runden) || !eigen(DIFF, d.staerke)) return
    if (!Array.isArray(d.karts) || !d.karts.length || d.karts.length > COLORS.length) return
    if (!d.karts.every((k) => k && eigen(VEH, k.veh) && eigen(HELME, k.helm) && Number.isInteger(k.farbe) && COLORS[k.farbe] !== undefined && (k.bot === true || KENNUNG.test(k.id)))) return
    if (!d.karts.some((k) => k.id === ICH)) return // zu spät gekommen: beim nächsten Rennen dabei
    d.karts.forEach((k) => (k.name = R.bereinige(k.name) || 'Gast'))
    Object.assign(settings, { world: d.welt, mode: d.art, time: d.zeit, iotime: d.iozeit, laps: d.runden, diff: d.staerke })
    beginne(d)
    kanal.sende('bereit', { von: ICH, nr: d.nr })
  }
  function beginne(d) {
    plan = d
    endeDaten = null
    wartEnde = endeAb = t0 = cdAb = 0
    letzterStand = {}
    gesehen = {}
    bekannt = new Set()
    wartend = []
    if (NETZ.pauseOffen) window.togglePause()
    startGame()
    state = 'warten'
    warteSeit = Date.now()
    letzterRuf = Date.now()
    showMsg('Gleich geht es los …', 20)
    melde()
  }
  let letzterRuf = 0
  function losfahren() {
    if (state !== 'warten') return
    cdAb = Date.now()
    cd = 3.99
    lastCd = 4
    state = 'countdown'
    showMsg('', 0.01)
  }

  window.makeKarts = function () {
    const zufall = Math.random
    Math.random = rng(plan.saat) // gleiche Startplätze auf allen Geräten
    try {
      karts = []
      player = player2 = null
      humans = []
      plan.karts.forEach((d, i) => {
        const ich = d.id === ICH
        const k = makeKart(COLORS[d.farbe], d.name, !ich, d.veh, d.helm)
        Object.assign(k, { nr: i, mensch: !d.bot, geraet: d.bot ? HOST : d.id, lastLap: 1, wr: 0, la: 0 })
        k.fern = k.geraet !== ICH
        karts.push(k)
        if (ich) {
          player = k
          humans.push(k)
          Object.assign(k, { human: true, idx: 0, view: views[0], hud: HUDS[0] })
          k.label.visible = k.hpS.visible = false
        }
      })
      alle = karts.slice()
      if (race) {
        // wie im Einzelspiel: alle an der Startlinie, die Menschen vorne in der Mitte
        const n = karts.length
        const reihe = Math.min(6, n)
        const ordnung = karts.filter((k) => !k.mensch)
        const menschen = karts.filter((k) => k.mensch)
        ordnung.splice(Math.max(0, Math.floor((reihe - menschen.length) / 2)), 0, ...menschen)
        ordnung.forEach((k, i) => {
          const r = Math.floor(i / reihe)
          const inR = Math.min(reihe, n - r * reihe)
          const lat = ((i % reihe) - (inR - 1) / 2) * Math.min(3.2, (2 * T.hw - 4) / Math.max(1, inR - 1))
          const j = (T.N - 4 - r * 7) % T.N
          Object.assign(k, { si: j, x: T.px[j] + T.nx[j] * lat, z: T.pz[j] + T.nz[j] * lat, y: T.py[j], a: Math.atan2(T.tx[j], T.tz[j]), prog: j - T.N, alive: true, ay: T.py[j], yv: 0, v: 0, vl: 0, ftime: 0 })
          k.g.visible = true
        })
      } else {
        for (const k of karts) k.alive = false
        for (const k of karts) origRespawn(k)
        for (const k of karts) k.shield = 0
      }
    } finally {
      Math.random = zufall
    }
  }

  // ---------- Stand senden ----------
  function packe(k) {
    const lp = k.loop
    return [
      k.nr,
      (k.alive ? 1 : 0) | (k.air ? 2 : 0) | (k.sc ? 4 : 0) | (k.off ? 8 : 0) | (k.dirt ? 16 : 0),
      rund(k.x, 100), rund(k.y, 100), rund(k.z, 100), rund(angWrap(k.a), 1000), rund(k.v, 100), rund(k.vl, 100), rund(k.st, 100), rund(k.yv, 100), rund(k.wr, 100),
      k.si | 0, k.prog | 0, k.hp, k.hpMax, k.item ? EXTRAS.indexOf(k.item) + 1 : 0,
      rund(k.roul, 10), rund(k.shield, 10), rund(k.frozen, 10), rund(k.spiky, 10), rund(k.star, 10), rund(k.boost, 10), rund(k.spin, 10), rund(k.flat, 10),
      k.drift, rund(k.dCharge, 10), k.score, k.hits, k.lv.spd, k.lv.str, k.lv.hp, k.peak || 0, k.finished ? rund(k.ftime, 1000) : 0,
      lp ? T.loops.indexOf(lp.L) : -1, lp ? rund(lp.th, 1000) : 0, lp ? rund(lp.lat, 100) : 0,
      k.lay ? bridges.indexOf(k.lay) : -1, rund(k.kx, 10), rund(k.kz, 10),
    ]
  }
  const FELDER = 39
  function sendeStand() {
    const d = { nr: plan.nr, s: ++folge, t: rund(jetzt(), 1000), k: alle.filter((k) => !k.fern && karts.includes(k)).map(packe) }
    if (istHost && spinner) d.w = rund(spinner.ang, 1000)
    if (istHost && T && T.discs && T.discs.length) d.d = T.discs.map((D) => rund(D.a, 1000))
    if (istHost && t0) d.u = rund((Date.now() - t0) / 1000, 100)
    if (state === 'play') d.p = 1
    return d
  }

  // ---------- Stand empfangen ----------
  function beiStand(von, d) {
    if (!plan || d.nr !== plan.nr || !imRennen() || !zahl(d.s) || !zahl(d.t) || !Array.isArray(d.k)) return
    if (von === HOST && d.p && state === 'warten') losfahren() // „los“ verpasst
    const l = letzterStand[von] || (letzterStand[von] = { s: 0, versatz: Infinity })
    if (d.s <= l.s) return
    l.s = d.s
    gesehen[von] = Date.now()
    // Uhr des anderen Geräts: der kleinste Unterschied gehört zur schnellsten Übertragung
    const u = jetzt() - d.t
    l.versatz = u < l.versatz ? u : l.versatz + (u - l.versatz) * 0.002
    const zeit = d.t + l.versatz
    for (const f of d.k) {
      if (!Array.isArray(f) || f.length !== FELDER || !f.every(zahl)) continue
      const k = alle[f[0]]
      if (k && k.fern && k.geraet === von && karts.includes(k)) uebernimm(k, f, zeit)
    }
    if (von !== HOST) return
    if (spinner && zahl(d.w)) {
      const ab = d.w - spinner.ang
      spinner.ang += Math.abs(ab) > 1 ? ab : clamp(ab, -0.05, 0.05)
    }
    if (T && T.discs && Array.isArray(d.d)) T.discs.forEach((D, i) => zahl(d.d[i]) && (D.a = d.d[i]))
    if (zahl(d.u) && t0 && Math.abs((Date.now() - t0) / 1000 - d.u) > 0.6) t0 = Date.now() - d.u * 1000
  }
  function uebernimm(k, f, zeit) {
    const lebte = k.alive
    const [, flags, x, y, z, a, v, vl, st, yv, wr, si, prog, hp, hpMax, item] = f
    const n = { x, y, z, a, v, vl, yv, wr, zeit, air: !!(flags & 2), kx: f[37], kz: f[38] }
    if (T) {
      n.si = ((si % T.N) + T.N) % T.N
      const o = { x, z, si: n.si }
      locate(o)
      n.si = o.si
      n.lat = o.lat
      n.boden = o.y
    }
    n.loop = T && T.loops && T.loops[f[33]] ? { L: T.loops[f[33]], th: f[34], lat: f[35] } : null
    n.lay = bridges[f[36]] || null
    k.netz = n
    Object.assign(k, {
      alive: !!(flags & 1), air: n.air, sc: flags & 4 ? 1 : null, off: !!(flags & 8), dirt: !!(flags & 16),
      v, vl, st, yv, prog, hp, hpMax, kx: n.kx, kz: n.kz,
      item: EXTRAS[item - 1] || null, roul: f[16], shield: f[17], frozen: f[18], spiky: f[19], star: f[20], boost: f[21], spin: f[22], flat: f[23],
      drift: f[24], dCharge: f[25], score: f[26], hits: f[27], peak: f[31], lay: n.lay,
    })
    k.lv = { spd: f[28], str: f[29], hp: f[30] }
    k.level = f[28] + f[29] + f[30]
    const p = voraus(k)
    const weit = Math.hypot(k.x - p.x, k.z - p.z)
    if (!lebte || !k.fehler || weit > 9) k.fehler = { x: 0, y: 0, z: 0, a: 0 }
    else k.fehler = { x: k.x - p.x, y: k.y - p.y, z: k.z - p.z, a: angWrap(k.a - p.a) }
    if (f[32] > 0 && !k.finished) beiZiel(k, f[32])
  }
  /** Wo ist das Kart jetzt? Aus dem letzten Stand vorausberechnet, auf Strecken dem Straßenverlauf nach. */
  function voraus(k) {
    const n = k.netz
    const t = Math.max(0, Math.min(0.9, jetzt() - n.zeit))
    if (n.loop) {
      const th = Math.min(Math.PI * 2, n.loop.th + (Math.max(9, n.v) / LOOP_R) * t)
      const [x, y, z] = loopPos(n.loop.L, th, n.loop.lat)
      return { x, y, z, a: n.a, loop: th, si: n.loop.L.i, lat: n.loop.lat }
    }
    const kurve = n.wr * Math.min(t, 0.35)
    const am = n.a + kurve / 2
    const vx = Math.sin(am) * n.v + Math.cos(am) * n.vl
    const vz = Math.cos(am) * n.v - Math.sin(am) * n.vl
    const kt = Math.min(t, 0.2)
    const p = { x: n.x + vx * t + n.kx * kt, z: n.z + vz * t + n.kz * kt, y: n.y, a: n.a + kurve, si: n.si, lat: n.lat }
    if (T && !k.sc) {
      const j = n.si
      const laengs = Math.sin(n.a) * T.tx[j] + Math.cos(n.a) * T.tz[j]
      if (t > 0.1 && !(T.frei && Math.abs(n.lat) > T.hwA[j]) && Math.abs(laengs) > 0.75 && Math.abs(n.v) > 5) {
        // längerer Weg: der Straße folgen statt geradeaus in die Bande
        const weg = (laengs * n.v * t) / T.ds
        const f = (((j + weg) % T.N) + T.N) % T.N
        const i = Math.floor(f)
        const i2 = (i + 1) % T.N
        const r = f - i
        const rest = n.x === undefined ? 0 : (n.x - T.px[j]) * T.tx[j] + (n.z - T.pz[j]) * T.tz[j]
        const quer = Math.sin(n.a) * T.nx[j] + Math.cos(n.a) * T.nz[j]
        const grenze = T.hwA[i] + 1
        const lat = Math.max(-grenze, Math.min(grenze, n.lat + quer * n.v * Math.min(t, 0.2)))
        p.x = T.px[i] + (T.px[i2] - T.px[i]) * r + T.nx[i] * lat + T.tx[i] * rest
        p.z = T.pz[i] + (T.pz[i2] - T.pz[i]) * r + T.nz[i] * lat + T.tz[i] * rest
        const ab = angWrap(n.a - Math.atan2(T.tx[j], T.tz[j]))
        p.a = Math.atan2(T.tx[i], T.tz[i]) + ab * Math.exp(-3 * t)
        p.si = i
      }
      const o = { x: p.x, z: p.z, si: p.si }
      locate(o)
      p.si = o.si
      p.lat = o.lat
      let h = n.y - n.boden
      if (n.air) h = Math.max(0, h + n.yv * t - (GRAV / 2) * t * t)
      p.y = o.y + h
    } else if (n.lay) p.y = bH(n.lay, bLocal(n.lay, p.x, p.z)[0])
    else if (n.air) p.y = Math.max(0, n.y + n.yv * t - (GRAV / 2) * t * t)
    return p
  }

  // ---------- Haken im Spiel ----------
  NETZ = {
    pauseOffen: false,
    /** Kart eines anderen Geräts zeigen (statt es zu rechnen). */
    fern(k, dt) {
      for (const f of ['shield', 'frozen', 'spiky', 'star', 'boost', 'spin', 'roul', 'flat']) k[f] = Math.max(0, (k[f] || 0) - dt)
      drawHp(k)
      if (!k.alive || !k.netz) return
      const p = voraus(k)
      const e = k.fehler
      const f = Math.exp(-9 * dt)
      e.x *= f
      e.y *= f
      e.z *= f
      e.a *= f
      k.x = p.x + e.x
      k.y = k.ay = p.y + e.y
      k.z = p.z + e.z
      k.a = p.a + e.a
      if (T) {
        k.si = p.si
        k.lat = p.lat
      }
      k.loop = p.loop === undefined ? null : k.netz.loop
      if (k.loop) k.loopPitch = -p.loop
      if (k.blitz > 0 && state === 'play') {
        k.blitzT -= dt
        if (k.blitzT <= 0) {
          k.blitzT = 0.09
          k.blitz--
          origShoot(k, 'bullet', rnd(-0.05, 0.05))
          sfx('shoot', k.x, k.z)
        }
      }
    },
    kiste: (b) => ereignis('kiste', { b: boxes.indexOf(b) }),
    mineWeg: (p) => p.mid && ereignis('mineweg', { m: p.mid }),
    /** Schneeball trifft: true = hier ganz normal rechnen. */
    schnee(p, k) {
      if (p.owner.fern) return false
      if (!k.fern) return true
      ereignis('treffer', { z: k.nr, k: p.owner.nr, d: 0, s: 'snow' })
      puff(k.x, k.y, k.z, [0xffffff, 0xaee6ff], 20, 0.7)
      if (p.owner === player) feed(k.name + ' ist eingefroren ❄️', true)
      return false
    },
  }

  const origRespawn = window.respawnKart
  const origDamage = window.damage
  const origEliminate = window.eliminate
  const origGrow = window.giveGrow
  const origShoot = window.shoot
  const origUse = window.useItem
  const origFinish = window.onFinish
  const origEnd = window.endGame
  const origUpdate = window.update

  window.respawnKart = (k) => k.fern || origRespawn(k)
  window.giveGrow = (k, n) => k.fern || origGrow(k, n)
  /** Mein Kart hat ein fremdes berührt: melden, falls dessen Gerät die Berührung wegen der Verzögerung nicht selbst sieht. */
  function beruehrt(v, killer, wie) {
    if (!killer || killer.fern || jetzt() - (v.gemeldet || 0) < 0.5) return
    v.gemeldet = jetzt()
    ereignis('treffer', { z: v.nr, k: killer.nr, s: wie })
  }
  window.damage = function (v, killer, dmg, src) {
    const schuss = src !== 'mine' && !!PSPEC[src]
    if (v.fern) {
      if (schuss && killer && !killer.fern) {
        ereignis('treffer', { z: v.nr, k: killer.nr, d: dmg, s: src })
        puff(v.x, v.y, v.z, [0xffd23f, 0xffffff], 6, 0.4)
      } else if (src !== 'mine') beruehrt(v, killer, src === 'ram' ? 'ram' : dmg === DMG.frozen ? 'eis' : 'spiky')
      return
    }
    if (schuss && killer && killer.fern && !vomNetz) return // das entscheidet das Gerät des Schützen
    origDamage(v, killer, dmg, src)
  }
  window.eliminate = function (v, killer) {
    if (v.fern) return beruehrt(v, killer, 'stern')
    const h = v.hits
    const l = v.level
    origEliminate(v, killer)
    if (v.hits > h) ereignis('aus', { v: v.nr, k: killer ? killer.nr : -1, l })
  }
  window.useItem = function (k) {
    if (k.fern) return
    const it = k.item
    const ch = k.charges
    const d = { i: k.nr, it, x: rund(k.x, 100), y: rund(k.y, 100), z: rund(k.z, 100), a: rund(k.a, 1000), v: rund(k.v, 10), si: k.si | 0 }
    origUse(k)
    if (!it || (k.item === it && k.charges === ch)) return
    if (it === 'mine') d.m = projectiles[projectiles.length - 1].mid = ICH + '-' + ++evNr
    ereignis('extra', d)
  }

  function beiEreignis(von, d) {
    if (!plan || !d || d.nr !== plan.nr || state !== 'play' || !zahl(d.e)) return
    const schl = von + ':' + d.e
    if (bekannt.has(schl)) return
    bekannt.add(schl)
    const eigen = (i) => alle[i] && alle[i].geraet === von && karts.includes(alle[i]) // darf dieses Gerät für das Kart sprechen?
    if (d.art === 'kiste') {
      const b = boxes[d.b]
      if (!b || !b.active) return
      b.active = false
      b.t = 6
      b.mesh.visible = false
      puff(b.x, b.y, b.z, [0xffd23f, 0xff7b1f, 0xffffff], 14, 0.6)
    } else if (d.art === 'mineweg') {
      const i = projectiles.findIndex((p) => p.mid && p.mid === d.m)
      if (i < 0) return
      const p = projectiles[i]
      ringFx(p.x, p.y, p.z, 2.5, 0xff5a1f)
      scene.remove(p.mesh)
      projectiles.splice(i, 1)
    } else if (d.art === 'treffer') {
      const v = alle[d.z]
      const k = alle[d.k]
      if (!eigen(d.k) || !v || v.fern || !v.alive || !karts.includes(v)) return
      if (d.s === 'eis' || d.s === 'spiky' || d.s === 'ram' || d.s === 'stern') {
        // Berührung: gilt nur, wenn die Karts auch hier nah beieinander sind; doppelte Treffer verhindert die Schonzeit im Spiel
        if (Math.hypot(v.x - k.x, v.z - k.z) > 8 || (d.s === 'eis' && !(v.frozen > 0))) return
        if (d.s === 'stern') return window.eliminate(v, k)
        if (d.s === 'eis') v.frozen = 0
        window.damage(v, k, d.s === 'eis' ? DMG.frozen : d.s === 'spiky' ? DMG.spiky : DMG.ram, d.s === 'ram' ? 'ram' : undefined)
      } else if (d.s === 'snow') {
        if (v.star > 0 || v.shield > 0) return
        v.frozen = 3
        v.v = 0
        puff(v.x, v.y, v.z, [0xffffff, 0xaee6ff], 20, 0.7)
        sfx('freeze', v.x, v.z)
      } else if (d.s !== 'mine' && Object.prototype.hasOwnProperty.call(PSPEC, d.s)) {
        vomNetz = true
        window.damage(v, k, DMG[d.s], d.s)
        vomNetz = false
      }
    } else if (d.art === 'aus') {
      if (!eigen(d.v)) return
      const v = alle[d.v]
      const k = alle[d.k]
      puff(v.x, v.y, v.z, [v.color, 0xffd23f, 0xffffff, 0xff5a1f], 34, 1)
      sfx('hit', v.x, v.z)
      if (!race) v.alive = false
      if (!k || k === v || !karts.includes(k)) return
      if (!k.fern) {
        k.score++
        if (io) window.giveGrow(k, 1 + Math.floor(Math.max(0, Math.min(99, d.l | 0)) / 2))
      }
      feed(k === player ? 'Treffer! Du hast ' + v.name + ' erwischt 🎉' : k.name + ' ➜ ' + v.name, k === player)
    } else if (d.art === 'extra') {
      if (eigen(d.i) && ['x', 'y', 'z', 'a', 'v', 'si'].every((f) => zahl(d[f]))) zeigeExtra(alle[d.i], d)
    }
  }
  function zeigeExtra(k, d) {
    const si = T ? ((d.si % T.N) + T.N) % T.N : 0
    const ab = (typ, w) => {
      origShoot({ x: d.x, y: d.y, z: d.z, a: d.a, v: d.v, si }, typ, w)
      projectiles[projectiles.length - 1].owner = k
    }
    if (d.it === 'rocket' || d.it === 'nuke') {
      ab(d.it)
      sfx('rocket', d.x, d.z)
    } else if (d.it === 'snow') {
      ab('snow')
      sfx('shoot', d.x, d.z)
    } else if (d.it === 'cannon') {
      for (const o of [-0.22, -0.07, 0.07, 0.22]) ab('cannon', o)
      sfx('boom', d.x, d.z)
    } else if (d.it === 'burst') {
      k.blitz = 10
      k.blitzT = 0
    } else if (d.it === 'mine') {
      projectiles.push({ type: 'mine', x: d.x - Math.sin(d.a) * 2.4, z: d.z - Math.cos(d.a) * 2.4, y: d.y + 0.2, si, vx: 0, vz: 0, life: 40, r: 1.1, owner: k, mesh: projMesh('mine'), arm: 0.6, t: 0, mid: String(d.m || '').slice(0, 40) })
      sfx('mine', d.x, d.z)
    } else if (d.it === 'spiky' || d.it === 'star' || d.it === 'heal') sfx('star', d.x, d.z)
    else if (d.it === 'spring') {
      sfx('jump', d.x, d.z)
      puff(d.x, d.y, d.z, [0x7cb342, 0xffffff, 0xffd23f], 16, 0.6)
    }
  }

  // ---------- Rennen: Zieleinlauf ----------
  function plaetze() {
    const fertig = alle.filter((k) => k.finished).sort((a, b) => a.ftime - b.ftime || a.nr - b.nr)
    fertig.forEach((k, i) => (k.place = i + 1))
    finishCount = fertig.length
  }
  function imZiel(k, zeit) {
    k.finished = true
    k.ftime = zeit
    plaetze()
    origFinish(k)
    k.ftime = zeit
    const jetztMs = Date.now()
    if (karts.filter((x) => x.mensch).every((x) => x.finished)) endeAb = Math.min(endeAb || Infinity, jetztMs + 3500)
    else if (!endeAb) endeAb = jetztMs + 30000
  }
  const beiZiel = (k, zeit) => imZiel(k, zeit)
  window.onFinish = (k) => imZiel(k, Math.max(0.001, raceClock))

  // ---------- Ende ----------
  window.endGame = function () {
    if (state !== 'play') return
    if (istHost) {
      kanal.sende('ende', { von: ICH, nr: plan.nr, k: karts.map((k) => [k.nr, k.score, k.hits, k.lv.spd, k.lv.str, k.lv.hp, k.peak || 0, k.finished ? k.ftime : 0, k.prog | 0]) })
    } else if (!endeDaten) {
      wartEnde = wartEnde || Date.now()
      if (Date.now() - wartEnde < 3000 && !hostWeg) return // kurz auf die Schlussrangliste des Anbieters warten
    } else {
      endeDaten.forEach((f) => {
        const k = Array.isArray(f) && f.every(zahl) && karts.find((x) => x.nr === f[0])
        if (!k) return
        Object.assign(k, { score: f[1], hits: f[2], lv: { spd: f[3], str: f[4], hp: f[5] }, level: f[3] + f[4] + f[5], peak: f[6], prog: f[8], finished: f[7] > 0, ftime: f[7] })
      })
      plaetze()
    }
    if (NETZ.pauseOffen) window.togglePause()
    origEnd()
    $('center').style.display = 'none'
    knoepfe()
    melde()
  }

  // ---------- Takt ----------
  window.update = function (dt) {
    if (plan && imRennen()) vor(dt)
    origUpdate(dt)
    if (plan && imRennen()) nach(dt)
  }
  function vor(dt) {
    const ms = Date.now()
    if (state === 'warten' && istHost) {
      const fehlt = plan.karts.filter((k) => !k.bot && k.id !== ICH && !bereit.has(k.id) && personen.some((p) => p.id === k.id))
      if (!fehlt.length || ms - warteSeit > 12000) {
        kanal.sende('los', { von: ICH, nr: plan.nr })
        losfahren()
      } else if (ms - letzterRuf > 3000) {
        letzterRuf = ms
        kanal.sende('start', plan)
      }
    } else if (state === 'warten' && ms - warteSeit > 25000) return zumVorraum()
    // Uhren nach der echten Zeit, damit langsame Geräte nicht hinterherlaufen
    if (state === 'countdown') cd = 3.99 - (ms - cdAb) / 1000 + dt
    if (state === 'play') {
      t0 = t0 || ms
      const um = (ms - t0) / 1000
      if (race) raceClock = um - dt
      else timeLeft = (io ? settings.iotime : settings.time) - um + dt
      if (endeAb) raceEnd = Math.max(dt / 2, (endeAb - ms) / 1000 + dt)
    }
    // Wer länger als 7 s fehlt oder nicht mehr mitspielt, dessen Karts verschwinden
    for (const id of new Set(alle.filter((k) => k.fern).map((k) => k.geraet))) {
      const p = personen.find((x) => x.id === id)
      if (!gesehen[id] || (p && p.nr === plan.nr)) gesehen[id] = ms
      if (ms - gesehen[id] < 7000) continue
      const weg = karts.filter((k) => k.geraet === id)
      if (!weg.length) continue
      weg.forEach((k) => {
        k.alive = false
        scene.remove(k.g)
      })
      karts = karts.filter((k) => k.geraet !== id)
      const wer = weg.find((k) => k.mensch)
      if (wer) feed(wer.name + ' ist nicht mehr dabei', false)
      if (id === HOST) hostWeg = ms
      if (race && karts.some((k) => k.finished) && karts.filter((x) => x.mensch).every((x) => x.finished)) endeAb = Math.min(endeAb || Infinity, ms + 3500)
    }
    if (gesehen[HOST] === ms) hostWeg = 0
  }
  function nach(dt) {
    for (const k of alle) {
      if (k.fern) continue
      const w = angWrap(k.a - k.la) / Math.max(dt, 0.001)
      k.la = k.a
      k.wr += (Math.max(-4, Math.min(4, w)) - k.wr) * Math.min(1, dt * 12)
    }
    if (state !== 'countdown' && state !== 'play') return
    // Direkt oft, über den Server selten: zwei getrennte Takte
    const ms = jetzt()
    if (ms - letzterVersand >= 1 / DIREKT_HZ - 0.004) {
      letzterVersand = ms
      const d = sendeStand()
      if (serverDran()) {
        kanal.sende('stand', Object.assign({ von: ICH, ev: wartend }, d))
        wartend = []
      }
      verteile('stand', d)
    }
  }
  let letzterVersand = 0

  // ---------- Pause, Ende, Vorraum ----------
  window.togglePause = function () {
    // Online hält niemand das Spiel an: Das Fenster liegt nur darüber
    NETZ.pauseOffen = !NETZ.pauseOffen
    $('pause').style.display = NETZ.pauseOffen ? 'flex' : 'none'
    navFocus = null
  }
  const zurLobby = () => {
    location.href = LOBBY
  }
  function zumVorraum() {
    $('end').style.display = 'none'
    plan = null
    alle = []
    settings.players = 1
    showMenu()
    syncMode()
    vorraum()
    melde()
  }
  const hostPerson = () => personen.find((p) => p.id === HOST)
  let hostName = ''
  function knoepfe() {
    const n = personen.length + 1
    const h = hostPerson()
    if (h) hostName = h.name
    const warte = h ? (h.nr ? 'Rennen läuft …' : 'Warte auf ' + h.name + ' …') : 'Warte …'
    $('start').disabled = $('again').disabled = !istHost || n < 2
    $('start').textContent = istHost ? (n < 2 ? 'Warte auf Mitspieler …' : 'Los geht’s! (' + n + ')') : warte
    $('again').textContent = istHost ? 'Nochmal! 🔁' : warte
  }
  function neu(tag, klasse, text) {
    const e = document.createElement(tag)
    if (klasse) e.className = klasse
    if (text !== undefined) e.textContent = text
    return e
  }
  // Wer laut Lobby mitspielen will, aber noch nicht hier ist (nur der Anbieter kennt die Liste)
  let erwartet = []
  try {
    const g = JSON.parse(sessionStorage.getItem('gruppenstart-' + partie) || '{}')
    if (Array.isArray(g.spieler)) erwartet = g.spieler.filter((s) => s && s.id && s.id !== ICH)
  } catch {
    /* ohne Liste geht es auch */
  }
  let wegSeit = 0
  function vorraum() {
    const kasten = $('onl')
    if (!kasten || !NETZ) return
    meldeLobby()
    knoepfe()
    kasten.textContent = ''
    const h = hostPerson()
    const kopf = neu('div', 'onl-kopf')
    if (istHost) kopf.append(neu('b', '', 'Du startest das Rennen.'), document.createTextNode(' Wähle Welt und Spielart, die anderen wählen ihr Fahrzeug.'))
    else if (h) {
      kopf.append(neu('b', '', h.name + ' startet das Rennen.'), document.createTextNode(h.nr ? ' Gerade läuft eins – du bist beim nächsten dabei.' : ' Wähle dein Fahrzeug, deine Farbe und deinen Helm.'))
    } else kopf.append(document.createTextNode(wegSeit && Date.now() - wegSeit > 8000 ? (hostName || 'Wer das Spiel angeboten hat,') + ' ist nicht mehr da. Geh zurück in die Lobby.' : 'Verbinde …'))
    kasten.append(kopf)
    if (!istHost && h && Object.prototype.hasOwnProperty.call(WORLDS, h.welt) && ARTEN[h.art]) {
      const wahl = neu('div', 'onl-welt')
      const bild = neu('img')
      bild.src = 'img/welt-' + h.welt + '.jpg'
      bild.alt = ''
      const t = neu('div')
      t.append(neu('b', '', WORLDS[h.welt].n), neu('span', '', ARTEN[h.art]))
      wahl.append(bild, t)
      kasten.append(wahl)
    }
    const liste = neu('div', 'onl-liste')
    const chip = (name, farbe, zusatz) => {
      const c = neu('span', 'onl-chip' + (farbe === null ? ' fehlt' : ''))
      const p = neu('i')
      if (farbe !== null) p.style.background = hex(COLORS[farbe] === undefined ? COLORS[0] : COLORS[farbe])
      c.append(p, document.createTextNode(name + (zusatz || '')))
      liste.append(c)
    }
    chip(NAME, settings.color, ' (du)')
    personen.forEach((p) => chip(p.name, p.farbe))
    erwartet.filter((s) => !personen.some((p) => p.id === s.id)).forEach((s) => chip(R.bereinige(s.name) || 'Gast', null, ' kommt noch …'))
    kasten.append(liste)
    let netz = ''
    if (verbindung !== 'verbunden') netz = verbindung === 'verbindet' ? 'Verbinde …' : 'Verbindung weg – versuche es erneut …'
    else if (personen.length) {
      const offen = personen.filter((p) => partner[p.id] && partner[p.id].offen()).length
      const auf = personen.some((p) => partner[p.id] && partner[p.id].aufgegeben && !partner[p.id].offen())
      if (offen === personen.length) netz = 'Geräte direkt verbunden – läuft flüssig.'
      else if (!auf) netz = 'Geräte verbinden sich …'
      else netz = serverHz() < 2 ? 'Keine direkte Verbindung in diesem Netz: Die anderen Karts ruckeln deutlich. Besser weniger Personen je Rennen oder nicht so viele Rennen gleichzeitig.' : 'Keine direkte Verbindung in diesem Netz: Die anderen Karts können etwas ruckeln.'
    }
    kasten.append(neu('div', 'onl-netz', netz))
  }
  setInterval(() => {
    wegSeit = istHost || hostPerson() ? 0 : wegSeit || Date.now()
    if (state === 'end') knoepfe()
    if (state === 'demo') vorraum()
    meldeLobby()
  }, 2000)

  // ---------- Oberfläche umstellen ----------
  document.body.classList.add('online')
  if (!istHost) document.body.classList.add('gast')
  document.querySelector('[data-k=players]').closest('.grp').classList.add('nur-allein')
  $('kidBtn').classList.add('nur-allein')
  $('zurueck').href = LOBBY
  $('zurueck').title = 'Zurück zur Lobby'
  $('zurueck').setAttribute('aria-label', 'Zurück zur Lobby')
  $('onl').hidden = false
  const keine = neu('div', 'opt', 'Keine')
  keine.dataset.v = '0'
  keine.onclick = () => {
    settings.bots = 0
    syncMode()
  }
  document.querySelector('[data-k=bots]').prepend(keine)
  for (const id of ['rowTime', 'rowIoTime', 'rowLaps', 'rowDiff']) $(id).classList.add('nur-host')
  document.querySelector('[data-k=bots]').closest('.row').classList.add('nur-host')
  $('start').onclick = $('again').onclick = starten
  $('toMenu').onclick = zumVorraum
  $('toMenu').textContent = 'Fahrzeug wechseln'
  $('resume').onclick = $('btnPause').onclick = () => window.togglePause()
  $('btnPause').title = 'Menü'
  $('pause').querySelector('h1').textContent = 'Das Spiel läuft weiter'
  $('quit').textContent = istHost ? 'Für alle beenden' : 'Aussteigen'
  $('quit').onclick = () => {
    window.togglePause()
    if (!istHost) return zurLobby()
    if (state === 'play') window.endGame()
  }
  addEventListener('pointerdown', () => initAudio(), { once: true })
  addEventListener('pagehide', () => {
    kanal.schliessen()
    lobby.verlassen()
    Object.keys(partner).forEach(trenne)
  })
  addEventListener('pageshow', (e) => e.persisted && location.reload())
  syncMode()
  fillShow()
  vorraum()
  melde()
})()
