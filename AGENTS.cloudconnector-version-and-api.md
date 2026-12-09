# AGENTS.md

## Verplichte start van iedere ontwikkelsessie
1. Lees dit volledige AGENTS.md.
2. Lees de Kardex-rulesets en technische documentatie die relevant zijn voor de taak (zie hieronder).
3. Raadpleeg `DEVELOPMENT_LOG.md` als het bestaat en eerdere besluiten of afspraken relevant zijn voor de taak.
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

## Kardex-rulesets per tool

- **Codex** leest via dit bestand de gedeelde rulesets in `.codex/`. Raadpleeg `01-kardex-domein.md` bij werk aan domeingedrag en `02-kardex-toepassing.md` bij werk aan de applicatie. Lees beide wanneer de taak beide raakt.
- **Claude Code** gebruikt `.claude/rules/kardex.md` als verwijzing naar dezelfde rulesets.
- **Cursor** gebruikt `.cursor/rules/kardex.mdc` als verwijzing naar dezelfde rulesets.
- Voor projectafspraken en de teststrategie geldt de actuele tekst van `AGENTS.md`. Raadpleeg `running/00-lees-dit-eerst.md` om de technische documentatie voor de taak te vinden.

## Branchwerkwijze

- Maak voor elke nieuwe, zelfstandige wijziging een eigen branch met een korte, beschrijvende naam, bijvoorbeeld `feature/krattenkaart`. Gebruik voor vervolgwerk aan dezelfde wijziging de bestaande branch.
- Gebruik `origin/main` als basis voor zelfstandig werk. Bouw alleen voort op een andere branch als de wijziging daarvan afhankelijk is.
- Maak commits op de featurebranch. Laat bestaande lokale commits en wijzigingen van ander werk intact.
- Als de gebruiker vraagt een wijziging te pushen zonder een doelbranch te noemen, push dan de featurebranch van die wijziging naar dezelfde branchnaam op GitHub. Een goedkeuring om te pushen geeft toestemming voor die push.
- Open alleen een pull request op verzoek. Merge naar `main` of push `main` alleen als de gebruiker die stap expliciet vraagt. Een verzoek om naar `main` te pushen geeft ook toestemming om de bedoelde wijziging eerst in `main` op te nemen.

## Verplichte afronding van iedere wijziging
1. Voer alleen direct relevante tests en waar nodig lichte syntax-/configuratiecontroles uit volgens de teststrategie hieronder. Respecteer een expliciete instructie om geen tests uit te voeren.
2. Werk DEVELOPMENT_LOG.md alleen bij wanneer belangrijke informatie moet worden vastgelegd. Vermeld dan waar relevant:
   - Datum
   - Uitgevoerde wijziging
   - Gewijzigde bestanden
   - Testresultaten
   - Commit-ID indien beschikbaar
   - Openstaande punten
3. Commit code en logboek samen.
4. Documenteer mislukte wijzigingen en eventuele rollback.

## Teststrategie voor alle verdere ontwikkelopdrachten

- Voer tijdens normale ontwikkeling alleen tests uit die direct betrekking hebben op de gewijzigde functionaliteit.
- Start niet automatisch de volledige backend-, frontend- of Python-testsuites en herhaal geen tests die niet relevant zijn voor de wijziging.
- Voer waar nodig lichte syntax- en configuratiecontroles uit.
- Houd testuitvoer en rapportages kort: vermeld alleen relevante resultaten en eventuele fouten.
- Voer de complete regressiesuite uitsluitend uit na een expliciet verzoek van de gebruiker, bijvoorbeeld: "Voer een volledige controle van alle functionaliteit uit."
- Bij ingrijpende of beveiligingskritische wijzigingen mag je een volledige controle adviseren, maar voer deze niet automatisch uit.
- Verberg testfouten niet en presenteer niet-uitgevoerde tests nooit als geslaagd. Vermeld duidelijk welke controles niet zijn uitgevoerd.
- Een expliciete instructie om geen tests uit te voeren heeft voorrang op de algemene afrondingsprocedure.

## Projectafspraken
- GitHub is de bron van waarheid.
- Bewaar nooit wachtwoorden, tokens of private keys in Git.
- Deployments alleen gecontroleerd en met rollback.
- Vraag toestemming voor productie-impact.
- Geef prioriteit aan een werkende interne demo.
- Gebruik de bestaande architectuur waar mogelijk.
