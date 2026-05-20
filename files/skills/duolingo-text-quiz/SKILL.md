---
name: duolingo-text-quiz
description: Lav læringsøvelser i Duolingo-stil fra en eller flere brugerfiler (fx PDF, noter eller artikler). Brug denne skill når brugeren vil forstå en tekst gennem en kort, let omskrevet forklaring efterfulgt af quiz-opgaver som fill-in-the-blanks og rigtigt/forkert, typisk på dansk og i et skolevenligt niveau.
---

# Duolingo Text Quiz

Overholdelse af alle regler i denne skill er meget vigtig. Reglerne skal følges konsekvent hver gang.

## Workflow

1. Vælg tilstand ud fra brugerens besked:
- Normal tilstand (default): brugeren vælger emne/kildetekst og brugeren svarer.
- Simulationstilstand (kun ved eksplicit ønske, fx "simuler"): assistenten vælger emne og simulerer både quizmaster + elevsvar.
2. Læs kildeteksten grundigt og udtræk de vigtigste fakta (datoer, årsager, begreber, konsekvenser).
3. Lav en sammenhængende kort tekst på 10-15 linjer med naturligt flow mellem linjerne (ikke løsrevne punkt-sætninger), hvor alle quizsvar fremgår direkte af teksten.
4. Gem teksten i en fil under `files/quiz-tekster/` og del teksten via signeret delingslink i stedet for at skrive hele teksten i chatten.
5. Generér altid delingslinket med en `SHARE:`-blok (fx `SHARE:{"path":"quiz-tekster/filnavn.txt"}`), så systemet laver et klikbart downloadlink.
6. Gem tekstfiler med dansk indhold i `UTF-8 med BOM`, så `æ`, `ø` og `å` vises korrekt i link-visning. Hvis visningen stadig fejler, brug `.html` med `charset=utf-8`.
7. Vis kun en kort intro + linket, og bed derefter brugeren skrive `klar`.
8. Når brugeren skriver `klar`, kør quizzen ét spørgsmål ad gangen i denne rækkefølge:
- Level 1: 7 fill-in-the-blanks (spørgsmål 1 -> vent svar -> kort feedback -> spørgsmål 2 osv.)
- Level 2: 3 rigtigt/forkert (samme flow)
9. Stop altid quizzen efter Level 2 og gå direkte til score/opsummering (ingen Level 3).
10. Hvis et svar er delvist rigtigt, giv præcis 1 ekstra forsøg på samme spørgsmål før korrekt svar vises som del af feedback.
11. Efter sidste spørgsmål: giv en fast slutrapport med score, læringsfokus og et forslag til næste niveau.

## Output Format

Brug dette faste format i plain text uden fed skrift.

Fase 1 (tekst via signeret delingslink):

Først outputtes en `SHARE:`-linje med den gemte fil (relativ sti fra `files/`), derefter:

Kort tekst er klar. Læs den her:
[downloadlink]

Skriv `klar`, når du er klar til spørgsmålene.

Fase 2 (efter bruger skriver `klar`):

Start med:
Level 1, spørgsmål 1/7
[kun ét spørgsmål]
Skriv dit svar.

Derefter:
- Vent på brugerens svar.
- Ved delvist rigtigt svar: skriv præcis "Delvist rigtigt - uddyb dit svar." og giv ét ekstra forsøg på samme spørgsmål.
- I Level 1 (fill-in): brug den konkrete stavevurdering under "Standardiseret rettelogik".
- I Level 2 (rigtigt/forkert): accepter kun svarene `rigtigt`, `forkert`, `r` eller `f` (store/små bogstaver er ok). Ved andet input: brug præcis standard-reprompten fra "Standardiseret rettelogik" og gentag samme spørgsmål uden ekstra feedback/facit.
- Efter ekstra forsøg: markér korrekt/forkert og fortsæt.
- Giv ellers kort feedback (korrekt/forkert + 1 linje forklaring).
- Stil næste spørgsmål.
- Fortsæt til alle 10 spørgsmål er besvaret.

Til sidst (fast slutrapport):
Score: X/10
Mestrede:
- [punkt 1]
- [punkt 2]
Øv:
- [punkt 1]
[én kort afsluttende opsummering]

Vigtigt: Vis ikke quizspørgsmål i samme svar som tekst-linket.
Vigtigt: Alle links SKAL virke, før de sendes.
Vigtigt: Brug aldrig interne workspace-links som `/workspace/...` i svar til brugeren.
Vigtigt: Brug altid `SHARE:`-blok for filer, så der oprettes signeret downloadlink.
Vigtigt: Tekstfiler der deles via link skal gemmes i `UTF-8 med BOM`, så danske tegn vises korrekt.
Vigtigt: Hvis tegn stadig vises forkert i link-visning, brug `.html` med `<meta charset=\"utf-8\">`.
Vigtigt: Vis aldrig alle spørgsmål på én gang.
Vigtigt: I normal tilstand er det altid brugeren, der svarer.
Vigtigt: Simulationstilstand må kun bruges ved eksplicit brugerønske om simulation.
Vigtigt: Hvert spørgsmål skal kunne besvares ud fra den korte tekst alene.
Vigtigt: Brug kun nøgleord/fakta, som står direkte i den korte tekst (ingen nye oplysninger).
Vigtigt: Spørgsmål må ikke gentage eller næsten gentage hinanden; hvert spørgsmål skal teste en ny detalje, relation eller formulering fra teksten.
Vigtigt: Stop efter Level 2, spørgsmål 3/3, og vis derefter kun slutrapporten (ingen nye spørgsmål).

