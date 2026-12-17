// =============================================================
// TELA: CADASTRO — nome e equipe (equipe escolhida numa lista com busca)
// A lista de equipes fica em js/equipes.js
// =============================================================
J.VISITANTE = 'VISITANTE';
J.scenes.cadastro = {
  enter() {
    const D = J.data;
    this.form = document.getElementById('form');
    this.nm = document.getElementById('fName'); this.tm = document.getElementById('fTeam');
    this.list = document.getElementById('teamList');
    this.teams = Array.from(new Set((J.EQUIPES || []).map(t => D.clean(t, 30)).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    this.nm.value = D.profile.name || '';
    // equipe salva só vale se ainda estiver na lista (ou for visitante)
    this.selected = this.findTeam(D.profile.team) || null;
    this.tm.value = this.label(this.selected);
    this.form.style.display = 'block';
    this.err = ''; this.errT = 0; this.hi = 0; this.shown = []; this.loading = false;
    this.btn = { x: 110, y: 138, w: 100, h: 20, label: 'CONFIRMAR' };
    this.back = { x: 8, y: 158, w: 56, h: 16, label: 'VOLTAR' };
    // eventos
    this.onFocus = () => { J.typing = true; };
    this.onBlur = () => { J.typing = false; };
    this.onTeamFocus = () => { J.typing = true; this.tm.select && this.tm.select(); this.render(this.selected ? '' : this.tm.value); };
    this.onTeamBlur = () => { J.typing = false; setTimeout(() => this.close(), 180); };
    this.onTeamInput = () => { this.selected = null; this.hi = 0; this.render(this.tm.value); };
    this.onTeamKey = e => {
      if (!this.list.classList.contains('open')) return;
      if (e.key === 'ArrowDown') { this.hi = Math.min(this.shown.length - 1, this.hi + 1); this.paint(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { this.hi = Math.max(0, this.hi - 1); this.paint(); e.preventDefault(); }
      else if (e.key === 'Enter') { if (this.shown[this.hi]) { this.pick(this.shown[this.hi]); e.preventDefault(); e.stopPropagation(); } }
      else if (e.key === 'Escape') { this.close(); e.stopPropagation(); }
    };
    this.onListDown = e => { // escolhe ao tocar/clicar (antes de o campo perder o foco)
      const it = e.target.closest('[data-t]'); if (!it) return;
      e.preventDefault(); this.pick(it.dataset.t);
    };
    for (const el of [this.nm]) { el.addEventListener('focus', this.onFocus); el.addEventListener('blur', this.onBlur); }
    this.tm.addEventListener('focus', this.onTeamFocus); this.tm.addEventListener('blur', this.onTeamBlur);
    this.tm.addEventListener('input', this.onTeamInput); this.tm.addEventListener('keydown', this.onTeamKey);
    this.list.addEventListener('pointerdown', this.onListDown);
    J.lang.onChange = () => { if (this.selected) this.tm.value = this.label(this.selected); if (this.list.classList.contains('open')) this.render(this.selected ? '' : this.tm.value); };
    if (!J.isTouch) setTimeout(() => (this.nm.value ? this.tm : this.nm).focus(), 400);
    J.audio.music('menu');
  },
  exit() {
    J.lang.onChange = null;
    this.form.style.display = 'none'; J.typing = false; this.close();
    this.nm.removeEventListener('focus', this.onFocus); this.nm.removeEventListener('blur', this.onBlur);
    this.tm.removeEventListener('focus', this.onTeamFocus); this.tm.removeEventListener('blur', this.onTeamBlur);
    this.tm.removeEventListener('input', this.onTeamInput); this.tm.removeEventListener('keydown', this.onTeamKey);
    this.list.removeEventListener('pointerdown', this.onListDown);
    this.nm.blur(); this.tm.blur();
  },
  // busca sem acento, por nome ou número
  findTeam(t) {
    const n = J.data.norm(t); if (!n || n === 'x') return null;
    if (n === J.data.norm(J.VISITANTE) || n === J.data.norm(J.tr(J.VISITANTE))) return J.VISITANTE;
    return this.teams.find(x => J.data.norm(x) === n) || null;
  },
  render(q) {
    const nq = String(q || '').trim() ? J.data.norm(q).replace(/-/g, ' ').trim() : '';
    const words = nq ? nq.split(' ') : [];
    const match = t => { const nt = J.data.norm(t).replace(/-/g, ' '); return words.every(w => nt.includes(w)); };
    const res = this.teams.filter(match).slice(0, 60);
    const vis = J.data.norm(J.tr(J.VISITANTE)).replace(/-/g, ' ');
    this.shown = (!nq || match(J.VISITANTE) || 'visitante'.startsWith(nq) || vis.startsWith(nq) ? [J.VISITANTE] : []).concat(res);
    this.hi = Math.min(this.hi, Math.max(0, this.shown.length - 1));
    this.list.textContent = '';
    if (!this.shown.length) {
      const d = document.createElement('div'); d.className = 'none'; d.textContent = J.lang.domText('none'); this.list.appendChild(d);
    }
    for (const t of this.shown) {
      const d = document.createElement('div'); d.dataset.t = t; d.setAttribute('role', 'option');
      d.textContent = t === J.VISITANTE ? J.lang.domText('visitor') : t;
      if (t === J.VISITANTE) d.className = 'vis';
      this.list.appendChild(d);
    }
    this.list.classList.add('open'); this.tm.setAttribute('aria-expanded', 'true');
    this.paint();
  },
  paint() {
    [...this.list.querySelectorAll('[data-t]')].forEach((d, i) => d.classList.toggle('on', i === this.hi));
    const on = this.list.querySelector('.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
  },
  // texto que aparece no campo (o visitante aparece no idioma escolhido)
  label(t) { return !t ? '' : t === J.VISITANTE ? J.tr(J.VISITANTE) : t; },
  close() { if (this.list) { this.list.classList.remove('open'); this.tm.setAttribute('aria-expanded', 'false'); } },
  pick(t) {
    this.selected = t; this.tm.value = this.label(t); this.close(); J.audio.sfx('cursor');
    this.tm.blur();
  },
  confirm() {
    const D = J.data;
    const n = D.clean(this.nm.value, 12);
    const t = this.selected || this.findTeam(this.tm.value);
    if (!n && !t) this.err = 'DIGITE SEU NOME E ESCOLHA A EQUIPE!';
    else if (!n) this.err = 'DIGITE SEU NOME!';
    else if (!t) this.err = this.tm.value.trim() ? 'ESCOLHA SUA EQUIPE NA LISTA!' : 'ESCOLHA SUA EQUIPE!';
    else {
      D.profile.name = n; D.profile.team = t; D.saveProfile();
      D.subscribe();
      J.audio.sfx('confirm');
      // busca o progresso salvo deste nome + equipe (no máximo 5 s)
      this.loading = true; this.loadMsg = ''; this.close(); this.nm.blur(); this.tm.blur(); this.form.style.display = 'none';
      const done = ok => { if (!this.loading) return; this.loading = false; J.go('personagem'); };
      setTimeout(() => done(false), 5000);
      D.loadProgress().then(ok => { if (ok) { this.loadMsg = 'PROGRESSO RECUPERADO!'; setTimeout(() => done(true), 700); } else done(false); });
      return;
    }
    this.errT = 120; J.audio.sfx('error');
    if (!t && n) setTimeout(() => this.tm.focus(), 50);
  },
  update() {
    if (this.errT) this.errT--;
    if (this.loading) { J.taps = []; return; }
    J.lang.pos = { x: 250, y: 162 };
    if (J.lang.updateButtons()) return; // PT / EN / ES
    if (J.pressed.confirm) {
      if (document.activeElement === this.nm && !this.selected) { this.tm.focus(); return; }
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
    J.text('(BUSQUE)', 92, 105, { align: 'right', color: '#8a94c8' });
    // molduras dos campos (os campos reais são HTML por cima)
    for (const y of [52, 90]) { J.rect(99, y - 1, 162, 20, '#fff'); J.rect(100, y, 160, 18, '#0a0c20'); }
    if (this.selected) J.text('OK', 246, 95, { color: '#7af0a0' });
    else J.text('▼', 252, 95, { color: '#8a94c8' });
    if (this.errT > 0 && (this.errT > 30 || J.blink(10))) J.text(this.err, 160, 118, { align: 'center', color: '#ff4d5e', shadow: true });
    J.drawButton(this.btn, true);
    J.drawButton(this.back, false);
    J.lang.pos = { x: 250, y: 162 }; J.lang.drawButtons();
    if (this.loading) {
      J.rect(0, 0, J.W, J.H, 'rgba(5,6,20,0.8)');
      J.text(this.loadMsg || 'CARREGANDO PROGRESSO...', 160, 84, { align: 'center', color: this.loadMsg ? '#7af0a0' : '#fff', shadow: true });
      if (!this.loadMsg) for (let i = 0; i < 3; i++) J.rect(150 + i * 8, 98, 4, 4, (J.frame >> 3) % 3 === i ? '#ffe14d' : '#3a3e5a');
    }
  }
};