// =============================================================
// TELA: RESULTADO — WINNER! / GAME OVER, relatório, brindes e envio ao ranking
// Brindes (missões 1 e 2): fase 1 = tatuagem, fase 2 = chaveiro, vencer = pin
// =============================================================
J.scenes.resultado = {
  enter(p) {
    this.p = p; this.t = 0; this.fw = []; this.status = 'ENVIANDO PARA O RANKING...'; this.sent = false;
    J.audio.music(p.win ? 'win' : 'lose');
    this.again = { x: 8, y: 163, w: 104, h: 15, label: 'JOGAR DE NOVO' };
    this.out = { x: 232, y: 163, w: 80, h: 15, label: 'SAIR' };
    this.rk = { x: 118, y: 163, w: 108, h: 15, label: 'VER RANKING' };
    const rec = { mission: p.mission, score: p.score, result: p.win ? 'WINNER' : 'GAME OVER', time: p.time || 0 };
    if (p.mission === 3) { rec.tips = p.tips; rec.combo = p.combo; rec.detail = p.tips + ' TIPS / COMBO ' + p.combo; }
    else rec.detail = J.fmtTime(p.time || 0);
    if (p.report) {
      rec.fases = p.report.cleared; rec.moedas = p.report.coins; rec.inimigos = p.report.kills;
      rec.brindes = (p.gifts || []).map(g => J.art.GIFTS[g].name);
    }
    J.data.submit(rec).then(r => {
      this.sent = true; this.saveOk = !!r.ok;
      this.status = !r.ok ? 'PONTUAÇÃO NÃO PÔDE SER SALVA' : r.online ? 'PONTUAÇÃO ENVIADA AO RANKING!' : 'SALVO NESTE APARELHO (SEM CONEXÃO)';
      this.sentAt = this.t;
    });
  },
  update() {
    this.t++;
    if (this.p.win && this.t % 14 === 0) {
      const x = J.rnd(10, 100), y = J.rnd(10, 60), col = ['#ffe14d', '#e8243c', '#3a7bd5', '#3fe07a', '#ff7ab0', '#fff'][J.irnd(0, 5)];
      for (let i = 0; i < 20; i++) { const a = i / 20 * 6.28; this.fw.push({ x, y, vx: Math.cos(a) * 1.2, vy: Math.sin(a) * 1.2, life: 36, c: col }); }
      J.audio.sfx('stomp');
    }
    for (const f of this.fw) { f.x += f.vx; f.y += f.vy; f.vy += 0.03; f.vx *= 0.98; f.life--; }
    this.fw = this.fw.filter(f => f.life > 0);
    const m = J.data.MISSIONS[this.p.mission - 1];
    if (J.hit(this.again)) { J.audio.sfx('confirm'); J.go(m.scene, { skipIntro: true }); return; }
    if (J.hit(this.out) || J.pressed.back) { J.audio.sfx('cursor'); J.go('missao'); return; }
    // vai sozinho para o ranking depois de dar tempo de ler o relatório
    const wait = this.p.report && !this.p.win ? 720 : 300;
    const auto = this.sent && this.t - this.sentAt > wait;
    if (J.hit(this.rk) || (J.pressed.confirm && this.t > 40) || auto) { J.audio.sfx('confirm'); J.go('ranking', { mission: this.p.mission, fromResult: true }); }
  },
  drawBack(c) {
    const p = this.p, ART = J.art;
    if (p.win) {
      ART.drawSky(c, 'dusk');
      for (const f of this.fw) { c.fillStyle = f.c; c.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }
      J.rect(0, 150, J.W, 30, '#2a1a4a');
    } else {
      J.rect(0, 0, J.W, J.H, '#0a0814');
      for (let i = 0; i < 40; i++) J.rect((i * 71) % 320, (i * 37) % 140, 1, 1, '#3a3a5a');
      J.rect(0, 150, J.W, 30, '#1a1424');
    }
  },
  drawFooter() {
    J.text(this.status, 160, 155, { align: 'center', color: !this.sent ? '#fff' : this.saveOk ? '#7af0a0' : '#ff6060', shadow: true });
    J.drawButton(this.again, false); J.drawButton(this.rk, true); J.drawButton(this.out, false);
  },
  draw(c) {
    const p = this.p;
    if (p.report && !p.win) this.drawReport(c);
    else { this.drawBack(c); this.drawArena(c); }
    this.drawFooter();
  },
  // ----- GAME OVER das missões 1 e 2: cartão da Justice com relatório e brindes -----
  drawReport(c) {
    const p = this.p, r = p.report, ART = J.art, D = J.data;
    const id = D.profile.char, cape = D.hasCape() && id !== 'justino';
    // fundo azul-marinho
    J.rect(0, 0, J.W, J.H, '#0a1036');
    for (let y = 0; y < J.H; y += 3) J.rect(0, y, J.W, 1, '#0d1442');
    // ---- cartão (estilo cards da equipe) ----
    const X = 6, Y = 6, W = 120, H = 146;
    J.rect(X - 1, Y - 1, W + 2, H + 2, '#000'); J.rect(X, Y, W, H, '#fff');
    J.rect(X + 3, Y + 3, W - 6, H - 6, '#1b3a8a');
    c.save(); c.beginPath(); c.rect(X + 3, Y + 3, W - 6, H - 6); c.clip();
    for (let yy = Y + 3; yy < Y + H; yy += 4) for (let xx = X + 3 + ((yy >> 2) % 2) * 2; xx < X + W; xx += 4) { c.fillStyle = '#21449a'; c.fillRect(xx, yy, 2, 2); }
    // faixas diagonais vermelhas e brancas
    const stripe = (x0, y0, len, col, w) => { c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + len, y0 - len * 0.5); c.lineTo(x0 + len, y0 - len * 0.5 + w); c.lineTo(x0, y0 + w); c.fill(); };
    stripe(X + 60, Y + 36, 70, '#fff', 5); stripe(X + 64, Y + 44, 70, '#e8243c', 4);
    stripe(X - 10, Y + 112, 60, '#e8243c', 4); stripe(X - 10, Y + 120, 60, '#fff', 4);
    c.restore();
    // etiqueta JUSTICE e selo da estrela
    J.rect(X + 5, Y + 6, 52, 12, '#000'); J.text('JUSTICE', X + 31, Y + 9, { align: 'center', color: '#fff' });
    c.fillStyle = '#fff'; c.beginPath(); c.arc(X + W - 15, Y + 14, 8, 0, 7); c.fill();
    J.text('★', X + W - 18, Y + 11, { color: '#e8243c' });
    // personagem
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(X + 40, Y + 96, 40, 4);
    ART.drawChar(c, id, X + 36, Y + 24, { scale: 3, frame: 4, cape, speed: 0 });
    // título grande e faixa com o nome
    J.text('GAME OVER', X + W / 2, Y + 102, { align: 'center', scale: 2, color: '#fff', outline: '#14183a' });
    J.rect(X + 6, Y + 120, W - 12, 21, '#fff'); J.rect(X + 7, Y + 121, W - 14, 19, '#14286a');
    J.text(D.profile.name, X + W / 2, Y + 124, { align: 'center', color: '#fff' });
    J.text(D.profile.team.slice(0, 18), X + W / 2, Y + 133, { align: 'center', color: '#ffe14d' });

    // ---- painel do relatório ----
    const PX = 132, PW = 182;
    J.rect(PX - 1, 17, PW + 2, 134, '#000'); J.rect(PX, 18, PW, 132, '#fff'); J.rect(PX + 2, 20, PW - 4, 128, '#14286a');
    J.rect(PX + 2, 20, PW - 4, 11, '#e8243c');
    J.text('RELATÓRIO', PX + 7, 22, { color: '#fff' });
    J.text('MISSÃO ' + p.mission, PX + PW - 7, 22, { align: 'right', color: '#fff' });
    const pw = { dbl: '2x', shield: 'O', ray: r.cape ? '3★' : '★' };
    const rows = [
      ['MOEDAS', r.coins],
      ['INIMIGOS DERROTADOS', r.kills],
      ['FASES CONCLUÍDAS', r.cleared + ' DE ' + r.total],
      ['PODERES', r.powers.length ? r.powers.map(k => pw[k]).join(' ') : 'NENHUM'],
      ['TEMPO', J.fmtTime(p.time || 0)],
      r.bossHp != null ? ['VIDA DO ROBÔ', r.bossHp + '/5'] : ['VIDAS RESTANTES', r.lives]
    ];
    rows.forEach((l, i) => {
      J.text(l[0], PX + 7, 34 + i * 8, { color: '#c8d0ff' });
      J.text(String(l[1]), PX + PW - 7, 34 + i * 8, { align: 'right', color: '#fff' });
    });
    J.rect(PX + 7, 83, PW - 14, 1, '#6a7ab8');
    J.text('PONTUAÇÃO', PX + 7, 86, { color: '#fff' });
    J.text(String(p.score), PX + PW - 7, 86, { align: 'right', color: '#ffe14d' });
    // brindes
    const got = p.gifts || [];
    J.rect(PX + 2, 95, PW - 4, 11, '#e8243c');
    J.text('BRINDES', PX + 7, 97, { color: '#fff' });
    J.text(got.length + ' DE 3', PX + PW - 7, 97, { align: 'right', color: '#fff' });
    if (!got.length) {
      // nenhum brinde ainda: mensagem de incentivo
      ART.drawGift(c, 'tattoo', PX + 8, 115, J.blink(40));
      J.text('QUASE LÁ!', PX + 34, 111, { color: '#ffe14d' });
      J.wrap(J.tr('CONCLUA A FASE 1 PARA GANHAR A TATUAGEM DA JUSTICE!'), 23).forEach((l, i) => J.text(l, PX + 34, 120 + i * 8, { color: '#fff' }));
    } else {
      ['tattoo', 'keychain', 'pin'].forEach((g, i) => {
        const on = got.includes(g), y = 109 + i * 13, info = ART.GIFTS[g];
        if (on && J.blink(40)) { c.fillStyle = 'rgba(255,225,77,0.18)'; c.fillRect(PX + 4, y - 1, PW - 8, 13); }
        c.save(); c.translate(PX + 8, y); c.scale(0.55, 0.55); ART.drawGift(c, g, 0, 0, on); c.restore();
        J.text(info.name, PX + 24, y + 2, { color: on ? '#ffe14d' : '#6a7090' });
        J.text(on ? 'DESBLOQUEADO' : info.req, PX + PW - 7, y + 2, { align: 'right', color: on ? '#7af0a0' : '#6a7090' });
      });
    }
  },
  // ----- WINNER das missões 1 e 2 e resultado da Arena: resumo simples -----
  drawArena(c) {
    const p = this.p, ART = J.art, D = J.data;
    const id = D.profile.char, cape = D.hasCape() && id !== 'justino';
    if (p.win) {
      const bob = Math.abs(Math.sin(this.t * 0.12)) * 8;
      ART.drawChar(c, id, 30, 50 - bob, { scale: 3, frame: 5 + ((this.t >> 3) & 1), cape, speed: 0 });
      J.text('WINNER!', 208, 6, { align: 'center', scale: 3, color: J.blink(16) ? '#ffe14d' : '#fff', shadow: '#b0182c' });
      if (p.newRecord) J.text('NOVO RECORDE!', 208, 32, { align: 'center', color: '#3fe07a', shadow: true });
      if (p.report) {
        if (J.blink(40)) { c.fillStyle = 'rgba(255,225,77,0.2)'; c.fillRect(2, 126, 108, 26); }
        ART.drawGift(c, 'pin', 4, 129, true);
        J.text('PIN DA JUSTICE', 26, 131, { color: '#ffe14d', shadow: true });
        J.text('DESBLOQUEADO', 26, 141, { color: '#7af0a0', shadow: true });
      }
    } else {
      ART.drawChar(c, id, 30, 76, { scale: 3, frame: 4, rot: -Math.PI / 2 });
      J.text('GAME OVER', 208, 6, { align: 'center', scale: 3, color: '#e8243c', shadow: '#000' });
      J.text('RECORDE A SUPERAR: ' + (p.toBeat || 0), 208, 32, { align: 'center', color: '#ffe14d', shadow: true });
    }
    const m = D.MISSIONS[p.mission - 1];
    J.box(112, 44, 200, 100, 'rgba(20,24,58,0.92)', '#fff');
    J.text(m.name, 212, 50, { align: 'center', color: '#ffe14d' });
    (p.lines || []).forEach((l, i) => {
      J.text(l[0], 120, 62 + i * 10, { color: '#c8d0ff' });
      J.text(String(l[1]), 304, 62 + i * 10, { align: 'right', color: '#fff' });
    });
    J.rect(120, 116, 184, 1, '#6a7ab8');
    J.text('PONTUAÇÃO', 120, 124, { color: '#fff' });
    J.text(String(p.score), 304, 121, { align: 'right', scale: 2, color: '#ffe14d' });
  }
};
