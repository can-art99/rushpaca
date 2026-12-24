    let sonKeep = false, sonTimer = 0;
    function sonStart(again) {
      if (!sonW) sonField = hA(Q), sonW = sonMap(L, sonField);
      if (!again) sonKeep = false;
      clearTimeout(sonTimer);
      I.chapter = 8, rpCh = 8;
      I.goalK = I.kills, I.goalT = I.t;
      I.trial = !cA.kara;
      rpTrialMask = I.trial ? 127 : 0;
      I.canJump = I.canBomb = true;
      I.echo = I.echoCD = I.rain = I.storm = I.chargeAt = I.stageK = I.calm = 0;
      I.tents = sonKeep ? 3 : 0;
      I.boss = null;
      I.music = 0;
      I.exit = null;
      I.immune = 3;
      I.complete = false;
      if (sonKeep) I.x = 0, I.z = -69;
      I.toast = sonKeep ? 'MEYDANDAN DEVAM' : 'KÖYÜM!  ·  ÖNCE ÇEŞMEYE KOŞ';
      I.notice = 3;
      I.pursuers.forEach((c, j) => Object.assign(c, {
        live: false, wolf: true, em: null, mode: null, y: 0, boss: false, want: null, shrink: 0,
        kinds: j < 3 ? [...new Set([...SON_KINDS[j], ...(j === 0 ? ['jackal'] : [])])] : j === 4 ? ['boss'] : null,
        kind: j < 3 ? SON_KINDS[j][0] : j === 4 ? 'boss' : 'fox',
        again: j < 3 && !sonKeep ? [2.5, 6, 11][j] : Infinity
      }));
      H.visible = f.visible = v.visible = false;
      for (const field of [rpSnowField, rpPlateField, rpSaltField, capField, karaField]) if (field) field.visible = false;
      sonField.visible = true;
      F = sonW;
      F.reset();
      M.reset();
    }
    function sonCount() {
      return Math.min(SON_STOPS[I.tents].need, I.kills - I.stageK);
    }
    function sonRoute() {
      if (I.ended || I.complete || !I.started || I.tents === 4) return;
      const target = sonW.goalPoint(I.tents);
      if (I.tents === 5 && I.calm < 2.8 || I.tents === 3 || Math.hypot(target.x - I.x, target.z - I.z) > target.radius) return;
      if (I.tents === 5) {
        I.complete = true, sonKeep = false;
        if (!I.trial) cA.loom = true, rpAdd(7);
        else rpTrialMask = 255;
        t();
        I.notice = 3.4, I.toast = 'ANNE!  ·  BABA!';
        globalThis.rpMusicFx?.core?.boss?.('home');
        for (const [x, d] of [[-2.1, 0], [2.2, 350], [0, 750]]) setTimeout(() => M.burst('sun', x, 2.4, -98, 18, 3), d);
        sonTimer = setTimeout(() => I.chapter === 8 && I.complete && rpEndScene(7), 3300);
        return;
      }
      const stop = SON_STOPS[I.tents];
      if (sonCount() < stop.need) {
        I.notice < .3 && (I.notice = 1.6, I.toast = 'ÖNCE HAYVANLARI UZAKLAŞTIR  ·  ' + sonCount() + '/' + stop.need);
        return;
      }
      I.tents++, I.stageK = I.kills, I.echo = 3, I.echoCD = 0, I.immune = Math.max(I.immune, 1.8), I.notice = 2.4;
      I.toast = ['', 'KIRMIZI İPLİK 1 / 3  ·  BOYAHANEYE GİT', 'TURKUAZ İPLİK 2 / 3  ·  YÜN AMBARINA GİT', 'SARI İPLİK 3 / 3  ·  TEZGÂH MEYDANINA GİT'][I.tents];
      I.pursuers.forEach((c, j) => { if (j < 3) c.want = null, c.live && I.tents === 3 ? (c.live = false, c.flee = 1.42, c.exitAngle = Math.atan2(c.x - I.x, c.z - I.z)) : 0, c.live || (c.again = I.tents < 3 ? I.t + 1.5 + j * 3 : Infinity); });
      aA.play('unlock', .7);
      M.burst('sun', target.x, 1.5, target.z, 16, 3);
    }
    function sonBrief() {
      const point = sonW.goalPoint(I.tents), e = I.pursuers[4];
      BA('zone').style.setProperty('--bearing', Math.atan2(point.x - I.x, I.z - point.z) + 'rad');
      const m = Math.ceil(Math.hypot(I.x - point.x, I.z - point.z)) + ' m';
      if (I.tents < 3) return SON_STOPS[I.tents].name + '  ·  ' + m + '  ·  ' + sonCount() + '/' + SON_STOPS[I.tents].need + ' ' + SON_STOPS[I.tents].foes;
      if (I.tents === 3) return 'TEZGÂH MEYDANI  ·  ' + m;
      if (I.tents === 5) return I.calm < 2.6 ? 'FIRTINA DİNİYOR' : 'ANNENE KOŞ  ·  ' + m;
      return e.daze > 0 ? 'SERSEMLEDİ  ·  ŞİMDİ TÜKÜR' : e.mode === 'rear' || I.boss.waves.length ? 'DALGANIN ÜSTÜNDEN ZIPLA' : e.mode === 'mark' || e.mode === 'charge' ? 'YANA KAÇ  ·  TAŞA ÇARPSIN' : I.boss.bolts.length ? 'KIRMIZI HALKADAN ÇIK' : 'FIRTINA ORANGUTANI  ·  ' + (I.boss.phase + 1) + '. AŞAMA';
    }
    function sonHud() {
      const box = BA('bossBar'), on = I.chapter === 8 && I.tents === 4 && h === 'game' && !I.ended;
      box.hidden = !on;
      if (on) box.querySelector('i').style.width = (100 * I.boss.hp / SON_HP).toFixed(1) + '%', box.classList.toggle('open', I.pursuers[4].daze > 0);
    }
    function sonEvent(X, e) {
      const pan = Math.max(-.8, Math.min(.8, ((e?.x ?? I.x) - I.x) / 9)), core = globalThis.rpMusicFx?.core;
      if (X === 'sonCall') ({wolf: () => core?.howl(pan, .16, undefined, .5), jackal: () => core?.yip(pan, .26), bear: () => core?.growl(pan, .3, undefined, .3), boar: () => core?.boar('grunt', pan, .4), eagle: () => core?.cry(pan, .2), lynx: () => core?.lynx(pan), fox: () => aA.play('fox', .5, pan)})[e.kind]?.();
      if (X === 'bossStart') sonKeep = true, core?.boss('roar'), I.notice = 2.6, I.toast = 'İPLİKLERİ O ÇALMIŞ!  ·  GERİ AL';
      if (X === 'bossPhase') core?.boss('roar'), I.notice = 2.2, I.toast = I.boss.phase === 1 ? 'BİR İPLİK ÇÖZÜLDÜ  ·  ÇAKALLAR GELDİ' : 'İKİNCİ İPLİK ÇÖZÜLDÜ  ·  YUMAKLARDAN KAÇ', M.burst('sun', e.x, 2, e.z, 26, 4);
      if (X === 'bossRear') core?.boss('rear', pan);
      if (X === 'bossThrow') core?.boss('throw', pan);
      if (X === 'bossSlam') core?.boss('slam', pan), HA = .26, M.burst('dirt', e.x, .2, e.z, 26, 4.2);
      if (X === 'bossCharge') core?.boss('charge', pan), M.burst('dirt', e.x, .2, e.z, 14, 2.6);
      if (X === 'bossCrash') core?.boss('crash', pan), HA = .22, I.notice = 1.5, I.toast = 'TAŞA ÇARPTI  ·  ŞİMDİ TÜKÜR!', M.burst('shards', e.x + Math.sin(e.aim), 1.4, e.z + Math.cos(e.aim), 22, 3.4);
      if (X === 'bossHit') aA.play('splash', .5), M.burst('splash', e.x, 1.6, e.z, e.daze > 0 ? 14 : 6, 2.4);
      if (X === 'bolt') core?.boss('bolt', pan), M.burst('dirt', e.x, .3, e.z, 14, 3.2);
      if (X === 'bossDown') core?.boss('down', pan), HA = .3, I.notice = 2.8, I.toast = 'FIRTINA DİNDİ  ·  SON İPLİK DE ÇÖZÜLDÜ', M.burst('sun', e.x, 2, e.z, 30, 4);
      if (X === 'bossLeave') I.notice = 2.4, I.toast = 'ANNENE KOŞ!';
    }
