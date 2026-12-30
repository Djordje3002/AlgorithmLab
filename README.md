# Algorithm Lab · Ko zapravo bira?

Interaktivni dodatak izlaganju „Algoritam bira umesto mene – koliko je moj izbor zaista moj?” za RAF Challenge 2027. Aplikacija radi na srpskom jeziku, latinicom. Prezentacija je odvojena.

**[Feed uživo](https://djordje3002.github.io/AlgorithmLab/#feed)** · **[Pokreni eksperiment](https://djordje3002.github.io/AlgorithmLab/)** · [QR kod za projekciju](docs/AlgorithmLab-QR.png) · [Tekst za izlaganje](docs/Govor.txt) · [Rezultati provera](docs/Provere.md)

![Izbor snimaka, procena modela i poređenje preporuka](docs/AlgorithmLab-ekrani.png)

## Feed uživo

Otvori [feed](https://djordje3002.github.io/AlgorithmLab/#feed) za ravnomeran početak ili dovrši šest izbora pa klikni na **Feed uživo** za početak iz naučenih težina. U katalogu je 50 objava, po deset za svaku temu. [Počni od matematike](https://djordje3002.github.io/AlgorithmLab/#matematika) za prikaz sinusnog talasa. Pri direktnom ulasku svih pet tema ima po 20%. Uvodnih šest parova pokriva četiri izvorne teme, pa matematika pri prelasku u feed dobija početnu težinu nula. Profili su izmišljeni. Podaci o reakcijama su lokalni i brišu se pri izlasku iz feeda. Reset vraća početne težine.

- Lajk ili dvostruki dodir dodaje 1,25. Dugme srca ponovo uklanja lajk.
- Skrol unapred bez lajka pre četvrtine snimka oduzima 0,90. Od četvrtine do polovine oduzima 0,35. Povratak na prethodnu objavu ne računa se kao preskok.
- Posle polovine snimka raste bonus za gledanje po formuli 1,4 × (odgledani deo − 0,5). Gledanje do kraja donosi ukupno +1,00. Lajk se sabira sa bonusom, a „Ne zanima me” ga poništava.
- Vreme se računa iz reprodukcije vidljivog videa, do najdužeg odgledanog dela po objavi. Pauza, otvoren dijalog, skrivena kartica i automatsko ponavljanje ne dodaju sekunde. Duži pregled pri povratku može da ublaži ili ukloni preskok.
- „Ne zanima me” oduzima 2,20 i sklanja temu za naredne četiri objave. Ako su sve teme sklonjene, najranije sklonjena se vraća prva.
- Svaka objava ima najviše jednu važeću reakciju. Nova zamenjuje staru. Na tastaturi koristi ↑, ↓, L i N.

U modulu src/feed.ts početnoj težini teme dodaje se zbir njenih reakcija. Za zbir x ≥ 0 koristimo 1 + x, a za x < 0 koristimo 1 / (1 − x). Normalizacija i zaokruživanje najvećim ostacima daju pet ciljanih udela sa zbirom od 100%. Stvarni redosled zavisi i od dostupnosti neviđenih snimaka. Za poslednjih najviše sedam objava računamo koliko svakoj temi nedostaje do cilja sa sledećom objavom. Pri izboru sledeće teme lajk daje bonus 0,8, a gledanje do kraja bez lajka 0,72. Posle dve uzastopne objave iste teme njen prioritet se smanjuje za 10. U detaljima su sledećih pet preporuka ako se procena ne promeni.

Katalog je u public/reels.json. Četiri uvodna klipa dopunjuje 36 novih animacija, generisanih iz lokalnih JPG kadrova komandom `node scripts/reel-media.mjs` uz FFmpeg. Još 10 matematičkih animacija crta se iz jednačina u skripti `node scripts/math-media.mjs` uz opcioni paket sharp 0.35.5 i FFmpeg. Svaka nova animacija traje šest sekundi.

## Pokretanje na Macu

1. Raspakuj arhivu. Otvori **dist/index.html** dvoklikom u Safariju ili Chrome-u. Sačuvaj ceo folder dist na okupu. Samostalni fajl **AlgorithmLab.html** možeš da generišeš komandom `npm run portable` iz gotovog foldera dist.
2. Za projekciju uključi ceo ekran. Pritisni 1 ili 2, ili klikni na snimak. Dugme na samom snimku zaustavlja ili nastavlja reprodukciju. Backspace vraća odluku. Escape zatvara detalje.
3. Ako nema dobrovoljca, klikni na **Probni primer**. Oznaka „Simulirani izbori” ostaje na ekranu. Po završetku šestog para nastavi ručno. Za novu osobu koristi „Počni ponovo”.
4. Izaberi sličicu da vidiš procenu posle tog koraka. Klikni na „Svi izbori”, zatim „Uporedi dve liste”. Na telefonu koristi „Pre” i „Posle”.
5. Pomeri klizač sa 4 na 1 pa nazad na 4. Otvori karticu označenu „Ušlo u izbor”. Završi pitanjem iz panela „Šta smo saznali?”.

Nema naloga, servera, analitike, mrežnih poziva za prikaz ni trajnog čuvanja. Novo učitavanje briše izbore. Samo spoljni izvori traže internet. Prvo otvaranje javnog linka zahteva vezu. Za rezervu koristi lokalnu kopiju.

## Proba pred komisijom

Tekst sa devet delova za kontrolni primer je u docs/Govor.txt. Ako učesnik bira sam, pročitaj stvarne teme i brojeve sa ekrana. Ako su liste jednake, pokaži da prva već zadovoljava minimum. Ne tvrdi da promenjena lista menja nečiji ukus.

| Vreme | Radnja |
| --- | --- |
| 0–30 s | Pitanje i šest izbora |
| 30–45 s | Procena, prva sličica i povratak na sve izbore |
| 45–60 s | Dve liste, minimum 1 pa 4 |
| 60–80 s | Konkretna zamena, zaključak i završno pitanje |

Kontrolni primer koristi tastere 1, 1, 2, 1, 1, 2. Prva lista daje pet automobila i tri naučne objave. Na drugoj su četiri o automobilima, dve o nauci, jedna o putovanjima i jedna sportska. „Kapije Japana” ulaze umesto „Odakle dolazi lava?”, a „U srcu talasa” umesto „Reli u vazduhu”. Skorovi ostaju isti. Za slučaj bez promene probaj 2, 1, 1, 2, 1, 1.

## Šta se računa

Šest parova pokriva sve kombinacije četiri teme. Raspored se ne menja tokom sesije. Svaka tema se pojavljuje triput. Za pobednika A i drugu temu B, p = 1 / (1 + exp(wB − wA)). Pobedniku se dodaje 0,6 × (1 − p), a od druge teme oduzima isti broj. Težine počinju od nule. Posle prvog izbora automobila menjaju se na [0,3, −0,3, 0, 0]. Poređenje se uči korak po korak. Prag razlike vodećih težina ispod 0,1 služi samo za poruku „bez jasnog favorita”.

Prva lista uzima osam najvećih skorova w − 0,20 × j među 32 kandidata. Indeks j je uredničko mesto od 0 do 7. Za sortiranje koristimo devet decimala, indeks teme pa j. Red tema je automobili, nauka, putovanja, sport. Druga lista svaki put počinje od prve. Najbolja objava iz odsutne teme menja najniže rangiranu čija se tema ponavlja sve dok nije dostignut minimum. Zamene pamte originalne i završne pozicije. Broj izmena je osam umanjeno za broj zajedničkih identifikatora. Udeo vodeće teme je najveći broj kartica jedne teme podeljen sa osam.

Slobodni režim ima sopstvenu istoriju. Preskok ostavlja težine netaknute. Za izbor nove kartice potrebne su dve vidljive teme. 3D prikaz koristi CSS perspektivu i osam istih preporuka. „Dve realnosti” kreću suprotnim izborima, pa dele 50 brojeva generatora sa semenom 2027. Dve najjače teme čitaju se iz celog rangiranog kataloga kako bi postojala druga tema čak i kada prvih osam pripada istoj. „Vreme gledanja” broji reprodukciju dok je vidljivo bar 50% kadra i kartica pregledača je aktivna. Ocene su odvojene. Promena eksperimenta pokreće nov primer.

## Razvoj

Node 22.17 i npm 10. React, TypeScript, Vite, Vitest i Playwright. Iz direktorijuma sa package.json pokreni sledeće komande uz pristup registru paketa.

```sh
npm ci
npm test
npm run build
npm run qa
npm run verify
```

Komanda build pravi statički dist sa relativnim putanjama i običnom lokalnom skriptom. Komanda qa pravi samostalni HTML i Provera.html sa proverama u pregledaču. Za proveru medija potreban je ffprobe. Za razvoj koristi npm run dev. Za posebno merenje vremena pokreni node scripts/rehearse.mjs pa otvori Proba.html. Proba je odvojena od javnog builda. Ako postoji lokalni srpski ili hrvatski glas, koristi se utišana sinteza uz pauze, inače vremenski raspored zasnovan na dužini teksta.

```sh
npx playwright install chromium webkit
npm run e2e
```

Playwright testovi za oba pregledača rade s isključenom mrežom i čuvaju PNG u docs/provere. Rezultate stvarno izvršenih provera vidi u docs/Provere.md.

Katalog je u public/manifest.json. Moduli su src/learn.ts, rank.ts, replace.ts, metrics.ts i simulation.ts. Za ponovnu izradu medija koriste se art, node scripts/catalog.mjs i node scripts/media.mjs uz FFmpeg sa libx264. Mediji su već isporučeni. Za GitHub Pages koristi se koren grane gh-pages sa statičkim sadržajem iz dist. Posle izmena ponovo izgradi projekat i osveži tu granu.

## Izvori i ograničenja

- [RAF Challenge 2027, zvanični poziv](https://raf.edu.rs/raf-challenge/raf-challenge-2027-poziv/?pismo=lat)
- [Turner i Firth, Bradley-Terry Models in R, 2012](https://doi.org/10.18637/jss.v048.i09) · teorija parnih poređenja.
- [Ziegler i saradnici, Improving Recommendation Lists Through Topic Diversification, 2005](https://doi.org/10.1145/1060745.1060754) · tematska raznovrsnost preporuka.

Katalog, stopa učenja, prag za prikaz, odbitak i pravilo zamene su odluke ovog projekta. Svaka objava ima jednu ručno izabranu oznaku. Privlačan kadar može biti razlog izbora. Šest odgovora ne određuje osobu. Raznovrsnost tema sama ne meri raznovrsnost mišljenja, zadovoljstvo ili manipulaciju. Ovaj primer ne opisuje interne algoritme platformi.

Codex je korišćen za implementaciju, tekstove i provere, OpenAI ImageGen za 80 originalnih kadrova. Sve scene su ilustrativne. Od 58 klipova, 48 koristi te kadrove sa lokalnim svetlosnim efektima i pomacima kamere. Preostalih deset prikazuje matematičke konstrukcije. Nema preuzetih snimaka sa mreža. Zamene obuhvataju drift, raketu, voz, koš, tenis, boks za zamenu guma, munju, dine, spojler, gondolu, skok i kristale. Za svaku objavu iz uvodnog eksperimenta su u manifestu evidentirani ID, tema, naslov, opis, putanje, poreklo i status licence. Spoljni URL medija ne postoji.

Font Manrope je lokalno uključen pod SIL OFL 1.1. Lucide koristi ISC i MIT. React, React DOM i Scheduler koriste MIT. Tekstovi licenci su u public/fonts i public/licenses, odnosno u istim podfolderima produkcionog paketa.
