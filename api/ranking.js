// =============================================================
// JUSTICE — API do ranking para a Vercel (pasta /api = Vercel Functions)
// Banco: Upstash Redis instalado pelo Marketplace da Vercel.
// Variáveis (criadas pela integração): KV_REST_API_URL e KV_REST_API_TOKEN
// (ou UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN).
//
// GET  /api/ranking              -> { ok, best: { id: registro } }
// GET  /api/ranking?cape=CHAVE   -> { ok, cape: true/false }
// POST /api/ranking {type:'play', rec}         -> salva a partida e o melhor resultado
// POST /api/ranking {type:'cape', name, team}  -> salva a capa do jogador
// =============================================================
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const MAX = { 1: 40000, 2: 45000, 3: 30000 };
const K_BEST = 'justice:best', K_PLAYS = 'justice:plays', K_CAPES = 'justice:capes', K_PROG = 'justice:progress';

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
const key = (n, t) => norm(n) + '__' + norm(t);
const clean = (s, max) => String(s || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, max).toUpperCase();
const num = (v, max) => { v = Math.floor(Number(v) || 0); return v < 0 ? 0 : v > max ? max : v; };
const better = (a, b) => !b || a.score > b.score || (a.score === b.score && (a.combo || 0) > (b.combo || 0)) || (a.score === b.score && (a.combo || 0) === (b.combo || 0) && (a.time || 1e9) < (b.time || 1e9));

// limpa e valida o registro que veio do jogo (bloqueia pontuações impossíveis)
function sanitize(r) {
  if (!r || typeof r !== 'object') return null;
  const mission = Number(r.mission) | 0;
  if (!MAX[mission]) return null;
  const score = Number(r.score);
  if (!isFinite(score) || score < 0 || score > MAX[mission]) return null;
  const name = clean(r.name, 12), team = clean(r.team, 30);
  if (!name || !team) return null;
  const out = {
    mission, name, team, score: Math.floor(score),
    char: String(r.char || 'sofia').replace(/[^a-z]/g, '').slice(0, 12) || 'sofia',
    cape: !!r.cape, result: r.result === 'WINNER' ? 'WINNER' : 'GAME OVER',
    time: num(r.time, 3600), at: Date.now(), detail: clean(r.detail, 30)
  };
  if (mission === 3) {
    out.tips = num(r.tips, 700); out.combo = num(r.combo, 700);
    if (out.score > out.tips * 40 + 5) return null;
  } else {
    out.fases = num(r.fases, 3); out.moedas = num(r.moedas, 999); out.inimigos = num(r.inimigos, 999);
    if (Array.isArray(r.brindes)) out.brindes = r.brindes.filter(b => ['TATUAGEM', 'CHAVEIRO', 'PIN'].includes(b));
  }
  return out;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(200).json({ ok: false, error: 'banco não configurado' });
  try {
    if (req.method === 'GET') {
      if (req.query && req.query.progress) { // progresso do jogador (nome + equipe)
        const k = String(req.query.progress).slice(0, 60);
        const [raw, cape] = await Promise.all([redis(['HGET', K_PROG, k]), redis(['HGET', K_CAPES, k])]);
        let progress = null; try { progress = raw ? JSON.parse(raw) : null; } catch (e) { }
        return res.status(200).json({ ok: true, progress, cape: !!cape });
      }
      if (req.query && req.query.cape) {
        const v = await redis(['HGET', K_CAPES, String(req.query.cape).slice(0, 60)]);
        return res.status(200).json({ ok: true, cape: !!v });
      }
      const flat = (await redis(['HGETALL', K_BEST])) || [];
      const best = {};
      for (let i = 0; i < flat.length; i += 2) { try { best[flat[i]] = JSON.parse(flat[i + 1]); } catch (e) { } }
      return res.status(200).json({ ok: true, best });
    }
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (body.type === 'progress') {
        const p = body.prog || {};
        const name = clean(p.name, 12), team = clean(p.team, 30);
        if (!name || !team) return res.status(400).json({ ok: false, error: 'dados inválidos' });
        const k = key(name, team);
        let cur = null; try { const raw = await redis(['HGET', K_PROG, k]); cur = raw ? JSON.parse(raw) : null; } catch (e) { }
        // conquistas nunca se perdem: capa e Justino só passam de "não" para "sim"
        const prog = { name, team, char: String(p.char || 'sofia').replace(/[^a-z]/g, '').slice(0, 12) || 'sofia',
          cape: !!p.cape || !!(cur && cur.cape), justino: !!p.justino || !!(cur && cur.justino), at: Date.now() };
        await redis(['HSET', K_PROG, k, JSON.stringify(prog)]);
        if (prog.cape) await redis(['HSET', K_CAPES, k, JSON.stringify({ name, team, at: Date.now() })]);
        return res.status(200).json({ ok: true });
      }
      if (body.type === 'cape') {
        const name = clean(body.name, 12), team = clean(body.team, 30);
        if (!name || !team) return res.status(400).json({ ok: false, error: 'dados inválidos' });
        await redis(['HSET', K_CAPES, key(name, team), JSON.stringify({ name, team, at: Date.now() })]);
        return res.status(200).json({ ok: true });
      }
      const rec = sanitize(body.rec);
      if (!rec) return res.status(400).json({ ok: false, error: 'pontuação inválida' });
      const id = rec.mission + '_' + key(rec.name, rec.team);
      await redis(['LPUSH', K_PLAYS, JSON.stringify(rec)]);
      await redis(['LTRIM', K_PLAYS, '0', '19999']);
      const curRaw = await redis(['HGET', K_BEST, id]);
      let cur = null; try { cur = curRaw ? JSON.parse(curRaw) : null; } catch (e) { }
      let saved = false;
      if (better(rec, cur)) { await redis(['HSET', K_BEST, id, JSON.stringify(rec)]); saved = true; }
      else if (cur && (cur.cape !== rec.cape || cur.char !== rec.char)) { await redis(['HSET', K_BEST, id, JSON.stringify(Object.assign({}, cur, { cape: rec.cape, char: rec.char }))]); }
      return res.status(200).json({ ok: true, saved, id });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'método não permitido' });
  } catch (e) {
    return res.status(500).json({ ok: false, error: 'erro no banco' });
  }
};
