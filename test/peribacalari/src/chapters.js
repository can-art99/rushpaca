    function rpStartRange() {
      if (!rpRange) {
        rpSnowField = hA(Q);
        rpRange = rpMountains(L, rpSnowField);
      }
      I.chapter = 3;
      I.goalK = I.kills, I.goalT = I.t;
      I.trial = !cA.cleared;
      rpTrialMask = I.trial ? 3 : 0;
      I.canJump = true;
      I.canBomb = true;
      I.echo = 0;
      I.echoCD = 0;
      I.bells = 0;
      I.immune = 3;
      I.toast = 'İLK ÇANI BUL  ·  YANKIYI DENE';
      I.notice = 3;
      I.complete = false;
      I.pursuers.forEach((hunter, index) => Object.assign(hunter, {
        live: false,
        wolf: true,
        again: index < 3 ? 7 + index * 10 : Infinity
      }));
      H.visible = f.visible = v.visible = false;
      rpSnowField.visible = true;
      F = rpRange;
      F.reset();
      M.reset();
    }
    function rpRoute() {
      if (I.ended || I.complete || !I.started) return;
      const target = rpMarkers[I.bells];
      if (!target || Math.hypot(target.x - I.x, target.z - I.z) > target.radius) return;
      if (I.bells < 2) {
        I.bells++;
        I.notice = 2;
        I.toast = I.bells === 1 ? 'İLK ÇAN  ·  1 / 2' : 'SON PARÇA  ·  ZİRVELERE KOŞ';
        I.echoCD = 0;
        I.echo = 3;
        I.immune = Math.max(I.immune, 1.7);
        rpBellOff();
        rpBellOff = rpResonate(I.bells);
        M.burst('sun', target.x, 1.5, target.z, 14, 2.9);
      } else {
        let g = rpGoal(I);
        if (g) {
          I.notice < .3 && (I.notice = 1.6, I.toast = 'PARÇA HENÜZ AÇILMADI  ·  ' + rpGoalText(g));
          return;
        }
        I.complete = true;
        if (!I.trial) {
          cA.summit = true;
          rpAdd(2);
        } else rpTrialMask = 7;
        t();
        rpEndScene(2);
      }
    }
    function rpBrief() {
      const point = rpMarkers[Math.min(2, I.bells)];
      BA('zone').style.setProperty('--bearing', Math.atan2(point.x - I.x, I.z - point.z) + 'rad');
      const g = rpGoal(I);
      return (I.bells === 2 ? 'SON PARÇA' : I.bells + 1 + '. ÇAN') + '  ·  ' + Math.ceil(Math.hypot(I.x - point.x, I.z - point.z)) + ' m' + (g ? '  ·  ' + rpGoalText(g) : '');
    }
    function rpStartPlateau() {
      if (!rpPlate) {
        rpPlateField = hA(Q);
        rpPlate = rpPlateau(L, rpPlateField);
      }
      I.chapter = 4;
      I.goalK = I.kills, I.goalT = I.t;
      I.trial = !cA.summit;
      rpTrialMask = I.trial ? 7 : 0;
      I.canJump = true;
      I.canBomb = true;
      I.echo = 0;
      I.echoCD = 0;
      I.tents = 0;
      I.exit = null;
      I.immune = 3;
      I.gust = 0, I.windX = 1, I.windZ = 0, I.windNext = 10;
      I.toast = 'İLK ÇADIRA KOŞ  ·  GÖLGEYE DİKKAT';
      I.notice = 3;
      I.complete = false;
      I.pursuers.forEach((hunter, index) => Object.assign(hunter, {
        live: false,
        wolf: true,
        em: null,
        y: 7.5,
        again: index < 4 ? 3 + index * 7 : Infinity
      }));
      H.visible = f.visible = v.visible = false;
      if (rpSnowField) rpSnowField.visible = false;
      if (rpSaltField) rpSaltField.visible = false;
      rpPlateField.visible = true;
      F = rpPlate;
      F.reset();
      M.reset();
    }
    function rpRoute4() {
      if (I.ended || I.complete || !I.started) return;
      const target = rpPlate.goalPoint(I.tents);
      if (!target || Math.hypot(target.x - I.x, target.z - I.z) > target.radius) return;
      if (I.tents === 3) return rpExit4();
      if (I.tents < 2) {
        I.tents++;
        I.notice = 2.2;
        I.toast = I.tents === 1 ? 'İPLİK 1 / 2  ·  SIRADAKİ ÇADIR' : 'İPLİK 2 / 2  ·  PARÇA SON ÇADIRDA';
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
        // parca bulundu: kilimde yerine oturur, yayla gecidi acilir
        I.tents = 3;
        I.exit = rpPlate.openExit(I);
        I.notice = 2.6;
        I.toast = 'KİLİM PARÇASI 4 / 8  ·  YAYLA GEÇİDİ AÇILDI';
        I.immune = Math.max(I.immune, 2);
        I.echo = 3;
        aA.play('passage', .7);
        M.burst('sun', target.x, 1.5, target.z, 18, 3.2);
      }
    }
    function rpExit4() {
      I.complete = true;
      if (!I.trial) {
        cA.plateau = true;
        rpAdd(3);
      } else rpTrialMask = 15;
      t();
      rpEndScene(3);
    }
    function rpBrief4() {
      const point = rpPlate.goalPoint(Math.min(3, I.tents));
      BA('zone').style.setProperty('--bearing', Math.atan2(point.x - I.x, I.z - point.z) + 'rad');
      const g = rpGoal(I);
      if (I.tents === 3) return 'YAYLA GEÇİDİ  ·  ' + Math.ceil(Math.hypot(I.x - point.x, I.z - point.z)) + ' m';
      return (I.tents === 2 ? 'KİLİM PARÇASI' : I.tents + 1 + '. ÇADIR') + '  ·  ' + Math.ceil(Math.hypot(I.x - point.x, I.z - point.z)) + ' m' + (g ? '  ·  ' + rpGoalText(g) : '');
    }
    function rpStartSalt() {
      if (!rpSaltW) {
        rpSaltField = hA(Q);
        rpSaltW = rpSalt(L, rpSaltField);
      }
      I.chapter = 5;
      I.goalK = I.kills, I.goalT = I.t;
      I.trial = !cA.plateau;
      rpTrialMask = I.trial ? 15 : 0;
      I.canJump = true;
      I.canBomb = true;
      I.echo = 0;
      I.echoCD = 0;
      I.tents = 0;
      I.exit = null;
      I.immune = 3;
      I.glare = 0, I.glareNext = 14;
      I.toast = 'İLK KERVANA KOŞ  ·  ÇAKALLAR SÜRÜYLE GELİR';
      I.notice = 3;
      I.complete = false;
      // cakal surusu: 5 cakal, birbirine yakin zamanda gelir
      I.pursuers.forEach((hunter, index) => Object.assign(hunter, {
        live: false,
        wolf: true,
        em: null,
        y: 0,
        again: index < 5 ? 3 + index * 2.6 : Infinity
      }));
      H.visible = f.visible = v.visible = false;
      if (rpSnowField) rpSnowField.visible = false;
      if (rpPlateField) rpPlateField.visible = false;
      rpSaltField.visible = true;
      F = rpSaltW;
      F.reset();
      M.reset();
    }
    // Parlama: tuz gunesi yansitir, ekran kisa sure beyazlar (once uyari gelir)
    function rpGlare(dt) {
      const el = BA('glare');
      if (!I.started || I.ended || I.complete) {
        el.style.opacity = 0;
        return;
      }
      if (I.glare > 0) {
        I.glare -= dt;
        const k = I.glare > 2.1 ? 0 : Math.min(1, (2.1 - I.glare) / .35, I.glare / .6);
        el.style.opacity = (.78 * k).toFixed(3);
        if (I.glare <= 0) I.glareNext = I.t + 15 + Math.random() * 8;
      } else if (I.t >= I.glareNext) {
        I.glare = 2.9;
        I.notice < .5 && (I.notice = 1.2, I.toast = 'PARLAMA  ·  GÖZÜNÜ KIS');
      } else el.style.opacity = 0;
    }
    function rpRoute5() {
      if (I.ended || I.complete || !I.started) return;
      const target = rpSaltW.goalPoint(I.tents);
      if (!target || Math.hypot(target.x - I.x, target.z - I.z) > target.radius) return;
      if (I.tents === 3) return rpExit5();
      if (I.tents < 2) {
        I.tents++;
        I.notice = 2.2;
        I.toast = I.tents === 1 ? 'İPLİK 1 / 2  ·  SIRADAKİ KERVAN' : 'İPLİK 2 / 2  ·  PARÇA SON KERVANDA';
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
        I.tents = 3;
        I.exit = rpSaltW.openExit(I);
        I.notice = 2.6;
        I.toast = 'KİLİM PARÇASI 5 / 8  ·  KERVAN YOLU AÇILDI';
        I.immune = Math.max(I.immune, 2);
        I.echo = 3;
        aA.play('passage', .7);
        M.burst('sun', target.x, 1.5, target.z, 18, 3.2);
      }
    }
    function rpExit5() {
      I.complete = true;
      if (!I.trial) {
        cA.salt = true;
        rpAdd(4);
      } else rpTrialMask = 31;
      t();
      rpEndScene(4);
    }
    function rpBrief5() {
      const point = rpSaltW.goalPoint(Math.min(3, I.tents));
      BA('zone').style.setProperty('--bearing', Math.atan2(point.x - I.x, I.z - point.z) + 'rad');
      const g = rpGoal(I), m = Math.ceil(Math.hypot(I.x - point.x, I.z - point.z));
      if (I.tents === 3) return 'KERVAN YOLU  ·  ' + m + ' m';
      return (I.tents === 2 ? 'KİLİM PARÇASI' : I.tents + 1 + '. KERVAN') + '  ·  ' + m + ' m' + (g ? '  ·  ' + rpGoalText(g) : '');
    }
