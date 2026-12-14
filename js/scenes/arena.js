// =============================================================
// TELA: MISSÃO 3 — TREINO NA ARENA BIOBUZZ (campo visto de cima)
// Regra: pegue PÓLEN no campo (flores, jardim, área da aliança) e
// LANCE na CÉLULA acesa da COLMEIA vermelha. Com 3 pólens a colmeia
// TOMBA (= 1 TIP) e a célula do outro lado sobe. Repetir o mesmo
// lado não conta: é preciso ir até a outra célula.
// =============================================================
(function () {
  const ART = J.art;
  const FS = 154, FX = Math.round((320 - FS) / 2), FY = 24, T = FS / 6, ROUND = 150 * 60;
  const K = FS / 761; // escala da imagem de referência (761 px)
  const M = (px, py) => ({ x: FX + px * K, y: FY + py * K });
  const CAP = 3, NEED = 3, RANGE = 62, TIP_PTS = 20, PARK_PTS = 5;
  const PARK = { x: FX + 2 * K, y: FY + 132 * K, w: 48 * K, h: 112 * K }; // área da aliança vermelha (estacionamento)
  const parked = r => r.x > PARK.x && r.x < PARK.x + PARK.w && r.y > PARK.y && r.y < PARK.y + PARK.h;
  // estrutura central (bloqueia o robô)
  const HIVE = { x: FX + 245 * K, y: FY + 245 * K, w: 270 * K, h: 245 * K };
  const CELLS = { top: M(308, 296), bot: M(308, 440) };
  const BLUE_CELLS = { top: M(452, 318), bot: M(452, 462) };
  const FLOWERS = [M(250, 10), M(750, 252), M(10, 506), M(506, 750)];
  const GARDEN_R = M(60, 748), GARDEN_B = M(700, 10), ALLY_R = M(22, 188);
  const A = J.scenes.arena = { pausable: false };

  // torcida nas laterais
  const rnd = ART.seeded(77), FANS = [];
  const shirts = ['#e8243c', '#1b2f7a', '#fff', '#ffd23c', '#3fb57a', '#3a7bd5', '#f07aa8', '#f08a3c'];
  const skins = ['#f4c9a1', '#e0a878', '#c88c5e', '#8a5a3a', '#f1c49b'];
  for (const side of [0, 1]) for (let row = 0; row < 5; row++) for (let i = 0; i < 9; i++) {
    const x = (side ? FX + FS + 6 : 2) + i * 8 + (row % 2) * 3, y = 92 + row * 9;
    if (x > (side ? 318 : FX - 8)) continue;
    FANS.push({ x, y, s: shirts[Math.floor(rnd() * 8)], k: skins[Math.floor(rnd() * 5)], ph: rnd() * 6 });
  }

  function pollenAt(x, y) { return { x, y, z: 0, vx: 0, vy: 0, vz: 0, state: 'ground' }; }
  function cluster(p, n, spread = 4) { for (let i = 0; i < n; i++) A.pol.push(pollenAt(p.x + J.rnd(-spread, spread), p.y + J.rnd(-spread, spread))); }
  const inField = (x, y, r = 0) => x > FX + r && x < FX + FS - r && y > FY + r && y < FY + FS - r;
  const inHive = (x, y, r = 0) => x > HIVE.x - r && x < HIVE.x + HIVE.w + r && y > HIVE.y - r && y < HIVE.y + HIVE.h + r;

  A.enter = function (params) {
    A.params = Object.assign({}, params || {});
    const s = M(315, 700);
    A.p = { x: s.x, y: s.y, vx: 0, vy: 0, ang: 0, carry: CAP, stun: 0, inv: 0, cd: 0 };
    A.foe = { x: M(560, 620).x, y: M(560, 620).y, vx: 0, vy: 0, ang: Math.PI, tx: 0, ty: 0, t: 0 };
    A.pol = []; A.air = []; A.puddles = []; A.boxes = [];
    FLOWERS.forEach(f => cluster(f, 4, 3)); cluster(GARDEN_R, 4, 8); cluster(ALLY_R, 5, 5);
    A.active = 'bot'; A.fill = 0; A.tilt = 1; A.tiltShow = 1;
    A.tips = 0; A.score = 0; A.combo = 0; A.maxCombo = 0;
    A.timeLeft = ROUND; A.state = 'count'; A.t = 0; A.popups = []; A.parts = []; A.cheer = 0; A.shake = 0;
    A.puddleT = 600; A.boxT = 900; A.flowerT = 0; A.blueFill = 0;
    const b = J.data.myBest(3); A.prevBest = b ? { score: b.score, combo: b.combo || 0 } : null;
    A.pausable = true; J.audio.stopMusic(); J.audio.tempo = 1;
    J.touchMode = 'pad';
  };
  A.exit = function () { J.audio.tempo = 1; J.showTouch = false; };

  function popup(text, x, y, c, big) { A.popups.push({ text, x, y, t: 60, c, big }); }
  function tip() {
    A.tips++; A.combo++; A.maxCombo = Math.max(A.maxCombo, A.combo);
    const pts = A.combo >= 5 ? TIP_PTS * 2 : TIP_PTS; A.score += pts;
    const cp = CELLS[A.active];
    popup('+' + pts, cp.x, cp.y - 10, pts > TIP_PTS ? '#ffe14d' : '#fff', true);
    popup('TIP!', HIVE.x + HIVE.w / 2, HIVE.y - 6, '#7af0a0');
    if (A.combo === 5) popup('COMBO x2!', 160, 70, '#ff7ab0');
    A.active = A.active === 'top' ? 'bot' : 'top'; A.fill = 0; A.tilt = -A.tilt;
    A.cheer = 70; A.shake = 8; J.audio.sfx('tip'); J.audio.sfx('cheer');
    for (let i = 0; i < 18; i++) A.parts.push({ x: cp.x, y: cp.y, vx: J.rnd(-1.8, 1.8), vy: J.rnd(-1.8, 1.8), life: J.irnd(20, 40), c: shirts[i % 8] });
  }
  function stun(why) {
    const P = A.p; if (P.stun > 0 || P.inv > 0) return;
    P.stun = 90; P.inv = 160; A.combo = 0; J.audio.sfx('hurt'); J.audio.sfx('stun');
    if (P.carry > 0) { P.carry--; const q = pollenAt(P.x, P.y); q.vx = J.rnd(-1, 1); q.vy = J.rnd(-1, 1); A.pol.push(q); }
    popup(why || 'ATORDOADO!', P.x, P.y - 16, '#ff6060');
  }
  function launch() {
    const P = A.p; if (P.carry <= 0 || P.cd > 0 || P.stun > 0) { if (P.carry <= 0 && P.cd <= 0) { popup('SEM PÓLEN!', P.x, P.y - 16, '#ffb060'); P.cd = 30; J.audio.sfx('error'); } return; }
    const cell = CELLS[A.active];
    const dx = cell.x - P.x, dy = cell.y - P.y, d = Math.hypot(dx, dy);
    const ok = d <= RANGE;
    let tx = cell.x, ty = cell.y;
    if (!ok) { tx = P.x + dx / d * RANGE * 0.8 + J.rnd(-6, 6); ty = P.y + dy / d * RANGE * 0.8 + J.rnd(-6, 6); }
    A.air.push({ x0: P.x, y0: P.y, x1: tx, y1: ty, t: 0, dur: 26 + d * 0.12, hit: ok, cell: A.active });
    P.carry--; P.cd = 14; J.audio.sfx('shoot');
    if (!ok) popup('LONGE DEMAIS!', P.x, P.y - 16, '#ffb060');
  }
  function bodyMove(b, maxV, slippery) {
    b.vx = J.clamp(b.vx, -maxV, maxV); b.vy = J.clamp(b.vy, -maxV, maxV);
    b.x += b.vx; b.y += b.vy;
    const r = 9;
    b.x = J.clamp(b.x, FX + r, FX + FS - r); b.y = J.clamp(b.y, FY + r, FY + FS - r);
    if (inHive(b.x, b.y, r)) { // empurra para fora da estrutura pelo lado mais próximo
      const L = b.x - (HIVE.x - r), R = HIVE.x + HIVE.w + r - b.x, U = b.y - (HIVE.y - r), D = HIVE.y + HIVE.h + r - b.y;
      const m = Math.min(L, R, U, D);
      if (m === L) b.x = HIVE.x - r; else if (m === R) b.x = HIVE.x + HIVE.w + r; else if (m === U) b.y = HIVE.y - r; else b.y = HIVE.y + HIVE.h + r;
    }
    for (const bx of A.boxes) if (bx.z <= 0) {
      const dx = b.x - bx.x, dy = b.y - bx.y, d = Math.hypot(dx, dy) || 1;
      if (d < 15) { b.x = bx.x + dx / d * 15; b.y = bx.y + dy / d * 15; }
    }
  }

  A.update = function () {
    A.t++; if (A.shake) A.shake--; if (A.cheer) A.cheer--;
    const P = A.p, F = A.foe;
    const late = A.timeLeft < 30 * 60;
    if (A.state === 'count') {
      if (A.t % 60 === 1 && A.t < 200) J.audio.sfx(A.t > 180 ? 'go' : 'count');
      if (A.t >= 181) { A.state = 'play'; A.t = 0; J.audio.music('arena'); }
    } else if (A.state === 'play') {
      A.timeLeft--;
      if (A.timeLeft === 30 * 60) { J.audio.tempo = 1.28; popup('ÚLTIMOS 30 SEGUNDOS!', 160, 80, '#ff6060'); }
      if (A.timeLeft === 15 * 60) popup('ESTACIONE NA ÁREA VERMELHA!', 160, 92, '#ffe14d');
      if (A.timeLeft <= 0) {
        A.state = 'end'; A.t = 0; J.audio.stopMusic(); J.audio.sfx('go'); J.audio.sfx('cheer');
        A.parked = parked(A.p);
        if (A.parked) { A.score += PARK_PTS; popup('ESTACIONADO! +' + PARK_PTS, A.p.x, A.p.y - 16, '#7af0a0'); J.audio.sfx('item'); }
      }
      // obstáculos com o tempo: poças e caixas
      const elapsed = 1 - A.timeLeft / ROUND;
      if (--A.puddleT <= 0) { A.puddleT = (720 - elapsed * 360) * (late ? 0.6 : 1); spawnPuddle(); }
      if (--A.boxT <= 0) { A.boxT = (900 - elapsed * 400) * (late ? 0.6 : 1); spawnBox(); }
      // flores e jardim repõem pólen
      if (++A.flowerT % 240 === 0) for (const f of FLOWERS.concat([GARDEN_R])) {
        const n = A.pol.filter(q => q.state === 'ground' && Math.hypot(q.x - f.x, q.y - f.y) < 14).length;
        if (n < 3) cluster(f, 1, 4);
      }
    } else if (A.state === 'end' && A.t > 150) finish();
    J.showTouch = A.state === 'play';

    // inclinação da colmeia (anima)
    A.tiltShow += (A.tilt - A.tiltShow) * 0.12;

    // robô do jogador (tração omnidirecional)
    if (P.stun > 0) P.stun--; if (P.inv > 0) P.inv--; if (P.cd > 0) P.cd--;
    const can = A.state === 'play' && P.stun <= 0;
    let ix = 0, iy = 0;
    if (can) { if (J.isDown('left')) ix--; if (J.isDown('right')) ix++; if (J.isDown('up')) iy--; if (J.isDown('down')) iy++; }
    // controle P1: só o analógico esquerdo (cima/baixo = frente/trás, lados = direita/esquerda)
    const p1 = J.pads.p1s, p2 = J.pads.p2s;
    if (can && p1) { iy += p1.ly; ix += p1.lx; }
    const slip = A.puddles.some(pd => Math.hypot(pd.x - P.x, pd.y - P.y) < pd.r);
    const acc = slip ? 0.05 : 0.16;
    if (ix || iy) { const n = Math.max(1, Math.hypot(ix, iy)); P.vx += ix / n * acc; P.vy += iy / n * acc; const ta = Math.atan2(iy, ix); let da = ta - P.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; P.ang += da * 0.2; }
    else { const f = slip ? 0.985 : 0.8; P.vx *= f; P.vy *= f; }
    if (P.stun > 0) P.ang += 0.25;
    bodyMove(P, slip ? 1.9 : 1.35);
    // controle P2: Y lança, B (segurando) coleta
    // segurando o botão, lança em sequência até esvaziar a carga
    const fireTap = J.pressed.action || (p2 && p2.yEdge);
    const fireHold = J.isDown('action') || (p2 && p2.y);
    if (can && (fireTap || (fireHold && P.carry > 0 && P.cd <= 0))) launch();
    A.intake = J.pads.p2 == null || !!(p2 && p2.b && !p2.start); // sem P2 definido a coleta é automática
    // recolhe pólen do chão
    for (const q of A.pol) if (A.intake && q.state === 'ground' && P.carry < CAP && P.stun <= 0 && Math.hypot(q.x - P.x, q.y - P.y) < 10) { q.dead = true; P.carry++; J.audio.sfx('coin'); }

    // robô rival (azul): marca o jogador perto da colmeia, senão passeia
    F.t++;
    const nearHive = Math.hypot(P.x - (HIVE.x + HIVE.w / 2), P.y - (HIVE.y + HIVE.h / 2)) < 75;
    if (F.t % 90 === 1 || Math.hypot(F.tx - F.x, F.ty - F.y) < 6) {
      if (nearHive && Math.random() < 0.75) { F.tx = P.x; F.ty = P.y; }
      else { const w = [M(560, 640), M(640, 380), M(180, 640), M(380, 90), M(120, 360)][J.irnd(0, 4)]; F.tx = w.x; F.ty = w.y; }
    }
    if (A.state === 'play') {
      const dx = F.tx - F.x, dy = F.ty - F.y, d = Math.hypot(dx, dy) || 1, sp = late ? 0.12 : 0.08;
      F.vx += dx / d * sp; F.vy += dy / d * sp; F.vx *= 0.92; F.vy *= 0.92;
      F.ang = Math.atan2(F.vy, F.vx);
      bodyMove(F, late ? 1.05 : 0.8);
      // de vez em quando o rival lança na colmeia azul (só visual)
      if (F.t % 300 === 150) A.air.push({ x0: F.x, y0: F.y, x1: BLUE_CELLS.top.x, y1: BLUE_CELLS.top.y, t: 0, dur: 34, hit: true, blue: true });
    } else { F.vx *= 0.8; F.vy *= 0.8; }
    const dd = Math.hypot(F.x - P.x, F.y - P.y);
    if (dd < 18) {
      const nx = (P.x - F.x) / (dd || 1), ny = (P.y - F.y) / (dd || 1);
      P.vx += nx * 1.6; P.vy += ny * 1.6; F.vx -= nx * 0.8; F.vy -= ny * 0.8;
      if (A.state === 'play') stun('BATIDA!');
    }

    // pólen voando
    for (const a of A.air) {
      a.t++;
      if (a.t >= a.dur) {
        a.dead = true;
        if (a.blue) continue;
        if (a.hit && a.cell === A.active) { A.fill++; J.audio.sfx('clank'); if (A.fill >= NEED) tip(); }
        else if (a.hit) { const q = pollenAt(CELLS[a.cell].x + J.rnd(-20, 20), HIVE.y + HIVE.h + 6); A.pol.push(q); }
        else { const q = pollenAt(a.x1, a.y1); if (!inField(q.x, q.y, 4) || inHive(q.x, q.y, 3)) { q.x = J.clamp(q.x, FX + 5, FX + FS - 5); q.y = J.clamp(q.y, FY + 5, FY + FS - 5); if (inHive(q.x, q.y, 3)) q.y = HIVE.y + HIVE.h + 6; } A.pol.push(q); }
      }
    }
    A.air = A.air.filter(a => !a.dead);
    // pólen solto rola um pouco
    for (const q of A.pol) { q.x += q.vx; q.y += q.vy; q.vx *= 0.9; q.vy *= 0.9; q.x = J.clamp(q.x, FX + 4, FX + FS - 4); q.y = J.clamp(q.y, FY + 4, FY + FS - 4); }
    A.pol = A.pol.filter(q => !q.dead);
    // poças e caixas
    for (const pd of A.puddles) pd.life--;
    A.puddles = A.puddles.filter(pd => pd.life > 0);
    for (const bx of A.boxes) {
      if (bx.z > 0) { bx.vz -= 0.25; bx.z += bx.vz; if (bx.z <= 0) { bx.z = 0; J.audio.sfx('clank'); A.shake = 4; if (Math.hypot(bx.x - P.x, bx.y - P.y) < 14) stun('CAIXA!'); } }
      bx.life--;
    }
    A.boxes = A.boxes.filter(b => b.life > 0);
    for (const p of A.parts) { p.x += p.vx; p.y += p.vy; p.vx *= 0.95; p.vy *= 0.95; p.life--; }
    A.parts = A.parts.filter(p => p.life > 0);
    for (const p of A.popups) { p.y -= 0.35; p.t--; }
    A.popups = A.popups.filter(p => p.t > 0);
  };
  function freeSpot() {
    for (let k = 0; k < 20; k++) { const x = J.rnd(FX + 16, FX + FS - 16), y = J.rnd(FY + 16, FY + FS - 16); if (!inHive(x, y, 14)) return { x, y }; }
    return { x: FX + 20, y: FY + FS - 20 };
  }
  function spawnPuddle() { const s = freeSpot(); A.puddles.push({ x: s.x, y: s.y, r: 12, life: 480 }); J.audio.sfx('splash'); }
  function spawnBox() {
    const P = A.p; let s = Math.random() < 0.5 ? { x: J.clamp(P.x + J.rnd(-20, 20), FX + 12, FX + FS - 12), y: J.clamp(P.y + J.rnd(-20, 20), FY + 12, FY + FS - 12) } : freeSpot();
    if (inHive(s.x, s.y, 12)) s = freeSpot();
    A.boxes.push({ x: s.x, y: s.y, z: 60, vz: 0, life: 540 });
  }
  function finish() {
    if (A.state === 'done') return; A.state = 'done';
    const pb = A.prevBest;
    const record = A.score > 0 && (!pb || A.score > pb.score || (A.score === pb.score && A.maxCombo > pb.combo));
    const lines = [['TIPS x' + TIP_PTS, A.tips + ' = ' + (A.score - (A.parked ? PARK_PTS : 0))], ['ESTACIONAMENTO', A.parked ? '+' + PARK_PTS : 'NÃO'], ['MAIOR COMBO', A.maxCombo], ['RECORDE PESSOAL', record ? A.score : (pb ? pb.score : 0)]];
    J.go('resultado', { mission: 3, win: record, newRecord: record, score: A.score, tips: A.tips, combo: A.maxCombo, lines, toBeat: pb ? pb.score : 0 });
  }

  // ---------------- desenho ----------------
  function drawField(c, preview) {
    // fundo do ginásio e laterais
    J.rect(0, 0, J.W, J.H, '#141626');
    for (let y = 0; y < J.H; y += 6) J.rect(0, y, J.W, 1, '#181a2e');
    const cheer = preview ? 0 : A.cheer;
    for (const f of FANS) {
      const j = cheer > 0 ? Math.abs(Math.sin(J.frame * 0.3 + f.ph)) * 2.5 : Math.abs(Math.sin(J.frame * 0.05 + f.ph)) * 0.6;
      const y = Math.round(f.y - j), x = Math.round(f.x);
      c.fillStyle = f.s; c.fillRect(x, y + 3, 5, 4); c.fillStyle = f.k; c.fillRect(x + 1, y, 3, 3);
      if (cheer > 0) { c.fillRect(x - 1, y - 2, 1, 3); c.fillRect(x + 5, y - 2, 1, 3); }
    }
    // piso (6x6 placas)
    J.rect(FX - 3, FY - 3, FS + 6, FS + 6, '#6a6e80'); J.rect(FX - 2, FY - 2, FS + 4, FS + 4, '#0c0d14');
    J.rect(FX, FY, FS, FS, '#2e2f36');
    for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) { c.fillStyle = (i + k) % 2 ? '#303139' : '#2b2c33'; c.fillRect(Math.round(FX + i * T), Math.round(FY + k * T), Math.ceil(T), Math.ceil(T)); }
    c.fillStyle = '#18191e'; for (let i = 1; i < 6; i++) { c.fillRect(Math.round(FX + i * T), FY, 1, FS); c.fillRect(FX, Math.round(FY + i * T), FS, 1); }
    // fitas: áreas da aliança e jardins
    const tape = (x0, y0, x1, y1, col) => { const a = M(x0, y0), b = M(x1, y1); c.fillStyle = col; c.fillRect(Math.round(a.x), Math.round(a.y), Math.max(1, Math.round(b.x - a.x)), Math.max(1, Math.round(b.y - a.y))); };
    tape(0, 124, 58, 132, '#e8243c'); tape(50, 124, 58, 252, '#e8243c'); tape(0, 244, 58, 252, '#e8243c');
    tape(700, 508, 761, 516, '#3a5ae0'); tape(700, 508, 708, 636, '#3a5ae0'); tape(700, 628, 761, 636, '#3a5ae0');
    tape(0, 750, 122, 758, '#e8243c'); tape(636, 2, 761, 10, '#3a5ae0');
    // estacionamento (pisca no fim)
    if (!preview && A.state === 'play' && A.timeLeft < 20 * 60) {
      c.globalAlpha = J.blink(30) ? 0.35 : 0.15; c.fillStyle = '#e8243c'; c.fillRect(Math.round(PARK.x), Math.round(PARK.y), Math.round(PARK.w), Math.round(PARK.h)); c.globalAlpha = 1;
      J.text('P', PARK.x + PARK.w / 2, PARK.y + PARK.h / 2 - 3, { align: 'center', color: '#fff', shadow: true });
    }
    // estrutura central: colmeias (seesaw)
    drawHive(c, preview);
    // poças
    if (!preview) for (const pd of A.puddles) { c.globalAlpha = pd.life < 60 ? pd.life / 60 : 0.85; c.fillStyle = '#2a7ad8'; c.beginPath(); c.ellipse(pd.x, pd.y, pd.r, pd.r * 0.7, 0, 0, 7); c.fill(); c.fillStyle = '#9ad4ff'; c.fillRect(Math.round(pd.x - 5), Math.round(pd.y - 3), 4, 1); c.globalAlpha = 1; }
    // flores (bases)
    for (const f of FLOWERS) { c.fillStyle = '#f0c868'; c.beginPath(); c.arc(f.x, f.y, 6, 0, 7); c.fill(); c.fillStyle = '#c89030'; c.beginPath(); c.arc(f.x, f.y, 3, 0, 7); c.fill(); }
  }
  function drawHive(c, preview) {
    const cx = HIVE.x + HIVE.w / 2, tilt = preview ? 1 : A.tiltShow;
    // trilhos laterais
    J.rect(HIVE.x, HIVE.y + 4, 2, HIVE.h - 8, '#8a8c98'); J.rect(HIVE.x + HIVE.w - 2, HIVE.y + 4, 2, HIVE.h - 8, '#8a8c98');
    // vigas amarelas (gangorra) — inclinação visível
    const tw = tilt * 3;
    c.fillStyle = '#f0c868'; c.fillRect(Math.round(cx - 22), Math.round(HIVE.y + HIVE.h / 2 - 6 - tw), 44, 3); c.fillRect(Math.round(cx - 22), Math.round(HIVE.y + HIVE.h / 2 + 3 + tw), 44, 3);
    J.rect(cx - 2, HIVE.y + HIVE.h / 2 - 2, 4, 4, '#3a3c48');
    c.strokeStyle = '#5a5c68'; c.lineWidth = 1; c.beginPath();
    c.moveTo(HIVE.x + 2, HIVE.y + 6); c.lineTo(HIVE.x + HIVE.w - 2, HIVE.y + HIVE.h - 6); c.moveTo(HIVE.x + HIVE.w - 2, HIVE.y + 6); c.lineTo(HIVE.x + 2, HIVE.y + HIVE.h - 6); c.stroke();
    // células
    const cell = (p, col, colDark, up, active, fill) => {
      const w = 26, h = up ? 13 : 10, x = Math.round(p.x - w / 2), y = Math.round(p.y - h / 2);
      c.fillStyle = up ? '#6a6c78' : '#44464f'; c.fillRect(x, y, w, h);
      c.fillStyle = up ? '#9a9cab' : '#5a5c66'; c.fillRect(x + 3, y + 3, w - 6, h - 6);
      c.fillStyle = col; c.fillRect(x, y, w, 2); c.fillRect(x, y + h - 2, w, 2); c.fillRect(x, y, 2, h); c.fillRect(x + w - 2, y, 2, h);
      c.fillRect(x + 4, y - 2, w - 8, 2);
      if (active) {
        if (J.blink(30)) { c.strokeStyle = '#ffe14d'; c.strokeRect(x - 1.5, y - 3.5, w + 3, h + 5); }
        for (let i = 0; i < NEED; i++) { c.fillStyle = i < fill ? '#ffd23c' : colDark; c.beginPath(); c.arc(x + 7 + i * 6, y + h / 2, 2.2, 0, 7); c.fill(); }
      }
    };
    const up = tilt > 0 ? 'bot' : 'top';
    cell(CELLS.top, '#e8243c', '#5a1018', up === 'top', !preview && A.active === 'top', A.fill || 0);
    cell(CELLS.bot, '#e8243c', '#5a1018', up === 'bot', !preview && A.active === 'bot', A.fill || 0);
    cell(BLUE_CELLS.top, '#3a5ae0', '#101a5a', up !== 'top', false, 0);
    cell(BLUE_CELLS.bot, '#3a5ae0', '#101a5a', up !== 'bot', false, 0);
  }
  function drawPollen(c, x, y, z) {
    if (z > 0) { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(Math.round(x - 2), Math.round(y + 1), 4, 2); }
    const yy = Math.round(y - z), xx = Math.round(x);
    c.fillStyle = '#8a6010'; c.fillRect(xx - 2, yy - 2, 5, 5); c.fillStyle = '#ffcc30'; c.fillRect(xx - 2, yy - 2, 4, 4); c.fillStyle = '#fff6b0'; c.fillRect(xx - 1, yy - 1, 1, 1);
  }
  function drawRobot(c, r, blue, stunned) {
    c.save(); c.translate(Math.round(r.x), Math.round(r.y)); c.rotate(r.ang);
    const bump = blue ? '#3a5ae0' : '#e8243c';
    c.fillStyle = '#101014'; c.fillRect(-8, -9, 5, 3); c.fillRect(3, -9, 5, 3); c.fillRect(-8, 6, 5, 3); c.fillRect(3, 6, 5, 3);
    c.fillStyle = bump; c.fillRect(-9, -7, 18, 14);
    c.fillStyle = '#fff'; c.fillRect(-9, -7, 18, 1); c.fillRect(-9, 6, 18, 1);
    c.fillStyle = '#26272e'; c.fillRect(-6, -5, 12, 10);
    c.fillStyle = '#ffd23c'; c.fillRect(6, -2, 3, 4); // frente (lançador)
    if (!blue && A.intake && J.pads.p2 != null) { c.fillStyle = J.frame % 8 < 4 ? '#7af0a0' : '#3fd06a'; c.fillRect(-10, -4, 2, 8); } // coletor ligado
    c.restore();
    if (blue) { // rival: visor de robô vermelho
      J.rect(r.x - 4, r.y - 3, 8, 6, '#14101a'); J.rect(r.x - 3, r.y - 1, 2, 2, '#ff3030'); J.rect(r.x + 1, r.y - 1, 2, 2, '#ff3030');
    } else { // piloto: o personagem escolhido
      const id = ART.sheets[J.data.profile.char] ? J.data.profile.char : 'sofia';
      c.drawImage(ART.sheets[id], (stunned ? 4 : 0) * 16, 0, 16, 11, Math.round(r.x - 8), Math.round(r.y - 7), 16, 11);
    }
  }

  A.drawStage = function (c, t, preview) {
    drawField(c, preview);
    if (preview) {
      FLOWERS.forEach(f => { for (let i = 0; i < 3; i++) drawPollen(c, f.x - 3 + i * 3, f.y, 0); });
      drawRobot(c, Object.assign(M(315, 690), { ang: -Math.PI / 2 }), false);
      drawRobot(c, Object.assign(M(560, 600), { ang: Math.PI }), true);
    }
  };

  A.draw = function (c) {
    const sx = A.shake ? J.rnd(-1.5, 1.5) : 0;
    c.save(); c.translate(Math.round(sx), 0);
    drawField(c, false);
    for (const q of A.pol) drawPollen(c, q.x, q.y, 0);
    // caixas
    for (const bx of A.boxes) {
      if (bx.z > 0) { c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(Math.round(bx.x - 6), Math.round(bx.y - 4), 12, 8); }
      c.globalAlpha = bx.life < 60 ? bx.life / 60 : 1;
      ART.drawSpr(c, 'box', 0, bx.x - 7, bx.y - 7 - bx.z); c.globalAlpha = 1;
    }
    // alcance de lançamento (dica)
    const P = A.p, cell = CELLS[A.active];
    const inRange = Math.hypot(cell.x - P.x, cell.y - P.y) <= RANGE;
    if (A.state === 'play' && P.carry > 0) { c.strokeStyle = inRange ? 'rgba(120,240,160,0.5)' : 'rgba(255,255,255,0.12)'; c.beginPath(); c.arc(cell.x, cell.y, RANGE, 0, 7); c.stroke(); }
    drawRobot(c, A.foe, true);
    if (!(P.inv > 0 && P.stun <= 0 && (P.inv >> 2) % 2 === 0)) drawRobot(c, P, false, P.stun > 0);
    if (P.stun > 0) for (let i = 0; i < 3; i++) { const a = J.frame * 0.15 + i * 2.1; J.text('★', P.x - 3 + Math.cos(a) * 9, P.y - 14 + Math.sin(a) * 3, { color: '#ffe14d' }); }
    // pólen no ar (arco)
    for (const a of A.air) {
      const k = a.t / a.dur, x = a.x0 + (a.x1 - a.x0) * k, y = a.y0 + (a.y1 - a.y0) * k, z = Math.sin(k * Math.PI) * 22;
      drawPollen(c, x, y, z);
    }
    for (const p of A.parts) { c.fillStyle = p.c; c.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
    for (const p of A.popups) J.text(p.text, p.x, p.y, { align: 'center', color: p.c, shadow: true, scale: p.big ? 2 : 1 });
    c.restore();
    // HUD: cronômetro no centro, TIPS à esquerda, COMBO à direita
    const secs = Math.ceil(A.timeLeft / 60), red = A.timeLeft < 30 * 60 && A.state === 'play';
    J.rect(126, 2, 68, 20, 'rgba(5,6,20,0.9)');
    J.text(J.fmtTime(secs), 160, 5, { align: 'center', scale: 2, color: red && J.blink(20) ? '#ff4040' : '#fff', shadow: true });
    J.box(3, 18, FX - 8, 30, 'rgba(20,24,58,0.9)', '#fff');
    J.text('TIPS', 8, 22, { color: '#ffe14d' }); J.text(String(A.tips), FX - 9, 22, { align: 'right', scale: 2, color: '#fff' });
    J.text('PTS ' + A.score, 8, 36, { color: '#c8d0ff' });
    J.box(3, 52, FX - 8, 30, 'rgba(20,24,58,0.9)', '#fff');
    J.text('COMBO', 8, 56, { color: '#ff7ab0' }); J.text(String(A.combo), FX - 9, 56, { align: 'right', scale: 2, color: '#fff' });
    J.text(A.combo >= 5 ? 'x2 ATIVO!' : 'x2 COM 5', 8, 70, { color: A.combo >= 5 ? '#ffe14d' : '#8a94c8' });
    if (J.pads.connected || J.pads.p1 != null || J.pads.p2 != null || J.pads.blocked) {
      J.box(3, 140, FX - 8, 36, 'rgba(20,24,58,0.95)', '#fff');
      if (J.pads.blocked) { J.text('CONTROLE', 8, 145, { color: '#ff6060' }); J.text('BLOQUEADO', 8, 155, { color: '#ff6060' }); J.text('NESTE LINK', 8, 165, { color: '#ff6060' }); }
      else {
        J.text('P1', 8, 145, { color: '#ffe14d' }); J.text(J.pads.p1 != null ? 'OK' : 'START+A', FX - 9, 145, { align: 'right', color: J.pads.p1 != null ? '#7af0a0' : '#8a94c8' });
        J.text('P2', 8, 155, { color: '#ffe14d' }); J.text(J.pads.p2 != null ? 'OK' : 'START+B', FX - 9, 155, { align: 'right', color: J.pads.p2 != null ? '#7af0a0' : '#8a94c8' });
        if (J.pads.p2 != null) J.text(A.intake ? 'COLETOR ON' : 'B = COLETA', 8, 165, { color: A.intake ? '#7af0a0' : '#8a94c8' });
      }
    }
    if (J.pads.msg && J.pads.msg.t > 0) { J.rect(0, 124, J.W, 12, 'rgba(5,6,20,0.85)'); J.text(J.pads.msg.text, 160, 127, { align: 'center', color: '#7af0a0' }); }
    const RX = FX + FS + 5;
    J.box(RX, 18, 320 - RX - 3, 30, 'rgba(20,24,58,0.9)', '#fff');
    J.text('CARGA', RX + 5, 22, { color: '#ffe14d' });
    for (let i = 0; i < CAP; i++) { if (i < P.carry) drawPollen(c, RX + 10 + i * 9, 38, 0); else J.rect(RX + 8 + i * 9, 36, 5, 5, '#3a3e5a'); }
    J.box(RX, 52, 320 - RX - 3, 30, 'rgba(20,24,58,0.9)', '#fff');
    J.text('CÉLULA', RX + 5, 56, { color: '#ff6060' });
    J.text(A.fill + '/' + NEED, RX + 5, 68, { color: '#fff', scale: 1 });
    J.text(A.active === 'top' ? '▲ CIMA' : '▼ BAIXO', 313, 68, { align: 'right', color: '#c8d0ff' });
    if (A.state === 'count') {
      const n = 3 - Math.floor(A.t / 60), s = n > 0 ? String(n) : 'VAI!';
      J.rect(0, 62, J.W, 58, 'rgba(5,6,20,0.82)');
      J.text(s, 160, 66, { align: 'center', scale: 3, color: n > 0 ? '#fff' : '#3fe07a', shadow: '#1b2f7a' });
      J.text('PEGUE PÓLEN E LANCE NA CÉLULA ACESA!', 160, 94, { align: 'center', color: '#ffe14d', shadow: true });
      J.text('3 PÓLENS = 1 TIP = ' + TIP_PTS + ' PTS - ESTACIONAR NO FIM = ' + PARK_PTS, 160, 105, { align: 'center', color: '#fff', shadow: true });
      J.text(J.pads.connected ? 'START+A: P1 ANDA - START+B: P2 Y LANÇA/B COLETA' : J.isTouch ? 'DIRECIONAL MOVE - LANÇAR ARREMESSA' : 'SETAS/WASD MOVEM - ESPAÇO LANÇA', 160, 114, { align: 'center', color: '#8a94c8' });
    }
    if (A.state === 'end' || A.state === 'done') {
      J.rect(0, 64, J.W, 40, 'rgba(5,6,20,0.75)');
      J.text('TEMPO!', 160, 72, { align: 'center', scale: 3, color: '#ffe14d', shadow: '#b0182c' });
    }
  };
})();
