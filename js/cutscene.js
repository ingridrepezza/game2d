// =============================================================
// JUSTICE — cenas de história: vídeo + caixas de texto letra a letra
// =============================================================
J.Cutscene = class {
  // steps: [{video:'cutVid'} | {lines:[...], bg:fn(ctx)}]
  constructor(steps, onDone) { this.steps = steps; this.i = -1; this.onDone = onDone; this.done = false; this.next(); }
  next() {
    this.hideVideo();
    this.i++;
    if (this.i >= this.steps.length) { this.done = true; this.onDone && this.onDone(); return; }
    const s = this.steps[this.i];
    this.line = 0; this.chars = 0; this.t = 0;
    if (s.video) {
      const v = this.vid = document.getElementById(s.video);
      v.muted = J.settings.muted; v.dataset.sound = '1';
      v.currentTime = 0; v.style.display = 'block'; this.ended = false;
      v.onended = () => { this.ended = true; };
      J.audio.stopMusic();
      const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => { this.ended = true; }); });
    } else if (s.music) J.audio.music(s.music);
  }
  hideVideo() { if (this.vid) { this.vid.pause(); this.vid.style.display = 'none'; this.vid = null; } }
  skipRect() { return { x: 252, y: 160, w: 64, h: 16 }; }
  update() {
    if (this.done) return;
    this.t++;
    if (J.hit(this.skipRect()) || J.pressed.back) { J.audio.sfx('confirm'); this.i = this.steps.length; this.hideVideo(); this.done = true; this.onDone && this.onDone(); return; }
    const s = this.steps[this.i];
    if (s.video) { if (this.ended || (this.t > 30 && (J.pressed.confirm))) this.next(); return; }
    const txt = J.tr(s.lines[this.line]);
    const adv = J.pressed.confirm || J.pressed.jump || J.taps.length > 0;
    J.taps = [];
    if (this.chars < txt.length) {
      const before = Math.floor(this.chars);
      this.chars += 0.7;
      if (Math.floor(this.chars) !== before && txt[before] !== ' ' && before % 2 === 0) J.audio.sfx('blip');
      if (adv && this.t > 8) this.chars = txt.length;
    } else if (adv) {
      J.audio.sfx('cursor');
      this.line++; this.chars = 0; this.t = 0;
      if (this.line >= s.lines.length) this.next();
    }
  }
  draw(c) {
    if (this.done) return;
    const s = this.steps[this.i];
    if (s.video) { c.clearRect(0, 0, J.W, J.H); }
    else {
      if (s.bg) s.bg(c, this.t); else J.rect(0, 0, J.W, J.H, '#000');
      const txt = J.tr(s.lines[this.line] || '');
      J.box(8, 122, 304, 50, '#14183a', '#fff');
      if (s.who) { J.box(14, 114, J.textWidth(s.who) + 10, 13, '#e8243c', '#fff'); J.text(s.who, 19, 117, { color: '#fff' }); }
      const lines = J.wrap(txt.slice(0, Math.floor(this.chars)), 48);
      const full = J.wrap(txt, 48);
      // mantém quebras estáveis enquanto digita
      let shown = Math.floor(this.chars), y = 132;
      for (const ln of full) { const part = ln.slice(0, Math.max(0, shown)); J.text(part, 18, y, { color: '#fff' }); shown -= ln.length + 1; y += 11; }
      if (this.chars >= txt.length && J.blink(30)) J.text('▼', 296, 160, { color: '#ffe14d' });
      void lines;
    }
    const r = this.skipRect();
    J.box(r.x, r.y, r.w, r.h, 'rgba(20,24,58,0.85)', '#fff');
    J.text('PULAR ►', r.x + r.w / 2, r.y + 5, { align: 'center' });
  }
};
