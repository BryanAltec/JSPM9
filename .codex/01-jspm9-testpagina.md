# JSPM9 — Cloud Connector 9 testpagina (Codex-context)

Lees eerst `AGENTS.md` voor werkwijze, branches en tests. Dit bestand is de **product- en technische context** voor Codex in deze repository.

Laatst bijgewerkt: 9 december 2026.

## Wat dit is

Een **browser-testharnas** voor **Altec Cloud Connector 9** (white-label van Neodynamic JSPrintManager).  
Doel: client-connectie, licentie, printer discovery, printjobs en nieuwe Client App-/JS-bibliotheekfuncties handmatig verifiëren.

- UI: `layout.html` (Live Server / lokale HTTP, **niet** `file://`).
- JS-bibliotheek: `JS/JSPrintManager9.js` (**v9.0.3**).
- Client App: Cloud Connector / JSPrintManager op de pc van de tester, WebSocket **`wss://localhost:29503`**.
- Dit repo is **geen** licentieserver. De licentie-URL wijst naar `https://altec-connect.nl/license/v9/`. Servergedrag, admin, token en IIS staan in de repo *CloudConnector Version and API* (zie gekopieerde `AGENTS.cloudconnector-version-and-api.md` en daar `running/00-lees-dit-eerst.md`).

## Geteste clientbuilds

| Client build | Focus op deze pagina |
| --- | --- |
| **9.0.26.621** | Eerste Cloud Connector 9-testpagina |
| **9.0.26.1005** | Licentie via API-sleutel / headers; `origin` + `lv`; license token-headers |
| **9.0.26.1025** | Snellere/betere printer-info (geen WMI Extended op Windows), spooler-only, fast lane, job `outcome` |

Bibliotheek op de pagina: **JSPrintManager 9.0.3** (`clientAppVersion` komt van de Client App, niet van het JS-bestand alleen).

## Verplichte connectie / licentie (webpage)

Zet **geen** `timestamp` op `license_url` — JSPrintManager voegt die toe.

Werkend patroon op deze pagina:

```javascript
JSPM.JSPrintManager.auto_reconnect = true;
JSPM.JSPrintManager.license_url = "https://altec-connect.nl/license/v9/";
JSPM.JSPrintManager.license_authorization_header = "";
JSPM.JSPrintManager.license_custom_headers = "X-Api-Key: " + apiKey;
JSPM.JSPrintManager.start(true, "localhost", 29503);
```

Implementatie: `JS/cc-printer-list.js` + sleutel uit `JS/cc-license-config.js` (`window.CC_LICENSE.apiKey`).

### Auth-regels (server)

De server accepteert dezelfde sleutel via:

1. `Authorization: Bearer {key}` (`license_authorization_header`)
2. `X-Api-Key: {key}` (`license_custom_headers`) — **gebruikt op deze pagina**
3. `?key=` / `?api_key=` (vooral oudere JSPM 6/7)

Als **twee** methoden aanwezig zijn met **verschillende** waarden → body `denied`.  
Lege `license_authorization_header` houden als je alleen `X-Api-Key` gebruikt.

### Verwacht succesantwoord

- Body (text/plain): `owner|sha256` (geen extra newline-eisen aan de webpage; server levert plain text).
- Client **9.0.26+** verwacht ook response headers (webpage zet die **niet**):
  - `X-JSPM-License-Token`
  - `X-JSPM-License-TTL`
  - `X-JSPM-License-Grace`

### Belangrijke License-log velden (Client App → console `License:`)

| Log / veld | Betekenis |
| --- | --- |
| `Response Data: denied` | Body is weigering (ongeldige/uitgezette sleutel, versie niet toegestaan, conflicterende auth, …) |
| `Response Data: owner\|hash` | Body OK |
| `token: no` | Geen `X-JSPM-License-Token` in het antwoord (of niet gelezen) — **niet** “Authorization niet verzonden” |
| `token: yes` + TTL/grace | Token-headers ontvangen |
| `License info too short!` | Vaak body `denied` (te kort om een licentie te zijn) |
| `License token: invalid signature` | Body/token aanwezig, maar tokenhandtekening faalt — meestal server/token-opslag (afgekapt token), niet de webpage |

Oudere JSPrintManager **9.0.1**-JS stuurde bij `start()` soms geen `customHeaders`. Deze repo gebruikt **9.0.3**, die `customHeaders` in `_sendLicense` meekoppelt.

## WebSocket-statussen

Afgehandeld in `JS/cc-js-status.js` (`jspmWSStatus`), aangeroepen vanuit `onStatusChanged` → `getPrinterList()` (alleen bij Open doorgaan met printers).

| `JSPM.WSStatus` | Betekenis |
| --- | --- |
| `Open` | Verbonden; printerlijst / fast lane starten |
| `Closed` | Gesloten / connector niet bereikbaar |
| `Blocked` | Site geblokkeerd in Client App |
| `WaitingForUserResponse` | Wacht op gebruiker in de app |
| `NotInstalled` | Niet geïnstalleerd / niet gestart |
| `CertificateError` | TLS/certificaatfout op wss |
| `ConnectionError` | Generieke netwerkfout |
| `SslModeMismatch` | Page `start(true)` (wss) vs Client App SSL uit (of omgekeerd) — faalt snel i.p.v. ~30s hang |

UI: `#socketStatus` + `#clientAppVersion` (`JSPM.JSPrintManager.clientAppVersion`).

## Fast lane (9.0.3)

Na Open: `JSPM.JSPrintManager.startFastLane(true, 'localhost', 29503)` in `ensureFastLane()` (`cc-printer-list.js`).

