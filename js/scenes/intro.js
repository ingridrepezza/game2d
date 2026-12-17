// =============================================================
// TELA: INTRO — vídeo de abertura em loop + "PLAY" + carregamento
// =============================================================
J.scenes.intro = {
  enter() {
    this.vid = document.getElementById('introVid');
    this.vid.style.display = 'block';
    this.vid.muted = true; this.vid.loop = true;
    const p = this.vid.play(); if (p && p.catch) p.catch(() => { });
    this.t = 0; this.loaded = 0; this.ready = false;
    this.play = { x: 112, y: 146, w: 96, h: 22 };
  },
  exit() { this.vid.pause(); this.vid.style.display = 'none'; },
  update() {
    this.t++;
    // progresso real: quanto do vídeo já chegou + arte pronta
    let frac = 0;
    try { const v = this.vid; if (v.buffered.length && v.duration) frac = v.buffered.end(v.buffered.length - 1) / v.duration; } catch (e) { }
    if (this.vid.readyState >= 3) frac = Math.max(frac, 1);
    const target = Math.max(frac, Math.min(1, this.t / 300));
    this.loaded += (target - this.loaded) * 0.15;
    if (this.loaded > 0.985) this.ready = true;
    J.lang.pos = { x: 4, y: 3 };
    if (J.lang.updateButtons()) return; // PT / EN / ES
    if (!this.ready) { J.taps = []; return; }
    if (J.pressed.confirm || J.pressed.jump || J.taps.length) {
      J.audio.unlock(); J.audio.sfx('confirm'); J.audio.music('menu');
      J.go('cadastro');
    }
  },
  draw(c) {
    c.clearRect(0, 0, J.W, J.H);
    if (!this.ready) {
      J.rect(0, 0, J.W, J.H, 'rgba(0,0,0,0.85)');
      J.text('CARREGANDO...', 160, 78, { align: 'center', color: '#fff', shadow: true });
      J.rect(80, 92, 160, 12, '#fff'); J.rect(81, 93, 158, 10, '#000');
      const n = Math.floor(this.loaded * 19);
      for (let i = 0; i < n; i++) J.rect(83 + i * 8, 95, 6, 6, i % 2 ? '#e8243c' : '#3a7bd5');
      J.text(Math.floor(this.loaded * 100) + '%', 160, 110, { align: 'center', color: '#ffe14d' });
      return;
    }
    if (J.blink(40)) {
      const b = this.play;
      J.box(b.x, b.y, b.w, b.h, '#e8243c', '#fff');
      J.text('PLAY', 160, b.y + 5, { align: 'center', scale: 2, color: '#fff', shadow: '#7a0a18' });
    }
    J.lang.pos = { x: 4, y: 3 }; J.lang.drawButtons();
    J.text(J.isTouch ? 'TOQUE PARA COMEÇAR' : 'APERTE ENTER', 160, 172, { align: 'center', color: '#fff', shadow: true });
  }
};
