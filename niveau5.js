/* =====================================================================
   niveau5.js — « L'Addition » : moteur complet du niveau 5 (final)
   ---------------------------------------------------------------------
   Trois épreuves, aucune aide, aucun rembobinage, aucune bougie :
     ÉPISODE 1 — Le Menu        (restaurant)  : élimination itérative (niv. 1)
     ÉPISODE 2 — Les Trois Portes (jardin)    : répartition / exploitabilité (niv. 3)
     ÉPISODE 3 — Le Passage du Serveur (couloir) : engagement / mesure (niv. 4)
   Le joueur rejoue seul ce qu'il a appris. Aucun « faux / bonne réponse ».
   À la fin : PROG.record(5, …) puis FINALE.start() (cinématique + rangs).
   ===================================================================== */
window.N5 = (function () {
  const L = window.N5LINES;

  let st = null, cur = null, active = false, chain = Promise.resolve(),
      oldBoxClick = null, timers = [], panelRes = null, resultRes = null;

  const wait = ms => new Promise(r => { const t = setTimeout(r, ms); timers.push(t); });
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const rnd = n => Math.floor(Math.random() * n);

  const POS = {
    sami:  { home: [165, 292, 1], center: [392, 288, 1.06], back: [96, 300, .96], past: [648, 276, 1.14], recoil: [300, 300, 1.02] },
    karim: { home: [795, 292, 1], center: [568, 288, 1.06], back: [884, 300, .98], past: [262, 276, 1.14], recoil: [660, 300, 1.02] }
  };

  /* =================================================================
     1. DIALOGUE — la boîte #box commune aux niveaux 1 à 4
     ================================================================= */
  function say(line) { chain = chain.then(() => one(line)); return chain; }
  function sayAll(lines) { (lines || []).forEach(l => say(l)); return chain; }

  function one(line) {
    return new Promise(resolve => {
      cur = { l: line, res: resolve, typed: false, timer: null, auto: null };
      if (window.N5AUDIO) N5AUDIO.duck(true);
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

    if (l.cam) setCam(l.cam);
    if (l.fx && window.N5AUDIO) N5AUDIO.sfx(l.fx);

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
      if (window.VOIXOFF && VOIXOFF.has(l.id)) { VOIXOFF.say(l.id, { onend: () => {} }); return VOIXOFF.dur(l.id); }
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
    if (window.N5AUDIO) N5AUDIO.duck(false);
    const r = cur.res; cur = null; r();
  }

  /* =================================================================
     2. SCÈNE
     ================================================================= */
  function scene(kind) {
    const sv = $('sv');
    if (kind === 'restaurant') sv.innerHTML = N5ART.restaurant(st);
    else if (kind === 'garden') sv.innerHTML = N5ART.garden(st);
    else sv.innerHTML = N5ART.corridor(st);
    sv.classList.remove('n5-cam-wide', 'n5-cam-clock', 'n5-cam-table', 'n5-cam-chef',
                        'n5-cam-garden', 'n5-cam-doors', 'n5-cam-corridor');
    if (kind === 'corridor') refreshAll();
  }

  function setCam(kind) {
    const sv = $('sv');
    sv.classList.remove('n5-cam-wide', 'n5-cam-clock', 'n5-cam-table', 'n5-cam-chef',
                        'n5-cam-garden', 'n5-cam-doors', 'n5-cam-corridor');
    if (!kind) return;
    void sv.offsetWidth;
    sv.classList.add('n5-cam-' + kind);
  }

  /* acteurs du couloir (réutilise les noeuds du niveau 4) */
  function actorEl(k) { return $('n4-' + k); }
  function refreshActor(k) {
    const el = actorEl(k); if (!el || !window.N4ART) return;
    el.innerHTML = N4ART.actorInner(k, st.expr[k], {
      phones: k === 'sami' ? st.phones : st.karimPhones,
      tray: st.trays[k], tense: st.tense,
      bubble: st.bubble ? st.bubble[k] : null
    });
    el.dataset.expr = st.expr[k] || 'neutre';
  }
  function refreshAll() { refreshActor('sami'); refreshActor('karim'); }

  function moveActor(k, posName, cls) {
    const el = actorEl(k); if (!el) return;
    const p = POS[k][posName] || POS[k].home;
    el.style.transform = `translate(${p[0]}px,${p[1]}px) scale(${p[2]})`;
    if (cls !== undefined) el.setAttribute('class', 'n4-actor n4-actor-' + k + (cls ? ' ' + cls : ''));
    const sh = document.querySelector('.n4-shadow-' + k);
    if (sh) sh.setAttribute('cx', p[0]);
  }
  function front(k) { const el = actorEl(k); if (el && el.parentNode) el.parentNode.appendChild(el); }

  /* =================================================================
     3. HUD
     ================================================================= */
  const EPNAMES = ['Le Menu', 'Les Trois Portes', 'Le Passage du Serveur'];

  function updateHUD() {
    const ep = st.ep || 1;
    $('n5ep').textContent = ep;
    $('n5epname').textContent = EPNAMES[ep - 1] || '';
    $('n5parts').textContent = st.parts;
    document.querySelectorAll('#n5dots i').forEach((d, i) => {
      d.className = i < ep - 1 ? 'done' : (i === ep - 1 ? 'now' : '');
      d.textContent = i < ep - 1 ? (st.won[i] ? '★' : '·') : '';
    });
  }

  function banner(txt) {
    const b = $('n5banner');
    b.textContent = txt;
    b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  }

  function flash() {
    const f = $('flash'); if (!f) return;
    f.style.animation = 'none'; void f.offsetWidth;
    f.style.animation = 'fa 1.1s ease-out';
  }

  function confetti() {
    const host = $('n5fx'); if (!host) return;
    host.innerHTML = '';
    const C = ['#F4B942', '#FF8A7A', '#5FD3CE', '#D2A8F0', '#FFF4DE'];
    for (let i = 0; i < 60; i++) {
      const d = document.createElement('i');
      d.className = 'n5-cf';
      d.style.cssText = `left:${Math.random() * 100}%;background:${C[i % 5]};` +
        `--dx:${(Math.random() - .5) * 240}px;--rt:${Math.random() * 720}deg;` +
        `animation-duration:${2.6 + Math.random() * 2.6}s;animation-delay:${Math.random() * .9}s`;
      host.appendChild(d);
    }
  }

  function shards() {
    const host = $('n5fx'); if (!host) return;
    host.innerHTML = '';
    const C = ['#CFEAF2', '#FFFFFF', '#9FD8E8', '#E7EDF0', '#FFDF6B'];
    for (let i = 0; i < 30; i++) {
      const d = document.createElement('i');
      d.className = 'n5-shard';
      const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 120;
      d.style.cssText = `left:50%;top:56%;background:${C[i % 5]};` +
        `--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 60}px;` +
        `--rt:${Math.random() * 900 - 450}deg;--sc:${.5 + Math.random() * 1.1};` +
        `animation-duration:${.7 + Math.random() * .8}s;animation-delay:${Math.random() * .12}s`;
      host.appendChild(d);
    }
    setTimeout(() => { if (host) host.innerHTML = ''; }, 1800);
  }

  /* =================================================================
     4. PANNEAUX DE CHOIX (propres à chaque épisode)
     ================================================================= */
  function showPanel(html) {
    const c = $('n5choices');
    c.innerHTML = html;
    c.classList.remove('hid');
    $('box').classList.add('hid');
  }
  function hidePanel() {
    const c = $('n5choices');
    c.classList.add('hid'); c.innerHTML = '';
    panelRes = null;
  }
  function askPanel(html) {
    return new Promise(res => { panelRes = res; showPanel(html); });
  }
  function answer(v) {
    if (!panelRes) return;
    const r = panelRes; panelRes = null;
    if (window.N5AUDIO) N5AUDIO.sfx('clic');
    hidePanel(); r(v);
  }

  /* =================================================================
     5. ÉPISODE 1 — LE MENU
     ================================================================= */
  const DISHES = [
    { id: 'daube',   name: 'Daube',   sub: 'mijotée, généreuse', col: '#B8453A', ico: 'pot' },
    { id: 'poisson', name: 'Poisson', sub: 'grillé, délicat',    col: '#5FD3CE', ico: 'fish' },
    { id: 'jardin',  name: 'Jardin',  sub: 'légumes du soir',    col: '#4C9A63', ico: 'leaf' }
  ];
  const TABLES = ['Fenêtre', 'Milieu'];
  /* matrice cachée : [daube, poisson, jardin] × [fenêtre, milieu] */
  const PAY = { daube: [3, 1], poisson: [2, 0], jardin: [0, -1] };

  const DISH_ICO = {
    pot:  '<svg viewBox="0 0 48 48"><path d="M10 20h28v12a10 10 0 01-10 10H20a10 10 0 01-10-10z" fill="currentColor" opacity=".9"/><path d="M8 20h32" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M18 14c0-4 3-6 6-6M26 14c0-3 2-5 5-5" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/></svg>',
    fish: '<svg viewBox="0 0 48 48"><path d="M8 24c6-8 16-10 24-4l8-6v20l-8-6c-8 6-18 4-24-4z" fill="currentColor" opacity=".9"/><circle cx="18" cy="22" r="2" fill="#2B1B1D"/></svg>',
    leaf: '<svg viewBox="0 0 48 48"><path d="M24 8c12 4 16 16 12 28-12 2-22-6-24-16 4-6 8-10 12-12z" fill="currentColor" opacity=".9"/><path d="M24 36c0-10 4-18 10-24" stroke="#FFF4DE" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/></svg>'
  };

  function ep1Panel() {
    const cards = DISHES.map((d, i) => `<button class="n5-dish" data-d="${d.id}" style="--dc:${d.col}">
        <span class="n5-dish-ico">${DISH_ICO[d.ico]}</span>
        <span class="n5-dish-txt"><b>${d.name}</b><small>${d.sub}</small></span>
        <span class="n5-dish-key">${i + 1}</span>
      </button>`).join('');
    return `<div class="n5-panel n5-panel-menu">
      <div class="n5-panel-head"><span class="n5-kicker">Le menu</span><b>Quel plat sers-tu ?</b></div>
      <div class="n5-dishes">${cards}</div>
    </div>`;
  }

  async function ep1Round(n) {
    st.round = n;
    const table = TABLES[rnd(TABLES.length)];
    st.table = table;
    st.expr = { sami: 'neutre', karim: 'neutre' };
    st.served = null;
    scene('restaurant');
    updateHUD();
    banner(`Le Menu · ${n} / 3`);

    const p1 = askPanel(ep1Panel());
    $('n5choices').querySelectorAll('.n5-dish').forEach(b => {
      b.onclick = () => answer(b.dataset.d);
    });
    const dish = await p1;
    if (st.ended) return null;

    const idx = TABLES.indexOf(table);
    const delta = PAY[dish][idx];
    st.served = dish;
    st.servedColor = (DISHES.find(d => d.id === dish) || {}).col;
    scene('restaurant');
    if (window.N5AUDIO) N5AUDIO.sfx(delta > 0 ? 'ding' : 'clic');
    st.parts += delta;
    st.history.push({ ep: 1, dish, table, delta });
    if (dish === 'daube') st.daube++;
    updateHUD();

    $('n5res-title').innerHTML = delta > 0
      ? `<span class="n5-gain">+${delta}</span> parts`
      : (delta === 0 ? `<span class="n5-gain zero">0</span> part` : `<span class="n5-gain neg">−${Math.abs(delta)}</span> part`);
    $('n5res-txt').innerHTML = `Le cuisinier a choisi la table <b>${table}</b>.` +
      (dish === 'daube' ? ' <small>Le plat tient chaud.</small>' : '');
    await showResult();
    if (st.ended) return null;

    if (delta > 0) await sayAll(L.ep1Good); else await sayAll(L.ep1Bad);
    return dish;
  }

  async function ep1() {
    st.ep = 1; updateHUD();
    scene('restaurant'); setCam('table');
    await sayAll(L.ep1);
    if (st.ended) return false;
    setCam('wide');
    for (let n = 1; n <= 3; n++) {
      await ep1Round(n);
      if (st.ended) return false;
    }
    const won = st.daube >= 2;
    st.won[0] = won;
    st.success++;
    if (!won) st.success--;
    st.parts += won ? 2 : 0;
    updateHUD();
    setCam(won ? 'wide' : 'table');
    if (won) { if (window.N5AUDIO) { N5AUDIO.sfx('ding'); N5AUDIO.sfx('magie'); } confetti(); }
    await sayAll(won ? L.ep1Win : L.ep1Lose);
    return won;
  }

  /* =================================================================
     6. ÉPISODE 2 — LES TROIS PORTES
     ================================================================= */
  const DOOR_VALUES = [1, 4, 3];
  const DOOR_NAMES = ['Entrée', 'Plat', 'Dessert'];

  function ep2Panel() {
    const rows = DOOR_VALUES.map((v, i) => `<div class="n5-doorrow" data-i="${i}">
        <span class="n5-doorrow-name">${DOOR_NAMES[i]}<small>${v} part${v > 1 ? 's' : ''}</small></span>
        <span class="n5-doorrow-ctl">
          <button class="n5-tok" data-act="minus" data-i="${i}" aria-label="Retirer un jeton">−</button>
          <b id="n5tok${i}">0</b>
          <button class="n5-tok" data-act="plus" data-i="${i}" aria-label="Ajouter un jeton">+</button>
        </span>
      </div>`).join('');
    return `<div class="n5-panel n5-panel-dist">
      <div class="n5-panel-head"><span class="n5-kicker">Dix jetons</span><b>Répartis-les sur les portes</b></div>
      <div class="n5-doors">${rows}</div>
      <div class="n5-dist-foot"><span>Restants <b id="n5left">10</b></span>
        <button id="n5valid" class="n5-valid">Ouvrir les portes</button></div>
    </div>`;
  }

  function ep2BindPanel() {
    st.dist = [0, 0, 0];
    const left = () => 10 - st.dist.reduce((a, b) => a + b, 0);
    const paint = () => {
      st.dist.forEach((v, i) => { const el = $('n5tok' + i); if (el) el.textContent = v; });
      const l = $('n5left'); if (l) l.textContent = left();
      const v = $('n5valid'); if (v) v.disabled = left() !== 0;
    };
    $('n5choices').querySelectorAll('.n5-tok').forEach(b => {
      b.onclick = () => {
        const i = +b.dataset.i;
        if (b.dataset.act === 'plus') { if (left() <= 0) return; st.dist[i]++; }
        else { if (st.dist[i] <= 0) return; st.dist[i]--; }
        if (window.N5AUDIO) N5AUDIO.sfx('jeton');
        paint();
      };
    });
    $('n5valid').onclick = () => { if (left() === 0) answer(st.dist.slice()); };
    paint();
  }

  function ep2Eval(dist) {
    const total = dist.reduce((a, b) => a + b, 0) || 1;
    const ev = dist.reduce((a, v, i) => a + (v / total) * DOOR_VALUES[i], 0);
    const best = Math.max.apply(null, DOOR_VALUES);
    const expl = (best - ev) / best;
    return { ev, best, expl };
  }

  async function ep2() {
    st.ep = 2; updateHUD();
    scene('garden'); setCam('garden');
    await sayAll(L.ep2);
    if (st.ended) return false;
    setCam('doors');
    await sayAll(L.ep2Dist);
    if (st.ended) return false;

    banner('Les Trois Portes');
    const p = askPanel(ep2Panel());
    ep2BindPanel();
    const dist = await p;
    if (st.ended) return false;

    const r = ep2Eval(dist);
    const won = r.expl <= 0.1501;
    st.won[1] = won;
    if (won) st.success++;
    st.parts += won ? 3 : 0;
    st.distFinal = dist;
    st.expl = r.expl;

    /* mise en scène : la porte la mieux dotée s'ouvre, le serveur garde la plus forte */
    let maxI = 0; dist.forEach((v, i) => { if (v > dist[maxI]) maxI = i; });
    st.chosen = maxI;
    st.open = won ? maxI : -1;
    st.guard = DOOR_VALUES.indexOf(4);
    scene('garden');
    if (window.N5AUDIO) N5AUDIO.sfx(won ? 'magie' : 'tension');
    if (won) { N5AUDIO.sfx('ding'); confetti(); }
    updateHUD();

    $('n5res-title').innerHTML = won
      ? `<span class="n5-gain">Portes ouvertes</span>`
      : `<span class="n5-gain neg">Une porte reste close</span>`;
    $('n5res-txt').innerHTML =
      `Exploitabilité <b>${Math.round(r.expl * 100)} %</b> · seuil <b>15 %</b>` +
      `<br><small>Le serveur garde la porte <b>${DOOR_NAMES[st.guard]}</b>.</small>`;
    await showResult();
    if (st.ended) return false;

    await sayAll(won ? L.ep2Win : L.ep2Lose);
    return won;
  }

  /* =================================================================
     7. ÉPISODE 3 — LE PASSAGE DU SERVEUR
     ================================================================= */
  const EP3_ROUNDS = 4;
  const EP3_RUSH_ROUND = 3;   /* Karim fonce une fois sur quatre */

  function ep3Panel() {
    const phones = st.phonesUsed ? '' :
      `<button class="n5-btn n5-btn-phones" data-act="phones">
        <span class="n5-btn-ico"><svg viewBox="0 0 48 48"><path d="M10 30V24a14 14 0 0128 0v6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><rect x="5" y="27" width="9" height="14" rx="4" fill="currentColor"/><rect x="34" y="27" width="9" height="14" rx="4" fill="currentColor"/></svg></span>
        <span class="n5-btn-txt"><b>Écouteurs</b><small>s'engager pour de bon</small></span>
      </button>`;
    return `<div class="n5-panel n5-panel-pass">
      <div class="n5-panel-head"><span class="n5-kicker">Le passage</span><b>Un seul passe</b></div>
      <div class="n5-pass-btns">
        <button class="n5-btn n5-btn-go" data-act="foncer">
          <span class="n5-btn-ico"><svg viewBox="0 0 48 48"><path d="M8 24h24M24 14l10 10-10 10" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          <span class="n5-btn-txt"><b>Foncer</b><small>avancer coûte que coûte</small></span>
        </button>
        ${st.phones ? '' : `<button class="n5-btn n5-btn-cede" data-act="ceder">
          <span class="n5-btn-ico"><svg viewBox="0 0 48 48"><path d="M40 24H16M24 14L14 24l10 10" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          <span class="n5-btn-txt"><b>Céder</b><small>reculer d'un pas</small></span>
        </button>`}
        ${phones}
      </div>
    </div>`;
  }

  function ep3BindPanel() {
    $('n5choices').querySelectorAll('.n5-btn').forEach(b => {
      b.onclick = () => {
        const act = b.dataset.act;
        if (act === 'phones') { usePhones(); return; }
        answer(act);
      };
    });
  }

  function usePhones() {
    if (st.phones) return;
    st.phones = true; st.phonesUsed = true;
    if (window.N5AUDIO) N5AUDIO.sfx('ecouteurs');
    st.expr.sami = 'defi';
    st.bubble = { sami: 'Je ne t\u2019entends pas !' };
    refreshAll();
    setCam('corridor');
    sayAll(L.ep3Phones).then(() => {
      if (panelRes) { showPanel(ep3Panel()); ep3BindPanel(); }
    });
  }

  async function ep3Round(n) {
    st.round = n;
    st.phones = st.phonesUsed;
    st.karimPhones = false;
    st.bubble = null;
    st.tense = n >= 3;
    st.expr = { sami: 'neutre', karim: 'neutre' };
    st.trays = { sami: 'full', karim: 'full' };
    moveActor('sami', 'home', ''); moveActor('karim', 'home', '');
    refreshAll(); front('sami');
    updateHUD();
    banner(`Le Passage · ${n} / ${EP3_ROUNDS}`);

    const p = askPanel(ep3Panel());
    ep3BindPanel();
    const act = await p;
    if (st.ended) return null;

    const karimRush = n === EP3_RUSH_ROUND && !st.phones;
    st.expr.sami = act === 'foncer' ? 'defi' : 'sueur';
    st.expr.karim = karimRush ? 'defi' : 'sourire';
    refreshAll();

    if (act === 'foncer') { st.fonces++; moveActor('sami', 'center', 'n4-go'); }
    else { st.cedes++; moveActor('sami', 'back', 'n4-cede'); }
    if (karimRush) { if (window.N5AUDIO) N5AUDIO.sfx('pas'); moveActor('karim', 'center', 'n4-charge'); }
    else moveActor('karim', 'back', 'n4-cede');
    await wait(620);

    let delta = 0, kind = '';
    if (act === 'foncer' && karimRush) {
      kind = 'crash'; delta = -6; st.crashes++;
      st.trays = { sami: 'empty', karim: 'empty' };
      st.expr = { sami: 'panique', karim: 'panique' }; st.tense = false;
      refreshAll();
      moveActor('sami', 'recoil', 'n4-recoil'); moveActor('karim', 'recoil', 'n4-recoil');
      if (window.N5AUDIO) N5AUDIO.sfx('verre');
      shards(); flash();
      $('stage').classList.add('n4-shake');
      setTimeout(() => $('stage').classList.remove('n4-shake'), 620);
    } else if (act === 'foncer') {
      kind = 'samiPasse'; delta = 4;
      st.expr = { sami: 'etincelles', karim: 'sourire' }; refreshAll();
      moveActor('sami', 'past', 'n4-pass'); moveActor('karim', 'back', 'n4-cede'); front('sami');
      if (window.N5AUDIO) N5AUDIO.sfx('clin');
    } else if (karimRush) {
      kind = 'karimPasse'; delta = 0;
      st.expr = { sami: 'sueur', karim: 'sourire' }; refreshAll();
      moveActor('karim', 'past', 'n4-pass'); moveActor('sami', 'back', 'n4-cede'); front('karim');
      if (window.N5AUDIO) N5AUDIO.sfx('clin');
    } else {
      kind = 'deuxCedent'; delta = 2;
      st.expr = { sami: 'sourire', karim: 'rire' }; refreshAll();
      moveActor('sami', 'back', 'n4-cede'); moveActor('karim', 'back', 'n4-cede');
    }

    st.parts += delta;
    st.history.push({ ep: 3, act, karimRush, delta });
    updateHUD();
    await wait(460);

    if (kind === 'crash') await sayAll(L.ep3Crash);
    else if (kind === 'samiPasse') await sayAll(L.ep3Pass);
    else if (kind === 'karimPasse') await sayAll(L.ep3Pass);
    if (st.ended) return null;

    $('n5res-title').innerHTML = delta > 0
      ? `<span class="n5-gain">+${delta}</span> parts`
      : (delta === 0 ? `<span class="n5-gain zero">0</span> part` : `<span class="n5-gain neg">−${Math.abs(delta)}</span> parts`);
    $('n5res-txt').innerHTML = `Le serveur a <b>${karimRush ? 'foncé' : 'cédé'}</b>.`;
    await showResult();
    return act;
  }

  async function ep3() {
    st.ep = 3; updateHUD();
    scene('corridor'); setCam('corridor');
    await sayAll(L.ep3);
    if (st.ended) return false;
    for (let n = 1; n <= EP3_ROUNDS; n++) {
      await ep3Round(n);
      if (st.ended) return false;
    }
    const won = st.crashes === 0 && (st.phonesUsed || st.fonces <= 1);
    st.won[2] = won;
    if (won) st.success++;
    st.parts += won ? 3 : 0;
    updateHUD();
    st.phones = false; st.karimPhones = false; st.bubble = null; st.tense = false;
    st.expr = won ? { sami: 'etincelles', karim: 'sourire' } : { sami: 'sueur', karim: 'panique' };
    st.trays = { sami: st.crashes ? 'empty' : 'full', karim: st.crashes ? 'empty' : 'full' };
    refreshAll();
    moveActor('sami', 'home', won ? 'n4-hop' : ''); moveActor('karim', 'home', '');
    if (won) { if (window.N5AUDIO) { N5AUDIO.sfx('dore'); N5AUDIO.sfx('confetti'); } confetti(); }
    await sayAll(won ? L.ep3Win : L.ep3Lose);
    return won;
  }

  /* =================================================================
     8. RÉSULTAT
     ================================================================= */
  function showResult() {
    return new Promise(res => {
      resultRes = res;
      $('n5result').classList.remove('hid');
      $('box').classList.add('hid');
    });
  }
  function continueResult() {
    if (!resultRes) return;
    const r = resultRes; resultRes = null;
    if (window.N5AUDIO) N5AUDIO.sfx('clic');
    $('n5result').classList.add('hid');
    r();
  }

  /* =================================================================
     9. FIN DU NIVEAU 5
     ================================================================= */
  async function finish() {
    st.ended = true;
    hidePanel();
    $('n5result').classList.add('hid');
    $('n5hud').classList.add('hid');
    setCam('clock');

    const wins = st.success;
    const stars = Math.max(1, Math.min(3, wins));
    const golden = wins === 3;

    /* l'horloge se remet à tourner : 20 : 00 → 20 : 01 */
    const hh = $('n5hh'), mm = $('n5mm'), lab = $('n5clocklabel');
    const clock = $('n5clock');
    if (clock) clock.classList.remove('broken');
    if (window.N5AUDIO) { N5AUDIO.sfx('horloge'); N5AUDIO.sfx('magie'); }
    if (lab) lab.textContent = '20 : 01';
    if (mm) { mm.style.transition = 'transform 2.4s cubic-bezier(.2,.8,.2,1)'; mm.style.transform = 'rotate(24deg)'; }
    if (hh) { hh.style.transition = 'transform 2.4s cubic-bezier(.2,.8,.2,1)'; hh.style.transform = 'rotate(244deg)'; }
    if (golden) confetti();

    await sayAll(L.bilan);
    await wait(600);

    const stats = {
      episodes: 3, wins, parts: st.parts,
      ep1: !!st.won[0], ep2: !!st.won[1], ep3: !!st.won[2],
      expl: st.expl == null ? null : Math.round(st.expl * 100),
      crashes: st.crashes, fonces: st.fonces, cedes: st.cedes,
      phones: !!st.phonesUsed, history: st.history,
      rank: wins >= 3 ? 'roi' : (wins === 2 ? 'stratege' : 'timide')
    };
    try { PROG.record(5, { stars, golden, stats }); } catch (e) {}

    await wait(420);
    const done = { level: 5, golden, stars, stats, wins };
    exit();
    if (window.FINALE && FINALE.start) FINALE.start(done);
    else if (window.VICTOIRE) VICTOIRE.show(done);
  }

  /* =================================================================
     10. CYCLE DE VIE
     ================================================================= */
  function start() {
    if (active) return;
    active = true; window.N5ACTIVE = true;
    chain = Promise.resolve(); cur = null; panelRes = resultRes = null;
    clearTimers();

    st = {
      ep: 1, round: 0, parts: 0, success: 0,
      won: [false, false, false],
      daube: 0, table: 'Fenêtre', served: null,
      dist: [0, 0, 0], distFinal: null, expl: null, chosen: -1, open: -1, guard: -1,
      phones: false, phonesUsed: false, karimPhones: false,
      crashes: 0, fonces: 0, cedes: 0,
      expr: { sami: 'neutre', karim: 'neutre' },
      trays: { sami: 'full', karim: 'full' },
      bubble: null, tense: false, history: [], ended: false
    };

    hideAll();
    $('n5').classList.remove('hid');
    $('stage').classList.add('cine');
    $('n5hud').classList.remove('hid');
    $('n5fx').innerHTML = '';
    $('n5result').classList.add('hid');
    hidePanel();
    $('n5art').classList.add('hid');
    $('n5art').classList.remove('in', 'out');
    scene('restaurant');
    updateHUD();

    try { if (typeof songStop === 'function') songStop(); } catch (e) {}
    try { $('lyr').textContent = ''; $('lyr').style.opacity = ''; } catch (e) {}

    oldBoxClick = $('box').onclick;
    $('box').onclick = advance;
    if (window.N5AUDIO) { N5AUDIO.startMusic(); N5AUDIO.duck(false); }

    (async () => {
      /* illustration d'ouverture plein écran */
      $('n5art').classList.remove('hid');
      $('n5art').classList.add('in');
      if (window.N5AUDIO) N5AUDIO.sfx('magie');
      await wait(4600);
      $('n5art').classList.add('out');
      await wait(760);
      $('n5art').classList.add('hid');
      $('n5art').classList.remove('in', 'out');

      setCam('wide');
      await sayAll(L.intro);
      if (st.ended) return;

      await ep1(); if (st.ended) return;
      banner('Épisode 2');
      await wait(700);
      await ep2(); if (st.ended) return;
      banner('Épisode 3');
      await wait(700);
      await ep3(); if (st.ended) return;
      await finish();
    })();
  }

  function exit() {
    active = false; window.N5ACTIVE = false;
    clearTimers();
    if (cur) { clearTimeout(cur.timer); clearTimeout(cur.auto); cur = null; }
    panelRes = resultRes = null;
    try { if (window.VOX) VOX.stop(); } catch (e) {}
    try { if (window.VOIXOFF) VOIXOFF.stop(); } catch (e) {}
    if (window.N5AUDIO) { N5AUDIO.stopMusic(); N5AUDIO.duck(false); }
    $('n5').classList.add('hid');
    $('box').classList.add('hid');
    $('cap').classList.remove('on');
    $('n5art').classList.add('hid');
    $('n5art').classList.remove('in', 'out');
    $('n5fx').innerHTML = '';
    $('n5result').classList.add('hid');
    $('lyr').textContent = '';
    $('cap').textContent = '';
    $('stage').classList.remove('cine', 'n4-shake');
    setCam(null);
    if (oldBoxClick) $('box').onclick = oldBoxClick;
    else $('box').onclick = () => {};
  }

  /* =================================================================
     11. BRANCHEMENTS
     ================================================================= */
  function bind() {
    $('n5res-go').onclick = continueResult;

    addEventListener('keydown', e => {
      if (!active) return;
      const boxOpen = !$('box').classList.contains('hid');
      const panelOpen = !$('n5choices').classList.contains('hid');
      const resultOpen = !$('n5result').classList.contains('hid');

      if (e.code === 'Space' || e.code === 'Enter') {
        if (resultOpen) { e.preventDefault(); continueResult(); }
        else if (boxOpen) { e.preventDefault(); advance(); }
        return;
      }
      if (resultOpen) return;
      if (!panelOpen) return;

      if (st.ep === 1) {
        const k = e.key;
        if (k === '1' || k === '2' || k === '3') {
          const d = DISHES[+k - 1];
          if (d) { e.preventDefault(); answer(d.id); }
        }
      } else if (st.ep === 3) {
        if (e.key === 'ArrowRight' || e.key === '1') { e.preventDefault(); answer('foncer'); }
        if (e.key === 'ArrowLeft' || e.key === '2') { e.preventDefault(); answer('ceder'); }
        if (e.key === 'p' || e.key === 'P') { e.preventDefault(); usePhones(); }
      }
    });
  }

  function safeBind() {
    try { bind(); window.N5BIND = 'ok'; }
    catch (e) { window.N5BIND = (e && e.message) + ' | ' + (e && e.stack); }
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', safeBind);
  else safeBind();

  return {
    start, exit, advance, continueResult,
    get state() { return st; },
    EPNAMES, DOOR_VALUES
  };
})();
