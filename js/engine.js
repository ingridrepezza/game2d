// =============================================================
// JUSTICE — motor base: canvas 320x180, entrada, fonte, cenas
// =============================================================
const J = window.J = {};
J.W = 320; J.H = 180;
J.frame = 0;

// ---------- canvas e escala ----------
J.stage = document.getElementById('stage');
J.canvas = document.getElementById('game');
J.ctx = J.canvas.getContext('2d');
J.canvas.width = J.W; J.canvas.height = J.H;
J.ctx.imageSmoothingEnabled = false;

J.resize = function () {
  const vw = window.innerWidth, vh = window.innerHeight;
  let w = vw, h = vw * 9 / 16;
  if (h > vh) { h = vh; w = vh * 16 / 9; }
  // escala inteira quando cabe bem (pixels mais nítidos)
  const k = Math.floor(w / J.W);
  if (k >= 2 && J.W * k > w * 0.9) { w = J.W * k; h = J.H * k; }
  J.stage.style.width = w + 'px'; J.stage.style.height = h + 'px';
  J.stage.style.setProperty('--px', (w / 320) + 'px'); // 1 pixel do jogo
  J.scale = w / J.W;
  const portrait = vh > vw && J.isTouch;
  document.getElementById('rotate').classList.toggle('show', portrait);
};
J.isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || matchMedia('(pointer:coarse)').matches;
window.addEventListener('resize', J.resize);
window.addEventListener('orientationchange', () => setTimeout(J.resize, 200));

// ---------- armazenamento local seguro ----------
J.store = {
  get(k, d) { try { const v = localStorage.getItem('justice_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('justice_' + k, JSON.stringify(v)); } catch (e) { } }
};
J.settings = Object.assign({ muted: false, crt: true }, J.store.get('settings', {}));
J.saveSettings = () => { J.store.set('settings', J.settings); J.applyCRT(); };
J.applyCRT = () => document.getElementById('crt').classList.toggle('off', !J.settings.crt);

// ---------- entrada ----------
const KEYMAP = {
  ArrowLeft: ['left'], KeyA: ['left'], ArrowRight: ['right'], KeyD: ['right'],
  ArrowUp: ['up', 'jump'], KeyW: ['up', 'jump'], ArrowDown: ['down'], KeyS: ['down'],
  Space: ['jump', 'action'], Enter: ['confirm', 'action'], NumpadEnter: ['confirm', 'action'], KeyJ: ['action'], KeyK: ['action'],
  Escape: ['back', 'pause'], KeyP: ['pause']
};
J.held = {}; J.pressed = {}; J.taps = []; J.pointers = {};
J.typing = false; // quando um campo de texto está ativo
window.addEventListener('keydown', e => {
  if (J.typing && e.code !== 'Enter' && e.code !== 'NumpadEnter' && e.code !== 'Escape') return;
  const acts = KEYMAP[e.code]; if (!acts) return;
  e.preventDefault();
  J.audio && J.audio.unlock();
  for (const a of acts) { if (!J.held[a]) J.pressed[a] = true; J.held[a] = true; }
});
window.addEventListener('keyup', e => {
  const acts = KEYMAP[e.code]; if (!acts) return;
  for (const a of acts) J.held[a] = false;
});
window.addEventListener('blur', () => { J.held = {}; J.touchHeld = {}; });

J.toGame = function (e) {
  const r = J.canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * J.W, y: (e.clientY - r.top) / r.height * J.H };
};
// botões virtuais (missões)
J.touchHeld = {};
J.touchButtons = [
  { act: 'left', x: 30, y: 152, r: 17 },
  { act: 'right', x: 72, y: 152, r: 17 },
  { act: 'jump', x: 290, y: 150, r: 20 },
  { act: 'down', x: 51, y: 120, r: 12 }
];
J.showTouch = false;
J.touchMode = 'lr'; // 'lr' = esquerda/direita + pulo | 'pad' = direcional 4 lados + lançar
J.padCenter = { x: 46, y: 140 };
function touchButtonAt(p) {
  if (!J.showTouch) return null;
  if (J.touchMode === 'pad') {
    if (p.x < 110 && p.y > 88) {
      const dx = p.x - J.padCenter.x, dy = p.y - J.padCenter.y, acts = [];
      if (dx < -7) acts.push('left'); if (dx > 7) acts.push('right');
      if (dy < -7) acts.push('up'); if (dy > 7) acts.push('down');
      return acts;
    }
    if (p.y > 105 && p.x > 245) return ['action'];
    return null;
  }
  if (J.touchPower && Math.hypot(p.x - 248, p.y - 132) < 18) return ['action'];
  for (const b of J.touchButtons) if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 6) return [b.act];
  if (p.y > 110 && p.x < 100) return [p.x < 51 ? 'left' : 'right'];
  if (p.y > 110 && p.x > 250) return ['jump'];
  return null;
}
function recomputeTouch() {
  const prev = J.touchHeld; J.touchHeld = {};
  for (const id in J.pointers) { const a = J.pointers[id].btn; if (a) for (const k of a) J.touchHeld[k] = true; }
  for (const a in J.touchHeld) if (!prev[a]) J.pressed[a] = true;
}
// ---------- tela cheia (celular) ----------
J.fsSupported = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
J.isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
J.enterFull = function () {
  if (!J.fsSupported || J.isFull()) return;
  const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!rq) return;
  const lock = () => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } setTimeout(J.resize, 250); };
  try { const pr = rq.call(el, { navigationUI: 'hide' }); if (pr && pr.then) pr.then(lock).catch(() => { J.fsRefused = true; }); else lock(); }
  catch (e) { J.fsRefused = true; }
};
J.exitFull = function () { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { } };
J.fsBtnRect = () => ({ x: J.scene && J.scene.pausable ? 267 : 285, y: 2, w: 15, h: 13 });
J.showFsBtn = () => J.isTouch && J.fsSupported && !J.fsRefused;
document.addEventListener('fullscreenchange', () => setTimeout(J.resize, 100));
document.addEventListener('webkitfullscreenchange', () => setTimeout(J.resize, 100));

