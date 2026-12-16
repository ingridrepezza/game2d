// =============================================================
// JUSTICE — pixel art gerada por código (spritesheets em memória)
// =============================================================
(function () {
  const ART = J.art = {};
  const mk = J.makeCanvas;
  // gerador pseudoaleatório com semente (cenários sempre iguais)
  ART.seeded = function (seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

  // ---------------- PERSONAGENS ----------------
  // estilos de cabelo: short, spiky, volume, long, wavy, curlyEnds, cap
  ART.CHARS = [
    { id: 'sofia', name: 'SOFIA BERTÉ', role: 'DESIGNER', skin: '#f4c9a1', hair: '#9a5a2c', hl: '#e2b26a', style: 'wavy', freckles: true, lips: '#c8584a' },
    { id: 'felipe', name: 'FELIPE LEMOS', role: 'GERENTE DE PROJETOS', skin: '#f1c49b', hair: '#17161c', hl: '#3a3a48', style: 'short', glove: true },
    { id: 'ana', name: 'ANA PAULA', role: 'BUSINESS', skin: '#f3c7a0', hair: '#6a3518', hl: '#8a4a24', style: 'long', glasses: 'round', freckles: true, lips: '#d0403c' },
    { id: 'raissa', name: 'RAÍSSA LOPES', role: 'PROJETOS', skin: '#f5cba6', hair: '#8c2f16', hl: '#b04a26', style: 'wavy', lips: '#e0402c', blush: true },
    { id: 'sara', name: 'SARA ARÃO', role: 'PROJETOS', skin: '#f2c8a0', hair: '#7a4020', hl: '#a05a2c', style: 'curlyEnds', lips: '#e0402c', blush: true },
    { id: 'matheus', name: 'MATHEUS WAQUED', role: 'PROGRAMADOR', skin: '#f1c49c', hair: '#5c3418', hl: '#7c4c26', style: 'volume', glasses: 'rect' },
    { id: 'eduardo', name: 'EDUARDO MARQUES', role: 'CADISTA', skin: '#efc29a', hair: '#3a2010', hl: '#5a3420', style: 'spiky', glasses: 'rect' },
    { id: 'sophia', name: 'SOPHIA GALVÃO', role: 'THINKER', skin: '#e8b78d', hair: '#33190c', hl: '#4e2814', style: 'wavy', glasses: 'thick', lips: '#d0303a' },
    { id: 'calebe', name: 'CALEBE', role: 'CADISTA', skin: '#c88c5e', hair: '#1c1410', hl: '#2c2018', style: 'cap', glasses: 'rimless' },
    { id: 'ingrid', name: 'INGRID REPEZZA', role: 'PROGRAMADORA', skin: '#f3c9a2', hair: '#3a1f10', hl: '#b0703a', style: 'curly', glasses: 'gold', lips: '#c8584a' },
    { id: 'justino', name: 'JUSTINO', role: 'MASCOTE', donkey: true, locked: true }
  ];
  ART.charById = id => ART.CHARS.find(c => c.id === id) || ART.CHARS[0];
  const FW = 16, FH = 24, NF = 8; // quadros: 0 parado,1-2 andar,3 pulo,4 dano,5-6 comemorar,7 agachado

  function px(x, X, Y, w, h, c) { x.fillStyle = c; x.fillRect(X, Y, w, h); }
  function drawHuman(g, d, f, ox) {
    const P = (X, Y, w, h, c) => px(g, ox + X, Y, w, h, c);
    const bob = (f === 1 || f === 2) ? 0 : 0;
    const longHair = ['long', 'wavy', 'curlyEnds', 'curly'].includes(d.style);
    // cabelo de trás
    if (longHair) {
      P(1, 3, 14, 14, d.hair);
      if (d.style === 'curly') {
        P(0, 4, 16, 15, d.hair);
        for (let y = 4; y < 20; y += 2) { P(0, y, 1, 1, '#0000'); }
        for (let y = 11; y < 20; y++) for (let x = 0; x < 16; x++) if (x < 3 || x > 12 || y > 17) if ((x + y) % 2 === 0 || y > 14) P(x, y, 1, 1, (x * 3 + y) % 4 ? d.hl : shade(d.hl, 30));
        for (const [x, y] of [[1, 6], [14, 7], [0, 9], [15, 10], [2, 12], [13, 13]]) P(x, y, 1, 1, shade(d.hair, 25));
        P(0, 19, 2, 1, d.hl); P(14, 19, 2, 1, d.hl);
      }
      if (d.style === 'wavy') { for (let y = 5; y < 18; y += 3) { P(0, y, 1, 2, d.hair); P(15, y + 1, 1, 2, d.hair); } P(2, 17, 3, 1, d.hair); P(11, 17, 3, 1, d.hair); P(1, 8, 1, 6, d.hl); P(14, 6, 1, 6, d.hl); }
      if (d.style === 'curlyEnds') { P(0, 13, 3, 6, d.hair); P(13, 13, 3, 6, d.hair); P(1, 14, 1, 1, d.hl); P(14, 16, 1, 1, d.hl); P(0, 16, 1, 1, d.hl); }
      if (d.style === 'long') { P(1, 16, 3, 3, d.hair); P(12, 16, 3, 3, d.hair); P(2, 6, 1, 10, d.hl); P(13, 6, 1, 10, d.hl); }
    }
    // braços
    const skinS = shade(d.skin, -30);
    let armL = 11, armR = 11, handLy = 16, handRy = 16;
    if (f === 1) { handLy = 15; handRy = 17; } if (f === 2) { handLy = 17; handRy = 15; }
    if (f === 5 || f === 6 || f === 3) { // braços para cima
      const up = f === 6 ? 3 : 5;
      P(1, up + 1, 2, 6, '#f4f4f4'); P(13, up + 1, 2, 6, '#f4f4f4'); P(1, up + 5, 2, 1, '#e8243c'); P(13, up + 5, 2, 1, '#e8243c');
      P(1, up - 1, 2, 2, d.skin); P(13, up - 1, 2, 2, d.skin);
    } else {
      P(1, 11, 2, 5, '#f4f4f4'); P(13, 11, 2, 5, '#f4f4f4');
      P(1, 14, 2, 1, '#1b2f7a'); P(13, 14, 2, 1, '#1b2f7a'); P(1, 15, 2, 1, '#e8243c'); P(13, 15, 2, 1, '#e8243c');
      P(1, handLy, 2, 2, d.skin); P(13, handRy, 2, 2, d.skin);
      if (d.glove) { P(12, handRy - 1, 4, 3, '#18181e'); P(13, handRy - 1, 2, 1, '#2bb7c4'); }
    }
    // tronco (camisa listrada)
    P(3, 11, 10, 7, '#f4f4f4');
    for (const sx of [4, 6, 9, 11]) P(sx, 11, 1, 7, '#b8c2e0');
    P(5, 13, 6, 1, '#e8243c'); P(6, 12, 1, 1, '#e8243c'); P(7, 14, 3, 1, '#e8243c');
    P(7, 11, 2, 1, '#1b2f7a');
    P(3, 17, 10, 1, '#d6dbe8');
    // cinto e pernas
    P(3, 18, 10, 1, '#26262c');
    const leg = '#1c1c22', legH = '#34343e', shoe = '#0c0c10';
    if (f === 1) { P(3, 19, 4, 4, leg); P(9, 19, 4, 4, leg); P(2, 23, 5, 1, shoe); P(9, 23, 4, 1, shoe); P(4, 19, 1, 3, legH); }
    else if (f === 2) { P(4, 19, 4, 4, leg); P(8, 19, 4, 4, leg); P(4, 23, 4, 1, shoe); P(8, 23, 5, 1, shoe); P(9, 19, 1, 3, legH); }
    else if (f === 3 || f === 6) { P(3, 19, 4, 3, leg); P(9, 19, 4, 3, leg); P(2, 22, 4, 1, shoe); P(10, 22, 4, 1, shoe); }
    else { P(4, 19, 3, 4, leg); P(9, 19, 3, 4, leg); P(7, 19, 2, 2, leg); P(4, 23, 4, 1, shoe); P(8, 23, 4, 1, shoe); P(5, 19, 1, 3, legH); }
    // cabeça (bloco)
    P(3, 2, 10, 9, d.skin); P(3, 2, 1, 1, 'rgba(0,0,0,0)');
    P(12, 3, 1, 8, skinS); P(3, 10, 10, 1, skinS);
    P(6, 10, 4, 1, skinS);
    // cabelo da frente
    const H = d.hair, HL = d.hl;
    if (d.style === 'short') { P(2, 0, 12, 3, H); P(3, 3, 2, 2, H); P(11, 3, 2, 1, H); P(4, 0, 6, 1, HL); P(2, 3, 1, 3, H); P(13, 3, 1, 3, H); }
    if (d.style === 'spiky') { P(2, 1, 12, 3, H); for (let i = 2; i < 14; i += 2) P(i, 0, 1, 1, H); P(1, 0, 1, 1, H); P(3, 4, 3, 1, H); P(10, 4, 3, 1, H); P(2, 3, 1, 3, H); P(13, 3, 1, 3, H); P(5, 1, 4, 1, HL); }
    if (d.style === 'volume') { P(1, 0, 14, 4, H); P(2, 4, 4, 1, H); P(9, 4, 4, 1, H); P(1, 3, 2, 4, H); P(13, 3, 2, 4, H); P(3, 0, 7, 1, HL); P(4, 1, 3, 1, HL); }
    if (longHair) { P(2, 0, 12, 3, H); P(2, 3, 2, 4, H); P(12, 3, 2, 4, H); P(7, 2, 1, 2, shade(H, -20)); P(4, 0, 3, 1, HL); P(9, 1, 3, 1, HL); P(3, 3, 3, 1, H); P(9, 3, 3, 1, H); }
    if (d.style === 'cap') {
      P(2, 3, 2, 3, H); P(12, 3, 2, 3, H);
      P(2, 0, 12, 4, '#d8202c'); P(3, 0, 10, 1, '#f04050'); P(7, 1, 2, 2, '#fff'); P(6, 2, 1, 1, '#fff'); P(9, 2, 1, 1, '#fff');
      P(10, 4, 6, 1, '#b01822');
    }
    // sobrancelhas, olhos, boca
    const brow = shade(d.hair, -10);
    if (f === 4) { // dano: olhos X
      for (const ex of [5, 9]) { P(ex, 5, 1, 1, '#000'); P(ex + 2, 5, 1, 1, '#000'); P(ex + 1, 6, 1, 1, '#000'); P(ex, 7, 1, 1, '#000'); P(ex + 2, 7, 1, 1, '#000'); }
      P(7, 8, 2, 2, '#601018');
    } else {
      P(5, 4, 2, 1, brow); P(9, 4, 2, 1, brow);
      P(6, 5, 1, 2, '#121212'); P(10, 5, 1, 2, '#121212');
      P(6, 5, 1, 1, '#2c1a10');
      if (f === 5 || f === 6) { P(6, 8, 5, 1, '#5a1010'); P(7, 9, 3, 1, '#f08080'); }
      else { P(6, 8, 1, 1, '#5a1414'); P(7, 9, 3, 1, d.lips || '#6a1c1c'); P(10, 8, 1, 1, '#5a1414'); }
    }
    if (d.freckles) { P(5, 7, 1, 1, '#c98860'); P(11, 7, 1, 1, '#c98860'); }
    if (d.blush) { P(4, 7, 1, 1, '#ef9a88'); P(11, 7, 1, 1, '#ef9a88'); }
    if (d.glasses) {
      const gc = d.glasses === 'rimless' ? '#c8d0dc' : d.glasses === 'rect' ? '#6a6e78' : d.glasses === 'gold' ? '#d8a428' : '#101010';
      if (d.glasses === 'round' || d.glasses === 'thick' || d.glasses === 'gold') {
        P(5, 4, 3, 1, gc); P(5, 7, 3, 1, gc); P(4, 5, 1, 2, gc); P(8, 5, 1, 2, gc);
        P(9, 4, 3, 1, gc); P(9, 7, 3, 1, gc); P(12, 5, 1, 2, gc);
        if (d.glasses === 'thick') { P(4, 4, 4, 1, gc); P(9, 4, 4, 1, gc); }
      } else {
        P(4, 4, 4, 1, gc); P(4, 7, 4, 1, gc); P(4, 5, 1, 2, gc); P(7, 5, 1, 2, gc);
        P(9, 4, 4, 1, gc); P(9, 7, 4, 1, gc); P(12, 5, 1, 2, gc); P(9, 5, 1, 2, gc); P(8, 5, 1, 1, gc);
      }
    }
  }
  function drawDonkey(g, f, ox) {
    const P = (X, Y, w, h, c) => px(g, ox + X, Y, w, h, c);
    const B = '#8b5a3a', BD = '#6a4028', M = '#e9c9a0', DK = '#3c2414';
    // orelhas
    P(3, 0, 2, 5, B); P(11, 0, 2, 5, B); P(4, 1, 1, 3, '#f0a8a8'); P(11, 1, 1, 3, '#f0a8a8');
    // cabeça
    P(3, 4, 10, 8, B); P(12, 5, 1, 7, BD); P(6, 3, 4, 2, DK); P(7, 2, 2, 1, DK);
    P(5, 8, 7, 4, M); P(6, 9, 1, 1, '#5a3a2a'); P(10, 9, 1, 1, '#5a3a2a');
    if (f === 4) { P(5, 6, 2, 1, '#000'); P(9, 6, 2, 1, '#000'); }
    else { P(5, 5, 2, 2, '#fff'); P(9, 5, 2, 2, '#fff'); P(6, 5, 1, 2, '#000'); P(10, 5, 1, 2, '#000'); }
    P(7, 11, 3, 1, f >= 5 ? '#c0404a' : '#7a4030');
    // braços
    if (f === 3 || f === 5 || f === 6) { const up = f === 6 ? 4 : 6; P(1, up, 2, 6, B); P(13, up, 2, 6, B); P(1, up - 1, 2, 2, DK); P(13, up - 1, 2, 2, DK); }
    else { P(1, 12, 2, 5, B); P(13, 12, 2, 5, B); P(1, 16 + (f === 1 ? -1 : 0), 2, 2, DK); P(13, 16 + (f === 2 ? -1 : 0), 2, 2, DK); }
    // camisa azul
    P(3, 12, 10, 6, '#1f6fc8'); P(3, 12, 10, 1, '#3a8ae0'); P(7, 14, 2, 2, '#fff'); P(7, 14, 1, 1, '#e8243c');
    // pernas
    if (f === 1) { P(3, 18, 4, 5, B); P(9, 18, 4, 5, B); P(2, 22, 5, 2, DK); P(9, 22, 4, 2, DK); }
    else if (f === 2) { P(4, 18, 4, 5, B); P(8, 18, 4, 5, B); P(4, 22, 4, 2, DK); P(8, 22, 5, 2, DK); }
    else { P(4, 18, 3, 5, B); P(9, 18, 3, 5, B); P(4, 22, 3, 2, DK); P(9, 22, 3, 2, DK); P(7, 18, 2, 2, '#e9c9a0'); }
    // rabo
    P(14, 17, 2, 1, B); P(15, 15, 1, 2, DK);
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = J.clamp((n >> 16) + amt, 0, 255), g = J.clamp(((n >> 8) & 255) + amt, 0, 255), b = J.clamp((n & 255) + amt, 0, 255);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  ART.shade = shade;
  ART.sheets = {};
  ART.buildChars = function () {
    for (const d of ART.CHARS) {
      const [c, g] = mk(FW * NF, FH);
      for (let f = 0; f < 7; f++) d.donkey ? drawDonkey(g, f, f * FW) : drawHuman(g, d, f, f * FW);
      // agachado: cabeça e tronco descem, pernas dobradas para os lados
      g.drawImage(c, 0, 0, FW, 19, 7 * FW, 5, FW, 19);
      const leg = d.donkey ? '#8b5a3a' : '#1c1c22', shoe = d.donkey ? '#3c2414' : '#0c0c10';
      g.fillStyle = leg; g.fillRect(7 * FW + 2, 22, 4, 1); g.fillRect(7 * FW + 10, 22, 4, 1);
      g.fillStyle = shoe; g.fillRect(7 * FW + 1, 23, 5, 1); g.fillRect(7 * FW + 10, 23, 5, 1);
      ART.sheets[d.id] = c;
      // silhueta (personagem bloqueado)
      const [s, sg] = mk(FW * NF, FH); sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#05081c'; sg.fillRect(0, 0, s.width, s.height);
      ART.sheets[d.id + '_s'] = s;
    }
  };
  // capa da Justice (só visual) — desenhada atrás do personagem
  ART.drawCape = function (c, x, y, facing, speed, airborne, sc = 1) {
    const t = J.frame * 0.3, navy = '#1b2f7a', red = '#e8243c', wh = '#ffffff';
    const flow = Math.min(1, Math.abs(speed) / 1.3 + (airborne ? 0.6 : 0));
    const back = -facing;
    if (flow < 0.15) {
      // parada: capa pendurada atrás do corpo (aparece pelos lados)
      for (let i = 0; i < 12; i++) {
        const wv = Math.round(Math.sin(t * 0.5 + i * 0.5) * 0.6);
        const col = i >= 10 ? red : i === 9 ? wh : navy;
        c.fillStyle = col; c.fillRect(Math.round(x + (0 + wv) * sc), Math.round(y + (11 + i) * sc), 16 * sc, sc);
      }
      return;
    }
    // correndo/pulando: capa esvoaçando para trás
    const ax = x + (back < 0 ? 4 : 12) * sc, ay = y + 11 * sc;
    for (let d = 0; d < 14; d++) {
      const px = Math.round(ax + back * d * sc);
      const py = Math.round(ay + d * (1 - flow) * 0.9 * sc + Math.sin(t - d * 0.55) * (0.4 + flow) * 1.2 * sc * (d / 14));
      const th = Math.round(9 - d * 0.15) * sc;
      c.fillStyle = navy; c.fillRect(px, py, sc, th - 3 * sc);
      c.fillStyle = wh; c.fillRect(px, py + th - 3 * sc, sc, sc);
      c.fillStyle = red; c.fillRect(px, py + th - 2 * sc, sc, 2 * sc);
      if (d >= 5 && d <= 7) { c.fillStyle = wh; c.fillRect(px, py + (d === 6 ? 1 : 2) * sc, sc, (d === 6 ? 3 : 1) * sc); }
    }
  };
  // desenha personagem. opts: {frame, facing, scale, cape, speed, air, alpha, rot}
  ART.drawChar = function (c, id, x, y, o = {}) {
    const sheet = ART.sheets[id]; if (!sheet) return;
    const sc = o.scale || 1, f = o.frame || 0, facing = o.facing || 1;
    c.save();
    if (o.alpha != null) c.globalAlpha = o.alpha;
    if (o.rot) { c.translate(Math.round(x + 8 * sc), Math.round(y + 12 * sc)); c.rotate(o.rot); c.translate(-8 * sc, -12 * sc); x = 0; y = 0; }
    if (o.cape) ART.drawCape(c, Math.round(x), Math.round(y), facing, o.speed || 0, o.air, sc);
    if (facing < 0) { c.translate(Math.round(x) + FW * sc, Math.round(y)); c.scale(-1, 1); c.drawImage(sheet, f * FW, 0, FW, FH, 0, 0, FW * sc, FH * sc); }
    else c.drawImage(sheet, f * FW, 0, FW, FH, Math.round(x), Math.round(y), FW * sc, FH * sc);
    c.restore();
    if (o.cape && !o.rot) { // fecho da capa nos ombros
      const X = Math.round(x), Y = Math.round(y);
      c.fillStyle = '#1b2f7a'; c.fillRect(X + 3 * sc, Y + 11 * sc, 2 * sc, 2 * sc); c.fillRect(X + 11 * sc, Y + 11 * sc, 2 * sc, 2 * sc);
      c.fillStyle = '#ffd23c'; c.fillRect(X + 7 * sc, Y + 11 * sc, 2 * sc, sc);
    }
  };

  // ---------------- INIMIGOS E ITENS ----------------
  ART.spr = {};
  function sheet(name, w, h, n, fn) { const [c, g] = mk(w * n, h); for (let i = 0; i < n; i++) fn(g, i, i * w); ART.spr[name] = { c, w, h, n }; }
  ART.drawSpr = function (ctx, name, frame, x, y, flip, scale = 1) {
    const s = ART.spr[name]; const f = frame % s.n;
    if (flip) { ctx.save(); ctx.translate(Math.round(x) + s.w * scale, Math.round(y)); ctx.scale(-1, 1); ctx.drawImage(s.c, f * s.w, 0, s.w, s.h, 0, 0, s.w * scale, s.h * scale); ctx.restore(); }
    else ctx.drawImage(s.c, f * s.w, 0, s.w, s.h, Math.round(x), Math.round(y), s.w * scale, s.h * scale);
  };
  ART.buildSprites = function () {
    const P = (g, o, X, Y, w, h, c) => { g.fillStyle = c; g.fillRect(o + X, Y, w, h); };
    // bolinha furada da Biobuzz (pólen amarelo / néctar vermelho ou azul)
    const ball = (main, dark, light, hole) => (g, f, o) => {
      const cx = 8, cy = 8, r = 6.5;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
        if (d > r) continue;
        let col = main;
        if (dx + dy > 4.5) col = dark;          // sombra embaixo/direita
        else if (dx + dy < -6 && d > 2) col = light; // brilho em cima/esquerda
        if (d > r - 0.9) col = dark;            // contorno
        P(g, o, x, y, 1, 1, col);
      }
      // furos (mudam de lugar para parecer que a bolinha gira)
      const holes = f ? [[5, 4], [10, 6], [6, 10], [10, 11], [3, 8]] : [[7, 3], [3, 6], [11, 8], [7, 9], [9, 12]];
      for (const [hx, hy] of holes) { P(g, o, hx, hy, 2, 2, hole); P(g, o, hx, hy, 1, 1, dark); }
      P(g, o, 5, 4, 1, 1, '#fff');
    };
    sheet('pigeon', 16, 16, 2, ball('#ffcc22', '#c8900c', '#fff2a0', '#7a4a06'));  // pólen (missão 1)
    sheet('gull', 16, 16, 2, ball('#e8243c', '#a8141f', '#ff8a95', '#4a0610'));    // néctar vermelho (missão 2)
    sheet('gull2', 16, 16, 2, ball('#2a5ae0', '#1a3aa8', '#8ab0ff', '#08184a'));   // néctar azul (missão 2)
    // robô voador (inimigo de chão): pequeno, cinza, olhos vermelhos, garras e propulsor de fogo
    const flyBot = (eye, M = '#9aa2b4', MD = '#6a7286', ML = '#c8ced8') => (g, f, o) => {
      const OUT = '#22262e';
      const up = f ? 0 : 1; // flutua um pouquinho
      // antena
      P(g, o, 7, up, 1, 2, OUT); P(g, o, 6, up - 1 < 0 ? 0 : up - 1, 3, 1, ML);
      // cabeça
      P(g, o, 5, 2 + up, 6, 4, OUT); P(g, o, 6, 2 + up, 4, 3, M); P(g, o, 6, 2 + up, 4, 1, ML);
      P(g, o, 6, 3 + up, 4, 1, '#3a0a0a'); P(g, o, 6, 3 + up, 1, 1, eye); P(g, o, 9, 3 + up, 1, 1, eye); P(g, o, 7, 3 + up, 2, 1, '#ff6a6a');
      // corpo
      P(g, o, 4, 6 + up, 8, 5, OUT); P(g, o, 5, 6 + up, 6, 4, M); P(g, o, 9, 7 + up, 2, 3, MD); P(g, o, 5, 6 + up, 6, 1, ML);
      P(g, o, 7, 8 + up, 2, 1, MD);
      // braços finos com garras
      P(g, o, 3, 7 + up, 1, 3, OUT); P(g, o, 12, 7 + up, 1, 3, OUT);
      P(g, o, 2, 10 + up - f, 3, 2, MD); P(g, o, 2, 11 + up - f, 1, 1, OUT); P(g, o, 4, 11 + up - f, 1, 1, OUT);
      P(g, o, 11, 10 + up + f - 1, 3, 2, MD); P(g, o, 11, 11 + up + f - 1, 1, 1, OUT); P(g, o, 13, 11 + up + f - 1, 1, 1, OUT);
      // bocal e fogo
      P(g, o, 7, 11 + up, 2, 1, OUT);
      P(g, o, 6, 12 + up, 4, 2, '#ffb020'); P(g, o, 7, 12 + up, 2, 2, '#fff0a0');
      P(g, o, f ? 6 : 8, 14 + up, 2, 2 - up, '#ff7a10');
    };
    // cada tipo de robô tem uma cor (corpo, sombra, brilho)
    sheet('crab', 16, 16, 2, flyBot('#ffe14d', '#e8443c', '#a8241c', '#ff8a7a'));  // vermelho — missão 1 (no lugar do caranguejo)
    sheet('cat', 16, 16, 2, flyBot('#ff2a2a', '#3a7ad8', '#1e4a98', '#8ab8ff'));   // azul — missão 1 (o mais rápido)
    sheet('siri', 16, 16, 2, flyBot('#ff2a2a', '#3fb57a', '#1f7a4a', '#8af0b0'));  // verde — missão 2 (no lugar do siri)
    sheet('bot', 16, 16, 2, flyBot('#ff2a2a'));                                   // cinza — esconderijo, forte e os do chefão
    // moeda (4 quadros girando)
    sheet('coin', 12, 12, 4, (g, f, o) => {
      const w = [8, 6, 2, 6][f], x = 6 - w / 2;
      P(g, o, x, 1, w, 10, '#c88a10'); P(g, o, x + (w > 2 ? 1 : 0), 2, Math.max(1, w - 2), 8, '#ffd23c');
      if (w > 4) { P(g, o, 5, 3, 2, 6, '#c88a10'); P(g, o, x + 1, 2, 1, 3, '#fff6c0'); }
    });
    sheet('heart', 12, 12, 2, (g, f, o) => {
      const y = f; P(g, o, 1, 2 + y, 4, 4, '#e8243c'); P(g, o, 7, 2 + y, 4, 4, '#e8243c'); P(g, o, 2, 5 + y, 8, 3, '#e8243c'); P(g, o, 3, 8 + y, 6, 1, '#e8243c'); P(g, o, 4, 9 + y, 4, 1, '#e8243c'); P(g, o, 5, 10 + y, 2, 1, '#b0182c'); P(g, o, 2, 3 + y, 2, 1, '#ffb0b8');
    });
    sheet('star', 12, 12, 2, (g, f, o) => {
      const c = f ? '#ffe14d' : '#fff7b0';
      P(g, o, 5, 0, 2, 3, c); P(g, o, 0, 3, 12, 3, c); P(g, o, 2, 6, 8, 2, c); P(g, o, 1, 8, 3, 3, c); P(g, o, 8, 8, 3, 3, c); P(g, o, 4, 4, 1, 2, '#000'); P(g, o, 7, 4, 1, 2, '#000');
    });
    sheet('key', 12, 12, 2, (g, f, o) => {
      const c = f ? '#ffe14d' : '#f0b020';
      P(g, o, 1, 2, 5, 5, c); P(g, o, 2, 3, 3, 3, '#000'); P(g, o, 3, 4, 1, 1, c); P(g, o, 6, 4, 6, 2, c); P(g, o, 9, 6, 1, 2, c); P(g, o, 11, 6, 1, 3, c); P(g, o, 1, 2, 2, 1, '#fff6c0');
    });
    // bandeirinha de checkpoint (0 abaixada, 1 erguida)
    sheet('flag', 16, 32, 2, (g, f, o) => {
      P(g, o, 3, 2, 2, 30, '#d8d8e0'); P(g, o, 2, 0, 4, 3, '#ffd23c');
      const y = f ? 3 : 20; P(g, o, 5, y, 10, 7, f ? '#e8243c' : '#8a8a98'); P(g, o, 5, y + 3, 10, 1, '#fff'); P(g, o, 8, y + 1, 2, 2, '#fff');
    });
    // placa de saída da fase
    sheet('goal', 32, 48, 1, (g, f, o) => {
      P(g, o, 14, 10, 4, 38, '#6a4028');
      P(g, o, 1, 2, 30, 18, '#1b2f7a'); P(g, o, 2, 3, 28, 16, '#2a48b8');
      P(g, o, 8, 8, 12, 6, '#fff'); P(g, o, 20, 6, 2, 10, '#fff'); P(g, o, 22, 8, 2, 6, '#fff'); P(g, o, 24, 10, 2, 2, '#fff');
      P(g, o, 1, 2, 30, 1, '#ffd23c');
    });
    // gaiola
    sheet('cage', 32, 40, 2, (g, f, o) => {
      P(g, o, 0, 36, 32, 4, '#4a3a2a'); P(g, o, 2, 2, 28, 3, '#5a5a66'); P(g, o, 14, 0, 4, 3, '#5a5a66');
      if (f === 0) { for (let x = 2; x < 31; x += 4) P(g, o, x, 4, 2, 32, '#8a8a98'); P(g, o, 12, 18, 8, 8, '#e0b020'); P(g, o, 15, 21, 2, 3, '#000'); }
      else { for (let x = 2; x < 31; x += 8) P(g, o, x, 4, 2, 8, '#8a8a98'); }
    });
    // projétil e onda de choque
    sheet('shot', 10, 6, 2, (g, f, o) => { P(g, o, 1, 1, 8, 4, '#ff3030'); P(g, o, 2 + f, 2, 4, 2, '#ffe080'); });
    sheet('wave', 16, 12, 2, (g, f, o) => { P(g, o, 2, 4 - f, 12, 8 + f, '#ffb020'); P(g, o, 4, 6 - f, 8, 6 + f, '#fff0a0'); P(g, o, 0, 10, 16, 2, '#e05010'); });
    // obstáculos da arena
    sheet('box', 14, 14, 1, (g, f, o) => { P(g, o, 0, 0, 14, 14, '#a06a30'); P(g, o, 1, 1, 12, 12, '#d09a50'); P(g, o, 1, 6, 12, 2, '#a06a30'); P(g, o, 6, 1, 2, 12, '#a06a30'); P(g, o, 1, 1, 12, 1, '#f0c888'); });
    sheet('puddle', 24, 6, 2, (g, f, o) => { P(g, o, 2, 2, 20, 4, '#3aa8ff'); P(g, o, 0, 3, 24, 3, '#3aa8ff'); P(g, o, 4 + f * 6, 2, 6, 1, '#c8ecff'); P(g, o, 2, 5, 20, 1, '#1a70d0'); });
    sheet('ball', 12, 12, 4, (g, f, o) => {
      P(g, o, 3, 0, 6, 12, '#f4f4f4'); P(g, o, 0, 3, 12, 6, '#f4f4f4'); P(g, o, 1, 1, 10, 10, '#f4f4f4');
      const s = [[3, 2, 1, 8], [2, 3, 8, 1], [8, 2, 1, 8], [2, 8, 8, 1]][f]; P(g, o, s[0], s[1], s[2], s[3], '#e8243c');
    });
  };

  // robô chefão (48x56), quadros: 0 normal, 1 ataque, 2 atordoado, 3 pulo
  ART.drawBoss = function (c, x, y, f, flash, facing) {
    c.save(); c.translate(Math.round(x), Math.round(y));
    if (facing > 0) { c.translate(48, 0); c.scale(-1, 1); }
    const P = (X, Y, w, h, col) => { c.fillStyle = flash ? '#fff' : col; c.fillRect(X, Y, w, h); };
    const M = '#9aa2b4', MD = '#6a7286', ML = '#d0d6e2', R = '#d8202c';
    P(22, 0, 4, 6, MD); P(21, -3, 6, 4, f === 2 ? '#ffe14d' : R);
    P(8, 6, 32, 20, M); P(8, 6, 32, 2, ML); P(38, 8, 2, 18, MD);
    P(11, 10, 26, 11, '#14101a');
    const ey = f === 2 ? 15 : 13;
    if (f === 2) { P(14, ey, 6, 2, '#ff6060'); P(28, ey, 6, 2, '#ff6060'); }
    else { P(13, ey, 8, 4, '#ff2020'); P(27, ey, 8, 4, '#ff2020'); P(13, ey - 2, 8, 2, '#14101a'); P(15, ey, 3, 2, '#ffd0d0'); P(29, ey, 3, 2, '#ffd0d0'); P(12, 11, 10, 2, R); P(26, 11, 10, 2, R); }
    P(4, 26, 40, 18, R); P(4, 26, 40, 2, '#ff5050'); P(18, 30, 12, 10, M); P(21, 33, 6, 4, '#ffd040');
    P(9, 30, 4, 2, ML); P(35, 30, 4, 2, ML);
    const armY = f === 1 ? 18 : 28;
    P(-2, armY, 6, 14, MD); P(44, armY, 6, 14, MD); P(-3, armY + 13, 8, 5, M); P(43, armY + 13, 8, 5, M);
    P(8, 44, 12, 8, MD); P(28, 44, 12, 8, MD); P(6, 52, 16, 4, '#3a3e4a'); P(26, 52, 16, 4, '#3a3e4a');
    c.restore();
  };

  // ---------------- BRINDES (relatório) ----------------
  ART.GIFTS = {
    tattoo: { name: 'TATUAGEM', req: 'FASE 1' },
    keychain: { name: 'CHAVEIRO', req: 'FASE 2' },
    pin: { name: 'PIN', req: 'VENCER' }
  };
  function star(c, x, y, col) { // estrela pixelada 7x7
    c.fillStyle = col; c.fillRect(x + 3, y, 1, 2); c.fillRect(x, y + 2, 7, 1); c.fillRect(x + 1, y + 3, 5, 1); c.fillRect(x + 2, y + 4, 3, 1); c.fillRect(x + 1, y + 5, 2, 1); c.fillRect(x + 4, y + 5, 2, 1); c.fillRect(x + 1, y + 6, 1, 1); c.fillRect(x + 5, y + 6, 1, 1);
  }
  ART.drawGift = function (c, id, x, y, on) {
    x = Math.round(x); y = Math.round(y);
    c.save(); if (!on) c.globalAlpha = 0.28;
    const P = (X, Y, w, h, col) => { c.fillStyle = col; c.fillRect(x + X, y + Y, w, h); };
    if (id === 'tattoo') { // cartela de tatuagem
      P(2, 0, 16, 20, '#d8dce8'); P(3, 1, 14, 18, '#fff'); P(14, 1, 3, 3, '#d8dce8');
      star(c, x + 6, y + 4, '#1b2f7a'); P(5, 13, 10, 2, '#e8243c'); P(7, 16, 6, 1, '#1b2f7a');
    } else if (id === 'keychain') { // chaveiro com tag
      c.strokeStyle = '#c8ccd8'; c.lineWidth = 1.5; c.beginPath(); c.arc(x + 10, y + 4, 3.5, 0, 7); c.stroke();
      P(9, 7, 2, 3, '#c8ccd8'); P(4, 9, 12, 11, '#1b2f7a'); P(5, 10, 10, 1, '#3a5ae0'); P(4, 17, 12, 1, '#e8243c'); P(4, 18, 12, 1, '#fff');
      star(c, x + 7, y + 10, '#fff');
    } else { // pin redondo
      c.fillStyle = '#e8243c'; c.beginPath(); c.arc(x + 10, y + 10, 9.5, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 10, y + 10, 7.5, 0, 7); c.fill();
      c.fillStyle = '#1b2f7a'; c.beginPath(); c.arc(x + 10, y + 10, 5.5, 0, 7); c.fill();
      star(c, x + 7, y + 7, '#fff'); P(3, 3, 2, 2, '#ffd23c');
    }
    c.restore();
  };

  // ---------------- TILES POR TEMA ----------------
  ART.tiles = {};
  ART.buildTiles = function () {
    const T = (theme, ch, fn) => { const [c, g] = mk(16, 16); fn(g); (ART.tiles[theme] = ART.tiles[theme] || {})[ch] = c; };
    const P = (g, X, Y, w, h, c) => { g.fillStyle = c; g.fillRect(X, Y, w, h); };
    const rnd = ART.seeded(7);
    // Pelourinho: pedra (pé de moleque), topo de pedra, sacada, telhado, parede colorida
    const stones = (g, base, a, b, top) => {
      P(g, 0, 0, 16, 16, base);
      const pts = [[1, 1, 6, 4], [8, 0, 7, 5], [0, 6, 4, 4], [5, 6, 6, 4], [12, 6, 4, 5], [1, 11, 7, 5], [9, 12, 6, 4]];
      for (const s of pts) { P(g, s[0], s[1], s[2], s[3], a); P(g, s[0], s[1], s[2], 1, b); }
      if (top) { P(g, 0, 0, 16, 3, top); P(g, 0, 0, 16, 1, '#fff6'); P(g, 0, 3, 16, 1, '#0004'); }
    };
    T('pelo', '#', g => stones(g, '#4a4038', '#8a7a68', '#b0a088', '#c8a070'));
    T('pelo', 'd', g => stones(g, '#3a3228', '#6e6052', '#8e8070'));
    T('pelo', '=', g => { P(g, 0, 0, 16, 4, '#7a4a2a'); P(g, 0, 0, 16, 1, '#b07848'); P(g, 0, 4, 16, 1, '#3a2010'); for (let x = 1; x < 16; x += 3) P(g, x, 5, 1, 7, '#1c2a24'); P(g, 0, 11, 16, 1, '#1c2a24'); P(g, 0, 5, 16, 1, '#1c2a24'); });
    T('pelo', '-', g => { P(g, 0, 0, 16, 4, '#7a4a2a'); P(g, 0, 0, 16, 1, '#b07848'); P(g, 0, 4, 16, 1, '#3a2010'); P(g, 2, 5, 2, 4, '#5a3a20'); P(g, 12, 5, 2, 4, '#5a3a20'); });
    T('pelo', 'T', g => { P(g, 0, 0, 16, 16, '#b8502a'); for (let y = 0; y < 16; y += 4) { P(g, 0, y, 16, 1, '#e07848'); for (let x = (y / 4 % 2) * 4; x < 16; x += 8) P(g, x, y, 1, 4, '#7a3018'); } });
    const wallC = ['#3a7bd5', '#f5c542', '#f07aa8', '#3fb57a', '#f08a3c'];
    wallC.forEach((col, i) => T('pelo', 'w' + i, g => { P(g, 0, 0, 16, 16, col); P(g, 0, 0, 16, 1, shade(col, 40)); P(g, 15, 0, 1, 16, shade(col, -40)); P(g, 0, 15, 16, 1, shade(col, -40)); P(g, 3, 4, 2, 1, shade(col, -20)); P(g, 10, 10, 3, 1, shade(col, -20)); }));
    // Farol: areia, pedra, muralha do forte, madeira
    T('farol', '#', g => { P(g, 0, 0, 16, 16, '#e8c47a'); P(g, 0, 0, 16, 3, '#f8dca0'); P(g, 0, 3, 16, 1, '#c8a058'); for (let i = 0; i < 10; i++) P(g, Math.floor(rnd() * 16), 4 + Math.floor(rnd() * 12), 1, 1, '#c8a058'); });
    T('farol', 'd', g => { P(g, 0, 0, 16, 16, '#d8b46a'); for (let i = 0; i < 10; i++) P(g, Math.floor(rnd() * 16), Math.floor(rnd() * 16), 1, 1, '#b8944a'); });
    T('farol', 'R', g => { P(g, 0, 0, 16, 16, '#5a6070'); P(g, 1, 1, 9, 6, '#7a8294'); P(g, 9, 8, 6, 7, '#7a8294'); P(g, 1, 1, 9, 1, '#a0a8b8'); P(g, 0, 15, 16, 1, '#3a3e4a'); P(g, 2, 9, 5, 5, '#6a7284'); });
    T('farol', '=', g => { P(g, 0, 0, 16, 16, '#d8c8a0'); P(g, 0, 0, 16, 1, '#f4ead0'); P(g, 0, 7, 16, 1, '#a89870'); P(g, 7, 0, 1, 7, '#a89870'); P(g, 3, 8, 1, 8, '#a89870'); P(g, 12, 8, 1, 8, '#a89870'); P(g, 0, 15, 16, 1, '#a89870'); });
    T('farol', 'B', g => { P(g, 0, 0, 16, 16, '#c8b488'); P(g, 0, 7, 16, 1, '#988458'); P(g, 0, 15, 16, 1, '#988458'); P(g, 5, 0, 1, 7, '#988458'); P(g, 11, 8, 1, 7, '#988458'); P(g, 0, 0, 16, 1, '#e8dcb8'); });
    T('farol', '-', g => { P(g, 0, 0, 16, 5, '#8a5a30'); P(g, 0, 0, 16, 1, '#c08850'); P(g, 0, 5, 16, 1, '#4a2a10'); P(g, 5, 0, 1, 5, '#6a4020'); P(g, 11, 0, 1, 5, '#6a4020'); });
    T('farol', 'T', g => { P(g, 0, 0, 16, 16, '#c8b488'); P(g, 0, 0, 16, 2, '#e8dcb8'); for (let x = 0; x < 16; x += 8) P(g, x, 2, 4, 3, '#988458'); });
    // arena do chefão no mar: plataforma metálica
    T('boss', '#', g => { P(g, 0, 0, 16, 16, '#4a5060'); P(g, 0, 0, 16, 3, '#8a92a4'); P(g, 0, 3, 16, 1, '#2a2e38'); P(g, 2, 7, 2, 2, '#6a7284'); P(g, 12, 7, 2, 2, '#6a7284'); P(g, 0, 15, 16, 1, '#2a2e38'); });
    T('boss', 'd', g => { P(g, 0, 0, 16, 16, '#3a404e'); P(g, 0, 7, 16, 1, '#2a2e38'); P(g, 7, 0, 1, 16, '#2a2e38'); });
  };

  // ---------------- CENÁRIOS (parallax) ----------------
  ART.bg = {};
  function sky(g, w, h, bands) { const bh = Math.ceil(h / bands.length); bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * bh, w, bh + 1); }); }
  function cloud(g, x, y, s) { g.fillStyle = '#fff'; g.fillRect(x + 4 * s, y, 10 * s, 3 * s); g.fillRect(x, y + 3 * s, 20 * s, 4 * s); g.fillRect(x + 2 * s, y + 2 * s, 6 * s, 2 * s); g.fillStyle = '#d6e6ff'; g.fillRect(x, y + 6 * s, 20 * s, 1 * s); }
  ART.cloud = cloud;
  function church(g, x, base, w) {
    const P = (X, Y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x + X, base - Y, ww, hh); };
    const B = '#2f6fd0', BL = '#5a94ea', W = '#f4f4ec';
    P(0, 70, w, 70, B); P(0, 70, w, 2, W); P(-6, 100, 14, 100, B); P(w - 8, 100, 14, 100, B);
    P(-6, 100, 14, 2, W); P(w - 8, 100, 14, 2, W); P(-4, 112, 10, 12, W); P(w - 6, 112, 10, 12, W); P(-1, 118, 4, 6, '#d8b040'); P(w - 3, 118, 4, 6, '#d8b040');
    P(w / 2 - 12, 92, 24, 22, B); P(w / 2 - 12, 92, 24, 2, W); P(w / 2 - 2, 104, 4, 12, W); P(w / 2 - 5, 100, 10, 3, W);
    P(w / 2 - 8, 30, 16, 30, '#3a2414'); P(w / 2 - 8, 30, 16, 2, W);
    for (const wx of [8, w - 16]) { P(wx, 56, 8, 12, '#1a2a50'); P(wx, 56, 8, 1, W); }
    P(w / 2 - 4, 66, 8, 8, '#1a2a50'); P(-4, 84, 6, 8, '#1a2a50'); P(w - 4, 84, 6, 8, '#1a2a50');
    P(0, 70, 2, 70, BL); P(w - 2, 70, 2, 70, W);
  }
  function casarao(g, x, base, w, h, col, r) {
    const P = (X, Y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x + X, base - Y, ww, hh); };
    P(0, h, w, h, col); P(0, h, w, 2, shade(col, 50)); P(w - 2, h, 2, h, shade(col, -35));
    P(-1, h + 5, w + 2, 5, '#b8502a'); P(-1, h + 5, w + 2, 1, '#e07848'); P(-2, h + 1, w + 4, 2, '#f4efe0');
    const cols = Math.max(2, Math.floor(w / 14)); const gap = w / cols;
    const floors = h > 80 ? 3 : 2;
    for (let fl = 0; fl < floors; fl++) {
      const wy = h - 12 - fl * 30;
      for (let i = 0; i < cols; i++) {
        const wx = Math.floor(i * gap + gap / 2 - 4);
        P(wx - 1, wy + 1, 10, 18, '#f4efe0'); P(wx, wy, 8, 16, fl === floors - 1 && i === Math.floor(cols / 2) ? '#6a3a1c' : '#1e5a3a');
        P(wx + 3, wy, 2, 16, '#14402a');
        if (fl > 0 && fl < floors) { P(wx - 2, wy - 16, 12, 2, '#2a2a2a'); for (let k = 0; k < 12; k += 3) P(wx - 2 + k, wy - 11, 1, 5, '#2a2a2a'); P(wx - 2, wy - 11, 12, 1, '#2a2a2a'); }
      }
    }
    P(0, 6, w, 6, shade(col, -25));
  }
  ART.buildBackgrounds = function () {
    // Pelourinho camada distante: igreja + morro
    let [c, g] = mk(480, 180);
    g.fillStyle = '#6aa8d8'; g.fillRect(0, 120, 480, 60);
    g.fillStyle = '#5a9a5a'; for (let x = 0; x < 480; x++) { const hh = 26 + Math.sin(x / 40) * 8 + Math.sin(x / 13) * 3; g.fillRect(x, 150 - hh, 1, hh + 30); }
    church(g, 120, 150, 70);
    church(g, 360, 150, 50);
    ART.bg.peloFar = c;
    // casarões coloridos
    [c, g] = mk(640, 180);
    const r = ART.seeded(42); const cols = ['#3a7bd5', '#f5c542', '#f07aa8', '#3fb57a', '#f08a3c', '#9b6fd6', '#f2efe6', '#4ac0c8'];
    let x = 0, i = 0;
    while (x < 640) { const w = 44 + Math.floor(r() * 4) * 8; const h = 70 + Math.floor(r() * 4) * 12; casarao(g, x, 180, w, h, cols[i % cols.length], r); x += w; i += 3; }
    ART.bg.peloMid = c;
    // fitinhas coloridas
    [c, g] = mk(320, 40);
    const fc = ['#e8243c', '#ffd23c', '#3fb57a', '#3a7bd5', '#f07aa8', '#fff', '#f08a3c'];
    for (let k = 0; k < 2; k++) {
      for (let xx = 0; xx < 320; xx++) { const yy = 6 + k * 12 + Math.round(Math.sin(xx / 320 * Math.PI * 2) * 2 + Math.pow((xx % 160) - 80, 2) / 900); g.fillStyle = '#5a4a3a'; g.fillRect(xx, yy, 1, 1); if (xx % 8 === 0) { g.fillStyle = fc[(xx / 8 + k * 3) % fc.length]; g.fillRect(xx, yy + 1, 2, 7 + (xx % 3)); } }
    }
    ART.bg.ribbons = c;
    // Farol da Barra: farol e forte
    [c, g] = mk(640, 180);
    const P = (X, Y, w, h, col) => { g.fillStyle = col; g.fillRect(X, Y, w, h); };
    P(0, 118, 640, 62, '#2a6ab0');
    for (let k = 0; k < 40; k++) P((k * 53) % 640, 122 + (k * 7) % 50, 8 + k % 5, 1, '#8ac8f0');
    // forte
    P(180, 100, 140, 30, '#d8c08a'); P(180, 100, 140, 2, '#f0e0b0'); for (let k = 180; k < 320; k += 10) P(k, 95, 6, 5, '#d8c08a');
    P(160, 124, 180, 10, '#5a6070');
    // farol listrado
    const fx = 238;
    for (let k = 0; k < 6; k++) P(fx, 40 + k * 10, 20, 10, k % 2 ? '#111' : '#f4f4f4');
    P(fx - 2, 34, 24, 6, '#222'); P(fx + 3, 22, 14, 12, '#ffe890'); P(fx + 1, 20, 18, 3, '#222'); P(fx + 5, 14, 10, 6, '#c02020'); P(fx + 9, 10, 2, 4, '#222');
    P(fx, 40, 2, 60, '#fff3');
    // coqueiros
    const palm = (px0, base, hgt) => { for (let k = 0; k < hgt; k++) P(px0 + Math.round(Math.sin(k / 12) * 4), base - k, 3, 1, k % 4 ? '#8a5a30' : '#6a4020'); const tx = px0 + Math.round(Math.sin(hgt / 12) * 4), ty = base - hgt; for (const [dx, dy] of [[-12, 4], [12, 4], [-9, -2], [9, -2], [0, -5]]) { for (let s = 0; s < 10; s++) P(tx + 1 + Math.round(dx * s / 10), ty + Math.round(dy * s / 10 + s * s / 30), 3, 2, '#2a9a4a'); } };
    palm(60, 130, 50); palm(120, 130, 38); palm(420, 130, 44); palm(520, 130, 36); palm(600, 130, 52);
    ART.bg.farolFar = c;
    // pedras e areia próximas
    [c, g] = mk(480, 60);
    const r2 = ART.seeded(9);
    for (let k = 0; k < 12; k++) { const rx = k * 40 + r2() * 20, rw = 18 + r2() * 20, rh = 10 + r2() * 14; g.fillStyle = '#4a5060'; g.fillRect(rx, 60 - rh, rw, rh); g.fillStyle = '#6a7284'; g.fillRect(rx + 2, 60 - rh, rw - 6, 3); }
    ART.bg.farolNear = c;
    // arquibancada da arena
    [c, g] = mk(320, 120);
    g.fillStyle = '#1a1c30'; g.fillRect(0, 0, 320, 120);
    for (let row = 0; row < 8; row++) { g.fillStyle = row % 2 ? '#2a2e4a' : '#24283e'; g.fillRect(0, 30 + row * 11, 320, 11); }
    ART.bg.stands = c;
  };
  // céu com faixas (efeito 16 bits)
  ART.skyBands = {
    day: ['#3a8ef0', '#4a9af2', '#5aa6f4', '#6cb2f6', '#7ebef8', '#92caf8', '#a6d6fa'],
    sunset: ['#3a2a6a', '#6a3a8a', '#a8488a', '#e0607a', '#f4846a', '#f8a85a', '#fcc860'],
    dusk: ['#1a1a40', '#2a2456', '#3a2e6a', '#5a3a7a', '#7a4a84', '#9a5a8a', '#b86a8a'],
    menu: ['#2a7ae8', '#3a88ec', '#4a96f0', '#5ca4f2', '#6eb2f4', '#82c0f6', '#96cef8']
  };
  ART.drawSky = function (c, name, h = 180) { const b = ART.skyBands[name]; const bh = Math.ceil(h / b.length); b.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * bh, J.W, bh + 1); }); };
  // camada repetida em parallax
  ART.layer = function (c, img, camX, factor, y, dy = 0) {
    const w = img.width; let ox = -Math.floor((camX * factor) % w); if (ox > 0) ox -= w;
    for (let x = ox; x < J.W; x += w) c.drawImage(img, x, Math.round(y + dy));
  };
  // Logo Justice em pixel art, preservando os botões do canto superior direito.
  ART.logo = new Image(); ART.logo.src = 'assets/logo.png';
  ART.logoPixel = null;
  ART.logoWhitePixel = null;

  ART.drawLogo = function (c, x, y, sc = 1) {
    if (!ART.logo.complete || !ART.logo.naturalWidth) return;

    // Reduz a imagem para uma resolução baixa e amplia sem suavização.
    const maxDisplayWidth = 52;
    const displayWidth = Math.min(ART.logo.width * sc, maxDisplayWidth);
    const displayHeight = displayWidth * (ART.logo.height / ART.logo.width);
    const pixelWidth = Math.max(1, Math.round(displayWidth / 2));
    const pixelHeight = Math.max(1, Math.round(displayHeight / 2));

    if (!ART.logoPixel || ART.logoPixel.width !== pixelWidth || ART.logoPixel.height !== pixelHeight) {
      const [pixel, pg] = mk(pixelWidth, pixelHeight);
      pg.imageSmoothingEnabled = false;
      pg.drawImage(ART.logo, 0, 0, pixelWidth, pixelHeight);
      ART.logoPixel = pixel;

      const [white, wg] = mk(pixelWidth, pixelHeight);
      wg.drawImage(pixel, 0, 0);
      wg.globalCompositeOperation = 'source-in';
      wg.fillStyle = '#fff';
      wg.fillRect(0, 0, pixelWidth, pixelHeight);
      ART.logoWhitePixel = white;
    }

    const oldSmoothing = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = false;

    // Reserva o canto superior direito para os botões de pausa e áudio.
    const W = pixelWidth * 2;
    const H = pixelHeight * 2;
    const safeX = Math.min(Math.round(x), 320 - W - 38);
    const safeY = Math.max(1, Math.round(y));

    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) {
      c.drawImage(ART.logoWhitePixel, safeX + dx, safeY + dy, W, H);
    }
    c.drawImage(ART.logoPixel, safeX, safeY, W, H);
    c.imageSmoothingEnabled = oldSmoothing;
  };
  ART.build = function () { ART.buildChars(); ART.buildSprites(); ART.buildTiles(); ART.buildBackgrounds(); };
})();