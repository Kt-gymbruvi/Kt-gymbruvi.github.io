// Leiste „‹ Lernangebote“ oben in jedem übernommenen Lernangebot (Stil der Tafel: hell, Haarlinie, Systemschrift).
// Die Artefakte laden gemeinsam/tokens.css nicht; deshalb stehen die Farben hier als Werte –
// sie entsprechen --seite, --verweis, --haarlinie, --schwebe und --fokus aus gemeinsam/tokens.css.
// Alle Regeln mit !important, damit das CSS des Artefakts die Leiste nicht verändert.
//
// Aufruf ohne Argumente erneuert die Leiste in allen lernen/<ordner>/index.html:
//   node lernen/werkzeug/leiste.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const STIL =
  '.lernangebot-leiste{all:initial!important;display:flex!important;align-items:center!important;box-sizing:border-box!important;width:100%!important;min-height:44px!important;padding:0 8px!important;background:#eef2f7!important;border-bottom:1px solid rgba(10,45,83,.1)!important;font:500 16px/1.3 -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,"Segoe UI Variable Text","Segoe UI",Roboto,Arial,sans-serif!important;letter-spacing:-.01em!important}' +
  '.lernangebot-leiste a{all:initial!important;display:inline-flex!important;align-items:center!important;gap:2px!important;box-sizing:border-box!important;min-height:36px!important;padding:0 12px 0 6px!important;border-radius:999px!important;color:#0f6f8f!important;font:inherit!important;cursor:pointer!important}' +
  '.lernangebot-leiste a:hover{background:rgba(10,45,83,.07)!important}' +
  '.lernangebot-leiste a:focus-visible{outline:3px solid #0f7f6c!important;outline-offset:2px!important}' +
  '.lernangebot-leiste svg{display:block!important;width:20px!important;height:20px!important;flex:none!important}' +
  '@media (prefers-color-scheme:dark){.lernangebot-leiste{background:#061a33!important;border-bottom-color:rgba(255,255,255,.1)!important}.lernangebot-leiste a{color:#6fd3bf!important}.lernangebot-leiste a:hover{background:rgba(255,255,255,.08)!important}.lernangebot-leiste a:focus-visible{outline-color:#6fd3bf!important}}' +
  '@media print{.lernangebot-leiste{display:none!important}}'

const PFEIL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>'

// Mit „?blatt“ in der Adresse (Lernangebot als Blatt über der Schülerseite von Mitmachen in Lehrraum) bleibt die
// Leiste weg – dort führt „‹ Zurück zum Blatt“ zurück, ein Weg zur Lernübersicht wäre eine Sackgasse.
const BLATT = `<script>if(/[?&]blatt(=|&|$)/.test(location.search))document.currentScript.parentNode.style.setProperty('display','none','important')</script>`

// Rückweg zur Tafel: Mit „?tafel=frei“ bzw. „?tafel=<Kennung der Klasse>“ (aus der Tafel geöffnet, wie bei Quizzo und
// Klassenfunk) wird der erste Verweis „../“ (Leiste oder eigene Kopfzeile) zu „‹ Tafel“. Er schließt den Tab – die
// Tafel ist dahinter noch offen; geht das nicht, öffnet er die Tafel in diesem Tab. Die Adresse der Tafel wird nur aus
// „frei“ oder einer Hex-Kennung gebaut – nie eine Adresse übernehmen.
export const RUECKWEG =
  '<script data-rueckweg>(function(){var m=/[?&]tafel=(frei|[0-9a-f]{8,64})(&|$)/.exec(location.search);if(!m)return;' +
  "var z='/Lehrraum/#/tafel'+(m[1]==='frei'?'':'?klasse='+m[1]);" +
  "function los(){var a=document.querySelector('a[href=\"../\"]');if(!a)return;a.href=z;a.setAttribute('aria-label','Zurück zur Tafel');" +
  'var w=document.createTreeWalker(a,4),t;while((t=w.nextNode()))t.nodeValue=t.nodeValue.replace(/Lernangebote/,\'Tafel\');' +
  "a.addEventListener('click',function(e){e.preventDefault();window.close();setTimeout(function(){location.href=z},300)})}" +
  "document.readyState==='loading'?document.addEventListener('DOMContentLoaded',los):los()})()</script>"

export const LEISTE =
  `<nav class="lernangebot-leiste" aria-label="Zurück"><style>${STIL}</style>${BLATT}<a href="../">${PFEIL}Lernangebote</a>${RUECKWEG}</nav>\n`

const ALT = /<nav class="lernangebot-leiste"[\s\S]*?<\/nav>\n?/
const ALT_WEG = /<script data-rueckweg>[\s\S]*?<\/script>\n?/

/** Setzt die Leiste direkt nach <body> ein bzw. ersetzt eine vorhandene. */
export function mitLeiste(html) {
  if (ALT.test(html)) return html.replace(ALT, () => LEISTE)
  return html.replace(/<body([^>]*)>\s*/i, (m) => m + LEISTE)
}

/** Seiten mit eigener Kopfzeile (ohne Leiste): nur den Rückweg zur Tafel vor </body> einsetzen bzw. erneuern */
export function mitRueckweg(html) {
  if (ALT_WEG.test(html)) return html.replace(ALT_WEG, () => RUECKWEG + '\n')
  if (!/<a [^>]*href="\.\.\/"/.test(html)) return html
  return html.replace(/<\/body>/i, () => RUECKWEG + '\n</body>')
}

// Direkt aufgerufen: in allen Lernangeboten erneuern
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const lernen = join(dirname(fileURLToPath(import.meta.url)), '..')
  let anzahl = 0
  for (const ordner of readdirSync(lernen, { withFileTypes: true })) {
    const datei = join(lernen, ordner.name, 'index.html')
    if (!ordner.isDirectory() || !existsSync(datei)) continue
    const html = readFileSync(datei, 'utf8')
    if (html.includes('../weiterleitung.js')) continue // umgezogen auf die Lernseite
    // ohne Leiste (eigene Kopfzeile wie bei den Herzfrequenz-Zonen): nur der Rückweg zur Tafel
    const neu = ALT.test(html) ? mitLeiste(html) : mitRueckweg(html)
    if (neu !== html) {
      writeFileSync(datei, neu)
      anzahl++
    }
  }
  console.log(`Leiste bzw. Rückweg in ${anzahl} Lernangeboten erneuert.`)
}
