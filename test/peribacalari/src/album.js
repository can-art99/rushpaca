
  // Album, game progress and a separate, volatile trial. The old save is only read.
  const rpCloth = (() => {
    const pic = new Image();
// @asset albumPicture
    let seed = 102;
    function rnd() {
      seed = 16807 * seed % 2147483647;
      return seed / 2147483647;
    }
    const tl = [0, 0],
      a = [535, 0],
      tr = [1254, 0],
      b = [0, 430],
      d = [395, 394],
      e = [0, 855],
      f = [296, 836],
      g = [688, 816],
      h = [743, 526],
      i = [1254, 470],
      j = [294, 1254],
      k = [678, 1254],
      bl = [0, 1254],
      br = [1254, 1254];
    const ed = new Map();
    function edge(x, y) {
      if (ed.has(y + '::' + x)) return [...ed.get(y + '::' + x)].reverse();
      let result = [x],
        straight = x[0] === y[0] && [0, 1254].includes(x[0]) || x[1] === y[1] && [0, 1254].includes(x[1]);
      let dx = y[0] - x[0],
        dy = y[1] - x[1],
        n = Math.hypot(dx, dy);
      for (let t = 16; !straight && t < n - 11; t += 14 + rnd() * 12) {
        let v = (rnd() - .5) * 19 + Math.sin(t * .035) * 6;
        result.push([x[0] + (t * dx + v * dy) / n, x[1] + (t * dy - v * dx) / n]);
      }
      result.push(y);
      ed.set(x + '::' + y, result);
      return result;
    }
    const z = [555, 405],
      q = [600, 524],
      r = [694, 618],
      v = [302, 642],
      w = [508, 228],
      o = [520, 876],
      u = [654, 1012],
      p = [930, 564],
      m = [474, 428],
      l = [317, 475],
      n = [338, 1030],
      t1 = [646, 1138],
      t2 = [893, 531],
      x8 = [1254, 872],
      y8 = [884, 905];
    // parca k = (k+1). harita: 1 Col, 2 Vadi, 3 Daglar, 4 Yayla, 5 Tuz Golu, 6 Peribacalari, 7 Kara Orman, 8 Tezgah
    // once kenarlar, en son yuzler: 1 kapi, 2 atki, 3 ikiz zirve, 4 sirt kilimi, 5 kayalik, 6 can, 7 yavru, 8 baba
    const shapes = [[b, d, l, v, f, e], [f, o, g, u, t1, k, j, n], [tl, a, w, z, m, d, b], [e, f, n, j, bl], [u, y8, x8, br, k, t1], [h, t2, p, i, x8, y8, u, g], [d, m, z, q, r, h, g, o, f, v, l], [a, tr, i, p, t2, h, r, q, z, w]];
    const centers = [[150, 611], [502, 1062], [248, 203], [146, 1065], [930, 1080], [968, 700], [508, 635], [864, 263]];
    const paths = shapes.map(shape => {
      let path = new Path2D();
      path.moveTo(...shape[0]);
      for (let ii = 0; ii < shape.length; ii++) for (let pp of edge(shape[ii], shape[(ii + 1) % shape.length]).slice(1)) path.lineTo(...pp);
      path.closePath();
      return path;
    });
    const cues = [0, 3.36, 6.12, 8.96, 11.68, 14.56, 18.04, 21.80];
    const lines = [['01    ÇÖL', 'Güneş Kapısı', 'Kumdan bir kilim parçası çıktı.', 'Üstünde az önce geçtiğim kapı var!'], ['02    SİSLİ VADİ', 'Annemin atkısı', 'Köprüde annemin atkısını buldum.', 'Kilimde de aynı turkuaz atkı var!'], ['03    KARLI DAĞLAR', 'İkiz Zirveler', 'Zirvede babamın çanını duydum.', 'İki kısa, bir uzun.'], ['04    BULUT YAYLASI', 'Sırt kilimi', 'Rüzgâr iplikleri çadırlara savurmuştu.', 'Çadırdaki kilim sırtımdakinin aynısı.'], ['05    TUZ GÖLÜ', 'Göl kıyısı', 'Tuz kervanı parçayı taşımış.', 'Kilimin köşesinde gölün kayaları var.'], ['06    PERİBACALARI', 'Çan', 'İki kısa, bir uzun…', 'Babamın çanı vadide yankılandı.'], ['07    KARA ORMAN', 'Hayat ağacı', 'Irmağı kütüklerden geçtim.', 'Dallar eve doğru uzanıyor.'], ['08    ANNENİN TEZGÂHI', 'Bukağı', 'Annem son ilmeği attı.', 'Fırtınadan önceki gibi, hep birlikteyiz.'], ['03    KARLI DAĞLAR', 'Bir ses daha…', 'İki zirvenin arasından', 'aynı ses geldi.']];
    const rpOldLines = [['01    GÜNEŞ VADİSİ', 'Güneş Kapısı', 'Kumdan bir kilim parçası çıktı.', 'Üstünde az önce geçtiğim kapı var!'], ['02    SİSLİ VADİ', 'Yün tutamı', 'Bu deseni tanıyorum.', 'Sırtımdaki örtüde de var!'], ['02    SİSLİ VADİ', 'Kırık çan', 'Kilimdeki çanın aynısı!', 'Ama bu kırılmış.'], ['02    SİSLİ VADİ', 'Turkuaz iplik', 'Annem boynumdaki atkıyı', 'bu iplikle örmüştü.'], ['02    SİSLİ VADİ', 'Toynak izi', 'Bu izler kilimdeki iki zirveye', 'doğru gidiyor.'], ['02    SİSLİ VADİ', 'Annemin atkısı', 'Köprüde annemin atkısını buldum.', 'Kilimdeki yavru da benim!'], ['03    KARLI DAĞLAR', 'Babamın çanı', 'Babam beni böyle çağırırdı.', 'İki kısa, bir uzun.'], ['03    KARLI DAĞLAR', 'Bir ses daha…', 'İki zirvenin arasından', 'aynı ses geldi.']];
    const smallMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const backing = document.createElement('canvas');
    backing.width = backing.height = 627;
    const ctx = backing.getContext('2d');
    ctx.scale(.5, .5);
    ctx.fillStyle = '#0f3138';
    ctx.fillRect(0, 0, 1254, 1254);
    ctx.fillStyle = '#bed3b60b';
    for (let x = 0; x < 1254; x += 8) {
      ctx.fillRect(x, 0, 4, 1254);
      ctx.fillRect(0, x, 1254, 4);
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#728c7f44';
    for (let x = 40; x < 1254; x += 87) for (let y = 40; y < 1254; y += 87) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(.7854);
      ctx.strokeRect(-13, -13, 26, 26);
      ctx.restore();
    }
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#e0c59594';
    ctx.setLineDash([11, 9]);
    for (let pp of paths) ctx.stroke(pp);
    const count = x => x.toString(2).split('1').length - 1;
    const jobs = new Map();
    let miniTimeout;
    function stop(id) {
      let job = jobs.get(id);
      if (!job) return;
      clearTimeout(job.timer);
      job.cancelled = true;
      jobs.delete(id);
    }
    function draw(id, mask, focus = -1, rings = false, trigger = null) {
      stop(id);
      const scene = BA(id),
        brush = scene.getContext('2d'),
        job = {};
      jobs.set(id, job);
      const redraw = () => {
        if (job.cancelled) return;
        const start = performance.now();
        let pulse = -1;
        function step() {
          if (job.cancelled) return;
          const t = (performance.now() - start) / 1000,
            side = scene.width;
          brush.setTransform(side / 1254, 0, 0, side / 1254, 0, 0);
          let k = smallMotion ? 1 : XA(t / .69),
            blend = focus === -1 ? 1 : XA((t - .62) / .42);
          brush.drawImage(backing, 0, 0, 1254, 1254);
          if (mask !== 255 || blend < 1) {
            for (let patch of [0, 1, 2, 3, 4, 5, 6, 7].filter(v => v !== focus).concat(focus >= 0 ? [focus] : [])) {
              if (!(mask & 1 << patch)) continue;
              let pp = paths[patch],
                [cx, cy] = centers[patch],
                move = patch === focus ? 1 - k : 0;
              brush.save();
              if (move) {
                brush.translate(cx + (627 - cx) * move * .44, cy + (627 - cy) * move * .35);
                brush.rotate(move * .13);
                brush.scale(1 + move * .21, 1 + move * .21);
                brush.translate(-cx, -cy);
                brush.globalAlpha = 1 - move * .77;
              }
              brush.save();
              brush.clip(pp);
              brush.drawImage(pic, 0, 0, 1254, 1254);
              brush.restore();
              brush.lineWidth = patch === focus && t < 1.15 ? 8 : 3;
              brush.strokeStyle = patch === focus ? '#ffe5a2' : '#d5995b';
              brush.stroke(pp);
              brush.restore();
            }
          }
          if (mask === 255 && blend > 0) {
            brush.globalAlpha = blend;
            brush.drawImage(pic, 0, 0, 1254, 1254);
            brush.globalAlpha = 1;
          }
          if (rings) {
            let times = [1.02, 1.43, 1.85, 3.94, 4.35, 4.77],
              seq = times.filter(v => v <= t).length - 1;
            if (seq !== pulse) {
              pulse = seq;
              trigger?.(seq);
            }
            if (seq >= 0) {
              let age = t - times[seq],
                far = seq > 2;
              if (age < 1.2) {
                let [cx, cy] = far ? [150, 300] : [238, 292];
                brush.save();
                brush.globalAlpha = (1 - XA(age / 1.2)) * .94;
                const glow = brush.createRadialGradient(cx, cy, 0, cx, cy, 165);
                glow.addColorStop(0, '#fffbdc');
                glow.addColorStop(1, '#ffc67200');
                brush.fillStyle = glow;
                brush.fillRect(cx - 166, cy - 166, 332, 332);
                brush.strokeStyle = '#fff4bc';
                brush.lineWidth = 6;
                brush.beginPath();
                brush.arc(cx, cy, 38 + (smallMotion ? 24 : 146 * age), 0, 2 * Math.PI);
                brush.stroke();
                brush.restore();
              }
            }
          }
          if (t < (rings ? 6.1 : focus >= 0 ? 1.2 : 0)) job.timer = setTimeout(step, 36);else jobs.delete(id);
        }
        step();
      };
      if (pic.complete && pic.naturalWidth) redraw();else pic.addEventListener('load', redraw, {
        once: true
      });
    }
    function cancel() {
      for (let id of jobs.keys()) stop(id);
      clearTimeout(miniTimeout);
      BA('miniWeft').classList.remove('live');
    }
    function pop(mask, index) {
      draw('previewWeft', mask, index);
      BA('weftCount').textContent = count(mask) + ' / 8';
      BA('miniWeft').classList.add('live');
      clearTimeout(miniTimeout);
      miniTimeout = setTimeout(() => BA('miniWeft').classList.remove('live'), 2450);
    }
    return {
      pop,
      cancel,
      draw,
      count,
      lines
    };
  })();
  function rpResonate(single = false) {
    const audio = aA.bellBus();
    if (!audio) return () => {};
    const {
        ctx,
        dest
      } = audio,
      group = ctx.createGain(),
      start = ctx.currentTime;
    group.gain.value = .65;
    group.connect(dest);
    const voices = [];
    for (const [ix, offset] of (single ? [.015] : [1.02, 1.43, 1.85, 3.94, 4.35, 4.77]).entries()) {
      const remote = ix > 2,
        long = single || ix % 3 === 2,
        p = ctx.createStereoPanner?.();
      if (p) {
        p.pan.value = remote ? -.51 : .37;
        p.connect(group);
      }
      for (const [multiple, strength] of [[1, .31], [1.006, .13], [.5, .11], [2.21, .077], [3.361, .054], [4.68, .022]]) {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain(),
          onset = start + offset,
          len = (long ? 1.92 : .29) / Math.max(1, multiple) ** .67;
        osc.frequency.value = (single === 1 ? 493.883 : single === 2 ? 587.33 : 739.989) * multiple;
        gain.gain.setValueAtTime(0, onset);
        gain.gain.linearRampToValueAtTime(strength * (remote ? .62 : 1), onset + .005);
        gain.gain.exponentialRampToValueAtTime(.0002, onset + len);
        osc.connect(gain);
        gain.connect(p || group);
        osc.start(onset);
        osc.stop(onset + len + .01);
        voices.push(osc);
      }
    }
    return () => {
      for (const voice of voices) try {
        voice.stop();
      } catch {}
      group.disconnect();
    };
  }
