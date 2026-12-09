// =============================================================
// TELA: RESULTADO — WINNER! / GAME OVER, envio ao ranking
// =============================================================
J.scenes.resultado = {
  enter(p) {
    this.p = p; this.t = 0; this.fw = []; this.status = 'ENVIANDO PARA O RANKING...'; this.sent = false;
    J.audio.music(p.win ? 'win' : 'lose');
    this.again = { x: 8, y: 160, w: 104, h: 17, label: 'JOGAR DE NOVO' };
    this.out = { x: 232, y: 160, w: 80, h: 17, label: 'SAIR' };
    this.rk = { x: 118, y: 160, w: 108, h: 17, label: 'VER RANKING' };
    const rec = { mission: p.mission, score: p.score, result: p.win ? 'WINNER' : 'GAME OVER', time: p.time || 0 };
    if (p.mission === 3) { rec.tips = p.tips; rec.combo = p.combo; rec.detail = p.tips + ' TIPS / COMBO ' + p.combo; }
    else rec.detail = J.fmtTime(p.time || 0);
    J.data.submit(rec).then(r => {
      this.sent = true;
      this.status = !r.ok ? 'PONTUAÇÃO NÃO PÔDE SER SALVA' : r.online ? 'PONTUAÇÃO ENVIADA AO RANKING!' : 'SALVO NESTE APARELHO (SEM CONEXÃO)';
      this.sentAt = this.t;
    });
  },
  update() {
    this.t++;
    if (this.p.win && this.t % 14 === 0) {
      const x = J.rnd(30, 290), y = J.rnd(20, 80), col = ['#ffe14d', '#e8243c', '#3a7bd5', '#3fe07a', '#ff7ab0', '#fff'][J.irnd(0, 5)];
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; this.fw.push({ x, y, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4, life: 40, c: col }); }
      J.audio.sfx('stomp');
    }
    for (const f of this.fw) { f.x += f.vx; f.y += f.vy; f.vy += 0.03; f.vx *= 0.98; f.life--; }
    this.fw = this.fw.filter(f => f.life > 0);
    const m = J.data.MISSIONS[this.p.mission - 1];
    if (J.hit(this.again)) { J.audio.sfx('confirm'); J.go(m.scene, { skipIntro: true }); return; }
    if (J.hit(this.out) || J.pressed.back) { J.audio.sfx('cursor'); J.go('missao'); return; }
    // vai sozinho para o ranking depois de mostrar o resumo
    const auto = this.sent && this.t - this.sentAt > 300;
    if (J.hit(this.rk) || (J.pressed.confirm && this.t > 40) || auto) { J.audio.sfx('confirm'); J.go('ranking', { mission: this.p.mission, fromResult: true }); }
  },
  draw(c) {
    const p = this.p, ART = J.art, D = J.data;
    const id = D.profile.char, cape = D.hasCape() && id !== 'justino';
    if (p.win) {
      ART.drawSky(c, 'dusk');
      for (const f of this.fw) { c.fillStyle = f.c; c.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }
      J.rect(0, 140, J.W, 40, '#2a1a4a');
      const bob = Math.abs(Math.sin(this.t * 0.12)) * 8;
      ART.drawChar(c, id, 30, 60 - bob, { scale: 3, frame: 5 + ((this.t >> 3) & 1), cape, speed: 0 });
      J.text('WINNER!', 200, 10, { align: 'center', scale: 3, color: J.blink(16) ? '#ffe14d' : '#fff', shadow: '#b0182c' });
      if (p.newRecord) J.text('NOVO RECORDE!', 200, 36, { align: 'center', color: '#3fe07a', shadow: true });
    } else {
      J.rect(0, 0, J.W, J.H, '#0a0814');
      for (let i = 0; i < 40; i++) J.rect((i * 71) % 320, (i * 37) % 130, 1, 1, '#3a3a5a');
      J.rect(0, 140, J.W, 40, '#1a1424');
      ART.drawChar(c, id, 30, 80, { scale: 3, frame: 4, rot: -Math.PI / 2 });
      J.text('GAME OVER', 200, 10, { align: 'center', scale: 3, color: '#e8243c', shadow: '#000' });
      if (p.mission === 3) J.text('RECORDE A SUPERAR: ' + (p.toBeat || 0), 200, 36, { align: 'center', color: '#ffe14d', shadow: true });
    }
    // resumo
    const m = D.MISSIONS[p.mission - 1];
    J.box(112, 46, 200, 96, 'rgba(20,24,58,0.92)', '#fff');
    J.text(m.name, 212, 52, { align: 'center', color: '#ffe14d' });
    (p.lines || []).forEach((l, i) => {
      J.text(l[0], 120, 64 + i * 10, { color: '#c8d0ff' });
      J.text(String(l[1]), 304, 64 + i * 10, { align: 'right', color: '#fff' });
    });
    J.rect(120, 116, 184, 1, '#6a7ab8');
    J.text('PONTUAÇÃO', 120, 124, { color: '#fff' });
    J.text(String(p.score), 304, 121, { align: 'right', scale: 2, color: '#ffe14d' });
    J.text(this.status, 212, 147, { align: 'center', color: this.sent ? '#7af0a0' : '#fff', shadow: true });
    J.drawButton(this.again, false); J.drawButton(this.rk, true); J.drawButton(this.out, false);
  }
};