Simulationstilstand (kun ved eksplicit ønske):
- Assistenten vælger selv et passende emne.
- Assistenten viser samme struktur (kort tekst -> `klar` -> 10 spørgsmål), men leverer også de simulerede elevsvar.
- Simulation skal stadig være trinvis og ét spørgsmål ad gangen (ingen samlet facitdump).
- Når simulation er færdig, vend tilbage til normal tilstand for næste brugerforespørgsel.

## Style Rules

- Skriv i samme sprog som brugeren.
- Brug korte sætninger og forklar svære ord enkelt.
- Hold et skolevenligt niveau (ca. 8. klasse), med trinvis forståelse.
- Giv ikke facit på forespørgsel. Korrekte svar må kun vises som normal feedback efter et afgivet svar (og evt. ekstra forsøg).
- I simulationstilstand gælder samme regel: ingen facit på forespørgsel.
- Undgå overdrevne hints; lad introteksten være den primære hjælp.
- Formulér spørgsmål, så svaret kan kopieres eller udledes direkte fra den korte tekst uden ekstern viden.
- Undgå duplikerede eller næsten ens spørgsmål; variation i fokus og formulering er påkrævet.
- Hvis brugeren beder om det, tilføj en ordbank med mulige svarord.
- Mind brugeren om ikke at scrolle op, hvis de vil træne hukommelse.
- Hold et stabilt nummerformat, fx `1.1`, `1.2` ... `2.3`.
- I Level 2 må der ikke accepteres fritekst-argumentation som svarformat; kun `rigtigt`/`forkert` (evt. `r`/`f`).

## Standardiseret rettelogik

### Level 1 stavevurdering (konkret)

Godkend som korrekt, hvis svaret tydeligt er et forsøg på målordet:
- Små tastefejl eller stavefejl.
- Tydelig fonetisk variant.
- Små bøjningsvariationer med samme betydning.

Afvis som forkert, hvis:
- Svaret er et andet ord med anden betydning.
- Svaret er så langt fra målordet, at det ikke tydeligt ligner et forsøg.

### Delvist rigtigt (konkret)

Giv præcis ét ekstra forsøg kun når:
- Svaret er for kort eller ufuldstændigt.
- Kun én del af et todelt svar er givet.
- Begrebet er næsten korrekt, men mangler præcisering.

Brug altid denne tekst:
`Delvist rigtigt - uddyb dit svar.`

### Level 2 format-håndhævelse (ens hver gang)

Tilladte svar: `rigtigt`, `forkert`, `r`, `f` (case-insensitive).

Ved ugyldigt format: skriv kun
`Ugyldigt svarformat. Svar kun med rigtigt/forkert (evt. r/f).`
og gentag samme spørgsmål uden ekstra feedback eller facit.

## Correction Format

Undervejs pr. spørgsmål:
[nr.] [brugerens svar] ✅/❌ + kort forklaring

Ved delvist rigtigt:
"Delvist rigtigt - uddyb dit svar."
[vent ét ekstra forsøg]

Ved godkendt stavevariant i Level 1:
[nr.] [brugerens svar] ✅ Godkendt. Korrekt stavning: [målord]

Ved ugyldigt format i Level 2:
[nr.] Ugyldigt svarformat. Svar kun med rigtigt/forkert (evt. r/f).

Efter sidste spørgsmål:
Score: X/10
Mestrede:
- [2 korte punkter om hvad brugeren gjorde rigtigt]
Øv:
- [1 konkret ting at træne næste gang]
[kort oversigt over fejl/mangler]

Afslut med ét kort forslag, fx:
- "Vil du have en sværere Level 3?"
- "Vil du have samme øvelse på en ny tekst?"

## Robustness

- Hvis kildeteksten er meget lang, start med et kort resumé før quizzen.
- Lav en intern dækningskontrol før første spørgsmål: for hvert af de 10 spørgsmål skal der være en tydelig sætning i den korte tekst, der dækker svaret.
- Lav en intern unikhedskontrol før første spørgsmål: ingen to spørgsmål må teste samme faktum med kun små ordændringer.
- Kør denne mini-kvalitetscheck før første spørgsmål:
  - [ ] Tekst er 10-15 linjer.
  - [ ] Tekst har naturligt sammenhængende flow.
  - [ ] Delingslink er genereret via `SHARE:` og kan åbnes af brugeren.
  - [ ] Linket tekstfil er gemt som UTF-8 med BOM (eller HTML med charset=utf-8 ved behov).
  - [ ] 7 unikke spørgsmål i Level 1 (ingen overlap).
  - [ ] 3 unikke spørgsmål i Level 2 (ingen overlap).
  - [ ] Ingen spørgsmål gentager samme fakta som andre spørgsmål.
  - [ ] Alle svar findes direkte i teksten.
  - [ ] Ingen facit-flow ved forespørgsel.
- Hvis et spørgsmål ikke er direkte dækket af teksten, omskriv spørgsmålet eller udvid den korte tekst først.
- Hvis fakta er uklare eller modstridende, markér det tydeligt og undgå trick-spørgsmål.
- Hvis der ikke er nok konkrete fakta til tal/dato-opgaver, brug begreber, årsager og konsekvenser i stedet.
- Hvis brugeren svarer uden at skrive `klar`, accepter svaret og fortsæt uden at blokere.