J.canvas.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (e.pointerType === 'touch') J.isTouch = true;
  J.audio && J.audio.unlock();
  const p = J.toGame(e);
  // botão de tela cheia (precisa rodar dentro do toque)
  const fr = J.fsBtnRect();
  if (J.showFsBtn() && p.x >= fr.x - 2 && p.x < fr.x + fr.w + 2 && p.y < fr.y + fr.h + 4) { J.isFull() ? J.exitFull() : J.enterFull(); return; }
  // primeiro toque no PLAY já coloca em tela cheia
  if (J.isTouch && !J.fsAsked && J.sceneName === 'intro') { J.fsAsked = true; J.enterFull(); }
  const btn = touchButtonAt(p);
  J.pointers[e.pointerId] = { btn };
  if (btn) recomputeTouch(); else J.taps.push(p);
  try { J.canvas.setPointerCapture(e.pointerId); } catch (_) { }
});
J.canvas.addEventListener('pointermove', e => {
  const ptr = J.pointers[e.pointerId]; if (!ptr || !ptr.btn) return;
  const b = touchButtonAt(J.toGame(e));
  if (String(b) !== String(ptr.btn)) { ptr.btn = b; recomputeTouch(); }
});
const endPtr = e => { if (J.pointers[e.pointerId]) { delete J.pointers[e.pointerId]; recomputeTouch(); } };
J.canvas.addEventListener('pointerup', endPtr);
J.canvas.addEventListener('pointercancel', endPtr);
J.canvas.addEventListener('contextmenu', e => e.preventDefault());

J.isDown = a => !!(J.held[a] || J.touchHeld[a]);
J.hit = (r) => { // toque/clique dentro de um retângulo {x,y,w,h}
  for (let i = 0; i < J.taps.length; i++) {
    const t = J.taps[i];
    if (t.x >= r.x && t.x < r.x + r.w && t.y >= r.y && t.y < r.y + r.h) { J.taps.splice(i, 1); return true; }
  }
  return false;
};

