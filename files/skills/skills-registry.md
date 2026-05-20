# Skills Registry

Persistent record of skill coverage for this user.

## Installed Skills
- Name: duolingo-text-quiz
  - Source: local
  - Purpose: Omskrive kildetekster til korte, skolevenlige forklaringer med Duolingo-lignende quiz og rettelse.
  - Status: active
- Name: matematik-spil
  - Source: local
  - Purpose: Køre et adaptivt matematikspil med 5 levels, pointsystem og stigende sværhedsgrad.
  - Status: active

## Missing Capabilities
- Capability: Ingen registreret endnu.
  - Candidate skill: n/a
  - Priority: low

## Skill Change Log
- 2026-05-19: Updated `matematik-spil` simulation, så første simulerede svar i hvert level altid er forkert (G2 -> G1), så Grad 1 vises med det samme.
- 2026-05-19: Updated `matematik-spil` til ny kernemodel: alle 5 levels har nu fast 20 spørgsmål, faste typefordelinger er fjernet, og opgavetyper styres dynamisk af sværhedsgrad (G1-G5) inden for hvert level-tema.
- 2026-05-19: Updated `matematik-spil` med skarpere grad-adskillelse: sværere G5 i regnearter, procent<->decimaltal begrænset til G1-G3 (kun dette i G1), og ny grad-opdeling for areal/rumfang (G1 omkreds, G2 areal+få omkreds, G3 kasser/terninger, G4 cylindre/prismer, G5 kegle/kugle m.fl.).
- 2026-05-19: Updated `matematik-spil` med simuleringsindstilling, så assistenten kan køre komprimeret demo med simulerede fejl/succeser og vise alle sværhedsgrader i hvert level.
- 2026-05-19: Installed `matematik-spil` from local med endelig regelbog for 5-level matematikspil inkl. adaptiv sværhed og formler.
- 2026-05-18: Installed `duolingo-text-quiz` from local for reusable tekst-til-quiz workflow på tværs af filer.
- 2026-05-18: Updated `duolingo-text-quiz` til 2-trins flow: kort tekst først, quiz først efter bruger skriver `klar`.
- 2026-05-18: Updated `duolingo-text-quiz` til sekventiel quiz: ét spørgsmål ad gangen med løbende feedback og samlet score til sidst.
- 2026-05-18: Updated `duolingo-text-quiz` med spacer-besked efter `klar` samt 1 ekstra forsøg ved delvist rigtigt svar.
- 2026-05-18: Updated `duolingo-text-quiz` til at fjerne spacer-besked og bruge mere tolerant stavevurdering i Level 1 (tydeligt forsøg på målord godkendes).
- 2026-05-18: Updated `duolingo-text-quiz` til 10-15 linjers introtekst og regel om at facit ikke udleveres på forespørgsel.
- 2026-05-18: Updated `duolingo-text-quiz` med krav om mere sammenhængende introtekst og regel om at spørgsmål ikke må gentages eller næsten gentages.
- 2026-05-18: Updated `duolingo-text-quiz` med konkret stavevurdering, standardregel for delvist rigtigt, fast Level 2 re-prompt og intern mini-kvalitetscheck.
- 2026-05-18: Updated `duolingo-text-quiz` så kortteksten som standard gemmes i `files/quiz-tekster/` og deles via link i stedet for fuld tekst i chatten.
- 2026-05-18: Updated `duolingo-text-quiz` med encoding-regel for linkede tekstfiler: gem som UTF-8 med BOM (fallback: HTML med charset=utf-8) for korrekt visning af æ/ø/å.
