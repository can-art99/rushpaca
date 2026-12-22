    let rpRange = null,
      rpSnowField = null,
      rpPlate = null,
      rpPlateField = null,
      rpSaltW = null,
      rpSaltField = null,
      capW=null,capField=null,
      rpEndIdx = 2,
      rpTrialMask = 0,
      rpFrom = '',
      rpAlbumBits = 0,
      rpBellOff = () => {},
      rpTimers = [],
      rpTrialAlbum = false;
    function rpEndAnimation() {
      rpCloth.cancel();
      rpBellOff();
      rpBellOff = () => {};
      for (const tm of rpTimers) clearTimeout(tm);
      rpTimers = [];
    }
    function rpBits() {
      return I.trial ? rpTrialMask : cA.kilim;
    }
    function rpAdd(index) {
      const bit = 1 << index;
      if (I.trial) rpTrialMask |= bit;else {
        cA.kilim |= bit;
        _Q.store();
      }
    }
    // Ana oyunda bolumler sirayla acilir (oncekini bitirmeden sonraki secilemez); test sayfasinda "Dene" serbest.
    const rpLockMode = !/\/test\//.test(location.pathname);
    function rpLockSync() {
      if (!rpLockMode) return;
      const open = [true, cA.chapter >= 2 || cA.cleared, cA.cleared, cA.summit, cA.plateau],
        done = [cA.chapter >= 2 || cA.cleared || cA.summit, cA.cleared, cA.summit, cA.plateau, cA.salt],
        ids = [['chooseDesert', 'desertState'], ['chooseValley', 'chapterState'], ['chooseSnow', 'snowState'], ['choosePlateau', 'plateauState'], ['chooseSalt', 'saltState']];
      ids.forEach(([btn, label], k) => {
        BA(btn).disabled = !open[k];
        BA(btn).classList.toggle('locked', !open[k]);
        BA(label).textContent = done[k] ? 'Tamamlandı' : open[k] ? 'Açık' : 'Kilitli';
      });
      BA('trialNote').hidden = true;
    }
    function rpHomeSync() {
      BA('albumTotal').textContent = rpCloth.count(cA.kilim) + '/8';
      BA('snowState').textContent = cA.summit ? 'Tamamlandı' : cA.cleared ? 'Açık' : 'Dene';
      BA('plateauState').textContent = cA.plateau ? 'Tamamlandı' : cA.summit ? 'Açık' : 'Dene';
      BA('saltState').textContent = cA.salt ? 'Tamamlandı' : cA.plateau ? 'Açık' : 'Dene';
      if (cA.cleared) BA('skillDetail').textContent = cA.summit ? 'Hatıra Kilimi · ' + rpCloth.count(cA.kilim) + '/8 · ' + (cA.salt ? 'Peribacaları yakında.' : cA.plateau ? 'Tuz Gölü açık.' : 'Bulut Yaylası açık.') : 'Karlı Dağlar · Son parçayı bul.';
      if (cA.summit) BA('play').querySelector('span').textContent = cA.salt ? 'TEKRAR OYNA' : 'MACERAYA DEVAM ET';
      BA('play').querySelector('span').textContent='06 · PERİBACALARI';
      BA('skillDetail').textContent='Kapadokya · Balon gölgelerinde saklan.';
      BA('capState').textContent=cA.cap?'Tamamlandı':cA.salt?'Açık':'Dene';
      rpLockSync();
    }
    function rpLanding(where) {
      if (where === 'album' || where === 'tapestry') return;
      if(where==='capIntro')rpCloth.draw('capCloth',cA.kilim|31,5);
      if (where === 'arrival') rpCloth.draw('gateCloth', 1, 0);
      if (where === 'complete') {
        BA('bridgeCaption').textContent = (I.trial ? 'Deneme  ·  ' : 'Hatıra Kilimi  ·  ') + rpCloth.count(rpBits()) + ' / 8';
        BA('continueSnow').textContent = I.trial ? 'Karlı Dağlar’ı dene' : 'Karlı Dağlar’a git';
        rpCloth.draw('bridgeCloth', rpBits(), 1);
      }
      if (where === 'snowIntro') {
        BA('trialAlert').hidden = cA.cleared;
        rpCloth.draw('snowCloth', rpBits());
      }
      if (where === 'saltIntro') {
        BA('saltAlert').hidden = cA.plateau;
        rpCloth.draw('saltCloth', cA.kilim | 15);
      }
      if (where === 'plateauIntro') {
        BA('plateauAlert').hidden = cA.summit;
        rpCloth.draw('plateauCloth', cA.kilim | 7);
      }
      if (where === 'options') BA('pauseTotal').textContent = (I.trial ? 'Deneme  ·  ' : '') + rpCloth.count(rpBits()) + '/8';
    }
    function rpOpenAlbum(from) {
      rpFrom = from;
      rpTrialAlbum = from !== '' && !!I.trial;
      rpAlbumBits = from === '' ? cA.kilim : rpBits();
      i('album');
      let count = rpCloth.count(rpAlbumBits);
      BA('albLabel').textContent = (rpTrialAlbum ? 'DENEME' : 'HATIRALAR') + '　·　' + count + ' / 8';
      BA('albReplay').hidden = !count;
      BA('albClose').textContent = from === 'tapestry' ? 'Ana ekran' : 'Geri dön';
      let bar = BA('patches');
      bar.replaceChildren();
      for (let idx = 0; idx < 8; idx++) {
        const part = document.createElement('button'),
          digit = document.createElement('span');
        part.disabled = !(rpAlbumBits & 1 << idx);
        digit.textContent = idx + 1;
        part.append(digit);
        part.setAttribute('aria-label', part.disabled ? 'Kilitli parça ' + (idx + 1) : rpCloth.lines[idx][1]);
        part.onclick = () => {
          aA.unlock();
          aA.play('tap');
          rpShowPiece(idx, rpAlbumBits);
        };
        bar.append(part);
      }
      rpShowPiece(count ? 31 - Math.clz32(rpAlbumBits) : -1, rpAlbumBits);
    }
    function rpShowPiece(idx, bits, sequence = false) {
      if (!sequence) rpEndAnimation();
      const lines = idx < 0 ? ['', 'Hatıra Kilimi', 'Güneş Kapısı’ndan geçerek', 'ilk parçayı bul.'] : rpCloth.lines[idx];
      let label = BA('albTitle'),
        words = BA('albText');
      label.textContent = lines[1];
      words.replaceChildren(lines[2], document.createElement('br'), lines[3]);
      [...BA('patches').children].forEach((el, number) => el.setAttribute('aria-current', String(number === idx)));
      rpCloth.draw('albWeave', bits, idx, idx === 2, note => {
        if (note === 3) {
          label.textContent = rpCloth.lines[8][1];
          words.replaceChildren(rpCloth.lines[8][2], document.createElement('br'), rpCloth.lines[8][3]);
        }
      });
      if (idx === 2) rpBellOff = rpResonate();
    }
    function rpReplay() {
      rpEndAnimation();
      let now = 0,
        bits = 0;
      for (let idx = 0; idx < 8; idx++) if (rpAlbumBits & 1 << idx) {
        bits |= 1 << idx;
        const mask = bits;
        rpTimers.push(setTimeout(() => {
          if (_ !== 'album') return;
          rpShowPiece(idx, mask, true);
          if (idx !== 2) aA.play('unlock', .35);
        }, now));
        now += 2400;
      }
    }
    function rpCloseAlbum() {
      if (rpFrom === 'tapestry') $();else i(rpFrom);
    }
    function rpEndScene(idx) {
      idx = idx===5||idx === 3 || idx === 4 ? idx : 2;
      rpEndIdx = idx;
      i('tapestry');
      BA('tapestry').querySelector('h2').textContent = ['', '', 'İkiz Zirveler', 'Bulut Yaylası', 'Tuz Gölü','Peribacaları'][idx];
      // sonraki harita hazirsa gecis dugmesi
      const NEXT = {4:['Peribacaları’nı dene','Peribacaları’na git','salt'],2: ['Bulut Yaylası’nı dene', 'Bulut Yaylası’na git', 'summit'], 3: ['Tuz Gölü’nü dene', 'Tuz Gölü’ne git', 'plateau']}[idx];
      BA('goPlateau').hidden = !NEXT;
      if (NEXT) BA('goPlateau').textContent = I.trial && !cA[NEXT[2]] ? NEXT[0] : NEXT[1];
      BA('notes').hidden = idx !== 2;
      BA('finishLabel').textContent = (I.trial ? 'DENEME' : 'HATIRA KİLİMİ') + '　·　' + rpCloth.count(rpBits()) + ' / 8';
      let lights = [...BA('notes').children];
      lights.forEach(n => n.classList.remove('lit'));
      function phrase(idx) {
        const data = rpCloth.lines[idx];
        BA('lastTitle').textContent = data[1];
        BA('lastWords').replaceChildren(data[2], document.createElement('br'), data[3]);
      }
      if (idx >= 3) {
        phrase(idx);
        rpCloth.draw('lastCloth', rpBits(), idx);
        BA('lastWords').append(document.createElement('br'), I.trial ? 'Deneme turu: kayıt değişmedi.' : idx===5?'Sırada Kara Orman var.':idx === 4 ? 'Sırada Peribacaları var.' : 'Sırada: Tuz Gölü.');
        aA.play('unlock', .5);
        return;
      }
      phrase(2);
      rpCloth.draw('lastCloth', rpBits(), 2, true, note => {
        lights.forEach((dot, index) => dot.classList.toggle('lit', index <= note % 3));
        if (note === 3) phrase(8);
      });
      rpBellOff = rpResonate();
    }
