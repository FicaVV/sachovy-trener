/* Repertoire v2: openings as trees built from chapters (each chapter = one line from move 1, a drill unit).
   Chapter pgn: SAN tokens with {comments}; [%f N] in a comment marks how often the opponent plays that move (3 často, 2 občas, 1 zřídka).
   Guide plans: moves = position from the start, shapes = [%cal]-style list (Gc7c5 = green arrow c7-c5, Ye5 = yellow square). */
(function () {
const L = window.REP_LEGACY;
const legacy = id => L.lines.find(l => l.id === id);
const fromLegacy = id => { const l = legacy(id); return { id: l.id, name: l.name, moves: l.moves, notes: l.notes, dev: l.dev }; };

const FRENCH = {
  id: 'fr', group: 'be4', side: 'b', name: 'Francouzská obrana', start: 'e4 e6',
  intro: 'Pevná obrana, ve které černý nechá bílého postavit centrum a pak ho podkopává údery …c5 a …f6. Hrajeme klasický systém 3.Nc3 Nf6 (proti 3.Nc3 i 3.Nd2), proti postupové variantě 3…c5 s …Qb6. Strategicky jasné pozice, kde rozhoduje pochopení struktury víc než teorie.',
  guide: {
    structure: 'Pěšcový řetězec bílého d4–e5 proti černému e6–d5. Bílý má prostor na královském křídle a útočí tam (f4–f5, Qg4, Bxh7+). Černý hraje na dámském křídle a útočí na základnu řetězce d4: …c5, …Nc6, …Qb6, často …f6 proti hlavě řetězce e5.',
    plans: [
      { t: 'Úder …c5: útok na základnu řetězce', txt: 'Nejdůležitější tah francouzské. Pěšec d4 drží celý bílý řetězec; když padne, e5 visí ve vzduchu. Proto skoro vždy …c5, …Nc6 a …Qb6.', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6', shapes: 'Gc5d4,Gc6d4,Gb6d4,Rd4' },
      { t: 'Úder …f6: útok na hlavu řetězce', txt: 'Když bílý drží d4 pevně, černý podkope e5 tahem …f6. Otevře se sloupec f pro věž a černé figury dostanou pole e5 a e4. Riziko: oslabené pole e6 a diagonála a2–g8.', moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4', shapes: 'Gf7f6,Re5,Ye6' },
      { t: 'Tlak na d4 ze všech stran', txt: 'Typická sestava černého: jezdec c6, druhý jezdec přes e7 nebo h6 na f5, dáma b6. Na d4 pak míří až čtyři figury a bílý musí bránit místo útočit.', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6 Nc3 Nf5', shapes: 'Gc6d4,Gf5d4,Gb6d4,Rd4' },
      { t: 'Plán bílého: útok na krále', txt: 'Bílý má prostor na královském křídle. Hlídej oběť Bxh7+ (řecký dar), postup f4–f5 a výpad Qg4. Nerošuj automaticky, dokud jezdec f6 nemůže hlídat h7.', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3', shapes: 'Rd3h7,Rf3g5,Rh7' }
    ],
    maneuvers: [
      'Špatný bělopolný střelec c8: aktivuj ho přes …b6 a …Ba6 (výměna za dobrého bílého střelce) nebo přes …Bd7–e8–h5.',
      'Jezdec g8 často přes e7 nebo h6 na f5, kde tlačí na d4 a brání královské křídlo.',
      'Po …cxd4 a cxd4 patří černé dámě pole b6 a černé věži sloupec c.',
      'Proti postupové variantě: když bílý hraje a3 a b4, odpověz …c4 a postav jezdce na a5 nebo b3.'
    ],
    tactics: [
      'Řecký dar Bxh7+: hrozí, když černý rošuje bez jezdce na f6 a bílý má střelce na d3, jezdce na f3 a dámu, která se dostane na h5 (viz past ve Steinitzově variantě).',
      'Šach Bb5+ po braní na d4: odkryje dámu d1 proti d4 (past v postupové variantě).',
      'Oběť jezdce na e6 nebo d5 po otevření sloupce f nebo e, když černý král zůstal v centru.',
      'Nxe5 nebo fxe5 po …f6: počítej, jestli černý ustojí výměny na e5.'
    ],
    endgames: [
      'Koncovka s jezdcem proti špatnému bělopolnému střelci je typický cíl bílého. Černý musí včas vyměnit střelce c8 nebo ho aktivovat.',
      'Po výměně dam ve výměnné variantě rozhoduje aktivita věží na otevřeném sloupci e.',
      'Izolovaný pěšec d5 černého (po …cxd4 exd4 a dxc4) je v koncovce slabinou, ve střední hře zdrojem aktivity.'
    ],
    mistakes: [
      'Zapomenutý úder …c5. Bez něj bílý v klidu útočí na královském křídle.',
      'Předčasné …f6, když bílý může vzít exf6 a obsadit e5 jezdcem nebo dát šach na h5.',
      'Rošáda do útoku, když na f6 chybí jezdec a bílý má Bd3 a Nf3.',
      'Braní …Nxd4 bez kontroly šachu Bb5+.'
    ]
  },
  traps: [
    { id: 'fr-t1', title: 'Šach Bb5+ v postupové variantě', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4', find: 'w', solution: 'Bb5+', text: 'Černý vzal pěšce d4 a myslí si, že vyhrál. Šach Bb5+ odkryje bílou dámu na d1 proti dámě na d4 a černý o ni přijde. Proto v této pozici hraj 7…Bd7 a teprve po rošádě bílého …Nxd4.' },
    { id: 'fr-t2', title: 'Řecký dar Bxh7+', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3 O-O', find: 'w', solution: 'Bxh7+', text: 'Černý zarošoval, ale jezdec už nestojí na f6 a h7 nikdo nebrání. Po Bxh7+ Kxh7 Ng5+ a Qh5 má bílý drtivý útok, Stockfish hodnotí pozici asi na +2. Správně je 8…f6 a nejdřív otevřít hru.' }
  ],
  chapters: [
    { id: 'fr-adv-be2', name: 'Postupová 3.e5: 6.Be2', pgn: 'e4 e6 {[%f 3] Francouzská obrana. Černý připravuje …d5 a chce bojovat o centrum pěšci, ne figurami.} d4 d5 e5 {[%f 3] Postupová varianta. Bílý zabere prostor a zablokuje střelce c8.} c5 {Hned útok na základnu řetězce d4. Toto je hlavní myšlenka celé francouzské.} c3 {[%f 3]} Nc6 {Další figura míří na d4.} Nf3 Qb6 {Dáma tlačí na d4 a b2. Bílý nemůže v klidu vyvinout střelce c1.} Be2 {[%f 2] Klidné kryté pokračování: střelec uvolní místo pro rošádu.} cxd4 cxd4 Nh6 {Jezdec jde přes h6 na f5, kde napadá d4. Na e7 by bránil střelci f8.} Nc3 Nf5 {Na d4 míří jezdci c6 a f5 a dáma b6. Bílý musí bránit.} Na4 {Bílý vyhání dámu a chce Bc3 nebo b4.} Qa5+ Bd2 Bb4 {Výměna černopolných střelců oslabí bílá pole a d4.} Bc3 b5 {Aktivní hra: jezdec a4 je napaden a černý získává prostor na dámském křídle. Pozice je vyrovnaná.}' },
    { id: 'fr-adv-a3', name: 'Postupová 3.e5: 6.a3', pgn: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 {[%f 3] Bílý chce b4 a vyměnit pěšce c5 nebo zabrat prostor na dámském křídle.} c4 {Černý uzavře dámské křídlo a zabrání b4 s výměnou. Pole b3 je teď slabé.} Nbd2 Na5 {Jezdec míří na b3. Plán: …Bd7, …Ne7–c6 a …O-O-O nebo …h5 proti g4. Bílý hraje na královském křídle, černý drží dámské.}' },
    { id: 'fr-adv-bd3', name: 'Postupová 3.e5: 6.Bd3 (gambit)', pgn: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 {[%f 2] Gambit Milnera-Barryho. Bílý nabízí pěšce d4 za vývoj.} cxd4 cxd4 Bd7 {Pozor: 7…Nxd4? 8.Nxd4 Qxd4 9.Bb5+ a černý přijde o dámu. Nejdřív …Bd7, aby šach z b5 nehrozil.} O-O Nxd4 {Teď je braní bezpečné.} Nxd4 Qxd4 Nc3 {Bílý má za pěšce rychlejší vývoj.} a6 {Brání Nb5 a připravuje …Ne7–c6. Na …Qxe5 nespěchej, otevřel bys bílému sloupec e.} Qe2 Ne7 {Jezdec jde na c6 a zpevní obranu. Černý má pěšce navíc a Stockfish ho hodnotí lépe.}' },
    { id: 'fr-adv-na3', name: 'Postupová 3.e5: 6.Na3', pgn: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Na3 {[%f 1] Jezdec jde přes c2 a kryje d4.} cxd4 cxd4 Bxa3 {Výměnou černý zdvojí bílé pěšce na sloupci a.} bxa3 Nge7 {Jezdec jde na f5. Bílý má dvojici střelců, černý lepší strukturu.}' },
    { id: 'fr-adv-dxc5', name: 'Postupová 3.e5: 4.dxc5', pgn: 'e4 e6 d4 d5 e5 c5 dxc5 {[%f 1] Bílý vzdá řetězec a chce udržet pole d4 a e5 figurami.} Nc6 Nf3 Bxc5 {Černý vrací pěšce s rychlým vývojem.} Bd3 f6 {Ihned podkopat e5, dokud je bílý nevyvinutý.} Qe2 fxe5 Nxe5 Nf6 {Černý má volnou hru a silné centrum. Vyrovnaná pozice.}' },
    { id: 'fr-st-f4', name: 'Steinitzova 4.e5 Nfd7 5.f4', pgn: 'e4 e6 d4 d5 Nc3 {[%f 3] Hlavní pokračování. Jezdec kryje e4.} Nf6 {Klasický systém. Útok na e4 nutí bílého k rozhodnutí.} e5 {[%f 3] Steinitzova varianta.} Nfd7 {Jezdec uhne a připraví …c5.} f4 {[%f 3] Bílý drží e5 pěšcem a připravuje f5.} c5 Nf3 Nc6 Be3 {Bílý hlídá d4 třemi figurami.} cxd4 Nxd4 Bc5 {Výměna na d4 odvede bílé figury z obrany královského křídla.} Qd2 O-O {Teď je rošáda bezpečná, bílý nemá Bd3.} O-O-O a6 {Ostrá pozice s opačnými rošádami. Černý útočí pěšci …b5–b4 a …Qa5, bílý tahy h4–h5 a f5. Rozhoduje rychlost.}' },
    { id: 'fr-st-nce2', name: 'Steinitzova: 5.Nce2', pgn: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nce2 {[%f 2] Jezdec uhne, aby bílý mohl podpořit d4 pěšcem c3.} c5 c3 Nc6 f4 Qb6 {Typický tlak na d4 a b2.} Nf3 f6 {Podkop hlavy řetězce. Bílý má velké centrum, které musí udržet.}' },
    { id: 'fr-st-nf3', name: 'Steinitzova: 5.Nf3', pgn: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 {[%f 2] Rychlý vývoj, bez f4.} c5 dxc5 {Bílý se vzdá d4, aby získal pole d4 pro figury.} Nc6 Bf4 Bxc5 Bd3 f6 {Pozor na past: 8…O-O? 9.Bxh7+! Nejdřív otevřít sloupec f.} exf6 Nxf6 O-O O-O {Černý má aktivní figury a centrum e6–d5. Pěšec e6 je ale slabší, hlídej ho.}' },
    { id: 'fr-burn', name: 'Burnova 4.Bg5 dxe4: 6.Bxf6', pgn: 'e4 e6 d4 d5 Nc3 Nf6 Bg5 {[%f 3] Vazba jezdce.} dxe4 {Burnova varianta. Černý uvolní centrum a získá pevnou pozici bez velké teorie.} Nxe4 Be7 Bxf6 {[%f 3]} Bxf6 {Černý má dvojici střelců. Plán: …Nd7, …O-O, pak …c5 nebo …b6 s …Bb7.} Nf3 Nd7 Qd2 O-O O-O-O b6 {Střelec jde na b7 na dlouhou diagonálu. Bílý má prostor, černý pevnou pozici a dva střelce.}' },
    { id: 'fr-burn-nxf6', name: 'Burnova: 6.Nxf6+', pgn: 'e4 e6 d4 d5 Nc3 Nf6 Bg5 dxe4 Nxe4 Be7 Nxf6+ {[%f 2]} Bxf6 Bxf6 Qxf6 {Výměny ulehčují obranu. Černý chce …O-O, …Rd8 a úder …c5 nebo …e5.} Nf3 O-O Qd2 Rd8 {Tlak na d4 připravuje …c5. Pozice je vyrovnaná.}' },
    { id: 'fr-nc3-exd5', name: '3.Nc3 Nf6 4.exd5', pgn: 'e4 e6 d4 d5 Nc3 Nf6 exd5 {[%f 1] Výměnná struktura.} exd5 Bd3 c5 {Aktivní pokračování: černý chce …c4 nebo izolovaného pěšce s volnou hrou.}' },
    { id: 'fr-tar', name: 'Tarraschova 3.Nd2: 7.Ne2', pgn: 'e4 e6 d4 d5 Nd2 {[%f 3] Tarraschova varianta. Jezdec neblokuje pěšce c, bílý chce c3.} Nf6 {Stejný systém jako proti 3.Nc3.} e5 {[%f 3]} Nfd7 Bd3 c5 c3 Nc6 Ne2 {[%f 3] Bílý chce Nf3 a pevně držet d4.} cxd4 cxd4 f6 {Podkop e5. Po výměně vznikne struktura s opožděným pěšcem e6, ale aktivními figurami.} exf6 Nxf6 Nf3 Bd6 O-O Qc7 {Dáma a střelec míří na h2, pole e5 patří černému.} Nc3 a6 {Brání Nb5. Plán: …O-O, …Bd7, …Rae8 a úder …e5. Bílý cílí na e6 a pole e5.}' },
    { id: 'fr-tar-ngf3', name: 'Tarraschova: 7.Ngf3 (gambit)', pgn: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ngf3 {[%f 2] Bílý nabízí pěšce d4.} Qb6 O-O cxd4 cxd4 Nxd4 Nxd4 Qxd4 Nf3 Qb6 {Černý má pěšce navíc. Bílý má vývoj a tlak; hraj …Bc5 nebo …Be7, …O-O a nespěchej s …f6.}' },
    { id: 'fr-tar-f4', name: 'Tarraschova: 5.f4', pgn: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 f4 {[%f 1]} c5 c3 Nc6 Ndf3 Qb6 g3 cxd4 cxd4 Bb4+ {Šach připomene, že bílý král nemá kam. Černý má pohodlnou hru proti přetaženému centru.}' },
    { id: 'fr-ex', name: 'Výměnná 3.exd5: 4.Bd3', pgn: 'e4 e6 d4 d5 exd5 {[%f 2] Výměnná varianta. Symetrie, ale černý střelec c8 je teď volný.} exd5 Bd3 {[%f 2]} Nc6 {Tlak na d4. Černý se nebojí aktivní hry.} c3 Bd6 Nf3 Nge7 {Jezdec na e7 nechá volnou cestu pěšci f a kryje d5.} O-O Bg4 {Vazba jezdce a tlak na d4. Černý může hrát i …Qd7 a velkou rošádu.}' },
    { id: 'fr-ex-nf3', name: 'Výměnná: 4.Nf3', pgn: 'e4 e6 d4 d5 exd5 exd5 Nf3 {[%f 2]} Nf6 Bd3 Bd6 O-O O-O Bg5 Bg4 {Symetrická pozice. Rozhoduje aktivita figur a boj o pole e4 a e5.}' },
    { id: 'fr-ex-c4', name: 'Výměnná: 4.c4', pgn: 'e4 e6 d4 d5 exd5 exd5 c4 {[%f 1] Bílý chce hrát s izolovaným pěšcem.} Nf6 Nc3 Be7 Nf3 O-O Be2 dxc4 Bxc4 Nbd7 {Bílý má izolovaného pěšce d4. Černý blokuje pole d5 (…Nb6) a měňte figury.}' },
    { id: 'fr-kia', name: 'Královská indická útočná 2.d3', pgn: 'e4 e6 d3 {[%f 2] Systém s fianchettem. Bílý chce e5 a útok na krále.} d5 Nd2 Nf6 Ngf3 c5 g3 Nc6 Bg2 Be7 O-O O-O Re1 b5 {Černý útočí na dámském křídle, dřív než bílý na královském.}' },
    { id: 'fr-qe2', name: '2.Qe2', pgn: 'e4 e6 Qe2 {[%f 1] Čigorinův tah: brání …d5 vazbou na e4.} c5 Nf3 Nc6 g3 g6 Bg2 Bg7 O-O Nge7 {Sicilská sestava. Černý kontroluje d4 a hraje …d6 nebo …d5 později.}' },
    { id: 'fr-c4', name: '2.c4', pgn: 'e4 e6 c4 {[%f 1]} d5 exd5 exd5 cxd5 Nf6 Bb5+ Nbd7 Nc3 Be7 {Černý vrátí pěšce na d5 a bude mít rychlejší vývoj.}' },
    { id: 'fr-f4', name: '2.f4', pgn: 'e4 e6 f4 {[%f 1]} d5 e5 c5 Nf3 Nc6 c3 Nh6 {Jezdec jde na f5 jako v postupové variantě. Černý má pohodlnou hru.}' }
  ]
};

const SLAV = {
  id: 'sl', group: 'bd4', side: 'b', name: 'Slovanská obrana', start: 'd4 d5 c4 c6',
  intro: 'Černý kryje d5 pěšcem c6, ne e6, takže bělopolný střelec c8 může ven na f5 nebo g4. Tím odpadá hlavní slabina dámského gambitu odmítnutého. Pevná, logická obrana, která dobře navazuje na tvou francouzskou: stejný boj o centrum, ale s aktivním střelcem.',
  guide: {
    structure: 'Pěšci c6–d5 a po …dxc4 a …e6 struktura c6–e6 proti d4–e3. Černý drží d5 a pole e4, bílý se snaží o e4 a e5. Střelec c8 stojí aktivně venku na f5 nebo g6 a pěšec e6 tvoří zeď.',
    plans: [
      { t: 'Střelec ven před …e6', txt: 'Hlavní výhoda slovanské: nejdřív …Bf5, teprve pak …e6. Kdyby šel pěšec na e6 dřív, střelec c8 by zůstal zavřený jako ve francouzské.', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5', shapes: 'Gc8f5,Ye4' },
      { t: 'Kontrola pole e4', txt: 'Střelec f5, jezdec f6 a často …Bb4 brání bílému postup e4. Když bílý e4 prosadí, černý střelec ustupuje na g6 a hraje …Bh5 nebo …c5.', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4', shapes: 'Gf5e4,Gf6e4,Gb4c3,Ye4' },
      { t: 'Údery …c5 a …e5', txt: 'Když má černý vyvinuto, uvolní hru jedním z úderů. …e5 otevře střelce e7 a vymění bílý střed, …c5 útočí na d4. Bez úderu by byl černý jen pasivní.', moves: 'd4 d5 c4 c6 Nf3 Nf6 Qc2 dxc4 Qxc4 Bf5 Nc3 e6 g3 Nbd7 Bg2 Be7 O-O O-O', shapes: 'Gc6c5,Ge6e5' },
      { t: 'Hlídej b7 po Qb3', txt: 'Když střelec opustí c8, pěšec b7 je bez obrany. Na Qb3 odpovídej …Qb6 nebo …Qc7, ne vývojem jezdce.', moves: 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 cxd5 cxd5 Qb3', shapes: 'Rb3b7,Rb7' }
    ],
    maneuvers: [
      'Střelec c8 přes f5 na g6 nebo h5, kde vázne jezdce f3.',
      'Jezdec b8 přes d7, odkud podpoří úder …e5 nebo …c5.',
      'Proti tahu a4 použij pole b4 pro střelce: tlak na c3 brání e4.',
      'Ve výměnné variantě hraj zrcadlově: …Nc6, …Bf5, …e6 a …Bb4 nebo …Bd6.'
    ],
    tactics: [
      'Qb3 s útokem na b7 po odchodu střelce c8 (viz past).',
      'Ne5 s tlakem na c6 a f7 v kombinaci s Qb3 nebo Qa4.',
      'Oběť …Bxe4 na e4 v některých liniích s 6.Ne5, kde černý dostane za figuru tři pěšce a útok.',
      'Po …b5 při držení pěšce c4: a4 a tlak na sloupci a a na pěšci c6.'
    ],
    endgames: [
      'Po výměně dam (Qb3 Qb6 Qxb6 axb6) má černý zdvojené pěšce b, ale otevřený sloupec a pro věž. Je to rovnocenná koncovka.',
      'Výměnná slovanská vede k symetrickým koncovkám, kde rozhoduje aktivní věž na sloupci c.'
    ],
    mistakes: [
      'Předčasné …e6 před vyvedením střelce c8.',
      'Zapomenutý pěšec b7 po Qb3.',
      'Snaha držet pěšce c4 za každou cenu, když bílý může a4 a tlak na b5.',
      'Pasivní hra bez úderu …c5 nebo …e5.'
    ]
  },
  traps: [
    { id: 'sl-t1', title: 'Pěšec b7 po 6.Qb3', moves: 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 cxd5 cxd5 Qb3 Nc6', find: 'w', solution: 'Qxb7', text: 'Přirozený vývoj 6…Nc6? přehlíží, že pěšec b7 nemá obránce. Po Qxb7 má bílý pěšce navíc a tlak, Stockfish asi +1,2. Správně je 6…Qb6.' }
  ],
  chapters: [
    { id: 'sl-main', name: 'Hlavní varianta 5.a4 Bf5 6.e3', pgn: 'd4 d5 c4 {[%f 3]} c6 {Slovanská obrana. Pěšec c6 kryje d5 a střelec c8 zůstane volný.} Nf3 {[%f 3]} Nf6 Nc3 {[%f 3]} dxc4 {Černý vezme pěšce, ale nesnaží se ho za každou cenu držet. Cíl je vyvést střelce na f5 a mít volnou hru.} a4 {[%f 3] Bílý brání …b5.} Bf5 {Střelec ven dřív než …e6.} e3 {[%f 3]} e6 Bxc4 Bb4 {Vazba jezdce c3 brání e4.} O-O O-O Qe2 Nbd7 e4 {Bílý prosadil e4.} Bg6 Bd3 Bh5 {Střelec vázne jezdce f3 a zvyšuje tlak na d4.} e5 Nd5 {Jezdec obsadí silné pole d5. Pozice je vyrovnaná; černý plánuje …c5 nebo …f6.}' },
    { id: 'sl-ne5', name: '5.a4 Bf5 6.Ne5', pgn: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 Ne5 {[%f 2] Bílý chce vzít c4 jezdcem a postavit e4.} Nbd7 Nxc4 Qc7 {Dáma hlídá e5 a připravuje …e5.} g3 e5 {Úder, který uvolní celou černou hru.} dxe5 Nxe5 Bf4 Nfd7 Bg2 g5 {Ostré, ale osvědčené: černý vyžene střelce a získá prostor. Pozice je dynamicky vyrovnaná.}' },
    { id: 'sl-nh4', name: '5.a4 Bf5 6.Nh4', pgn: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 Nh4 {[%f 1] Útok na střelce.} Bc8 {Střelec se vrátí; jezdec na h4 stojí špatně.} e3 e5 {Okamžitý úder ve středu, protože jezdec h4 nekryje d4.} Bxc4 exd4 exd4 Be7 {Bílý má izolovaného pěšce d4, černý pohodlný vývoj.}' },
    { id: 'sl-e3', name: '5.e3 b5', pgn: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e3 {[%f 2] Klidné pokračování bez a4.} b5 {Bez a4 může černý pěšce držet.} a4 b4 Na2 e6 Bxc4 Be7 O-O O-O {Černý má prostor na dámském křídle; plán …Bb7, …c5 a …Nbd7.}' },
    { id: 'sl-e4', name: '5.e4 b5 (Gellerův gambit)', pgn: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e4 {[%f 1] Bílý obětuje pěšce za centrum.} b5 e5 Nd5 a4 e6 axb5 Nxc3 bxc3 cxb5 Ng5 Bb7 Qh5 g6 Qg4 Be7 {Černý má pěšce navíc a pevnou pozici. Bílý má útok na královském křídle, proto nerošuj zbrkle.}' },
    { id: 'sl-4e3', name: '4.e3 Bf5 5.Nc3 e6 6.Nh4', pgn: 'd4 d5 c4 c6 Nf3 Nf6 e3 {[%f 3] Bílý pevně kryje c4.} Bf5 {Střelec ven, dokud je cesta volná.} Nc3 {[%f 3]} e6 Nh4 Bg6 Nxg6 hxg6 {Bílý získal dvojici střelců, černý otevřený sloupec h a pevnou strukturu.} Bd3 Nbd7 O-O Bd6 {Černý má solidní hru, plán …Qe7 a …e5 nebo …dxc4 s …e5.}' },
    { id: 'sl-4e3-ex', name: '4.e3 Bf5 5.cxd5', pgn: 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 cxd5 {[%f 2]} cxd5 Qb3 {Útok na b7.} Qb6 {Jediný dobrý tah: 6…Nc6? 7.Qxb7 ztrácí pěšce.} Qxb6 axb6 Nc3 e6 Nb5 Na6 {Koncovka bez dam. Sloupec a je otevřený, černý drží c7.}' },
    { id: 'sl-4e3-qb3', name: '4.e3 Bf5 5.Qb3', pgn: 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Qb3 {[%f 1]} Qb6 Nc3 e6 Nh4 Bg6 {Pevná pozice. Po Nxg6 hxg6 má černý sloupec h.}' },
    { id: 'sl-qc2', name: '4.Qc2', pgn: 'd4 d5 c4 c6 Nf3 Nf6 Qc2 {[%f 1] Dáma kryje c4 a e4.} dxc4 Qxc4 Bf5 {Střelec ven s tempem proti dámě později (…Bd3 nebo …Be4).} Nc3 e6 g3 Nbd7 Bg2 Be7 O-O O-O {Plán: …Ne4 nebo úder …c5 či …e5.}' },
    { id: 'sl-g3', name: '4.g3 (katalánská sestava)', pgn: 'd4 d5 c4 c6 Nf3 Nf6 g3 {[%f 2] Katalánský systém. Střelec g2 tlačí na d5.} Bf5 Bg2 e6 O-O Nbd7 Nc3 h6 {Ústupové pole pro střelce, aby Nh4 nemohl vyměnit. Pevná pozice proti katalánskému tlaku.}' },
    { id: 'sl-nc3', name: '3.Nc3 Nf6 4.e3 a6', pgn: 'd4 d5 c4 c6 Nc3 {[%f 2]} Nf6 e3 {[%f 2] Proti 4.Nf3 vznikne hlavní varianta. Po 4.e3 by …Bf5 narazilo na cxd5 a Qb3.} a6 {Systém Čebaněnka: připravuje …b5.} Nf3 b5 b3 Bg4 h3 Bxf3 Qxf3 e6 {Černý vyměnil špatného střelce a má solidní hru. Plán …Nbd7, …Bb4 nebo …Bd6.}' },
    { id: 'sl-ex', name: 'Výměnná 3.cxd5', pgn: 'd4 d5 c4 c6 cxd5 {[%f 2] Výměnná varianta. Symetrie, ale černý je o tempo pozadu.} cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 {Zrcadlové postavení. Pozor na Qb3: proto co nejdřív …e6 a …Bb4.} Nf3 e6 Qb3 Bb4 Bb5 O-O {Černý dokončil vývoj a pozice je vyrovnaná.}' }
  ]
};

const D4X = {
  id: 'd4x', group: 'bd4', side: 'b', name: 'Proti 1.d4 bez 2.c4', start: 'd4 d5',
  intro: 'Systémy, kde bílý nehraje c4: londýnský systém, Colle, Veresov, 2.Bg5 a gambit Blackmar–Diemer. Černý hraje jednoduše a aktivně: …Nf6, …c5 nebo …Bf5 a …e6.',
  guide: {
    structure: 'Bílý staví pevnou pyramidu d4–e3–c3 a vyvádí figury bez velké teorie. Černý využije to, že bílý nebojuje o d5 pěšcem c4: zabere centrum a hraje …c5.',
    plans: [
      { t: '…c5 proti londýnskému systému', txt: 'Proti pyramidě c3–d4–e3 je …c5 s …Nc6 a …Qb6 nejaktivnější plán. Dáma b6 napadá b2, které londýnský střelec opustil.', moves: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6', shapes: 'Gc5d4,Gd8b6,Rb2' },
      { t: 'Střelec ven proti Colle', txt: 'Proti tahu e3 vyveď střelce c8 na f5 dřív než …e6. Po výměně Bd3 a Bxf5 má černý pěšce f5, který kontroluje e4.', moves: 'd4 d5 Nf3 Nf6 e3 Bf5', shapes: 'Gc8f5,Ye4' }
    ],
    maneuvers: [
      'Proti Bf4: …Bd6 nabídne výměnu střelců, bílý obvykle ustoupí na g3.',
      'Proti Bg5: …h6 vyžene střelce a …Qb6 napadne b2.'
    ],
    tactics: [
      'Qb6 proti b2 po odchodu londýnského střelce.',
      'Ne5 a f4 (Stonewall) ze strany bílého: hlídej pole e5 tahem …Nd7 nebo …Bd6.'
    ],
    endgames: ['Po výměně centra vznikají otevřené pozice, kde černý snadno aktivuje figury.'],
    mistakes: ['Pasivní hra bez …c5 proti londýnskému systému.', 'Předčasné …e6, které zavře střelce c8 proti Colle.']
  },
  traps: [],
  chapters: [
    { id: 'd4x-lon', name: 'Londýnský systém 2.Bf4', pgn: 'd4 d5 Bf4 {[%f 3] Londýnský systém.} Nf6 e3 c5 {Aktivní boj proti pyramidě.} c3 Nc6 Nd2 e6 Ngf3 Bd6 {Nabízí výměnu londýnského střelce.} Bg3 O-O Bd3 b6 {Střelec jde na b7. Plán …Qe7, …Ne4 nebo …c4.}' },
    { id: 'd4x-colle', name: 'Colle 2.Nf3 a 3.e3', pgn: 'd4 d5 Nf3 {[%f 3]} Nf6 e3 {[%f 2]} Bf5 {Střelec ven, než ho e3 a Bd3 zavřou.} Bd3 e6 Bxf5 exf5 Qd3 Qc8 {Dáma kryje f5 a b7. Černý ovládá e4.}' },
    { id: 'd4x-bg5', name: '2.Bg5', pgn: 'd4 d5 Bg5 {[%f 1]} h6 Bh4 c6 e3 Qb6 {Útok na b2.} b3 Bf5 {Černý vyvinul střelce a má pohodlnou hru.}' },
    { id: 'd4x-bdg', name: 'Gambit Blackmar–Diemer', pgn: 'd4 d5 e4 {[%f 1] Gambit.} dxe4 Nc3 Nf6 f3 exf3 Nxf3 e6 {Bezpečná sestava. Černý vrátí pěšce, jen když z toho něco má.} Bd3 Be7 {Plán: …O-O, …c5 a …Nc6. Pěšec navíc a pevná pozice.}' },
    { id: 'd4x-veresov', name: 'Veresovův útok 2.Nc3', pgn: 'd4 d5 Nc3 {[%f 1]} Nf6 Bg5 Nbd7 {Brání zdvojení pěšců po Bxf6.} Nf3 h6 Bh4 e6 {Pevná pozice; plán …c5 a …Be7.}' }
  ]
};

const FLANK = {
  id: 'fl', group: 'bo', side: 'b', name: 'Proti 1.c4 a 1.Nf3', start: '',
  intro: 'Proti anglickému a Rétiho zahájení hraješ stejnou sestavu jako ve slovanské: …d5 a …c6, střelec ven na f5 nebo g4. Málo nové teorie, známé plány.',
  guide: {
    structure: 'Černý staví pevný trojúhelník c6–d5–e6 se střelcem venku. Bílý tlačí z boku (c4, b3, g3) a čeká, až černý udělá chybu ve středu.',
    plans: [
      { t: 'Slovanská sestava proti fianchettu', txt: 'Střelec na f5 nebo g4, pěšci c6–d5–e6, jezdec d7. Pak úder …e5 nebo …a5–a4.', moves: 'Nf3 d5 c4 c6 b3 Nf6 g3 Bf5 Bg2 e6 O-O Nbd7 Bb2 Be7 d3 O-O', shapes: 'Ge6e5,Ga7a5' },
      { t: 'Panovova struktura po 1.c4 c6 2.e4', txt: 'Po výměně na d5 vznikne izolovaný pěšec d4 bílého (nebo bílý vrátí pěšce). Blokuj d5 a měň figury.', moves: 'c4 c6 e4 d5 exd5 cxd5 d4 Nf6 Nc3 e6 Nf3 Be7', shapes: 'Yd5,Rd4' }
    ],
    maneuvers: ['Střelec c8 ven ještě před …e6.', 'Proti Qb3 vždy …Qb6 nebo …Qc7.'],
    tactics: ['Qb3 proti b7 po odchodu střelce c8.', 'Ne5 a tlak na c6 v kombinaci s Qa4.'],
    endgames: ['Symetrické koncovky z výměnné slovanské: aktivní věž na sloupci c.'],
    mistakes: ['Zapomenutý pěšec b7 po Qb3.', 'Zbytečné …dxc4 bez plánu, jak pěšce vrátit nebo udržet.']
  },
  traps: [],
  chapters: [
    { id: 'fl-reti-b3', name: '1.Nf3 d5 2.c4 c6 3.b3', pgn: 'Nf3 {[%f 3]} d5 c4 {[%f 3]} c6 b3 {[%f 2] Rétiho systém s dvojím fianchettem.} Nf6 g3 Bf5 Bg2 e6 O-O Nbd7 Bb2 Be7 d3 O-O {Londýnská sestava za černé. Plán: …a5–a4 nebo …e5.}' },
    { id: 'fl-kia', name: '1.Nf3 d5 2.g3', pgn: 'Nf3 d5 g3 {[%f 2]} Nf6 Bg2 c6 O-O Bg4 d3 Nbd7 Nbd2 e5 e4 dxe4 dxe4 Bc5 {Černý má aktivní figury a silné centrum.}' },
    { id: 'fl-eng-e4', name: '1.c4 c6 2.e4: 4.d4', pgn: 'c4 {[%f 3] Anglické zahájení.} c6 {Slovanský přístup: připraví …d5.} e4 {[%f 2]} d5 exd5 cxd5 d4 {Panovův útok z Caro-Kannovy obrany.} Nf6 Nc3 e6 Nf3 Be7 {Bílý bude mít izolovaného pěšce. Černý blokuje d5.}' },
    { id: 'fl-eng-cxd5', name: '1.c4 c6 2.e4: 4.cxd5', pgn: 'c4 c6 e4 d5 exd5 cxd5 cxd5 {[%f 2]} Nf6 Nc3 Nxd5 {Černý vrátil pěšce a má volnou hru.}' },
    { id: 'fl-eng-e3', name: '1.c4 c6 2.Nf3 d5 3.e3', pgn: 'c4 c6 Nf3 {[%f 3]} d5 e3 {[%f 2]} Nf6 Nc3 a6 {Stejná myšlenka jako ve slovanské proti 3.Nc3.} d4 b5 b3 Bg4 {Vazba a tlak na d4.}' },
    { id: 'fl-eng-g3', name: '1.c4 c6 2.Nf3 d5 3.g3', pgn: 'c4 c6 Nf3 d5 g3 {[%f 2]} Nf6 Bg2 Bg4 Ne5 Bf5 {Střelec ustoupí na f5 a zůstane aktivní.}' },
    { id: 'fl-eng-nc3', name: '1.c4 c6 2.Nc3', pgn: 'c4 c6 Nc3 {[%f 2]} d5 cxd5 cxd5 d4 {Výměnná slovanská jinou cestou.} Nf6 Bf4 Nc6 e3 Bf5 {Zrcadlové postavení, plán …e6 a …Bb4.}' },
    { id: 'fl-eng-g3b', name: '1.c4 c6 2.g3', pgn: 'c4 c6 g3 {[%f 1]} d5 Bg2 Nf6 Nf3 Bg4 {Stejná pozice jako po 2.Nf3 d5 3.g3. Po Ne5 ustup …Bf5 a na Qb3 odpovídej …Qb6.}' }
  ]
};

/* White repertoire: existing lines, one opening per family (ids kept so progress stays). */
const W = (id, name, start, intro, chapterIds) => ({ id, group: 'w', side: 'w', name, start, intro, guide: null, traps: [], chapters: chapterIds.map(fromLegacy) });
const WHITE = [
  W('w-it', 'Italská hra', 'e4 e5 Nf3 Nc6 Bc4', 'Klidný systém s c3 a d3. Rozhodují plány (Nbd2–f1–g3, d4 ve vhodné chvíli), ne teorie.', ['w-ital', 'w-2n']),
  W('w-si', 'Proti sicilské: Alapin 2.c3', 'e4 c5 c3', 'Bílý staví velké centrum c3 + d4 a vyhne se obrovské teorii otevřené sicilské.', ['w-alapin']),
  W('w-frx', 'Proti francouzské: výměnná', 'e4 e6 d4 d5 exd5', 'Symetrická struktura bez složité teorie, rozhoduje aktivita figur.', ['w-fr']),
  W('w-ckx', 'Proti Caro-Kannově: 3.e5', 'e4 c6 d4 d5 e5', 'Postupová varianta s prostorem na královském křídle.', ['w-ck']),
  W('w-sc', 'Proti skandinávské', 'e4 d5', 'Bílý získá tempa útokem na dámu.', ['w-scan'])
];
const ARCHIVE = ['b-ital', 'b-esp', 'b-esp-ex', 'b-scot', 'b-vienna', 'b-qgd', 'b-qgd-ex', 'b-cat', 'b-lon', 'b-eng'].map(fromLegacy);

const openings = WHITE.concat([FRENCH, SLAV, D4X, FLANK]);
window.REPERTOIRE = {
  version: 2,
  groups: [
    { id: 'w', name: 'Za bílé: 1.e4', side: 'w' },
    { id: 'be4', name: 'Za černé proti 1.e4', side: 'b' },
    { id: 'bd4', name: 'Za černé proti 1.d4', side: 'b' },
    { id: 'bo', name: 'Za černé proti 1.c4, 1.Nf3 a ostatním', side: 'b' }
  ],
  openings,
  archive: { name: 'Archiv: 1…e5 a dámský gambit odmítnutý', side: 'b', chapters: ARCHIVE },
  /* flat list of active drill units, used by badges and the daily plan */
  lines: openings.flatMap(o => o.chapters.map(c => ({ id: c.id, name: o.name + ': ' + c.name, opening: o.id })))
};
})();
