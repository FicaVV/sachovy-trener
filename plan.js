/* Tréninkový plán: 12 týdnů ve 4 blocích. Každý den má stejnou stavbu:
   rozcvička (taktika) → lekce (myšlenky s šipkami a otázkami) → praxe (dohrávka proti enginu s trenérem) → opakování.
   Na konci týdne test. Lekce používají stejný prohlížeč jako Myšlenky zahájení (openings.js). */
window.LESSONS = {
  /* ---------- Blok 1, týden 1: postupová varianta, řetězec a údery ---------- */
  w1d1: { op: 'fr', title: 'Řetězec a tlak na d4', steps: [{ ref: ['fr', 0] }, { ref: ['fr', 1] }, { ref: ['fr', 2] }, { ref: ['fr', 3] }, { ref: ['fr', 4] }] },
  w1d2: { op: 'fr', title: 'Gambit 6.Bd3 a uzavření …c4', steps: [
    { t: 'Otázka: smíš brát na d4?', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4', shapes: '',
      quiz: { ask: 'Bílý zahrál Bd3 a pěšec d4 vypadá nekrytý. Co zahraješ?', ok: ['Bd7'], a: 'Nejdřív …Bd7! Po 7…Nxd4? 8.Nxd4 Qxd4 9.Bb5+ bílý odkryje útok dámy d1 na černou dámu d4 a černý ji ztratí. Střelec na d7 šach z b5 předem zablokuje.', shapes: 'Gc8d7,Rf1b5,Rd1d4' }, txt: '' },
    { t: 'Pěšec navíc a klidná obrana', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O Nxd4 Nxd4 Qxd4 Nc3 a6', shapes: 'Ga7a6,Rc3b5,Gg8e7,Ge7c6,Re5',
      txt: 'Černý vzal pěšce a bílý má za něj náskok ve vývoji. Tah …a6 bere jezdci pole b5, jezdec g8 půjde přes e7 na c6 a zpevní obranu. Nespěchej s …Qxe5: otevřel bys bílému sloupec e proti vlastnímu králi. Nejdřív vývoj, pak teprve materiál.' },
    { t: 'Když bílý chystá b4: …c4', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4', shapes: 'Gc5c4,Yb3,Rb2b4',
      txt: 'Tah a3 připravuje b4, kterým by bílý zabral prostor na dámském křídle. Odpověď …c4 dámské křídlo uzavře. Tlak na d4 tím sice skončí, ale bílý pěšec b2 je ochromený a pole b3 je slabé. Černý pak hraje na dámském křídle a bílý na královském.' },
    { t: 'Otázka: kam s jezdcem c6?', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2', shapes: '',
      quiz: { ask: 'Dámské křídlo je zavřené a pole b3 je slabé. Kam s jezdcem c6?', ok: ['Na5'], a: '…Na5 a dál na b3. Jezdec na b3 ochromí bílý vývoj: střelec c1 a věž a1 se těžko dostanou do hry.', shapes: 'Gc6a5,Ga5b3,Yb3' }, txt: '' }
  ] },
  w1d3: { op: 'fr', title: 'Úder …f6 a slabý pěšec e6', steps: [
    { ref: ['fr', 5] },
    { t: 'Po výměně na f6', moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6', shapes: 'Ye6,Ye5,Ye4,Gf6e4',
      txt: 'Po …f6 a výměně má černý volné figury, otevřený sloupec f a dvě silná pole e4 a e5. Pěšec e6 zůstal opožděný a bílý na něj bude mířit. Za tuhle slabinu černý dostává aktivitu. Plán: …Bd6, …Qc7, rošáda a pak úder …e5, který slabinu odstraní.' },
    { t: 'Otázka: kam se střelcem f8?', moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6 Nf3', shapes: '',
      quiz: { ask: 'Kam se střelcem f8, aby hlídal pole e5 a mířil na bílého krále?', ok: ['Bd6'], a: '…Bd6. Střelec hlídá e5 a míří na h2. S dámou na c7 vznikne baterie proti h2 a bílý bude mít s rošádou starosti.', shapes: 'Gf8d6,Gd6h2,Ye5' }, txt: '' },
    { t: 'Kdy …f6 nehrát', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3', shapes: 'Rf4e5,Rd1h5,Ye6',
      txt: 'Když bílý drží e5 pěšcem f4, úder …f6 často jen otevře pozici proti vlastnímu králi: po exf6 bílý bere na e6 nebo dá šach z h5. Pravidlo: …f6 hraj, když je e5 podepřený jen figurami a tvůj král je v bezpečí.' }
  ] },
  w1d4: { op: 'fr', title: 'Špatný střelec c8', steps: [
    { ref: ['fr', 6] },
    { t: 'Střelec na d7 a jezdec přes e7', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Bd7 Be2 Nge7', shapes: 'Gd7b5,Ge7f5,Ge7g6,Rd4',
      txt: 'Klidná sestava: střelec na d7 uvolní cestu věži a čeká na …Bb5. Jezdec jde přes e7 na f5, kde tlačí na d4. Na g6 zase míří na pěšce e5. Každá figura má úkol a žádná nepřekáží.' },
    { t: 'Proč na tom záleží: koncovka', fen: '3b4/4k3/1p1p4/pPpPp1p1/P1P1P1P1/3NK3/8/8 w - - 0 1', shapes: 'Rc1,Yc5,Ye5,Gd3c1',
      txt: 'Takhle končí partie, kde černý svého střelce nevyřešil. Pěšci stojí na černých polích a černý střelec do nich naráží. Bílý jezdec skáče kamkoli a bílý král vnikne do černého tábora. Proto ve francouzské pamatuj: buď střelce aktivuj, nebo ho vyměň, než přijde koncovka.' }
  ] },
  /* ---------- Blok 1, týden 2: klasická 3.Nc3 Nf6 ---------- */
  w2d1: { op: 'fr', title: 'Steinitzova 5.f4: opačné rošády', steps: [
    { t: 'Bílý drží d4 třemi figurami', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3', shapes: 'Gc5d4,Gc6d4,Rf4f5,Ye3',
      txt: 'Pěšec f4 podpírá e5 a připravuje f5. Střelec e3, jezdec f3 a dáma drží d4. Bílý chce Qd2 a dlouhou rošádu, pak útok pěšci na královském křídle. Černý musí rychle otevřít hru na dámském křídle.' },
    { t: 'Otázka: jak začít protihru?', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3', shapes: '',
      quiz: { ask: 'Bílý dovyvíjí. Zahraj tah, který začne protihru proti d4.', ok: ['cxd4', 'a6', 'Qb6', 'Be7'], a: 'Hlavní plán je …cxd4 a po Nxd4 …Bc5: výměna černopolných střelců odvede bílé figury z obrany. Hrají se i …a6 (příprava …b5) a …Qb6 (tlak na b2 a d4).', shapes: 'Gc5d4,Gf8c5' }, txt: '' },
    { t: 'Opačné rošády: rozhoduje rychlost', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2 O-O O-O-O a6', shapes: 'Gb7b5,Gb5b4,Gd8a5,Rh2h4,Rf4f5',
      txt: 'Králové stojí na opačných stranách a oba útočí pěšci na soupeřova krále. Černý: …b5–b4, …Qa5, věž na c8. Bílý: h4–h5 a f5. Počítej tempa: kdo první otevře sloupec ke králi, většinou vyhraje. Obranné tahy tu skoro vždy přicházejí pozdě.' }
  ] },
  w2d2: { op: 'fr', title: '5.Nf3 a 5.Nce2: pozor na h7', steps: [
    { t: '5.Nce2: bílý chce c3', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nce2 c5 c3 Nc6 f4 Qb6 Nf3 f6', shapes: 'Gb6d4,Gc6d4,Gf6e5,Re5',
      txt: 'Jezdec uhnul z c3, aby bílý podepřel d4 pěšcem. Vzniklo velké bílé centrum c3–d4–e5–f4. Černý na něj útočí zepředu i zezadu: dáma a jezdec tlačí na d4, …f6 podkopává e5. Velké centrum se musí bránit a to je šance pro černého.' },
    { t: 'Otázka: je čas na rošádu?', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3', shapes: '',
      quiz: { ask: 'Bílý má střelce na d3 a jezdce na f3. Rošáda vypadá přirozeně. Co zahraješ?', ok: ['f6', 'a6', 'h6'], a: 'Rošáda 8…O-O? prohrává po 9.Bxh7+ Kxh7 10.Ng5+ a Qh5. Dobré je …f6 (otevře sloupec f a zbaví se pěšce e5), případně …Qb6 nebo …a6 a rošáda až potom.', shapes: 'Rd3h7,Rf3g5,Gf7f6' }, txt: '' },
    { ref: ['fr', 8] }
  ] },
  w2d3: { op: 'fr', title: 'Burnova varianta: pevnost a dva střelci', steps: [
    { t: 'Černý vzdá centrum', moves: 'e4 e6 d4 d5 Nc3 Nf6 Bg5 dxe4 Nxe4 Be7 Bxf6 Bxf6', shapes: 'Yf6,Gc7c5,Gb7b6',
      txt: 'V Burnově variantě černý vezme na e4 a centrum přenechá bílému. Za to dostane pevnou pozici bez slabin a dvojici střelců. Plán je jednoduchý: …Nd7, rošáda a pak úder …c5 nebo …e5. Bělopolný střelec jde přes b6 na b7.' },
    { t: 'Otázka: jak se vyvinout?', moves: 'e4 e6 d4 d5 Nc3 Nf6 Bg5 dxe4 Nxe4 Be7 Bxf6 Bxf6 Nf3', shapes: '',
      quiz: { ask: 'Jezdec b8 a král ještě stojí. Zahraj přirozený tah podle plánu.', ok: ['Nd7', 'O-O', 'b6'], a: '…Nd7 a …O-O, pak …c5 nebo …e5. Jezdec na d7 oba údery podpoří. Pozice je pevná a bílý nemá do čeho útočit.', shapes: 'Gb8d7,Gc7c5,Ge6e5' }, txt: '' },
    { t: 'Střelec na dlouhou diagonálu', moves: 'e4 e6 d4 d5 Nc3 Nf6 Bg5 dxe4 Nxe4 Be7 Bxf6 Bxf6 Nf3 Nd7 Qd2 O-O O-O-O b6', shapes: 'Gc8b7,Gb7e4,Gc7c5,Rh2h4',
      txt: 'Po …b6 a …Bb7 míří střelec přes celou šachovnici na e4 a na bílého krále. Bílý rošoval dlouze a bude útočit pěšci h a g. Černý odpoví …c5 a otevřením sloupce c. Dvojice střelců je černého trumf, hlavně ve chvíli, kdy se pozice otevře.' }
  ] },
  w2d4: { op: 'fr', title: 'Tarraschova: gambit a šach z b4', steps: [
    { t: 'Gambit 7.Ngf3: vezmi a buď opatrný', moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ngf3 Qb6 O-O cxd4 cxd4 Nxd4 Nxd4 Qxd4 Nf3 Qb6', shapes: 'Rd3h7,Rf3g5,Gf8c5,Gf8e7',
      txt: 'Černý vzal pěšce d4 a bílý má za něj vývoj a útok na krále. Teď platí: střelec na c5 nebo e7, rošáda a s …f6 nespěchej. Každé otevření pozice pomáhá tomu, kdo je lépe vyvinutý, a to je teď bílý.' },
    { t: 'Otázka: bílý král nemá kam', moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 f4 c5 c3 Nc6 Ndf3 Qb6 g3 cxd4 cxd4', shapes: '',
      quiz: { ask: 'Bílý hrál f4 a g3 a král zůstal v centru. Najdi tah, který to využije.', ok: ['Bb4+'], a: '…Bb4+! Bílý nemůže krýt šach přirozeně: Bd2 vede k výměně jeho dobrého střelce a Kf2 zablokuje vlastní figury. Černý dostane pohodlnou hru proti přetaženému centru.', shapes: 'Gf8b4,Rb4e1' }, txt: '' }
  ] },
  /* ---------- Blok 1, týden 3: útok a obrana, koncovky ---------- */
  w3d1: { op: 'fr', title: 'Řecký dar: poznej ho dřív než soupeř', steps: [
    { ref: ['fr', 8] },
    { t: 'Otázka: najdi úder za bílého', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3 O-O', shapes: '',
      quiz: { ask: 'Černý zarošoval příliš brzy. Postav se za bílého: najdi úder, který vyhrává.', ok: ['Bxh7+'], a: 'Bxh7+! Kxh7 Ng5+ a Qh5 (nebo Qd3). Černý král nemá obránce, jezdec d7 nestihne zpět na f6. Teď víš, proč za černého nejdřív …f6 nebo …Qb6.', shapes: 'Gd3h7,Gf3g5,Gd1h5' }, txt: '' },
    { t: 'Čtyři podmínky řeckého daru', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3 O-O', shapes: 'Rd3h7,Rf3g5,Rd1h5,Ye5,Yf6',
      txt: 'Řecký dar funguje, když: 1) bílý střelec míří na h7, 2) jezdec může skočit na g5, 3) dáma se dostane na h5 nebo do h-sloupce, 4) černý nemá jezdce na f6 a nic nehlídá h7 ani g5. Pěšec e5 navíc bere černým figurám pole f6. Když vidíš všechny čtyři, nerošuj.' }
  ] },
  w3d2: { op: 'fr', title: 'Opačné rošády: počítej tempa', steps: [
    { t: 'Otázka: začni útok', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2 O-O O-O-O', shapes: '',
      quiz: { ask: 'Bílý zarošoval dlouze. Zahraj tah, který útok na bílého krále rozjede nejrychleji.', ok: ['a6', 'Nxd4', 'Bxd4'], a: 'Například …a6 a …b5, nebo …Qb6 s tlakem na b2. Výměna na d4 otevírá cesty k bílému králi. Každé tempo se počítá: obranný tah teď by bílému dovolil h4–h5 a f5 jako první.', shapes: 'Gb7b5,Gd8b6,Rb2' }, txt: '' },
    { t: 'Jak počítat tempa', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2 O-O O-O-O a6', shapes: 'Gb7b5,Gb5b4,Gb4c3,Rh2h4,Rh4h5,Rf4f5',
      txt: 'Spočítej, kolik tahů potřebuje každý k otevření sloupce u soupeřova krále. Černý: …b5, …b4 a pěšec bere na c3, tedy tři tahy. Bílý: h4, h5 a f5 nebo g4–g5, tedy tři až čtyři tahy. Když jsi napřed, útoč. Když ne, nejdřív zpomal soupeře výměnou nebo šachem.' }
  ] },
  w3d3: { op: 'fr', title: 'Koncovky: jezdec proti špatnému střelci', steps: [
    { t: 'Kam patří figury', fen: '3b4/4k3/1p1p4/pPpPp1p1/P1P1P1P1/3NK3/8/8 w - - 0 1', shapes: 'Gd3b2,Ge3f3,Gf3f5,Yf5',
      txt: 'Bílý hraje na dvou frontách: král míří přes f3 na f5 a jezdec hledá cestu na slabé pěšce b6 nebo d6. Černý střelec nic z toho nehlídá, protože jeho pěšci stojí na stejné barvě jako on. Vítězný plán je vniknutí krále, jezdec mu jen pomáhá.' },
    { t: 'Otázka: první krok', fen: '3b4/4k3/1p1p4/pPpPp1p1/P1P1P1P1/3NK3/8/8 w - - 0 1', shapes: '',
      quiz: { ask: 'Hraješ za bílého. Zahraj první tah plánu.', ok: ['Nc1', 'Kf3', 'Nf2', 'Nb2', 'Ke2', 'Kd2'], a: 'Nejsilnější je vzít střelce (Nxc1) a vyhrát pěšcovou koncovku, ale stejně dobré jsou i klidné tahy králem a jezdcem. Černý stejně nemá co dělat.', shapes: 'Ge3f3,Gf3f5' }, txt: '' }
  ] },
  w3d4: { op: 'fr', title: 'Shrnutí bloku: plány francouzské', steps: [{ ref: ['fr', 2] }, { ref: ['fr', 4] }, { ref: ['fr', 7] }] }
};


