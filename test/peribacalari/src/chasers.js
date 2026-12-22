  // A wolf and a fox never share a mesh or an animation buffer.
  function rpChaser(parent, index, fennec) {
    const foxDraw = fM(parent, index, fennec);
    if (index > 3) return foxDraw;
    let wolf = null,
      wolfM = null,
      bearM = null,
      eagleM = null,
      packM = {},
      eagleShade = null,
      eagleAim = null,
      phase = index * .214,
      blend = 0,
      dazed = 0,
      wasWolf = false;
    return (c, t, dt) => {
      if(packM.lynx)packM.lynx.trail.visible=false;
      if (!c.wolf) {
        if (eagleM) eagleM.root.visible = eagleShade.visible = eagleAim.visible = false;
        for (const k in packM) packM[k].root.visible = false;
        if (wolfM) wolfM.root.visible = false;
        if (bearM) bearM.root.visible = false;
        wasWolf = false;
        foxDraw(c, t, dt);
        return;
      }
      if (!wasWolf) {
        foxDraw({
          live: false,
          flee: 0
        }, t, dt);
        wasWolf = true;
        blend = 0;
        dazed = 0;
      }
      if (rpCh === 4) {
        for (const k in packM) packM[k].root.visible = false;
        if (!eagleM) {
          eagleM = PM(parent, 'eagle', sL.eagle.palette);
          eagleShade = hA(parent);
          xI(eagleShade, 0, 0, 0, 1.5, 1.3, .55);
          eagleAim = pw(parent, 'ff5a3c', 0, .09, 0, 1.75, .09, 36, 5);
          eagleAim.rotation.x = Math.PI / 2;
          const ring = pw(eagleM.root, "7df6ff", 0, 0, 0, 1.3, .07, 30, 5);
          ring.rotation.x = Math.PI / 2;
          eagleM.ring = ring;
        }
        const root = eagleM.root,
          show = (c.live || c.flee > 0) && c.inView !== false;
        root.visible = eagleShade.visible = show;
        eagleAim.visible = show && c.live && (c.em === 'aim' || c.em === 'dive');
        if (!show) {
          if ((eagleM.warm = (eagleM.warm || 0) + 1) < 4) root.visible = true, root.position.set(c.x || 0, -30, c.z || 0), root.scale.setScalar(.01), eagleM.sample('Glide', t);
          return;
        }
        if (!c.live) c.y = Math.min(12, (c.y || 1) + dt * 6);
        const y = c.y || 7.5, k = .9 * (c.flee > 0 ? XA(c.flee / .37) : XA((c.appear + .01) / .3));
        root.position.set(c.x, y, c.z);
        root.rotation.set(0, 0, 0);
        root.rotation.order = 'YXZ';
        root.rotation.y = c.angle;
        root.rotation.x = c.pitch || 0;
        root.rotation.z = -(c.roll || 0);
        root.scale.setScalar(k);
        eagleShade.position.set(c.x, .03, c.z);
        eagleShade.scale.setScalar(.55 + .6 * XA(1 - y / 9));
        if (eagleAim.visible) {
          eagleAim.position.set(c.tx, .09, c.tz);
          eagleAim.scale.setScalar(c.em === 'aim' ? .75 + .45 * XA(c.emt / 1.05) : .75);
        }
        eagleM.ring.visible = c.daze > 0 && c.live;
        phase += dt;
        if (c.daze || c.stun) {
          dazed += dt;
          eagleM.sample('Hit', Math.min(dazed, .66), 1, false);
          if (dazed > .66) eagleM.sample('Glide', t + index);
        } else {
          dazed = 0;
          const st = c.em || 'circle';
          if (st === 'dive') eagleM.sample('Dive', .3 + .5 * (1 - XA(c.emt / .55)), 1, false);
          else if (st === 'rise' || st === 'low' || !c.live) eagleM.sample('Fly', phase * 1.4 + index);
          else eagleM.sample('Glide', t * .9 + index * .7), eagleM.sample('Fly', phase + index, .25 + .25 * Math.sin(t * .7 + index));
        }
        return;
      } else if (eagleM) eagleM.root.visible = eagleShade.visible = eagleAim.visible = false;
      // Karli Daglar'da takipci kutup ayisi; vadide kurt.
      const isBear = rpCh === 3, kind = rpCh===6?'lynx':isBear ? 'bear' : rpCh === 5 ? 'jackal' : 'wolf';
      if (!packM[kind]) {
        const made = kind==="lynx"?capCat(parent):PM(parent, kind, sL[kind].palette);
        isBear ? xI(made.root, 0, 0, 0, 1.55, 3.1, .7) : xI(made.root, 0, 0, 0, 1.21, 2.54, .65);
        const ring = pw(made.root, "7df6ff", 0, .1, 0, isBear ? 1.9 : 1.61, .078, 34, 5);
        ring.rotation.x = Math.PI / 2;
        made.ring = ring;
        packM[kind] = made;
        if (kind === 'bear') bearM = made;
        if (kind === 'wolf') wolfM = made;
      }
      wolf = packM[kind];
      for (const k in packM) if (k !== kind) packM[k].root.visible = false;
      const root = wolf.root;
      root.visible = (c.live || c.flee > 0) && c.inView !== false;
      if(kind==="lynx"){
       const tr=wolf.trail;tr.visible=c.live&&c.mode==='mark'&&!c.daze&&!c.stun;
       tr.position.set(c.x,0,c.z);tr.rotation.y=c.aim||0;tr.scale.z=c.range||1;
       wolf.body.scale.y=c.mode==='hide'?.82:c.mode==='mark'?.79+.21*XA(c.cd/.46):1;
       root.position.y=0;
      }
      if (!root.visible) {
        // ilk birkac karede gorunmeden bir kez cizilsin: golgelendirici simdi derlenir, ayi gelince takilma olmaz
        if ((wolf.warm = (wolf.warm || 0) + 1) < 4) {
          root.visible = true, root.position.set(c.x || 0, -30, c.z || 0), root.scale.setScalar(.01);
          wolf.sample("Idle", t), wolf.sample("Gallop", t, .5);
        }
        return;
      }
      const speed = Math.hypot(c.vx, c.vz);
      root.position.set(c.x, .017, c.z);
      if(kind==='lynx'&&c.mode==='leap')root.position.y+=.48*Math.sin(Math.PI*XA(18*c.cd/c.range));
      root.rotation.y = c.angle + (c.daze ? .14 * Math.sin(t * 6) : 0);
      const k = .658 * (c.flee > 0 ? XA(c.flee / .37) : XA((c.appear + .01) / .26));
      isBear ? root.scale.set(k * 1.42, k * 1.4, k * 1.42) : kind === 'lynx'?root.scale.setScalar(k*1.48):kind === 'jackal' ? root.scale.set(k * 1.38, k * 1.34, k * 1.38) : root.scale.set(k * 1.14, k, k);
      wolf.ring.visible = c.daze > 0 && c.live;
      wolf.ring.scale.setScalar(1 + .086 * Math.sin(t * 7));
      blend = Rw(blend, XA(speed / 4.8), 1 - Math.exp(-dt * 15));
      phase += dt * (.17 + speed * .098) * (isBear ? 1.12 : 1);
      wolf.sample("Idle", t + index);
      if (blend > .001) wolf.sample("Gallop", phase, blend);
      if (c.daze || c.stun) {
        dazed += dt;
        if (dazed < .666) wolf.sample("Idle_HitReact_Left", dazed, Math.sin(dazed * 4.71) * .95, false);
      } else dazed = 0;
    };
  }