// ---------- fonte pixelada 5x7 ----------
const G = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '01110 00100 00100 00100 00100 00100 01110', J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 10101 01010', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110',
  2: '01110 10001 00001 00010 00100 01000 11111', 3: '11111 00010 00100 00010 00001 10001 01110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
  ' ': '00000 00000 00000 00000 00000 00000 00000', '.': '00000 00000 00000 00000 00000 01100 01100',
  ',': '00000 00000 00000 00000 01100 00100 01000', '!': '00100 00100 00100 00100 00100 00000 00100',
  '?': '01110 10001 00001 00010 00100 00000 00100', ':': '00000 01100 01100 00000 01100 01100 00000',
  '-': '00000 00000 00000 11111 00000 00000 00000', '+': '00000 00100 00100 11111 00100 00100 00000',
  'x': '00000 00000 10001 01010 00100 01010 10001', '/': '00001 00010 00010 00100 01000 01000 10000',
  "'": '00100 00100 01000 00000 00000 00000 00000', '"': '01010 01010 00000 00000 00000 00000 00000',
  '(': '00010 00100 01000 01000 01000 00100 00010', ')': '01000 00100 00010 00010 00010 00100 01000',
  '#': '01010 01010 11111 01010 11111 01010 01010', '%': '11001 11010 00010 00100 01000 01011 10011',
  '>': '01000 00100 00010 00001 00010 00100 01000', '<': '00010 00100 01000 10000 01000 00100 00010',
  '=': '00000 00000 11111 00000 11111 00000 00000', '_': '00000 00000 00000 00000 00000 00000 11111',
  '►': '10000 11000 11100 11110 11100 11000 10000', '◄': '00001 00011 00111 01111 00111 00011 00001',
  '▲': '00000 00100 01110 11111 00000 00000 00000', '▼': '00000 00000 11111 01110 00100 00000 00000',
  '♥': '00000 01010 11111 11111 01110 00100 00000', '★': '00100 00100 11111 01110 01010 10001 00000',
  '@': '01110 10001 10111 10101 10111 10000 01110', '&': '01100 10010 10100 01000 10101 10010 01101'
};
const ACC = { // acentos: [letra base, tipo]
  'Á': ['A', 'a'], 'À': ['A', 'g'], 'Â': ['A', 'c'], 'Ã': ['A', 't'], 'É': ['E', 'a'], 'Ê': ['E', 'c'],
  'Í': ['I', 'a'], 'Ó': ['O', 'a'], 'Ô': ['O', 'c'], 'Õ': ['O', 't'], 'Ú': ['U', 'a'], 'Ü': ['U', 'u'],
  'Ç': ['C', 'z'], 'Ñ': ['N', 't'], 'È': ['E', 'g'], 'Ò': ['O', 'g'], 'Ì': ['I', 'g'], 'Ù': ['U', 'g']
};
const ACCROWS = { a: ['00010', '00100'], g: ['01000', '00100'], c: ['00100', '01010'], t: ['01101', '10110'], u: ['01010', '00000'] };
J.fontAtlas = {}; // cor -> canvas
const GLYPHS = Object.keys(G).concat(Object.keys(ACC));
function buildAtlas(color) {
  const c = document.createElement('canvas'); c.width = GLYPHS.length * 6; c.height = 10;
  const x = c.getContext('2d'); x.fillStyle = color;
  GLYPHS.forEach((ch, i) => {
    let base = ch, acc = null;
    if (ACC[ch]) { base = ACC[ch][0]; acc = ACC[ch][1]; }
    const rows = G[base].split(' ');
    rows.forEach((r, y) => { for (let k = 0; k < 5; k++) if (r[k] === '1') x.fillRect(i * 6 + k, y + 2, 1, 1); });
    if (acc === 'z') x.fillRect(i * 6 + 2, 9, 1, 1);
    else if (acc) ACCROWS[acc].forEach((r, y) => { for (let k = 0; k < 5; k++) if (r[k] === '1') x.fillRect(i * 6 + k, y, 1, 1); });
  });
  return c;
}
const GIDX = {}; GLYPHS.forEach((g, i) => GIDX[g] = i);
J.textWidth = (s, sc = 1) => (J.tr ? J.tr(String(s)) : String(s)).length * 6 * sc - sc;
// desenha texto. opts: {color, scale, align:'left'|'center'|'right', shadow}
J.text = function (s, x, y, opts = {}) {
  s = J.tr ? J.tr(String(s)) : String(s); // tradução (js/idiomas.js)
  const sc = opts.scale || 1, color = opts.color || '#fff';
  s = s.replace(/[a-wyzà-ÿ]/g, c => c.toUpperCase()).replace(/—/g, '-');
  const w = J.textWidth(s, sc);
  if (opts.align === 'center') x -= Math.floor(w / 2);
  else if (opts.align === 'right') x -= w;
  x = Math.round(x); y = Math.round(y);
  if (opts.shadow !== false && opts.shadow !== undefined) {
    J.text(s, x + sc, y + sc, { color: opts.shadow === true ? '#000' : opts.shadow, scale: sc });
  }
  if (opts.outline) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]])
      J.text(s, x + dx * sc, y + dy * sc, { color: opts.outline, scale: sc });
  }
  let atlas = J.fontAtlas[color]; if (!atlas) atlas = J.fontAtlas[color] = buildAtlas(color);
  const ctx = J.ctx;
  for (let i = 0; i < s.length; i++) {
    const gi = GIDX[s[i]]; if (gi === undefined) continue;
    ctx.drawImage(atlas, gi * 6, 0, 6, 10, x + i * 6 * sc, y - 2 * sc, 6 * sc, 10 * sc);
  }
  return w;
};
// quebra texto em linhas por largura em caracteres
J.wrap = function (s, maxChars) {
  const words = String(s).split(' '); const lines = []; let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxChars) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
};

