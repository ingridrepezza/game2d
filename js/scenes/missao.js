// =============================================================
// TELA: ESCOLHA DE MISSÃO
// =============================================================
J.scenes.missao = {
  enter(p) {
    this.sel = J.clamp(J.store.get('lastMission', 0), 0, 2);
    this.ok = { x: 214, y: 160, w: 98, h: 17, label: 'CONFIRMAR' };
    this.back = { x: 8, y: 160, w: 60, h: 17, label: 'VOLTAR' };
    this.rank = { x: 120, y: 160, w: 84, h: 17, label: 'RANKING' };
    this.previews = [0, 1, 2].map(i => this.makePreview(i));
    J.data.subscribe(); J.data.refresh();
    J.audio.music('menu');
  },
  item(i) { return { x: 44, y: 54 + i * 17, w: 232, h: 15 }; },
  makePreview(i) {
    const ART = J.art, [cv, c] = J.makeCanvas(320, 180), main = J.ctx; J.ctx = c;
    if (i === 0) {
      ART.drawSky(c, 'day'); ART.layer(c, ART.bg.peloFar, 0, 0, 6); ART.layer(c, ART.bg.peloMid, 0, 0, 16); ART.layer(c, ART.bg.ribbons, 0, 0, 2);
      for (let x = 0; x < 20; x++) { c.drawImage(ART.tiles.pelo['#'], x * 16, 148); c.drawImage(ART.tiles.pelo.d, x * 16, 164); }
      ART.drawSpr(c, 'cage', 0, 240, 108); ART.drawChar(c, 'justino', 248, 120, { frame: 4 }); ART.drawSpr(c, 'crab', 0, 150, 132);
    } else if (i === 1) {
      ART.drawSky(c, 'sunset'); c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(250, 70, 18, 0, 7); c.fill();
      ART.layer(c, ART.bg.farolFar, 300, 1, 10); ART.layer(c, ART.bg.farolNear, 0, 0, 120);
      for (let x = 0; x < 20; x++) { c.drawImage(ART.tiles.farol['#'], x * 16, 148); c.drawImage(ART.tiles.farol.d, x * 16, 164); }
      ART.drawBoss(c, 220, 92, 0, false, -1); ART.drawSpr(c, 'siri', 0, 120, 132);
    } else {
      J.scenes.arena.drawStage(c, 0, true);
    }
    if (i < 2) ART.drawChar(c, J.data.profile.char || 'sofia', 60, 124, { frame: 5 });
    J.ctx = main;
    return cv;
  },
  update() {
    let s = this.sel;
    if (J.pressed.up) s = (s + 2) % 3;
    if (J.pressed.down) s = (s + 1) % 3;
    for (let i = 0; i < 3; i++) if (J.hit(this.item(i))) { if (i === this.sel && !J.isTouch) { this.start(); return; } s = i; }
    if (s !== this.sel) { this.sel = s; J.audio.sfx('cursor'); J.store.set('lastMission', s); }
    if (J.hit(this.ok) || J.pressed.confirm) { this.start(); return; }
    if (J.hit(this.rank)) { J.audio.sfx('confirm'); J.go('ranking', { mission: this.sel + 1 }); return; }
    if (J.hit(this.back) || J.pressed.back) { J.audio.sfx('cursor'); J.go('personagem'); }
  },
  start() {
    const m = J.data.MISSIONS[this.sel];
    J.store.set('lastMission', this.sel);
    J.audio.sfx('confirm'); J.go(m.scene, {});
  },
  draw(c) {
    const ART = J.art, D = J.data;
    ART.drawSky(c, 'menu');
    for (let i = 0; i < 5; i++) ART.cloud(c, ((i * 90 - J.frame * 0.12 * (1 + i % 2)) % 450 + 450) % 450 - 60, 8 + (i * 23) % 40, i % 2 + 1);
    c.fillStyle = '#3fb57a'; for (let x = 0; x < J.W; x++) { const h = 22 + Math.sin(x / 30) * 6 + Math.sin(x / 11) * 2; c.fillRect(x, 180 - h, 1, h); }
    c.fillStyle = '#2a9a5a'; c.fillRect(0, 170, J.W, 10);
    ART.drawLogo(c, 136, 1, 0.5);
    // jogador atual
    ART.drawChar(c, D.profile.char, 6, 4, { frame: 0, cape: D.hasCape() && D.profile.char !== 'justino' });
    J.text(D.profile.name, 26, 8, { color: '#fff', shadow: true });
    J.text(D.profile.team.slice(0, 18), 26, 18, { color: '#ffe14d', shadow: true });
    // lista
    D.MISSIONS.forEach((m, i) => {
      const r = this.item(i), on = i === this.sel;
      if (on) J.box(r.x, r.y, r.w, r.h, '#e8243c', '#fff');
      else J.rect(r.x, r.y, r.w, r.h, 'rgba(20,24,58,0.55)');
      J.text(m.name, r.x + 10, r.y + 4, { color: on ? '#fff' : '#dce4ff', shadow: true });
      if (on && J.blink(24)) J.text('►', r.x - 10, r.y + 4, { color: '#ffe14d', shadow: true });
    });
    // miniatura + frase + recorde
    const m = D.MISSIONS[this.sel];
    J.rect(11, 105, 98, 56, '#fff'); c.drawImage(this.previews[this.sel], 12, 106, 96, 54);
    J.box(114, 105, 198, 52, 'rgba(20,24,58,0.9)', '#fff');
    J.wrap(J.tr(m.phrase), 30).forEach((l, i) => J.text(l, 120, 111 + i * 10, { color: '#fff' }));
    const best = D.myBest(this.sel + 1);
    const rec = best ? best.score + (this.sel === 2 ? ' (' + (best.tips || 0) + ' TIPS)' : ' (' + J.fmtTime(best.time || 0) + ')') : '---';
    J.text('SEU RECORDE: ' + rec, 120, 143, { color: '#ffe14d' });
    J.drawButton(this.back, false); J.drawButton(this.rank, false); J.drawButton(this.ok, true);
  }
};
