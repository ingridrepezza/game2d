// =============================================================
// TELA: MISSÃO 2 — ENCONTRE A ILHA DA JUSTICE (Farol da Barra)
// =============================================================
(function () {
  const ART = J.art;
  function bg(c, t) {
    ART.drawSky(c, 'sunset');
    c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(250, 70, 18, 0, 7); c.fill();
    ART.layer(c, ART.bg.farolFar, 300 + t * 0.2, 1, 10);
    ART.layer(c, ART.bg.farolNear, t * 0.4, 1, 120);
    ART.drawChar(c, J.data.profile.char, 40, 50, { scale: 3, frame: (t >> 5) % 2 ? 0 : 3, cape: J.data.hasCape() });
    ART.drawBoss(c, 220, 46 + Math.sin(t * 0.05) * 3, (t >> 5) % 2, false, -1);
  }
  J.scenes.missao2 = J.makePlatformer({
    mission: 2,
    phases: [J.levels.m2p1, J.levels.m2p2, J.levels.m2p3, J.levels.m2boss],
    intro: () => [{
      who: 'HISTÓRIA', music: 'boss', bg, lines: [
        'A ILHA DA JUSTICE É A ILHA MAIS IMPORTANTE DO MUNDO.',
        'MAS UM ROBÔ MALVADO TOMOU CONTA DELA E ESCONDEU A BANDEIRA DA JUSTICE!',
        'ATRAVESSE A PRAIA, SUBA O FORTE E O FAROL DA BARRA E CRUZE O MAR ATÉ A ILHA.',
        'DERROTE O ROBÔ PULANDO NA CABEÇA DELE QUANDO ELE PARAR SOLTANDO FAÍSCAS. QUEM PEGAR A BANDEIRA GANHA A CAPA!'
      ]
    }]
  });
})();
