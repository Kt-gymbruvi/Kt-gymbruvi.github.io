# Körpererkennung

Unveränderte Dateien von Google MediaPipe, Lizenz Apache 2.0 (https://www.apache.org/licenses/LICENSE-2.0):

- `vision_bundle.js`, `vision_wasm_internal.js`, `vision_wasm_internal.wasm`: npm-Paket `@mediapipe/tasks-vision`, Version 0.10.35 (`vision_bundle.mjs` umbenannt, Verweis auf die Quelltextkarte entfernt)
- `koerper_lite.bin`: Modell `pose_landmarker_lite.task` (float16), umbenannt

**Nicht ungeprüft aktualisieren.** Version 1.5.0 enthält einen Nutzungszähler, der an `odml.pa.googleapis.com` sendet.
In 0.10.35 kommt diese Adresse nicht vor. Zusätzlich verbietet die Seite per Content-Security-Policy jede Verbindung zu fremden Servern.
Nach einer Aktualisierung: `grep -o "https://[a-zA-Z0-9./_-]*" vision_bundle.js`
