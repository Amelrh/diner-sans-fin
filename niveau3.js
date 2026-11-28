/* =====================================================================
   niveau3.js — « Les bocaux de Mamie » : moteur complet du niveau 3
   ---------------------------------------------------------------------
   Fidèle au game design document :
     PHASE A — 4 manches, 6 bougies de rembobinage
       · trois bocaux : Makroud (2 parts), Biscuits (1 part), Baklawa (3 parts) ;
       · Mamie surveille UN bocal en secret ; si Sami prend celui-là, il ne
         gagne rien (« Je t'attendais »), sinon il gagne la valeur du bocal ;
       · l'IA de Mamie maximise (fréquence de choix × valeur), avec 10 % de
         hasard, pour rester lisible mais jamais mécanique ;
       · le rembobinage SURPREND : Mamie ne rejoue JAMAIS le même bocal, et
         l'écran montre « Avant → Maintenant » ;
       · le carnet de Mamie note les habitudes (page 1, page 2…).
     PHASE B — 10 jetons, 10 manches
       · Sami répartit 10 jetons entre les trois bocaux ;
       · chaque manche tire un jeton au hasard ; Mamie parie sur un bocal ;
         jeton chez Mamie = 0, ailleurs = valeur du bocal ;
       · un bocal à 0 jeton s'endort ;
       · à la moitié, Sami peut redistribuer : on compare l'exploitabilité de
         la PREMIÈRE et de la DERNIÈRE répartition ;
       · exploitabilité = part du bocal le plus chargé − 1/3. Sous 0,10, Mamie
         ne peut plus deviner : c'est le silence doré.
     Aucun écran de texte, aucune mention « faux / bonne réponse ».
   ===================================================================== */
