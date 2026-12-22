    var RP_IZ = ["YÜN TUTAMI", "KIRIK ÇAN", "TURKUAZ İPLİK", "TOYNAK İZİ", "ANNEMİN ATKISI"];
    function rpTrace() {
      let mask = I.found;
      I.toast = "İZ " + rpCloth.count(mask) + "/5  ·  " + (RP_IZ[I.traceIndex] || "");
      I.notice = 2.4;
      if (!I.trial) {
        cA.checkpoint = mask;
        _Q.store();
      }
    }
    function rpEnterValley() {
      if (cA.chapter === 1) {
        rpTrialMask = 1;
        return;
      }
      if (cA.checkpoint > 0 && !cA.cleared) {
        I.found = cA.checkpoint;
        I.toast = I.found === 31 ? 'TAŞ KÖPRÜYE ULAŞ' : 'İZLERİN KAYITLI  ·  YANKIYI DENE';
      }
    }
    // Bolum gecisi ara sahnesi: oyun arkada duraklatilmis sayfanin ustunde oynar, dokununca gecilir.
    const RP_TRANS = {
      1: ["01  →  02", "Kumdan sise", "Güneş Kapısı ardımda usulca kapandı.", "Kumların ötesinde serin bir sis yükseliyordu.", "Annemin kilimindeki desen beni vadiye çağırıyor."],
      4: ["04  →  05", "Yayladan tuza", "Çadırların ışığı arkamda kaldı.", "Uzakta bembeyaz bir göl parlıyor.", "Kervanlar tuzu taşıyor; belki kilimi de."],
      3: ["03  →  04", "Kardan yaylaya", "Zirvede babamın çanı, uzaktan bir ses daha.", "Rüzgâr kilimin ipliklerini aşağı savurmuş.", "Çadırların ışığı yanıyor; belki ailem orada."],
      2: ["02  →  03", "Sisten kara", "Taş köprü geride kaldı, atkı rüzgârda dalgalandı.", "İzler karlı zirvelere doğru uzanıyor.", "Çanların sesini izlersem aileme ulaşacağım."]
    };
    let rpTransTimer = 0,
      rpTransRaf = 0;
    function rpTransition(kind, done) {
      const box = BA("rpTrans"),
        txt = RP_TRANS[kind];
      if (!box || !txt) return done && done();
      const card = box.querySelector(".card");
      card.querySelector(".chap").textContent = txt[0], card.querySelector("h2").textContent = txt[1];
      ["l1", "l2", "l3"].forEach((c, k) => card.querySelector("." + c).textContent = txt[2 + k]);
      box.querySelectorAll(".node").forEach((n, k) => n.classList.toggle("done", k < kind));
      const road = box.querySelector(".road"),
        me = box.querySelector(".me"),
        trail = box.querySelector(".trail"),
        nodes = box.querySelectorAll(".node"),
        total = road.getTotalLength(),
        at = [...nodes].map(n => {
          const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(n.getAttribute("transform"));
          let best = 0, bd = 1e9;
          for (let l = 0; l <= total; l += 1) {
            const q = road.getPointAtLength(l), d = (q.x - m[1]) ** 2 + (q.y - m[2]) ** 2;
            d < bd && (bd = d, best = l);
          }
          return best;
        }),
        from = at[kind - 1],
        to = at[kind],
        t0 = performance.now();
      clearTimeout(rpTransTimer), cancelAnimationFrame(rpTransRaf);
      nodes.forEach(n => n.classList.remove("arrive"));
      box.hidden = !1, box.classList.remove("go", "out"), void box.offsetWidth, box.classList.add("go");
      rpMusicFx.sting(kind);
      const step = now => {
        const k = Math.min(1, Math.max(0, (now - t0 - 1500) / 2400)),
          e = k * k * (3 - 2 * k),
          p = road.getPointAtLength(from + (to - from) * e);
        me.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + (p.y - 1.5 * Math.abs(Math.sin(k * 18))).toFixed(1) + ")");
        trail && (trail.style.strokeDasharray = total.toFixed(1), trail.style.strokeDashoffset = (total - (from + (to - from) * e)).toFixed(1));
        k >= 1 && nodes[kind] && !nodes[kind].classList.contains("arrive") && nodes[kind].classList.add("arrive");
        if (k < 1 && !box.hidden) rpTransRaf = requestAnimationFrame(step);
      };
      rpTransRaf = requestAnimationFrame(step);
      const close = () => {
        if (box.hidden || box.classList.contains("out")) return;
        box.classList.add("out"), clearTimeout(rpTransTimer), rpTransTimer = setTimeout(() => {
          box.hidden = !0, box.classList.remove("go", "out"), done && done();
        }, 480);
      };
      box.onclick = close, rpTransTimer = setTimeout(close, 6300);
    }
    function rpFinishBridge() {
      if (!I.trial) {
        cA.cleared = true;
        cA.checkpoint = 0;
        cA.tapestry |= 63;
        rpAdd(1);
      } else rpTrialMask |= 2;
      t();
      aA.play('passage', .7);
      i('complete');
      rpTransition(2);
    }
    function rpButtonSetup() {
      PA('openAlbum', () => rpOpenAlbum(''));
      PA('albumPause', () => rpOpenAlbum('options'));
      PA('albClose', rpCloseAlbum);
      PA('albReplay', rpReplay);
      PA('chooseSnow', () => i('snowIntro'));
      PA('backSnow', () => i('selectChapter'));
      PA('continueSnow', () => gA(true, 3));
      PA('startSnow', () => gA(false, 3));
      PA('finalHome', $);
      PA('hear', () => rpEndScene(rpEndIdx));
      PA('choosePlateau', () => i('plateauIntro'));
      PA('chooseSalt', () => i('saltIntro'));
      PA('backSalt', () => i('selectChapter'));
      PA('startSalt', () => gA(false, 5));
      PA('chooseCap',()=>i('capIntro'));PA('startCap',()=>gA(false,6));PA('backCap',()=>i('selectChapter'));
      PA('backPlateau', () => i('selectChapter'));
      PA('startPlateau', () => gA(false, 4));
      PA('goPlateau', () => {
        aA.unlock();
        rpEndAnimation();
        const next = rpEndIdx + 2;
        rpTransition(rpEndIdx + 1, () => gA(true, next));
      });
      PA('seeAlbum', () => rpOpenAlbum('tapestry'));
    }
    rpButtonSetup();
