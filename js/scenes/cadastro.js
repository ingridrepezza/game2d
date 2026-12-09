// =============================================================
// TELA: CADASTRO — nome e equipe
// =============================================================
J.scenes.cadastro = {
  enter() {
    const D = J.data;
    this.form = document.getElementById('form');
    this.nm = document.getElementById('fName'); this.tm = document.getElementById('fTeam');
    this.nm.value = D.profile.name || ''; this.tm.value = D.profile.team || '';
    this.form.style.display = 'block';
    this.err = ''; this.errT = 0;
    this.btn = { x: 110, y: 138, w: 100, h: 20, label: 'CONFIRMAR' };
    this.back = { x: 8, y: 158, w: 56, h: 16, label: 'VOLTAR' };
    this.focus = () => { J.typing = true; };
    this.blur = () => { J.typing = false; };
    for (const el of [this.nm, this.tm]) { el.addEventListener('focus', this.focus); el.addEventListener('blur', this.blur); }
    if (!J.isTouch) setTimeout(() => (this.nm.value ? this.tm : this.nm).focus(), 400);
    J.audio.music('menu');
  },
  exit() {
    this.form.style.display = 'none'; J.typing = false;
    for (const el of [this.nm, this.tm]) { el.removeEventListener('focus', this.focus); el.removeEventListener('blur', this.blur); el.blur(); }
  },
  confirm() {
    const D = J.data;
    const n = D.clean(this.nm.value, 12), t = D.clean(this.tm.value, 15);
    if (!n && !t) this.err = 'DIGITE SEU NOME E SUA EQUIPE!';
    else if (!n) this.err = 'DIGITE SEU NOME!';
    else if (!t) this.err = 'DIGITE SUA EQUIPE!';
    else {
      D.profile.name = n; D.profile.team = t; D.saveProfile();
      D.syncCape(); D.subscribe();
      J.audio.sfx('confirm'); J.go('personagem'); return;
    }
    this.errT = 120; J.audio.sfx('error');
  },
  update() {
    if (this.errT) this.errT--;
    if (J.pressed.confirm) {
      if (document.activeElement === this.nm && !this.tm.value) { this.tm.focus(); return; }
      this.confirm(); return;
    }
    if (J.hit(this.btn)) { this.confirm(); return; }
    if (J.hit(this.back) || (J.pressed.back && !J.typing)) { J.audio.sfx('cursor'); J.go('intro'); return; }
    if (J.pressed.back && J.typing) document.activeElement.blur();
    // tocar no campo desenhado também abre o teclado
    if (J.hit({ x: 100, y: 52, w: 160, h: 20 })) this.nm.focus();
    if (J.hit({ x: 100, y: 90, w: 160, h: 20 })) this.tm.focus();
  },
  draw(c) {
    J.art.drawSky(c, 'menu');
    for (let i = 0; i < 4; i++) J.art.cloud(c, ((i * 100 - J.frame * 0.15) % 400 + 400) % 400 - 50, 20 + (i % 2) * 30 + i * 6, 1);
    J.rect(0, 150, J.W, 30, '#3fb57a'); J.rect(0, 150, J.W, 2, '#7af0a0');
    J.box(24, 26, 272, 104, 'rgba(20,24,58,0.92)', '#fff');
    J.text('QUEM VAI JOGAR?', 160, 8, { align: 'center', scale: 2, color: '#ffe14d', shadow: '#b0182c' });
    J.text('NOME', 92, 57, { align: 'right', color: '#fff' });
    J.text('(ATÉ 12)', 92, 67, { align: 'right', color: '#8a94c8' });
    J.text('EQUIPE', 92, 95, { align: 'right', color: '#fff' });
    J.text('(ATÉ 15)', 92, 105, { align: 'right', color: '#8a94c8' });
    // molduras dos campos (os campos reais são HTML por cima)
    for (const y of [52, 90]) { J.rect(99, y - 1, 162, 20, '#fff'); J.rect(100, y, 160, 18, '#0a0c20'); }
    if (this.errT > 0 && (this.errT > 30 || J.blink(10))) J.text(this.err, 160, 118, { align: 'center', color: '#ff4d5e', shadow: true });
    J.drawButton(this.btn, true);
    J.drawButton(this.back, false);
  }
};
