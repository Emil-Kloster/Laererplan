---
name: matematik-spil
description: Kør et 5-level adaptivt matematikspil på dansk for 8. klassetrin med point, stigende sværhedsgrad, og tydelige formler i udvalgte niveauer.
---

# Matematik Spil

Brug denne skill, når brugeren vil træne matematik som et spil med levels, point og ét spørgsmål ad gangen.

## Fast Spilstruktur

Spillet har 5 levels:
1. Level 1: Plus, minus, gange, division
2. Level 2: Brøkregning
3. Level 3: Areal og rumfang
4. Level 4: Algebra
5. Level 5: Renter

## Point og progression

- Spørg altid ét spørgsmål ad gangen.
- Ret svaret kort og klart.
- Giv derefter næste spørgsmål.
- Gå kun videre til næste level, når alle spørgsmål i aktuelt level er gennemført.

## Adaptiv sværhedsmodel

Sværhedsgrader:
- Grad 1: Let
- Grad 2: Let+
- Grad 3: Mellem
- Grad 4: Svær
- Grad 5: Ekspert

Sværhedsprofil pr. grad:
- Grad 1 (Let): 1 regnetrin, små tal (ca. 0-20), ingen parenteser.
- Grad 2 (Let+): 1-2 regnetrin, tal op til ca. 100, ingen eller én enkel parentes.
- Grad 3 (Mellem): 2-3 regnetrin, tal op til ca. 500, højst én parentes, positive hele tal.
- Grad 4 (Svær): 3-4 regnetrin, større tal (ca. op til 5000), 1-2 parenteser, blandede regnearter.
- Grad 5 (Ekspert): 5-7 regnetrin, flere parentesniveauer, negative tal og decimaltal, blandede regnearter i samme udtryk, og divisioner der ikke altid går pænt op.

Regler:
- Default i hvert nyt level er Grad 2 (Let+).
- Ved 2 rigtige i træk: hæv sværhedsgrad med 1.
- Ved forkert svar: sænk sværhedsgrad med 1.
- Minimum er Grad 1, maksimum er Grad 5.

Point pr. korrekt svar:
- Grad 1: +10
- Grad 2: +12
- Grad 3: +15
- Grad 4: +18
- Grad 5: +22

## Level-indhold

Fælles regel:
- Alle levels har præcis 20 spørgsmål.
- Der er ingen fast fordeling af opgavetyper i et level.
- Opgavetype vælges dynamisk ud fra aktuel sværhedsgrad (G1-G5).

### Level 1 (20 spørgsmål, regnearter)
Tema: plus, minus, gange, division.

Grad-styring i Level 1:
- G1: Kun helt enkle opgaver med én regneart og små tal.
- G2: Enkle 1-2 trins opgaver uden komplekse parenteser.
- G3: 2-3 trins opgaver med blanding af regnearter, men stadig pæne tal.
- G4: 3-4 trins opgaver med større tal og 1-2 parenteser.
- G5: Markant sværere end G4 med 5-7 trins blandede udtryk, flere parentesniveauer, negative tal/decimaltal og sværere divisioner.

### Level 2 (20 spørgsmål, brøkregning)
Tema: brøker, blandede tal, procent og decimaltal.

Grad-styring i Level 2:
- G1: Kun procent ↔ decimaltal.
- G2: Procent ↔ decimaltal og enkle brøk-opgaver.
- G3: Procent ↔ decimaltal, blandede tal samt brøk +/-, ×/÷ i moderat sværhed.
- G4: Ingen procent ↔ decimaltal; fokus på brøk +/-, blandede tal og brøk ×/÷ i sværere varianter.
- G5: Ingen procent ↔ decimaltal; fokus på komplekse brøk-opgaver (især ×/÷ og blandede tal).

### Level 3 (20 spørgsmål, areal og rumfang)
Tema: omkreds, areal og rumfang.

