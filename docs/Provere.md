# Izveštaj o proverama

Lokalna verzija za pregled, 30. decembar 2026.

## Izvršeno

- TypeScript i produkcioni Vite build su prošli. Vitest je izvršio četiri testa. Kontrolni niz je dao težine 0,725212 / 0,300000 / −0,300000 / −0,725212 i dve zamene. Konačni rangovi novih objava su 7 i 8.
- Proverena su sva 64 niza za N od 1 do 4. Svaka lista ima osam jedinstvenih objava, tačan broj tema i zamena, neizmenjene skorove, stabilnu levu listu i povratak na početnu listu za N = 1. Prva lista ima dve teme u 24 slučaja, tri u 34 i četiri u šest. Ovo je broj kombinacija odgovora bez zaključaka o populaciji.
- Provereni su preskakanje bez promene težina, smanjeni katalog, ponovljivost simulacije i 51 korak. Za direktan primer bez promene koriste se tasteri 2, 1, 1, 2, 1, 1.
- Provera pomoću ffprobe je potvrdila 44 slike u katalogu i 12 MP4 fajlova sa po jednim H.264 video tokom, yuv420p, tačno pet sekundi, bez zvuka. Mediji su ponovo provereni u čistoj kopiji dist.
- U pravom Chrome-u 159 na Macu lokalni test u ugrađenom okviru prošao je 1366 × 768, 1440 × 900, 390 × 844 i 360 × 800. Test obuhvata šest odluka, prikaz ranijeg koraka, povratak na sve izbore, 16 preporuka, klizač 4 → 1 → 4, objašnjenje zamene i kraj. Proveren je položaj istorije i glavnih kontrola u odnosu na vidljivu visinu, kao i odsustvo horizontalnog prelivanja. Na malim širinama proveren je Pre / Posle. Provereni su i brzi dvostruki unos, reset tokom animacije, vraćanje, sve levo, isti sadržaj, probni pa ručni režim i dodatni eksperimenti.
- U testu su simulirani greška učitavanja videa, odbijanje automatske reprodukcije i zahtev za smanjenim kretanjem. Proverene su odgovarajuće zamenska slika i kontrole za pokretanje.
- U pravom Safariju na macOS-u (WebKit) ručno su prošli prvi izbor tastaturom, vraćanje, probni niz, otkrivanje, dve liste, detalji, Escape i zaključak. Posle ovog pregleda ispravljen je prikaz privremenog ranga pri zameni. Celu matricu veličina u Safariju nisam nezavisno potvrdio.
- U Chrome-u je otvorena i zasebna kopija produkcionog foldera izvan projekta. Prvi par i kontrole za reprodukciju su prikazani. Izdvojeni HTML sadrži 12 ugrađenih klipova, 44 slike i lokalne fontove. Slike u AlgorithmLab-ekrani.png su izvozi tri prikaza iz DOM-a u Chrome-u, sa posterima na mestu videa. Napravljene su pre male izmene visine klizača i pojašnjenja da su četiri teme maksimalna vrednost.
- Proba je završila na zaključku za **73,4 s**. U posebnom lokalnom testu štoperica je izmerila šest unapred zadatih odluka, rukovanje kontrolama, devet delova lokalno sintetizovanog govora bez čujnog izlaza i pauze. To nije proba sa živim učesnikom. U redovnoj verziji nijedan prelaz između ekrana ne zavisi od vremena.

## Ograničenja

Snimci su animirani AI kadrovi sa efektima. Tekstovi i ilustracije služe izboru. Nisu prikaz fizičkog toka događaja. Na manjem ekranu natpisi kartica i legenda su sitniji od glavnog teksta. Za udaljenu projekciju preporučuje se ceo ekran.

Sistemska dozvola za pokretanje zasebnog Chromium procesa iz komandnog okruženja je odbijena. Playwright WebKit paket nije bio instaliran. Testovi u tests/browser.mjs su isporučeni za ponavljanje, bez tvrdnje da su prošli. Provere su izvedene u stvarnim pregledačima, uz lokalnu testnu stranicu i ručne korake. Nisu korišćeni fizički telefon, projektor ili potpuno isključivanje mreže na Macu. Nema eksternih zavisnosti za samo pokretanje statičkog paketa.

Registar paketa nije bio dostupan iz radnog okruženja. Korišćene su lokalno dostupne kopije razvojnih paketa. Provera npm ci --dry-run --offline je završila uz upozorenje o opcionim WASM peer zavisnostima. Nova instalacija sa interneta nije proverena. Za otvaranje gotovog builda ne treba npm.

Postojeća prezentacija nije menjana.

## GitHub Pages

Na [javnoj adresi](https://djordje3002.github.io/AlgorithmLab/) u Chrome-u na Macu sa prikazom 390 × 844 proveren je ponovni ulazak preko osvežavanja. Oba početna snimka su se reprodukovala. Probni primer je prikazao dve zamene, sve slike u poređenju su učitane i otvaraju se detalji i zaključak. Svi moduli PNG koda odgovaraju kodiranoj adresi. Fizičko skeniranje telefonom nije provereno.
