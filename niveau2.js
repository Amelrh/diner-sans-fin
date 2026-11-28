/* =====================================================================
   niveau2.js — « Le Gros Gâteau » : moteur complet du niveau 2
   ---------------------------------------------------------------------
   Fidèle au game design document :
     - 9 manches maximum, 6 bougies de rembobinage ;
     - manches 1-3 : Sara est prudente (elle grignote toujours) ;
     - manches 4-9 : Sara est copieuse (elle refait TON choix précédent) ;
     - gains cachés : (P,P)=(4,4) (P,G)=(0,3) (G,P)=(3,0) (G,G)=(3,3) ;
     - le rembobinage rejoue la manche avec l'action de Sara FIGÉE : seul le
       joueur change, et l'écran montre « avant → maintenant » ;
     - pari de Sara à la manche 4 : « si je porte, elle fait quoi ? » ;
     - deux fins : silence tiède (G,G) et silence doré (P,P) ;
     - réactions de Karim (gourmand, rire de la chute) et de Mamie (laser,
       approbation, compassion).
   Aucun écran de texte, aucune mention « faux / bonne réponse ».
   ===================================================================== */
window.N2 = (function () {
  const L = window.N2LINES;
  const PAY = { PP: [4, 4], PG: [0, 3], GP: [3, 0], GG: [3, 3] };
  const MAX_ROUNDS = 9, CANDLES = 6, SILENCE_FROM = 6, SILENCE_RUN = 3;

  let st = null, cur = null, choiceRes = null, betRes = null,
      resultRes = null, active = false, busy = false, chain = Promise.resolve(),
      oldBoxClick = null, timers = [];

  const wait = ms => new Promise(r => { const t = setTimeout(r, ms); timers.push(t); });
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  /* =================================================================
     1. DIALOGUE — réutilise la boîte #box du niveau 1 (même grammaire)
     ================================================================= */
  function say(line) {
    chain = chain.then(() => one(line));
    return chain;
  }
  function sayAll(lines) {
    (lines || []).forEach(l => say(l));
    return chain;
  }

  function one(line) {
    return new Promise(resolve => {
      cur = { l: line, res: resolve, typed: false, timer: null, auto: null };
      if (window.N2AUDIO) N2AUDIO.duck(true);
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

    /* expression du personnage + décor */
    if (l.expr) { st.expr[l.who.toLowerCase()] = l.expr; }
    renderScene();

    /* effets sonores de la réplique */
    if (l.fx && window.N2AUDIO) N2AUDIO.sfx(l.fx);
    if (l.fx === 'rire' && window.VOX && VOX.ready()) {
      try { VOX.react(l.who === 'N' ? 'Karim' : l.who, 'laugh', 0); } catch (e) {}
    }
    if (l.fx === 'win' && window.VOX && VOX.ready()) {
      try { VOX.react(l.who === 'N' ? 'Mamie' : l.who, 'win', 0); } catch (e) {}
    }

    /* cartouche de lieu */
    if (l.cap) {
      const c = $('cap'); c.textContent = l.cap;
      c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
    }

    /* frappe du texte */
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
    /* 1) vraie prise enregistrée si elle existe (voix-off/n2_XX.mp3) */
    try {
      if (window.VOIXOFF && VOIXOFF.has(l.id)) {
        VOIXOFF.say(l.id, { onend: () => {} });
        return VOIXOFF.dur(l.id);
      }
    } catch (e) {}
    /* 2) moteur cartoon : aucune réplique ne reste muette */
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
    if (!cur.typed) {                       /* 1er clic : finir la frappe */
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
    if (window.N2AUDIO) N2AUDIO.duck(false);
    const r = cur.res; cur = null; r();
  }

  /* =================================================================
     2. DÉCOR
     ================================================================= */
  function renderScene() {
    $('sv').innerHTML = N2ART.salle(st);
    try { setT(1200); } catch (e) {}       /* la pendule reste à 20:00 */
  }

  function flash() {
    const f = $('flash'); f.style.animation = 'none'; void f.offsetWidth;
    f.style.animation = 'fa 1.1s ease-out';
  }

  function confetti() {
    const host = $('n2fx');
    host.innerHTML = '';
    const C = ['#F4B942', '#FF8A7A', '#5FD3CE', '#D2A8F0', '#FFF4DE'];
    for (let i = 0; i < 52; i++) {
      const d = document.createElement('i');
      d.className = 'n2-cf';
      d.style.cssText = `left:${Math.random() * 100}%;background:${C[i % 5]};` +
        `--dx:${(Math.random() - .5) * 220}px;--rt:${Math.random() * 720}deg;` +
        `animation-duration:${2.6 + Math.random() * 2.6}s;animation-delay:${Math.random() * .9}s`;
      host.appendChild(d);
    }
  }

  /* =================================================================
     3. HUD
     ================================================================= */
  function updateHUD() {
    $('n2r').textContent = Math.max(1, st.round);
    $('n2ps').textContent = st.parts.sami;
    $('n2pa').textContent = st.parts.sara;
    const c = $('n2candles');
    let h = '';
    for (let i = 0; i < CANDLES; i++) {
      const on = i < st.candles;
      h += `<svg viewBox="0 0 12 26" class="n2-candle${on ? '' : ' out'}" aria-hidden="true">
        <rect x="4.5" y="8" width="3" height="16" rx="1.5" fill="${on ? '#FFF4DE' : '#6B5A62'}"/>
        ${on ? `<path class="n2-flame" d="M6,0q3,5 0,8q-3,-3 0,-8Z" fill="#FFDF6B"/>` : ''}
      </svg>`;
    }
    c.innerHTML = h;
  }

  function banner(txt) {
    const b = $('n2banner');
    b.textContent = txt;
    b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  }

  function showChoices(on) {
    $('n2choices').classList.toggle('hid', !on);
    $('n2hint').classList.toggle('hid', !on);
  }

  function showResult(on) {
    $('n2result').classList.toggle('hid', !on);
  }

  function ghost(txt) {
    const g = $('n2ghost');
    if (!txt) { g.classList.add('hid'); return; }
    g.innerHTML = txt;
    g.classList.remove('hid');
  }

  /* =================================================================
     4. CHOIX DU JOUEUR
     ================================================================= */
  function askChoice() {
    return new Promise(res => {
      choiceRes = res;
      showChoices(true);
      ghost(st.lastAttempt
        ? `<b>Avant</b> ${chip(st.lastAttempt)} <span class="n2-arrow">→</span> <b>Maintenant</b> ?`
        : '');
    });
  }

  const chip = a => `<span class="n2-chip ${a === 'P' ? 'p' : 'g'}">${a === 'P' ? 'Porter' : 'Grignoter'}</span>`;

  function pick(a) {
    if (!choiceRes) return;
    const r = choiceRes; choiceRes = null;
    showChoices(false);
    if (window.N2AUDIO) N2AUDIO.sfx('clic');
    r(a);
  }

  /* =================================================================
     5. MANCHE
     ================================================================= */
  function decideSara() {
    if (st.round <= 3) return 'G';                    /* prudente */
    const prev = st.history[st.history.length - 1];   /* copieuse */
    return prev ? prev.a : 'G';
  }

  async function resolveRound(a) {
    busy = true;
    const sara = st.saraAct, key = a + sara;
    const [ps, pa] = PAY[key];

    st.history.push({ round: st.round, a, sara, key });
    if (a === 'P' && st.firstCarry === null) st.firstCarry = st.round;
    st.parts.sami += ps; st.parts.sara += pa;
    st.lastAttempt = a;
    updateHUD();

    if (key === 'PG') {
      /* le joueur porte seul : le gâteau penche, puis tombe */
      st.expr = { sami: 'sueur', sara: 'surprise', karim: 'surprise', mamie: 'sueur' };
      st.cake = 'carry'; st.tilt = 7; st.cls = { sami: 'n2-lean-r' };
      renderScene(); if (window.N2AUDIO) N2AUDIO.sfx('grince');
      await wait(650);
      st.cake = 'fall'; st.tilt = 0; st.cls = { karim: 'n2-laugh' }; st.falls++;
      renderScene(); if (window.N2AUDIO) N2AUDIO.sfx('chute'); flash();
      await wait(420);
      await sayAll(L.porterSeul);
    } else if (key === 'PP') {
      st.carries++;
      st.cake = 'carry'; st.tilt = 0;
      st.expr = { sami: 'etincelles', sara: 'surprise', karim: 'gourmand', mamie: 'coeur' };
      st.cls = { sami: 'n2-lean-r', sara: 'n2-lean-l' };
      renderScene(); if (window.N2AUDIO) N2AUDIO.sfx('pas');
      await wait(420);
      await sayAll(L.porterDeux);
    } else if (key === 'GP') {
      st.expr = { sami: 'gourmand', sara: 'sueur', karim: 'rire', mamie: 'sueur' };
      st.cake = 'carry'; st.tilt = 6; st.cls = { sara: 'n2-lean-l' };
      renderScene(); if (window.N2AUDIO) N2AUDIO.sfx('grince');
      await wait(600);
      st.cake = 'fall'; st.tilt = 0; st.falls++;
      renderScene(); if (window.N2AUDIO) N2AUDIO.sfx('chute'); flash();
      await wait(400);
      await sayAll(L.porterSeulSara || L.porterSeul);
    } else {
      st.expr = { sami: 'neutre', sara: 'neutre', karim: 'gourmand', mamie: 'neutre' };
      st.cake = 'idle'; st.cls = {};
      renderScene();
      await sayAll(L.grignoter);
    }

    /* panneau de résultat + possibilité de rembobiner */
    $('n2res-parts').innerHTML =
      `<span class="n2-gain">Sami +${ps}</span><span class="n2-gain sara">Sara +${pa}</span>`;
    $('n2res-sara').innerHTML = `Sara a <b>${sara === 'P' ? 'porté' : 'grignoté'}</b>.`;
    $('n2res-rw').disabled = st.candles <= 0;
    $('n2res-rw').innerHTML = `⏪ Rembobiner <small>(${st.candles})</small>`;
    showResult(true);

    const again = await new Promise(res => { resultRes = res; });
    showResult(false);
    busy = false;
    return again;      /* true = la manche est rejouée */
  }

  /* Rembobinage : on annule la manche, l'action de Sara reste figée. */
  function rewindRound() {
    if (!resultRes) return;
    if (st.candles <= 0) return;
    st.candles--; st.rewinds++;
    const last = st.history.pop();
    if (last) {
      st.parts.sami -= PAY[last.key][0];
      st.parts.sara -= PAY[last.key][1];
      if (last.key === 'PG' || last.key === 'GP') st.falls = Math.max(0, st.falls - 1);
      if (last.key === 'PP') st.carries = Math.max(0, st.carries - 1);
    }
    st.cake = 'idle'; st.tilt = 0; st.cls = {};
    st.expr = { sami: 'neutre', sara: 'neutre', karim: 'gourmand', mamie: 'neutre' };
    renderScene(); updateHUD();
    if (window.N2AUDIO) N2AUDIO.sfx('grince');
    $('stage').classList.add('n2-rewind');
    setTimeout(() => $('stage').classList.remove('n2-rewind'), 750);
    flash();
    const r = resultRes; resultRes = null;
    if (st.rewinds === 1) sayAll(L.rewind);   /* la leçon, une seule fois */
    r(true);
  }

  function continueRound() {
    if (!resultRes) return;
    const r = resultRes; resultRes = null;
    r(false);
  }

  /* =================================================================
     6. PARI DE SARA (manche 4)
     ================================================================= */
  function askBet() {
    return new Promise(res => {
      betRes = res;
      $('n2bet').classList.remove('hid');
    });
  }
  function pickBet(v) {
    if (!betRes) return;
    $('n2bet').classList.add('hid');
    const r = betRes; betRes = null;
    if (window.N2AUDIO) N2AUDIO.sfx('clic');
    r(v);
  }

  async function bet() {
    await sayAll(L.pari);
    const truth = decideSara();               /* ce que Sara fera à la manche 4 */
    const ans = await askBet();
    st.bet = ans;
    st.betCorrect = (ans === 'porte' && truth === 'P') || (ans === 'grignote' && truth === 'G');
    if (st.betCorrect) { st.parts.sami += 1; updateHUD(); }
    await sayAll(st.betCorrect ? L.pariGagne : L.pariPerdu);
  }

  /* =================================================================
     7. FIN DE NIVEAU
     ================================================================= */
  function silenceReached() {
    if (st.round >= MAX_ROUNDS) return true;
    if (st.round < SILENCE_FROM) return false;
    const h = st.history.slice(-SILENCE_RUN);
    return h.length === SILENCE_RUN &&
      h.every(x => x.key === h[0].key) &&
      (h[0].key === 'PP' || h[0].key === 'GG');
  }

  async function finish() {
    st.ended = true;
    showChoices(false); showResult(false); ghost('');
    $('n2hud').classList.add('hid');
    const last = st.history[st.history.length - 1] || { key: 'GG' };
    const golden = last.key === 'PP';
    st.golden = golden;
    st.cake = golden ? 'carry' : 'idle';
    st.tilt = 0;
    st.cls = golden ? { sami: 'n2-lean-r', sara: 'n2-lean-l' } : {};
    st.expr = golden
      ? { sami: 'etincelles', sara: 'coeur', karim: 'gourmand', mamie: 'coeur' }
      : { sami: 'neutre', sara: 'neutre', karim: 'surprise', mamie: 'neutre' };
    renderScene();

    if (golden) {
      if (window.N2AUDIO) { N2AUDIO.sfx('confetti'); N2AUDIO.sfx('dore'); }
      confetti();
    } else if (window.N2AUDIO) N2AUDIO.sfx('bougie');

    await sayAll(golden ? L.finDoree : L.finTiede);
    if (golden && st.falls > 0) await sayAll(L.finDoreePersist);

    const stars = 1 + (golden ? 1 : 0) + (golden && st.falls > 0 ? 1 : 0);
    const stats = {
      rounds: st.round,
      firstCarryRound: st.firstCarry,
      falls: st.falls,
      carries: st.carries,
      rewinds: st.rewinds,
      candlesLeft: st.candles,
      bet: st.bet,
      betCorrect: !!st.betCorrect,
      ending: golden ? 'doree' : 'tiede',
      partsSami: st.parts.sami,
      partsSara: st.parts.sara,
      saraCopyPhase: st.round > 3
    };
    try { PROG.record(2, { stars, golden, stats }); } catch (e) {}
    await wait(500);
    const done = { level: 2, golden, stars, stats };
    exit();
    if (window.VICTOIRE) VICTOIRE.show(done);
  }

  /* =================================================================
     8. BOUCLE PRINCIPALE
     ================================================================= */
  async function rounds() {
    while (!st.ended) {
      st.round++;
      updateHUD();
      banner('Manche ' + st.round);

      if (st.round === 1) await sayAll(L.prudent.slice(0, 2));
      if (st.round === 4) { await sayAll(L.copie); await bet(); }

      st.saraAct = decideSara();

      let settled = false;
      while (!settled) {
        const a = await askChoice();
        const again = await resolveRound(a);
        if (again) { ghost(''); continue; }     /* rembobinage : on rejoue */
        ghost('');
        settled = true;
      }
      if (silenceReached()) { await finish(); return; }
    }
  }

  /* =================================================================
     9. CYCLE DE VIE
     ================================================================= */
  function start() {
    if (active) return;
    active = true; window.N2ACTIVE = true;
    busy = false; chain = Promise.resolve(); cur = null;

    st = {
      round: 0, candles: CANDLES, parts: { sami: 0, sara: 0 },
      saraAct: null, history: [], rewinds: 0, falls: 0, carries: 0,
      firstCarry: null, bet: null, betCorrect: null, lastAttempt: null,
      expr: { sami: 'neutre', sara: 'neutre', karim: 'gourmand', mamie: 'neutre' },
      cls: {}, cake: 'idle', tilt: 0, golden: false, ended: false, phase: 'intro'
    };

    hideAll();
    $('stage').classList.add('cine');
    $('n2').classList.remove('hid');
    $('n2hud').classList.remove('hid');
    $('n2fx').innerHTML = '';
    showChoices(false); showResult(false); ghost('');
    $('n2bet').classList.add('hid');
    renderScene();
    updateHUD();

    /* coupe la musique du menu et son sous-titre, comme le niveau 1 */
    try { if (typeof songStop === 'function') songStop(); } catch (e) {}
    try { $('lyr').textContent = ''; $('lyr').style.opacity = ''; } catch (e) {}

    oldBoxClick = $('box').onclick;
    $('box').onclick = advance;
    if (window.N2AUDIO) { N2AUDIO.startMusic(); N2AUDIO.duck(false); }

    (async () => {
      /* tableau d'ouverture (illustration du niveau) */
      $('n2art').classList.remove('hid');
      $('n2art').classList.add('in');
      await wait(2600);
      $('n2art').classList.add('out');
      await wait(650);
      $('n2art').classList.add('hid');
      $('n2art').classList.remove('in', 'out');

      await sayAll(L.intro);
      if (st.ended) return;
      await rounds();
    })();
  }

  function exit() {
    active = false; window.N2ACTIVE = false;
    clearTimers();
    if (cur) { clearTimeout(cur.timer); clearTimeout(cur.auto); cur = null; }
    choiceRes = betRes = resultRes = null;
    try { if (window.VOX) VOX.stop(); } catch (e) {}
    try { if (window.VOIXOFF) VOIXOFF.stop(); } catch (e) {}
    if (window.N2AUDIO) { N2AUDIO.stopMusic(); N2AUDIO.duck(false); }
    $('n2').classList.add('hid');
    $('box').classList.add('hid');
    $('cap').classList.remove('on');
    $('n2art').classList.add('hid');
    $('lyr').textContent = '';
    $('cap').textContent = '';
    $('stage').classList.remove('cine', 'n2-rewind');
    if (oldBoxClick) $('box').onclick = oldBoxClick;
    else $('box').onclick = () => {};
  }

  /* =================================================================
     10. BRANCHEMENTS DOM
     ================================================================= */
  function bind() {
    $('n2p').onclick = () => pick('P');
    $('n2g').onclick = () => pick('G');
    $('n2res-go').onclick = continueRound;
    $('n2res-rw').onclick = rewindRound;
    $('n2bet').addEventListener('click', e => {
      const b = e.target.closest('[data-v]');
      if (b) pickBet(b.dataset.v);
    });
    /* le clavier fait la même chose que la souris */
    addEventListener('keydown', e => {
      if (!active) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (!$('n2choices').classList.contains('hid')) { e.preventDefault(); pick('P'); }
        else if (!$('n2result').classList.contains('hid')) { e.preventDefault(); continueRound(); }
        else { e.preventDefault(); advance(); }
      }
      if (e.key === 'r' || e.key === 'R') {
        if (!$('n2result').classList.contains('hid')) rewindRound();
      }
    });
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', bind);
  else bind();

  return {
    start, exit, advance,
    get state() { return st; },
    /* exposé pour les tests et l'écran de statistiques */
    PAY, MAX_ROUNDS, CANDLES
  };
})();
