    // Aile sahnesi: bolum sonunda kendiliginden, bitince de "Aileyi gör" ile acilir. Hicbir kaydi degistirmez.
    let sonSeen = false, sonFresh = false;
    const sonView = {}, sonAt = vQ();
    function sonFinished() {
      return cA.loom || sonSeen;
    }
    function sonScene(watch) {
      rA();
      Object.assign(I, {complete: true, started: true, immune: 0, shield: 0, haste: 0, triple: 0, boost: 0, spinTime: 0, echo: 0, notice: 0, air: 0, lift: 0, spit: 0, turn: 0, atWater: false});
      I.drops.length = I.clouds.length = 0;
      I.pursuers.forEach(c => { if (!c.boss) c.live = false, c.flee = 0; });
      I.cine = cineNew(I, watch);
      BA('cineLine').textContent = '';
      BA('cine').hidden = false, void BA('cine').offsetWidth, BA('cine').classList.add('on');
      eA();
      globalThis.rpMusicFx?.core?.boss?.('home');
    }
    // Baska bolumdeyken, ana ekrandan ya da bitis ekranindan: dogrudan bulusmaya gider.
    function sonReplay() {
      sonWatch = true, gA(true, 8), sonWatch = false;
    }
    function sonAgain() {
      sonFresh = true, i('story');
    }
    function sonTidy() {
      BA('cine').hidden = true, BA('cine').classList.remove('on');
    }
    function sonStep(X) {
      const c = I.cine, dt = X * cineRate(c);
      if (h !== 'game') return h === 'home' && (I.cine = null), X;
      if (c.done) return X * .5;
      c.r += X, c.a += dt, cineKid(I, dt);
      const u = c.a - c.run, G = CINE.greet, line = u < .7 ? 'Anne! Baba!' : u > G + .35 && u < cineHugEnd() + .1 ? 'Sizi çok aradım.' : u > cineHugEnd() + .45 ? 'Artık hep birlikteyiz.' : '';
      const cap = BA('cineLine');
      if (cap.dataset.t !== line) cap.dataset.t = line, line && (cap.textContent = line), cap.classList.toggle('show', !!line);
      BA('cineSkip').classList.toggle('show', c.r > 1.2);
      const beats = [[-.35, () => aA.play('baa', .5)], [.6, () => aA.play('baa', .3, -.3)], [G + .5, () => (M.burst('sun', -.9, 4, -97.6, 7, 1.5), aA.play('unlock', .35))], [G + 1.2, () => M.burst('sun', .9, 4.2, -97.6, 7, 1.5)], [cineHugEnd() + .7, () => (M.burst('sun', -2.1, 3.2, -97.6, 16, 2.6), M.burst('sun', 2.2, 3.4, -97.6, 16, 2.6), aA.play('unlock', .5))]];
      while (c.mark < beats.length && u > beats[c.mark][0]) beats[c.mark++][1]();
      if (cineOver(c)) sonDone();
      return dt;
    }
    function sonDone() {
      const c = I.cine;
      if (!c || c.done || h !== 'game') return;
      c.done = true, sonSeen = true;
      I.vx = I.vz = I.lift = 0;
      sonTidy(), rpEndScene(7);
    }
    function sonCam(vA) {
      const c = I.cine;
      if (!c || !vA) return;
      const V = cineCamera(c, [I.x, I.z], A.aspect, sonView), k = c.watch ? 1 : XA(c.r / 1.7), g = k * XA((vA - .43) / .57);
      const x0 = A.position.x, z0 = J.z - 1.26;
      A.position.lerp(sonAt.set(...V.pos), g), A.fov = Rw(A.fov, V.fov, g);
      A.lookAt(Rw(x0, V.look[0], g), Rw(0, V.look[1], g), Rw(z0, V.look[2], g));
      L.follow(Rw(J.x, 0, g), Rw(z0, -97, g), 1 - g);
    }