// ---------- utilidades de desenho ----------
J.rect = (x, y, w, h, c) => { J.ctx.fillStyle = c; J.ctx.fillRect(Math.round(x), Math.round(y), w, h); };
J.box = function (x, y, w, h, fill = '#14183a', border = '#fff', shade = '#000') {
  J.rect(x + 2, y + 2, w, h, shade);
  J.rect(x, y, w, h, border);
  J.rect(x + 1, y + 1, w - 2, h - 2, '#000');
  J.rect(x + 2, y + 2, w - 4, h - 4, fill);
};
J.blink = (period = 30) => (J.frame % period) < period * 0.6;
// botão pixelado
J.drawButton = function (b, focused) {
  const f = focused ? '#e8243c' : '#1b2f7a';
  J.box(b.x, b.y, b.w, b.h, f, focused && J.blink(20) ? '#ffe14d' : '#fff');
  J.text(b.label, b.x + b.w / 2, b.y + Math.floor(b.h / 2) - 3, { align: 'center', color: '#fff', shadow: true });
};
J.makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
J.rnd = (a, b) => a + Math.random() * (b - a);
J.irnd = (a, b) => Math.floor(J.rnd(a, b + 1));
J.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
J.fmtTime = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// ---------- cenas e transições ----------
J.scenes = {};
J.scene = null; J.sceneName = '';
J.trans = null; // {t, dir, next, params}
J.go = function (name, params = {}) {
  if (J.trans) return;
  J.trans = { t: 0, phase: 'out', name, params };
};
J.switchNow = function (name, params = {}) {
  if (J.scene && J.scene.exit) J.scene.exit();
  J.paused = false;
  J.scene = J.scenes[name]; J.sceneName = name;
  J.showTouch = false; J.touchMode = 'lr'; J.touchPower = false;
  J.taps = []; J.pressed = {};
  if (J.scene.enter) J.scene.enter(params);
};