window.N3 = (function () {
  const L = window.N3LINES;
  const VALUE = { makroud: 2, biscuits: 1, baklawa: 3 };
  const NAME  = { makroud: 'Makroud', biscuits: 'Biscuits', baklawa: 'Baklawa' };
  const KEYS  = ['makroud', 'biscuits', 'baklawa'];
  const PHASE_A_ROUNDS = 4, CANDLES = 6;
  const PHASE_B_ROUNDS = 10, TOKENS = 10, EXPLOIT_MAX = 0.10;

  let st = null, cur = null, pickRes = null, resultRes = null,
      distRes = null, active = false, busy = false, chain = Promise.resolve(),
      oldBoxClick = null, timers = [], saidQuatre = false, saidRewind = false;

  const wait = ms => new Promise(r => { const t = setTimeout(r, ms); timers.push(t); });
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const rnd = n => Math.floor(Math.random() * n);

  /* =================================================================
     1. DIALOGUE — même boîte #box que les niveaux 1 et 2
     ================================================================= */
  function say(line) { chain = chain.then(() => one(line)); return chain; }
  function sayAll(lines) { (lines || []).forEach(l => say(l)); return chain; }

  function one(line) {
    return new Promise(resolve => {
      cur = { l: line, res: resolve, typed: false, timer: null, auto: null };
      if (window.N3AUDIO) N3AUDIO.duck(true);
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

    if (l.expr) { st.expr[l.who.toLowerCase()] = l.expr; }
    renderScene();

    if (l.fx && window.N3AUDIO) N3AUDIO.sfx(l.fx);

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
    if (window.N3AUDIO) N3AUDIO.duck(false);
    const r = cur.res; cur = null; r();
  }

  /* =================================================================
     2. DÉCOR
     ================================================================= */
  function renderScene() {
    $('sv').innerHTML = N3ART.cuisine(st);
  }

  function flash() {
    const f = $('flash'); if (!f) return;
    f.style.animation = 'none'; void f.offsetWidth;
    f.style.animation = 'fa 1.1s ease-out';
  }

  function confetti() {
    const host = $('n3fx'); if (!host) return;
    host.innerHTML = '';
    const C = ['#F4B942', '#FF8A7A', '#5FD3CE', '#D2A8F0', '#FFF4DE'];
    for (let i = 0; i < 56; i++) {
      const d = document.createElement('i');
      d.className = 'n3-cf';
      d.style.cssText = `left:${Math.random() * 100}%;background:${C[i % 5]};` +
        `--dx:${(Math.random() - .5) * 240}px;--rt:${Math.random() * 720}deg;` +
        `animation-duration:${2.6 + Math.random() * 2.6}s;animation-delay:${Math.random() * .9}s`;
      host.appendChild(d);
    }
  }

  /* =================================================================
     3. HUD
     ================================================================= */
  function updateHUD() {
    const inB = st.phase === 'B';
    $('n3r').textContent = inB ? Math.max(1, st.bround) : Math.max(1, st.round);
    $('n3of').textContent = '/' + (inB ? PHASE_B_ROUNDS : PHASE_A_ROUNDS);
    $('n3parts').textContent = inB ? st.bparts : st.parts;
    $('n3lab').textContent = inB ? 'Jeton' : 'Manche';

    const c = $('n3candles');
    let h = '';
    for (let i = 0; i < CANDLES; i++) {
      const on = i < st.candles;
      h += `<svg viewBox="0 0 12 26" class="n3-candle${on ? '' : ' out'}" aria-hidden="true">
        <rect x="4.5" y="8" width="3" height="16" rx="1.5" fill="${on ? '#FFF4DE' : '#6B5A62'}"/>
        ${on ? `<path class="n3-flame" d="M6,0q3,5 0,8q-3,-3 0,-8Z" fill="#FFDF6B"/>` : ''}
      </svg>`;
    }
    c.innerHTML = h;
  }

  function banner(txt) {
    const b = $('n3banner');
    b.textContent = txt;
    b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  }

  function ghost(txt) {
    const g = $('n3ghost');
    if (!txt) { g.classList.add('hid'); g.innerHTML = ''; return; }
    g.innerHTML = txt;
    g.classList.remove('hid');
  }

  const chip = k => `<span class="n3-chip ${k}">${NAME[k]}</span>`;

  function showJars(on) {
    $('n3jars').classList.toggle('hid', !on);
    $('n3hint').classList.toggle('hid', !on);
  }
  function showResult(on) { $('n3result').classList.toggle('hid', !on); }
  function showDist(on) { $('n3dist').classList.toggle('hid', !on); }

  /* =================================================================
     4. PHASE A — choix du joueur
     ================================================================= */
  function askPick() {
    return new Promise(res => {
      pickRes = res;
      showJars(true);
      ghost(st.lastPick
        ? `<b>Avant</b> ${chip(st.lastPick)} <span class="n3-arrow">→</span> <b>Maintenant</b> ?`
        : '');
    });
  }

  function pick(k) {
    if (!pickRes) return;
    const r = pickRes; pickRes = null;
    showJars(false);
    if (window.N3AUDIO) N3AUDIO.sfx('clic');
    r(k);
  }

  /* IA de Mamie : maximise (fréquence × valeur), 10 % de hasard.
     `avoid` interdit le bocal joué juste avant un rembobinage. */
  function chooseWatch(avoid) {
    const freq = { makroud: 1, biscuits: 1, baklawa: 1 };   /* lissage */
    (st.history || []).forEach(h => { freq[h.pick] += 1; });
    let best = KEYS.filter(k => k !== avoid);
    if (!best.length) best = KEYS.slice();

    if (Math.random() < 0.10) return best[rnd(best.length)];

    let top = -1, pool = [];
    best.forEach(k => {
      const s = freq[k] * VALUE[k];
      if (s > top) { top = s; pool = [k]; }
      else if (s === top) pool.push(k);
    });
    return pool[rnd(pool.length)];
  }

  async function resolveRound(k) {
    busy = true;
    const watch = st.pendingWatch || (st.pendingWatch = chooseWatch(st.avoidWatch));
    const caught = (k === watch);
    const gain = caught ? 0 : VALUE[k];

    st.history.push({ round: st.round, pick: k, watch, gain, caught });
    st.parts += gain;
    st.lastPick = k;
    st.avoidWatch = null;
    updateHUD();

    /* mise en scène */
    st.focus = k;
    st.jars = {};
    KEYS.forEach(x => { st.jars[x] = x === watch ? 'watch' : (x === k ? 'taken' : 'glow'); });
    st.expr = { sami: caught ? 'surprise' : 'etincelles', mamie: caught ? 'triomphe' : 'reflexion' };
    st.cls = {};
    renderScene();
    if (window.N3AUDIO) N3AUDIO.sfx(caught ? 'magie' : 'jeton');
    await wait(520);

    if (caught) {
      st.book = 'write';
      renderScene();
      if (window.N3AUDIO) N3AUDIO.sfx('page');
      await wait(600);
      if (k === 'baklawa') await sayAll(L.caughtBaklawa);
      else await sayAll(L.caught);
    } else {
      st.book = 'write';
      renderScene();
      if (window.N3AUDIO) N3AUDIO.sfx('page');
      await wait(500);
      if (k === 'baklawa') await sayAll(L.gainBaklawa);
      else if (k === 'biscuits') await sayAll(L.gainBiscuits);
      else await sayAll(L.gain);
    }

    /* résultat + rembobinage */
    $('n3res-gain').innerHTML = gain > 0
      ? `<span class="n3-gain">+${gain} part${gain > 1 ? 's' : ''}</span>`
      : `<span class="n3-gain zero">0 part</span>`;
    $('n3res-txt').innerHTML = caught
      ? `Mamie surveillait <b>${NAME[watch]}</b>.`
      : `Mamie surveillait <b>${NAME[watch]}</b>.`;
    $('n3res-rw').disabled = st.candles <= 0;
    $('n3res-rw').innerHTML = `⏪ Rembobiner <small>(${st.candles})</small>`;
    showResult(true);

    const again = await new Promise(res => { resultRes = res; });
    showResult(false);
    st.focus = null;
    busy = false;
    return again;
  }

  /* Rembobinage : on annule la manche, et Mamie change de bocal. */
  function rewindRound() {
    if (!resultRes || st.candles <= 0) return;
    st.candles--; st.rewinds++;
    const last = st.history.pop();
    if (last) {
      st.parts -= last.gain;
      st.avoidWatch = last.watch;          /* elle ne répète jamais */
    }
    st.pendingWatch = null;
    st.book = 'closed';
    st.jars = {}; st.expr = { sami: 'neutre', mamie: 'neutre' };
    renderScene(); updateHUD();
    if (window.N3AUDIO) N3AUDIO.sfx('magie');
    $('stage').classList.add('n3-rewind');
    setTimeout(() => $('stage').classList.remove('n3-rewind'), 780);
    flash();

    const r = resultRes; resultRes = null;
    if (!saidRewind) { saidRewind = true; sayAll(L.rewind); }
    r(true);
  }

  function continueRound() {
    if (!resultRes) return;
    const r = resultRes; resultRes = null;
    r(false);
  }

  /* =================================================================
     5. PHASE B — répartition des jetons
     ================================================================= */
  function exploitOf(dist) {
    const max = Math.max(dist.makroud, dist.biscuits, dist.baklawa) / TOKENS;
    return Math.max(0, Math.round((max - 1 / 3) * 1000) / 1000);
  }

  function askDist(first) {
    return new Promise(res => {
      distRes = res;
      st.distFirst = first;
      $('n3dist-title').textContent = first ? 'Répartis les 10 jetons' : 'Redistribue les 10 jetons';
      $('n3dist-sub').textContent = first
        ? 'Mamie parie sur le bocal le plus chargé.'
        : 'Change la répartition. Mamie s\u2019adapte.';
      renderDist();
      showDist(true);
    });
  }

  function renderDist() {
    const t = st.tokens;
    KEYS.forEach(k => {
      $('n3d-' + k).textContent = t[k];
      $('n3d-' + k + '-minus').disabled = t[k] <= 0;
    });
    const total = t.makroud + t.biscuits + t.baklawa;
    $('n3dist-total').textContent = total + ' / ' + TOKENS;
    $('n3dist-total').classList.toggle('bad', total !== TOKENS);
    $('n3dist-go').disabled = total !== TOKENS;
    $('n3dist-expl').innerHTML = total === TOKENS
      ? `Exploitabilité : <b>${exploitOf(t).toFixed(2)}</b>`
      : `Il manque ${TOKENS - total} jeton${TOKENS - total > 1 ? 's' : ''}.`;
  }

  function bump(k, d) {
    const t = st.tokens;
    const total = t.makroud + t.biscuits + t.baklawa;
    if (d > 0 && total >= TOKENS) return;
    if (d < 0 && t[k] <= 0) return;
    t[k] += d;
    if (window.N3AUDIO) N3AUDIO.sfx('jeton', { vol: .3 });
    renderDist();
  }

  function preset(a, b, c) {
    st.tokens = { makroud: a, biscuits: b, baklawa: c };
    if (window.N3AUDIO) N3AUDIO.sfx('jeton', { vol: .35 });
    renderDist();
  }

  function confirmDist() {
    if (!distRes) return;
    const total = st.tokens.makroud + st.tokens.biscuits + st.tokens.baklawa;
    if (total !== TOKENS) return;
    showDist(false);
    const r = distRes; distRes = null;
    if (window.N3AUDIO) N3AUDIO.sfx('clic');
    r({ ...st.tokens });
  }

  /* Mamie parie sur le bocal qui maximise (fréquence × valeur). */
  function watchFromDist(dist) {
    const live = KEYS.filter(k => dist[k] > 0);
    if (!live.length) return KEYS[0];
    if (Math.random() < 0.10) return live[rnd(live.length)];
    let top = -1, pool = [];
    live.forEach(k => {
      const s = dist[k] * VALUE[k];
      if (s > top) { top = s; pool = [k]; }
      else if (s === top) pool.push(k);
    });
    return pool[rnd(pool.length)];
  }

  function drawFromDist(dist) {
    const total = dist.makroud + dist.biscuits + dist.baklawa;
    if (!total) return KEYS[0];
    let r = Math.random() * total;
    for (const k of KEYS) { r -= dist[k]; if (r < 0) return k; }
    return KEYS[KEYS.length - 1];
  }

  async function phaseB() {
    st.phase = 'B'; st.bround = 0; st.bparts = 0; st.hits = 0; st.bhistory = [];
    st.book = 'closed'; st.jars = {}; st.tokens = { makroud: 4, biscuits: 3, baklawa: 3 };
    st.expr = { sami: 'neutre', mamie: 'neutre' };
    renderScene(); updateHUD();

    await sayAll(L.sac);
    if (st.ended) return;

    let dist = await askDist(true);
    st.dist1 = { ...dist };
    st.exploit1 = exploitOf(dist);

    while (st.bround < PHASE_B_ROUNDS) {
      st.bround++;
      updateHUD();
      banner('Jeton ' + st.bround);

      const drawn = drawFromDist(dist);
      const watch = watchFromDist(dist);
      const caught = drawn === watch;
      const gain = caught ? 0 : VALUE[drawn];
      if (caught) st.hits++;
      st.bparts += gain;
      st.bhistory.push({ n: st.bround, drawn, watch, gain, caught });

      st.drawn = drawn; st.focus = drawn;
      st.jars = {};
      KEYS.forEach(k => {
        st.jars[k] = dist[k] === 0 ? 'sleep' : (k === watch ? 'watch' : (k === drawn ? 'taken' : 'glow'));
      });
      st.expr = { sami: caught ? 'sueur' : 'etincelles', mamie: caught ? 'triomphe' : 'reflexion' };
      st.cls = {};
      renderScene();
      if (window.N3AUDIO) N3AUDIO.sfx(caught ? 'magie' : 'jeton');
      if (dist[drawn] === 0) { /* sécurité */ }
      await wait(430);

      if (dist.makroud === 0 || dist.biscuits === 0 || dist.baklawa === 0) {
        if (window.N3AUDIO) N3AUDIO.sfx('bocalEndormi', { vol: .35 });
      }

      st.drawn = null; st.focus = null;
      st.jars = {};
      KEYS.forEach(k => { st.jars[k] = dist[k] === 0 ? 'sleep' : 'glow'; });
      renderScene();

      if (!saidQuatre && st.hits >= 4) {
        saidQuatre = true;
        await sayAll(L.quatreEchecs);
      }

      if (st.bround === 5) {
        await sayAll(L.mancheVide);
        dist = await askDist(false);
        st.dist2 = { ...dist };
        st.exploit2 = exploitOf(dist);
      }
    }

    st.exploitLast = exploitOf(dist);
    st.distLast = { ...dist };
    st.golden = st.exploitLast <= EXPLOIT_MAX;
    await finish();
  }

  /* =================================================================
     6. FIN DE NIVEAU
     ================================================================= */
  async function finish() {
    st.ended = true;
    showJars(false); showResult(false); showDist(false); ghost('');
    $('n3hud').classList.add('hid');
    st.book = st.golden ? 'fall' : 'closed';
    st.drawn = null; st.focus = null;
    st.jars = {};
    KEYS.forEach(k => { st.jars[k] = st.tokens[k] === 0 ? 'sleep' : 'glow'; });
    st.expr = st.golden
      ? { sami: 'etincelles', mamie: 'rire' }
      : { sami: 'sueur', mamie: 'triomphe' };
    st.cls = st.golden ? { mamie: 'n3-shake' } : {};
    renderScene();

    if (st.golden) {
      if (window.N3AUDIO) { N3AUDIO.sfx('carnet'); N3AUDIO.sfx('confetti'); N3AUDIO.sfx('dore'); }
      confetti();
      await wait(500);
      await sayAll(L.reussi);
    } else {
      if (window.N3AUDIO) N3AUDIO.sfx('magie', { vol: .4 });
      await sayAll(L.echec);
    }
    await sayAll(st.golden ? L.finDoree : L.finTiede);

    const stars = 1 + (st.golden ? 1 : 0) + (st.golden && st.rewinds === 0 ? 1 : 0);
    const stats = {
      phaseARounds: st.round,
      phaseAParts: st.parts,
      rewinds: st.rewinds,
      candlesLeft: st.candles,
      picks: st.history.map(h => h.pick),
      watched: st.history.map(h => h.watch),
      caughtA: st.history.filter(h => h.caught).length,
      distFirst: st.dist1,
      distLast: st.distLast,
      exploitFirst: st.exploit1,
      exploitLast: st.exploitLast,
      hitsB: st.hits,
      partsB: st.bparts,
      ending: st.golden ? 'doree' : 'tiede'
    };
    try { PROG.record(3, { stars, golden: st.golden, stats }); } catch (e) {}
    await wait(500);
    const done = { level: 3, golden: st.golden, stars, stats };
    exit();
    if (window.VICTOIRE) VICTOIRE.show(done);
  }

  /* =================================================================
     7. BOUCLE PRINCIPALE
     ================================================================= */
  async function phaseA() {
    while (st.round < PHASE_A_ROUNDS && !st.ended) {
      st.round++;
      updateHUD();
      banner('Manche ' + st.round);

      let settled = false;
      while (!settled) {
        const k = await askPick();
        const again = await resolveRound(k);
        if (again) { ghost(''); continue; }
        ghost('');
        settled = true;
      }
      if (st.round === 2 && !st.noted) {
        st.noted = true;
        st.book = 'open'; renderScene();
        await sayAll(L.note);
      }
    }
    if (!st.ended) await phaseB();
  }

  /* =================================================================
     8. CYCLE DE VIE
     ================================================================= */
  function start() {
    if (active) return;
    active = true; window.N3ACTIVE = true;
    busy = false; chain = Promise.resolve(); cur = null;
    saidQuatre = false; saidRewind = false;

    st = {
      phase: 'A', round: 0, parts: 0, candles: CANDLES, rewinds: 0,
      history: [], lastPick: null, pendingWatch: null, avoidWatch: null,
      jars: {}, expr: { sami: 'neutre', mamie: 'neutre' }, cls: {},
      book: 'closed', focus: null, tokens: { makroud: 4, biscuits: 3, baklawa: 3 },
      drawn: null, bround: 0, bparts: 0, hits: 0, bhistory: [],
      dist1: null, dist2: null, distLast: null,
      exploit1: null, exploit2: null, exploitLast: null,
      golden: false, ended: false, noted: false
    };

    hideAll();
    $('stage').classList.add('cine');
    $('n3').classList.remove('hid');
    $('n3hud').classList.remove('hid');
    $('n3fx').innerHTML = '';
    showJars(false); showResult(false); showDist(false); ghost('');
    renderScene();
    updateHUD();

    /* coupe la musique du menu et son sous-titre, comme le niveau 1 */
    try { if (typeof songStop === 'function') songStop(); } catch (e) {}
    try { $('lyr').textContent = ''; $('lyr').style.opacity = ''; } catch (e) {}

    oldBoxClick = $('box').onclick;
    $('box').onclick = advance;
    if (window.N3AUDIO) { N3AUDIO.startMusic(); N3AUDIO.duck(false); }

    (async () => {
      /* carton-titre : illustration plein écran, puis zoom sur la cuisine */
      const artSvg = $('n3art').querySelector('.n3art-svg');
      if (artSvg && !artSvg.innerHTML) artSvg.innerHTML = N3ART.tableau();
      $('n3art').classList.remove('hid');
      $('n3art').classList.add('in');
      await wait(2800);
      $('n3art').classList.add('out');
      await wait(700);
      $('n3art').classList.add('hid');
      $('n3art').classList.remove('in', 'out');

      await sayAll(L.intro);
      if (st.ended) return;
      await sayAll(L.regles);
      if (st.ended) return;
      await phaseA();
    })();
  }

  function exit() {
    active = false; window.N3ACTIVE = false;
    clearTimers();
    if (cur) { clearTimeout(cur.timer); clearTimeout(cur.auto); cur = null; }
    pickRes = resultRes = distRes = null;
    try { if (window.VOX) VOX.stop(); } catch (e) {}
    try { if (window.VOIXOFF) VOIXOFF.stop(); } catch (e) {}
    if (window.N3AUDIO) { N3AUDIO.stopMusic(); N3AUDIO.duck(false); }
    $('n3').classList.add('hid');
    $('box').classList.add('hid');
    $('cap').classList.remove('on');
    $('n3art').classList.add('hid');
    $('lyr').textContent = '';
    $('cap').textContent = '';
    $('stage').classList.remove('cine', 'n3-rewind');
    if (oldBoxClick) $('box').onclick = oldBoxClick;
    else $('box').onclick = () => {};
  }

  /* =================================================================
     9. BRANCHEMENTS DOM
     ================================================================= */
  function bind() {
    KEYS.forEach(k => {
      const b = $('n3j-' + k);
      if (b) b.onclick = () => pick(k);
      const m = $('n3d-' + k + '-minus');
      const p = $('n3d-' + k + '-plus');
      if (m) m.onclick = () => bump(k, -1);
      if (p) p.onclick = () => bump(k, +1);
    });
    $('n3res-go').onclick = continueRound;
    $('n3res-rw').onclick = rewindRound;
    $('n3dist-go').onclick = confirmDist;
    const pr = $('n3dist-presets');
    if (pr) pr.addEventListener('click', e => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      const v = b.dataset.p.split('/').map(Number);
      preset(v[0], v[1], v[2]);
    });

    addEventListener('keydown', e => {
      if (!active) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (!$('n3jars').classList.contains('hid')) { e.preventDefault(); pick('makroud'); }
        else if (!$('n3result').classList.contains('hid')) { e.preventDefault(); continueRound(); }
        else if (!$('n3dist').classList.contains('hid')) { e.preventDefault(); confirmDist(); }
        else { e.preventDefault(); advance(); }
      }
      if (e.key === 'r' || e.key === 'R') {
        if (!$('n3result').classList.contains('hid')) rewindRound();
      }
      if (!$('n3jars').classList.contains('hid')) {
        const map = { '1': 'makroud', '2': 'biscuits', '3': 'baklawa' };
        if (map[e.key]) pick(map[e.key]);
      }
    });
  }

  function safeBind() {
    try { bind(); window.N3BIND = 'ok'; }
    catch (e) { window.N3BIND = (e && e.message) + ' | ' + (e && e.stack); }
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', safeBind);
  else safeBind();

  return {
    start, exit, advance,
    get state() { return st; },
    VALUE, NAME, PHASE_A_ROUNDS, PHASE_B_ROUNDS, CANDLES, TOKENS, EXPLOIT_MAX,
    exploitOf
  };
})();
