# AGENTS.md — JSPM9 (Cloud Connector 9 testpagina)

Dit bestand stuurt Codex (en andere agents) in deze repository.  
De oorspronkelijke werkwijze uit **CloudConnector Version and API** staat gekopieerd in
`AGENTS.cloudconnector-version-and-api.md`. Gebruik die als referentie voor de gedeelde
branch-/test-/afrondingsdiscipline. Productcontext voor *deze* testpagina staat in
`.codex/01-jspm9-testpagina.md`.

## Verplichte start van iedere ontwikkelsessie
1. Lees dit volledige `AGENTS.md`.
2. Lees `.codex/01-jspm9-testpagina.md` voor product- en technische context van deze testpagina.
3. Raadpleeg `README.md` en, indien aanwezig, `DEVELOPMENT_LOG.md` wanneer eerdere besluiten relevant zijn.
4. Controleer git status en de laatste commits.
5. Controleer relevante broncode voordat je wijzigingen maakt.
6. Vat de actuele situatie en eerstvolgende taak kort samen.
7. Maak vóór de eerste wijziging een featurebranch volgens de branchwerkwijze hieronder.

Lees de relevante instructies en projectcontext eenmaal per sessie; herhaal
niet de volledige startprocedure bij ieder vervolgverzoek. Lees daarna alleen
gericht opnieuw als informatie ontbreekt, onzeker is of de relevante context is
gewijzigd (bijvoorbeeld na een branch- of worktreewissel).

Werk logboeken en andere Markdown-documentatie niet bij voor ieder verzoek of
iedere kleine wijziging. Leg alleen belangrijke functionele wijzigingen,
architectuur-/beveiligingsbeslissingen, uitrol-/herstelafspraken en relevante
openstaande punten vast wanneer dat nuttig is voor volgende sessies. Vermijd
dubbele verslaglegging en onnodige documentatiewijzigingen.

## Codex-rulesets in dit project

- **Codex** leest via dit bestand de gedeelde context in `.codex/`.
  - `.codex/01-jspm9-testpagina.md` — domein, licentie, WebSocket, printer-info, job tracking, bestandskaart.
- **Cursor** mag dezelfde bestanden gebruiken; projectafspraken blijven in `AGENTS.md`.
- Voor licentie-*server*-gedrag (API-sleutels, token, IIS, admin) raadpleeg desnoods
  `AGENTS.cloudconnector-version-and-api.md` en de bronrepo *CloudConnector Version and API*
  (`running/00-lees-dit-eerst.md`). Dit repo is de **client/testpagina**, niet de licentieserver.

## Branchwerkwijze

- Maak voor elke nieuwe, zelfstandige wijziging een eigen branch met een korte, beschrijvende naam, bijvoorbeeld `feature/spooler-only-ui`. Gebruik voor vervolgwerk aan dezelfde wijziging de bestaande branch.
- Gebruik `origin/main` als basis voor zelfstandig werk. Bouw alleen voort op een andere branch als de wijziging daarvan afhankelijk is.
- Maak commits op de featurebranch. Laat bestaande lokale commits en wijzigingen van ander werk intact.
- Als de gebruiker vraagt een wijziging te pushen zonder een doelbranch te noemen, push dan de featurebranch van die wijziging naar dezelfde branchnaam op GitHub. Een goedkeuring om te pushen geeft toestemming voor die push.
- Open alleen een pull request op verzoek. Merge naar `main` of push `main` alleen als de gebruiker die stap expliciet vraagt. Een verzoek om naar `main` te pushen geeft ook toestemming om de bedoelde wijziging eerst in `main` op te nemen.
- Force-push naar `main` alleen na expliciete opdracht (bijvoorbeeld history herschrijven om geheimen te verwijderen).

## Verplichte afronding van iedere wijziging
1. Voer alleen direct relevante controles uit volgens de teststrategie hieronder. Respecteer een expliciete instructie om geen tests uit te voeren.
2. Werk `DEVELOPMENT_LOG.md` alleen bij wanneer belangrijke informatie moet worden vastgelegd. Vermeld dan waar relevant:
   - Datum
   - Uitgevoerde wijziging
   - Gewijzigde bestanden
   - Testresultaten
   - Commit-ID indien beschikbaar
   - Openstaande punten
3. Commit code en logboek samen wanneer er gecommit wordt.
4. Documenteer mislukte wijzigingen en eventuele rollback.

## Teststrategie voor alle verdere ontwikkelopdrachten

- Dit is een **statische browser-testharnas**-pagina (geen backend-suite). Controles zijn vooral handmatig in de browser + Client App.
- Voer tijdens normale ontwikkeling alleen controles uit die direct betrekking hebben op de gewijzigde functionaliteit (bijvoorbeeld één toolbar-knop, één statuspad).
- Start niet automatisch een volledige regressie van alle print-/USB-/TCP-/BT-/IPP-kaarten.
- Houd rapportages kort: vermeld alleen relevante resultaten en eventuele fouten.
- Voer een complete handmatige regressie uitsluitend uit na een expliciet verzoek van de gebruiker.
- Bij ingrijpende of beveiligingskritische wijzigingen (licentie, secrets, force-push) mag je een volledige controle adviseren, maar voer deze niet automatisch uit.
- Verberg fouten niet en presenteer niet-uitgevoerde controles nooit als geslaagd.
- Een expliciete instructie om geen tests uit te voeren heeft voorrang op de algemene afrondingsprocedure.

### Minimale smoke-check bij relevante wijzigingen
1. Open `layout.html` via Live Server (niet `file://`).
2. Socketstatus wordt `connected` en `Client v…` toont de Client App-versie.
3. Licentie: console `License:` met `is_license_valid: true` (geen `denied` / `invalid signature`).
4. Bij printer-info-wijzigingen: één Basic (spooler) en/of Extended-knop controleren.
5. Bij print-/job-wijzigingen: Job track test of labelprint-pad controleren.

## Projectafspraken
- GitHub (`BryanAltec/JSPM9`) is de bron van waarheid voor deze testpagina.
- Bewaar nooit API-sleutels, tokens of private keys in Git.
  - Echte sleutel alleen in `JS/cc-license-config.js` (**gitignored**).
  - Template: `JS/cc-license-config.example.js`.
- Deployments van productie-licentieservers horen **niet** in dit repo; vraag toestemming bij productie-impact elders.
- Geef prioriteit aan een werkende lokale testpagina tegen de geïnstalleerde Cloud Connector Client App.
- Gebruik de bestaande architectuur (vanilla JS + `layout.html` + `JS/cc-*.js`) waar mogelijk; introduceer geen framework zonder verzoek.
- Houd `JS/JSPrintManager9.js` in sync met de client major/minor die getest wordt (nu bibliotheek **9.0.3**).