// ---------- pausa (global durante missões) ----------
J.paused = false; J.pauseSel = 0;
J.pauseItems = () => ['CONTINUAR', 'RECOMEÇAR MISSÃO', 'SOM: ' + (J.settings.muted ? 'DESLIGADO' : 'LIGADO'),
  'EFEITO TV ANTIGA: ' + (J.settings.crt ? 'LIGADO' : 'DESLIGADO'), 'IDIOMA: ' + (J.lang ? J.lang.names[J.lang.cur] : 'PORTUGUÊS'), 'SAIR PARA O MENU'];
J.pauseRect = i => ({ x: 70, y: 50 + i * 18, w: 180, h: 15 });
function updatePause() {
  const items = J.pauseItems();
  if (J.pressed.up) { J.pauseSel = (J.pauseSel + items.length - 1) % items.length; J.audio.sfx('cursor'); }
  if (J.pressed.down) { J.pauseSel = (J.pauseSel + 1) % items.length; J.audio.sfx('cursor'); }
  let act = -1;
  for (let i = 0; i < items.length; i++) if (J.hit(J.pauseRect(i))) { J.pauseSel = i; act = i; }
  if (J.pressed.confirm || J.pressed.jump && !J.held.up) act = J.pauseSel;
  if (J.pressed.pause || J.pressed.back) { J.paused = false; J.audio.resumeMusic(); return; }
  if (act < 0) return;
  J.audio.sfx('confirm');
  if (act === 0) { J.paused = false; J.audio.resumeMusic(); }
  else if (act === 1) { J.paused = false; J.audio.resumeMusic(); J.go(J.sceneName, J.scene.params); }
  else if (act === 2) { J.audio.setMuted(!J.settings.muted); }
  else if (act === 3) { J.settings.crt = !J.settings.crt; J.saveSettings(); }
  else if (act === 4) { J.lang && J.lang.next(); }
  else if (act === 5) { J.paused = false; J.go('missao'); }
}
function drawPause() {
  J.ctx.fillStyle = 'rgba(0,0,12,0.72)'; J.ctx.fillRect(0, 0, J.W, J.H);
  J.text('PAUSA', 160, 22, { align: 'center', scale: 2, color: '#ffe14d', shadow: '#b0182c' });
  J.pauseItems().forEach((s, i) => {
    const r = J.pauseRect(i), on = i === J.pauseSel;
    if (on) J.box(r.x, r.y, r.w, r.h, '#e8243c', '#fff');
    J.text(s, 160, r.y + 4, { align: 'center', color: on ? '#fff' : '#c8d0ff', shadow: true });
    if (on && J.blink(24)) J.text('►', r.x - 10, r.y + 4, { color: '#ffe14d' });
  });
}

