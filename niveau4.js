/* =====================================================================
   niveau4.js — « Le couloir étroit » : moteur complet du niveau 4
   ---------------------------------------------------------------------
   Fidèle au game design document :
     MATRICE CACHÉE (parts de Sami, parts de Karim)
       (Céder, Céder)   = (1, 1)
       (Céder, Foncer)  = (0, 3)
       (Foncer, Céder)  = (3, 0)
       (Foncer, Foncer) = (−4, −4)
     SÉRIE A — 4 manches : Karim fonce environ 1 fois sur 3. Le joueur
       découvre qu'il n'existe pas de bonne réponse fixe.
     SÉRIE B — les écouteurs : une icône apparaît. Sami peut s'engager :
       il ne peut plus que foncer, et c'est visible. Karim cède.
     SÉRIE C — le piège inverse : Karim met SES écouteurs. S'il fonce, il
       ne s'arrêtera pas. Le joueur doit céder.
     OPTION — plateaux en plastique (débloqués après une première partie) :
       la casse tombe à −2, Karim fonce 1 fois sur 2, le gain moyen baisse.
   Aucun écran de texte, aucune mention « faux / bonne réponse ».
   ===================================================================== */
window.N4 = (function () {
  const L = window.N4LINES;
  const TOTAL_ROUNDS = 8;
  const SERIES = { A: { from: 1, to: 4 }, B: { from: 5, to: 6 }, C: { from: 7, to: 8 } };

  let st = null, cur = null, choiceRes = null, resultRes = null,
      active = false, chain = Promise.resolve(), oldBoxClick = null,
      timers = [], saidB = false, saidC = false, saidIgnored = false;

  const wait = ms => new Promise(r => { const t = setTimeout(r, ms); timers.push(t); });
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const rnd = n => Math.floor(Math.random() * n);

  /* positions des acteurs : [x, y, échelle] */
  const POS = {
    sami: {
      home: [165, 292, 1], center: [392, 288, 1.06],
      back: [96, 300, .96], past: [648, 276, 1.14], recoil: [300, 300, 1.02]
    },
    karim: {
      home: [795, 292, 1], center: [568, 288, 1.06],
      back: [884, 300, .98], past: [262, 276, 1.14], recoil: [660, 300, 1.02]
    }
  };

  /* =================================================================
     1. DIALOGUE — même boîte #box que les niveaux 1 à 3
     ================================================================= */
  function say(line) { chain = chain.then(() => one(line)); return chain; }
  function sayAll(lines) { (lines || []).forEach(l => say(l)); return chain; }

  function one(line) {
    return new Promise(resolve => {
      cur = { l: line, res: resolve, typed: false, timer: null, auto: null };
      if (window.N4AUDIO) N4AUDIO.duck(true);
      renderLine(line);
      const d = speak(line);
      const ms = Math.max(1500, Math.min(9500, (d ? d * 1000 : 0) + 800 + line.text.length * 40));
      cur.auto = setTimeout(advance, ms);
    });
  }

  function renderLine(l) {
    const b = $('box');
    b.classList.remove('hid');
    b.style.setProperty('--c', COL[l.who] || COL.N);
    $('pt').innerHTML = l.who === 'N' ? WATCH : fox(l.who.toLowerCase());
    $('who').textContent = l.who === 'N' ? 'Narrateur' : l.who;
    $('pg').firstElementChild.style.width = '0%';
    $('nx').style.opacity = 0;

    if (l.expr) { st.expr[l.who.toLowerCase()] = l.expr; refreshActor(l.who.toLowerCase()); }
    if (l.cam) setCam(l.cam);
    if (l.fx && window.N4AUDIO) N4AUDIO.sfx(l.fx);

    if (l.cap) {
      const c = $('cap'); c.textContent = l.cap;
      c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
    }

    const el = $('txt'); el.textContent = '';
    let i = 0;
    const step = () => {
      if (!cur || cur.l !== l) return;
      i++;
      el.textContent = l.text.slice(0, i);
      const ch = l.text[i - 1] || '';
      if (i % 2 && /\S/.test(ch)) blip(l.who);
      if (i >= l.text.length) { cur.typed = true; $('nx').style.opacity = 1; return; }
      cur.timer = setTimeout(step, /[,.;:!?…]/.test(ch) ? 120 : 26);
    };
    cur.timer = setTimeout(step, 90);
  }

  function speak(l) {
    try {
      if (window.VOIXOFF && VOIXOFF.has(l.id)) {
        VOIXOFF.say(l.id, { onend: () => {} });
        return VOIXOFF.dur(l.id);
      }
    } catch (e) {}
    try {
      if (window.VOX && VOX.ready()) {
        const r = VOX.speak({ id: l.id, t: l.text }, l.who, { rate: 1 });
        return r.dur;
      }
    } catch (e) {}
    return 0;
  }

  function advance() {
    if (!cur) return;
    if (!cur.typed) {
      clearTimeout(cur.timer);
      $('txt').textContent = cur.l.text;
      cur.typed = true; $('nx').style.opacity = 1;
      clearTimeout(cur.auto);
      cur.auto = setTimeout(advance, 1100);
      return;
    }
    clearTimeout(cur.timer); clearTimeout(cur.auto);
    try { if (window.VOX) VOX.stop(); } catch (e) {}
    try { if (window.VOIXOFF) VOIXOFF.stop(); } catch (e) {}
    if (window.N4AUDIO) N4AUDIO.duck(false);
    const r = cur.res; cur = null; r();
  }

  /* =================================================================
     2. SCÈNE ET ACTEURS
     ================================================================= */
  function buildScene() {
    $('sv').innerHTML = N4ART.corridor(st);
  }

  function actorEl(k) { return $('n4-' + k); }

  function refreshActor(k) {
    const el = actorEl(k);
    if (!el) return;
    const opt = {
      phones: k === 'sami' ? st.phones : st.karimPhones,
      tray: st.trays[k],
      tense: st.tense,
      bubble: st.bubble ? st.bubble[k] : null
    };
    el.innerHTML = N4ART.actorInner(k, st.expr[k], opt);
    el.dataset.expr = st.expr[k] || 'neutre';
  }

  function refreshAll() { refreshActor('sami'); refreshActor('karim'); }

  function moveActor(k, posName, cls) {
    const el = actorEl(k);
    if (!el) return;
    const p = POS[k][posName] || POS[k].home;
    el.style.transform = `translate(${p[0]}px,${p[1]}px) scale(${p[2]})`;
    if (cls !== undefined) el.setAttribute('class', 'n4-actor n4-actor-' + k + (cls ? ' ' + cls : ''));
    /* l'ombre suit le personnage */
    const sh = document.querySelector('.n4-shadow-' + k);
    if (sh) sh.setAttribute('cx', p[0]);
  }

  function front(k) {
    const el = actorEl(k);
    if (el && el.parentNode) el.parentNode.appendChild(el);
  }

  function setCam(kind) {
    const sv = $('sv');
    sv.classList.remove('n4-cam-hall', 'n4-cam-travel', 'n4-cam-zoom', 'n4-cam-tray');
    if (!kind) return;
    void sv.offsetWidth;
    sv.classList.add('n4-cam-' + kind);
  }
  function clearCam() { setCam(null); }

  function setTense(on) {
    st.tense = !!on;
    document.querySelectorAll('.n4-tray').forEach(t => t.classList.toggle('tense', !!on));
  }

  function flash() {
    const f = $('flash'); if (!f) return;
    f.style.animation = 'none'; void f.offsetWidth;
    f.style.animation = 'fa 1.1s ease-out';
  }

  function glassBurst() {
    const host = $('n4fx'); if (!host) return;
    host.innerHTML = '';
    const C = ['#CFEAF2', '#FFFFFF', '#9FD8E8', '#E7EDF0', '#FFDF6B'];
    for (let i = 0; i < 34; i++) {
      const d = document.createElement('i');
      d.className = 'n4-shard-fx';
      const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 130;
      d.style.cssText = `left:50%;top:56%;background:${C[i % 5]};` +
        `--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 60}px;` +
        `--rt:${Math.random() * 900 - 450}deg;--sc:${.5 + Math.random() * 1.1};` +
        `animation-duration:${.7 + Math.random() * .8}s;animation-delay:${Math.random() * .12}s`;
      host.appendChild(d);
    }
    setTimeout(() => { if (host) host.innerHTML = ''; }, 1800);
  }

  /* =================================================================
     3. HUD
     ================================================================= */
  function seriesOf(round) {
    if (round <= 4) return 'A';
    if (round <= 6) return 'B';
    return 'C';
  }
  function roundInSeries(round) {
    const s = seriesOf(round);
    return round - SERIES[s].from + 1;
  }
  function seriesTotal(s) { return SERIES[s].to - SERIES[s].from + 1; }

  function updateHUD() {
    const shown = Math.max(1, st.round);
    const s = seriesOf(shown);
    $('n4serie').textContent = s;
    $('n4of').textContent = `· ${Math.min(roundInSeries(shown), seriesTotal(s))} / ${seriesTotal(s)}`;
    $('n4parts').textContent = st.parts;
    const mode = $('n4mode');
    if (mode) {
      mode.querySelector('b').textContent = st.plastic ? 'plastique' : 'verre';
      mode.classList.toggle('plastic', st.plastic);
      mode.disabled = !(window.PROG && PROG.plays(4) > 0);
      mode.title = mode.disabled ? 'Termine le niveau pour débloquer les plateaux en plastique' : 'Changer de plateaux';
    }
  }

  function banner(txt) {
    const b = $('n4banner');
    b.textContent = txt;
    b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  }

  function ghost(txt) {
    const g = $('n4ghost');
    if (!txt) { g.classList.add('hid'); g.innerHTML = ''; return; }
    g.innerHTML = txt;
    g.classList.remove('hid');
  }

  function showChoices(on) {
    $('n4choices').classList.toggle('hid', !on);
    $('n4hint').classList.toggle('hid', !on || st.round > 1);
    if (on) $('box').classList.add('hid');
  }
  function showResult(on) {
    $('n4result').classList.toggle('hid', !on);
    if (on) $('box').classList.add('hid');
  }
  function showPhones(on) {
    const p = $('n4phones');
    p.classList.toggle('hid', !on);
    p.classList.toggle('used', !!st.phones);
    p.disabled = !!st.phones;
  }

  /* =================================================================
     4. CHOIX DU JOUEUR
     ================================================================= */
  function askChoice() {
    return new Promise(res => {
      choiceRes = res;
      $('n4go').disabled = false;
      $('n4cede').disabled = false;
      $('n4cede').classList.remove('locked');
      showChoices(true);
      showPhones(st.round === 5 && !st.phones);
      if (st.round === 5 && !st.phones) {
        $('n4hint').classList.remove('hid');
        $('n4hint').textContent = 'Les écouteurs sont là. Ils ne se retirent plus.';
      }
      setTense(st.round >= 6);
    });
  }

  function choose(act) {
    if (!choiceRes) return;
    if (act === 'ceder' && st.phones) return;
    const r = choiceRes; choiceRes = null;
    showChoices(false); showPhones(false);
    if (window.N4AUDIO) N4AUDIO.sfx('clic');
    r(act);
  }

  function usePhones() {
    if (st.round !== 5 || st.phones) return;
    st.phones = true;
    st.phonesUsedB = true;
    if (window.N4AUDIO) N4AUDIO.sfx('ecouteurs');
    st.expr.sami = 'defi';
    st.bubble = { sami: 'Je ne t’entends pas !' };
    refreshAll();
    $('n4cede').disabled = true;
    $('n4cede').classList.add('locked');
    $('n4phones').classList.add('used');
    $('n4phones').disabled = true;
    $('n4hint').classList.remove('hid');
    $('n4hint').textContent = 'Tu ne peux plus que foncer. Karim le voit.';
    setCam('zoom');
    sayAll(L.phonesOn);
  }

  /* =================================================================
     5. IA DE KARIM
     ================================================================= */
  function decideKarim() {
    if (st.round === 5 && st.phones) return 'ceder';   /* l'engagement est crédible */
    if (st.round >= 7) return 'foncer';                /* il porte ses écouteurs */
    const p = st.plastic ? .5 : 1 / 3;
    if (seriesOf(st.round) === 'A' && st.round === 4 && st.karimFoncesA === 0) return 'foncer';
    return Math.random() < p ? 'foncer' : 'ceder';
  }

  /* =================================================================
     6. DÉROULÉ D'UNE MANCHE
     ================================================================= */
  function resetRound() {
    st.trays = { sami: 'full', karim: 'full' };
    st.phones = false;
    st.karimPhones = st.round >= 7;
    st.bubble = null;
    st.tense = st.round >= 6;
    st.expr = { sami: 'neutre', karim: st.round >= 7 ? 'defi' : 'neutre' };
    st.playerAct = null; st.karimAct = null;
    moveActor('sami', 'home', '');
    moveActor('karim', 'home', '');
    refreshAll();
    front('sami');
    showPhones(false);
    $('n4cede').disabled = false;
    $('n4cede').classList.remove('locked');
    clearCam();
  }

  async function resolveRound(act) {
    st.playerAct = act;
    const karimAct = decideKarim();
    st.karimAct = karimAct;

    st.expr.sami = act === 'foncer' ? 'defi' : 'sueur';
    st.expr.karim = karimAct === 'foncer' ? 'defi' : 'sourire';
    refreshAll();

    if (act === 'foncer') { st.fonces++; moveActor('sami', 'center', 'n4-go'); }
    else { st.cedes++; moveActor('sami', 'back', 'n4-cede'); }

    if (karimAct === 'foncer') {
      st.karimFonces++;
      if (seriesOf(st.round) === 'A') st.karimFoncesA++;
      if (window.N4AUDIO) N4AUDIO.sfx('pas');
      moveActor('karim', 'center', 'n4-charge');
    } else {
      moveActor('karim', 'back', 'n4-cede');
    }
    await wait(680);

    let delta = 0, kind = '';
    if (act === 'foncer' && karimAct === 'foncer') {
      kind = 'crash';
      delta = st.plastic ? -2 : -4;
      st.crashes++;
      st.trays = { sami: 'empty', karim: 'empty' };
      st.expr = { sami: 'panique', karim: 'panique' };
      st.tense = false;
      refreshAll();
      moveActor('sami', 'recoil', 'n4-recoil');
      moveActor('karim', 'recoil', 'n4-recoil');
      if (window.N4AUDIO) N4AUDIO.sfx('verre');
      glassBurst(); flash();
      $('stage').classList.add('n4-shake');
      setTimeout(() => $('stage').classList.remove('n4-shake'), 620);
      setCam('tray');
    } else if (act === 'foncer') {
      kind = 'samiPasse'; delta = 3;
      st.expr = { sami: 'etincelles', karim: 'sourire' };
      refreshAll();
      moveActor('sami', 'past', 'n4-pass');
      moveActor('karim', 'back', 'n4-cede');
      front('sami');
      if (window.N4AUDIO) N4AUDIO.sfx('clin');
    } else if (karimAct === 'foncer') {
      kind = 'karimPasse'; delta = 0;
      st.expr = { sami: 'sueur', karim: 'sourire' };
      refreshAll();
      moveActor('karim', 'past', 'n4-pass');
      moveActor('sami', 'back', 'n4-cede');
      front('karim');
      if (window.N4AUDIO) N4AUDIO.sfx('clin');
    } else {
      kind = 'deuxCedent'; delta = 1;
      st.expr = { sami: 'sourire', karim: 'rire' };
      refreshAll();
      moveActor('sami', 'back', 'n4-cede');
      moveActor('karim', 'back', 'n4-cede');
    }

    st.parts += delta;
    if (seriesOf(st.round) === 'C' && act === 'ceder') st.cededC = true;
    updateHUD();
    await wait(520);

    if (kind === 'crash') await sayAll(L.crash);
    else if (kind === 'samiPasse') await sayAll(L.samiPasse);
    else if (kind === 'karimPasse') await sayAll(L.karimPasse);
    else await sayAll(L.deuxCedent);
    if (st.ended) return;

    const sign = delta > 0 ? '+' : (delta < 0 ? '−' : '');
    $('n4res-delta').innerHTML = delta === 0
      ? `<span class="n4-gain zero">0 part</span>`
      : `<span class="n4-gain${delta < 0 ? ' neg' : ''}">${sign}${Math.abs(delta)} part${Math.abs(delta) > 1 ? 's' : ''}</span>`;
    $('n4res-txt').innerHTML = `Karim a <b>${karimAct === 'foncer' ? 'foncé' : 'cédé'}</b>.` +
      (st.plastic && kind === 'crash' ? ' <small>(plateaux en plastique)</small>' : '');
    showResult(true);

    await new Promise(res => { resultRes = res; });
    showResult(false);
    setTense(false);
  }

  function continueRound() {
    if (!resultRes) return;
    const r = resultRes; resultRes = null;
    if (window.N4AUDIO) N4AUDIO.sfx('clic');
    r();
  }

  /* =================================================================
     7. BOUCLE PRINCIPALE
     ================================================================= */
  async function rounds() {
    while (st.round < TOTAL_ROUNDS && !st.ended) {
      st.round++;
      resetRound();
      updateHUD();
      const s = seriesOf(st.round);
      banner(`Série ${s} · ${roundInSeries(st.round)} / ${seriesTotal(s)}`);

      if (s === 'B' && !saidB) {
        saidB = true;
        setCam('hall');
        await sayAll(L.serieB);
        if (st.ended) return;
      }
      if (s === 'C' && !saidC) {
        saidC = true;
        setCam('zoom');
        await sayAll(L.serieC);
        if (st.ended) return;
      }
      if (st.round === 6 && !st.phonesUsedB && !saidIgnored) {
        saidIgnored = true;
        await sayAll(L.phonesIgnored);
        if (st.ended) return;
      }

      /* hésitation : Sami tremble un peu avant de choisir */
      if (st.round >= 3) {
        st.expr.sami = 'hesitation';
        refreshActor('sami');
        setTimeout(() => {
          if (st && !st.ended && st.round === st.round && choiceRes) {
            st.expr.sami = 'neutre'; refreshActor('sami');
          }
        }, 1400);
      }

      const act = await askChoice();
      if (st.ended) return;
      await resolveRound(act);
      if (st.ended) return;
    }
    if (!st.ended) await finish();
  }

  /* =================================================================
     8. FIN DE NIVEAU
     ================================================================= */
  async function finish() {
    st.ended = true;
    showChoices(false); showResult(false); showPhones(false); ghost('');
    $('n4hud').classList.add('hid');
    st.phones = false; st.karimPhones = false; st.bubble = null;
    st.trays = { sami: st.crashes ? 'empty' : 'full', karim: st.crashes ? 'empty' : 'full' };
    st.golden = !!(st.phonesUsedB && st.cededC && st.crashes === 0);
    st.expr = st.golden
      ? { sami: 'etincelles', karim: 'sourire' }
      : { sami: 'sueur', karim: 'panique' };
    st.tense = false;
    moveActor('sami', 'home', st.golden ? 'n4-hop' : '');
    moveActor('karim', 'home', '');
    refreshAll();
    setCam(st.golden ? 'hall' : null);

    if (st.golden) {
      if (window.N4AUDIO) { N4AUDIO.sfx('dore'); N4AUDIO.sfx('confetti'); }
      confetti();
      await wait(500);
    }
    await sayAll(st.golden ? L.finDoree : (st.crashes === 0 && L.finTiedeCalme ? L.finTiedeCalme : L.finTiede));

    const stars = 1 + (st.phonesUsedB ? 1 : 0) + (st.cededC ? 1 : 0);
    const stats = {
      rounds: TOTAL_ROUNDS,
      parts: st.parts,
      crashes: st.crashes,
      fonces: st.fonces,
      cedes: st.cedes,
      karimFonces: st.karimFonces,
      phonesB: !!st.phonesUsedB,
      cededC: !!st.cededC,
      plastic: !!st.plastic,
      history: st.history,
      ending: st.golden ? 'doree' : 'tiede'
    };
    try { PROG.record(4, { stars, golden: st.golden, stats }); } catch (e) {}
    await wait(450);
    const done = { level: 4, golden: st.golden, stars, stats };
    exit();
    if (window.VICTOIRE) VICTOIRE.show(done);
  }

  function confetti() {
    const host = $('n4fx'); if (!host) return;
    host.innerHTML = '';
    const C = ['#F4B942', '#FF8A7A', '#5FD3CE', '#D2A8F0', '#FFF4DE'];
    for (let i = 0; i < 56; i++) {
      const d = document.createElement('i');
      d.className = 'n4-cf';
      d.style.cssText = `left:${Math.random() * 100}%;background:${C[i % 5]};` +
        `--dx:${(Math.random() - .5) * 240}px;--rt:${Math.random() * 720}deg;` +
        `animation-duration:${2.6 + Math.random() * 2.6}s;animation-delay:${Math.random() * .9}s`;
      host.appendChild(d);
    }
  }

  /* =================================================================
     9. CYCLE DE VIE
     ================================================================= */
  function start() {
    if (active) return;
    active = true; window.N4ACTIVE = true;
    chain = Promise.resolve(); cur = null;
    saidB = saidC = saidIgnored = false;

    st = {
      round: 0, parts: 0,
      phones: false, karimPhones: false,
      phonesUsedB: false, cededC: false,
      crashes: 0, fonces: 0, cedes: 0, karimFonces: 0, karimFoncesA: 0,
      history: [], plastic: false,
      expr: { sami: 'neutre', karim: 'neutre' },
      trays: { sami: 'full', karim: 'full' },
      bubble: null, tense: false,
      playerAct: null, karimAct: null,
      golden: false, ended: false
    };

    hideAll();
    $('stage').classList.add('cine');
    $('n4').classList.remove('hid');
    $('n4hud').classList.remove('hid');
    $('n4fx').innerHTML = '';
    $('n4hud').classList.remove('hid');
    showChoices(false); showResult(false); showPhones(false); ghost('');
    $('n4art').classList.add('hid');
    $('n4art').classList.remove('in', 'out');
    buildScene();
    updateHUD();

    try { if (typeof songStop === 'function') songStop(); } catch (e) {}
    try { $('lyr').textContent = ''; $('lyr').style.opacity = ''; } catch (e) {}

    oldBoxClick = $('box').onclick;
    $('box').onclick = advance;
    if (window.N4AUDIO) { N4AUDIO.startMusic(); N4AUDIO.duck(false); }

    (async () => {
      /* carton-titre : illustration plein écran, puis zoom sur le couloir */
      $('n4art').classList.remove('hid');
      $('n4art').classList.add('in');
      await wait(4400);
      $('n4art').classList.add('out');
      await wait(700);
      $('n4art').classList.add('hid');
      $('n4art').classList.remove('in', 'out');

      setCam('hall');
      await sayAll(L.intro);
      if (st.ended) return;
      clearCam();
      await sayAll(L.regles);
      if (st.ended) return;
      clearCam();
      await rounds();
    })();
  }

  function exit() {
    active = false; window.N4ACTIVE = false;
    clearTimers();
    if (cur) { clearTimeout(cur.timer); clearTimeout(cur.auto); cur = null; }
    choiceRes = resultRes = null;
    try { if (window.VOX) VOX.stop(); } catch (e) {}
    try { if (window.VOIXOFF) VOIXOFF.stop(); } catch (e) {}
    if (window.N4AUDIO) { N4AUDIO.stopMusic(); N4AUDIO.duck(false); }
    $('n4').classList.add('hid');
    $('box').classList.add('hid');
    $('cap').classList.remove('on');
    $('n4art').classList.add('hid');
    $('n4art').classList.remove('in', 'out');
    $('n4fx').innerHTML = '';
    $('lyr').textContent = '';
    $('cap').textContent = '';
    $('stage').classList.remove('cine', 'n4-shake');
    clearCam();
    if (oldBoxClick) $('box').onclick = oldBoxClick;
    else $('box').onclick = () => {};
  }

  /* =================================================================
     10. BRANCHEMENTS DOM
     ================================================================= */
  function bind() {
    $('n4go').onclick = () => choose('foncer');
    $('n4cede').onclick = () => choose('ceder');
    $('n4phones').onclick = usePhones;
    $('n4res-go').onclick = continueRound;
    const mode = $('n4mode');
    if (mode) mode.onclick = () => {
      if (mode.disabled) return;
      st.plastic = !st.plastic;
      if (window.N4AUDIO) N4AUDIO.sfx('clic');
      updateHUD();
      banner(st.plastic ? 'Plateaux en plastique · casse à −2' : 'Plateaux en verre · casse à −4');
    };

    addEventListener('keydown', e => {
      if (!active) return;
      const boxOpen = !$('box').classList.contains('hid');
      if (e.code === 'Space' || e.code === 'Enter') {
        if (!$('n4choices').classList.contains('hid')) { e.preventDefault(); choose('foncer'); }
        else if (!$('n4result').classList.contains('hid')) { e.preventDefault(); continueRound(); }
        else if (boxOpen) { e.preventDefault(); advance(); }
      }
      if (!$('n4choices').classList.contains('hid')) {
        if (e.key === 'ArrowRight' || e.key === '1') choose('foncer');
        if (e.key === 'ArrowLeft' || e.key === '2') choose('ceder');
        if (e.key === 'p' || e.key === 'P') usePhones();
      }
    });
  }

  function safeBind() {
    try { bind(); window.N4BIND = 'ok'; }
    catch (e) { window.N4BIND = (e && e.message) + ' | ' + (e && e.stack); }
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', safeBind);
  else safeBind();

  return {
    start, exit, advance, continueRound,
    get state() { return st; },
    TOTAL_ROUNDS, SERIES
  };
})();