/* ---------- data: practice position and test questions for each opening lesson ---------- */
const T = (moves, ok, why, side) => ({ moves, ok, why, side: side || 'b' });
window.LESSON_EXTRA = {
  w1d1: { practice: { moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6', side: 'b', text: 'Plán: jezdec přes h6 na f5 a tlak na d4.' },
    test: [T('e4 e6 d4 d5 e5', ['c5'], 'Útok na základnu řetězce d4.'), T('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4', ['Nh6', 'Nge7'], 'Jezdec míří na f5 a tlačí na d4.')] },
  w1d2: { practice: { moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O Nxd4 Nxd4 Qxd4 Nc3 a6', side: 'b', text: 'Máš pěšce navíc, bílý má vývoj. Dovyvíjej se a uhlídej krále.' },
    test: [T('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4', ['Bd7'], 'Nejdřív zablokovat šach Bb5+, pak teprve brát na d4.'), T('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3', ['c4', 'Nh6', 'Bd7'], '…c4 uzavře dámské křídlo dřív, než bílý zahraje b4.')] },
  w1d3: { practice: { moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6 Nf3 Bd6 O-O Qc7', side: 'b', text: 'Po úderu …f6: aktivní figury za slabý pěšec e6. Připrav …e5.' },
    test: [T('e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4', ['f6'], '…f6 podkopá hlavu řetězce, dokud e5 drží jen figury.'), T('e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6 Nf3', ['Bd6', 'Bb4+'], 'Střelec na d6 hlídá pole e5 a míří na h2.')] },
  w1d4: { practice: { moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Bd7 Be2 Nge7', side: 'b', text: 'Klidná sestava s …Bd7 a …Nge7. Vyřeš špatného střelce.' },
    test: [T('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O Nxd4 Nxd4 Qxd4 Nc3', ['a6'], '…a6 bere jezdci pole b5. Pěšec navíc zůstává.'), T('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2', ['Na5', 'Nh6'], 'Jezdec míří přes a5 na slabé pole b3.')] },
  w2d1: { practice: { moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2 O-O O-O-O a6', side: 'b', text: 'Opačné rošády. Útoč rychleji než bílý.' },
    test: [T('e4 e6 d4 d5 Nc3 Nf6 e5', ['Nfd7'], 'Jezdec uhne a připraví …c5.'), T('e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3', ['cxd4', 'a6', 'Qb6', 'Be7'], 'Protihra proti d4.')] },
  w2d2: { practice: { moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3 f6 exf6 Nxf6 O-O O-O', side: 'b', text: 'Aktivní figury za slabý pěšec e6. Hraj na …e5.' },
    test: [T('e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3', ['f6', 'a6', 'h6'], 'Nerošuj: po …O-O přijde Bxh7+.'), T('e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nce2 c5 c3 Nc6 f4', ['Qb6', 'cxd4', 'b5', 'Be7'], 'Tlak na d4 a b2.')] },
  w2d3: { practice: { moves: 'e4 e6 d4 d5 Nc3 Nf6 Bg5 dxe4 Nxe4 Be7 Bxf6 Bxf6 Nf3 Nd7 Qd2 O-O O-O-O b6', side: 'b', text: 'Burnova varianta: …Bb7, …c5 a dva střelci proti bílému útoku.' },
    test: [T('e4 e6 d4 d5 Nc3 Nf6 Bg5', ['dxe4', 'Be7', 'Bb4'], 'Burnova …dxe4 nebo klasické …Be7.'), T('e4 e6 d4 d5 Nc3 Nf6 Bg5 dxe4 Nxe4 Be7 Bxf6 Bxf6 Nf3', ['Nd7', 'O-O', 'b6'], 'Vývoj a úder …c5.')] },
  w2d4: { practice: { moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ngf3 Qb6 O-O cxd4 cxd4 Nxd4 Nxd4 Qxd4 Nf3 Qb6', side: 'b', text: 'Pěšec navíc v gambitu. Vývoj, rošáda a žádné zbytečné otevírání.' },
    test: [T('e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 f4 c5 c3 Nc6 Ndf3 Qb6 g3 cxd4 cxd4', ['Bb4+'], 'Šach proti králi v centru.'), T('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4', ['Bb5+'], 'Odkrytý útok na dámu: proto černý hraje nejdřív …Bd7.', 'w')] },
  w3d1: { practice: { moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3 f6', side: 'b', text: 'Správně jsi nezarošoval. Dohraj pozici po …f6.' },
    test: [T('e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3 O-O', ['Bxh7+'], 'Řecký dar: všechny čtyři podmínky platí.', 'w'), T('e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3', ['f6', 'a6', 'h6'], 'Nejdřív …f6, rošáda později.')] },
  w3d2: { practice: { moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2 O-O O-O-O a6', side: 'b', level: 'a2200', text: 'Opačné rošády proti silnějšímu soupeři. Počítej tempa.' },
    test: [T('e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2 O-O O-O-O', ['a6', 'Nxd4', 'Bxd4'], 'Útok na dámském křídle, každé tempo se počítá.')] },
  w3d3: { practice: { start: 'p-nb', side: 'w', level: 'amax', text: 'Dobrý jezdec proti špatnému střelci: král přes f3 a g4 na f5.' },
    test: [T('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2', ['Na5', 'Nh6'], 'Jezdec na b3 ochromí bílý vývoj.')] },
  w3d4: { practice: { moves: 'e4 e6', side: 'b', level: 'a2200', text: 'Celá partie francouzskou proti síle ~2200. Použij všechno, co znáš.' },
    test: [T('e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6 Nf3', ['Bd6', 'Bb4+'], 'Střelec na d6 hlídá e5.')] }
};

/* ---------- the plan: 12 weeks, priorities from the analysis of 32 own rapid games ---------- */
/* task kinds: own = puzzles from own mistakes, tac = master combinations, cand = candidate moves + blunder check,
   vis = visualisation, lesson = opening lesson, end:<id> = endgame school, play = play a position against the engine,
   start:<id> = a position from the Hrát tab, conv = own won position, turn = own lost game from the turning point,
   guess = guess the master's move, rep = spaced review */
window.PLAN_WHY = {
  own: 'Pozice z tvých partií ukazují přesně ty motivy, které přehlížíš. To je nejrychlejší cesta, jak stejnou chybu neopakovat.',
  tac: 'Na tvé úrovni se většina partií pořád rozhoduje takticky. Krátká denní dávka na téma týdne buduje rozpoznávání motivů lépe než velká jednou týdně. Úlohy jsou z Lichessu a obtížnost se řídí tvým ratingem, když máš uložený klíč.',
  cand: 'Trénuje návyk, který ti nejvíc chybí: najít 3 kandidátní tahy a u každého zkontrolovat šachy, braní a hrozby soupeře. Asi čtvrtina tvých chyb byly tahy králem do šachu nebo vidličky.',
  vis: 'Propočet bez hýbání figurami. Čím dál vidíš v hlavě, tím méně přehlédneš vynucené odpovědi soupeře.',
  lesson: 'Zahájení jako plán, ne varianty. Když víš, kam figury patří, nepotřebuješ si pamatovat tahy a ušetříš čas na hodinách.',
  end: 'Technika koncovek proměňuje výhody v body. Je to znalost, která se nemění a vydrží celý život.',
  start: 'Dohrávka typické pozice proti enginu: znalost se mění v dovednost jen hraním.',
  play: 'Dohrávka pozice z lekce proti enginu s trenérem. Plán, který jsi viděl, si tu vyzkoušíš v praxi.',
  conv: 'Ve 4 partiích jsi vyhranou pozici nedotáhl, to je asi 3,5 bodu. Dohrávání vlastních vyhraných pozic učí techniku: zjednodušit, hlídat protihru, nespěchat.',
  turn: 'Vrátíš se k místu, kde se tvoje partie zlomila, a hraješ dál s lepším tahem. Pochopíš, proč byl původní tah chybou.',
  guess: 'Hádání tahů mistrů trénuje plánování ve střední hře: porovnáš svůj tah s tahem mistra a vysvětlením.',
  rep: 'Opakování v rozestupech: co se jednou naučíš, zůstane v hlavě a za týden to nezmizí.',
  games: 'V partiích s delším tempem se natrénované projeví. Tempo 15+10 dává čas na kontrolu každého tahu, blitz ne.',
  review: 'Rozbor vlastní partie je nejúčinnější trénink: nejdřív sám bez enginu, potom kontrola. Najdeš vlastní vzorce chyb.',
  test: 'Test na konci týdne ověří, že téma sedí. Když ne, týden zopakuj: je to lepší než jít dál s mezerou.'
};
const D = (a, b, c) => [a, b, c, { k: 'rep' }];
window.PLAN = {
  blocks: [
    { id: 'b1', name: 'Blok 1: Bezpečnost tahu a taktika', goal: 'Méně hrubých chyb. Před každým tahem kontrola šachů, braní a hrozeb soupeře.',
      why: 'Tvoje analýza: 45 hrubých chyb ve 32 partiích, čtvrtina z nich tahy králem do šachu nebo vidličky. Jedna hrubá chyba rozhoduje partii víc než deset přesných tahů v zahájení. Proto je tohle první.',
      weeks: [
        { id: 'w1', angle: 'hangingPiece', title: 'Kontrola před tahem: šachy, braní, hrozby', rule: 'Než táhneš, zeptej se: jaké šachy, braní a hrozby bude mít soupeř po mém tahu?', lesson: 'w1d1',
          games: 'Tempo 15+10. Pravidlo času: ve 20. tahu ti musí zbývat aspoň 8 minut. Každý tah králem zkontroluj dvakrát.',
          days: [D({ k: 'own' }, { k: 'cand' }, { k: 'turn' }), D({ k: 'tac' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'own' }, { k: 'cand' }, { k: 'turn' }), D({ k: 'tac' }, { k: 'vis' }, { k: 'conv' }), D({ k: 'own' }, { k: 'cand' }, { k: 'turn' })] },
        { id: 'w2', angle: 'fork', title: 'Král v bezpečí: tahy králem a vidličky', rule: 'Před každým tahem králem projdi všechny šachy a skoky jezdcem, které tím soupeři umožníš.', lesson: 'w1d2',
          games: 'Tempo 15+10. Po každé partii si najdi všechny své tahy králem a zkontroluj, jestli nevedly do šachu nebo vidličky.',
          days: [D({ k: 'own' }, { k: 'cand' }, { k: 'turn' }), D({ k: 'tac' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'own' }, { k: 'vis' }, { k: 'conv' }), D({ k: 'tac' }, { k: 'cand' }, { k: 'turn' }), D({ k: 'own' }, { k: 'cand' }, { k: 'start', id: 'p-king' })] },
        { id: 'w3', angle: 'intermezzo', title: 'Vynucené odpovědi a mezitahy', rule: 'Když může soupeř dát šach nebo brát s tempem, počítej s tím jako s první odpovědí, ne až s poslední.', lesson: 'w1d3',
          games: 'Tempo 15+10. Před každým braním se zeptej: musím brát hned, nebo má soupeř mezitah?',
          days: [D({ k: 'own' }, { k: 'vis' }, { k: 'turn' }), D({ k: 'tac' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'own' }, { k: 'cand' }, { k: 'conv' }), D({ k: 'tac' }, { k: 'vis' }, { k: 'turn' }), D({ k: 'own' }, { k: 'cand' }, { k: 'turn' })] }
      ] },
    { id: 'b2', name: 'Blok 2: Proměna výhody a koncovky', goal: 'Dotahovat vyhrané pozice a znát praktické koncovky.',
      why: 'Ve 4 partiích jsi měl 70 až 94 % na výhru a nevyhrál. To jsou nejlevnější body, protože už je máš na šachovnici. Koncovky k tomu patří: většina proměn výhody končí v koncovce.',
      weeks: [
        { id: 'w4', angle: 'advantage', title: 'Od výhody k výhře', rule: 'Při výhodě: vyměňuj figury, ne pěšce. Nejdřív zastav protihru, až potom útoč.', lesson: 'w1d4',
          games: 'Tempo 15+10. Když získáš výhodu, zpomal: na dalších 5 tahů si vyhraď aspoň 3 minuty a hledej soupeřovu protihru.',
          days: [D({ k: 'tac' }, { k: 'end', id: 'e-capa' }, { k: 'conv' }), D({ k: 'own' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'tac' }, { k: 'guess' }, { k: 'conv' }), D({ k: 'own' }, { k: 'end', id: 'e-qp' }, { k: 'start', id: 'g-lb' }), D({ k: 'tac' }, { k: 'cand' }, { k: 'conv' })] },
        { id: 'w5', angle: 'rookEndgame', title: 'Věžovky z praxe', rule: 'Věž patří za volného pěšce. Aktivní věž má větší cenu než pěšec.', lesson: 'w2d1',
          games: 'Tempo 15+10. Když partie dojde do věžovky, zapiš si po partii, kde stála tvoje věž a kde soupeřova.',
          days: [D({ k: 'tac' }, { k: 'end', id: 'e-luc' }, { k: 'start', id: 'p-rr' }), D({ k: 'own' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'tac' }, { k: 'end', id: 'e-phil' }, { k: 'start', id: 'p-def' }), D({ k: 'own' }, { k: 'end', id: 'e-6th' }, { k: 'start', id: 'g-ct' }), D({ k: 'tac' }, { k: 'vis' }, { k: 'conv' })] },
        { id: 'w6', angle: 'endgame', title: 'Aktivní král a lehké figury', rule: 'V koncovce je král útočná figura. Po výměně dam je první tah často králem do středu.', lesson: 'w2d2',
          games: 'Tempo 15+10. Po výměně dam se vždy zeptej: kde je můj král za 3 tahy?',
          days: [D({ k: 'tac' }, { k: 'end', id: 'e-tempo' }, { k: 'start', id: 'p-king' }), D({ k: 'own' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'tac' }, { k: 'end', id: 'e-reti' }, { k: 'start', id: 'p-nb' }), D({ k: 'own' }, { k: 'end', id: 'e-sq' }, { k: 'start', id: 'p-bb' }), D({ k: 'tac' }, { k: 'guess' }, { k: 'start', id: 'p-out' })] }
      ] },
    { id: 'b3', name: 'Blok 3: Plány ve střední hře', goal: 'Vědět, co hrát, když na šachovnici není taktika: plán podle struktury pěšců.',
      why: 'Když nevíš, co dělat, spotřebuješ čas a sáhneš po náhodném tahu. Plán podle struktury šetří hodiny i chyby. Proto přichází až po bezpečnosti a technice: staví na nich.',
      weeks: [
        { id: 'w7', angle: 'middlegame', title: 'Struktury tvého repertoáru', rule: 'Než začneš počítat, pojmenuj strukturu pěšců a její typický plán.', lesson: 'w2d3',
          games: 'Tempo 15+10, ideálně se svým repertoárem. Po partii si napiš jednou větou, jaký plán jsi hrál.',
          days: [D({ k: 'tac' }, { k: 'guess' }, { k: 'start', id: 'french' }), D({ k: 'own' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'tac' }, { k: 'guess' }, { k: 'start', id: 'slav' }), D({ k: 'own' }, { k: 'cand' }, { k: 'start', id: 'italian' }), D({ k: 'tac' }, { k: 'guess' }, { k: 'turn' })] },
        { id: 'w8', angle: 'quietMove', title: 'Slabá pole a špatné figury', rule: 'Najdi svou nejhorší figuru a zlepši ji. Najdi soupeřovo slabé pole a obsaď ho.', lesson: 'w2d4',
          games: 'Tempo 15+10. Když nevíš co hrát, zlepši nejhorší figuru.',
          days: [D({ k: 'tac' }, { k: 'guess' }, { k: 'start', id: 'iqp' }), D({ k: 'own' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'tac' }, { k: 'guess' }, { k: 'start', id: 'g-lc' }), D({ k: 'own' }, { k: 'cand' }, { k: 'conv' }), D({ k: 'tac' }, { k: 'guess' }, { k: 'turn' })] },
        { id: 'w9', angle: 'kingsideAttack', title: 'Útok na krále a opačné rošády', rule: 'Při opačných rošádách počítej tempa. Obranný tah skoro vždy přichází pozdě.', lesson: 'w3d1',
          games: 'Tempo 15+10. U útoku na krále si před obětí spočítej, kolik figur útočí a kolik brání.',
          days: [D({ k: 'tac' }, { k: 'vis' }, { k: 'turn' }), D({ k: 'own' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'tac' }, { k: 'guess' }, { k: 'start', id: 'scotch' }), D({ k: 'own' }, { k: 'cand' }, { k: 'conv' }), D({ k: 'tac' }, { k: 'vis' }, { k: 'turn' })] }
      ] },
    { id: 'b4', name: 'Blok 4: Propočet, obrana a čas', goal: 'Počítat přesněji, bránit se houževnatě a hospodařit s časem.',
      why: 'Ve 14 z 32 partií jsi spadl pod minutu a 13 chyb padlo právě tam. Propočet a rychlejší rozhodování zmenší časovou tíseň. Obrana horších pozic zachrání body, které se dnes ztrácí bez boje.',
      weeks: [
        { id: 'w10', angle: 'long', title: 'Propočet: kandidáti a hloubka', rule: 'V ostré pozici najdi 3 kandidáty a každý dopočítej do klidné pozice. Pak se rozhodni a už nepřepočítávej.', lesson: 'w3d2',
          games: 'Tempo 15+10. Na ostré pozice si vyhraď čas, v klidných hraj rychleji.',
          days: [D({ k: 'own' }, { k: 'vis' }, { k: 'turn' }), D({ k: 'tac' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'own' }, { k: 'cand' }, { k: 'turn' }), D({ k: 'tac' }, { k: 'vis' }, { k: 'conv' }), D({ k: 'own' }, { k: 'cand' }, { k: 'turn' })] },
        { id: 'w11', angle: 'defensiveMove', title: 'Obrana horších pozic', rule: 'V horší pozici hledej aktivitu a komplikace. Pasivní obrana prohrává pomalu, ale jistě.', lesson: 'w3d3',
          games: 'Tempo 15+10. Nevzdávej se: v horší pozici hledej tah, který soupeři dá nejvíc práce.',
          days: [D({ k: 'tac' }, { k: 'end', id: 'e-def' }, { k: 'start', id: 'p-def' }), D({ k: 'own' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'tac' }, { k: 'end', id: 'e-phil' }, { k: 'start', id: 'philidor' }), D({ k: 'own' }, { k: 'cand' }, { k: 'turn' }), D({ k: 'tac' }, { k: 'vis' }, { k: 'turn' })] },
        { id: 'w12', angle: 'mix', title: 'Turnajový týden a závěrečný test', rule: 'Hraj jako na turnaji: hlídej čas, kontroluj tahy, po partii udělej rozbor.', lesson: 'w3d4',
          games: 'Tempo 15+10, tentokrát 4 partie. Porovnej výsledky a počet chyb s tím, jak jsi hrál před plánem.',
          days: [D({ k: 'own' }, { k: 'cand' }, { k: 'conv' }), D({ k: 'tac' }, { k: 'lesson' }, { k: 'play' }), D({ k: 'own' }, { k: 'vis' }, { k: 'turn' }), D({ k: 'tac' }, { k: 'guess' }, { k: 'conv' }), D({ k: 'own' }, { k: 'cand' }, { k: 'turn' })] }
      ] }
  ]
};

/* ---------- UI: plan card at the top of Dnes ---------- */
{
const A = window.APP, C = A.C, esc = A.esc, V = window.APPVIEWS;
const WEEKS = []; window.PLAN.blocks.forEach(b => b.weeks.forEach(w => WEEKS.push(Object.assign({ block: b }, w))));
const ANG = { mix: 'mix témat', hangingPiece: 'visící figury', fork: 'vidličky', intermezzo: 'mezitahy', advantage: 'proměna výhody', rookEndgame: 'věžové koncovky', endgame: 'koncovky', middlegame: 'střední hra', quietMove: 'tiché tahy', kingsideAttack: 'útok na krále', long: 'dlouhé kombinace', defensiveMove: 'obranné tahy' };
const KIND = {
  own: { name: 'Taktika z tvých partií (5 úloh)', min: 15, flag: 'pz' }, tac: { name: 'Taktika z Lichessu na téma týdne (5 úloh)', min: 15, flag: 'pz' },
  cand: { name: 'Kandidátní tahy a kontrola', min: 10, flag: 'think' }, vis: { name: 'Propočet v hlavě', min: 10, flag: 'think' },
  lesson: { name: 'Lekce zahájení', min: 10 }, end: { name: 'Koncovka', min: 10, flag: 'end' }, guess: { name: 'Hádej tah mistra', min: 10, flag: 'guess' },
  play: { name: 'Dohrávka pozice z lekce', min: 10 }, start: { name: 'Dohrávka typické pozice', min: 10 }, conv: { name: 'Dotáhni svou vyhranou pozici', min: 10 }, turn: { name: 'Dohraj svou prohru', min: 10 },
  rep: { name: 'Opakování', min: 5, flag: 'rep' }
};
const PL = () => { const p = A.P.plan = A.P.plan || {}; p.week = p.week || 0; p.done = p.done || {}; p.games = p.games || {}; p.review = p.review || {}; p.tests = p.tests || {}; p.ptr = p.ptr || {}; return p; };
const dayId = (w, d) => WEEKS[w].id + 'd' + (d + 1);
function curDay() { const p = PL(), w = WEEKS[p.week]; if (!w) return -1; for (let d = 0; d < 5; d++) { const t = p.done[dayId(p.week, d)] || {}; if (!(t.ok)) return d; } return 5; }
function tasksOf(w, d) { return WEEKS[w].days[d]; }
function isDone(w, d, i) { const t = PL().done[dayId(w, d)] || {}; return !!t[i]; }
function setDone(w, d, i) {
  const p = PL(), id = dayId(w, d), t = p.done[id] = p.done[id] || {}; if (t[i]) return; t[i] = true;
  if ([0, 1, 2, 3].every(k => t[k])) { t.ok = A.todayKey(); A.toast('Den ' + (d + 1) + ' z plánu je hotový. 💪'); }
  A.save();
}
/* a daily flag set anywhere in the app ticks the matching task of today's plan day */
function syncFlags() {
  const p = PL(); if (!p.start) return; const d = curDay(); if (d < 0 || d > 4) return;
  const fl = A.P.daily[A.todayKey()] || {}, ts = tasksOf(p.week, d);
  ts.forEach((t, i) => { const f = KIND[t.k].flag; if (f && fl[f] && (p.ptr.started || {})[dayId(p.week, d) + '.' + i]) setDone(p.week, d, i); });
}
const origMark = A.markDaily; A.markDaily = k => { origMark(k); try { syncFlags(); } catch (e) {} };

function label(t, w) {
  if (t.k === 'end') { const e = (window.ENDGAMES || []).find(x => x.id === t.id); return 'Koncovka: ' + (e ? e.title : t.id); }
  if (t.k === 'lesson') { const L = window.LESSONS[WEEKS[w].lesson]; return 'Lekce zahájení: ' + (L ? L.title : ''); }
  if (t.k === 'play') { const x = (window.LESSON_EXTRA[WEEKS[w].lesson] || {}).practice; return 'Dohrávka z lekce' + (x ? ': ' + x.text : ''); }
  if (t.k === 'start') { const s = V.hra && V.hra.startInfo ? V.hra.startInfo(t.id) : null; return 'Dohrávka: ' + (s ? s.name : t.id); }
  if (t.k === 'own' && !(V.taktika && V.taktika.unsolved())) return 'Taktika z Lichessu na téma týdne (5 úloh; tvoje vlastní jsou vyřešené nebo ještě nestažené)';
  if (t.k === 'tac' && WEEKS[w].angle) return 'Taktika z Lichessu: ' + (ANG[WEEKS[w].angle] || WEEKS[w].angle) + ' (5 úloh)';
  return KIND[t.k].name;
}
function launch(w, d, i) {
  const p = PL(), t = tasksOf(w, d)[i], done = () => { setDone(w, d, i); location.hash = '#dnes'; };
  p.ptr.started = p.ptr.started || {}; p.ptr.started[dayId(w, d) + '.' + i] = A.todayKey(); A.save();
  const L = WEEKS[w].lesson, X = window.LESSON_EXTRA[L] || {};
  const hasOwn = A.P.profile && A.P.profile.puzzles && A.P.profile.puzzles.length;
  const play = st => V.hra.startCustom(Object.assign({ level: 'a1900' }, st, { onDone: r => setDone(w, d, i) }));
  switch (t.k) {
    case 'own': V.taktika.open(hasOwn && V.taktika.unsolved() ? 'mine' : 'li'); break;
    case 'tac': V.taktika.open('li'); break;
    case 'cand': case 'vis': location.hash = '#mysleni'; setTimeout(() => { const b = document.querySelector('#v-mysleni .tabs [data-t="' + t.k + '"]'); if (b) b.click(); }, 120); break;
    case 'lesson': if (!V.zahajeni.openLesson(L, done)) A.toast('Lekci se nepodařilo otevřít.'); break;
    case 'end': { const k = (window.ENDGAMES || []).findIndex(x => x.id === t.id); V.koncovky.open(Math.max(0, k)); break; }
    case 'guess': { const gi = Math.max(0, A.K.games.findIndex((g, j) => (A.P.guess[j] || 0) < 60)); A.openGame(gi, 'guess'); break; }
    case 'play': if (X.practice) play(Object.assign({ name: 'Plán: ' + (window.LESSONS[L] || {}).title }, X.practice)); break;
    case 'start': play({ start: t.id, level: 'a2200' }); break;
    case 'conv': case 'turn': {
      const list = t.k === 'conv' ? ((A.P.profile || {}).conv || []) : ((A.P.profile || {}).turns || []);
      if (!list.length) { A.toast('Nejdřív stáhni své partie v Profilu. Zatím hraješ typickou pozici.'); play({ start: t.k === 'conv' ? 'p-rr' : 'p-king', level: 'a2200' }); break; }
      const key = t.k + 'I', n = p.ptr[key] = ((p.ptr[key] || 0) % list.length), x = list[n]; p.ptr[key] = n + 1; A.save();
      play({ fen: x.fen, side: x.me, level: t.k === 'conv' ? 'amax' : 'a2200', name: (t.k === 'conv' ? 'Dotáhni výhru: ' : 'Dohraj prohru: ') + (x.date || '') + ' ' + (x.opening || '').split(':')[0],
        text: t.k === 'conv' ? 'Tady jsi měl výhodu ' + (x.e / 100).toFixed(1) + '. Hraj jednoduše: vyměňuj figury, hlídej soupeřovy šachy a braní.' : 'Tady jsi zahrál ' + x.played + ' a partie se zlomila. Najdi lepší tah a dohraj.' });
      break; }
    case 'rep': { const due = V.zahajeni.dueCount(), idd = V.zahajeni.ideasDue(); if (due && !idd) V.zahajeni.startDue(); else V.zahajeni.startIdeas(); break; }
  }
}

/* weekly test: positions from the opening lesson + master combinations + own mistakes; answers checked by a list or by Stockfish */
const TS = { on: false };
function buildTest(w) {
  const items = [], L = WEEKS[w].lesson, X = window.LESSON_EXTRA[L] || {};
  (X.test || []).forEach(t => { let pos = C.start(); for (const s of t.moves.split(' ')) { const m = C.parseSan(pos, s); if (!m) break; pos = C.apply(pos, m); } items.push({ pos, ok: t.ok, why: t.why, src: 'Zahájení' }); });
  const K = A.K.puzzles || [], pr = A.P.profile;
  for (let j = 0; items.length < 4 && j < K.length; j++) { const q = K[(w * 3 + j) % K.length], g = A.GAMES[q.g]; if (!g || !g.main[q.ply] || !g.main[q.ply + 1]) continue; items.push({ pos: g.main[q.ply].pos, game: g.main[q.ply + 1].move, why: q.title + ' (' + g.meta.short + ')', src: 'Kombinace mistrů' }); }
  if (pr && pr.puzzles) pr.puzzles.slice((w * 2) % Math.max(1, pr.puzzles.length)).slice(0, 2).forEach(x => items.push({ pos: C.fromFen(x.fen.split(' ').length === 4 ? x.fen + ' 0 1' : x.fen), bad: x.played, why: 'Pozice z tvé partie (' + (x.date || '') + ').', src: 'Tvoje partie' }));
  while (items.length < 6 && K.length) { const q = K[(w * 5 + items.length) % K.length], g = A.GAMES[q.g]; if (!g.main[q.ply + 1]) break; items.push({ pos: g.main[q.ply].pos, game: g.main[q.ply + 1].move, why: q.title + ' (' + g.meta.short + ')', src: 'Kombinace mistrů' }); }
  return items.slice(0, 6);
}
async function checkMove(it, m) {
  const san = C.san(it.pos, m), same = (a, b) => a && b && a.from === b.from && a.to === b.to;
  if (it.ok) return { good: it.ok.some(x => same(C.parseSan(it.pos, x), m)), best: it.ok[0] };
  if (it.bad && san.replace(/[+#]/g, '') === it.bad.replace(/[+#]/g, '')) return { good: false, best: null, msg: 'Tohle je tah z tvé partie, který byl chybou.' };
  if (it.game && same(it.game, m)) return { good: true, best: C.san(it.pos, it.game) };
  if (!window.Engine || window.Engine.status.kind !== 'stockfish') return { good: false, best: it.game ? C.san(it.pos, it.game) : '?' };
  const r0 = await window.Engine.analyse(it.pos, { depth: 14 }), best = r0.lines[0];
  const r1 = await window.Engine.analyse(C.apply(it.pos, m), { depth: 12 });
  const mine = r1.terminal === 'mate' ? 100000 : r1.terminal === 'stalemate' ? 0 : -(r1.lines[0] ? r1.lines[0].score : 0);
  return { good: !best || best.score - mine <= 60, best: best ? C.san(it.pos, C.fromUci(it.pos, best.pv[0])) : '?' };
}

const host = document.createElement('div'); host.id = 'planCard';
const st = document.createElement('style');
st.textContent = '#planCard{margin-bottom:16px}#planCard .pc{padding:18px}#planCard h2{margin:0 0 4px;font-size:22px}#planCard .rule{border-left:4px solid var(--green);padding:8px 12px;background:var(--panel2);border-radius:4px;margin:10px 0;font-weight:600}' +
  '#planCard .pt{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}#planCard .pt .ck{width:30px;height:30px;border-radius:50%;border:2px solid var(--line);display:flex;align-items:center;justify-content:center;font-weight:700}#planCard .pt.done .ck{background:var(--green);border-color:var(--green);color:#fff}' +
  '#planCard .pt h4{margin:0;font-size:16px}#planCard .pt details{font-size:13px;color:var(--muted);margin-top:2px}#planCard .pt summary{cursor:pointer}#planCard .days{display:flex;gap:6px;margin:8px 0}#planCard .days span{flex:1;height:8px;border-radius:4px;background:var(--panel2);border:1px solid var(--line)}#planCard .days span.on{background:var(--green);border-color:var(--green)}#planCard .days span.cur{outline:2px solid var(--blue)}' +
  '#planCard .wk{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px;margin-top:12px}#planCard .wk>div{border:1px solid var(--line);border-radius:6px;padding:10px}#planCard .wk h4{margin:0 0 4px;font-size:15px}#planCard .wk p{margin:0 0 8px;font-size:13px;color:var(--muted)}' +
  '#planCard .ov li{margin:3px 0}#planCard .ov .now{font-weight:700}#planCard .ov .ok{color:var(--green)}#ptBoard{max-width:420px}';
document.head.appendChild(st);

function render() {
  const sec = document.getElementById('v-dnes'); if (!sec) return;
  if (!host.parentNode) sec.insertBefore(host, sec.firstChild);
  if (TS.on) return renderTest();
  const p = PL();
  if (!p.start) {
    host.innerHTML = '<div class="card pc"><h2>Tréninkový plán na 12 týdnů</h2><p>Plán je postavený podle rozboru tvých partií. Pořadí bloků odpovídá tomu, co ti bere nejvíc bodů: <b>1) bezpečnost tahu a taktika</b>, <b>2) proměna výhody a koncovky</b>, <b>3) plány ve střední hře</b>, <b>4) propočet, obrana a čas</b>. Zahájení je jen jedna lekce týdně.</p>' +
      '<p class="small muted">Každý den asi 40 minut, 5 dní v týdnu: taktika, téma týdne, dohrávka pozice a opakování. Týdně 3 partie tempem 15+10, rozbor jedné z nich a krátký test.</p><button class="btn pri" id="plStart">Začít plán</button></div>';
    host.querySelector('#plStart').onclick = () => { p.start = A.todayKey(); A.save(); render(); };
    return;
  }
  syncFlags();
  if (p.week >= WEEKS.length) { host.innerHTML = '<div class="card pc"><h2>Plán je dokončený 🏆</h2><p>Prošel jsi všech 12 týdnů. Porovnej v Profilu svoje skóre za černé a počet hrubých chyb s tím, jak jsi začínal.</p><button class="btn" id="plAgain">Začít znovu</button></div>'; host.querySelector('#plAgain').onclick = () => { A.P.plan = { start: A.todayKey() }; A.save(); render(); }; return; }
  const W = WEEKS[p.week], d = curDay(), b = W.block;
  const dayHtml = d <= 4 ? tasksOf(p.week, d).map((t, i) => {
    const dn = isDone(p.week, d, i), K = KIND[t.k];
    return '<div class="pt' + (dn ? ' done' : '') + '"><span class="ck">' + (dn ? '✓' : i + 1) + '</span><div><h4>' + esc(label(t, p.week)) + ' <span class="small muted">· ' + K.min + ' min</span></h4><details><summary>Proč</summary>' + esc(window.PLAN_WHY[t.k === 'own' && !(A.P.profile && A.P.profile.puzzles && A.P.profile.puzzles.length) ? 'tac' : t.k] || '') + '</details></div>' +
      '<div class="row"><button class="btn' + (dn ? '' : ' pri') + ' sm" data-go="' + i + '">' + (dn ? 'Znovu' : 'Začít') + '</button>' + (dn ? '' : '<button class="btn sm" data-ok="' + i + '" title="Označit jako hotové">✓</button>') + '</div></div>';
  }).join('') : '<p class="note fb-ok" style="font-weight:400">Všech 5 dní tohoto týdne je hotových. Zbývá test týdne.</p>';
  const g = p.games[W.id] || 0, rv = !!p.review[W.id], ts = p.tests[W.id];
  host.innerHTML = '<div class="card pc"><div class="small muted">' + esc(b.name) + ' · týden ' + (p.week + 1) + ' z 12</div><h2>' + esc(W.title) + '</h2>' +
    '<div class="rule">Pravidlo týdne: ' + esc(W.rule) + '</div>' +
    '<details><summary class="small">Proč tento blok</summary><p class="small">' + esc(b.goal + ' ' + b.why) + '</p></details>' +
    '<div class="days">' + [0, 1, 2, 3, 4].map(k => '<span class="' + ((PL().done[dayId(p.week, k)] || {}).ok ? 'on' : '') + (k === d ? ' cur' : '') + '"></span>').join('') + '</div>' +
    (d <= 4 ? '<h3 style="margin:6px 0 0">Den ' + (d + 1) + ' z 5 · asi 40 minut</h3>' : '') + dayHtml +
    '<div class="wk">' +
      '<div><h4>♟ Partie týdne: ' + g + '/' + (p.week === 11 ? 4 : 3) + '</h4><p>' + esc(W.games) + '</p><details class="small muted"><summary>Proč</summary>' + esc(window.PLAN_WHY.games) + '</details><button class="btn sm" id="plG">+1 sehraná partie</button></div>' +
      '<div><h4>' + (rv ? '✓ ' : '') + 'Rozbor partie</h4><p>Jednu partii týdne rozeber: nejdřív sám, bez enginu, zapiš 3 klíčové momenty. Pak je zkontroluj s enginem.</p><details class="small muted"><summary>Proč</summary>' + esc(window.PLAN_WHY.review) + '</details><button class="btn sm" id="plR">' + (rv ? 'Hotovo ✓' : 'Označit jako hotový') + '</button></div>' +
      '<div><h4>' + (ts && ts.pass ? '✓ ' : '') + 'Test týdne' + (ts ? ': ' + ts.score + '/' + ts.n : '') + '</h4><p>6 pozic: zahájení, kombinace a pozice z tvých partií. Na postup potřebuješ aspoň 4.</p><details class="small muted"><summary>Proč</summary>' + esc(window.PLAN_WHY.test) + '</details><button class="btn sm' + (d > 4 ? ' pri' : '') + '" id="plT">Spustit test</button></div>' +
    '</div>' +
    '<details class="ov" style="margin-top:12px"><summary class="small">Celý plán</summary>' + window.PLAN.blocks.map(bb => '<p style="margin:8px 0 2px"><b>' + esc(bb.name) + '</b><br><span class="small muted">' + esc(bb.goal) + '</span></p><ul class="small">' + bb.weeks.map(ww => { const k = WEEKS.findIndex(x => x.id === ww.id), t = p.tests[ww.id]; return '<li class="' + (k === p.week ? 'now' : k < p.week ? 'ok' : '') + '">' + (k < p.week ? '✓ ' : '') + 'Týden ' + (k + 1) + ': ' + esc(ww.title) + (t ? ' · test ' + t.score + '/' + t.n : '') + '</li>'; }).join('') + '</ul>').join('') +
    '<p class="small muted">Týden si můžeš i přeskočit nebo zopakovat: <button class="btn sm" id="plPrev">◀ Předchozí týden</button> <button class="btn sm" id="plNext">Další týden ▶</button></p></details></div>';
  host.querySelectorAll('[data-go]').forEach(x => x.onclick = () => launch(p.week, d, +x.dataset.go));
  host.querySelectorAll('[data-ok]').forEach(x => x.onclick = () => { setDone(p.week, d, +x.dataset.ok); render(); });
  host.querySelector('#plG').onclick = () => { p.games[W.id] = g + 1; A.save(); render(); };
  host.querySelector('#plR').onclick = () => { p.review[W.id] = !rv; A.save(); render(); };
  host.querySelector('#plT').onclick = () => startTest();
  host.querySelector('#plPrev').onclick = () => { if (p.week > 0) { p.week--; A.save(); render(); } };
  host.querySelector('#plNext').onclick = () => { p.week++; A.save(); render(); };
}

let tBoard = null;
function startTest() { const p = PL(); TS.on = true; TS.items = buildTest(p.week); TS.i = 0; TS.score = 0; TS.res = []; TS.msg = ''; TS.answered = false; TS.busy = false; render(); }
function renderTest() {
  const p = PL(), W = WEEKS[p.week], it = TS.items[TS.i];
  if (!it) {
    const n = TS.items.length, pass = TS.score >= Math.ceil(n * 2 / 3);
    p.tests[W.id] = { score: TS.score, n, pass, date: A.todayKey() }; A.save();
    host.innerHTML = '<div class="card pc"><h2>Test týdne: ' + TS.score + '/' + n + '</h2><p>' + (pass ? 'Téma sedí, můžeš postoupit na další týden.' : 'Téma ještě nesedí. Doporučuji týden zopakovat: znovu projdi dny a test zkus za pár dní.') + '</p>' +
      '<ul class="small">' + TS.res.map((r, k) => '<li>' + (r.good ? '✓' : '✗') + ' ' + esc(TS.items[k].src) + ': ' + esc(r.san) + (r.good ? '' : ' (lepší ' + esc(r.best || '?') + ')') + ' · ' + esc(TS.items[k].why || '') + '</li>').join('') + '</ul>' +
      '<div class="row">' + (pass ? '<button class="btn pri" id="tNext">Další týden ▶</button>' : '<button class="btn pri" id="tRep">Zopakovat týden</button><button class="btn" id="tNext">Pokračovat i tak</button>') + '<button class="btn" id="tBack">Zpět</button></div></div>';
    const next = host.querySelector('#tNext'); if (next) next.onclick = () => { TS.on = false; p.week++; A.save(); render(); };
    const rep = host.querySelector('#tRep'); if (rep) rep.onclick = () => { TS.on = false; for (let k = 0; k < 5; k++) delete p.done[dayId(p.week, k)]; A.save(); render(); };
    host.querySelector('#tBack').onclick = () => { TS.on = false; render(); };
    return;
  }
  host.innerHTML = '<div class="card pc"><div class="small muted">Test týdne ' + (p.week + 1) + ' · pozice ' + (TS.i + 1) + ' z ' + TS.items.length + ' · ' + esc(it.src) + '</div><h2>' + (it.pos.turn === 'w' ? 'Bílý' : 'Černý') + ' na tahu: najdi nejlepší tah</h2>' +
    '<div id="ptBoard"></div><p class="note ' + (TS.cls || '') + '" style="font-weight:400" id="tMsg">' + esc(TS.msg || 'Zahraj tah na šachovnici. Máš jeden pokus.') + '</p>' +
    '<div class="row">' + (TS.answered ? '<button class="btn pri" id="tGo">Další ▶</button>' : '') + '<button class="btn" id="tQuit">Ukončit test</button></div></div>';
  tBoard = A.Board(host.querySelector('#ptBoard'), { id: A.newBoardId(), onMove: m => testMove(m) });
  tBoard.set({ pos: TS.answered ? TS.after || it.pos : it.pos, orient: it.pos.turn, last: TS.answered ? TS.last : null, shapes: TS.shapes || [], interactive: !TS.answered && !TS.busy });
  const go = host.querySelector('#tGo'); if (go) go.onclick = () => { TS.i++; TS.answered = false; TS.msg = ''; TS.cls = ''; TS.shapes = []; TS.after = null; TS.last = null; renderTest(); };
  host.querySelector('#tQuit').onclick = () => { TS.on = false; render(); };
}
async function testMove(m) {
  if (TS.answered || TS.busy) return;
  const it = TS.items[TS.i], san = C.san(it.pos, m);
  TS.busy = true; TS.msg = 'Ověřuji…'; TS.cls = ''; renderTest();
  let r; try { r = await checkMove(it, m); } catch (e) { r = { good: false, best: '?' }; }
  TS.busy = false; TS.answered = true; TS.after = C.apply(it.pos, m); TS.last = m;
  TS.res.push({ good: r.good, san, best: r.best }); if (r.good) TS.score++;
  TS.cls = r.good ? 'fb-ok' : 'fb-no';
  TS.msg = (r.good ? 'Správně! ' : (r.msg ? r.msg + ' ' : san + ' není nejlepší. ') + (r.best ? 'Lepší je ' + r.best + '. ' : '')) + (it.why || '');
  const bm = r.best && r.best !== '?' ? C.parseSan(it.pos, r.best) : null;
  TS.shapes = !r.good && bm ? [{ type: 'arrow', from: bm.from, to: bm.to, color: 'g' }] : [];
  renderTest();
}

const prev = V.dnes.render; V.dnes.render = () => { prev(); render(); };
window.PLANUI = { render, weeks: WEEKS, testMove: m => testMove(m), test: () => TS };
}
