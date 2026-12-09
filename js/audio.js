// =============================================================
// JUSTICE — áudio chiptune sintetizado (Web Audio, sem arquivos)
// =============================================================
(function () {
  const A = J.audio = {};
  let ctx = null, master, musicGain, sfxGain, noiseBuf;
  A.ready = false;

  A.unlock = function () {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 0.32; musicGain.connect(master);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 0.5; sfxGain.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      master.gain.value = J.settings.muted ? 0 : 1;
      A.ready = true;
      if (pendingSong) { const s = pendingSong; pendingSong = null; A.music(s); }
    }
    if (ctx.state === 'suspended') ctx.resume();
  };
  A.setMuted = function (m) {
    J.settings.muted = m; J.saveSettings();
    if (master) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.02);
    document.querySelectorAll('video').forEach(v => { if (v.dataset.sound) v.muted = m; });
  };

  function tone(type, f0, t, dur, vol, f1, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.setValueAtTime(vol, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfxGain); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, vol, hp, dest) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 1000;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || sfxGain); s.start(t); s.stop(t + dur + 0.02);
  }
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(n) {
    const m = /^([A-G])(#|b)?(\d)$/.exec(n); if (!m) return 0;
    let semi = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    const midi = (+m[3] + 1) * 12 + semi;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // ---------- efeitos ----------
  A.sfx = function (name) {
    if (!ctx || J.settings.muted) return;
    const t = ctx.currentTime;
    switch (name) {
      case 'jump': tone('square', 300, t, 0.14, 0.18, 700); break;
      case 'coin': tone('square', 988, t, 0.06, 0.16); tone('square', 1319, t + 0.06, 0.16, 0.16); break;
      case 'item': [523, 659, 784, 1047].forEach((f, i) => tone('square', f, t + i * 0.06, 0.08, 0.15)); break;
      case 'hurt': tone('square', 400, t, 0.3, 0.2, 80); noise(t, 0.2, 0.2, 600); break;
      case 'stomp': tone('square', 600, t, 0.08, 0.2, 200); noise(t, 0.08, 0.15, 2000); break;
      case 'tip': [659, 784, 988, 1319].forEach((f, i) => tone('square', f, t + i * 0.045, 0.07, 0.15)); break;
      case 'count': tone('square', 660, t, 0.15, 0.2); break;
      case 'go': tone('square', 1320, t, 0.4, 0.2); break;
      case 'confirm': tone('square', 784, t, 0.06, 0.18); tone('square', 1175, t + 0.06, 0.12, 0.18); break;
      case 'cursor': tone('square', 880, t, 0.04, 0.12); break;
      case 'blip': tone('square', 1400, t, 0.025, 0.05); break;
      case 'error': tone('square', 200, t, 0.12, 0.2); tone('square', 150, t + 0.13, 0.2, 0.2); break;
      case 'boom': noise(t, 0.6, 0.4, 150); tone('triangle', 120, t, 0.5, 0.4, 30); break;
      case 'shoot': tone('square', 900, t, 0.12, 0.12, 200); break;
      case 'clank': tone('square', 220, t, 0.05, 0.15); noise(t, 0.05, 0.12, 3000); break;
      case 'key': [784, 988, 1175, 1568].forEach((f, i) => tone('triangle', f, t + i * 0.07, 0.12, 0.25)); break;
      case 'flag': [523, 659, 784].forEach((f, i) => tone('square', f, t + i * 0.08, 0.1, 0.15)); break;
      case 'cheer': noise(t, 0.6, 0.12, 1500); break;
      case 'stun': for (let i = 0; i < 4; i++) tone('square', 1200 - i * 200, t + i * 0.05, 0.05, 0.12); break;
      case 'splash': noise(t, 0.35, 0.25, 800); break;
    }
  };

  // ---------- trilhas (passos de 1/16) ----------
  // tokens: nota (C5, F#4), '-' sustenta, '.' pausa | bateria: k bumbo, s caixa, h chimbal
  const R = (s, n) => Array(n).fill(s).join(' ');
  const SONGS = {
    menu: {
      bpm: 132, loop: true, lead: 'C5 . E5 . G5 . E5 . C6 . G5 . E5 . G5 . A4 . C5 . F5 . A5 . G5 . F5 . E5 . D5 . C5 . E5 . G5 . C6 . D6 . C6 . B5 . G5 . A5 . G5 . F5 . D5 . C5 - - - . . . .',
      bass: 'C3 . . . G2 . . . C3 . . . G2 . . . F2 . . . C3 . . . F2 . . . G2 . . . C3 . . . A2 . . . F2 . . . G2 . . . F2 . . . G2 . . . C3 - - - . . . .',
      drum: R('k . h . s . h . k . h . s . h .', 4)
    },
    pelo: {
      bpm: 140, loop: true, lead: 'G5 . G5 E5 . D5 . E5 G5 . A5 . G5 . E5 . D5 . D5 B4 . A4 . B4 D5 . E5 . D5 . B4 . G5 . G5 E5 . D5 . E5 G5 . A5 . B5 . A5 G5 E5 . D5 . E5 . G5 . G5 - - - . . . .',
      bass: 'G2 . . G2 . . D3 . G2 . . G2 . . D3 . D2 . . D2 . . A2 . D2 . . D2 . . A2 . C3 . . C3 . . G2 . C3 . . C3 . . G2 . D3 . . D3 . . A2 . G2 . . . D3 . . .',
      drum: R('k . h s k h . s k . h s k h s h', 4)
    },
    farol: {
      bpm: 112, loop: true, lead: 'A5 - - . G5 . F5 . C5 - - . D5 . F5 . G5 - - . F5 . E5 . C5 - - - . . . . A5 - - . G5 . F5 . A5 . C6 . A5 . G5 . F5 - - - . . E5 . F5 - - - - - . .',
      bass: 'F2 . . . C3 . . . F2 . . . C3 . . . C2 . . . G2 . . . C2 . . . G2 . . . D2 . . . A2 . . . A#2 . . . F2 . . . C2 . . . G2 . . . F2 . . . . . . .',
      drum: R('k . . . h . . . s . . . h . h .', 4)
    },
    beco: {
      bpm: 120, loop: true, lead: 'E5 . . G5 . . E5 . D5 . . C5 . . D5 . E5 . . G5 . . A5 . G5 . . E5 . . . . E5 . . G5 . . E5 . D5 . . C5 . . A4 . C5 . . D5 . . C5 . A4 - - - . . . .',
      bass: 'A2 . . A2 . . E3 . A2 . . A2 . . E3 . C3 . . C3 . . G2 . C3 . . C3 . . G2 . F2 . . F2 . . C3 . F2 . . F2 . . C3 . E2 . . E2 . . B2 . E2 . . . E2 . . .',
      drum: R('k . h . s . h h k . h . s . h .', 4)
    },
    boss: {
      bpm: 160, loop: true, lead: 'A4 . A4 . C5 . A4 . D5 . C5 . B4 . G4 . A4 . A4 . C5 . E5 . F5 . E5 . D5 . B4 . A4 . A4 . C5 . A4 . D5 . C5 . B4 . G#4 . A4 . E5 . A5 . E5 . A4 - - - . . . .',
      bass: 'A2 . A2 . A2 . A2 . F2 . F2 . G2 . G2 . A2 . A2 . A2 . A2 . F2 . F2 . G2 . G2 . A2 . A2 . A2 . A2 . F2 . F2 . E2 . E2 . E2 . E2 . E2 . E2 . A2 . . . . . . .',
      drum: R('k . h . s . h k k . h . s . h h', 4)
    },
    arena: {
      bpm: 150, loop: true, lead: 'D5 . F#5 . A5 . F#5 . B5 . A5 . F#5 . D5 . E5 . G5 . B5 . G5 . A5 . F#5 . E5 . . . D5 . F#5 . A5 . D6 . C#6 . A5 . B5 . G5 . A5 . F#5 . E5 . C#5 . D5 - - - . . . .',
      bass: 'D3 . D2 . D3 . D2 . G2 . G3 . G2 . G3 . A2 . A3 . A2 . A3 . D3 . D2 . A2 . A3 . D3 . D2 . B2 . B3 . G2 . G3 . A2 . A3 . G2 . A2 . A2 . A2 . D3 - - - . . . .',
      drum: R('k . h . s . h . k k h . s . h h', 4)
    },
    win: {
      bpm: 150, loop: false, lead: 'C5 . E5 . G5 . C6 - - . G5 . C6 - - - D6 . D6 . D6 . E6 - - - - - - - - - - -',
      bass: 'C3 . . . C3 . . . E3 . . . E3 . . . G2 . . . G2 . . . C3 - - - - - - -',
      drum: 'k . . . s . . . k . . . s . . . k . h . s . h . k . . . . . . .'
    },
    lose: {
      bpm: 90, loop: false, lead: 'G4 - . F#4 - . F4 - . E4 - - - - - - - . .',
      bass: 'C3 - . B2 - . A#2 - . A2 - - - - - - - . .', drum: ''
    }
  };
  for (const k in SONGS) for (const ch of ['lead', 'bass', 'drum']) SONGS[k][ch] = (SONGS[k][ch] || '').split(/\s+/).filter(Boolean);

  let cur = null, curName = '', stepIdx = 0, nextT = 0, timer = null, pendingSong = null;
  A.tempo = 1;
  A.music = function (name) {
    if (!ctx) { pendingSong = name; return; }
    if (curName === name && cur) return;
    A.stopMusic();
    const s = SONGS[name]; if (!s) return;
    cur = s; curName = name; stepIdx = 0; nextT = ctx.currentTime + 0.06; A.tempo = 1;
    timer = setInterval(schedule, 25);
  };
  A.stopMusic = function () { if (timer) clearInterval(timer); timer = null; cur = null; curName = ''; };
  A.pauseMusic = function () { if (ctx) musicGain.gain.setTargetAtTime(0.06, ctx.currentTime, 0.05); };
  A.resumeMusic = function () { if (ctx) musicGain.gain.setTargetAtTime(0.32, ctx.currentTime, 0.05); };
  function durOf(arr, i, len) { let n = 1; while (arr[(i + n) % len] === '-' && n < len) n++; return n; }
  function schedule() {
    if (!cur) return;
    const len = Math.max(cur.lead.length, cur.bass.length, cur.drum.length);
    const sd = 60 / (cur.bpm * A.tempo) / 4;
    while (nextT < ctx.currentTime + 0.12) {
      if (stepIdx >= len) { if (cur.loop) stepIdx = 0; else { A.stopMusic(); return; } }
      const i = stepIdx;
      const L = cur.lead[i % cur.lead.length];
      if (L && L !== '-' && L !== '.') tone('square', freq(L), nextT, sd * durOf(cur.lead, i, cur.lead.length) * 0.92, 0.09, 0, musicGain);
      const B = cur.bass[i % cur.bass.length];
      if (B && B !== '-' && B !== '.') tone('triangle', freq(B), nextT, sd * durOf(cur.bass, i, cur.bass.length) * 0.95, 0.28, 0, musicGain);
      if (cur.drum.length) {
        const D = cur.drum[i % cur.drum.length];
        if (D === 'k') tone('triangle', 150, nextT, 0.09, 0.45, 40, musicGain);
        else if (D === 's') noise(nextT, 0.1, 0.16, 1200, musicGain);
        else if (D === 'h') noise(nextT, 0.03, 0.06, 7000, musicGain);
      }
      nextT += sd; stepIdx++;
    }
  }
})();
