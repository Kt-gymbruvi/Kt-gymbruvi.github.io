/*
 * Krawall-Karts: Strecke „Spielzeug-Rallye“ (Schlüssel „haus“) – Mini-Karts in einem riesigen Haus mit Garten.
 * Maßstab etwa 1:20 (1 Einheit = 5 cm): Das Kart ist so groß wie ein ferngesteuertes Auto, der Tisch 13 Einheiten hoch.
 * Runde: Kinderzimmer → Wohnzimmer → Küche → Lineal-Rampe auf den Frühstückstisch → durchs Fenster → Terrasse → Garten → zurück.
 * Es gibt keine gezeichnete Fahrbahn: Man fährt frei durch die Räume; nur feste Dinge (FEST) halten auf.
 * Die Mittellinie PUNKTE ist unsichtbar und zählt Runden, führt Computergegner und trägt das Lineal (Rampen).
 * Wer über die Tischkante fährt, fällt herunter und wird zurückgesetzt.
 * Wird vor dem Spielskript geladen; benutzt dessen Bausteine (T, scene, fuse, scatter, ribbon, PART …) erst beim Bauen.
 * Alles, was man berühren kann (Strecke, Hindernisse, Pfützen), steht fest – online muss es auf allen Geräten gleich sein.
 */
'use strict'
const HAUS = (() => {
  // Mittellinie: x, z, Höhe, halbe Breite
  const PUNKTE = [
    [-130, 72, 0, 9], [-130, 44, 0, 9], [-130, 14, 0, 9], [-131, -18, 0, 9], [-120, -48, 0, 9], [-127, -76, 0, 9], [-108, -96, 0, 9],
    [-78, -93, 0, 9], [-50, -90, 0, 8.5], [-32, -90, 2.2, 8], [-8, -90, 6.8, 8], [16, -90, 11.2, 8], [34, -88, 13, 8], [51, -77, 13, 8.5], [53, -58, 13, 9],
    [40, -40, 13, 10], [18, -33, 13, 11], [-4, -38, 13, 11], [-24, -46, 13, 10], [-42, -42, 13, 9], [-46, -24, 13, 8.5], [-42, -4, 13, 8], [-40, 12, 12.4, 8],
    [-38, 32, 8.6, 8], [-34, 52, 4, 8], [-26, 70, 0.6, 8.5], [-10, 84, 0, 9], [14, 86, 0, 9], [34, 72, 0, 9], [48, 54, 0, 9], [70, 48, 0, 9], [90, 62, 0, 9],
    [110, 82, 0, 9], [134, 80, 0, 9], [146, 58, 0, 9], [138, 32, 0, 9], [122, 12, 0, 9], [126, -14, 0, 9], [142, -38, 0, 9], [146, -66, 0, 9],
    [130, -90, 0, 9], [106, -88, 0, 9], [94, -68, 0, 9], [102, -44, 0, 9], [98, -18, 0, 9], [88, 8, 0, 9], [66, 18, 0, 9], [36, 17, 0, 9], [0, 15, 0, 9],
    [-38, 14, 0, 8.5], [-72, 15, 0, 8.5], [-92, 24, 0, 9], [-94, 46, 0, 9], [-86, 68, 0, 9], [-92, 90, 0, 9], [-112, 97, 0, 9], [-127, 88, 0, 9],
  ]
  const strecke = (t) => {
    const [x, z, y, w] = crPt(PUNKTE, t / (Math.PI * 2))
    return [x, Math.max(0, y), z, w]
  }
  const TISCH = { x0: -60, x1: 66, z0: -68, z1: -9, y: 13 }
  const H = 30 // Wandhöhe
  const zone = (x, z, y) => {
    if (x < -70) return z > 0 ? 'kinder' : 'wohn'
    if (y > 0.35) return z < 0 && y > 12.8 && x > TISCH.x0 && x < TISCH.x1 && z > TISCH.z0 && z < TISCH.z1 ? 'tisch' : 'lineal'
    if (z < 0 && x < 70) return 'kueche'
    return x < 62 && z < 98 ? 'terrasse' : 'garten'
  }
  // Hindernisse im Weg: Lage, Radius, Höhe, Form (Computergegner weichen ihnen aus)
  const KLOETZE = [
    // Kinderzimmer
    [-134, 40, 2.3, 4.6, 'ball'], [-124, 20, 2.4, 4.4, 'wuerfel'], [-122, 9, 2, 4.6, 'garn'], [-90, 56, 2.4, 4.4, 'wuerfel'], [-98, 34, 2, 4.6, 'garn'], [-80, 50, 2.3, 4.6, 'fussball'], [-78, 82, 1.7, 5.4, 'dose'], [-102, 78, 2.3, 4.6, 'ball'], [-84, 12, 2, 4.6, 'garn'],
    // Wohnzimmer
    [-126, -30, 2.3, 4.6, 'ball'], [-131, -68, 1.7, 5.4, 'dose'], [-112, -30, 2, 4.6, 'garn'], [-117, -43, 1.9, 4, 'becher'], [-104, -84, 2.4, 4.4, 'wuerfel'], [-120, -100, 2.1, 4, 'apfel'], [-88, -78, 1.9, 4, 'becher'], [-138, -88, 2, 4.6, 'garn'],
    // Frühstückstisch
    [22, -36, 3, 3.2, 'schuessel'], [-8, -36, 1.9, 4, 'becher'], [-20, -49, 1.5, 3.4, 'ei'], [44, -52, 2.1, 4, 'apfel'], [38, -30, 1.9, 4, 'becher'], [4, -48, 1.5, 3.4, 'ei'], [-14, -26, 3, 3.2, 'schuessel'], [-40, -34, 2.1, 4, 'apfel'], [-52, -44, 1.5, 3.4, 'ei'], [58, -36, 1.7, 5.4, 'dose'],
    // Terrasse
    [-8, 74, 1.9, 4, 'topf'], [36, 80, 2.1, 4.4, 'stein'], [-2, 98, 1.9, 4, 'topf'], [42, 58, 1.9, 4, 'topf'], [54, 74, 2.3, 4.6, 'ball'], [28, 100, 2.1, 4.4, 'stein'], [46, 20, 1.9, 4, 'topf'], [20, 12, 2.3, 4.6, 'fussball'], [-8, 20, 1.9, 4, 'topf'], [-30, 10, 1.7, 5.4, 'dose'], [-54, 18, 2.1, 4, 'apfel'], [2, 30, 2.1, 4.4, 'stein'],
    // Garten
    [96, 71, 2.1, 5, 'zwerg'], [124, 98, 2.1, 4.4, 'stein'], [104, 96, 1.9, 4, 'topf'], [142, 44, 1.9, 4, 'topf'], [150, 72, 2.1, 4.4, 'stein'], [128, 22, 2.1, 5, 'zwerg'], [140, 4, 2.1, 4.4, 'stein'], [134, -24, 1.9, 4, 'topf'], [142, -52, 2.4, 4.6, 'fussball'], [156, -40, 2.1, 5, 'zwerg'], [140, -80, 2.1, 4.4, 'stein'], [118, -92, 2.1, 5, 'zwerg'], [92, -84, 2.1, 4, 'apfel'], [98, -56, 1.9, 4, 'topf'], [104, -28, 2.1, 4.4, 'stein'], [86, -30, 1.9, 4, 'topf'], [92, -4, 2.1, 4.4, 'stein'], [76, 16, 2.1, 5, 'zwerg'], [84, -12, 2.1, 4.4, 'stein'],
  ]
  // Trennreihen aus großen Dingen, damit man keine halbe Runde abkürzt: Art, Höhe, Punkte
  const REIHEN = [
    ['klotz', 4.4, [[-111, 2], [-111, 18]]], ['klotz', 4.4, [[-111, 57], [-111, 69]]],
    ['vorrat', 5, [[-67, -74], [-48, -78.6], [-35, -78.6]]], ['vorrat', 5, [[-35, -101], [-35, -103]]],
    ['kasten', 4, [[-67, 40], [-4, 40], [40, 37], [64, 33]]],
    ['holz', 3.4, [[66, 33], [90, 38], [101, 30], [109, 12], [111, -20], [116, -50], [118, -66]]],
  ]
  // Kreidepfeile, sparsam: nur wo man sonst in die falsche Richtung führe
  const PFEILE = [[-130, 30], [-122, -84], [-72, -92], [-42, -32], [-8, 84], [80, 55], [134, 26], [146, -60], [95, -64], [74, 15], [-62, 15]]
  const PFUETZEN = [[4, -33, 5.5, 0x8a5a3a], [66, 49, 5.5, 0x5cb8ea], [128, -20, 5.5, 0x5cb8ea]]

  // ---------- Helfer ----------
  const { at, tube, ball, cyl } = PARTS()
  function PARTS() {
    // PART entsteht erst im Spielskript, deshalb spät binden
    const spaet = (n) => (...a) => PART[n](...a)
    return { at: spaet('at'), tube: spaet('tube'), ball: spaet('ball'), cyl: spaet('cyl') }
  }
  const box = (w, h, d, x, y, z, ry, rx, rz) => at(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz)
  const rund = (r0, r1, h, x, y, z, n) => at(new THREE.CylinderGeometry(r0, r1, h, n || 22), x, y, z)
  /** Ein Gegenstand aus Teilen, ein Zeichenaufruf. */
  function ding(teile, x, y, z, ry, s) {
    const m = new THREE.Mesh(fuse(teile), vcMat())
    m.position.set(x, y, z)
    m.rotation.y = ry || 0
    m.scale.setScalar(s || 1)
    m.castShadow = m.receiveShadow = true
    m.userData.keep = 1
    scene.add(m)
    return m
  }
  const tex = (w, h, malen, rx, ry) => {
    const t = canvasTex(w, h, malen)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    t.repeat.set(rx || 1, ry || 1)
    return t
  }
  const matt = (map) => new THREE.MeshLambertMaterial({ map })
  function boden(x0, z0, x1, z1, y, map) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), matt(map))
    m.rotation.x = -Math.PI / 2
    m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2)
    m.receiveShadow = true
    m.userData.keep = 1
    scene.add(m)
  }
  const koernung = (g, w, h, staerke) => {
    const d = g.getImageData(0, 0, w, h)
    for (let i = 0; i < d.data.length; i += 4) {
      const v = (Math.random() - 0.5) * staerke
      d.data[i] += v
      d.data[i + 1] += v
      d.data[i + 2] += v
    }
    g.putImageData(d, 0, 0)
  }
  const dielen = (a, b, fuge) => (g) => {
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? a : b
      g.fillRect(i * 64, 0, 64, 256)
      g.fillStyle = fuge
      g.fillRect(i * 64, 0, 2, 256)
      g.fillRect(i * 64, (i * 90 + 30) % 256, 64, 2)
    }
    koernung(g, 256, 256, 14)
  }

  // ---------- Böden und Wände ----------
  function grundriss() {
    GH = () => 0
    const { N } = T
    T.zone = Array.from({ length: N }, (_, i) => zone(T.px[i], T.pz[i], T.py[i]))
    T.klotz = KLOETZE.map(([x, z, r, h, form]) => {
      const si = naechster(x, z)
      return { x, z, r, h, form, si, y: T.py[si], lat: (x - T.px[si]) * T.nx[si] + (z - T.pz[si]) * T.nz[si] }
    })
    T.pfuetzen = PFUETZEN.map(([x, z, r, farbe]) => ({ x, z, r, farbe, y: T.py[naechster(x, z)] }))

    T.frei = true
    extent = 172
    festes()

    const rasen = tex(256, 256, (g) => {
      g.fillStyle = '#74bd4a'
      g.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 1500; i++) {
        g.strokeStyle = ['#8fd25c', '#5ea53d', '#a2dc6c'][i % 3]
        g.lineWidth = 2
        const x = Math.random() * 256
        const y = Math.random() * 256
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + (i % 5) - 2, y - 9)
        g.stroke()
      }
    }, 60, 60)
    boden(-480, -480, 480, 480, -0.02, rasen)
    boden(-70, 0, 62, 112, 0.02, tex(256, 256, (g) => {
      g.fillStyle = '#a99c8c'
      g.fillRect(0, 0, 256, 256)
      ;['#d9cdbb', '#cfc1ad', '#e2d7c6', '#d3c6b4'].forEach((f, i) => {
        g.fillStyle = f
        g.fillRect((i % 2) * 128 + 3, (i >> 1) * 128 + 3, 122, 122)
      })
      koernung(g, 256, 256, 16)
    }, 6, 4.5))
    boden(-160, 0, -70, 112, 0.02, tex(256, 256, (g) => {
      // Spielteppich: Wiese mit Häuschen, Teich und Bäumen
      g.fillStyle = '#7ccf74'
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = '#5bb8ea'
      g.beginPath()
      g.ellipse(190, 70, 38, 24, 0.3, 0, 7)
      g.fill()
      for (const [x, y, f] of [[40, 50, '#ef5350'], [100, 190, '#ffca28'], [200, 180, '#7e57c2']]) {
        g.fillStyle = '#fff6e0'
        g.fillRect(x - 15, y - 8, 30, 24)
        g.fillStyle = f
        g.beginPath()
        g.moveTo(x - 20, y - 8)
        g.lineTo(x, y - 26)
        g.lineTo(x + 20, y - 8)
        g.fill()
      }
      g.fillStyle = '#3f9d4c'
      for (const [x, y] of [[90, 90], [30, 140], [150, 130], [230, 230], [60, 235], [130, 30]]) {
        g.beginPath()
        g.arc(x, y, 11, 0, 7)
        g.fill()
      }
      koernung(g, 256, 256, 26)
    }, 2, 2.5))
    boden(-160, -112, -70, 0, 0.02, tex(256, 256, dielen('#c58a55', '#b67a48', '#8a5a33'), 4, 4))
    boden(-70, -112, 70, 0, 0.02, tex(128, 128, (g) => {
      g.fillStyle = '#f5f1e8'
      g.fillRect(0, 0, 128, 128)
      g.fillStyle = '#7fb8c9'
      g.fillRect(0, 0, 64, 64)
      g.fillRect(64, 64, 64, 64)
      g.strokeStyle = '#c9c2b4'
      g.lineWidth = 3
      for (const v of [0, 64, 128]) {
        g.strokeRect(v, -5, 0.1, 140)
        g.strokeRect(-5, v, 140, 0.1)
      }
    }, 7, 5.6))
    waende()
  }
  function naechster(x, z) {
    let b = 0
    let bd = 1e9
    for (let i = 0; i < T.N; i++) {
      const d = Math.hypot(T.px[i] - x, T.pz[i] - z)
      if (d < bd) {
        bd = d
        b = i
      }
    }
    return b
  }
  function waende() {
    const punkte = (grund, farbe) => tex(128, 128, (g) => {
      g.fillStyle = grund
      g.fillRect(0, 0, 128, 128)
      g.fillStyle = farbe
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        g.beginPath()
        g.arc(i * 32 + (j % 2) * 16 + 8, j * 32 + 16, 5, 0, 7)
        g.fill()
      }
    })
    const streifen = (a, b) => tex(128, 128, (g) => {
      g.fillStyle = a
      g.fillRect(0, 0, 128, 128)
      g.fillStyle = b
      for (let i = 0; i < 4; i++) g.fillRect(i * 32, 0, 14, 128)
    })
    const ziegel = tex(128, 128, (g) => {
      g.fillStyle = '#e8d9c4'
      g.fillRect(0, 0, 128, 128)
      for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) {
        g.fillStyle = ['#c9694b', '#d27a58', '#bd5f44'][(i + j * 2 + 3) % 3]
        g.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14)
      }
    })
    const M = { kinder: matt(punkte('#bfe5fb', '#fff3a8')), wohn: matt(streifen('#f6e3c5', '#efd3a8')), kueche: matt(punkte('#fff1d6', '#ffc98a')), aussen: matt(ziegel) }
    const weiss = lam(0xffffff)
    // Wand entlang x oder z, von a bis b; m1 = Seite zu kleineren, m2 = zu größeren Werten hin
    const wand = (achse, fest, a, b, y0, y1, m1, m2) => {
      const l = b - a
      const g = achse === 'x' ? new THREE.BoxGeometry(l, y1 - y0, 1.6) : new THREE.BoxGeometry(1.6, y1 - y0, l)
      const uv = g.attributes.uv
      const p = g.attributes.position
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (achse === 'x' ? p.getX(i) + (a + b) / 2 : p.getZ(i) + (a + b) / 2) / 13, (p.getY(i) + (y0 + y1) / 2) / 13)
      const mats = achse === 'x' ? [weiss, weiss, weiss, weiss, M[m2], M[m1]] : [M[m2], M[m1], weiss, weiss, weiss, weiss]
      const w = new THREE.Mesh(g, mats)
      w.position.set(achse === 'x' ? (a + b) / 2 : fest, (y0 + y1) / 2, achse === 'x' ? fest : (a + b) / 2)
      w.receiveShadow = true
      w.userData.keep = 1
      scene.add(w)
    }
    // Wand mit Öffnung [von, bis, unten, oben] samt weißem Rahmen
    const mitLoch = (achse, fest, a, b, m1, m2, [u, v, unten, oben]) => {
      wand(achse, fest, a, u, 0, H, m1, m2)
      wand(achse, fest, v, b, 0, H, m1, m2)
      if (oben < H) wand(achse, fest, u, v, oben, H, m1, m2)
      if (unten > 0) wand(achse, fest, u, v, 0, unten, m1, m2)
      const r = (l, y, q, h) => {
        const o = achse === 'x' ? addMesh(new THREE.BoxGeometry(l, h, 2.6), weiss, q, y, fest) : addMesh(new THREE.BoxGeometry(2.6, h, l), weiss, fest, y, q)
        o.castShadow = false
      }
      r(1.4, (unten + oben) / 2, u, oben - unten)
      r(1.4, (unten + oben) / 2, v, oben - unten)
      r(v - u + 1.4, oben, (u + v) / 2, 1.4)
      if (unten > 0) r(v - u + 5, unten, (u + v) / 2, 1)
    }
    mitLoch('x', 0, -160, -70, 'wohn', 'kinder', [-143, -118, 0, 24])
    mitLoch('z', -70, -112, 0, 'wohn', 'kueche', [-105, -80, 0, 24])
    mitLoch('z', -70, 0, 112, 'kinder', 'aussen', [3, 27, 0, 24])
    mitLoch('x', 0, -70, 70, 'kueche', 'aussen', [-53, -30, 11, 27])
    mitLoch('z', 70, -112, 0, 'kueche', 'aussen', [-62, -30, 13, 26])
    wand('x', -112, -160, -70, 0, H, 'aussen', 'wohn')
    wand('x', -112, -70, 70, 0, H, 'aussen', 'kueche')
    wand('x', 112, -160, -70, 0, H, 'kinder', 'aussen')
    wand('z', -160, -112, 0, 0, H, 'aussen', 'wohn')
    wand('z', -160, 0, 112, 0, H, 'aussen', 'kinder')
  }

  // ---------- Rampen aus Linealen (die einzige sichtbare Fahrbahn), Trennreihen, Pfeile ----------
  function fahrbahn(P, B) {
    const bilder = {
      lineal: (g) => {
        g.fillStyle = '#f7cf57'
        g.fillRect(0, 0, 256, 256)
        koernung(g, 256, 256, 10)
        g.fillStyle = '#4a3a1a'
        for (let k = 0; k < 20; k++) {
          const l = k % 10 === 0 ? 62 : k % 5 === 0 ? 44 : 27
          g.fillRect(0, k * 12.8, l, 3)
          g.fillRect(256 - l, k * 12.8, l, 3)
        }
        g.font = 'bold 34px sans-serif'
        g.fillText('5', 72, 40)
        g.fillText('6', 72, 168)
      },
    }
    const v = Math.round(T.L / 18)
    for (const z in bilder) ribbon((i) => [[...P(i, B(i), 0.04), 0], [...P(i, -B(i), 0.04), 1]], matt(tex(256, 256, bilder[z])), v, false, (i) => T.zone[i] === z)
    // Rampen und Brücken: Unterseite, Kanten, Geländer aus Buntstiften
    const hoch = (i) => T.zone[i] === 'lineal'
    const holz = new THREE.MeshLambertMaterial({ color: 0xe2b23c, side: THREE.DoubleSide })
    ribbon((i) => { const b = B(i) + 0.9; return [[...P(i, -b, 0), 0], [...P(i, -b, -0.8), 0], [...P(i, b, -0.8), 0], [...P(i, b, 0), 0]] }, holz, 1, true, hoch)
    const stift = railMat('#ff5a3c', '#2f8fe8', THREE.DoubleSide)
    const profil = (sd) => (i) => RAILP.map(([a, h], k) => [...P(i, sd * (B(i) + a), h + 0.02), k / 7])
    for (const sd of [-1, 1]) ribbon(profil(sd), stift, Math.round(T.L / 9), true, hoch)
    // Stützen: Bücherstapel (nicht auf der Fahrbahn darunter)
    const BUCH = [0xe5534b, 0x3b82d6, 0x3fae62, 0xf0b429, 0x8e5bd0, 0x2aa7a7]
    const teile = []
    for (let i = 0; i < T.N; i += 30) {
      const h = T.py[i] - 0.9
      if (!hoch(i) || h < 1.4) continue
      let frei = Math.abs(T.pz[i]) > 6
      for (let j = 0; j < T.N && frei; j += 2) if (T.py[j] < T.py[i] - 3 && Math.hypot(T.px[j] - T.px[i], T.pz[j] - T.pz[i]) < T.hwA[j] + 6) frei = false
      if (!frei) continue
      const dreh = Math.atan2(T.tx[i], T.tz[i])
      const n = Math.max(1, Math.round(h / 1.5))
      for (let k = 0; k < n; k++) {
        const f = BUCH[(k * 2 + (i / 30)) % 6 | 0]
        teile.push([box(9.5 - (k % 3) * 0.7, h / n - 0.12, 6.5 - (k % 2) * 0.6, T.px[i], (k + 0.5) * (h / n), T.pz[i], dreh + ((k % 3) - 1) * 0.12), f])
      }
    }
    if (teile.length) ding(teile, 0, 0, 0)
    raender()
  }
  function raender() {
    const L = { klotz: [], vorrat: [], kasten: [], holz: [] }
    const SCHRITT = { klotz: 4.1, vorrat: 4.2, kasten: 9.2, holz: 10.5 }
    const FARBE = [0xff5a4d, 0xffd23f, 0x3b9cf0, 0x4cc26a, 0xff8a2a]
    let n = 0
    for (const [art, , P] of REIHEN) for (let k = 0; k + 1 < P.length; k++) {
      const [ax, az] = P[k]
      const [bx, bz] = P[k + 1]
      const l = Math.hypot(bx - ax, bz - az)
      const m = Math.max(1, Math.round(l / SCHRITT[art]))
      const a = Math.atan2(bx - ax, bz - az)
      for (let i = 0; i < m; i++, n++) {
        const f = (i + 0.5) / m
        L[art].push([ax + (bx - ax) * f, 0, az + (bz - az) * f, 1, a + (art === 'holz' ? ((n % 3) - 1) * 0.05 : art === 'kasten' ? 0 : ((n % 5) - 2) * 0.1), art === 'klotz' || art === 'vorrat' ? FARBE[(n * 2) % 5] : 0xffffff])
      }
    }
    const noppen = [-1, 1].flatMap((x) => [-1, 1].map((z) => [rund(0.62, 0.62, 0.5, x, 4.2, z, 12), 0xf0f0f0, 0xffffff]))
    scatter(fuse([[box(4, 4, 4, 0, 2, 0), 0xe2e2e2, 0xffffff], ...noppen]), L.klotz, true)
    scatter(fuse([[rund(2, 2, 4.8, 0, 2.4, 0), 0xe6e6e6, 0xffffff], [rund(2.04, 2.04, 1.6, 0, 2.4, 0), 0xfff6df], [rund(1.7, 2, 0.4, 0, 5, 0), 0xb8c0cc, 0xffffff]]), L.vorrat, true)
    const blueten = [0, 1, 2, 3, 4, 5].flatMap((i) => [[ball(0.4 * (i % 2 ? 1 : -1), 3.6, -3.6 + i * 1.45, 1.1, 1, 0.8, 1), 0x3f9a3c, 0x7fd05c], [ball(0.7 * (i % 2 ? 1 : -1), 4.6, -3.6 + i * 1.45, 0.62), [0xff5f7e, 0xffd23f, 0xffffff][i % 3]]])
    scatter(fuse([[box(3.4, 3, 8.8, 0, 1.5, 0), 0xb85c38, 0xe08a5c], [box(3.8, 0.6, 9.1, 0, 2.9, 0), 0xd07548, 0xf0a070], ...blueten]), L.kasten, true)
    const stamm = (x, y, l) => [[at(new THREE.CylinderGeometry(1, 1, l, 12), x, y, 0, Math.PI / 2), 0x8a5c36, 0xb98554], [at(new THREE.CylinderGeometry(0.8, 0.8, l + 0.1, 12), x, y, 0, Math.PI / 2), 0xe8c48e]]
    scatter(fuse([...stamm(-1, 1, 10), ...stamm(1, 1, 10.4), ...stamm(0, 2.7, 9.6)]), L.holz, true)
    const kreide = tex(128, 128, (g) => {
      g.clearRect(0, 0, 128, 128)
      g.strokeStyle = 'rgba(255,255,255,.85)'
      g.lineWidth = 13
      g.lineCap = g.lineJoin = 'round'
      g.beginPath()
      g.moveTo(64, 112)
      g.lineTo(64, 20)
      g.moveTo(30, 54)
      g.lineTo(64, 18)
      g.lineTo(98, 54)
      g.stroke()
    })
    const mat = new THREE.MeshBasicMaterial({ map: kreide, transparent: true, depthWrite: false })
    for (const [x, z] of PFEILE) {
      const i = naechster(x, z)
      const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), mat)
      m.rotation.order = 'YXZ'
      m.rotation.set(-Math.PI / 2, Math.atan2(T.tx[i], T.tz[i]) + Math.PI, 0)
      m.position.set(T.px[i], T.py[i] + 0.1, T.pz[i])
      scene.add(m)
    }
  }

  // ---------- Einrichtung ----------
  const FORM = {
    ball: () => [[ball(0, 2.3, 0, 2.3), 0xd93a32, 0xff7a5c], [at(new THREE.TorusGeometry(2.28, 0.16, 6, 28), 0, 2.3, 0, 1.2), 0xffffff], [at(new THREE.TorusGeometry(2.28, 0.16, 6, 28), 0, 2.3, 0, 0, 0.4), 0xffd23f]],
    dose: () => [[rund(1.7, 1.7, 5, 0, 2.5, 0), 0x2f9e54, 0x55d07f], [rund(1.45, 1.7, 0.5, 0, 5.2, 0), 0xb8c0cc, 0xffffff], [rund(1.73, 1.73, 1.1, 0, 2.7, 0), 0xffffff]],
    schuessel: () => [
      [at(new THREE.LatheGeometry([[0, 0.1], [1.2, 0], [1.4, 0.4], [2.9, 2.6], [3.1, 3.1], [2.75, 3.1], [2.5, 2.6]].map((v) => new THREE.Vector2(...v)), 28)), 0x3f8fe0, 0xffffff],
      [rund(2.65, 2.6, 0.2, 0, 2.7, 0), 0xfffdf5],
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [at(new THREE.TorusGeometry(0.42, 0.2, 6, 10), Math.cos(i * 2.4) * (0.4 + i * 0.2), 2.95, Math.sin(i * 2.4) * (0.4 + i * 0.2), Math.PI / 2 + (i % 3) * 0.2), [0xf5a53a, 0xf06a9b, 0x8bd450][i % 3]]),
      [box(0.5, 0.25, 5, 1.6, 3.7, -1.6, -0.75, 0.35), 0xc7ced9, 0xffffff],
    ],
    becher: () => [[rund(1.9, 1.6, 4, 0, 2, 0), 0xf2783c, 0xffb27a], [rund(1.65, 1.65, 0.15, 0, 3.95, 0), 0x6b3f22], [at(new THREE.TorusGeometry(1.05, 0.28, 8, 16), 2.1, 2.1, 0), 0xf2783c, 0xffb27a]],
    ei: () => [[rund(1.35, 0.6, 1.5, 0, 0.9, 0), 0xffffff, 0xffd23f], [rund(1.3, 1.45, 0.25, 0, 0.12, 0), 0xffd23f], [ball(0, 2.3, 0, 1.15, 1, 1.35, 1), 0xf3d3ae, 0xfff3e0]],
    topf: () => [[rund(1.9, 1.35, 2.8, 0, 1.4, 0), 0xb85c38, 0xe08a5c], [rund(2.15, 2.1, 0.7, 0, 2.8, 0), 0xd07548, 0xf0a070], [rund(1.8, 1.8, 0.1, 0, 3.12, 0), 0x5b3a22], ...[0, 1, 2, 3, 4].flatMap((i) => { const a = i * 1.256; return [[tube([[0, 3, 0], [Math.cos(a) * 0.7, 4.3, Math.sin(a) * 0.7], [Math.cos(a) * 1.3, 5.1, Math.sin(a) * 1.3]], 0.1, 6), 0x3f9a3c], [ball(Math.cos(a) * 1.35, 5.3, Math.sin(a) * 1.35, 0.72, 1, 0.6, 1), [0xff5f7e, 0xffd23f, 0xff8a2a, 0xb67bff, 0xffffff][i]]] })],
    zwerg: () => [[rund(1.1, 1.9, 3, 0, 1.5, 0), 0x2f6fd0, 0x5b9af0], [ball(0, 3.5, 0, 1.15), 0xffc9a0, 0xffe0c4], [at(new THREE.ConeGeometry(1.25, 3, 18), 0, 5.6, 0), 0xe23b30, 0xff6a55], [at(new THREE.ConeGeometry(1, 2.2, 14), 0, 2.6, 0.75, Math.PI - 0.15), 0xffffff], [ball(0, 3.5, 1.15, 0.32), 0xff9d8a], [ball(-0.42, 3.85, 1, 0.14), 0x1b1b22], [ball(0.42, 3.85, 1, 0.14), 0x1b1b22], [box(2.2, 0.8, 1.6, 0, 0.3, 0.5), 0x4a3426]],
    fussball: () => [[ball(0, 2.4, 0, 2.4), 0xd8dce4, 0xffffff], ...[[0, 1, 0], [0.89, 0.45, 0], [0.28, 0.45, 0.85], [-0.72, 0.45, 0.53], [-0.72, 0.45, -0.53], [0.28, 0.45, -0.85], [0.72, -0.45, 0.53], [-0.28, -0.45, 0.85], [-0.89, -0.45, 0], [-0.28, -0.45, -0.85], [0.72, -0.45, -0.53]].map(([x, y, z]) => [ball(x * 1.75, 2.4 + y * 1.75, z * 1.75, 0.72), 0x23262f])],
    garn: () => [[rund(2, 2, 0.6, 0, 0.3, 0), 0xc98a52, 0xe8b47c], [rund(1.6, 1.6, 3.6, 0, 2.2, 0), 0x8e5bd0, 0xc49bf5], [rund(2, 2, 0.6, 0, 4.2, 0), 0xc98a52, 0xe8b47c], [rund(0.6, 0.6, 0.1, 0, 4.52, 0), 0x5b3a22]],
    apfel: () => [[ball(0, 2, 0, 2.1, 1, 0.94, 1), 0xd93a32, 0xff7a5c], [tube([[0, 3.6, 0], [0.2, 4.7, 0.2]], 0.14, 4), 0x5b3a22], [ball(0.8, 4.4, 0.2, 0.8, 1.2, 0.2, 0.6), 0x4cae46]],
    stein: () => [[ball(0, 1.4, 0, 2.1, 1.05, 1, 0.95), 0x8f8b84, 0xd6d2ca], [ball(0.9, 0.8, 1, 1.2), 0x8f8b84, 0xd6d2ca], [ball(-0.6, 3, -0.2, 1, 1.2, 0.5, 1.1), 0x6fa84a, 0x9bd06a]],
    wuerfel: () => [[box(3.9, 3.9, 3.9, 0, 1.95, 0, 0.5), 0xe04a42, 0xff8a7c], ...[[-1, -1], [0, 0], [1, 1]].map(([a, b]) => [at(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 12), Math.cos(0.5) * a + Math.sin(0.5) * b, 3.93, -Math.sin(0.5) * a + Math.cos(0.5) * b), 0xffffff])],
  }
  function einrichten() {
    for (const k of T.klotz) ding(FORM[k.form](), k.x, k.y, k.z, k.form === 'zwerg' ? Math.atan2(-T.tx[k.si], -T.tz[k.si]) : 0)
    for (const p of T.pfuetzen) {
      const g = new THREE.CircleGeometry(p.r, 36)
      const q = g.attributes.position
      for (let i = 1; i < q.count; i++) {
        const a = Math.atan2(q.getY(i), q.getX(i))
        const f = 1 + 0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5)
        q.setXY(i, q.getX(i) * f, q.getY(i) * f)
      }
      const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: p.farbe, shininess: 120, specular: 0x999999, transparent: true, opacity: 0.88 }))
      m.rotation.x = -Math.PI / 2
      m.position.set(p.x, p.y + 0.09, p.z)
      m.receiveShadow = true
      scene.add(m)
    }
    kinderzimmer()
    wohnzimmer()
    kueche()
    tisch()
    garten()
  }
  const buch = (n, x, y, z, breit) => Array.from({ length: n }, (_, i) => { const h = 6 + ((i * 7) % 4) * 0.8; return [box(breit * 0.86, h, 5, x + i * breit, y + h / 2, z), [0xe5534b, 0x3b82d6, 0x3fae62, 0xf0b429, 0x8e5bd0, 0xff8a2a][(i * 5) % 6]] })
  function kinderzimmer() {
    // Bett an der linken Wand, Regal hinten, Teddy, Klötze, Eisenbahn, Stifte
    ding([[box(16, 5, 46, 0, 3.4, 0), 0xc98a4e, 0xe3aa6c], [box(17, 14, 2, 0, 7, -24), 0xc98a4e, 0xe3aa6c], [box(17, 9, 2, 0, 4.5, 24), 0xc98a4e, 0xe3aa6c], [box(15, 4, 44, 0, 7.6, 0), 0xffffff], [box(15.6, 4.6, 29, 0, 8, 8), 0x4f8fe6, 0x8fc0ff], [ball(0, 10.6, -16.5, 5, 1.25, 0.45, 0.75), 0xfff2a8, 0xffffff]], -150.5, 0, 38)
    ding([[box(34, 34, 1, 0, 17, 4), 0xb57f4a], ...[0, 11, 22, 33].map((y) => [box(34, 1.2, 9, 0, y + 0.6, 0), 0xd9a066, 0xefc08a]), ...[-17, 17].map((x) => [box(1.2, 34, 9, x, 17, 0), 0xd9a066, 0xefc08a]), ...buch(14, -15, 1.2, 0, 2.1), ...buch(8, -15, 12.2, 0, 2.1), ...buch(12, -8, 23.2, 0, 2), [ball(10, 15.4, 0, 3.2), 0x3fae62, 0x9be08a]], -112, 0, 107)
    const teddy = [[ball(0, 4, 0, 4), 0x9a6236, 0xc78a52], [ball(0, 3.8, 1.9, 2.5), 0xe0b27a], [ball(0, 9.2, 0, 2.9), 0x9a6236, 0xc78a52], ...[-1, 1].flatMap((s) => [[ball(s * 2.2, 11.4, 0, 1.1), 0xa86c3d], [ball(s * 3.8, 5.4, 1, 1.5, 1, 1.4, 1), 0xa86c3d], [ball(s * 2.4, 1.4, 3.2, 1.7, 1, 1, 1.4), 0xa86c3d], [ball(s, 9.9, 2.5, 0.36), 0x15151b]]), [ball(0, 8.7, 2.5, 1.25), 0xe0b27a], [ball(0, 9.2, 3.6, 0.45), 0x15151b]]
    ding(teddy, -112, 0, 26, 0.6, 1.25)
    ding([[box(7, 7, 7, 0, 3.5, 0), 0xe5534b, 0xff8d80], [box(6.4, 6.4, 6.4, 0.5, 10.2, 0, 0.4), 0x3b82d6, 0x80b8ff], [box(5.6, 5.6, 5.6, 0, 16.2, 0, -0.3), 0xf0b429, 0xffdf80], [at(new THREE.ConeGeometry(4, 5, 4), 0, 21.5, 0, 0, 0.5), 0x3fae62, 0x8fe0a0]], -112, 0, 74, 0.3)
    const wagen = (z, f) => [[box(4, 3, 6, 0, 2.8, z), f, 0xffffff], ...[-2, 2].flatMap((x) => [-1.9, 1.9].map((d) => [at(new THREE.CylinderGeometry(1, 1, 0.6, 14), x, 1, z + d, 0, 0, Math.PI / 2), 0x2b2f3a]))]
    ding([...wagen(0, 0xe5534b), [box(4, 4, 2.6, 0, 6, 1.6), 0xe5534b], [rund(0.9, 0.6, 2.4, 0, 5.4, -1.6), 0x2b2f3a], ...wagen(7.4, 0x3b82d6), ...wagen(14.8, 0xf0b429)], -111, 0, 36, 0)
    ding([0, 1, 2, 3].flatMap((i) => { const f = [0xe5534b, 0x3fae62, 0x3b82d6, 0xff8a2a][i]; return [[at(new THREE.CylinderGeometry(0.9, 0.9, 13, 10), i * 2.6, 0.9, (i % 2) * 2, Math.PI / 2), f], [at(new THREE.ConeGeometry(0.9, 2.2, 10), i * 2.6, 0.9, 7.6 + (i % 2) * 2, Math.PI / 2), f], [at(new THREE.CylinderGeometry(0.94, 0.94, 5, 10), i * 2.6, 0.9, (i % 2) * 2, Math.PI / 2), 0xffffff]] }), -150, 0, 86, 0.5)
  }
  function wohnzimmer() {
    ding([[box(17, 6, 46, 0, 4.6, 0), 0x2f8f83, 0x4fb8aa], [box(6, 17, 46, -6.5, 8.5, 0), 0x2a8277, 0x4fb8aa], [box(17, 11, 5, 0, 5.5, -23), 0x2a8277, 0x4fb8aa], [box(17, 11, 5, 0, 5.5, 23), 0x2a8277, 0x4fb8aa], [box(11, 3, 20, 2.5, 8.8, -10), 0x3aa396, 0x6fd0c3], [box(11, 3, 20, 2.5, 8.8, 10), 0x3aa396, 0x6fd0c3], [box(3, 9, 9, -1, 13, -14, 0.2, 0, 0.3), 0xffc24a, 0xffe09a], [box(3, 9, 9, -1, 13, 14, -0.2, 0, 0.3), 0xf2783c, 0xffb27a]], -149.5, 0, -52)
    // Couchtisch, Fernseher, Lampe, Pflanze, Kleinkram
    ding([[box(20, 1.4, 34, 0, 9.4, 0), 0xb57f4a, 0xdba56a], ...[-8.5, 8.5].flatMap((x) => [-15, 15].map((z) => [box(1.6, 9, 1.6, x, 4.5, z), 0x8f6236, 0xb57f4a])), [box(2.4, 0.9, 7, 3, 10.6, -6, 0.5), 0x2b2f3a, 0x59627a], [rund(1.6, 1.4, 3.6, -3, 12, 6), 0xffffff, 0xff8fa8], [box(8, 0.8, 11, 0, 10.5, 8, -0.2), 0x3b82d6]], -91, 0, -40)
    ding([[box(4, 8, 30, 0, 4, 0), 0xd9c3a5, 0xf5e6cf], [box(1.2, 15, 27, 0, 16.4, 0), 0x20232c], [box(0.3, 13.6, 25.4, -0.7, 16.4, 0), 0x4aa8e0, 0xbfe8ff], [box(2, 1, 9, 0, 8.5, 0), 0x20232c]], -74, 0, -40)
    ding([[rund(3, 3.4, 0.8, 0, 0.4, 0), 0x59627a], [rund(0.35, 0.35, 24, 0, 12.5, 0, 8), 0x59627a], [rund(2.6, 4.6, 6, 0, 25.5, 0), 0xffdf9a, 0xfff6dc]], -78, 0, -7)
    ding([[rund(3.4, 2.4, 6, 0, 3, 0), 0xe9ecf2, 0xffffff], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [at(new THREE.SphereGeometry(1, 10, 6), Math.cos(i * 0.785) * 4, 11 + (i % 3) * 2, Math.sin(i * 0.785) * 4, 0, -i * 0.785, 0.55, 4.8, 0.35, 1.7), 0x2f8f45, 0x7fd05c])], -152, 0, -103)
    ding([[loftSocke(), 0xff6a8a, 0xffb0c4], [box(2.6, 0.7, 1.4, 0, 0.5, -3), 0xffffff]], -112, 0, -74, 0.7)
    ding([[box(9, 1.6, 12, 0, 0.8, 0), 0xe5534b], [box(8.4, 1.2, 11.6, 0.4, 0.8, 0), 0xfffaf0], [box(8, 1.4, 11, 0.5, 2.3, 0.5, 0.25), 0x3fae62]], -140, 0, -10, 0.4)
  }
  const loftSocke = () => loft([[-3, 2.6, 0, 1.6], [-1, 2.5, 0, 1.5], [1, 2.8, 0, 1.9], [3.2, 2.4, 0, 1.5], [4, 1.4, 0.1, 1]], 2.4)
  function kueche() {
    // Küchenzeile, Herd, Kühlschrank an der Nordwand (Rampe läuft davor)
    const t = [[box(112, 16, 9, 0, 9, 0), 0xe9f1f2, 0xffffff], [box(114, 1.6, 10, 0, 17.8, 0.3), 0xb57f4a, 0xdba56a], [box(112, 2, 8, 0, 1, 0), 0x59627a]]
    for (let i = 0; i < 9; i++) t.push([box(0.3, 14, 0.3, -49.8 + i * 12.4, 9, 4.6), 0xb9c6cc], [box(0.7, 0.7, 5, -43.6 + i * 12.4, 14, 4.9, Math.PI / 2), 0x59627a])
    t.push([box(13, 13, 0.4, 6, 9, 4.7), 0x2b2f3a, 0x59627a], [box(13, 0.4, 8, 6, 18.8, 0), 0x20232c])
    for (const [x, z] of [[3, -2], [9, -2], [3, 2], [9, 2]]) t.push([rund(1.6, 1.6, 0.3, x, 19.1, z, 16), 0xe5534b])
    t.push([rund(3, 2.8, 5, 9, 21.6, -1), 0xb8c2d0, 0xffffff], [rund(3.2, 3.2, 0.6, 9, 24.3, -1), 0x8a96a8], [ball(9, 25, -1, 0.7), 0x20232c])
    t.push([rund(1.8, 2.2, 8, -26, 22.6, -1), 0xe5534b, 0xff9a80], [rund(1.6, 1.6, 6, -20, 21.6, -1), 0xf0b429], [box(8, 7, 5, -38, 22, -1), 0xc7ced9, 0xffffff])
    ding(t, -2, 0, -107)
    ding([[box(14, 36, 13, 0, 18, 0), 0xdfe7ee, 0xffffff], [box(14.2, 0.4, 13.2, 0, 23, 0), 0x9aa8b6], [box(0.8, 8, 0.8, -7.4, 28, 4), 0x8a96a8], [box(0.8, 10, 0.8, -7.4, 16, 4), 0x8a96a8], [box(0.2, 3, 3, -7.2, 26, -2), 0xffd23f], [box(0.2, 2.6, 2.6, -7.2, 31, -3.4), 0xff6a8a]], 62, 0, -104)
    ding([[rund(4.4, 3.6, 9, 0, 4.5, 0), 0x3b82d6, 0x80b8ff], [rund(4.6, 4.6, 0.8, 0, 9.2, 0), 0x2a66b0]], 64, 0, -86)
  }
  function tisch() {
    const { x0, x1, z0, z1, y } = TISCH
    const b = x1 - x0
    const d = z1 - z0
    const karo = tex(128, 128, (g) => {
      g.fillStyle = '#fffaf2'
      g.fillRect(0, 0, 128, 128)
      g.fillStyle = 'rgba(226,74,66,.5)'
      g.fillRect(0, 0, 64, 128)
      g.fillRect(0, 0, 128, 64)
    }, b / 9, d / 9)
    const m = matt(karo)
    const platte = addMesh(new THREE.BoxGeometry(b, 1.1, d), [lam(0xe88a80), lam(0xe88a80), m, lam(0xa8713f), lam(0xe88a80), lam(0xe88a80)], (x0 + x1) / 2, y - 0.6, (z0 + z1) / 2)
    platte.userData.keep = 1
    const t = []
    for (const x of [x0 + 5, x1 - 5]) for (const z of [z0 + 5, z1 - 5]) t.push([box(3.4, y - 1, 3.4, x, (y - 1) / 2, z), 0x9a6638, 0xc98a52])
    ding(t, 0, 0, 0)
    // Stühle (unter dem Tisch durch und daneben zu sehen)
    const stuhl = (x, z, a) => ding([[box(11, 1.2, 11, 0, 8, 0), 0xc98a52, 0xe8b47c], ...[-4.6, 4.6].flatMap((u) => [-4.6, 4.6].map((v) => [box(1.2, 8, 1.2, u, 4, v), 0xa8713f])), ...[-4.6, 4.6].map((u) => [box(1.2, 14, 1.2, u, 15, -5), 0xa8713f, 0xe8b47c]), [box(10, 3, 0.8, 0, 20, -5), 0xc98a52, 0xe8b47c], [box(10, 2, 0.8, 0, 15.5, -5), 0xc98a52]], x, 0, z, a)
    stuhl(4, -9.5, Math.PI)
    stuhl(34, -9.5, Math.PI)
    // Frühstück: neben der Fahrbahn
    const auf = (teile, x, z, a, s) => ding(teile, x, y - 0.05, z, a, s)
    auf([[box(5.4, 11, 5.4, 0, 5.5, 0), 0x3b8fe0, 0xffffff], [at(new THREE.CylinderGeometry(0.4, 3.9, 3, 4), 0, 12.4, 0, 0, Math.PI / 4), 0xffffff], [box(4.4, 1.2, 0.5, 0, 14.3, 0), 0x3b8fe0], [box(5.5, 2.6, 5.5, 0, 5, 0), 0xffffff]], 17, -56, 0.4)
    auf([[box(9, 15, 3.6, 0, 7.5, 0), 0xf0962e, 0xffd23f], [box(9.1, 5, 3.7, 0, 9, 0), 0xe5534b], [ball(0, 5, 1.9, 2, 1, 1, 0.2), 0xffffff]], -8, -61, 0.15)
    auf([[rund(5.4, 4, 0.7, 0, 0.35, 0, 30), 0xdfe7ee, 0xffffff], [box(5, 1, 5, 0, 1.2, 0, 0.4), 0xb8783c, 0xf2cf96], [box(5, 1, 5, 0.3, 2.2, 0.2, 0.7), 0xb8783c, 0xf2cf96], [box(1.8, 0.8, 1.8, 0.2, 3.1, 0.2), 0xffe27a, 0xfff6c0]], 30, -17, 0)
    auf([[rund(5.4, 4, 0.7, 0, 0.35, 0, 30), 0xdfe7ee, 0xffffff], [at(new THREE.TorusGeometry(2.4, 1, 8, 18, 4.2), 0, 1.4, 0, Math.PI / 2), 0xc77b32, 0xf2b866]], 0, -17, 0)
    auf([[rund(2.3, 2.3, 4.4, 0, 2.2, 0), 0xb3203a, 0xe8506a], [rund(2.45, 2.45, 1.1, 0, 4.9, 0), 0xffffff, 0xffd23f], [rund(2.34, 2.34, 1.6, 0, 2.2, 0), 0xfff6df]], -26, -28, 0)
    auf([[tube([[-3.6, 1.8, 0], [-2, 0.8, 1], [1, 0.7, 1.2], [3.8, 1.9, 0]], 0.95, 18), 0xf5c52c, 0xffe978], [ball(-3.8, 2, -0.1, 0.4), 0x6b4a22], [ball(4, 2.1, -0.1, 0.4), 0x6b4a22]], -30, -62, 0.3, 1.3)
    auf([[ball(0, 2, 0, 2.2, 1, 0.92, 1), 0xd93a32, 0xff7a5c], [tube([[0, 3.6, 0], [0.2, 4.7, 0.2]], 0.14, 4), 0x5b3a22], [ball(4.1, 1.9, 1.2, 2.1, 1, 0.92, 1), 0x58b03c, 0xb4e86a]], -53, -60, 0)
    auf([[box(1, 0.35, 9, 0, 0.2, 0), 0xb8c2d0, 0xffffff], [box(1.5, 0.35, 5, 0, 0.2, -6), 0xb8c2d0, 0xffffff], [box(1, 0.35, 8, 3, 0.2, 1), 0xb8c2d0, 0xffffff], [ball(3, 0.3, -5, 1.5, 0.9, 0.2, 1.5), 0xb8c2d0, 0xffffff]], 47, -19, 0.2)
  }
  function garten() {
    const { N } = T
    const imHaus = (x, z) => (x > -163 && x < 73 && z > -115 && z < 3) || (x > -163 && x < -67 && z > -3 && z < 115)
    const frei = (x, z, m) => !imHaus(x, z) && trackEdge(x, z) > m
    ding([[rund(6.4, 5.4, 9, 0, 4.5, 0), 0x2f9e8f, 0x6fdccb], [tube([[5, 3, 0], [10, 6, 0], [13, 11, 0]], 0.9, 10), 0x2f9e8f, 0x6fdccb], [at(new THREE.CylinderGeometry(2.2, 0.9, 1.6, 14), 13.6, 11.8, 0, 0, 0, -0.6), 0x6fdccb], [tube([[-5.8, 2, 0], [-10, 6, 0], [-5, 11.5, 0], [3, 10, 0]], 0.7, 16), 0x27887b, 0x6fdccb]], 76, 0, 72, -0.6)
    // Sandkasten mit Eimer und Schaufel
    ding([[box(30, 0.6, 24, 0, 0.3, 0), 0xe8cd8c, 0xf8e4ac], ...[[0, 12.6, 32, 1.6], [0, -12.6, 32, 1.6], [15.4, 0, 1.6, 24], [-15.4, 0, 1.6, 24]].map(([x, z, w, d]) => [box(w, 2.6, d, x, 1.3, z), 0xb57f4a, 0xe3aa6c]), [at(new THREE.ConeGeometry(6, 5, 18), -5, 2.6, 2), 0xe0c17c, 0xf8e4ac], [rund(3, 2.3, 5, 7, 3, -3), 0xe5534b, 0xff8d80], [at(new THREE.TorusGeometry(2.8, 0.2, 6, 18, Math.PI), 7, 5.5, -3), 0xffd23f], [box(0.7, 0.7, 7, 3, 1.4, 6, 0.8), 0x3b82d6], [box(2.8, 0.4, 3.4, 6.2, 1.2, 8.8, 0.8), 0x3b82d6]], 116, 0, 46, 0.35)
    // Gartenschlauch, Terrassenmöbel, Harke, Sonnenblumen
    ding([[tube(Array.from({ length: 40 }, (_, i) => [Math.cos(i * 0.5) * (4 + i * 0.05), 0.7 + i * 0.05, Math.sin(i * 0.5) * (4 + i * 0.05)]), 0.6, 150), 0x2f8f45, 0x7fd05c]], 54, 0, 100, 0)
    ding([[rund(9, 9, 1, 0, 13, 0, 28), 0xffffff], [rund(1, 1, 13, 0, 6.5, 0, 10), 0xc9d2dc], [rund(5, 5.4, 0.8, 0, 0.4, 0), 0xc9d2dc], [rund(0.4, 0.4, 24, 0, 24, 0, 8), 0xffffff], [at(new THREE.ConeGeometry(17, 6, 10), 0, 37, 0), 0xff8a2a, 0xffd27a]], 12, 0, 60, 0)
    const blume = (x, z, h) => ding([[rund(0.45, 0.6, h, 0, h / 2, 0, 8), 0x3f9a3c, 0x6fc85a], ...[0.35, 0.6].map((f, i) => [ball(i ? 2.2 : -2.2, h * f, 0, 2, 1.2, 0.25, 0.7), 0x4cae46]), ...Array.from({ length: 12 }, (_, i) => [at(new THREE.SphereGeometry(1, 8, 5), Math.cos(i * 0.5236) * 3.6, h + Math.sin(i * 0.5236) * 3.6, 0.5, 0, 0, i * 0.5236, 1.9, 0.85, 0.3), 0xf5b820, 0xffe05a]), [at(new THREE.SphereGeometry(2.5, 16, 10), 0, h, 0.6, 0, 0, 0, 1, 1, 0.5), 0x5b3a22, 0x8a5a34]], x, 0, z, Math.atan2(-x * 0.2 + 60 - x * 0.8, -z), 1)
    for (const [x, z, h] of [[78, -92, 24], [78, -78, 20], [78, -60, 26], [120, -64, 20], [118, -48, 24], [124, -58, 17], [60, 96, 22], [70, 100, 26]]) if (frei(x, z, 4)) blume(x, z, h)
    // Gartenstuhl zum Drunterdurchfahren
    ding([[box(20, 1.4, 20, 0, 13, 0), 0x3b9cf0, 0x9ad0ff], ...[-9, 9].flatMap((u) => [-9, 9].map((v) => [box(1.6, 13, 1.6, u, 6.5, v), 0xe9f1f8, 0xffffff])), [box(20, 14, 1.2, 0, 21, 9.4), 0x3b9cf0, 0x9ad0ff]], 14, 0, 87, 0)
    // Lattenzaun um Terrasse und Garten, dahinter Bäume
    const L = []
    const ringsum = [[-70, 113, 173, 113], [173, 113, 173, -117], [173, -117, 70, -117]]
    for (const [ax, az, bx, bz] of ringsum) {
      const l = Math.hypot(bx - ax, bz - az)
      const a = Math.atan2(bx - ax, bz - az)
      for (let s = 0; s < l; s += 3.4) L.push([ax + ((bx - ax) * s) / l, 0, az + ((bz - az) * s) / l, 1, a, 0xffffff])
    }
    const latte = at(new THREE.CylinderGeometry(0.1, 1.5, 1.6, 4), 0, 14.8, 0, 0, Math.PI / 4, 0, 0.5, 1, 1)
    scatter(fuse([[box(0.8, 14, 2.4, 0, 7, 0), 0xe6dccb, 0xffffff], [latte, 0xffffff], [box(0.5, 1.4, 3.5, -0.6, 4, 0), 0xe6dccb], [box(0.5, 1.4, 3.5, -0.6, 11, 0), 0xe6dccb]]), L, false)
    for (const n of ['bush', 'shroom']) scatter(toy(n), T.busch.filter((q) => q.art === n).map((q) => [q.x, -0.1, q.z, q.g, q.x, 0xffffff]), true)
    const wald = { tree: [], pine: [] }
    for (let k = 0; k < 130; k++) {
      const a = Math.random() * 6.283
      const r = rnd(215, 330)
      wald[k % 3 ? 'tree' : 'pine'].push([Math.cos(a) * r, -0.3, Math.sin(a) * r * 0.85, rnd(4, 7), rnd(0, 6), [0xffffff, 0xf1ffe0, 0xfff3d0][k % 3]])
    }
    for (const n in wald) scatter(toy(n), wald[n], false)
    const streu = (name, n, gr, toene, rand, schatten, mat) => {
      const Q = []
      for (let k = 0; k < n * 6 && Q.length < n; k++) {
        const x = rnd(-60, 174)
        const z = rnd(-114, 110)
        if (x < 63 || Math.hypot(x - 116, z - 46) < 21 || !frei(x, z, rand)) continue
        Q.push([x, -0.05, z, rnd(...gr), rnd(0, 6), toene[k % toene.length]])
      }
      scatter(toy(name), Q, schatten, mat)
    }
    streu('flower', 170, [2.2, 4], [0xffffff, 0xff7eb6, 0xffe14d, 0xff6a55, 0xb79bff], -4, false)
    if (settings.gfx !== 'schnell') streu('tuft', 900, [1.6, 3], [0xffffff, 0xf1ffe0], -30, false, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))
  }

  // ---------- Feste Dinge ----------
  /** T.fest: Strecken mit Radius {x0,z0,x1,z1,r} oder Kästen {x,z,hw,hd}, jeweils von y bis y+h. */
  function festes() {
    const F = (T.fest = [])
    const strich = (x0, z0, x1, z1, r, h, y) => F.push({ x0, z0, x1, z1, r, h, y: y || 0 })
    const kreis = (x, z, r, h, y) => strich(x, z, x, z, r, h, y)
    const kasten = (x, z, hw, hd, h, y) => F.push({ x, z, hw, hd, r: 0, h, y: y || 0 })
    // Wände mit Türen (unter dem Fenster nur bis zur Fensterbank)
    const W = [[-160, 0, -143, 0], [-118, 0, -53, 0], [-30, 0, 70, 0], [-70, -112, -70, -105], [-70, -80, -70, 3], [-70, 27, -70, 113], [70, -117, 70, 0], [-160, -112, 70, -112], [-160, 112, -70, 112], [-160, -112, -160, 112], [-70, 113, 173, 113], [173, 113, 173, -117], [173, -117, 70, -117]]
    for (const [a, b, c, d] of W) strich(a, b, c, d, 1, H)
    strich(-53, 0, -30, 0, 1, 11)
    for (const k of T.klotz) kreis(k.x, k.z, k.r, k.h, k.y)
    for (const [art, h, P] of REIHEN) for (let i = 0; i + 1 < P.length; i++) strich(...P[i], ...P[i + 1], art === 'kasten' ? 1.9 : 2, h)
    // Kinderzimmer
    kasten(-150.5, 38, 8.5, 25, 10)
    kasten(-112, 107, 17.5, 5, H)
    kreis(-112, 26, 6, 14)
    kreis(-112, 74, 4.6, 24)
    strich(-111, 35, -111, 52, 2.3, 4.4)
    strich(-150, 80, -144, 94, 3, 1.8)
    // Wohnzimmer (unter dem Couchtisch kann man durchfahren)
    kasten(-149.5, -52, 8.7, 25.5, 16)
    kasten(-74, -40, 3, 15, 24)
    for (const x of [-99.5, -82.5]) for (const z of [-55, -25]) kreis(x, z, 1, 8)
    kreis(-78, -7, 3.4, 28)
    kreis(-152, -103, 4, 12)
    kreis(-140, -10, 6, 3)
    kreis(-112, -74, 3, 3)
    // Küche
    kasten(-2, -107, 57, 5, 18)
    // Tisch
    const y = TISCH.y
    kreis(17, -56, 3.4, 14, y)
    kasten(-8, -61, 4.8, 2.4, 15, y)
    kreis(30, -17, 5.4, 3.4, y)
    kreis(0, -17, 5.4, 2.4, y)
    kreis(-26, -28, 2.4, 5, y)
    strich(-35, -61, -25, -63, 1.6, 2.4, y)
    kreis(-53, -60, 2.2, 4, y)
    kreis(-49, -59, 2.2, 4, y)
    // Terrasse
    kreis(54, 100, 5.4, 2.6)
    kreis(12, 60, 5.4, 13)
    for (const u of [-9, 9]) for (const v of [-9, 9]) kreis(14 + u, 87 + v, 1, 13)
    // Garten
    kreis(76, 72, 6.4, 9)
    const c = Math.cos(0.35)
    const n = Math.sin(0.35)
    const E = [[-15.4, -12.6], [15.4, -12.6], [15.4, 12.6], [-15.4, 12.6]].map(([u, v]) => [116 + u * c + v * n, 46 - u * n + v * c])
    for (let i = 0; i < 4; i++) strich(...E[i], ...E[(i + 1) % 4], 0.9, 2.6)
    // Büsche und Pilze: gewürfelt, aber auf jedem Gerät gleich
    T.busch = []
    let q = 7
    const wurf = () => (q = (q * 16807) % 2147483647) / 2147483647
    for (let k = 0; k < 400 && T.busch.length < 34; k++) {
      const x = 76 + wurf() * 92
      const z = -112 + wurf() * 220
      const art = T.busch.length % 3 ? 'bush' : 'shroom'
      const g = 2 + wurf() * 1.2
      if (trackEdge(x, z) < 3.5 || F.some((f) => abstand(f, x, z)[0] < g + 3.4)) continue
      T.busch.push({ x, z, g, art })
      kreis(x, z, art === 'bush' ? g * 0.95 : g * 0.4, 4)
    }
    // Seiten der Rampen: von unten kommt man nicht hinein
    for (let i = 0; i < T.N; i += 2) if (T.zone[i] === 'lineal' && T.py[i] < 9) for (const sd of [-1, 1]) {
      const l = sd * (T.hwA[i] + 0.6)
      kreis(T.px[i] + T.nx[i] * l, T.pz[i] + T.nz[i] * l, 0.9, T.py[i] - 0.1)
    }
  }
  /** Abstand zur Oberfläche und Richtung davon weg. */
  function abstand(f, x, z) {
    if (f.hw) {
      const dx = x - f.x
      const dz = z - f.z
      const ux = Math.abs(dx) - f.hw
      const uz = Math.abs(dz) - f.hd
      const sx = dx < 0 ? -1 : 1
      const sz = dz < 0 ? -1 : 1
      if (ux > 0 && uz > 0) {
        const d = Math.hypot(ux, uz)
        return [d, (sx * ux) / d, (sz * uz) / d]
      }
      return ux > uz ? [ux, sx, 0] : [uz, 0, sz]
    }
    const ax = f.x1 - f.x0
    const az = f.z1 - f.z0
    const l = ax * ax + az * az
    const t = l ? clamp(((x - f.x0) * ax + (z - f.z0) * az) / l, 0, 1) : 0
    const dx = x - f.x0 - ax * t
    const dz = z - f.z0 - az * t
    const d = Math.hypot(dx, dz) || 1e-4
    return [d - f.r, dx / d, dz / d]
  }

  // ---------- Fahrphysik: frei im Raum ----------
  const aufTisch = (x, z) => x > TISCH.x0 && x < TISCH.x1 && z > TISCH.z0 && z < TISCH.z1
  /** Nach locate(): auf welcher Höhe steht das Kart, und wo ist Schluss? Setzt k.y (Boden unter dem Kart). */
  function grund(k) {
    if (k.sturz) {
      k.y = 0
      return
    }
    const j = k.si
    const y = T.py[j]
    const oben = k.ay === undefined || k.ay > 9
    if (y > 9 && oben) {
      if (aufTisch(k.x, k.z)) {
        k.y = TISCH.y
        return
      }
      const lim = T.hwA[j] - KR
      if (Math.abs(k.lat) <= lim) return
      if (T.zone[j] === 'lineal' && Math.abs(k.lat) < lim + 2) return bande(k, j, lim)
      if (k.human && kidsOn()) {
        // Kinder-Modus: niemand fällt
        const x = clamp(k.x, TISCH.x0 + 0.3, TISCH.x1 - 0.3)
        const z = clamp(k.z, TISCH.z0 + 0.3, TISCH.z1 - 0.3)
        const d = Math.hypot(x - k.x, z - k.z) || 1
        const nx = (x - k.x) / d
        const nz = (z - k.z) / d
        k.x = x
        k.z = z
        bounce(k, nx, nz)
        k.y = TISCH.y
        return
      }
      k.sturz = j + 1
      k.air = true
      k.yv = 1
      k.y = 0
      if (k.human) showMsg('Vom Tisch gefallen!', 1.4, k)
      return
    }
    if (y <= 0.35) return
    const lim = T.hwA[j] - KR
    if (Math.abs(k.lat) > lim) {
      if (Math.abs(k.lat) < lim + 2 && k.ay > y - 1.5) bande(k, j, lim)
      else k.y = 0
    } else if (k.ay !== undefined && k.ay < y - 3) k.y = 0 // unter der Rampe
  }
  function bande(k, j, lim) {
    const s = Math.sign(k.lat)
    const weg = Math.abs(k.lat) - lim
    k.x -= T.nx[j] * s * weg
    k.z -= T.nz[j] * s * weg
    bounce(k, -s * T.nx[j], -s * T.nz[j])
    locate(k)
  }
  function fahren(k) {
    k.glatt = false
    if (!T.fest) return
    if (k.sturz && !k.air) {
      // unten angekommen: zurück auf den Tisch
      const j = (k.sturz - 1 - 12 + T.N) % T.N
      puff(k.x, k.y, k.z, [0xffffff, 0xffe9b0], 16, 0.7)
      Object.assign(k, { sturz: 0, si: j, lat: 0, x: T.px[j], z: T.pz[j], y: T.py[j], ay: T.py[j], a: Math.atan2(T.tx[j], T.tz[j]), v: 0, vl: 0, kx: 0, kz: 0, yv: 0, drift: 0, boost: 0, shield: Math.max(k.shield, 1.5) })
      return
    }
    for (const f of T.fest) {
      if (k.y > f.y + f.h - 0.4 || k.y < f.y - 3) continue
      const [d, nx, nz] = abstand(f, k.x, k.z)
      if (d < KR) {
        const y = k.y
        k.x += nx * (KR - d)
        k.z += nz * (KR - d)
        bounce(k, nx, nz)
        locate(k)
        k.y = y
      }
    }
    if (!k.air) for (const p of T.pfuetzen) if (Math.abs(k.y - p.y) < 1.5 && Math.hypot(k.x - p.x, k.z - p.z) < p.r) k.glatt = true
  }
  /** Geschosse: Höhe wie beim Kart, Treffer an allem Festen. */
  function trifft(p) {
    const y = T.py[p.si]
    if (y > 9) return !aufTisch(p.x, p.z) && Math.abs(p.lat) > T.hwA[p.si]
    if (y > 0.35 && Math.abs(p.lat) > T.hwA[p.si]) return true
    return false
  }
  const fest = (p) => T.fest.some((f) => p.y < f.y + f.h && p.y > f.y - 3 && abstand(f, p.x, p.z)[0] < 0)
  /** Kamera nicht hinter Wände und hohe Möbel setzen. */
  function kamera(k, pos) {
    const hoch = T.fest.filter((f) => f.h + f.y > pos.y && f.y < pos.y && f.h > 6 && k.y < f.y + f.h)
    for (let s = 2; s <= 24; s++) {
      const t = s / 24
      const x = k.x + (pos.x - k.x) * t
      const z = k.z + (pos.z - k.z) * t
      if (!hoch.some((f) => (f.hw || Math.hypot(f.x1 - f.x0, f.z1 - f.z0) > 6) && abstand(f, x, z)[0] < 0.7)) continue
      const u = Math.max(0.12, (s - 1) / 24)
      pos.x = k.x + (pos.x - k.x) * u
      pos.z = k.z + (pos.z - k.z) * u
      return
    }
  }
  /** Minikarte: Räume und Trennreihen statt einer Straße. */
  function karte(g, s) {
    g.fillStyle = 'rgba(255,255,255,.28)'
    g.fillRect(-160 * s, -112 * s, 230 * s, 112 * s)
    g.fillRect(-160 * s, 0, 90 * s, 112 * s)
    g.fillStyle = 'rgba(255,190,190,.6)'
    g.fillRect(TISCH.x0 * s, TISCH.z0 * s, (TISCH.x1 - TISCH.x0) * s, (TISCH.z1 - TISCH.z0) * s)
    g.strokeStyle = 'rgba(255,255,255,.95)'
    g.lineWidth = 3
    for (const f of T.fest) if (!f.hw && Math.hypot(f.x1 - f.x0, f.z1 - f.z0) > 6) {
      g.beginPath()
      g.moveTo(f.x0 * s, f.z0 * s)
      g.lineTo(f.x1 * s, f.z1 * s)
      g.stroke()
    }
    g.strokeStyle = 'rgba(255,255,255,.6)'
    g.lineWidth = 3
    g.setLineDash([4, 8])
    g.beginPath()
    for (let i = 0; i <= T.N; i += 4) g.lineTo(T.px[i % T.N] * s, T.pz[i % T.N] * s)
    g.stroke()
    g.setLineDash([])
  }
  /** Computergegner: rechtzeitig neben das nächste Hindernis ziehen. */
  function spur(k, lane) {
    if (!T.klotz) return lane
    for (const c of T.klotz) {
      const vor = (((c.si - k.si) % T.N) + T.N) % T.N
      if (vor > 46 || Math.abs(lane - c.lat) > c.r + 2.4) continue
      const platz = T.hwA[c.si] + (c.y > 9 ? 0 : 1)
      const rechts = k.lat >= c.lat ? platz - c.lat > c.r + 4.2 : !(platz + c.lat > c.r + 4.2)
      return c.lat + (rechts ? 1 : -1) * (c.r + 2.7)
    }
    return lane
  }
  /** Computergegner: Ziel um das nächste runde Hindernis auf dem Weg herumlegen. */
  function umweg(k, x, z) {
    const wx = x - k.x
    const wz = z - k.z
    const l = Math.hypot(wx, wz) || 1
    const ux = wx / l
    const uz = wz / l
    let nah = Math.min(l, 16)
    let aus = [x, z]
    for (const f of T.fest) {
      if (f.hw || f.x0 !== f.x1 || f.z0 !== f.z1 || k.y > f.y + f.h - 0.4 || k.y < f.y - 3) continue
      const dx = f.x0 - k.x
      const dz = f.z0 - k.z
      const vor = dx * ux + dz * uz
      const quer = dx * uz - dz * ux
      if (vor < 0 || vor > nah || Math.abs(quer) > f.r + KR + 0.4) continue
      nah = vor
      const s = quer > 0 ? -1 : 1
      const w = f.r + KR + 1.6
      aus = [f.x0 + uz * s * w, f.z0 - ux * s * w]
    }
    return aus
  }
  /** Kinder-Modus nach einem Anstoß: in welche Richtung geht es weiter? */
  function ausweg(k) {
    const j = (k.si + 18) % T.N
    const [x, z] = umweg(k, T.px[j], T.pz[j])
    return Math.atan2(x - k.x, z - k.z)
  }
  return { abstand, umweg, ausweg, strecke, grundriss, fahrbahn, einrichten, grund, fahren, trifft: (p) => trifft(p) || fest(p), kamera, karte, spur }
})()
