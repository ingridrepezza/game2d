// =============================================================
// TELA: RANKING — top 10 por missão e por equipe (compartilhado)
// =============================================================
J.scenes.ranking = {
  enter(p) {
    this.m = (p && p.mission) || 1; this.mode = 0; this.t = 0;
    this.again = { x: 8, y: 161, w: 104, h: 16, label: 'JOGAR DE NOVO' };
    this.out = { x: 232, y: 161, w: 80, h: 16, label: 'SAIR' };
    this.prev = { x: 2, y: 2, w: 18, h: 14 }; this.next = { x: 262, y: 2, w: 18, h: 14 };
    this.tabs = [{ x: 70, y: 18, w: 88, h: 12 }, { x: 162, y: 18, w: 88, h: 12 }];
    this.dirty = true; this.me = J.data.key();
    if (!this.listening) { this.listening = true; J.data.onChange(() => { this.dirty = true; }); }
    J.data.subscribe(); J.data.refresh(); // dados novos ao abrir o ranking
    if (!p || !p.fromResult) J.audio.music('menu');
  },
  calc() {
    this.dirty = false;
    this.list = J.data.rankList(this.m);
    this.teams = J.data.teamList(this.m);
    this.myIdx = this.list.findIndex(r => J.data.key(r.name, r.team) === this.me);
  },
  update() {
    this.t++;
    if (J.pressed.left || J.hit(this.prev)) { this.m = (this.m + 1) % 3 + 1; this.dirty = true; J.audio.sfx('cursor'); }
    if (J.pressed.right || J.hit(this.next)) { this.m = this.m % 3 + 1; this.dirty = true; J.audio.sfx('cursor'); }
    if (J.pressed.up || J.pressed.down) { this.mode = 1 - this.mode; J.audio.sfx('cursor'); }
    this.tabs.forEach((t, i) => { if (J.hit(t)) { this.mode = i; J.audio.sfx('cursor'); } });
    const ms = J.data.MISSIONS[this.m - 1];
    if (J.hit(this.again) || J.pressed.confirm) { J.audio.sfx('confirm'); J.go(ms.scene, { skipIntro: true }); return; }
    if (J.hit(this.out) || J.pressed.back) { J.audio.sfx('cursor'); J.go('missao'); }
  },
  draw(c) {
    if (this.dirty) this.calc();
    const D = J.data, ART = J.art, ms = D.MISSIONS[this.m - 1];
    J.rect(0, 0, J.W, J.H, '#0c1240');
    for (let y = 0; y < J.H; y += 4) J.rect(0, y, J.W, 1, '#0f1650');
    J.rect(0, 0, J.W, 17, '#1b2f7a'); J.rect(0, 17, J.W, 1, '#e8243c');
    J.text('RANKING - ' + ms.name, 141, 5, { align: 'center', color: '#ffe14d', shadow: true });
    J.text('◄', this.prev.x + 6, 5, { color: '#fff' }); J.text('►', this.next.x + 6, 5, { color: '#fff' });
    ['JOGADORES', 'POR EQUIPE'].forEach((s, i) => {
      const r = this.tabs[i], on = this.mode === i;
      J.rect(r.x, r.y, r.w, r.h, on ? '#e8243c' : '#24306e'); J.text(s, r.x + r.w / 2, r.y + 3, { align: 'center', color: on ? '#fff' : '#8a94c8' });
    });
    const y0 = 34, rowH = 11;
    const medal = ['#ffd23c', '#d8e0ee', '#e0915a'];
    if (this.mode === 0) {
      const det = this.m === 3 ? 'TIPS' : 'TEMPO';
      J.text('#', 8, y0, { color: '#8a94c8' }); J.text('JOGADOR', 24, y0, { color: '#8a94c8' }); J.text('EQUIPE', 102, y0, { color: '#8a94c8' });
      J.text('PONTOS', 262, y0, { align: 'right', color: '#8a94c8' }); J.text(det, 314, y0, { align: 'right', color: '#8a94c8' });
      const row = (r, i, y) => {
        const mine = i === this.myIdx;
        if (mine) J.rect(2, y - 2, 316, rowH, J.blink(30) ? '#3a4ab8' : '#2a3a98');
        else if (i % 2 === 0) J.rect(2, y - 2, 316, rowH, 'rgba(255,255,255,0.04)');
        const col = i < 3 ? medal[i] : '#fff';
        J.text(String(i + 1), 14, y, { align: 'right', color: col });
        J.text(r.name.slice(0, 12), 24, y, { color: col });
        J.text(r.team.slice(0, 13), 102, y, { color: i < 3 ? col : '#c8d0ff' });
        // miniatura do personagem (cabeça) + capa
        const sheet = ART.sheets[r.char] ? r.char : 'sofia';
        if (r.cape && r.char !== 'justino') { J.rect(184, y - 1, 3, 9, '#1b2f7a'); J.rect(184, y + 6, 3, 2, '#e8243c'); J.rect(197, y - 1, 3, 9, '#1b2f7a'); J.rect(197, y + 6, 3, 2, '#e8243c'); }
        c.drawImage(ART.sheets[sheet], 0, 0, 16, 11, 184, y - 2, 16, 11);
        J.text(String(r.score), 262, y, { align: 'right', color: col });
        J.text(this.m === 3 ? String(r.tips || 0) : J.fmtTime(r.time || 0), 314, y, { align: 'right', color: '#c8d0ff' });
      };
      const top = this.list.slice(0, 10);
      top.forEach((r, i) => row(r, i, y0 + 11 + i * rowH));
      if (!top.length) J.text('AINDA NÃO HÁ PONTUAÇÕES. SEJA O PRIMEIRO!', 160, 90, { align: 'center', color: '#fff' });
      if (this.myIdx >= 10) { J.rect(2, 155, 316, 1, '#6a7ab8'); row(this.list[this.myIdx], this.myIdx, 147); }
    } else {
      J.text('#', 8, y0, { color: '#8a94c8' }); J.text('EQUIPE', 24, y0, { color: '#8a94c8' }); J.text('JOGADORES', 200, y0, { align: 'right', color: '#8a94c8' });
      J.text('SOMA DOS MELHORES', 314, y0, { align: 'right', color: '#8a94c8' });
      const myTeam = D.norm(D.profile.team);
      this.teams.slice(0, 10).forEach((t, i) => {
        const y = y0 + 11 + i * rowH, col = i < 3 ? medal[i] : '#fff';
        if (D.norm(t.team) === myTeam) J.rect(2, y - 2, 316, rowH, J.blink(30) ? '#3a4ab8' : '#2a3a98');
        J.text(String(i + 1), 14, y, { align: 'right', color: col });
        J.text(t.team, 24, y, { color: col });
        J.text(String(t.players), 200, y, { align: 'right', color: '#c8d0ff' });
        J.text(String(t.score), 314, y, { align: 'right', color: col });
      });
      if (!this.teams.length) J.text('AINDA NÃO HÁ EQUIPES NO RANKING.', 160, 90, { align: 'center', color: '#fff' });
    }
    const st = D.dbState === 'online' ? (D.onlineBest ? 'RANKING ONLINE' : 'CONECTANDO...') : D.dbState === 'carregando' ? 'CONECTANDO...' : 'RANKING LOCAL';
    J.text(st, 172, 166, { align: 'center', color: D.dbState === 'online' ? '#7af0a0' : '#ffb060' });
    J.drawButton(this.again, true); J.drawButton(this.out, false);
  }
};
