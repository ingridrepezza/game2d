// =============================================================
// JUSTICE — fases das missões 1 e 2 (construtor de mapas)
// Legenda: # chão  = bloco  - plataforma vazada  T telhado  B muralha
//          R pedra  w parede colorida  ~ água
//          P início  o moeda  h coração  * estrela  k chave  F checkpoint
//          G placa de saída  J gaiola  p pombo  c gato  r caranguejo
//          s siri  g gaivota  m mini-robô  H plataforma móvel horizontal
//          V plataforma móvel vertical  b barquinho
//          U orbe PULO DUPLO  Q orbe ESCUDO  Z orbe RAIO (fim dos parkours)
// =============================================================
(function () {
  class LB {
    constructor(rows) { this.rows = rows; this.g = []; this.x = 0; }
    ensure(w) { while (this.g.length < w) this.g.push(Array(this.rows).fill(' ')); }
    set(x, y, ch) { if (y < 0 || y >= this.rows) return; this.ensure(x + 1); this.g[x][y] = ch; }
    flat(n, h = 2, ch = '#') { const s = this.x; for (let i = 0; i < n; i++) for (let y = this.rows - h; y < this.rows; y++) this.set(s + i, y, ch); this.x += n; return s; }
    gap(n) { const s = this.x; this.ensure(s + n); this.x += n; return s; }
    water(n) { const s = this.x; for (let i = 0; i < n; i++) { this.set(s + i, this.rows - 1, '~'); this.set(s + i, this.rows - 2, '~'); } this.x += n; return s; }
    str(x, y, s) { for (let i = 0; i < s.length; i++) if (s[i] !== ' ') this.set(x + i, y, s[i]); }
    fill(x0, y0, x1, y1, ch) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) this.set(x, y, ch); }
    build() { const rows = []; for (let y = 0; y < this.rows; y++) { let r = ''; for (let x = 0; x < this.g.length; x++) r += this.g[x][y]; rows.push(r); } return rows; }
  }
  J.LB = LB;
  const L1 = J.levels = {};

  // ---------------- MISSÃO 1 ----------------
  L1.m1p1 = () => {
    const L = new LB(12); let a;
    a = L.flat(16); L.set(a + 2, 9, 'P'); L.str(a + 7, 7, 'o o o');
    // parkour: PULO DUPLO
    L.set(a + 4, 8, '-'); L.set(a + 6, 6, '-'); L.set(a + 9, 5, '-'); L.set(a + 11, 3, '-'); L.set(a + 11, 2, 'U');
    a = L.flat(8, 3); L.str(a + 2, 6, 'ooo');
    a = L.flat(10); L.set(a + 6, 9, 'r'); L.str(a + 1, 7, 'oo');
    a = L.gap(2);
    a = L.flat(12); L.str(a + 3, 6, '-----'); L.str(a + 4, 5, 'ooo'); L.set(a + 9, 9, 'c');
    a = L.gap(3); L.str(a, 7, 'ooo');
    a = L.flat(14); L.set(a + 3, 9, 'F'); L.set(a + 10, 9, 'r'); L.str(a + 6, 7, 'oo');
    a = L.flat(6, 4); L.str(a + 1, 5, 'oooo');
    a = L.gap(2);
    a = L.flat(6, 4); L.set(a + 3, 7, 'h');
    a = L.flat(12); L.set(a + 6, 9, 'r'); L.set(a + 4, 4, 'p'); L.str(a + 2, 7, 'ooo');
    a = L.gap(3);
    a = L.flat(10); L.str(a + 2, 7, '--'); L.str(a + 5, 5, '--'); L.set(a + 6, 4, '*');
    a = L.flat(16); L.set(a + 4, 9, 'c'); L.str(a + 7, 7, 'ooooo'); L.set(a + 13, 9, 'G');
    L.flat(10);
    return { rows: L.build(), theme: 'pelo', sky: 'day', music: 'pelo', title: 'FASE 1 - LARGO DO PELOURINHO' };
  };
  L1.m1p2 = () => {
    const L = new LB(12); let a;
    a = L.flat(10); L.set(a + 2, 9, 'P'); L.str(a + 5, 7, 'ooo');
    a = L.flat(6, 4, 'T'); L.str(a + 1, 6, 'oooo');
    a = L.gap(2);
    a = L.flat(6, 5, 'T'); L.set(a + 4, 6, 'c');
    a = L.gap(3); L.str(a, 4, 'ooo');
    a = L.flat(5, 6, 'T'); L.str(a + 1, 4, 'ooo');
    a = L.gap(6); L.set(a + 1, 6, 'H');
    a = L.flat(8, 5, 'T'); L.set(a + 2, 6, 'F'); L.set(a + 6, 3, 'p');
    // parkour: ESCUDO
    L.set(a + 4, 5, '-'); L.set(a + 2, 3, '-'); L.set(a + 5, 2, '-'); L.set(a + 5, 1, 'Q');
    a = L.flat(4, 2);
    a = L.gap(5); L.str(a, 8, '--'); L.str(a + 3, 7, '--'); L.str(a + 3, 5, 'oo');
    a = L.flat(6, 2); L.set(a + 3, 9, 'c');
    a = L.gap(4); L.set(a + 1, 9, 'V');
    a = L.flat(6, 6, 'T'); L.str(a + 1, 3, 'ooo');
    a = L.gap(3);
    a = L.flat(6, 5, 'T'); L.set(a + 3, 2, 'p'); L.set(a + 4, 6, '*');
    a = L.gap(5); L.set(a + 1, 7, 'H');
    a = L.flat(14, 2); L.set(a + 4, 9, 'c'); L.set(a + 9, 9, 'r'); L.str(a + 2, 7, 'ooo');
    a = L.flat(6, 4, 'T'); L.set(a + 2, 7, 'h');
    a = L.flat(10, 2); L.set(a + 6, 9, 'G'); L.set(a + 2, 4, 'p');
    L.flat(8);
    return { rows: L.build(), theme: 'pelo', sky: 'day', music: 'pelo', title: 'FASE 2 - LADEIRAS E TELHADOS' };
  };
  L1.m1p3 = () => {
    const L = new LB(16);
    L.flat(100, 2);
    L.set(2, 13, 'P');
    // escadas da entrada até o andar de cima
    L.str(20, 12, '---'); L.str(24, 10, '---');
    // andar de cima (laje) com buraco
    L.fill(27, 8, 84, 8, 'w'); L.fill(40, 8, 42, 8, ' ');
    // paredes que bloqueiam os becos de baixo
    L.fill(30, 9, 30, 13, 'w'); L.fill(56, 9, 56, 13, 'w');
    // beco do meio: escada para voltar pelo buraco
    L.str(41, 12, '---'); L.str(40, 10, '---');
    L.set(34, 13, 'F'); L.set(53, 13, 'k'); L.set(47, 13, 'c'); L.str(47, 11, 'ooo');
    // galho de cima com prêmios
    L.str(60, 6, '---'); L.str(64, 4, '---'); L.set(65, 3, 'h'); L.str(60, 5, 'ooo'); L.set(68, 2, '-'); L.set(71, 2, '-'); L.set(71, 1, 'Z'); L.str(69, 0, 'oo');
    // volta do lado direito
    L.str(89, 12, '---'); L.str(86, 10, '---');
    L.set(95, 13, 'J');
    // inimigos e moedas
    L.set(10, 13, 'r'); L.set(36, 7, 'c'); L.set(72, 7, 'c'); L.set(50, 4, 'p'); L.set(78, 3, 'p');
    L.set(70, 13, 'm'); L.set(82, 13, 'm'); L.str(6, 12, 'ooo'); L.str(32, 6, 'ooo'); L.str(76, 6, 'oooo'); L.str(62, 12, 'ooo');
    L.set(25, 13, '*');
    return { rows: L.build(), theme: 'pelo', sky: 'dusk', music: 'beco', title: 'FASE 3 - O ESCONDERIJO', dark: true, hint: 'ACHE A CHAVE PARA ABRIR A GAIOLA!' };
  };

  // ---------------- MISSÃO 2 ----------------
  L1.m2p1 = () => {
    const L = new LB(12); let a;
    a = L.flat(14); L.set(a + 2, 9, 'P'); L.str(a + 6, 7, 'ooo');
    // parkour: PULO DUPLO
    L.set(a + 4, 8, '-'); L.set(a + 6, 6, '-'); L.set(a + 9, 5, '-'); L.set(a + 11, 3, '-'); L.set(a + 11, 2, 'U');
    a = L.flat(8); L.set(a + 5, 9, 's');
    a = L.water(3);
    a = L.flat(4, 3, 'R'); L.str(a + 1, 7, 'oo');
    a = L.water(3);
    a = L.flat(12); L.set(a + 4, 5, 'g'); L.set(a + 8, 9, 's'); L.str(a + 2, 7, 'oooo');
    a = L.flat(6, 4, 'R'); L.str(a + 1, 6, 'oo');
    a = L.flat(10); L.set(a + 3, 9, 'F'); L.set(a + 7, 9, 's');
    a = L.water(5); L.set(a + 1, 9, 'b');
    a = L.flat(14); L.set(a + 5, 4, 'g'); L.set(a + 10, 9, 's'); L.str(a + 3, 6, '-----'); L.set(a + 5, 5, '*'); L.str(a + 3, 9, 'oo');
    a = L.flat(6, 3, 'R');
    a = L.water(3);
    a = L.flat(6, 4, 'R'); L.set(a + 2, 7, 'h');
    a = L.flat(14); L.set(a + 3, 9, 's'); L.set(a + 7, 5, 'g'); L.str(a + 5, 7, 'ooo'); L.set(a + 11, 9, 'G');
    L.flat(8);
    return { rows: L.build(), theme: 'farol', sky: 'sunset', music: 'farol', title: 'FASE 1 - PRAIA DA BARRA' };
  };
  L1.m2p2 = () => {
    const L = new LB(24); let a;
    a = L.flat(10, 2, '#'); L.set(a + 2, 21, 'P'); L.str(a + 5, 19, 'ooo');
    // parkour: torre em zigue-zague até o ESCUDO
    L.set(a + 5, 20, '-'); L.set(a + 7, 18, '-'); L.set(a + 5, 16, '-'); L.set(a + 7, 14, '-'); L.set(a + 5, 12, '-'); L.set(a + 5, 11, 'Q');
    a = L.flat(6, 4, 'B'); L.str(a + 1, 18, 'oooo');
    a = L.flat(8, 6, 'B'); L.set(a + 5, 17, 'm');
    a = L.gap(4); L.str(a, 16, '----'); L.str(a, 14, 'oooo');
    a = L.flat(6, 8, 'B'); L.set(a + 2, 15, 'F');
    a = L.flat(4, 10, 'B');
    a = L.gap(5); L.set(a + 1, 13, 'H');
    a = L.flat(8, 12, 'B'); L.set(a + 5, 11, 'm'); L.str(a + 1, 9, 'ooo');
    a = L.flat(4, 14, 'B');
    a = L.gap(3); L.str(a, 8, '---'); L.set(a + 1, 7, '*');
    a = L.flat(6, 16, 'B'); L.set(a + 2, 7, 'h'); L.set(a + 4, 7, 'm');
    a = L.flat(4, 18, 'B');
    a = L.gap(4); L.set(a + 1, 6, 'V');
    a = L.flat(10, 20, 'B'); L.set(a + 3, 3, 'm'); L.str(a + 1, 1, 'ooo'); L.set(a + 8, 3, 'G');
    L.flat(6, 20, 'B');
    return { rows: L.build(), theme: 'farol', sky: 'sunset', music: 'farol', title: 'FASE 2 - FORTE E FAROL', tall: true };
  };
  L1.m2p3 = () => {
    const L = new LB(12); let a;
    a = L.flat(8, 2, '#'); L.set(a + 2, 9, 'P');
    a = L.water(3);
    a = L.flat(3, 3, 'R'); L.str(a, 7, 'ooo');
    a = L.water(4); L.set(a + 1, 9, 'b');
    a = L.flat(3, 3, 'R');
    a = L.water(3);
    a = L.flat(3, 4, 'R'); L.set(a + 1, 4, 'g');
    a = L.water(6); L.set(a + 1, 7, 'H');
    a = L.flat(6, 3, 'R'); L.set(a + 2, 8, 'F'); L.set(a + 4, 8, 's');
    a = L.water(8); L.set(a + 1, 9, 'b'); L.set(a + 5, 9, 'b'); L.str(a + 3, 6, 'oo');
    a = L.flat(3, 4, 'R'); L.str(a, 6, 'ooo');
    a = L.water(5); L.set(a + 1, 8, 'V');
    a = L.flat(4, 6, 'R'); L.set(a + 2, 2, 'g'); L.set(a + 1, 5, 'h');
    // parkour sobre o mar: RAIO
    L.set(a + 2, 4, '-'); L.set(a + 5, 3, '-'); L.set(a + 8, 2, '-'); L.set(a + 8, 1, 'Z');
    a = L.water(6); L.set(a + 1, 6, 'H');
    a = L.flat(3, 4, 'R');
    a = L.water(3);
    a = L.flat(12, 2, '#'); L.set(a + 5, 9, 's'); L.str(a + 2, 7, 'oooo'); L.set(a + 9, 9, 'G');
    L.flat(6);
    return { rows: L.build(), theme: 'farol', sky: 'sunset', music: 'farol', title: 'FASE 3 - PONTE PARA A ILHA' };
  };
  L1.m2boss = () => {
    const L = new LB(12);
    L.flat(20, 2, '#'); L.set(3, 9, 'P');
    return { rows: L.build(), theme: 'boss', sky: 'sunset', music: 'boss', title: 'CHEFÃO - O ROBÔ MALVADO', boss: true };
  };
})();