// ---------- botões fixos: som e pausa ----------
J.soundBtn = { x: 303, y: 2, w: 15, h: 13 };
J.pauseBtn = { x: 285, y: 2, w: 15, h: 13 };
function drawCornerButtons() {
  const b = J.soundBtn;
  J.rect(b.x, b.y, b.w, b.h, 'rgba(0,0,0,0.55)');
  const c = J.ctx; c.fillStyle = '#fff';
  c.fillRect(b.x + 3, b.y + 5, 2, 3); c.fillRect(b.x + 5, b.y + 4, 1, 5); c.fillRect(b.x + 6, b.y + 3, 1, 7);
  if (J.settings.muted) { c.fillStyle = '#ff4d5e'; for (let i = 0; i < 5; i++) { c.fillRect(b.x + 8 + i, b.y + 4 + i, 1, 1); c.fillRect(b.x + 12 - i, b.y + 4 + i, 1, 1); } }
  else { c.fillRect(b.x + 9, b.y + 5, 1, 3); c.fillRect(b.x + 11, b.y + 3, 1, 7); }
  if (J.showFsBtn()) { // ícone de tela cheia
    const f = J.fsBtnRect(), full = J.isFull();
    J.rect(f.x, f.y, f.w, f.h, 'rgba(0,0,0,0.55)'); c.fillStyle = '#fff';
    const L = (x, y, dx, dy) => { c.fillRect(f.x + x, f.y + y, 3 * dx || 1, 1); c.fillRect(f.x + x, f.y + y, 1, 3 * dy || 1); };
    if (!full) { c.fillRect(f.x + 3, f.y + 2, 3, 1); c.fillRect(f.x + 3, f.y + 2, 1, 3); c.fillRect(f.x + 9, f.y + 2, 3, 1); c.fillRect(f.x + 11, f.y + 2, 1, 3); c.fillRect(f.x + 3, f.y + 10, 3, 1); c.fillRect(f.x + 3, f.y + 8, 1, 3); c.fillRect(f.x + 9, f.y + 10, 3, 1); c.fillRect(f.x + 11, f.y + 8, 1, 3); }
    else { c.fillRect(f.x + 3, f.y + 4, 3, 1); c.fillRect(f.x + 5, f.y + 2, 1, 3); c.fillRect(f.x + 9, f.y + 4, 3, 1); c.fillRect(f.x + 9, f.y + 2, 1, 3); c.fillRect(f.x + 3, f.y + 8, 3, 1); c.fillRect(f.x + 5, f.y + 8, 1, 3); c.fillRect(f.x + 9, f.y + 8, 3, 1); c.fillRect(f.x + 9, f.y + 8, 1, 3); }
    void L;
  }
  if (J.scene && J.scene.pausable) {
    const p = J.pauseBtn;
    J.rect(p.x, p.y, p.w, p.h, 'rgba(0,0,0,0.55)');
    J.rect(p.x + 4, p.y + 3, 2, 7, '#fff'); J.rect(p.x + 9, p.y + 3, 2, 7, '#fff');
  }
}
function drawTouch() {
  const c = J.ctx;
  const disc = (x, y, r, on, label) => {
    c.globalAlpha = on ? 0.6 : 0.36;
    c.fillStyle = '#14183a'; c.beginPath(); c.arc(x, y, r + 1, 0, 6.3); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r - 1, 0, 6.3); c.fill();
    c.globalAlpha = on ? 0.95 : 0.65;
    J.text(label, x, y - 3, { align: 'center', color: '#14183a' });
  };
  if (J.touchMode === 'pad') {
    const P = J.padCenter, H = J.touchHeld;
    c.globalAlpha = 0.22; c.fillStyle = '#fff'; c.beginPath(); c.arc(P.x, P.y, 34, 0, 6.3); c.fill();
    disc(P.x - 22, P.y, 12, H.left, '◄'); disc(P.x + 22, P.y, 12, H.right, '►');
    disc(P.x, P.y - 22, 12, H.up, '▲'); disc(P.x, P.y + 22, 12, H.down, '▼');
    disc(288, 146, 22, H.action, 'LANÇAR');
  } else {
    for (const b of J.touchButtons) disc(b.x, b.y, b.r, J.touchHeld[b.act], b.act === 'left' ? '◄' : b.act === 'right' ? '►' : b.act === 'down' ? '▼' : 'PULO');
    if (J.touchPower) disc(248, 132, 14, J.touchHeld.action, 'PODER');
  }
  c.globalAlpha = 1;
}

