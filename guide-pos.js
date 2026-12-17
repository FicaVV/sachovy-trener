/* Positions for the Průvodce lists (manoeuvres, tactical motifs, endgames, mistakes): key = list name + index. */
window.GUIDE_POS = {
  fr: {
    'maneuvers:0': { moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 b6', shapes: 'Gc8a6,Rd3a6' },
    'maneuvers:1': { moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4', shapes: 'Gg8h6,Gh6f5,Rf5d4' },
    'maneuvers:2': { moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6 Nc3 Nf5', shapes: 'Gb6d4,Gf5d4,Gc6d4,Yc8,Yc1' },
    'maneuvers:3': { moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4', shapes: 'Gc6a5,Ga5b3,Yb3' },
    'tactics:0': { moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3 O-O', shapes: 'Gd3h7,Gf3g5,Gd1h5,Rf6' },
    'tactics:1': { moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4', shapes: 'Gd3b5,Rd1d4' },
    'tactics:2': { moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2', shapes: 'Gf4f5,Gd4e6,Re8' },
    'tactics:3': { moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O f6', shapes: 'Gf6e5,Gc6e5,Rf3e5,Rd4e5,Ye5' },
    'endgames:0': { fen: '4k3/3b1p2/4p1p1/3pP1Pp/3N3P/2P5/5P2/4K3 w - - 0 1', shapes: 'Gd4f4,Rd5,Re6,Rg6,Rh5' },
    'endgames:1': { moves: 'e4 e6 d4 d5 exd5 exd5 Bd3 Bd6 Qe2+ Qe7 Qxe7+ Nxe7 Nf3 Bf5 Bxf5 Nxf5 O-O O-O Re1', shapes: 'Gf8e8,Ye1,Ye8' },
    'endgames:2': { moves: 'e4 e6 d4 d5 Nd2 c5 exd5 exd5 Ngf3 Nc6 Bb5 Bd6 dxc5 Bxc5', shapes: 'Rd5,Gf3d4,Gd8b6' },
    'mistakes:0': { moves: 'e4 e6 d4 d5 e5', shapes: 'Gc7c5,Rd4' },
    'mistakes:1': { moves: 'e4 e6 d4 d5 e5 c5 c3 f6', shapes: 'Rd1h5,Re5f6,Re8' },
    'mistakes:2': { moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6 Bf4 Bxc5 Bd3 O-O', shapes: 'Rd3h7,Rf6,Rg8' },
    'mistakes:3': { moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4', shapes: 'Rc6d4,Rd3b5' }
  },
  sl: {
    'maneuvers:0': { moves: 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6 Nh4 Bg6', shapes: 'Gc8f5,Gf5g6,Yh4' },
    'maneuvers:1': { moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O Nbd7', shapes: 'Gb8d7,Gd7e5,Ge6e5,Gc6c5' },
    'maneuvers:2': { moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4', shapes: 'Gb4c3,Re4,Yb4' },
    'maneuvers:3': { moves: 'd4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 Nc6 Bf4 Bf5 e3 e6', shapes: 'Gf8b4,Gf8d6' },
    'tactics:0': { moves: 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 cxd5 cxd5 Qb3', shapes: 'Rb3b7,Rb7,Rb3d5' },
    'tactics:1': { moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 Ne5', shapes: 'Re5f7,Re5c6,Re5c4,Rd1a4' },
    'tactics:2': { moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 Ne5 e6 f3 Bb4 e4', shapes: 'Gf5e4,Gf6e4,Yc3' },
    'tactics:3': { moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e3 b5', shapes: 'Ra2a4,Rb5,Rc6' },
    'endgames:0': { moves: 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6 Qb3 Qb6 Qxb6 axb6', shapes: 'Ga8a2,Yb6,Yb7' },
    'endgames:1': { moves: 'd4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 Nc6 Bf4 Bf5 e3 e6', shapes: 'Ga8c8,Ra1c1' },
    'mistakes:0': { moves: 'd4 d5 c4 c6 Nf3 Nf6 e3 e6', shapes: 'Rc8,Re6' },
    'mistakes:1': { moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 Bf5 Qb3', shapes: 'Rb3b7,Rb7' },
    'mistakes:2': { moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e3 b5 a4', shapes: 'Ra4b5,Rb5,Yc4' },
    'mistakes:3': { moves: 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6 Be2 Nbd7 O-O Bd6', shapes: 'Ge6e5,Gc6c5' }
  },
  d4x: {
    'maneuvers:0': { moves: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6', shapes: 'Gd6f4,Yg3' },
    'maneuvers:1': { moves: 'd4 d5 Bg5 h6 Bh4 c6 e3 Qb6', shapes: 'Gb6b2,Rb2' },
    'tactics:0': { moves: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 Qb6', shapes: 'Gb6b2,Rb2' },
    'tactics:1': { moves: 'd4 d5 e3 Nf6 Bd3 c5 c3 Nc6 f4 Bg4 Nf3 e6 Nbd2 Bd6', shapes: 'Rf3e5,Gd6e5,Ye5' },
    'endgames:0': { moves: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 cxd4 exd4 Bf5', shapes: 'Ya8c8,Yf8d6' },
    'mistakes:0': { moves: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Be7', shapes: 'Gc7c5,Rc3,Rd4' },
    'mistakes:1': { moves: 'd4 d5 Nf3 Nf6 e3 e6', shapes: 'Rc8,Re6' }
  },
  fl: {
    'maneuvers:0': { moves: 'Nf3 d5 c4 c6 b3 Nf6 g3 Bf5', shapes: 'Gc8f5,Ye6' },
    'maneuvers:1': { moves: 'Nf3 d5 c4 c6 e3 Nf6 Nc3 Bf5 Qb3', shapes: 'Rb3b7,Gd8b6,Gd8c7' },
    'tactics:0': { moves: 'Nf3 d5 c4 c6 e3 Nf6 Nc3 Bf5 Qb3', shapes: 'Rb3b7,Rb7' },
    'tactics:1': { moves: 'Nf3 d5 c4 c6 e3 Nf6 Nc3 Bf5 Ne5', shapes: 'Re5c6,Rd1a4' },
    'endgames:0': { moves: 'Nf3 d5 c4 c6 cxd5 cxd5 d4 Nf6 Nc3 Nc6 Bf4 Bf5', shapes: 'Ga8c8,Ra1c1' },
    'mistakes:0': { moves: 'Nf3 d5 c4 c6 e3 Nf6 Nc3 Bf5 Qb3', shapes: 'Rb3b7,Rb7' },
    'mistakes:1': { moves: 'Nf3 d5 c4 dxc4 e3', shapes: 'Gf1c4,Rc4' }
  }
};
