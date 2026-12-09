// =============================================================
// TELA: MISSÃO 1 — SALVE O JUSTINO (Pelourinho)
// Roteiro provisório das caixas de texto: troque pelas falas oficiais aqui.
// =============================================================
(function () {
  const ART = J.art;
  function bg(c, t) {
    ART.drawSky(c, 'dusk');
    ART.layer(c, ART.bg.peloFar, t * 0.3, 0.15, 6);
    ART.layer(c, ART.bg.peloMid, t * 0.3, 0.4, 16);
    c.fillStyle = 'rgba(20,10,50,0.35)'; c.fillRect(0, 0, J.W, J.H);
    ART.drawChar(c, J.data.profile.char, 40, 52, { scale: 3, frame: (t >> 5) % 2 ? 0 : 5, cape: J.data.hasCape() });
    ART.drawSpr(c, 'cage', 0, 230, 70, false, 1.4);
    ART.drawChar(c, 'justino', 240, 86, { frame: 4, scale: 1.3 });
    ART.drawSpr(c, 'bot', (t >> 4), 200, 96 + Math.sin(t * 0.1) * 2, false, 1.5);
  }
  J.scenes.missao1 = J.makePlatformer({
    mission: 1,
    phases: [J.levels.m1p1, J.levels.m1p2, J.levels.m1p3],
    intro: () => {
      const nome = J.data.profile.name || 'HERÓI';
      return [
        { video: 'cutVid' },
        {
          who: 'NARRADOR', music: 'beco', bg, lines: [
            'OS ROBÔS VERMELHOS CAPTURARAM O JUSTINO E LEVARAM NOSSO MASCOTE PARA UM ESCONDERIJO NO PELOURINHO!',
            'ELES TRANCARAM O JUSTINO NUMA GAIOLA E ESCONDERAM A CHAVE NOS BECOS.',
            nome + ', SÓ VOCÊ PODE SALVAR O JUSTINO!',
            'ATRAVESSE O LARGO, PULE PELOS TELHADOS E ENCONTRE A CHAVE. PULE NA CABEÇA DOS BICHINHOS PARA VENCER!'
          ]
        }
      ];
    }
  });
})();