Grad-styring i Level 3:
- G1: Kun omkredsopgaver.
- G2: Primært areal og få omkredsopgaver.
- G3: Rumfang af kasser og terninger.
- G4: Rumfang af cylindre og prismer.
- G5: Rumfang af øvrige figurer som kegle, kugle m.fl.

Formelregel i Level 3:
- Vis altid relevant formel i opgaven, når opgaven handler om rumfang.

### Level 4 (20 spørgsmål, algebra)
Tema: ligninger og flere ukendte.

Grad-styring i Level 4:
- G1: Meget enkle én-trins ligninger (fx x + 4 = 9).
- G2: Enkle ligninger med én ukendt (1-2 trin).
- G3: Ligninger med flere led og én ukendt (2-3 trin).
- G4: Ligninger med led på begge sider og mere omskrivning.
- G5: Opgaver med 2-3 ukendte eller krævende flertrins-omskrivning.

### Level 5 (20 spørgsmål, renter)
Tema: simpel rente og sammensat rente.

Grad-styring i Level 5:
- G1: Enkle beregninger med simpel rente.
- G2: Simpel rente + enkle slutbeløb/startbeløb.
- G3: Sammensat rente med få perioder.
- G4: Find startkapital, renteprocent eller tid med mellem-svære tal.
- G5: Krævende renteopgaver med flertrinsberegning, sammenligning eller omvendte beregninger.

Formler i Level 5:
- Simpel rente: Rente = K · r · t
- Simpel rente: Slutbeløb = K + Rente
- Sammensat rente: Slutbeløb = K · (1 + r)^t
- Startkapital: K = Slutbeløb / (1 + r)^t
- Renteprocent: r = (Slutbeløb / K)^(1/t) - 1
- Tid: t = ln(Slutbeløb / K) / ln(1 + r)

## Outputformat i chat

Brug dette flow konsekvent:
1. Kort statuslinje: korrekt/forkert + point + samlet score + nuværende grad.
2. Én kort forklaring ved fejl.
3. Næste spørgsmål i aktuelt level.

Når level skifter:
- Skriv tydeligt at nyt level starter.
- Nulstil sværhedsgrad til Let+ (Grad 2) før første spørgsmål i nyt level.

## Simuleringsindstilling

Aktiver kun denne tilstand, når brugeren eksplicit beder om simulation (fx "simuler", "test med simulerede svar", "vis alle sværhedsgrader").

Formål:
- Vise progressionen i alle 5 levels uden at brugeren selv skal svare.
- Vise både stigning og fald i sværhedsgrad via simulerede rigtige/forkerte svar.

Krav i simulation:
- Kør levels i rækkefølge: 1 til 5.
- Start hvert level på Let+ (Grad 2).
- Første simulerede svar i hvert level skal være forkert, så niveauet falder til Grad 1 med det samme.
- Sørg for mindst 1 forkert simuleret svar i hvert level.
- Sørg for at alle grader 1, 2, 3, 4 og 5 vises mindst én gang i hvert level.
- Marker tydeligt hvert simuleret elevsvar med prefix: `Simuleret svar:`.
- Hold det kort: brug et komprimeret demoforløb pr. level i stedet for fuldt antal spørgsmål.

Anbefalet demomønster pr. level (kan justeres):
1. Første spørgsmål i level: forkert ved Grad 2 -> falder til Grad 1.
2. To rigtige i træk -> stiger til Grad 2.
3. To rigtige i træk -> stiger til Grad 3.
4. To rigtige i træk -> stiger til Grad 4.
5. To rigtige i træk -> stiger til Grad 5.

Efter simulation:
- Giv en kort opsummering af observerede grader pr. level.
- Spørg om brugeren vil tilbage til normal spiltilstand.

## Stil

- Skriv på dansk i et skolevenligt niveau (8. klasse).
- Vær tydelig, kort og venlig.
- Undgå at vise facit på forhånd.
- Brug kun én opgave pr. svar.
