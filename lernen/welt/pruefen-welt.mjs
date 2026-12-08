// Prüft eine Lernwelt auf Lösbarkeit und Vollständigkeit, bevor sie veröffentlicht wird.
// Aufruf:  node lernen/welt/pruefen-welt.mjs lernen/spur-des-kohlenstoffs   (Ordner oder welt.js)
//          node lernen/welt/pruefen-welt.mjs                                  (alle Ordner mit welt.js)
// Geprüft wird u. a.: Jeder Ort ist vom Start aus erreichbar, das Finale ist erreichbar, jede Fähigkeit wird
// irgendwo gebraucht, Sperren nennen nur vorhandene Fähigkeiten, Aufgaben sind vollständig.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const lernen = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function weltLaden(datei) {
  const fenster = {}
  vm.runInNewContext(readFileSync(datei, 'utf8'), { window: fenster }, { filename: datei })
  if (!fenster.LERNWELT) throw new Error('window.LERNWELT fehlt')
  return fenster.LERNWELT
}

function pruefe(W) {
  const fehler = []
  const warnungen = []
  const orte = W.orte || []
  const ortIds = new Set()
  for (const o of orte) {
    if (ortIds.has(o.id)) fehler.push(`Ort-ID doppelt: ${o.id}`)
    ortIds.add(o.id)
    if (!Array.isArray(o.pos) || o.pos.length !== 2) fehler.push(`${o.id}: pos fehlt`)
    if (!o.schritte?.length) fehler.push(`${o.id}: keine Schritte`)
  }
  if (orte.length > 30) fehler.push('Mehr als 30 Orte – der Fortschrittscode reicht nicht.')
  for (const k of ['id', 'kurz', 'titel', 'leitfrage']) if (!W[k]) fehler.push(`Angabe fehlt: ${k}`)
  if (W.kurz && !/^[A-Z]+$/.test(W.kurz)) fehler.push('kurz: nur Großbuchstaben A–Z')

  const faehig = new Map((W.faehigkeiten || []).map((f) => [f.id, f]))
  const gebraucht = new Set()
  const bekannt = (f, wo) => {
    if (!faehig.has(f)) fehler.push(`${wo}: unbekannte Fähigkeit „${f}“`)
    gebraucht.add(f)
  }
  for (const o of orte) {
    for (const f of o.braucht || []) bekannt(f, o.id + '.braucht')
    for (const f of o.gibt || []) if (!faehig.has(f)) fehler.push(`${o.id}.gibt: unbekannte Fähigkeit „${f}“`)
  }
  for (const [a, z] of W.karte?.wege || []) for (const x of [a, z]) if (!ortIds.has(x)) fehler.push(`Weg zu unbekanntem Ort: ${x}`)

  // Aufgaben
  const tagebuchSchluessel = new Set()
  orte.forEach((o) => o.schritte?.forEach((s, i) => s.typ === 'tagebuch' && tagebuchSchluessel.add(`${o.id}:${i}`)))
  for (const o of orte) {
    o.schritte?.forEach((s, i) => {
      const wo = `${o.id}, Schritt ${i + 1} (${s.typ})`
      for (const f of s.braucht || []) bekannt(f, wo)
      switch (s.typ) {
        case 'text':
          break
        case 'auswahl': {
          const r = (s.optionen || []).filter((x) => x.richtig).length
          if (!s.mehrere && r !== 1) fehler.push(`${wo}: genau eine richtige Antwort nötig, gefunden ${r}`)
          if (s.mehrere && r < 1) fehler.push(`${wo}: mindestens eine richtige Antwort nötig`)
          if (!s.mehrere) for (const x of s.optionen || []) if (!x.richtig && !x.erklaerung) warnungen.push(`${wo}: falsche Antwort ohne Erklärung: „${x.text.slice(0, 40)}“`)
          break
        }
        case 'zahl':
          if (typeof s.antwort !== 'number') fehler.push(`${wo}: antwort muss eine Zahl sein`)
          break
        case 'code':
          if (!s.antwort) fehler.push(`${wo}: antwort fehlt`)
          break
        case 'reihenfolge':
          if ((s.elemente || []).length < 3) fehler.push(`${wo}: mindestens drei Elemente`)
          break
        case 'zuordnung':
          for (const e of s.elemente || []) if (!(e.loesung >= 0 && e.loesung < (s.kategorien || []).length)) fehler.push(`${wo}: Lösung außerhalb der Kategorien bei „${e.text}“`)
          for (let k = 0; k < (s.kategorien || []).length; k++) if (!(s.elemente || []).some((e) => e.loesung === k)) warnungen.push(`${wo}: Kategorie „${s.kategorien[k]}“ wird nie gebraucht`)
          break
        case 'streit':
          for (const z of s.zuege || []) {
            const r = z.optionen.filter((x) => x.richtig)
            if (r.length !== 1) fehler.push(`${wo}: jeder Zug braucht genau ein richtiges Argument`)
            for (const x of z.optionen) for (const f of x.braucht || []) bekannt(f, wo)
          }
          break
        case 'labor':
          if (!existsSync(join(lernen, s.angebot || '-', 'index.html'))) fehler.push(`${wo}: Lernangebot lernen/${s.angebot}/ fehlt`)
          break
        case 'begruendung':
          if (!s.musterloesung) fehler.push(`${wo}: musterloesung fehlt`)
          if (!s.frage) fehler.push(`${wo}: frage fehlt`)
          break
        case 'tagebuch':
          if (s.zeige && !tagebuchSchluessel.has(s.zeige)) fehler.push(`${wo}: zeige verweist auf keinen Tagebuch-Schritt (${s.zeige})`)
          break
        default:
          fehler.push(`${wo}: unbekannter Aufgabentyp`)
      }
    })
  }

  // Erreichbarkeit: Orte in beliebiger Reihenfolge erledigen, solange die Sperren es zulassen
  const hat = new Set()
  const erledigt = new Set()
  let weiter = true
  while (weiter) {
    weiter = false
    for (const o of orte) {
      if (erledigt.has(o.id) || !(o.braucht || []).every((f) => hat.has(f))) continue
      // ein Ort ist nur abschließbar, wenn auch seine Streit-Argumente mit „braucht“ zugänglich sind
      const argumente = o.schritte.flatMap((s) => (s.typ === 'streit' ? s.zuege.flatMap((z) => z.optionen.filter((x) => x.richtig).flatMap((x) => x.braucht || [])) : []))
      if (!argumente.every((f) => hat.has(f))) continue
      erledigt.add(o.id)
      for (const f of o.gibt || []) hat.add(f)
      weiter = true
    }
  }
  for (const o of orte) if (!erledigt.has(o.id)) fehler.push(`Nicht erreichbar: ${o.name} (braucht ${(o.braucht || []).join(', ')})`)
  const finale = orte.filter((o) => o.art === 'finale')
  if (finale.length !== 1) fehler.push(`Genau ein Finale nötig, gefunden ${finale.length}`)

  for (const [id, f] of faehig) {
    const vergeben = orte.some((o) => (o.gibt || []).includes(id))
    if (!vergeben) fehler.push(`Fähigkeit wird nirgends vergeben: ${f.name}`)
    if (!f.abzeichen && !gebraucht.has(id)) fehler.push(`Fähigkeit wird nirgends gebraucht (Regel 2 im Konzept): ${f.name}`)
  }
  return { fehler, warnungen }
}

let ziele = process.argv.slice(2)
if (!ziele.length) ziele = readdirSync(lernen).filter((d) => existsSync(join(lernen, d, 'welt.js'))).map((d) => join(lernen, d))
let probleme = 0
for (const z of ziele) {
  const datei = statSync(z).isDirectory() ? join(z, 'welt.js') : z
  let ergebnis
  try {
    ergebnis = pruefe(weltLaden(datei))
  } catch (e) {
    ergebnis = { fehler: [String(e.message || e)], warnungen: [] }
  }
  console.log(`\n${datei}`)
  for (const f of ergebnis.fehler) console.log('  FEHLER   ' + f)
  for (const w of ergebnis.warnungen) console.log('  Hinweis  ' + w)
  probleme += ergebnis.fehler.length
}
console.log(probleme ? `\n${probleme} Fehler gefunden.` : '\nKeine Fehler gefunden – die Welt ist lösbar.')
process.exit(probleme ? 1 : 0)
