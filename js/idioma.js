
// JUSTGAME — SISTEMA DE IDIOMAS
// Português, English e Español

(function () {
  const dictionaries = {
    en: {
      'CARREGANDO...':'LOADING...',
      'TOQUE PARA COMEÇAR':'TAP TO START',
      'APERTE ENTER':'PRESS ENTER',
      'QUEM VAI JOGAR?':'WHO IS PLAYING?',
      'NOME':'NAME',
      '(ATÉ 12)':'(UP TO 12)',
      'EQUIPE':'TEAM',
      '(BUSQUE)':'(SEARCH)',
      'BUSCAR EQUIPE...':'SEARCH FOR A TEAM...',
      'CONFIRMAR':'CONFIRM',
      'VOLTAR':'BACK',
      'OK':'OK',
      'CARREGANDO PROGRESSO...':'LOADING PROGRESS...',
      'ESCOLHA SEU PERSONAGEM':'CHOOSE YOUR CHARACTER',
      'BLOQUEADO':'LOCKED',
      'SALVE O JUSTINO PARA LIBERAR':'SAVE JUSTINO TO UNLOCK',
      'COMPLETE A MISSÃO 1 PARA LIBERAR O JUSTINO!':'COMPLETE MISSION 1 TO UNLOCK JUSTINO!',
      'RANKING':'LEADERBOARD',
      'SEU RECORDE: ':'YOUR BEST: ',
      'JOGAR DE NOVO':'PLAY AGAIN',
      'SAIR':'EXIT',
      'VER RANKING':'VIEW LEADERBOARD',
      'PAUSA':'PAUSED',
      'CONTINUAR':'RESUME',
      'RECOMEÇAR MISSÃO':'RESTART MISSION',
      'SOM: DESLIGADO':'SOUND: OFF',
      'SOM: LIGADO':'SOUND: ON',
      'EFEITO TV ANTIGA: LIGADO':'RETRO TV EFFECT: ON',
      'EFEITO TV ANTIGA: DESLIGADO':'RETRO TV EFFECT: OFF',
      'DESLIGADO':'OFF',
      'LIGADO':'ON',
      'SAIR PARA O MENU':'BACK TO MENU',
      'PULAR ►':'SKIP ►',
      'NARRADOR':'NARRATOR',
      'HISTÓRIA':'STORY',
      'PLAY':'PLAY',

      'SALVE O JUSTINO':'SAVE JUSTINO',
      'ENCONTRE A ILHA DA JUSTICE':'FIND JUSTICE ISLAND',
      'TREINO NA ARENA BIOBUZZ':'BIOBUZZ ARENA TRAINING',

      'RESGATE O JUSTINO NOS BECOS DO PELOURINHO!':'RESCUE JUSTINO IN THE PELOURINHO ALLEYS!',
      'VENÇA O ROBÔ MALVADO E GANHE A CAPA!':'DEFEAT THE EVIL ROBOT AND EARN THE CAPE!',
      'TIP = 20 PONTOS. NO FIM, ESTACIONE NA ÁREA VERMELHA: +5!':'TIP = 20 POINTS. PARK IN THE RED AREA AT THE END: +5!',

      'FASE 1 - LARGO DO PELOURINHO':'STAGE 1 - PELOURINHO SQUARE',
      'FASE 2 - LADEIRAS E TELHADOS':'STAGE 2 - HILLS AND ROOFTOPS',
      'FASE 3 - O ESCONDERIJO':'STAGE 3 - THE HIDEOUT',
      'PRAIA DA BARRA':'BARRA BEACH',
      'FORTE E FAROL':'FORT AND LIGHTHOUSE',
      'PONTE PARA A ILHA':'BRIDGE TO THE ISLAND',
      'CHEFÃO - O ROBÔ MALVADO':'BOSS - THE EVIL ROBOT',
      'ACHE A CHAVE PARA ABRIR A GAIOLA!':'FIND THE KEY TO OPEN THE CAGE!',

      'OS ROBÔS VERMELHOS CAPTURARAM O JUSTINO E LEVARAM NOSSO MASCOTE PARA UM ESCONDERIJO NO PELOURINHO!':'THE RED ROBOTS CAPTURED JUSTINO AND TOOK OUR MASCOT TO A HIDEOUT IN PELOURINHO!',
      'ELES TRANCARAM O JUSTINO NUMA GAIOLA E ESCONDERAM A CHAVE NOS BECOS.':'THEY LOCKED JUSTINO IN A CAGE AND HID THE KEY IN THE ALLEYS.',
      ', SÓ VOCÊ PODE SALVAR O JUSTINO!':', ONLY YOU CAN SAVE JUSTINO!',
      'ATRAVESSE O LARGO, PULE PELOS TELHADOS E ENCONTRE A CHAVE. PULE NA CABEÇA DOS BICHINHOS PARA VENCER!':'CROSS THE SQUARE, JUMP ACROSS THE ROOFTOPS AND FIND THE KEY. JUMP ON THE ENEMIES TO DEFEAT THEM!',

      'A ILHA DA JUSTICE É A ILHA MAIS IMPORTANTE DO MUNDO.':'JUSTICE ISLAND IS THE MOST IMPORTANT ISLAND IN THE WORLD.',
      'MAS UM ROBÔ MALVADO TOMOU CONTA DELA E ESCONDEU A BANDEIRA DA JUSTICE!':'BUT AN EVIL ROBOT TOOK IT OVER AND HID THE JUSTICE FLAG!',
      'ATRAVESSE A PRAIA, SUBA O FORTE E O FAROL DA BARRA E CRUZE O MAR ATÉ A ILHA.':'CROSS THE BEACH, CLIMB THE FORT AND BARRA LIGHTHOUSE, AND CROSS THE SEA TO THE ISLAND.',
      'DERROTE O ROBÔ PULANDO NA CABEÇA DELE QUANDO ELE PARAR SOLTANDO FAÍSCAS. QUEM PEGAR A BANDEIRA GANHA A CAPA!':'DEFEAT THE ROBOT BY JUMPING ON ITS HEAD WHEN IT STOPS AND SPARKS. WHOEVER GETS THE FLAG WINS THE CAPE!',

      'FIM':'END',
      'PODER':'POWER',
      'SOCORRO!':'HELP!',
      'VOCÊ CONQUISTOU':'YOU UNLOCKED',
      'A CAPA DA JUSTICE!':'THE JUSTICE CAPE!',
      'ROBÔ MALVADO':'EVIL ROBOT',
      'CARGA':'CHARGE',
      'CÉLULA':'CELL',
      'CIMA':'UP',
      'BAIXO':'DOWN',
      'PEGUE PÓLEN E LANCE NA CÉLULA ACESA!':'COLLECT POLLEN AND THROW IT INTO THE LIT CELL!',
      'TEMPO!':'TIME!',
      'TIPS':'TIPS',
      'PTS ':'PTS ',
      'COMBO':'COMBO',
      'x2 ATIVO!':'x2 ACTIVE!',
      'x2 COM 5':'x2 AT 5',
      'CONTROLE':'CONTROLLER',
      'NESTE LINK':'ON THIS LINK',
      'COLETOR ON':'COLLECTOR ON',
      'B = COLETA':'B = COLLECT',
      'LANÇAR ARREMESSA':'THROW TO SHOOT',

      'RELATÓRIO':'REPORT',
      'PONTUAÇÃO':'SCORE',
      'BRINDES':'REWARDS',
      'QUASE LÁ!':'ALMOST THERE!',
      'CONCLUA A FASE 1 PARA GANHAR A TATUAGEM DA JUSTICE!':'COMPLETE STAGE 1 TO EARN THE JUSTICE TATTOO!',
      'DESBLOQUEADO':'UNLOCKED',
      'NOVO RECORDE!':'NEW RECORD!',
      'PIN DA JUSTICE':'JUSTICE PIN',
      'RECORDE A SUPERAR: ':'RECORD TO BEAT: ',
      'WINNER!':'WINNER!',
      'MISSÃO ':'MISSION ',
      'JOGADORES':'PLAYERS',
      'POR EQUIPE':'BY TEAM',
      'JOGADOR':'PLAYER',
      'PONTOS':'POINTS',
      'SOMA DOS MELHORES':'TOP SCORES TOTAL',
      'AINDA NÃO HÁ PONTUAÇÕES. SEJA O PRIMEIRO!':'NO SCORES YET. BE THE FIRST!',
      'AINDA NÃO HÁ EQUIPES NO RANKING.':'NO TEAMS IN THE LEADERBOARD YET.',
      'RANKING ONLINE':'ONLINE LEADERBOARD',
      'RANKING LOCAL':'LOCAL LEADERBOARD',
      'CONECTANDO...':'CONNECTING...',
      'TEMPO':'TIME',
      'VIDAS RESTANTES':'LIVES LEFT',
      'VIDA DO ROBÔ':'ROBOT HEALTH',
      'MISSÕES CONCLUÍDAS':'MISSIONS CLEARED',
      'PODERES':'POWERS',
      'NENHUM':'NONE',
      'ESTACIONAR NO FIM':'PARK AT THE END',
      'DE ':'OF '
    },

    es: {
      'CARREGANDO...':'CARGANDO...',
      'TOQUE PARA COMEÇAR':'TOCA PARA EMPEZAR',
      'APERTE ENTER':'PULSA ENTER',
      'QUEM VAI JOGAR?':'¿QUIÉN VA A JUGAR?',
      'NOME':'NOMBRE',
      '(ATÉ 12)':'(HASTA 12)',
      'EQUIPE':'EQUIPO',
      '(BUSQUE)':'(BUSCAR)',
      'BUSCAR EQUIPE...':'BUSCAR EQUIPO...',
      'CONFIRMAR':'CONFIRMAR',
      'VOLTAR':'VOLVER',
      'OK':'OK',
      'CARREGANDO PROGRESSO...':'CARGANDO PROGRESO...',
      'ESCOLHA SEU PERSONAGEM':'ELIGE TU PERSONAJE',
      'BLOQUEADO':'BLOQUEADO',
      'SALVE O JUSTINO PARA LIBERAR':'SALVA A JUSTINO PARA DESBLOQUEAR',
      'COMPLETE A MISSÃO 1 PARA LIBERAR O JUSTINO!':'¡COMPLETA LA MISIÓN 1 PARA DESBLOQUEAR A JUSTINO!',
      'RANKING':'CLASIFICACIÓN',
      'SEU RECORDE: ':'TU RÉCORD: ',
      'JOGAR DE NOVO':'JUGAR DE NUEVO',
      'SAIR':'SALIR',
      'VER RANKING':'VER CLASIFICACIÓN',
      'PAUSA':'PAUSA',
      'CONTINUAR':'CONTINUAR',
      'RECOMEÇAR MISSÃO':'REINICIAR MISIÓN',
      'SOM: DESLIGADO':'SONIDO: APAGADO',
      'SOM: LIGADO':'SONIDO: ENCENDIDO',
      'EFEITO TV ANTIGA: LIGADO':'EFECTO TV ANTIGUA: ACTIVADO',
      'EFEITO TV ANTIGA: DESLIGADO':'EFECTO TV ANTIGUA: DESACTIVADO',
      'DESLIGADO':'APAGADO',
      'LIGADO':'ENCENDIDO',
      'SAIR PARA O MENU':'VOLVER AL MENÚ',
      'PULAR ►':'SALTAR ►',
      'NARRADOR':'NARRADOR',
      'HISTÓRIA':'HISTORIA',
      'PLAY':'JUGAR',

      'SALVE O JUSTINO':'SALVA A JUSTINO',
      'ENCONTRE A ILHA DA JUSTICE':'ENCUENTRA LA ISLA JUSTICE',
      'TREINO NA ARENA BIOBUZZ':'ENTRENAMIENTO EN LA ARENA BIOBUZZ',

      'RESGATE O JUSTINO NOS BECOS DO PELOURINHO!':'¡RESCATA A JUSTINO EN LOS CALLEJONES DEL PELOURINHO!',
      'VENÇA O ROBÔ MALVADO E GANHE A CAPA!':'¡DERROTA AL ROBOT MALVADO Y GANA LA CAPA!',
      'TIP = 20 PONTOS. NO FIM, ESTACIONE NA ÁREA VERMELHA: +5!':'TIP = 20 PUNTOS. AL FINAL, APARCA EN LA ZONA ROJA: +5!',

      'FASE 1 - LARGO DO PELOURINHO':'FASE 1 - PLAZA DEL PELOURINHO',
      'FASE 2 - LADEIRAS E TELHADOS':'FASE 2 - CUESTAS Y TEJADOS',
      'FASE 3 - O ESCONDERIJO':'FASE 3 - EL ESCONDITE',
      'PRAIA DA BARRA':'PLAYA DA BARRA',
      'FORTE E FAROL':'FUERTE Y FARO',
      'PONTE PARA A ILHA':'PUENTE A LA ISLA',
      'CHEFÃO - O ROBÔ MALVADO':'JEFE - EL ROBOT MALVADO',
      'ACHE A CHAVE PARA ABRIR A GAIOLA!':'¡ENCUENTRA LA LLAVE PARA ABRIR LA JAULA!',

      'OS ROBÔS VERMELHOS CAPTURARAM O JUSTINO E LEVARAM NOSSO MASCOTE PARA UM ESCONDERIJO NO PELOURINHO!':'¡LOS ROBOTS ROJOS CAPTURARON A JUSTINO Y LLEVARON A NUESTRA MASCOTA A UN ESCONDITE EN PELOURINHO!',
      'ELES TRANCARAM O JUSTINO NUMA GAIOLA E ESCONDERAM A CHAVE NOS BECOS.':'ENCERRARON A JUSTINO EN UNA JAULA Y ESCONDIERON LA LLAVE EN LOS CALLEJONES.',
      ', SÓ VOCÊ PODE SALVAR O JUSTINO!':', ¡SOLO TÚ PUEDES SALVAR A JUSTINO!',
      'ATRAVESSE O LARGO, PULE PELOS TELHADOS E ENCONTRE A CHAVE. PULE NA CABEÇA DOS BICHINHOS PARA VENCER!':'CRUZA LA PLAZA, SALTA POR LOS TEJADOS Y ENCUENTRA LA LLAVE. ¡SALTA SOBRE LOS ENEMIGOS PARA VENCER!',

      'A ILHA DA JUSTICE É A ILHA MAIS IMPORTANTE DO MUNDO.':'LA ISLA JUSTICE ES LA ISLA MÁS IMPORTANTE DEL MUNDO.',
      'MAS UM ROBÔ MALVADO TOMOU CONTA DELA E ESCONDEU A BANDEIRA DA JUSTICE!':'¡PERO UN ROBOT MALVADO LA CONQUISTÓ Y ESCONDIÓ LA BANDERA JUSTICE!',
      'ATRAVESSE A PRAIA, SUBA O FORTE E O FAROL DA BARRA E CRUZE O MAR ATÉ A ILHA.':'CRUZA LA PLAYA, SUBE AL FUERTE Y AL FARO DA BARRA, Y ATRAVIESA EL MAR HASTA LA ISLA.',
      'DERROTE O ROBÔ PULANDO NA CABEÇA DELE QUANDO ELE PARAR SOLTANDO FAÍSCAS. QUEM PEGAR A BANDEIRA GANHA A CAPA!':'DERROTA AL ROBOT SALTANDO SOBRE SU CABEZA CUANDO SE DETENGA Y SUELTE CHISPAS. ¡QUIEN CONSIGA LA BANDERA GANA LA CAPA!',

      'FIM':'FIN',
      'PODER':'PODER',
      'SOCORRO!':'¡AUXILIO!',
      'VOCÊ CONQUISTOU':'HAS CONSEGUIDO',
      'A CAPA DA JUSTICE!':'¡LA CAPA JUSTICE!',
      'ROBÔ MALVADO':'ROBOT MALVADO',
      'CARGA':'CARGA',
      'CÉLULA':'CÉLULA',
      'CIMA':'ARRIBA',
      'BAIXO':'ABAJO',
      'PEGUE PÓLEN E LANCE NA CÉLULA ACESA!':'¡RECOGE POLEN Y LÁNZALO A LA CÉLULA ILUMINADA!',
      'TEMPO!':'¡TIEMPO!',
      'TIPS':'TIPS',
      'PTS ':'PTS ',
      'COMBO':'COMBO',
      'x2 ATIVO!':'¡x2 ACTIVO!',
      'x2 COM 5':'x2 CON 5',
      'CONTROLE':'CONTROL',
      'NESTE LINK':'EN ESTE ENLACE',
      'COLETOR ON':'RECOLECTOR ACTIVO',
      'B = COLETA':'B = RECOGER',
      'LANÇAR ARREMESSA':'LANZAR',

      'RELATÓRIO':'INFORME',
      'PONTUAÇÃO':'PUNTUACIÓN',
      'BRINDES':'REGALOS',
      'QUASE LÁ!':'¡CASI!',
      'CONCLUA A FASE 1 PARA GANHAR A TATUAGEM DA JUSTICE!':'¡COMPLETA LA FASE 1 PARA GANAR EL TATUAJE JUSTICE!',
      'DESBLOQUEADO':'DESBLOQUEADO',
      'NOVO RECORDE!':'¡NUEVO RÉCORD!',
      'PIN DA JUSTICE':'PIN DE JUSTICE',
      'RECORDE A SUPERAR: ':'RÉCORD A SUPERAR: ',
      'WINNER!':'¡GANADOR!',
      'MISSÃO ':'MISIÓN ',
      'JOGADORES':'JUGADORES',
      'POR EQUIPE':'POR EQUIPO',
      'JOGADOR':'JUGADOR',
      'PONTOS':'PUNTOS',
      'SOMA DOS MELHORES':'SUMA DE LOS MEJORES',
      'AINDA NÃO HÁ PONTUAÇÕES. SEJA O PRIMEIRO!':'AÚN NO HAY PUNTUACIONES. ¡SÉ EL PRIMERO!',
      'AINDA NÃO HÁ EQUIPES NO RANKING.':'AÚN NO HAY EQUIPOS EN LA CLASIFICACIÓN.',
      'RANKING ONLINE':'CLASIFICACIÓN EN LÍNEA',
      'RANKING LOCAL':'CLASIFICACIÓN LOCAL',
      'CONECTANDO...':'CONECTANDO...',
      'TEMPO':'TIEMPO',
      'VIDAS RESTANTES':'VIDAS RESTANTES',
      'VIDA DO ROBÔ':'VIDA DEL ROBOT',
      'MISSÕES CONCLUÍDAS':'MISIONES COMPLETADAS',
      'PODERES':'PODERES',
      'NENHUM':'NINGUNO'
    }
  };

  const originalText = J.text;
  const originalWrap = J.wrap;

  // Idioma salvo no navegador.
  J.language = J.store.get('language', 'pt');

  J.t = function (value) {
    const source = String(value);

    if (J.language === 'pt') return source;

    const dict = dictionaries[J.language] || {};

    if (dict[source] !== undefined) {
      return dict[source];
    }

    // Textos que possuem números ou valores variáveis.
    if (J.language === 'en') {
      if (source.startsWith('SEU RECORDE: '))
        return 'YOUR BEST: ' + source.slice(13);

      if (source.startsWith('RECORDE A SUPERAR: '))
        return 'RECORD TO BEAT: ' + source.slice(19);

      if (source.startsWith('MISSÃO '))
        return 'MISSION ' + source.slice(7);

      if (source.startsWith('PONTUAÇÃO'))
        return 'SCORE' + source.slice(9);

      if (source.startsWith('VIDAS RESTANTES'))
        return 'LIVES LEFT' + source.slice(15);

      if (source.startsWith('MISSÕES CONCLUÍDAS'))
        return 'MISSIONS CLEARED' + source.slice(18);

      if (source.startsWith('DE '))
        return 'OF ' + source.slice(3);

      if (source.startsWith('FASE '))
        return 'STAGE ' + source.slice(5);

      if (source.startsWith('3 PÓLENS')) {
        return source
          .replace('PÓLENS', 'POLLEN')
          .replace('PONTOS', 'POINTS')
          .replace('ESTACIONAR NO FIM', 'PARK AT THE END');
      }

      if (source.startsWith('SETAS/WASD'))
        return 'ARROWS/WASD MOVE - SPACE THROWS';

      if (source.startsWith('DIRECIONAL MOVE'))
        return 'D-PAD MOVES - THROW TO SHOOT';

      if (source.startsWith('START+A:'))
        return 'START+A: P1 MOVES - START+B: P2 MOVES/THROWS';

      if (source.startsWith('START+B')) {
        return source
          .replace('ANDA', 'MOVES')
          .replace('LANÇA', 'THROWS')
          .replace('COLETA', 'COLLECTS');
      }
    }

    if (J.language === 'es') {
      if (source.startsWith('SEU RECORDE: '))
        return 'TU RÉCORD: ' + source.slice(13);

      if (source.startsWith('RECORDE A SUPERAR: '))
        return 'RÉCORD A SUPERAR: ' + source.slice(19);

      if (source.startsWith('MISSÃO '))
        return 'MISIÓN ' + source.slice(7);

      if (source.startsWith('PONTUAÇÃO'))
        return 'PUNTUACIÓN' + source.slice(9);

      if (source.startsWith('VIDAS RESTANTES'))
        return 'VIDAS RESTANTES' + source.slice(15);

      if (source.startsWith('MISSÕES CONCLUÍDAS'))
        return 'MISIONES COMPLETADAS' + source.slice(18);

      if (source.startsWith('DE '))
        return 'DE ' + source.slice(3);

      if (source.startsWith('FASE '))
        return 'FASE ' + source.slice(5);

      if (source.startsWith('SETAS/WASD'))
        return 'FLECHAS/WASD MUEVEN - ESPACIO LANZA';

      if (source.startsWith('DIRECIONAL MOVE'))
        return 'CRUCETA MUEVE - LANZAR DISPARA';
    }

    return source;
  };

  // Traduz os textos desenhados pelo Canvas.
  J.text = function (value, ...args) {
    return originalText.call(J, J.t(value), ...args);
  };

  J.wrap = function (value, ...args) {
    return originalWrap.call(J, J.t(value), ...args);
  };

  // Altera e salva o idioma selecionado.
  J.setLanguage = function (lang) {
    if (!['pt', 'en', 'es'].includes(lang)) return;

    J.language = lang;
    J.store.set('language', lang);

    document.documentElement.lang =
      lang === 'pt' ? 'pt-BR' : lang;

  };

  // Seletor desenhado diretamente no canvas: mantém a estética pixel art.
  // A posição fica abaixo dos ícones de áudio/tela cheia, sem cobri-los.
  const allowedScenes = new Set(['personagem', 'missao']);
  const languageButton = { x: 255, y: 23, w: 61, h: 10 };
  const languageOptions = [
    { code: 'pt', label: 'PT', x: 177, y: 23, w: 44, h: 10 },
    { code: 'en', label: 'EN', x: 223, y: 23, w: 44, h: 10 },
    { code: 'es', label: 'ES', x: 269, y: 23, w: 44, h: 10 }
  ];
  let menuOpen = false;

  function updateLanguageControl() {
    if (!allowedScenes.has(J.sceneName)) {
      menuOpen = false;
      return;
    }

    if (menuOpen) {
      // As opções são verificadas antes do botão, pois ocupam a mesma faixa.
      for (const option of languageOptions) {
        if (J.hit(option)) {
          J.setLanguage(option.code);
          menuOpen = false;
          J.audio && J.audio.sfx('confirm');
          return;
        }
      }
      if (J.hit(languageButton)) {
        menuOpen = false;
        return;
      }
      // Fecha ao tocar fora do seletor, sem bloquear os demais botões.
      if (J.taps.length) menuOpen = false;
      return;
    }

    if (J.hit(languageButton)) {
      menuOpen = true;
      J.audio && J.audio.sfx('cursor');
    }
  }

  function drawLanguageControl() {
    if (!allowedScenes.has(J.sceneName)) return;

    if (menuOpen) {
      for (const option of languageOptions) {
        const active = J.language === option.code;
        J.box(option.x, option.y, option.w, option.h,
          active ? '#e8243c' : '#14183a',
          active ? '#ffe14d' : '#fff');
        J.text(option.label, option.x + option.w / 2, option.y + 2, {
          align: 'center', color: '#fff', shadow: true
        });
      }
      return;
    }

    J.box(languageButton.x, languageButton.y, languageButton.w, languageButton.h,
      '#14183a', '#fff');
    J.text('IDIOMA ' + J.language.toUpperCase(), languageButton.x + languageButton.w / 2,
      languageButton.y + 2, { align: 'center', color: '#ffe14d', shadow: true });
  }

  // Encaixa o controle no ciclo das duas telas desejadas.
  const originalSwitchNow = J.switchNow;
  J.switchNow = function (name, params) {
    originalSwitchNow.call(J, name, params);
    menuOpen = false;

    const scene = J.scene;
    if (!scene || scene._languageControlWrapped) return;
    scene._languageControlWrapped = true;

    if (typeof scene.update === 'function') {
      const originalUpdate = scene.update;
      scene.update = function (...args) {
        updateLanguageControl();
        return originalUpdate.apply(this, args);
      };
    }

    if (typeof scene.draw === 'function') {
      const originalDraw = scene.draw;
      scene.draw = function (...args) {
        const result = originalDraw.apply(this, args);
        drawLanguageControl();
        return result;
      };
    }
  };

  J.setLanguage(J.language);
})();