    function karaStart() {
      if (!karaW) karaField = hA(Q), karaW = karaMap(L, karaField);
      I.chapter = 7, rpCh = 7;
      I.goalK = I.kills, I.goalT = I.t;
      I.trial = !cA.cap;
      rpTrialMask = I.trial ? 63 : 0;
      I.canJump = I.canBomb = true;
      I.echo = I.echoCD = I.tents = I.rain = I.rainLeft = I.chargeAt = 0;
      I.rainNext = 15;
      I.exit = null;
      I.immune = 3;
      I.toast = 'SERANDERE KOŞ  ·  OKLARDAN YANA KAÇ';
      I.notice = 3;
      I.complete = false;
      I.pursuers.forEach((hunter, index) => Object.assign(hunter, {
        live: false, wolf: true, em: null, mode: null, y: 0,
        again: index < 4 ? [3, 10, 20, 38][index] : Infinity
      }));
      H.visible = f.visible = v.visible = false;
      for (const field of [rpSnowField, rpPlateField, rpSaltField, capField]) if (field) field.visible = false;
      karaField.visible = true;
      F = karaW;
      F.reset();
      M.reset();
    }
    function karaRoute() {
      if (I.ended || I.complete || !I.started) return;
      const target = karaW.goalPoint(I.tents);
      if (!target || Math.hypot(target.x - I.x, target.z - I.z) > target.radius) return;
      if (I.tents === 3) {
        I.complete = true;
        if (!I.trial) cA.kara = true, rpAdd(6);
        else rpTrialMask = 127;
        t();
        rpEndScene(6);
        return;
      }
      if (I.tents === 2) {
        const g = rpGoal(I);
        if (g) {
          I.notice < .3 && (I.notice = 1.6, I.toast = 'PARÇA HENÜZ AÇILMADI  ·  ' + rpGoalText(g));
          return;
        }
      }
      I.tents++;
      I.echo = 3;
      I.echoCD = 0;
      I.immune = Math.max(I.immune, 1.8);
      if (I.tents < 3) {
        I.notice = 2.2;
        I.toast = I.tents === 1 ? 'İPLİK 1 / 2  ·  ŞELALEDEKİ DEĞİRMENE GİT' : 'İPLİK 2 / 2  ·  PARÇA YAYLA EVİNDE';
        aA.play('unlock', .7);
      } else {
        I.exit = karaW.openExit(I);
        I.notice = 2.6;
        I.toast = 'KİLİM PARÇASI 7 / 8  ·  ORMAN YOLU AÇILDI';
        aA.play('passage', .7);
      }
      M.burst('sun', target.x, 1.5, target.z, 16, 3);
    }
    function karaBrief() {
      const point = karaW.goalPoint(Math.min(3, I.tents));
      BA('zone').style.setProperty('--bearing', Math.atan2(point.x - I.x, I.z - point.z) + 'rad');
      const g = rpGoal(I);
      return ['SERANDER', 'DEĞİRMEN', 'YAYLA EVİ', 'ORMAN YOLU'][I.tents] + '  ·  ' + Math.ceil(Math.hypot(I.x - point.x, I.z - point.z)) + ' m' + (I.tents < 3 && g ? '  ·  ' + rpGoalText(g) : '');
    }
    function karaEvent(X, e) {
      const pan = Math.max(-.8, Math.min(.8, (e.x - I.x) / 9)), core = globalThis.rpMusicFx?.core;
      if (X === 'boarMark') core?.boar?.('grunt', pan, .5), M.burst('dirt', e.x - .9 * Math.sin(e.angle), .1, e.z - .9 * Math.cos(e.angle), 5, 1.4);
      if (X === 'boarCharge') core?.boar?.('charge', pan, .5), M.burst('dirt', e.x, .12, e.z, 8, 2);
      if (X === 'boarDust') M.burst('dirt', e.x - 1.1 * Math.sin(e.aim), .1, e.z - 1.1 * Math.cos(e.aim), 2, 1.3);
      if (X === 'boarSkid') M.burst('dirt', e.x + .9 * Math.sin(e.aim), .12, e.z + .9 * Math.cos(e.aim), 7, 1.7);
      if (X === 'boarCrash') {
        core?.boar?.('squeal', pan, .5), aA.play('bump', .45);
        M.burst('dirt', e.x + .8 * Math.sin(e.aim), 1, e.z + .8 * Math.cos(e.aim), 16, 2.8);
        I.notice = 1.2, I.toast = 'DOMUZ SERSEMLEDİ  ·  TÜKÜR';
      }
      if (X === 'rain') I.notice < .5 && (I.notice = 1.8, I.toast = 'YAĞMUR  ·  YANKI SİSİ AÇAR');
      if (X === 'wade') M.burst('splash', I.x, .1, I.z, 3, 1.2), aA.play('splash', .16);
    }
