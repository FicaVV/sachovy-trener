/* Myšlenky zahájení: krátké příběhy krok za krokem. Žádné učení variant: každý krok je jedna myšlenka
   na šachovnici (šipky se kreslí postupně) a občas otázka „co bys tu hrál a proč“.
   step: { t: nadpis, moves: tahy od začátku, txt: vysvětlení, shapes: 'Gc5d4,Rd4,Ye6' (G zelená, R červená, Y žlutá, B modrá),
           quiz: { ask, ok: [SAN], a: vysvětlení po odpovědi } } */
window.IDEAS = {
fr: [
  { t: 'Pevnost s jednou daní', moves: 'e4 e6 d4 d5', shapes: 'Gd5e4,Re4,Yc8',
    txt: 'Černý nechá bílého postavit dva pěšce do centra a hned napadne e4. Bílý se musí rozhodnout: krýt e4 (Nc3, Nd2), postoupit (e5), nebo vyměnit. Daň za pevnost je bělopolný střelec c8 zavřený za vlastním pěšcem e6. Tenhle střelec tě bude provázet celou partii.' },
  { t: 'Řetězec a jeho základna', moves: 'e4 e6 d4 d5 e5', shapes: 'Rd4,Ye5,Bf4f5,Bg2g4',
    txt: 'Po e5 vznikne pěšcový řetězec d4–e5 proti e6–d5. Řetězec ukazuje, kde kdo hraje: bílý má víc prostoru na královském křídle (modré šipky), černý na dámském. Nimcovičovo pravidlo: útoč na základnu řetězce, ne na jeho hlavu. Základna je d4.' },
  { t: 'Otázka: co teď?', moves: 'e4 e6 d4 d5 e5', shapes: '',
    quiz: { ask: 'Bílý postoupil e5. Zahraj tah, který útočí na základnu řetězce.', ok: ['c5'], a: '…c5! Nejdůležitější tah francouzské. Když padne d4, pěšec e5 zůstane bez opory a bílý útok ztratí půdu pod nohama.' },
    txt: '' },
  { t: 'Všichni na d4', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6', shapes: 'Gc5d4,Gc6d4,Gb6d4,Rd4,Yb2',
    txt: 'Pěšec, jezdec a dáma míří na d4. Bílý ho drží pěšcem c3 a jezdcem f3. Dáma b6 navíc tlačí na b2 a hlídá, aby bílý nemohl pohodlně zahrát Bd3 (po braní na d4 pak přijde šach Bb5+ a bílý ztratí pěšce).' },
  { t: 'Otázka: kam s druhým jezdcem?', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4', shapes: '',
    quiz: { ask: 'Jezdec g8 nemá pole f6 (stojí tam pěšec e5). Kam s ním, aby i on tlačil na d4?', ok: ['Nh6', 'Nge7'], a: 'Přes h6 nebo e7 na f5. Z pole f5 tlačí jezdec na d4 a zároveň brání královské křídlo. Jezdec na kraji na h6 tu není chyba, je jen na cestě.', shapes: 'Gg8h6,Gh6f5,Gf5d4' },
    txt: '' },
  { t: 'Druhý úder: …f6 na hlavu řetězce', moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6', shapes: 'Gf6e5,Re5,Ye6,Gf8f1',
    txt: 'Když bílý drží d4 pevně, přijde druhý pěšcový úder …f6 proti hlavě řetězce (pěšci e5). Otevře se sloupec f pro černou věž a černé figury dostanou pole e5 a e4. Cena: pěšec e6 zůstane slabý a diagonála a2–g8 k černému králi se otevře. Proto …f6 hraj, až když máš figury připravené.' },
  { t: 'Co s „velkým pěšcem“ c8', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Bd7', shapes: 'Gc8d7,Gd7b5,Rf1b5',
    txt: 'Střelec c8 naráží na pěšce e6 a d5. Tři cesty ven: …Bd7 a …Bb5 a výměna za dobrého bílého střelce, …b6 a …Ba6 se stejným cílem, nebo …Bd7–e8–h5 na královské křídlo. Když se střelce zbavíš výměnou, francouzská struktura je pro černého příjemná.' },
  { t: 'Plán bílého: útok na krále', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3', shapes: 'Bf4f5,Bd1h5,Gc5d4,Gd8b6',
    txt: 'Bílý chce postoupit f4–f5 a rozbít e6, nebo přivést dámu ke králi. Černý odpovídá rychlým tlakem na d4 (…cxd4, …Qb6, …Be7). Král černého často zůstane chvíli v centru nebo jde na dámské křídlo, a to je v pořádku. Dokud nepadne d4, bílý útok nemá oporu.' },
  { t: 'Než zarošuješ: řecký dar', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3', shapes: 'Rd3h7,Rf3g5,Rd1h5,Rh7',
    txt: 'Klasická past: střelec d3, jezdec f3 a dáma, která se dostane na h5. Když černý zarošuje a jezdec na f6 nehlídá h7, přijde Bxh7+, Ng5+ a Qh5. Pravidlo: s rošádou počkej, dokud nemáš obranu pole h7 nebo dokud nevyměníš střelce d3.' }
],
sl: [
  { t: 'Rozdíl proti dámskému gambitu', moves: 'd4 d5 c4 c6', shapes: 'Gc6d5,Gc8f5,Yd5',
    txt: 'Pěšec c6 kryje d5 stejně jako e6 v dámském gambitu odmítnutém, ale nezavírá bělopolného střelce. Celá slovanská stojí na jedné myšlence: nejdřív dostat střelce c8 ven (na f5 nebo g4), teprve potom zahrát …e6.' },
  { t: 'Braní na c4 a hrozba …b5', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4', shapes: 'Rc4,Gb7b5,Gb5c4',
    txt: 'Černý vezme pěšce c4. Ne aby ho navždy držel, ale aby získal čas na vývoj střelce. Kdyby bílý nic nedělal, černý zahraje …b5 a pěšce podrží. Proto bílý skoro vždy hraje a4.' },
  { t: 'Otázka: kam se střelcem?', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4', shapes: '',
    quiz: { ask: 'Bílý zahrál a4 proti …b5. Teď je chvíle na hlavní myšlenku slovanské. Kam se střelcem c8?', ok: ['Bf5', 'Bg4'], a: 'V našem repertoáru …Bf5: střelec je venku dřív, než ho zavře …e6, a hlídá pole e4, kam bílý chce postoupit pěšcem.', shapes: 'Gc8f5,Gf5e4,Ye4' },
    txt: '' },
  { t: 'Bitva o pole e4', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4', shapes: 'Gf5e4,Gf6e4,Gb4c3,Ye4,Bc3e4',
    txt: 'Tady je srdce slovanské. Bílý chce postoupit e3–e4, získat centrum a zavřít černého střelce. Černý hlídá e4 střelcem f5 a jezdcem f6. Střelec b4 navíc váže jezdce c3, který e4 kryje. Kdo vyhraje boj o e4, má lepší hru.' },
  { t: 'Bílý připravuje e4', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2', shapes: 'Be3e4,Be2e4,Gf5e4,Gf6e4',
    txt: 'Dáma na e2 kryje e4 a bílý brzy postoupí. Černý se tomu nemusí bránit za každou cenu. Když e4 přijde, střelec uhne na g6 a černý pak hledá vlastní úder …c5 nebo …e5, který centrum bílého rozbije.' },
  { t: 'Otázka: co proti e4?', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2', shapes: '',
    quiz: { ask: 'Bílý hrozí e4. Zahraj tah, který dává smysl: buď připrav vlastní úder, nebo zabraň e4 figurou.', ok: ['Nbd7', 'Bg4', 'Ne4', 'Bg6'], a: 'Hlavní tahy: …Nbd7 (připraví …e5 nebo …c5), …Bg4 (vazba jezdce, který kryje d4), …Ne4 (jezdec zabere pole e4 dřív než pěšec). Všechny vycházejí ze stejné myšlenky: centrum zadarmo nedáme.' },
    txt: '' },
  { t: 'Uvolnění: …e5 nebo …c5', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2 Nbd7 e4 Bg6', shapes: 'Ge6e5,Gc6c5,Rd4,Yg6',
    txt: 'Bílý postoupil e4, střelec uhnul na g6 a dál míří na e4. Teď černý připravuje …e5 nebo …c5 proti pěšci d4. Po výměně v centru budou mít černé figury volná pole a bílé centrum zmizí. Nechat bílého v klidu postoupit e5 je nejčastější chyba.' },
  { t: 'Pozor na b7', moves: 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 cxd5 cxd5 Qb3', shapes: 'Rb3b7,Rb7,Yc8',
    quiz: { ask: 'Střelec opustil c8 a pěšec b7 nikdo nekryje. Dáma b3 na něj míří. Jak ho bránit?', ok: ['Qb6', 'Qc8'], a: '…Qb6! Nabídne výměnu dam a pěšce kryje. Přirozené …Nc6? prohrává pěšce po Qxb7. To je cena za aktivního střelce: hlídej b7.' },
    txt: 'Daň za venkovního střelce: pěšec b7 zůstal bez ochrany.' },
  { t: 'Výměnná varianta', moves: 'd4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6', shapes: 'Gc8f5,Ga8c8,Yc1,Rb5',
    txt: 'Symetrická struktura s otevřeným sloupcem c. Nehraj na remízu, hraj na aktivitu: …Bf5, …e6, věž na c8. Hlídej skok Nb5 na c7. Bílý je jen o tempo napřed a symetrie mu nic víc nedává.' }
],
d4x: [
  { t: 'Londýnský systém: pyramida', moves: 'd4 d5 Bf4 Nf6 e3 c5', shapes: 'Gc5d4,Rd4,Yb2',
    txt: 'Bílý staví pyramidu c3–d4–e3 a střelce f4 před ni. Je to pevné, ale pomalé. Černý by neměl hrát pasivně: …c5 hned útočí na d4 a v plánu je …Nc6 a …Qb6 s tlakem na d4 a b2.' },
  { t: 'Otázka: co se střelcem f4?', moves: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3', shapes: '',
    quiz: { ask: 'Londýnský střelec je nejlepší figura bílého. Najdi tah, který s ním počítá.', ok: ['Bd6', 'Qb6'], a: '…Bd6 nabízí výměnu: bez střelce f4 bílý ztratí kontrolu nad e5 a pyramida bude jen pasivní. …Qb6 je druhá myšlenka: tlak na b2, kterého se střelec f4 vzdálil.', shapes: 'Gf8d6,Gd6f4,Gd8b6,Yb2' },
    txt: '' },
  { t: 'Colle: střelec ven včas', moves: 'd4 d5 Nf3 Nf6 e3 Bf5', shapes: 'Gc8f5,Gf5d3,Ye4',
    txt: 'Proti Colleovu systému chce bílý Bd3 a e4. Když černý zahraje …Bf5 dřív, než ho …e6 zavře, postaví se střelec přímo proti d3 a pole e4 hlídá. Stejná myšlenka jako ve slovanské.' },
  { t: 'Gambit Blackmar–Diemer', moves: 'd4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 e6', shapes: 'Gf8e7,Ge8g8,Rf3e5,Rc1g5',
    txt: 'Bílý obětoval pěšce za rychlý vývoj a otevřený sloupec f. Černý nehoní další materiál: pevné …e6, …Be7, rošáda a …c5. Pěšec navíc je bonus. Když ho vrátíš za klidnou pozici, nic se neděje.' }
],
fl: [
  { t: 'Slovanský přístup proti 1.c4', moves: 'c4 c6', shapes: 'Gd7d5,Yd5',
    txt: 'Proti anglickému zahájení hraješ myšlenky slovanské: …c6 a …d5. Nemusíš se učit novou teorii, struktury budou známé.' },
  { t: 'Proti klidnému e3: …a6', moves: 'c4 c6 Nf3 d5 e3 Nf6 Nc3 a6', shapes: 'Gb7b5,Gd5c4',
    txt: 'Když bílý hraje pomalu, …a6 připraví …b5. Černý hrozí vzít na c4 a pěšce podržet. Stejná myšlenka jako ve slovanské proti 3.Nc3.' },
  { t: 'Réti s dvojím fianchettem', moves: 'Nf3 d5 c4 c6 b3 Nf6 g3 Bf5', shapes: 'Gc8f5,Rg2d5,Yd5',
    txt: 'Bílý tlačí na centrum z dálky dvěma střelci. Černý odpovídá pevným centrem c6–d5–e6 a střelcem venku na f5 nebo g4. Až budou černé figury vyvinuté, přijde …e5 nebo …a5–a4.' },
  { t: 'Otázka: proti pomalému g3', moves: 'Nf3 d5 g3 Nf6 Bg2 c6 O-O', shapes: '',
    quiz: { ask: 'Bílý staví fianchetto a nic nehrozí. Zahraj tah podle hlavní myšlenky slovanské.', ok: ['Bg4', 'Bf5'], a: 'Střelec ven před …e6. …Bg4 navíc váže jezdce f3 a připravuje …Nbd7 a …e5.', shapes: 'Gc8g4,Gg4f3' },
    txt: '' },
  { t: 'Proti královské indické útočné: …e5', moves: 'Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3 Nbd7 Nbd2 e5', shapes: 'Ge7e5,Yd4,Ye5,Gd5e4',
    txt: 'Když bílý hraje d3 a nepostaví pěšce do centra, zaber ho sám: …e5. Černý pak má víc prostoru a aktivní figury. Bílý chce e4. Na to je dobré …dxe4 a ze střelce c5 tlak na f2.' }
],
'w-it': [
  { t: 'Střelec míří na f7', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5', shapes: 'Gc4f7,Rf7,Bc5f2',
    txt: 'Oba střelci míří na nejslabší pole soupeře, f7 a f2, které kryje jen král. Hlavní plán bílého ale není rychlý útok. Je to pomalá stavba: c3, d3, rošáda, Re1, jezdec b1 přes d2 a f1 na g3. Teprve potom d4.' },
  { t: 'c3 a d3: pevné centrum', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O', shapes: 'Gc3d4,Gd3e4,Yd4,Ye4',
    txt: 'Pěšec c3 připravuje d4 a dává střelci ústupové pole. Pěšec d3 drží e4. Bílý nespěchá, protože se uzavřená pozice neotevře sama. Kdo lépe přeskupí figury, ten bude mít iniciativu.' },
  { t: 'Otázka: kam s jezdcem b1?', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6', shapes: '',
    quiz: { ask: 'Jezdec b1 nemůže na c3, kde stojí pěšec. Kudy se dostane do hry?', ok: ['Nbd2'], a: 'Nbd2 a dál přes f1 na g3 (nebo e3). Z g3 jezdec míří na f5 a h5, ke králi soupeře. Typický italský manévr.', shapes: 'Gb1d2,Gd2f1,Gf1g3,Gg3f5,Yf5' },
    txt: '' },
  { t: 'Schovej střelce', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3', shapes: 'Rc6a5,Rb7b5,Gb3f7,Yg4',
    txt: 'Černý by rád vyměnil tvého střelce za jezdce (…Na5) nebo ho zahnal (…b5). Na b3 je v bezpečí a dál míří na f7. Tah h3 vezme černému pole g4 pro střelce i jezdce. Pak přijde Nbd2–f1–g3.' },
  { t: 'Úder d4 ve správnou chvíli', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3', shapes: 'Gd3d4,Re5,Ye1e5',
    txt: 'Až budou figury připravené, pěšec postoupí d3–d4 a otevře centrum ve chvíli, kdy jsou bílé figury lepší. Věž e1 pak tlačí po sloupci e. Hraj d4, až když e4 nevisí a jezdec na g3 nebo e3 už stojí.' },
  { t: 'Proti dvěma jezdcům: klidně', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3', shapes: 'Gd3e4,Ye4',
    txt: 'Když černý zahraje 3…Nf6 a napadne e4, kryj ho klidně tahem d3. Ostrá teorie po 4.Ng5 tě nezajímá, struktura je stejná jako v Giuoco Pianissimo a plány znáš.' }
],
'w-si': [
  { t: 'Alapin: centrum bez teorie', moves: 'e4 c5 c3', shapes: 'Gc3d4,Gd2d4,Yd4',
    txt: 'Tah c3 připraví d4. Když černý vezme cxd4, bílý bere pěšcem cxd4 a má dva pěšce v centru. Obrovskou teorii otevřené sicilské tak obejdeš.' },
  { t: 'Exponovaná dáma', moves: 'e4 c5 c3 d5 exd5 Qxd5 d4', shapes: 'Rd5,Gb1c3,Gc3d5',
    txt: 'Černá dáma vyšla brzy do centra. Pak budeš mít jezdce na c3 s tempem a rychlý vývoj. Bílý staví d4, Nf3, Be2 a rošádu.' },
  { t: 'Izolovaný pěšec: hraj aktivně', moves: 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O cxd4 cxd4', shapes: 'Yd4,Gd4d5,Gf3e5,Gb1c3',
    txt: 'Po výměně na d4 má bílý často izolovaného pěšce. Ve střední hře je to síla: pole e5 pro jezdce, volné sloupce pro věže a útok na krále. V koncovce je slabý, a proto hraj aktivně, ne na výměny. Typický úder je d4–d5.' }
],
'w-frx': [
  { t: 'Výměnná: symetrie a aktivita', moves: 'e4 e6 d4 d5 exd5 exd5', shapes: 'Ye1e8,Gc8g4,Gf1d3',
    txt: 'Struktura je symetrická a černý střelec c8 je teď volný. Rozhoduje aktivita: kdo první obsadí sloupec e a pole e5.' },
  { t: 'Boj o e5', moves: 'e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O Bg5', shapes: 'Gf3e5,Ye5,Gg5f6,Gf1e1',
    txt: 'Vazba Bg5 a plán Nbd2, c3, Re1 a jezdec na e5. Když bílý jezdec usadí na e5 s podporou pěšce f4 nebo d4, má lepší hru. Proti …Bg4 hraj h3 nebo c3.' }
],
'w-ckx': [
  { t: 'Prostor a hra proti střelci', moves: 'e4 c6 d4 d5 e5 Bf5', shapes: 'Ye5,Rf5,Bg2g4',
    txt: 'Po e5 má bílý prostor na královském křídle. Černý dostal střelce ven na f5 dřív než …e6. Bílý ho chce honit (g4, Nh4) nebo s ním vyměnit, aby zůstala jen černá slabá pole.' },
  { t: 'Úder …c5 a Be3', moves: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3', shapes: 'Rc5d4,Ge3d4,Yd4',
    txt: 'Černý útočí na d4 stejně jako ve francouzské. Be3 základnu drží. Bílý se nevzdává centra zbytečně: rošáda, c3 nebo Nbd2 a pak Nh4 proti střelci f5.' }
],
'w-sc': [
  { t: 'Tempa proti dámě', moves: 'e4 d5 exd5 Qxd5 Nc3', shapes: 'Gc3d5,Rd5',
    txt: 'Černá dáma vyšla brzy a bílý jezdec ji hned napadne. Každý takový útok je tempo navíc pro tvůj vývoj.' },
  { t: 'Skok Nd5', moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bc4 e6 Bd2', shapes: 'Gc3d5,Gd2a5,Ra5,Bc4e6',
    txt: 'Bd2 přidává hrozbu: jezdec skočí Nd5 a dáma a5 je pod útokem odkrytím. Plán bílého: Qe2, rošáda, Nd5 nebo Ne5 a útok, dokud je bílý ve vývoji napřed.' }
]
};
