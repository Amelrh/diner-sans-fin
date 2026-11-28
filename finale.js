/* =====================================================================
   finale.js — cinématique de fin, image finale, rangs et générique
   ---------------------------------------------------------------------
   Appelé par niveau5.js : FINALE.start({ level:5, wins, stars, stats }).
     1. fondu sur l'illustration finale (Mamie souffle les bougies) ;
     2. l'horloge repart, particules lumineuses, musique émotionnelle ;
     3. la phrase de Mamie, en deux bulles ;
     4. titre « 🦊 FIN — Le temps recommence à avancer. » ;
     5. écran des rangs (🥉 / 🥈 / 🥇) avec trophées, confettis, applaudissements ;
     6. générique défilant, puis retour au menu des salles.
   ===================================================================== */
window.FINALE = (function () {
  let active = false, timers = [], done = null, skipped = false;

  const wait = ms => new Promise(r => { const t = setTimeout(r, ms); timers.push(t); });
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  const RANKS = [
    { id: 'timide',   medal: '🥉', name: 'Cousin timide',  sub: 'Tu as parlé, mais tout bas.',        stars: 1 },
    { id: 'stratege', medal: '🥈', name: 'Fin stratège',   sub: 'Tu as compris les autres.',          stars: 2 },
    { id: 'roi',      medal: '🥇', name: 'Roi du dîner',   sub: 'Tu as appris à écouter.',            stars: 3 }
  ];

  const CREDITS = [
    ['Le Dîner qui ne finit jamais', 'un jeu sur les choix, les autres et le temps'],
    ['', ''],
    ['Écriture & game design', 'la famille Renard'],
    ['Sami', 'celui qui apprend'],
    ['Mamie', 'celle qui sait déjà'],
    ['Karim', 'le frère qui fonce'],
    ['Sara', 'la sœur qui compte'],
    ['', ''],
    ['Musique', 'restaurant · fin · horloge'],
    ['Bruitages', 'verres, jetons, applaudissements'],
    ['Voix', 'cartoon, enregistrée maison'],
    ['', ''],
    ['Niveaux', '1 · Le Chemin   2 · Le Gâteau   3 · Les Bocaux'],
    ['', '4 · Le Couloir   5 · L’Addition'],
    ['', ''],
    ['Merci d’avoir brisé la boucle.', ''],
    ['', ''],
    ['🦊', 'FIN']
  ];

  /* ---------------------------------------------------------- utilitaires */
  function el(id) { return document.getElementById(id); }

  function particles(host, n) {
    if (!host) return;
    host.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'fin-particle';
      p.style.cssText =
        `left:${Math.random() * 100}%;top:${40 + Math.random() * 60}%;` +
        `--dx:${(Math.random() - .5) * 160}px;--dy:${-120 - Math.random() * 260}px;` +
        `--sz:${1.5 + Math.random() * 3.5}px;--d:${3 + Math.random() * 4}s;--dl:${Math.random() * 3}s;` +
        `background:${['#FFDF6B', '#FFF4DE', '#F4B942', '#FFC857'][i % 4]}`;
      host.appendChild(p);
    }
  }

  function confetti(host, n) {
    if (!host) return;
    host.innerHTML = '';
    const C = ['#F4B942', '#FF8A7A', '#5FD3CE', '#D2A8F0', '#FFF4DE', '#FFDF6B'];
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i');
      d.className = 'fin-cf';
      d.style.cssText = `left:${Math.random() * 100}%;background:${C[i % 6]};` +
        `--dx:${(Math.random() - .5) * 320}px;--rt:${Math.random() * 900}deg;` +
        `animation-duration:${2.8 + Math.random() * 3}s;animation-delay:${Math.random() * 1.4}s`;
      host.appendChild(d);
    }
  }

  /* ------------------------------------------------------------ séquence */
  async function cine() {
    const c = el('fin-cine');
    c.classList.remove('hid', 'out');
    el('fin-ranks').classList.add('hid');
    el('fin-credits').classList.add('hid');
    el('fin-title').classList.remove('on');
    el('fin-lines').classList.remove('on');
    el('fin-clock').classList.remove('run');

    if (window.N5AUDIO) { N5AUDIO.playTrack('fin', 2200); N5AUDIO.duck(false); }

    /* 1. fondu sur l'image finale */
    c.classList.add('in');
    await wait(1500);
    if (skipped) return;

    /* 2. l'horloge repart */
    if (window.N5AUDIO) N5AUDIO.sfx('horloge');
    el('fin-clock').classList.add('run');
    particles(el('fin-particles'), 54);
    await wait(2600);
    if (skipped) return;

    /* 3. la phrase de Mamie, en deux bulles */
    el('fin-lines').classList.add('on');
    const l1 = el('fin-l1'), l2 = el('fin-l2');
    l1.classList.add('on');
    if (window.N5AUDIO) N5AUDIO.sfx('magie');
    try { if (window.VOIXOFF && VOIXOFF.has('n5_48')) VOIXOFF.say('n5_48'); } catch (e) {}
    await wait(2400);
    if (skipped) return;
    l2.classList.add('on');
    try { if (window.VOIXOFF && VOIXOFF.has('n5_49')) VOIXOFF.say('n5_49'); } catch (e) {}
    await wait(2600);
    if (skipped) return;
    l1.classList.remove('on'); l2.classList.remove('on');
    el('fin-lines').classList.remove('on');

    /* 4. titre */
    el('fin-title').classList.add('on');
    if (window.N5AUDIO) { N5AUDIO.sfx('ding'); N5AUDIO.sfx('applaudissements'); }
    confetti(el('fin-cf'), 40);
    await wait(3400);
    if (skipped) return;
    await ranks();
  }

  /* --------------------------------------------------------------- rangs */
  async function ranks() {
    const host = el('fin-ranks');
    const st = (done && done.stats) || {};
    const wins = done && done.wins != null ? done.wins : (st.wins || 0);
    const earned = wins >= 3 ? 'roi' : (wins === 2 ? 'stratege' : 'timide');

    el('fin-cine').classList.add('out');
    await wait(700);
    el('fin-cine').classList.add('hid');

    const cards = RANKS.map((r, i) => `<div class="fin-rank${r.id === earned ? ' earned' : ''}" data-r="${r.id}" style="--i:${i}">
        <span class="fin-rank-medal">${r.medal}</span>
        <b class="fin-rank-name">${r.name}</b>
        <small class="fin-rank-sub">${r.sub}</small>
        <span class="fin-rank-trophy" aria-hidden="true">
          <svg viewBox="0 0 48 48"><path d="M14 8h20v8a10 10 0 01-20 0z" fill="currentColor"/>
          <path d="M14 10H8v4a6 6 0 006 6M34 10h6v4a6 6 0 01-6 6" fill="none" stroke="currentColor" stroke-width="2.6"/>
          <path d="M24 26v8M18 40h12M20 34h8v6h-8z" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/></svg>
        </span>
        <span class="fin-rank-tag">${r.id === earned ? 'Ton rang' : '—'}</span>
      </div>`).join('');

    host.innerHTML = `
      <div class="fin-ranks-inner">
        <div class="fin-ranks-head">
          <span class="fin-kicker">L’addition est réglée</span>
          <h2>Ton rang au dîner</h2>
          <p>${wins} épreuve${wins > 1 ? 's' : ''} réussie${wins > 1 ? 's' : ''} sur 3</p>
        </div>
        <div class="fin-ranks-grid">${cards}</div>
        <div class="fin-ranks-stats">
          <span><b>${st.parts == null ? 0 : st.parts}</b> parts</span>
          <span><b>${st.expl == null ? '—' : st.expl + ' %'}</b> exploitabilité</span>
          <span><b>${st.crashes == null ? 0 : st.crashes}</b> plateau${(st.crashes || 0) > 1 ? 'x' : ''} cassé${(st.crashes || 0) > 1 ? 's' : ''}</span>
        </div>
        <div class="fin-ranks-btns">
          <button id="fin-credits-btn" class="fin-btn">Voir le générique</button>
          <button id="fin-menu-btn" class="fin-btn ghost">Retour aux salles</button>
        </div>
      </div>
      <div id="fin-cf" class="fin-cf-host" aria-hidden="true"></div>`;

    host.classList.remove('hid');
    if (window.N5AUDIO) { N5AUDIO.sfx('applaudissements'); N5AUDIO.sfx('dore'); }
    confetti(el('fin-cf'), 90);
    particles(el('fin-cf'), 26);

    /* apparition en cascade */
    const cs = host.querySelectorAll('.fin-rank');
    for (let i = 0; i < cs.length; i++) {
      await wait(320);
      cs[i].classList.add('in');
      if (cs[i].classList.contains('earned')) {
        if (window.N5AUDIO) N5AUDIO.sfx('ding');
        confetti(el('fin-cf'), 110);
      }
    }

    el('fin-credits-btn').onclick = credits;
    el('fin-menu-btn').onclick = toMenu;
  }

  /* ------------------------------------------------------------ générique */
  async function credits() {
    const host = el('fin-credits');
    el('fin-ranks').classList.add('hid');
    const rows = CREDITS.map(([a, b]) => `<div class="fin-credit-row">
        <b>${a || '&nbsp;'}</b><span>${b || ''}</span></div>`).join('');
    host.innerHTML = `
      <div class="fin-credits-scroll">
        <div class="fin-credits-inner">${rows}</div>
      </div>
      <div class="fin-credits-btns">
        <button id="fin-replay" class="fin-btn">Rejouer l’Addition</button>
        <button id="fin-menu2" class="fin-btn ghost">Retour aux salles</button>
      </div>`;
    host.classList.remove('hid');
    if (window.N5AUDIO) N5AUDIO.playTrack('fin', 900);

    el('fin-replay').onclick = () => { exit(); if (window.N5) N5.start(); };
    el('fin-menu2').onclick = toMenu;
  }

  function toMenu() {
    exit();
    if (window.NIVEAUX) NIVEAUX.open();
    else if (window.VICTOIRE) VICTOIRE.close();
  }

  /* ---------------------------------------------------------- cycle de vie */
  function start(d) {
    if (active) return;
    active = true; done = d || {}; skipped = false;
    clearTimers();
    if (window.N5AUDIO) N5AUDIO.stopMusic(600);

    const ov = el('fin');
    ov.classList.remove('hid');
    document.body.classList.add('fin-on');
    cine();
  }

  function exit() {
    active = false; skipped = true;
    clearTimers();
    const ov = el('fin');
    if (ov) ov.classList.add('hid');
    document.body.classList.remove('fin-on');
    if (window.N5AUDIO) { N5AUDIO.stopMusic(900); N5AUDIO.duck(false); }
    try { if (window.VOIXOFF) VOIXOFF.stop(); } catch (e) {}
    const c = el('fin-cine'); if (c) { c.classList.add('hid'); c.classList.remove('in', 'out'); }
    const r = el('fin-ranks'); if (r) { r.classList.add('hid'); r.innerHTML = ''; }
    const cr = el('fin-credits'); if (cr) { cr.classList.add('hid'); cr.innerHTML = ''; }
    const t = el('fin-title'); if (t) t.classList.remove('on');
    const l = el('fin-lines'); if (l) l.classList.remove('on');
    ['fin-l1', 'fin-l2'].forEach(id => { const e = el(id); if (e) e.classList.remove('on'); });
    const p = el('fin-particles'); if (p) p.innerHTML = '';
  }

  /* clic / touche : passer la cinématique */
  function skip() {
    if (!active) return;
    if (!el('fin-cine').classList.contains('hid') && !el('fin-cine').classList.contains('out')) {
      skipped = true;
      clearTimers();
      ranks();
    }
  }

  function bind() {
    const ov = el('fin');
    if (ov) ov.addEventListener('click', e => {
      if (e.target.closest('button')) return;
      skip();
    });
    addEventListener('keydown', e => {
      if (!active) return;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') skip();
    });
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', bind);
  else bind();

  return { start, exit, skip, RANKS };
})();