- Tweede WebSocket voor read-only queries (`getPrinters`, `getPrintersInfo`) zodat die niet achter printjobs blijven hangen.
- Aanroepen met `fast_lane: true` waar van toepassing.

## Printer info

Bestand: `JS/cc-printers-info.js`.  
API-signatuur 9.0.3:

```text
getPrintersInfo(detail_level, printer_name, printer_icon, extended_attributes?, fast_lane?, spooler_only?)
```

### Knoppen / functies

| UI | Functie | Opties |
| --- | --- | --- |
| Basic (spooler) | `fetchPrinterInfoBasic` | Basic + `fast_lane` + **`spooler_only: true`** |
| Basic (full) | `fetchPrinterInfoBasicFull` | Basic + fast_lane, spooler_only false |
| Extended (timed) | `fetchPrinterInfoExtended` | Extended + fast_lane, **geen** spooler_only |
| Extended all (timed) | `fetchPrinterInfoExtendedAll` | Extended, lege printernaam = alle printers, timed |
| Spooler picker | `fetchPrinterInfoSpoolerPicker` | Basic + spooler_only, alle printers |
| SSL mismatch test | `testSslModeMismatch` | Uitleg + probe |
| Job track test | `testJobTracking` | Zie job tracking |

Resultaten in `#printerInfoResult` (JSON + timingheader).

### spooler_only

- Alleen zinvol bij **Basic**.
- Antwoord uit Windows-spooler **zonder** per-driver contact.
- Offline/slapende printers laten de request niet vastlopen.
- Gebruik voor pickers; daarna full/Extended voor de gekozen printer.
- Extended: `spooler_only: false`, wel `fast_lane: true`.

### Extended op Windows (9.0.26.1025+)

Extended leunt niet meer op zware WMI per queue zoals vroeger; timing-knoppen meten totale duur (één printer of alle).

Eerdere clientfouten zoals `CoInitialize is niet aangeroepen` hoorden bij Extended/COM op de Client App; Basic bleef vaak werken.

## Job tracking (accurate tracking)

Bestand: `JS/cc-job-tracking.js`.

- Jobs worden gevolgd vanaf spooleraanmaak.
- Jobs die de queue verlaten zonder print → `onError`.
- Eindstatus kan `outcome` bevatten: `printed` | `failed` | `unconfirmed`.
- `outcome` kan al in **`onUpdated`** verschijnen (niet alleen `onFinished`).

Test: printer selecteren → **Job track test** → console + resultaatbox.

## Overige kaarten in layout.html

Bestaande flows (niet allemaal 9.0.3-nieuw), laten staan tenzij gevraagd:

| Kaart | Script |
| --- | --- |
| Label print | `cc-print.js` |
| USB bidi | `cc-usb.js` |
| TCP | `cc-tcp.js` |
| Bluetooth | `cc-bt.js` |
| IPP | `cc-ipp.js` |

## Bestandskaart

| Pad | Rol |
| --- | --- |
| `layout.html` | UI, toolbar, script-includes |
| `JS/JSPrintManager9.js` | Vendored JSPM **9.0.3** |
| `JS/cc-license-config.js` | Lokale API-sleutel (**gitignored**) |
| `JS/cc-license-config.example.js` | Template zonder geheim |
| `JS/cc-printer-list.js` | start, license, fast lane, printer-/USB-lijst |
| `JS/cc-printers-info.js` | printer info, timing, SSL-probe |
| `JS/cc-job-tracking.js` | job outcome-test |
| `JS/cc-js-status.js` | WSStatus → UI/overlay |
| `JS/cc-print.js` / `cc-usb.js` / `cc-tcp.js` / `cc-bt.js` / `cc-ipp.js` | Device/print flows |
| `README.md` | Korte gebruikersdocumentatie |
| `AGENTS.md` | Agent-werkwijze (dit project) |
| `AGENTS.cloudconnector-version-and-api.md` | Gekopieerde bron-AGENTS uit licentierepo |
| `.codex/01-jspm9-testpagina.md` | Dit bestand |

## Secrets / git

- Nooit echte `cc_…` sleutels committen.
- `.gitignore` bevat `JS/cc-license-config.js` en `node_modules/`.
- History is ooit herschreven (force-push clean `main`) nadat een sleutel in een vroege commit stond; bij lek altijd **roteren**.

## Lokaal starten

1. Cloud Connector Client App draait (poort 29503, SSL aan als page `start(true)` gebruikt).
2. `JS/cc-license-config.js` aanwezig met geldige `apiKey`.
3. Live Server (of andere lokale HTTP) op `layout.html`.
4. Hard-refresh na JS-wijzigingen.

## Bekende valkuilen

1. **Browser-fetch naar license URL** faalt op CORS — de Client App haalt de licentie op, niet de browser. Debug via console-object `License:`, niet via page-`fetch`.
2. **`token: no` ≠ “Authorization niet gestuurd”** — het gaat om response-header `X-JSPM-License-Token`.
3. **`invalid signature`** → token op de licentieserver (vaak afgekapt bij opslaan); fix in *CloudConnector Version and API*, niet in deze testpagina.
4. **`start()` + alleen X-Api-Key**: leeg Bearer-veld houden; conflicterende tweede methode → `denied`.
5. Extended + Large icons / oude WMI-paden konden Client App-crashes geven; timing-tests gebruiken `PrinterIcon.None` en fast lane.

## Open / onderhoud

- Houd `JSPrintManager9.js` gelijk aan de geteste clientgeneratie (`npm install jsprintmanager@…` en vervang het vendored bestand).
- Werk dit Codex-bestand bij bij nieuwe toolbar-tests, statuscodes of licentie-contractwijzigingen.
- Geen klantgeheimen, ruwe productiesleutels of tokens in Markdown zetten.
