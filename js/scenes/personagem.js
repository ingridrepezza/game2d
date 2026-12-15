// =============================================================
// TELA: ESCOLHA DE PERSONAGEM — grade 2x5
// =============================================================
J.scenes.personagem = {
  enter() {
    const list = J.art.CHARS;
    this.sel = Math.max(0, list.findIndex(c => c.id === J.data.profile.char));
    this.ok = { x: 206, y: 158, w: 104, h: 18, label: 'CONFIRMAR' };
    this.back = { x: 8, y: 158, w: 64, h: 18, label: 'VOLTAR' };
    this.msgT = 0;
    J.audio.music('menu');
  },
  locked(i) { const d = J.art.CHARS[i]; return d.locked && !J.data.justinoUnlocked(); },
  cell(i) { return { x: 6 + (i % 6) * 26, y: 34 + Math.floor(i / 6) * 56, w: 25, h: 52 }; },
  choose() {
    if (this.locked(this.sel)) { J.audio.sfx('error'); this.msgT = 120; return; }
    J.data.profile.char = J.art.CHARS[this.sel].id; J.data.saveProfile(); J.data.saveProgress();
    J.audio.sfx('confirm'); J.go('missao');
  },
  update() {
    const n = J.art.CHARS.length; let s = this.sel;
    const row = Math.floor(s / 6), rowLen = Math.min(6, n - row * 6);
    if (J.pressed.left) s = row * 6 + ((s % 6) + rowLen - 1) % rowLen;
    if (J.pressed.right) s = row * 6 + ((s % 6) + 1) % rowLen;
    if (J.pressed.up || J.pressed.down) s = (s + 6) % 12;
    s = Math.min(s, n - 1);
    if (s !== this.sel) { this.sel = s; J.audio.sfx('cursor'); }
    if (this.msgT) this.msgT--;
    for (let i = 0; i < n; i++) if (J.hit(this.cell(i))) {
      if (i === this.sel && !J.isTouch) { this.choose(); return; }
      this.sel = i; J.audio.sfx('cursor');
    }
    if (J.hit(this.ok) || J.pressed.confirm) { this.choose(); return; }
    if (J.hit(this.back) || J.pressed.back) { J.audio.sfx('cursor'); J.go('cadastro'); }
  },
  draw(c) {
    const ART = J.art, list = ART.CHARS, cape = J.data.hasCape();
    // fundo listrado azul (cards da equipe)
    J.rect(0, 0, J.W, J.H, '#0f1d5a');
    for (let i = -4; i < 24; i++) { c.fillStyle = i % 2 ? '#13246a' : '#0f1d5a'; c.beginPath(); c.moveTo(i * 20 + (J.frame * 0.2) % 40, 0); c.lineTo(i * 20 + 10 + (J.frame * 0.2) % 40, 0); c.lineTo(i * 20 - 50 + (J.frame * 0.2) % 40, 180); c.lineTo(i * 20 - 60 + (J.frame * 0.2) % 40, 180); c.fill(); }
    J.rect(0, 0, J.W, 26, '#e8243c'); J.rect(0, 26, J.W, 2, '#fff');
    J.text('ESCOLHA SEU PERSONAGEM', 148, 6, { align: 'center', scale: 2, color: '#fff', shadow: '#7a0a18' });
    list.forEach((d, i) => {
      const r = this.cell(i), on = i === this.sel, lk = this.locked(i);
      const border = on ? (J.blink(16) ? '#ffe14d' : '#fff') : '#6a7ab8';
      J.rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, border);
      J.rect(r.x, r.y, r.w, r.h, on ? '#2a48b8' : '#1b2f7a');
      J.rect(r.x, r.y + r.h - 12, r.w, 12, '#0a1440');
      if (lk) {
        ART.drawChar(c, d.id + '_s', r.x + 4, r.y + 8, { frame: 0 });
        J.text('?', r.x + r.w / 2, r.y + 18, { align: 'center', color: '#ffe14d', scale: 1 });
      } else ART.drawChar(c, d.id, r.x + 4, r.y + 8, { frame: on ? 5 + ((J.frame >> 3) & 1) : 0, cape: cape && !d.donkey, speed: 0 });
      const first = d.name.split(' ')[0];
      J.text(first.length > 4 ? first.slice(0, 4) : first, r.x + r.w / 2, r.y + r.h - 9, { align: 'center', color: on ? '#ffe14d' : '#c8d0ff' });
    });
    // destaque grande
    const d = list[this.sel], lk = this.locked(this.sel);
    J.rect(166, 34, 146, 120, '#0a1440'); J.rect(166, 34, 146, 1, '#6a7ab8');
    c.fillStyle = 'rgba(255,225,77,0.15)'; c.beginPath(); c.arc(239, 104, 44, 0, 7); c.fill();
    if (lk) {
      ART.drawChar(c, d.id + '_s', 207, 48, { scale: 4 });
      J.text('BLOQUEADO', 239, 140, { align: 'center', color: '#ff6060' });
    } else {
      const bob = Math.abs(Math.sin(J.frame * 0.12)) * 6;
      ART.drawChar(c, d.id, 207, 48 - bob * 0.6, { scale: 4, frame: 5 + ((J.frame >> 4) & 1), cape: cape && !d.donkey, speed: 0 });
      J.rect(219, 141, 40, 3, 'rgba(0,0,0,0.4)');
    }
    J.text(lk ? '???' : d.name, 239, 145, { align: 'center', color: '#fff', shadow: true });
    J.text(lk ? 'SALVE O JUSTINO PARA LIBERAR' : d.role, 239, 37, { align: 'center', color: '#ffe14d' });
    if (this.msgT && J.blink(12)) J.text('COMPLETE A MISSÃO 1 PARA LIBERAR O JUSTINO!', 160, 30, { align: 'center', color: '#ff6060', shadow: true });
    J.drawButton(this.ok, true); J.drawButton(this.back, false);
  }
};
