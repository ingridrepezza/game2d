// =============================================================
// JUSTICE — dados: jogador, capa, recordes e ranking online
// =============================================================
(function () {
  const D = J.data = {};
  D.MISSIONS = [
    { n: 1, name: 'SALVE O JUSTINO', scene: 'missao1', phrase: 'RESGATE O JUSTINO NOS BECOS DO PELOURINHO!', maxScore: 40000 },
    { n: 2, name: 'ENCONTRE A ILHA DA JUSTICE', scene: 'missao2', phrase: 'VENÇA O ROBÔ MALVADO E GANHE A CAPA!', maxScore: 45000 },
    { n: 3, name: 'TREINO NA ARENA BIOBUZZ', scene: 'arena', phrase: 'TIP = 20 PONTOS. NO FIM, ESTACIONE NA ÁREA VERMELHA: +5!', maxScore: 30000 }
  ];
  D.profile = Object.assign({ name: '', team: '', char: 'sofia' }, J.store.get('profile', {}));
  D.saveProfile = () => J.store.set('profile', D.profile);
  D.norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
  D.key = (name = D.profile.name, team = D.profile.team) => D.norm(name) + '__' + D.norm(team);
  D.clean = (s, max) => String(s || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, max).toUpperCase();

  // ---------- capa e desbloqueios (local) ----------
  D.capes = J.store.get('capes', {});
  D.unlocks = J.store.get('unlocks', {});
  D.hasCape = (k = D.key()) => !!D.capes[k];
  D.giveCape = function () {
    const k = D.key(); D.capes[k] = true; J.store.set('capes', D.capes);
    D.getBackend().then(b => {
      if (!b) return;
      if (b.kind === 'api') return D.api('POST', { type: 'cape', name: D.profile.name, team: D.profile.team });
      return b.db.doc('capes/' + k).set({ name: D.profile.name, team: D.profile.team, at: Date.now() });
    }).catch(() => { });
    D.saveProgress();
  };
  D.justinoUnlocked = () => !!D.unlocks[D.key()];
  D.unlockJustino = () => { D.unlocks[D.key()] = true; J.store.set('unlocks', D.unlocks); D.saveProgress(); };

  // ---------- progresso completo salvo online pelo NOME + EQUIPE ----------
  // (personagem escolhido, capa, Justino liberado e recordes; os recordes já ficam no ranking)
  D.progressOf = () => ({ name: D.profile.name, team: D.profile.team, char: D.profile.char, cape: D.hasCape(), justino: D.justinoUnlocked(), at: Date.now() });
  let progQueue = Promise.resolve();
  D.saveProgress = function () { // um salvamento por vez, sempre com o estado mais recente
    if (!D.profile.name || !D.profile.team) return progQueue;
    progQueue = progQueue.then(async () => {
      const prog = D.progressOf(), k = D.key();
      try {
        const b = await D.getBackend(); if (!b) return;
        if (b.kind === 'api') await D.api('POST', { type: 'progress', prog });
        else await b.db.doc('progress/' + k).set(prog);
      } catch (e) { }
    });
    return progQueue;
  };
  // traz o progresso de volta (em qualquer aparelho) e junta com o que já existe aqui
  D.loadProgress = async function () {
    const k = D.key();
    try {
      const b = await D.getBackend(); if (!b) return false;
      let prog = null;
      if (b.kind === 'api') { const j = await D.api('GET', null, '?progress=' + encodeURIComponent(k)); prog = j.progress || null; if (j.cape) prog = Object.assign({ cape: true }, prog); }
      else {
        const s = await b.db.doc('progress/' + k).get(); prog = s.exists ? Object.assign({}, s.data()) : null;
        const c = await b.db.doc('capes/' + k).get(); if (c.exists) prog = Object.assign({ cape: true }, prog);
      }
      if (!prog) { D.saveProgress(); return false; }
      if (prog.cape && !D.capes[k]) { D.capes[k] = true; J.store.set('capes', D.capes); }
      if (prog.justino && !D.unlocks[k]) { D.unlocks[k] = true; J.store.set('unlocks', D.unlocks); }
      if (prog.char && J.art.CHARS.some(c => c.id === prog.char)) { D.profile.char = prog.char; D.saveProfile(); }
      // se este aparelho tinha algo a mais, manda de volta
      if ((D.hasCape() && !prog.cape) || (D.justinoUnlocked() && !prog.justino)) D.saveProgress();
      await D.refresh(); // recordes do ranking
      return true;
    } catch (e) { return false; }
  };

  // ---------- recordes locais (deste aparelho) ----------
  D.localBest = J.store.get('best', {}); // chave: m_key -> registro
  D.better = (a, b) => !b || a.score > b.score || (a.score === b.score && (a.combo || 0) > (b.combo || 0)) || (a.score === b.score && (a.combo || 0) === (b.combo || 0) && (a.time || 1e9) < (b.time || 1e9));
  D.myBest = function (m) {
    const k = m + '_' + D.key();
    const a = D.localBest[k], b = D.onlineBest && D.onlineBest[k];
    if (a && b) return D.better(a, b) ? a : b;
    return a || b || null;
  };

  // ---------- banco de dados online (capacidade db do artifact) ----------
  D.db = null; D.dbState = 'carregando';
  D.onlineBest = null; // mapa id->registro
  let dbPromise = null;
  D.getDb = function () {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(res => {
      let done = false;
      const fin = v => { if (!done) { done = true; D.db = v; D.dbState = v ? 'online' : 'local'; res(v); } };
      setTimeout(() => fin(null), 15000);
      let tries = 0;
      const attempt = () => {
        try {
          if (window.claude && typeof window.claude.use === 'function') { window.claude.use('db').then(fin, () => fin(null)); return; }
        } catch (e) { fin(null); return; }
        if (++tries < 16) setTimeout(attempt, 500); else fin(null);
      };
      attempt();
    });
    return dbPromise;
  };
  D.withDb = async function (fn) { const db = await D.getDb(); if (!db) throw new Error('offline'); return fn(db); };
  // API própria quando o jogo está hospedado na Vercel
  D.api = async function (method, body, query) {
    const ctl = window.AbortController ? new AbortController() : null;
    const t = setTimeout(() => ctl && ctl.abort(), 8000);
    try {
      const r = await fetch('api/ranking' + (query || ''), { method, cache: 'no-store', signal: ctl ? ctl.signal : undefined,
        headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
      const j = await r.json(); if (!j || !j.ok) throw new Error((j && j.error) || 'erro');
      return j;
    } finally { clearTimeout(t); }
  };
  let backendPromise = null;
  D.getBackend = function () {
    if (backendPromise) return backendPromise;
    backendPromise = (async () => {
      try { const j = await D.api('GET'); D.dbState = 'online'; D.onlineBest = filterValid(j.best); D.backendKind = 'api'; return { kind: 'api' }; } catch (e) { }
      const db = await D.getDb();
      if (db) { D.backendKind = 'claude'; return { kind: 'claude', db }; }
      D.dbState = 'local'; return null;
    })();
    return backendPromise;
  };
  function filterValid(m) { const o = {}; for (const id in (m || {})) if (D.valid(m[id])) o[id] = m[id]; return o; }
  D.refresh = async function () {
    const b = await D.getBackend(); if (!b || b.kind !== 'api') return;
    try { const j = await D.api('GET'); D.onlineBest = filterValid(j.best); D.dbState = 'online'; } catch (e) { D.dbState = 'erro'; }
    D.emit();
  };

  // ouvir o ranking compartilhado em tempo real
  D.listeners = [];
  D.onChange = fn => D.listeners.push(fn);
  let subscribed = false;
  D.subscribe = async function () {
    if (subscribed) return; subscribed = true;
    const b = await D.getBackend();
    if (!b) { D.emit(); return; }
    if (b.kind === 'api') { // atualiza o ranking a cada 15 s
      D.refresh();
      setInterval(() => { if (!document.hidden) D.refresh(); }, 15000);
      return;
    }
    const db = b.db;
    try {
      db.collection('best').onSnapshot(snap => {
        const m = {};
        snap.docs.forEach(d => { const v = d.data(); if (D.valid(v)) m[d.id] = v; });
        D.onlineBest = m; D.emit();
      }, () => { D.dbState = 'erro'; D.emit(); });
    } catch (e) {
      try { const snap = await db.collection('best').get(); const m = {}; snap.docs.forEach(d => { const v = d.data(); if (D.valid(v)) m[d.id] = v; }); D.onlineBest = m; } catch (_) { D.dbState = 'erro'; }
      D.emit();
    }
  };
  D.emit = () => D.listeners.forEach(f => { try { f(); } catch (e) { } });

  // validação básica (bloqueia pontuações impossíveis)
  D.valid = function (v) {
    if (!v || typeof v !== 'object') return false;
    const m = D.MISSIONS[(v.mission | 0) - 1]; if (!m) return false;
    if (typeof v.score !== 'number' || v.score < 0 || v.score > m.maxScore || !isFinite(v.score)) return false;
    if (typeof v.name !== 'string' || !v.name || v.name.length > 12) return false;
    if (typeof v.team !== 'string' || !v.team || v.team.length > 30) return false;
    if (v.mission === 3 && ((v.tips | 0) > 700 || v.score > (v.tips | 0) * 40 + 5)) return false;
    return true;
  };

  // salvar partida: log em plays/ e melhor resultado em best/
  D.submit = async function (rec) {
    rec = Object.assign({
      name: D.profile.name, team: D.profile.team, char: D.profile.char,
      cape: D.hasCape(), at: Date.now()
    }, rec);
    rec.score = Math.max(0, Math.floor(rec.score));
    if (!D.valid(rec)) return { ok: false, reason: 'invalida' };
    const id = rec.mission + '_' + D.key(rec.name, rec.team);
    const prevLocal = D.localBest[id];
    if (D.better(rec, prevLocal)) { D.localBest[id] = rec; J.store.set('best', D.localBest); }
    else if (prevLocal && prevLocal.cape !== rec.cape) { prevLocal.cape = rec.cape; prevLocal.char = rec.char; J.store.set('best', D.localBest); }
    try {
      const b = await D.getBackend(); if (!b) return { ok: true, online: false };
      if (b.kind === 'api') { await D.api('POST', { type: 'play', rec }); D.refresh(); return { ok: true, online: true }; }
      const db = b.db;
      const pid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      await db.collection('plays').doc(pid).set(rec);
      const ref = db.collection('best').doc(id);
      const snap = await ref.get();
      const cur = snap.exists ? snap.data() : null;
      if (D.better(rec, cur)) await ref.set(rec);
      else if (cur && (cur.cape !== rec.cape || cur.char !== rec.char)) await ref.set(Object.assign({}, cur, { cape: rec.cape, char: rec.char }));
      return { ok: true, online: true };
    } catch (e) { D.dbState = 'erro'; return { ok: true, online: false }; }
  };

  // capa salva online (recupera em outro aparelho)
  D.syncCape = async function () {
    try {
      const b = await D.getBackend(); if (!b) return;
      if (b.kind === 'api') { const j = await D.api('GET', null, '?cape=' + encodeURIComponent(D.key())); if (j.cape && !D.hasCape()) { D.capes[D.key()] = true; J.store.set('capes', D.capes); } return; }
      const db = b.db;
      const s = await db.doc('capes/' + D.key()).get();
      if (s.exists && !D.hasCape()) { D.capes[D.key()] = true; J.store.set('capes', D.capes); }
    } catch (e) { }
  };

  // lista ordenada de uma missão (melhor de cada jogador)
  D.rankList = function (m) {
    const src = Object.assign({}, D.localBest, D.onlineBest || {});
    // se online, o online manda (com o local só para jogos ainda não sincronizados deste aparelho)
    const list = [];
    for (const id in src) {
      const v = src[id]; if (!v || v.mission !== m) continue;
      const loc = D.localBest[id]; const best = loc && D.better(loc, v) ? loc : v;
      list.push(Object.assign({ id }, best));
    }
    list.sort((a, b) => b.score - a.score || (b.combo || 0) - (a.combo || 0) || (a.time || 0) - (b.time || 0) || a.at - b.at);
    return list;
  };
  D.teamList = function (m) {
    const t = {};
    for (const r of D.rankList(m)) {
      const k = D.norm(r.team);
      if (k === 'visitante') continue; // visitantes não entram no ranking por equipe
      if (!t[k]) t[k] = { team: r.team, score: 0, players: 0 };
      t[k].score += r.score; t[k].players++;
    }
    return Object.values(t).sort((a, b) => b.score - a.score);
  };
})();