// ---------- laço principal (60 quadros fixos) ----------
let last = performance.now(), acc = 0;
const STEP = 1000 / 60;
// ---------- controles (gamepad, ex.: Logitech F310 no modo X) ----------
// Como no FTC: START + A define o P1 (pilota) e START + B define o P2 (mecanismo).
J.pads = { p1: null, p2: null, blocked: false, connected: 0 };
const padPrev = {};
function padRead(gp) {
  const std = gp.mapping === 'standard';
  const btn = i => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
  // padrão (modo X): A0 B1 X2 Y3 START9 | modo D (DirectInput): X0 A1 B2 Y3 START9
  const b = std ? { a: btn(0), b: btn(1), y: btn(3), start: btn(9) } : { a: btn(1), b: btn(2), y: btn(3), start: btn(9) };
  const ax = i => { const v = gp.axes[i] || 0; return Math.abs(v) < 0.15 ? 0 : v; };
  b.lx = ax(0); b.ly = ax(1); b.rx = ax(2); b.ry = ax(std ? 3 : 5);
  return b;
}
J.pollPads = function () {
  let list;
  try { list = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { J.pads.blocked = true; return; }
  J.pads.connected = 0;
  const st = {};
  for (const gp of list || []) {
    if (!gp || !gp.connected) continue;
    J.pads.connected++;
    const b = padRead(gp), pv = padPrev[gp.index] || {};
    b.yEdge = b.y && !pv.y; b.aEdge = b.a && !pv.a; b.bEdge = b.b && !pv.b;
    if (b.start && b.aEdge) { J.pads.p1 = gp.index; J.audio && J.audio.sfx('confirm'); J.pads.msg = { t: 120, text: 'CONTROLE ' + (gp.index + 1) + ' = P1 (PILOTO)' }; }
    if (b.start && b.bEdge) { J.pads.p2 = gp.index; J.audio && J.audio.sfx('confirm'); J.pads.msg = { t: 120, text: 'CONTROLE ' + (gp.index + 1) + ' = P2 (MECANISMO)' }; }
    padPrev[gp.index] = b; st[gp.index] = b;
  }
  J.pads.p1s = J.pads.p1 != null ? st[J.pads.p1] || null : null;
  J.pads.p2s = J.pads.p2 != null ? st[J.pads.p2] || null : null;
  if (J.pads.msg && J.pads.msg.t > 0) J.pads.msg.t--;
};
window.addEventListener('gamepaddisconnected', e => { if (J.pads.p1 === e.gamepad.index) J.pads.p1 = null; if (J.pads.p2 === e.gamepad.index) J.pads.p2 = null; });

function step() {
  J.pollPads();
  // botões globais
  if (J.hit(J.soundBtn)) { J.audio.unlock(); J.audio.setMuted(!J.settings.muted); }
  if (J.scene && J.scene.pausable && !J.trans) {
    if (!J.paused && (J.hit(J.pauseBtn) || J.pressed.pause)) {
      J.paused = true; J.pauseSel = 0; J.pressed = {}; J.audio.sfx('confirm'); J.audio.pauseMusic();
    }
  }
  if (J.trans) {
    J.trans.t++;
    if (J.trans.phase === 'out' && J.trans.t >= 14) { J.switchNow(J.trans.name, J.trans.params); J.trans.phase = 'in'; J.trans.t = 0; }
    else if (J.trans.phase === 'in' && J.trans.t >= 14) J.trans = null;
  } else if (J.paused) updatePause();
  else if (J.scene && J.scene.update) J.scene.update();
  J.frame++;
  J.pressed = {}; J.taps = [];
}
function render() {
  const c = J.ctx;
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (J.scene && J.scene.draw) J.scene.draw(c);
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (J.showTouch && J.isTouch && !J.paused) drawTouch();
  if (J.paused) drawPause();
  drawCornerButtons();
  if (J.trans) {
    const a = J.trans.phase === 'out' ? J.trans.t / 14 : 1 - J.trans.t / 14;
    // fade + pixelado em blocos
    c.fillStyle = '#000';
    const s = 16;
    for (let y = 0; y < J.H; y += s) for (let x = 0; x < J.W; x += s) {
      const k = ((x / s * 7 + y / s * 13) % 10) / 10;
      if (k < a * 1.1) c.fillRect(x, y, s, s);
    }
  }
}
function loop(now) {
  acc += Math.min(100, now - last); last = now;
  let n = 0;
  while (acc >= STEP && n < 4) { step(); acc -= STEP; n++; }
  if (n) render();
  requestAnimationFrame(loop);
}
J.start = function (first) {
  J.resize(); J.applyCRT();
  J.switchNow(first);
  requestAnimationFrame(t => { last = t; loop(t); });
};
