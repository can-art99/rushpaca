    function capStart() {
      if (!capW) {
        capField = hA(Q);
        capW = capMap(L, capField);
      }
      I.chapter = 6;rpCh=6;I.cloak=0;
      I.goalK = I.kills, I.goalT = I.t;
      I.trial = !cA.salt;
      rpTrialMask = I.trial ? 31 : 0;
      I.canJump = true;
      I.canBomb = true;
      I.echo = 0;
      I.echoCD = 0;
      I.tents = 0;
      I.exit = null;
      I.immune = 3;
      I.glare = 0, I.glareNext = 14;
      I.toast = 'BALON GÖLGESİNDE SAKLAN';
      I.notice = 3;
      I.complete = false;
      // cakal surusu: 5 cakal, birbirine yakin zamanda gelir
      I.pursuers.forEach((hunter, index) => Object.assign(hunter, {
        live: false,
        wolf: true,
        em: null,
        y: 0,
        again: index < 3 ? 3 + index * 6 : Infinity
      }));
      H.visible = f.visible = v.visible = false;
      if (rpSnowField) rpSnowField.visible = false;
      if (rpPlateField) rpPlateField.visible = false;
      if (rpSaltField) rpSaltField.visible = false;
      capField.visible = true;
      F = capW;
      F.reset();
      M.reset();
    }
    function capRoute() {
      if (I.ended || I.complete || !I.started) return;
      const target = capW.goalPoint(I.tents);
      if (!target || Math.hypot(target.x - I.x, target.z - I.z) > target.radius) return;
      if (I.tents === 3) return capExit();
      if (I.tents < 2) {
        I.tents++;globalThis.rpMusicFx?.core?.chime();
        I.notice = 2.2;
        I.toast = I.tents === 1 ? 'İPLİK 1 / 2  ·  SIRADAKİ DURAK' : 'İPLİK 2 / 2  ·  PARÇA SON DURAKTA';
        I.echoCD = 0;
        I.echo = 3;
        I.immune = Math.max(I.immune, 1.7);
        aA.play('unlock', .7);
        M.burst('sun', target.x, 1.5, target.z, 14, 2.9);
      } else {
        let g = rpGoal(I);
        if (g) {
          I.notice < .3 && (I.notice = 1.6, I.toast = 'PARÇA HENÜZ AÇILMADI  ·  ' + rpGoalText(g));
          return;
        }
        I.tents = 3;globalThis.rpMusicFx?.core?.chime();
        I.exit = capW.openExit(I);
        I.notice = 2.6;
        I.toast = 'ÇAN 6 / 8  ·  KAYA GEÇİDİ AÇILDI';
        I.immune = Math.max(I.immune, 2);
        I.echo = 3;
        aA.play('passage', .7);
        M.burst('sun', target.x, 1.5, target.z, 18, 3.2);
      }
    }
    function capExit() {
      I.complete = true;
      if (!I.trial) {
        cA.cap = true;
        rpAdd(5);
      } else rpTrialMask = 63;
      t();
      rpEndScene(5);
    }
    function capBrief() {
      const point = capW.goalPoint(Math.min(3, I.tents));
      BA('zone').style.setProperty('--bearing', Math.atan2(point.x - I.x, I.z - point.z) + 'rad');
      const g = rpGoal(I), m = Math.ceil(Math.hypot(I.x - point.x, I.z - point.z));
      if (I.tents === 3) return 'KAYA GEÇİDİ  ·  ' + m + ' m';
      return (I.tents === 2 ? 'KİLİM PARÇASI' : I.tents + 1 + '. DURAK') + '  ·  ' + m + ' m' + (g ? '  ·  ' + rpGoalText(g) : '');
    }
