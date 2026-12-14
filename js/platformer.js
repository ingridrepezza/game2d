// =============================================================
// JUSTICE — motor de plataforma usado pelas missões 1 e 2
// =============================================================
(function () {
  const ART = J.art, TS = 16;
  const SOLID = new Set(['#', 'd', '=', 'T', 'B', 'R', 'w']);
  const ENEMY = { p: 'pigeon', c: 'cat', r: 'crab', s: 'siri', g: 'gull', m: 'bot' };
  const WALK_SPEED = { cat: 1.25, crab: 0.45, siri: 0.55, bot: 0.6 };

  J.makePlatformer = function (cfg) {
    const S = { pausable: false };

    // ---------------- ciclo da cena ----------------
    S.enter = function (params) {
      S.params = Object.assign({}, params || {});
      S.score = 0; S.coins = 0; S.lives = 3; S.frames = 0; S.kills = 0; S.hasKey = false;
      S.powers = { dbl: false, shield: false, ray: false }; S.shieldOn = false; S.shieldT = 0; S.shots = [];
      S.popups = []; S.parts = []; S.shake = 0; S.finished = false; S.cleared = 0;
      S.cape = J.data.hasCape();
      if (S.cape) S.powers.ray = true; // capa da Justice: tiro triplo
      if (cfg.intro && !S.params.skipIntro) {
        S.state = 'intro'; S.pausable = false;
        S.cut = new J.Cutscene(cfg.intro(S), () => { S.params.skipIntro = true; S.loadPhase(0); });
      } else S.loadPhase(0);
    };
    S.exit = function () { if (S.cut) S.cut.hideVideo(); J.showTouch = false; };

    S.loadPhase = function (i) {
      S.phase = i; const def = S.def = cfg.phases[i]();
      const rows = def.rows; S.rows = rows.length; S.cols = rows[0].length;
      S.pw = S.cols * TS; S.ph = S.rows * TS;
      S.grid = []; S.ents = []; S.plats = []; S.haz = [];
      for (let y = 0; y < S.rows; y++) {
        S.grid.push([]);
        for (let x = 0; x < S.cols; x++) {
          const ch = rows[y][x] || ' ';
          let tile = ' ';
          if (SOLID.has(ch) || ch === '-' || ch === '~') tile = ch;
          const px = x * TS, py = y * TS;
          if (ch === 'P') S.spawn = { x: px + 3, y: (y + 1) * TS - 22 };
          else if (ch === 'o') S.ents.push({ t: 'coin', x: px + 2, y: py + 2, w: 12, h: 12 });
          else if (ch === 'h') S.ents.push({ t: 'heart', x: px + 2, y: py + 2, w: 12, h: 12 });
          else if (ch === '*') S.ents.push({ t: 'star', x: px + 2, y: py + 2, w: 12, h: 12 });
          else if (ch === 'k') S.ents.push({ t: 'key', x: px + 2, y: py + 2, w: 12, h: 12 });
          else if (ch === 'U' || ch === 'Q' || ch === 'Z') S.ents.push({ t: 'orb', power: { U: 'dbl', Q: 'shield', Z: 'ray' }[ch], x: px + 1, y: py + 1, w: 14, h: 14 });
          else if (ch === 'F') S.ents.push({ t: 'flag', x: px, y: (y + 1) * TS - 32, w: 16, h: 32, on: false });
          else if (ch === 'G') S.ents.push({ t: 'goal', x: px - 8, y: (y + 1) * TS - 48, w: 32, h: 48 });
          else if (ch === 'J') S.ents.push({ t: 'cage', x: px - 8, y: (y + 1) * TS - 40, w: 32, h: 40, open: false });
          else if (ENEMY[ch]) S.ents.push(makeEnemy(ENEMY[ch], px, py));
          else if (ch === 'H') S.plats.push({ kind: 'H', x: px, y: py, w: 32, h: 6, x0: px, y0: py, t: 0, dx: 0, dy: 0 });
          else if (ch === 'V') S.plats.push({ kind: 'V', x: px, y: py, w: 32, h: 6, x0: px, y0: py, t: 0, dx: 0, dy: 0 });
          else if (ch === 'b') S.plats.push({ kind: 'b', x: px, y: py + 6, w: 40, h: 6, x0: px, y0: py + 6, t: Math.random() * 6, dx: 0, dy: 0 });
          S.grid[y].push(tile);
        }
      }
      // chão "cheio" embaixo do topo
      for (let y = 1; y < S.rows; y++) for (let x = 0; x < S.cols; x++) {
        const t = S.grid[y][x], up = S.grid[y - 1][x];
        if (t === '#' && (up === '#' || up === 'd')) S.grid[y][x] = 'd';
      }
      S.check = Object.assign({}, S.spawn);
      S.p = { x: S.spawn.x, y: S.spawn.y, w: 10, h: 22, vx: 0, vy: 0, on: false, face: 1, coy: 0, buf: 0, inv: 0, star: 0, ride: null, walk: 0 };
      S.cam = { x: J.clamp(S.p.x - 140, 0, S.pw - J.W), y: J.clamp(S.p.y - 100, 0, Math.max(0, S.ph - J.H)) };
      S.renderMap();
      S.state = 'play'; S.pausable = true; S.t = 0;
      S.banner = { text: def.title, sub: def.hint || (S.cape && i === 0 ? 'CAPA DA JUSTICE: TIRO TRIPLO (' + (J.isTouch ? 'BOTÃO PODER' : 'J OU ENTER') + ')' : ''), t: 170 };
      S.boss = def.boss ? makeBoss() : null; S.bossDead = false; S.reward = null; S.shots = [];
      if (def.boss) {
        S.powers.ray = true; S.powers.dbl = true; S.powered = true;
        if (S.powers.shield) S.shieldOn = true;
        S.banner = { text: 'VOCÊ GANHOU O PODER DA JUSTICE!', sub: (J.isTouch ? 'TOQUE EM PODER' : 'APERTE J OU ENTER') + ' PARA LANÇAR RAIOS + PULO DUPLO', t: 260 };
        S.burst(S.spawn.x + 5, S.spawn.y + 10, 40, ['#ffe14d', '#fff', '#1b2f7a', '#e8243c']);
      } else S.powered = false;
      J.audio.music(def.music);
    };

    S.renderMap = function () {
      const [c, g] = J.makeCanvas(S.pw, S.ph);
      const tiles = ART.tiles[S.def.theme];
      for (let y = 0; y < S.rows; y++) for (let x = 0; x < S.cols; x++) {
        let t = S.grid[y][x]; if (t === ' ' || t === '~') continue;
        let img = tiles[t];
        if (t === 'w') img = ART.tiles.pelo['w' + ((x >> 2) + (y >> 3)) % 5];
        if (t === 'B' || t === '=') img = tiles[t] || ART.tiles.farol.B;
        if (t === 'R' && !img) img = ART.tiles.farol.R;
        if (t === 'T' && !img) img = ART.tiles.pelo.T;
        if (!img) img = tiles['#'];
        g.drawImage(img, x * TS, y * TS);
        // sombra embaixo de plataformas vazadas
      }
      S.map = c;
    };

    // ---------------- colisão com tiles ----------------
    function tileAt(px, py) {
      const cx = Math.floor(px / TS), cy = Math.floor(py / TS);
      if (cx < 0 || cx >= S.cols) return '#';
      if (cy < 0 || cy >= S.rows) return ' ';
      return S.grid[cy][cx];
    }
    const solid = (px, py) => SOLID.has(tileAt(px, py));
    function moveBody(b, oneWay = true) {
      // horizontal
      b.x += b.vx;
      if (b.vx > 0) { const rx = b.x + b.w; if (solid(rx, b.y + 1) || solid(rx, b.y + b.h / 2) || solid(rx, b.y + b.h - 1)) { b.x = Math.floor(rx / TS) * TS - b.w - 0.01; b.vx = 0; b.hitWall = 1; } }
      else if (b.vx < 0) { const lx = b.x; if (solid(lx, b.y + 1) || solid(lx, b.y + b.h / 2) || solid(lx, b.y + b.h - 1)) { b.x = (Math.floor(lx / TS) + 1) * TS + 0.01; b.vx = 0; b.hitWall = -1; } }
      // vertical
      const prevBottom = b.y + b.h;
      b.y += b.vy; b.on = false;
      if (b.vy >= 0) {
        const by = b.y + b.h;
        for (const fx of [b.x + 1, b.x + b.w - 1]) {
          const t = tileAt(fx, by);
          const top = Math.floor(by / TS) * TS;
          if (SOLID.has(t) || (oneWay && t === '-' && prevBottom <= top + 0.5)) { b.y = top - b.h; b.vy = 0; b.on = true; break; }
        }
      } else {
        for (const fx of [b.x + 1, b.x + b.w - 1]) if (solid(fx, b.y)) { b.y = (Math.floor(b.y / TS) + 1) * TS; b.vy = 0; break; }
      }
      return prevBottom;
    }
    const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

    // ---------------- inimigos ----------------
    function makeEnemy(kind, px, py) {
      const e = { t: 'enemy', kind, x: px + 1, y: py + 4, w: 14, h: 12, vx: -(WALK_SPEED[kind] || 0), vy: 0, face: -1, x0: px, y0: py, tt: Math.random() * 100, alive: true, squash: 0 };
      if (kind === 'pigeon' || kind === 'gull') { e.fly = true; e.mode = 'hover'; e.cd = 60; }
      return e;
    }
    function updateEnemy(e) {
      e.tt++;
      if (e.squash) { e.squash--; if (e.squash === 0) e.dead = true; return; }
      if (e.kind === 'gull') {
        const nx = e.x0 + Math.sin(e.tt * 0.02) * 40; e.face = nx < e.x ? -1 : 1; e.x = nx; e.y = e.y0 + Math.sin(e.tt * 0.06) * 6;
      } else if (e.kind === 'pigeon') {
        const P = S.p;
        if (e.mode === 'hover') {
          const nx = e.x0 + Math.sin(e.tt * 0.025) * 24; e.face = nx < e.x ? -1 : 1; e.x = nx; e.y = e.y0 + Math.sin(e.tt * 0.08) * 3;
          if (e.cd > 0) e.cd--;
          else if (Math.abs(P.x - e.x) < 80 && P.y > e.y + 10 && S.state === 'play') { e.mode = 'dive'; e.tx = P.x; e.ty = P.y + P.h - 30; e.dt = 0; J.audio.sfx('shoot'); }
        } else if (e.mode === 'dive') {
          e.dt++; const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy) || 1;
          e.x += dx / d * 2.3; e.y += dy / d * 2.3; e.face = dx < 0 ? -1 : 1;
          if (d < 4 || e.dt > 70) e.mode = 'back';
        } else {
          const dx = e.x0 - e.x, dy = e.y0 - e.y, d = Math.hypot(dx, dy) || 1;
          e.x += dx / d * 1.1; e.y += dy / d * 1.1; e.face = dx < 0 ? -1 : 1;
          if (d < 2) { e.mode = 'hover'; e.cd = 110; e.tt = 0; }
        }
      } else {
        // andadores: viram em paredes e beiradas
        const sp = WALK_SPEED[e.kind] || 0.6;
        if (e.minion && e.on && S.p) { const want = S.p.x < e.x ? -1 : 1; if (e.tt % 40 === 0) e.vx = want * sp; }
        if (!e.vx) e.vx = (e.face || -1) * sp;
        e.vy = Math.min(5, e.vy + 0.25);
        e.hitWall = 0;
        const vx0 = e.vx;
        moveBody(e);
        if (e.hitWall) e.vx = -vx0;
        else if (e.on) {
          const fx = e.vx > 0 ? e.x + e.w + 1 : e.x - 1;
          const below = tileAt(fx, e.y + e.h + 2);
          if (!SOLID.has(below) && below !== '-' && !e.minion) e.vx = -e.vx;
        }
        e.face = e.vx < 0 ? -1 : 1;
        if (e.y > S.ph + 40) e.dead = true;
      }
    }

    // ---------------- chefão ----------------
    function makeBoss() { return { x: 240, y: -80, w: 40, h: 52, vx: 0, vy: 0, hp: 5, state: 'enter', t: 0, face: -1, flash: 0, atk: 0, shots: 0 }; }
    function bossSm(B) { return 1 + (5 - B.hp) * 0.18; }
    function updateBoss(B) {
      const P = S.p, sm = bossSm(B), groundY = 160 - B.h;
      B.t++; if (B.flash) B.flash--;
      const gravity = () => { B.vy += 0.3; B.y += B.vy; B.x += B.vx; B.x = J.clamp(B.x, 8, 272); if (B.y >= groundY) { const landed = B.vy > 2; B.y = groundY; B.vy = 0; B.vx = 0; return landed; } return false; };
      if (B.state !== 'dying') B.face = P.x + 5 < B.x + B.w / 2 ? -1 : 1;
      switch (B.state) {
        case 'enter': if (gravity()) { S.shake = 20; J.audio.sfx('boom'); } if (B.t > 90) go('idle'); break;
        case 'idle': if (B.t > 50 / sm) go(['shoot', 'jump', 'minions'][B.atk++ % 3]); break;
        case 'shoot':
          if (B.t === 1) { B.high = Math.random() < 0.5; S.popup(B.high ? 'AGACHE!' : 'PULE!', B.x + 20, B.y - 8, '#ffe14d'); }
          if (B.t % Math.floor(34 / sm) === 0 && B.shots < 3) {
            B.shots++; J.audio.sfx('shoot');
            S.haz.push({ kind: 'shot', x: B.face < 0 ? B.x - 10 : B.x + B.w, y: B.high ? 160 - 24 : 160 - 13, w: 10, h: 6, vx: B.face * 2.3 * sm, vy: 0 });
          }
          if (B.shots >= 3 && B.t > 34 / sm * 3 + 30) go('stun');
          break;
        case 'jump':
          if (B.t === 20) { B.vy = -6.6; B.vx = J.clamp((P.x - B.x - 15) / 44, -2.6, 2.6); }
          if (B.t > 20 && gravity()) {
            S.shake = 18; J.audio.sfx('boom');
            for (const d of [-1, 1]) S.haz.push({ kind: 'wave', x: B.x + B.w / 2 - 8 + d * 18, y: 160 - 12, w: 16, h: 12, vx: d * 2.5 * sm, vy: 0 });
            B.t2 = 0;
          }
          if (B.t2 != null) { B.t2++; if (B.t2 > 40) { B.t2 = null; go('stun'); } }
          break;
        case 'minions':
          if (B.t === 25) {
            const n = B.hp <= 2 ? 3 : 2; J.audio.sfx('shoot');
            for (let i = 0; i < n; i++) { const m = makeEnemy('bot', B.x + 12, B.y); m.vx = (B.face) * (0.8 + i * 0.6); m.vy = -4 - i; m.minion = true; m.y = B.y; S.ents.push(m); }
          }
          if (B.t > 40 && (B.t > 200 || !S.ents.some(e => e.minion && !e.dead && !e.squash))) go('stun');
          break;
        case 'stun':
          if (B.t % 6 === 0) S.parts.push({ x: B.x + J.rnd(4, 36), y: B.y + J.rnd(0, 16), vx: J.rnd(-1, 1), vy: J.rnd(-2, -0.5), life: 20, c: J.rnd(0, 1) < 0.5 ? '#ffe14d' : '#fff' });
          if (B.t > Math.max(85, 175 - (5 - B.hp) * 18)) go('idle');
          break;
        case 'hurt': if (B.t > 40) go('idle'); break;
        case 'dying':
          if (B.t % 6 === 0) { J.audio.sfx('boom'); S.shake = 6; burst(B.x + J.rnd(0, 40), B.y + J.rnd(0, 50), 10, ['#ff3030', '#ffe14d', '#fff', '#9aa2b4']); }
          if (B.t === 110) {
            burst(B.x + 20, B.y + 26, 80, ['#ff3030', '#d8202c', '#9aa2b4', '#6a7286', '#ffe14d', '#fff']);
            S.boss = null; S.bossDead = true; S.addScore(2000, B.x + 20, B.y);
            S.ents.forEach(e => { if (e.minion) e.dead = true; }); S.haz = [];
            S.reward = { x: 262, y: 160 - 56, w: 24, h: 56, rise: 0 };
            S.banner = { text: 'ROBÔ DERROTADO!', sub: 'PEGUE A BANDEIRA DA JUSTICE!', t: 200 };
            J.audio.music('farol');
          }
          break;
      }
      function go(s) { B.state = s; B.t = 0; B.shots = 0; B.t2 = null; }
      // contato com o jogador
      if (!S.boss || B.state === 'dying' || S.state !== 'play') return;
      const hb = { x: B.x, y: B.y, w: B.w, h: B.h };
      if (overlap(P, hb)) {
        const fromTop = P.vy > 0 && P.y + P.h - B.y < 12;
        if (fromTop && B.state === 'stun') { P.vy = -5; S.bossHit(P.x + 5, B.y); }
        else if (fromTop) { P.vy = -4.2; J.audio.sfx('clank'); }
        else if (B.state !== 'stun' && B.state !== 'hurt') S.hurt();
      }
    }
    S.bossHit = function (hx, hy) {
      const B = S.boss; if (!B || B.state !== 'stun') return false;
      B.hp--; B.flash = 30; J.audio.sfx('clank'); J.audio.sfx('stomp'); S.shake = 8;
      burst(hx, hy, 12, ['#fff', '#ffe14d']);
      B.state = B.hp <= 0 ? 'dying' : 'hurt'; B.t = 0; B.vx = 0; B.shots = 0; B.t2 = null;
      S.popup(B.hp <= 0 ? 'BOOM!' : 'ACERTO ' + (5 - B.hp) + '/5', B.x + 20, B.y - 6, B.hp <= 0 ? '#ffe14d' : '#fff');
      return true;
    };
    S.bossDraw = function (c) {
      const B = S.boss; if (!B) return;
      const f = B.state === 'stun' ? 2 : (B.state === 'shoot' || (B.state === 'minions' && B.t < 40) || (B.state === 'jump' && B.t < 20)) ? 1 : 0;
      const shakeX = B.state === 'dying' ? J.rnd(-2, 2) : 0;
      ART.drawBoss(c, B.x - 4 - S.cam.x + shakeX, B.y - 4 - S.cam.y, f, B.flash > 0 && (B.flash >> 2) % 2 === 0, B.face);
    };

    // ---------------- pontos, efeitos ----------------
    S.popup = (text, x, y, color = '#fff') => S.popups.push({ text, x, y, t: 50, color });
    S.addScore = (n, x, y) => { S.score += n; S.popup('+' + n, x, y, '#ffe14d'); };
    function burst(x, y, n, colors) { for (let i = 0; i < n; i++) S.parts.push({ x, y, vx: J.rnd(-2.5, 2.5), vy: J.rnd(-3.5, 0.5), life: J.irnd(20, 50), c: colors[i % colors.length], g: 0.15 }); }
    S.burst = burst;

    S.hurt = function (cause) {
      const P = S.p;
      if (S.state !== 'play') return;
      if (cause !== 'fall' && cause !== 'water' && (P.inv > 0 || P.star > 0)) return;
      if (cause !== 'fall' && cause !== 'water' && S.shieldOn) {
        S.shieldOn = false; S.shieldT = 900; P.inv = 90; P.vy = -3; J.audio.sfx('clank');
        S.popup('ESCUDO!', P.x + 5, P.y - 8, '#7af0ff'); burst(P.x + 5, P.y + 10, 16, ['#7af0ff', '#fff']); return;
      }
      S.lives--; S.state = 'dead'; S.t = 0; P.vy = cause === 'fall' ? 0 : -4.5; P.vx = 0;
      J.audio.sfx(cause === 'water' ? 'splash' : 'hurt');
      if (cause === 'water') burst(P.x + 5, P.y + P.h, 14, ['#8ac8f0', '#fff', '#3a8ae0']);
      S.shake = 8;
    };
    function respawn() {
      const P = S.p;
      Object.assign(P, { x: S.check.x, y: S.check.y, vx: 0, vy: 0, inv: 120, star: 0, ride: null, face: 1, crouch: false, h: 22 });
      S.haz = [];
      if (S.boss) { Object.assign(S.boss, { x: 240, y: 160 - 52, vx: 0, vy: 0, state: 'idle', t: 0 }); S.ents.forEach(e => { if (e.minion) e.dead = true; }); }
      S.state = 'play';
    }

    S.finish = function (win) {
      if (S.finished) return; S.finished = true;
      const secs = Math.floor(S.frames / 60);
      const lines = [['MOEDAS', S.coins], ['INIMIGOS', S.kills]];
      if (win) {
        const lifeB = S.lives * 300, timeB = Math.max(0, 300 - secs) * 5;
        S.score += lifeB + timeB;
        lines.push(['VIDAS x300', '+' + lifeB], ['BÔNUS TEMPO', '+' + timeB]);
      }
      lines.push(['TEMPO', J.fmtTime(secs)]);
      const cleared = win ? 3 : Math.min(3, S.cleared);
      const gifts = [];
      if (cleared >= 1) gifts.push('tattoo');
      if (cleared >= 2) gifts.push('keychain');
      if (win) gifts.push('pin');
      const powers = Object.keys(S.powers).filter(k => S.powers[k]);
      const report = {
        coins: S.coins, kills: S.kills, cleared, total: 3, lives: Math.max(0, S.lives), powers, cape: S.cape,
        bonus: win ? (lines.find(l => l[0] === 'VIDAS x300') ? (S.lives * 300 + Math.max(0, 300 - secs) * 5) : 0) : 0,
        bossHp: cfg.mission === 2 && S.def && S.def.boss && !win && S.boss ? S.boss.hp : null
      };
      J.go('resultado', { mission: cfg.mission, win, score: S.score, time: secs, lines, report, gifts });
    };

    // ---------------- atualização ----------------
    S.update = function () {
      if (S.state === 'intro') { S.cut.update(); return; }
      S.t++; if (S.shake) S.shake--;
      if (S.banner && S.banner.t > 0) S.banner.t--;
      const P = S.p;
      J.showTouch = S.state === 'play'; J.touchPower = !!S.powers.ray;
      if (S.state === 'play' || S.state === 'dead') S.frames++;

      // plataformas móveis
      for (const m of S.plats) {
        m.t++; const ox = m.x, oy = m.y;
        if (m.kind === 'H') m.x = m.x0 + (1 - Math.cos(m.t * 0.022)) * 0.5 * 48;
        else if (m.kind === 'V') m.y = m.y0 - (1 - Math.cos(m.t * 0.022)) * 0.5 * 48;
        else m.y = m.y0 + Math.sin(m.t * 0.05) * 3;
        m.dx = m.x - ox; m.dy = m.y - oy;
      }

      if (S.state === 'play') updatePlayer();
      else if (S.state === 'dead') {
        P.vy = Math.min(5, P.vy + 0.22); P.y += P.vy;
        if (S.t > 90) { if (S.lives <= 0) S.finish(false); else respawn(); }
      } else if (S.state === 'clear') {
        P.vx = 0; P.vy = Math.min(5, P.vy + 0.25); moveBody(P);
        if (S.t % 10 === 0) burst(P.x + J.rnd(-40, 50), P.y - 20, 4, ['#ffe14d', '#e8243c', '#fff', '#3a7bd5']);
        if (S.t > 150) {
          if (S.phase + 1 < cfg.phases.length) S.loadPhase(S.phase + 1); else S.finish(true);
        }
      } else if (S.state === 'rescue') updateRescue();
      else if (S.state === 'reward') updateReward();

      // inimigos e itens
      for (const e of S.ents) {
        if (e.t === 'enemy') {
          if (e.dead) continue;
          updateEnemy(e);
          if (S.state === 'play' && !e.squash && !e.dead && overlap(P, e)) {
            const stomp = P.vy > 0.5 && (P.y + P.h) - e.y < 9;
            if (stomp || P.star > 0) {
              e.squash = 20; S.kills++; S.addScore(50, e.x + 7, e.y - 6); J.audio.sfx('stomp');
              if (stomp) P.vy = J.isDown('jump') ? -5.2 : -3.6;
              burst(e.x + 7, e.y + 6, 6, ['#fff', '#ffe14d']);
            } else S.hurt();
          }
        } else if (!e.got && S.state === 'play' && overlap(P, e)) collect(e);
      }
      S.ents = S.ents.filter(e => !e.dead);
      // raios do jogador
      for (const sh of S.shots) {
        sh.x += sh.vx; sh.y += sh.vy || 0; sh.life--;
        if (sh.life <= 0 || solid(sh.x + 3, sh.y + 3)) { sh.dead = true; continue; }
        const box = { x: sh.x, y: sh.y, w: 6, h: 6 };
        for (const e of S.ents) if (e.t === 'enemy' && !e.squash && !e.dead && overlap(box, e)) {
          e.squash = 20; S.kills++; S.addScore(50, e.x + 7, e.y - 6); J.audio.sfx('stomp'); burst(e.x + 7, e.y + 6, 6, ['#fff', '#ffe14d']); sh.dead = true; break;
        }
        const B = S.boss;
        if (!sh.dead && B && B.state !== 'dying' && overlap(box, { x: B.x, y: B.y, w: B.w, h: B.h })) {
          sh.dead = true;
          if (!S.bossHit(sh.x, sh.y)) { J.audio.sfx('clank'); S.parts.push({ x: sh.x, y: sh.y, vx: -sh.vx * 0.3, vy: -1, life: 12, c: '#fff' }); }
        }
      }
      S.shots = S.shots.filter(sh => !sh.dead);
      // perigos (projéteis e ondas do chefão)
      for (const h of S.haz) {
        h.x += h.vx; h.y += h.vy;
        if (h.x < -20 || h.x > S.pw + 20) h.dead = true;
        if (S.state === 'play' && overlap(P, { x: h.x + 2, y: h.y + 2, w: h.w - 4, h: h.h - 2 })) { if (P.star > 0) h.dead = true; else S.hurt(); }
      }
      S.haz = S.haz.filter(h => !h.dead);
      if (S.boss) updateBoss(S.boss);
      if (S.reward && S.state === 'play' && S.reward.rise >= 56 && overlap(P, S.reward)) { S.state = 'reward'; S.t = 0; J.audio.sfx('flag'); J.audio.music('win'); }
      if (S.reward && S.reward.rise < 56) S.reward.rise += 1;

      // efeitos
      for (const p of S.parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g || 0.05; p.life--; }
      S.parts = S.parts.filter(p => p.life > 0);
      for (const p of S.popups) { p.y -= 0.5; p.t--; }
      S.popups = S.popups.filter(p => p.t > 0);

      // câmera
      const look = P.face * 24;
      const tx = J.clamp(P.x + 5 - 160 + look, 0, Math.max(0, S.pw - J.W));
      const ty = J.clamp(P.y - 96, 0, Math.max(0, S.ph - J.H));
      S.cam.x += (tx - S.cam.x) * 0.12; S.cam.y += (ty - S.cam.y) * 0.12;
    };

    function updatePlayer() {
      const P = S.p;
      const L = J.isDown('left'), R = J.isDown('right');
      if (L && !R) { P.vx -= P.on ? 0.22 : 0.2; P.face = -1; }
      else if (R && !L) { P.vx += P.on ? 0.22 : 0.2; P.face = 1; }
      else { P.vx *= P.on ? 0.72 : 0.94; if (Math.abs(P.vx) < 0.05) P.vx = 0; }
      // agachar (S / seta para baixo / botão ▼)
      const wantDown = J.isDown('down') && P.on;
      if (wantDown && !P.crouch) { P.crouch = true; P.y += 8; P.h = 14; }
      else if (!wantDown && P.crouch) {
        const headFree = !solid(P.x + 1, P.y - 8) && !solid(P.x + P.w - 1, P.y - 8);
        if (headFree) { P.crouch = false; P.y -= 8; P.h = 22; }
      }
      P.vx = J.clamp(P.vx, P.crouch ? -0.6 : -1.7, P.crouch ? 0.6 : 1.7);
      if (J.pressed.jump) P.buf = 8; else if (P.buf > 0) P.buf--;
      if (P.on) P.coy = 6; else if (P.coy > 0) P.coy--;
      if (P.on) P.air2 = true;
      if (P.crouch && P.buf > 0 && !solid(P.x + 1, P.y - 8) && !solid(P.x + P.w - 1, P.y - 8)) { P.crouch = false; P.y -= 8; P.h = 22; }
      if (P.buf > 0 && P.coy > 0 && !P.crouch) { P.vy = -4.7; P.coy = 0; P.buf = 0; P.on = false; P.ride = null; J.audio.sfx('jump'); }
      else if (J.pressed.jump && !P.on && P.coy <= 0 && S.powers.dbl && P.air2) {
        P.vy = -4.3; P.air2 = false; P.buf = 0; J.audio.sfx('jump');
        for (let i = 0; i < 8; i++) S.parts.push({ x: P.x + 5, y: P.y + P.h, vx: J.rnd(-1.5, 1.5), vy: J.rnd(0, 1), life: 16, c: i % 2 ? '#fff' : '#7af0ff' });
      }
      if (S.powers.ray && J.pressed.action && !(P.rayCd > 0)) {
        P.rayCd = 20; J.audio.sfx('shoot');
        const sx = P.x + (P.face > 0 ? 10 : -6), sy = P.y + P.h - 13;
        for (const vy of (S.cape ? [-1.1, 0, 1.1] : [0])) S.shots.push({ x: sx, y: sy, vx: P.face * 3.4, vy, life: 70 });
      }
      if (P.rayCd > 0) P.rayCd--;
      if (S.powers.shield && !S.shieldOn && --S.shieldT <= 0) { S.shieldOn = true; S.popup('ESCUDO PRONTO', P.x + 5, P.y - 8, '#7af0ff'); }
      if (!J.isDown('jump') && P.vy < -1.8) P.vy = -1.8;
      P.vy = Math.min(5, P.vy + 0.25);
      if (P.ride) { P.x += P.ride.dx; P.y += P.ride.dy; }
      const prevBottom = moveBody(P);
      // plataformas móveis (só por cima)
      P.ride = null;
      if (P.vy >= 0) for (const m of S.plats) {
        if (P.x + P.w > m.x + 1 && P.x < m.x + m.w - 1 && prevBottom <= m.y - m.dy + 2 && P.y + P.h >= m.y) {
          P.y = m.y - P.h; P.vy = 0; P.on = true; P.ride = m; break;
        }
      }
      P.x = J.clamp(P.x, 0, S.pw - P.w);
      if (P.inv > 0) P.inv--;
      if (P.star > 0) { P.star--; if (S.t % 4 === 0) S.parts.push({ x: P.x + J.rnd(0, 10), y: P.y + J.rnd(0, 20), vx: 0, vy: -0.6, life: 18, c: ['#ffe14d', '#fff', '#ff7ab0', '#7af0ff'][S.t % 4] }); }
      P.walk += Math.abs(P.vx) * 0.12;
      // água e queda
      if (tileAt(P.x + 5, P.y + P.h - 3) === '~') S.hurt('water');
      else if (P.y > S.ph + 8) S.hurt('fall');
    }

    const POWER_INFO = {
      dbl: ['PULO DUPLO!', 'PULE DE NOVO NO AR'],
      shield: ['ESCUDO DA JUSTICE!', 'AGUENTA 1 GOLPE (RECARREGA)'],
      ray: ['RAIO DA JUSTICE!', J.isTouch ? 'TOQUE EM PODER PARA ATIRAR' : 'APERTE J OU ENTER PARA ATIRAR']
    };
    function collect(e) {
      const P = S.p;
      switch (e.t) {
        case 'orb':
          e.dead = true; S.powers[e.power] = true; if (e.power === 'shield') S.shieldOn = true;
          S.addScore(300, e.x + 7, e.y); J.audio.sfx('key'); J.audio.sfx('item');
          burst(e.x + 7, e.y + 7, 30, ['#ffe14d', '#fff', '#7af0ff', '#e8243c']);
          S.banner = { text: 'NOVO PODER: ' + POWER_INFO[e.power][0], sub: POWER_INFO[e.power][1], t: 200 };
          break;
        case 'coin': e.dead = true; S.coins++; S.score += 10; J.audio.sfx('coin'); S.parts.push({ x: e.x + 6, y: e.y, vx: 0, vy: -1, life: 12, c: '#ffe14d' }); break;
        case 'heart': e.dead = true; if (S.lives < 3) { S.lives++; S.popup('+1 VIDA', e.x + 6, e.y, '#ff6a7a'); } else S.addScore(100, e.x + 6, e.y); J.audio.sfx('item'); break;
        case 'star': e.dead = true; P.star = 300; S.popup('INVENCÍVEL!', e.x + 6, e.y, '#ffe14d'); J.audio.sfx('item'); break;
        case 'key': e.dead = true; S.hasKey = true; S.popup('CHAVE!', e.x + 6, e.y, '#ffe14d'); J.audio.sfx('key'); S.banner = { text: 'VOCÊ PEGOU A CHAVE!', sub: 'AGORA ABRA A GAIOLA DO JUSTINO', t: 140 }; break;
        case 'flag': if (!e.on) { e.on = true; S.check = { x: e.x + 3, y: e.y + 32 - 22 }; J.audio.sfx('flag'); S.popup('CHECKPOINT', e.x + 8, e.y - 4, '#7af0a0'); } break;
        case 'goal': {
          S.state = 'clear'; S.t = 0; S.cleared++; S.addScore(500, e.x + 16, e.y); J.audio.sfx('item'); J.audio.music('win');
          const gift = S.cleared === 1 ? 'BRINDE DESBLOQUEADO: TATUAGEM!' : S.cleared === 2 ? 'BRINDE DESBLOQUEADO: CHAVEIRO!' : '+500 PONTOS';
          S.banner = { text: 'FASE CONCLUÍDA!', sub: gift, t: 150 }; break;
        }
        case 'cage':
          if (S.hasKey) { e.open = true; S.state = 'rescue'; S.t = 0; S.cageEnt = e; J.audio.sfx('key'); J.audio.music('win'); S.addScore(500, e.x + 16, e.y); }
          else if (!S.needKeyT || S.t - S.needKeyT > 120) { S.needKeyT = S.t; J.audio.sfx('error'); S.banner = { text: 'A GAIOLA ESTÁ TRANCADA!', sub: 'PROCURE A CHAVE NOS BECOS', t: 120 }; }
          break;
      }
    }
    function updateRescue() {
      const P = S.p, cg = S.cageEnt;
      P.vx = 0; P.vy = Math.min(5, P.vy + 0.25); moveBody(P);
      if (S.t === 1) { S.justino = { x: cg.x + 8, y: cg.y + 16 }; S.banner = { text: 'VOCÊ SALVOU O JUSTINO!', sub: 'BRINDE DESBLOQUEADO: PIN DA JUSTICE!', t: 230 }; P.x = Math.min(P.x, cg.x - 24); P.face = 1; }
      if (S.t < 40) S.justino.x += 0.35;
      if (S.t % 8 === 0) burst(cg.x + J.rnd(-60, 40), cg.y - 30, 3, ['#ffe14d', '#e8243c', '#fff', '#3a7bd5', '#3fb57a']);
      if (S.t === 230) { J.data.unlockJustino(); S.finish(true); }
    }
    function updateReward() {
      const P = S.p; P.vx = 0; P.vy = Math.min(5, P.vy + 0.25); moveBody(P);
      if (S.t === 50) { S.cape = true; J.data.giveCape(); J.audio.sfx('item'); burst(P.x + 5, P.y + 10, 40, ['#1b2f7a', '#e8243c', '#fff', '#ffe14d']); }
      if (S.t > 50 && S.t % 10 === 0) burst(J.rnd(20, 300), J.rnd(10, 60), 6, ['#ffe14d', '#e8243c', '#fff', '#3a7bd5']);
      if (S.t === 300) S.finish(true);
    }

    // ---------------- desenho ----------------
    S.draw = function (c) {
      if (S.state === 'intro') { S.cut.draw(c); return; }
      const sx = S.shake ? J.rnd(-2, 2) : 0, sy = S.shake ? J.rnd(-2, 2) : 0;
      c.save(); c.translate(Math.round(sx), Math.round(sy));
      drawBackground(c);
      const cx = Math.round(S.cam.x), cy = Math.round(S.cam.y);
      c.drawImage(S.map, cx, cy, J.W, J.H, 0, 0, J.W, J.H);
      drawWater(c, cx, cy);
      // plataformas móveis
      for (const m of S.plats) drawPlat(c, m, cx, cy);
      // entidades
      for (const e of S.ents) drawEnt(c, e, cx, cy);
      if (S.reward) drawReward(c, cx, cy);
      if (S.justino) ART.drawChar(c, 'justino', S.justino.x - cx, S.justino.y - cy, { frame: S.t > 40 ? 5 + ((S.t >> 3) & 1) : 1 + ((S.t >> 3) & 1), facing: 1 });
      S.bossDraw(c);
      for (const h of S.haz) ART.drawSpr(c, h.kind, S.t >> 2, h.x - cx, h.y - cy, h.vx < 0);
      for (const sh of S.shots) { const x = Math.round(sh.x - cx), y = Math.round(sh.y - cy); c.fillStyle = 'rgba(255,225,77,0.45)'; c.fillRect(x - Math.sign(sh.vx) * 6, y + 1, 6, 4); J.text('★', x - 1, y, { color: J.frame % 4 < 2 ? '#fff' : '#ffe14d' }); }
      const PP = S.p;
      if (S.powered && S.state === 'play') { c.globalAlpha = 0.25 + Math.sin(J.frame * 0.2) * 0.1; c.fillStyle = '#ffe14d'; c.fillRect(Math.round(PP.x - 3 - cx), Math.round(PP.y - 3 - cy), 16, 28); c.globalAlpha = 1; }
      drawPlayer(c, cx, cy);
      if (S.shieldOn && S.state === 'play') { c.strokeStyle = J.frame % 20 < 10 ? 'rgba(122,240,255,0.9)' : 'rgba(255,255,255,0.7)'; c.lineWidth = 1; c.beginPath(); c.arc(Math.round(PP.x + 5 - cx), Math.round(PP.y + 11 - cy), 15, 0, 7); c.stroke(); }
      for (const p of S.parts) { c.fillStyle = p.c; c.fillRect(Math.round(p.x - cx), Math.round(p.y - cy), 2, 2); }
      for (const p of S.popups) J.text(p.text, p.x - cx, p.y - cy, { align: 'center', color: p.color, shadow: true });
      c.restore();
      drawHUD(c);
    };

    function drawBackground(c) {
      const def = S.def, cam = S.cam;
      ART.drawSky(c, def.sky);
      const vy = (S.ph - J.H - cam.y); // quanto a câmera subiu
      if (def.theme === 'pelo') {
        for (let i = 0; i < 4; i++) ART.cloud(c, ((i * 110 - cam.x * 0.05 - J.frame * 0.1) % 440 + 440) % 440 - 60, 12 + (i % 2) * 14 + vy * 0.1, 1);
        ART.layer(c, ART.bg.peloFar, cam.x, 0.15, 6 + vy * 0.15);
        ART.layer(c, ART.bg.peloMid, cam.x, 0.4, 16 + vy * 0.4);
        if (!def.dark) ART.layer(c, ART.bg.ribbons, cam.x, 0.7, 2 + vy * 0.7);
        if (def.dark) { c.fillStyle = 'rgba(20,10,50,0.45)'; c.fillRect(0, 0, J.W, J.H); }
      } else if (def.theme === 'farol') {
        c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(250 - cam.x * 0.02, 70 + vy * 0.05, 18, 0, 7); c.fill();
        c.fillStyle = '#fff4c0'; c.beginPath(); c.arc(250 - cam.x * 0.02, 70 + vy * 0.05, 12, 0, 7); c.fill();
        for (let i = 0; i < 3; i++) ART.cloud(c, ((i * 150 - cam.x * 0.05 - J.frame * 0.08) % 450 + 450) % 450 - 60, 20 + i * 10 + vy * 0.1, 1);
        ART.layer(c, ART.bg.farolFar, cam.x, 0.2, 10 + vy * 0.25);
        ART.layer(c, ART.bg.farolNear, cam.x, 0.5, 130 + vy * 0.5);
      } else {
        // arena do chefão: mar, ilha no horizonte
        c.fillStyle = '#2a6ab0'; c.fillRect(0, 100, J.W, 80);
        for (let k = 0; k < 24; k++) { c.fillStyle = '#8ac8f0'; c.fillRect((k * 37 + J.frame * 0.2) % 340 - 10, 104 + (k * 13) % 50, 6 + k % 4, 1); }
        drawIsland(c, 160, 100);
      }
    }
    function drawIsland(c, x, y) {
      const P = (X, Y, w, h, col) => { c.fillStyle = col; c.fillRect(x + X, y + Y, w, h); };
      P(-60, -6, 120, 8, '#3a8a4a'); P(-44, -12, 88, 6, '#4aa05a'); P(-24, -18, 48, 6, '#5ab86a'); P(-64, 0, 128, 3, '#e8c47a');
      P(-30, -30, 3, 14, '#8a5a30'); P(-38, -32, 18, 3, '#2a9a4a');
      P(18, -28, 3, 12, '#8a5a30'); P(12, -30, 16, 3, '#2a9a4a');
      if (S.bossDead) { const r = Math.min(1, (S.reward ? S.reward.rise : 0) / 56); P(-2, -18 - 22 * r, 1, 22 * r, '#fff'); if (r > 0.5) { P(-1, -40 * r + 0, 8, 5, '#1b2f7a'); P(-1, -40 * r + 2, 8, 1, '#e8243c'); } }
      else { c.fillStyle = 'rgba(255,40,40,' + (0.5 + Math.sin(J.frame * 0.1) * 0.3) + ')'; c.fillRect(x - 1, y - 24, 2, 2); }
    }
    function drawWater(c, cx, cy) {
      const x0 = Math.floor(cx / TS), x1 = Math.ceil((cx + J.W) / TS);
      for (let y = 0; y < S.rows; y++) for (let x = x0; x <= x1 && x < S.cols; x++) {
        if (S.grid[y][x] !== '~') continue;
        const top = y === 0 || S.grid[y - 1][x] !== '~';
        const px = x * TS - cx, py = y * TS - cy;
        c.fillStyle = '#2a7ad8'; c.fillRect(px, py + (top ? 6 : 0), TS, TS - (top ? 6 : 0) + (y === S.rows - 1 ? 40 : 0));
        if (top) {
          c.fillStyle = '#5aa8f0'; c.fillRect(px, py + 6, TS, 2);
          const w = Math.floor((J.frame / 8 + x * 3) % 16);
          c.fillStyle = '#d0f0ff'; c.fillRect(px + w, py + 5, 4, 1); c.fillRect(px + (w + 8) % 16, py + 9, 3, 1);
        }
      }
    }
    function drawPlat(c, m, cx, cy) {
      const x = Math.round(m.x - cx), y = Math.round(m.y - cy);
      if (m.kind === 'b') { // barquinho
        c.fillStyle = '#8a4a20'; c.fillRect(x, y, m.w, 3); c.fillStyle = '#c86a2a'; c.fillRect(x + 2, y + 3, m.w - 4, 4); c.fillStyle = '#f4f4f4'; c.fillRect(x + 4, y + 4, m.w - 8, 1);
        c.fillStyle = '#6a3a18'; c.fillRect(x + 6, y + 7, m.w - 12, 2);
      } else {
        const theme = S.def.theme;
        c.fillStyle = theme === 'pelo' ? '#7a4a2a' : '#5a6070'; c.fillRect(x, y, m.w, m.h);
        c.fillStyle = theme === 'pelo' ? '#c08850' : '#a0a8b8'; c.fillRect(x, y, m.w, 1);
        c.fillStyle = '#ffd23c'; c.fillRect(x + 3, y + 2, 2, 2); c.fillRect(x + m.w - 5, y + 2, 2, 2);
      }
    }
    function drawEnt(c, e, cx, cy) {
      const x = e.x - cx, y = e.y - cy;
      if (x < -48 || x > J.W + 16 || y < -60 || y > J.H + 20) return;
      const f = J.frame >> 3;
      switch (e.t) {
        case 'coin': ART.drawSpr(c, 'coin', J.frame >> 3, x, y + Math.sin(J.frame * 0.08 + e.x) * 1); break;
        case 'heart': ART.drawSpr(c, 'heart', f, x, y); break;
        case 'star': ART.drawSpr(c, 'star', f, x, y + Math.sin(J.frame * 0.1) * 2); break;
        case 'key': ART.drawSpr(c, 'key', f, x, y + Math.sin(J.frame * 0.1) * 2); break;
        case 'flag': ART.drawSpr(c, 'flag', e.on ? 1 : 0, x, y); break;
        case 'goal': ART.drawSpr(c, 'goal', 0, x, y); J.text('FIM', x + 16, y - 8, { align: 'center', color: J.blink(30) ? '#ffe14d' : '#fff', shadow: true }); break;
        case 'orb': {
          const yy = y + Math.sin(J.frame * 0.1) * 2, col = { dbl: '#7af0a0', shield: '#7af0ff', ray: '#ffe14d' }[e.power];
          c.globalAlpha = 0.35 + Math.sin(J.frame * 0.15) * 0.15; c.fillStyle = col; c.beginPath(); c.arc(x + 7, yy + 7, 11, 0, 7); c.fill(); c.globalAlpha = 1;
          c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 7, yy + 7, 6, 0, 7); c.fill();
          c.fillStyle = col; c.beginPath(); c.arc(x + 7, yy + 7, 5, 0, 7); c.fill();
          J.text({ dbl: '2', shield: 'O', ray: '★' }[e.power], x + 5, yy + 4, { color: '#14183a' });
          if (J.blink(50)) J.text('PODER', x + 7, yy - 10, { align: 'center', color: col, shadow: true });
          break;
        }
        case 'cage':
          ART.drawSpr(c, 'cage', e.open ? 1 : 0, x, y);
          if (!e.open) { ART.drawChar(c, 'justino', x + 8, y + 12, { frame: (J.frame >> 4) % 2 ? 4 : 0 }); for (let k = 2; k < 31; k += 4) { c.fillStyle = '#8a8a98'; c.fillRect(Math.round(x + k), Math.round(y + 4), 2, 32); } c.fillStyle = '#e0b020'; c.fillRect(Math.round(x + 12), Math.round(y + 18), 8, 8); c.fillStyle = '#000'; c.fillRect(Math.round(x + 15), Math.round(y + 21), 2, 3); if (J.blink(40)) J.text('SOCORRO!', x + 16, y - 10, { align: 'center', color: '#fff', shadow: true }); }
          break;
        case 'enemy': {
          const name = e.kind === 'gull' && Math.floor(e.x0 / 16) % 2 ? 'gull2' : e.kind; // néctar vermelho ou azul
          if (e.squash) { c.save(); c.translate(Math.round(x), Math.round(y + 8)); c.scale(1, 0.5); ART.drawSpr(c, name, 0, -1, -4, e.face > 0); c.restore(); }
          else ART.drawSpr(c, name, e.fly ? (J.frame >> 3) : (Math.floor(e.tt / 8)), x - 1, y - 4, e.face > 0);
          break;
        }
      }
    }
    function drawReward(c, cx, cy) {
      const r = S.reward; const x = r.x - cx, base = 160 - cy, hgt = r.rise;
      c.fillStyle = '#e0e0e8'; c.fillRect(Math.round(x + 2), Math.round(base - hgt), 2, hgt);
      c.fillStyle = '#ffd23c'; c.fillRect(Math.round(x + 1), Math.round(base - hgt - 3), 4, 3);
      if (hgt > 20) {
        const fy = base - hgt; const wv = Math.sin(J.frame * 0.15);
        for (let i = 0; i < 26; i++) { const yy = Math.round(fy + 1 + Math.sin(J.frame * 0.15 + i * 0.3) * 1.5); c.fillStyle = '#1b2f7a'; c.fillRect(Math.round(x + 4 + i), yy, 1, 16); c.fillStyle = '#e8243c'; c.fillRect(Math.round(x + 4 + i), yy + 12, 1, 2); c.fillStyle = '#fff'; c.fillRect(Math.round(x + 4 + i), yy + 14, 1, 1); }
        if (ART.logoWhite) c.drawImage(ART.logoWhite, Math.round(x + 9), Math.round(fy + 1 + wv), 12, 12);
      }
    }
    function drawPlayer(c, cx, cy) {
      const P = S.p, id = J.data.profile.char;
      if (P.inv > 0 && (P.inv >> 2) % 2 === 0 && S.state === 'play') return;
      let f = 0;
      if (S.state === 'dead') f = 4;
      else if (S.state === 'clear' || S.state === 'rescue' || (S.state === 'reward' && S.t > 40)) f = 5 + ((S.t >> 3) & 1);
      else if (P.crouch) f = 7;
      else if (!P.on) f = 3;
      else if (Math.abs(P.vx) > 0.2) f = 1 + (Math.floor(P.walk) % 2);
      const o = { frame: f, facing: P.face, cape: S.cape && S.state !== 'dead', speed: P.vx, air: !P.on };
      if (P.star > 0 && (J.frame >> 2) % 2) o.alpha = 0.6;
      ART.drawChar(c, id, P.x - 3 - cx, P.y + P.h - 24 - cy, o);
      if (S.state === 'reward' && S.t > 50) {
        J.text('VOCÊ CONQUISTOU', 160, 40, { align: 'center', color: '#ffe14d', shadow: '#b0182c', scale: 1 });
        J.text('A CAPA DA JUSTICE!', 160, 52, { align: 'center', color: '#fff', shadow: '#1b2f7a', scale: 2 });
      }
    }
    function drawHUD(c) {
      c.fillStyle = 'rgba(8,10,30,0.55)'; c.fillRect(0, 0, J.W, 16);
      // vidas
      for (let i = 0; i < 3; i++) ART.drawSpr(c, 'heart', 0, 4 + i * 13, 3 - 1 + (i < S.lives ? 0 : 0), false), i >= S.lives && (c.fillStyle = 'rgba(10,10,30,0.7)', c.fillRect(4 + i * 13, 3, 12, 11));
      if (S.hasKey) ART.drawSpr(c, 'key', 1, 44, 3);
      let hx = S.hasKey ? 60 : 46;
      for (const [k, lab, col] of [['dbl', '2x', '#7af0a0'], ['shield', 'O', '#7af0ff'], ['ray', S.cape ? '3★' : '★', '#ffe14d']]) {
        if (!S.powers[k]) continue;
        const dim = k === 'shield' && !S.shieldOn;
        const bw = lab.length > 1 ? 16 : 14; J.rect(hx, 3, bw, 10, dim ? '#2a2e48' : col); J.text(lab, hx + bw / 2, 5, { align: 'center', color: dim ? '#6a7090' : '#14183a' }); hx += bw + 2;
      }
      // tempo
      J.text(J.fmtTime(S.frames / 60), 160, 5, { align: 'center', color: '#fff', shadow: true });
      // moedas e pontos
      ART.drawSpr(c, 'coin', 0, 196, 3);
      J.text('x' + S.coins, 209, 5, { color: '#ffe14d', shadow: true });
      J.text(String(S.score).padStart(6, '0'), J.showFsBtn() ? 263 : 280, 5, { align: 'right', color: '#fff', shadow: true });
      // barra do chefão
      if (S.boss && S.boss.state !== 'enter') {
        J.text('ROBÔ MALVADO', 160, 16, { align: 'center', color: '#ff6060', shadow: true });
        J.rect(110, 25, 100, 6, '#000'); J.rect(111, 26, 98, 4, '#3a0a0a');
        J.rect(111, 26, 98 * S.boss.hp / 5, 4, S.boss.hp <= 2 ? '#ff3030' : '#e8243c');
      }
      // faixa de título
      // pin da Justice aparecendo no resgate do Justino
      if (S.state === 'rescue' && S.t > 10) {
        const k = Math.min(1, (S.t - 10) / 20), py = 22 + Math.sin(J.frame * 0.12) * 2;
        c.globalAlpha = 0.3; c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(160, py + 20, 22 * k, 0, 7); c.fill(); c.globalAlpha = 1;
        c.save(); c.translate(160, py + 20); c.scale(2 * k, 2 * k); ART.drawGift(c, 'pin', -10, -10, true); c.restore();
      }
      const b = S.banner;
      if (b && b.t > 0) {
        const a = Math.min(1, b.t / 20);
        c.globalAlpha = a;
        J.rect(0, 70, J.W, b.sub ? 32 : 22, 'rgba(10,14,40,0.8)');
        J.text(b.text, 160, 76, { align: 'center', color: '#ffe14d', shadow: '#b0182c' });
        if (b.sub) J.text(b.sub, 160, 89, { align: 'center', color: '#fff', shadow: true });
        c.globalAlpha = 1;
      }
    }
    return S;
  };
})();
