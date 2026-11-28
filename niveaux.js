/* =====================================================================
   niveaux.js — écran de sélection, navigation, écran de victoire, stats
   ---------------------------------------------------------------------
   Remplace le faux sélecteur de la v4 (5 cartes dont 4 verrouillées et un
   message « Le niveau 1 arrive à la prochaine étape ») par un vrai menu
   piloté par PROG : déverrouillage, étoiles, rejouabilité, statistiques.

   API :
     NIVEAUX.render()          redessine les 5 cartes
     NIVEAUX.start(n)          lance le niveau n (1 = intro, 2 = gâteau)
     NIVEAUX.open()/close()    affiche/masque l'écran des salles
     VICTOIRE.show(res)        écran de fin de niveau (tiède / doré)
     VICTOIRE.close()          retour aux salles
     STATS.show()/hide()       carnet de bord du joueur
   ===================================================================== */
window.NIVEAUX = (function () {
  const IC = {
    star: '<svg viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" fill="currentColor"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><path d="M7 10V8a5 5 0 0110 0v2h1v10H6V10zm2 0h6V8a3 3 0 00-6 0z" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>'
  };

  /* Vignettes : les niveaux 1 et 3-5 réutilisent ART[] de script.js,
     le niveau 2 a sa propre illustration (assets/n2/vignette-niveau2.svg). */
  function art(lv, i) {
    if (lv.n === 2) return `<img class="art" src="assets/n2/vignette-niveau2.svg" alt="">`;
    if (lv.n === 3) return `<img class="art" src="assets/n3/vignette-niveau3.svg" alt="">`;
    if (lv.n === 4) return `<img class="art" src="assets/n4/vignette-niveau4.svg" alt="">`;
    if (lv.n === 5) return `<img class="art" src="assets/n5/vignette-niveau5.svg" alt="">`;
    const a = (typeof ART !== 'undefined' && ART[i]) ? ART[i] : '';
    return `<svg class="art" viewBox="0 0 200 120" aria-hidden="true">${a}</svg>`;
  }

  const sub = lv => ({
    1: 'Suis les lanternes jusqu’à la maison.',
    2: 'Il est trop grand pour la table.',
    3: 'Mamie conna\u00eet tes habitudes.',
    4: 'On ne passe qu’un à la fois.',
    5: 'Qui a déjà dîné ici ?'
  }[lv.n]);

  function render() {
    const host = $('rooms');
    if (!host) return;
    host.innerHTML = PROG.LEVELS.map((lv, i) => {
      const open = PROG.unlocked(lv.n);
      const stars = PROG.stars(lv.n);
      const plays = PROG.plays(lv.n);
      const seen = !!PROG.data.seen[String(lv.n)];
      const cls = !open ? ' lk' : (lv.playable ? '' : ' soon');
      let st;
      if (!open) st = `<span class="lki">${IC.lock}</span><span class="st"><em>Verrouillé</em></span>`;
      else if (!lv.playable) st = `<span class="st"><em>En production</em></span>`;
      else if (lv.kind === 'intro') st = `<span class="st">${IC.star.repeat(0)}<em>${seen ? 'Revu' : 'À jouer'}</em></span>`;
      else st = `<span class="st">${[0, 1, 2].map(k =>
        `<span style="opacity:${k < stars ? 1 : .22};display:flex">${IC.star}</span>`).join('')}` +
        `<em>${stars ? stars + '/3' : 'À jouer'}${plays > 1 ? ' · ' + plays + '×' : ''}</em></span>`;

      return `<div class="card${cls}" style="--i:${i}" data-j="${lv.n}" tabindex="0" role="button"
        aria-label="${lv.title}${open ? '' : ' (verrouillé)'}">
        ${art(lv, i)}
        <div class="meta"><span class="no">${lv.n}</span>
          <b>${lv.title}</b><small>${sub(lv)}</small>${st}</div>
      </div>`;
    }).join('');
  }

  function toast(t) {
    const m = $('msg');
    if (m) m.textContent = t;
  }

  function start(n) {
    n = +n;
    const lv = PROG.level(n);
    if (!lv) return;
    if (!PROG.unlocked(n)) { toast('Cette salle s’ouvrira quand la précédente sera terminée.'); return; }
    if (!lv.playable) { toast('Cette salle est encore en production. Le gros gâteau t’attend.'); return; }
    $('end').classList.add('hid');
    $('title').classList.add('hid');
    if (n === 1) {
      /* niveau 1 = la cinématique d'introduction (seul contenu livré en v4).
         On appelle explicitement la fonction globale de script.js : le nom
         « start » est ici masqué par la fonction locale du module. */
      if (typeof window.start === 'function') window.start();
      return;
    }
    if (n === 2) { if (window.N2) N2.start(); return; }
    if (n === 3) { if (window.N3) N3.start(); return; }
    if (n === 4) { if (window.N4) N4.start(); return; }
    if (n === 5) { if (window.N5) N5.start(); return; }
  }

  function open() {
    $('title').classList.add('hid');
    $('end').classList.remove('hid');
    render();
    toast('Pour briser la boucle, Sami devra comprendre sa famille.');
    if (window.N2AUDIO) N2AUDIO.stopMusic();
    try { song('menu'); } catch (e) {}
  }
  function close() { $('end').classList.add('hid'); $('title').classList.remove('hid'); }

  /* ------------------------------------------------------------- écouteurs */
  function bind() {
    const host = $('rooms');
    if (!host) return;
    host.onclick = e => {
      const c = e.target.closest('.card');
      if (c) start(+c.dataset.j);
    };
    host.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        const c = e.target.closest('.card');
        if (c) { e.preventDefault(); start(+c.dataset.j); }
      }
    };
    host.addEventListener('pointermove', e => {
      const c = e.target.closest('.card'); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 10 + 'deg');
      c.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 10 + 'deg');
    });
    host.addEventListener('pointerout', e => {
      const c = e.target.closest('.card');
      if (c && !c.contains(e.relatedTarget)) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }
    });
    const bst = $('vst');
    if (bst) bst.onclick = () => STATS.show();
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => { bind(); render(); });
  else { bind(); render(); }

  return { render, start, open, close, IC };
})();

/* =====================================================================
   VICTOIRE — écran de fin de niveau (deux ambiances : tiède / dorée)
   ===================================================================== */
window.VICTOIRE = (function () {
  const IC = window.NIVEAUX.IC;

  function starsHTML(n, animate) {
    return [0, 1, 2].map(k =>
      `<span class="vstar${k < n ? ' on' : ''}"${animate ? ` style="animation-delay:${k * .22}s"` : ''}>${IC.star}</span>`
    ).join('');
  }

  const fmtDist = d => [d.makroud, d.biscuits, d.baklawa].join(' / ');

  function rows(o) {
    const s = o.stats || {};
    const r = [];
    if (o.level === 5) {
      r.push(['Rang', s.rank === 'roi' ? '\ud83e\udd47 Roi du d\u00eener' : s.rank === 'stratege' ? '\ud83e\udd48 Fin strat\u00e8ge' : '\ud83e\udd49 Cousin timide']);
      r.push(['\u00c9preuves r\u00e9ussies', (s.wins != null ? s.wins : 0) + ' / 3']);
      r.push(['Le Menu', s.ep1 ? 'compris' : 'manqu\u00e9']);
      r.push(['Les Trois Portes', s.ep2 ? 'ouvertes' : 'close']);
      r.push(['Le Passage', s.ep3 ? 'libre' : 'encombr\u00e9']);
      r.push(['Exploitabilit\u00e9', s.expl != null ? s.expl + ' %' : '\u2014']);
      r.push(['Parts au total', s.parts != null ? s.parts : 0]);
      r.push(['Plateaux cass\u00e9s', s.crashes != null ? s.crashes : 0]);
      r.push(['\u00c9couteurs', s.phones ? 'oui' : 'non']);
      return r.map(([k, v]) => `<div class="vrow2"><span>${k}</span><b>${v}</b></div>`).join('');
    }
    if (o.level === 4) {
      r.push(['Fin', o.golden ? 'Silence doré' : 'Silence tiède']);
      r.push(['Manches jouées', s.rounds != null ? s.rounds : 8]);
      r.push(['Parts au total', s.parts != null ? s.parts : 0]);
      r.push(['Verres cassés', s.crashes != null ? s.crashes : 0]);
      r.push(['Fois où Sami a foncé', s.fonces != null ? s.fonces : 0]);
      r.push(['Fois où Sami a cédé', s.cedes != null ? s.cedes : 0]);
      r.push(['Karim a foncé', s.karimFonces != null ? s.karimFonces : 0]);
      r.push(['Écouteurs en série B', s.phonesB ? 'oui' : 'non']);
      r.push(['Cédé en série C', s.cededC ? 'oui' : 'non']);
      r.push(['Plateaux', s.plastic ? 'plastique (−2)' : 'verre (−4)']);
      return r.map(([k, v]) => `<div class="vrow2"><span>${k}</span><b>${v}</b></div>`).join('');
    }
    if (o.level === 3) {
      r.push(['Fin', o.golden ? 'Silence doré' : 'Silence tiède']);
      r.push(['Parts en phase A', s.phaseAParts != null ? s.phaseAParts : 0]);
      r.push(['Pris sur le fait', s.caughtA != null ? s.caughtA + ' / ' + (s.phaseARounds || 0) : '—']);
      r.push(['Rembobinages', s.rewinds != null ? s.rewinds : 0]);
      r.push(['1re répartition', s.distFirst ? fmtDist(s.distFirst) : '—']);
      r.push(['Dernière répartition', s.distLast ? fmtDist(s.distLast) : '—']);
      r.push(['Exploitabilité', (s.exploitFirst != null ? s.exploitFirst.toFixed(2) : '—') +
        ' → ' + (s.exploitLast != null ? s.exploitLast.toFixed(2) : '—')]);
      r.push(['Jetons gagnés', s.partsB != null ? s.partsB : 0]);
      return r.map(([k, v]) => `<div class="vrow2"><span>${k}</span><b>${v}</b></div>`).join('');
    }
    r.push(['Fin', o.golden ? 'Silence doré' : 'Silence tiède']);
    r.push(['Manches jouées', s.rounds != null ? s.rounds : '—']);
    r.push(['1re tentative de porter', s.firstCarryRound ? 'manche ' + s.firstCarryRound : 'jamais']);
    r.push(['Chutes du gâteau', s.falls != null ? s.falls : 0]);
    r.push(['Portages réussis', s.carries != null ? s.carries : 0]);
    r.push(['Rembobinages', s.rewinds != null ? s.rewinds : 0]);
    r.push(['Pari de Sara', s.bet ? (s.betCorrect ? 'gagné' : 'perdu') : 'non joué']);
    r.push(['Parts', (s.partsSami != null ? s.partsSami : 0) + ' Sami · ' + (s.partsSara != null ? s.partsSara : 0) + ' Sara']);
    return r.map(([k, v]) => `<div class="vrow2"><span>${k}</span><b>${v}</b></div>`).join('');
  }

  function show(o) {
    try { $('lyr').style.opacity = 0; $('cap').classList.remove('on'); } catch (e) {}
    o = o || {};
    if (!o.level) {           /* aperçu depuis le menu */
      o = { level: 2, golden: true, stars: 3, stats: { rounds: 7, firstCarryRound: 4, falls: 1, carries: 3, rewinds: 1, bet: 'grignote', betCorrect: true, partsSami: 22, partsSara: 21 }, preview: true };
    }
    ['title', 'end', 'card', 'voices', 'stats'].forEach(x => { const e = $(x); if (e) e.classList.add('hid'); });
    if (window.N2) N2.exit();
    if (window.N3) N3.exit();
    if (window.N4) N4.exit();
    if (window.N5) N5.exit();

    $('vic').classList.remove('hid');
    $('vic').classList.toggle('doree', !!o.golden);
    $('vt').textContent = o.golden ? 'Silence doré !' : 'Silence tiède';
    $('vsub').innerHTML = o.level === 5
      ? (o.golden
        ? 'Sami a servi le bon plat, ouvert les bonnes portes et trouv\u00e9 la bonne mesure. La famille peut enfin se parler.'
        : 'Sami a fait de son mieux, seul. Certaines le\u00e7ons sont rest\u00e9es sur la table \u2014 mais le temps avance quand m\u00eame.')
      : o.level === 4
      ? (o.golden
        ? 'Sami a mis ses écouteurs au bon moment, et a su reculer quand Karim a mis les siens. Personne n’a cassé un seul verre.'
        : ((o.stats && o.stats.crashes === 0)
          ? 'Personne n’a cassé de verre, mais personne n’a vraiment choisi. Le couloir est resté poli, et un peu vide.'
          : 'Sami a avancé au hasard. Le couloir a gardé quelques éclats de verre, et Karim n’a rien compris.'))
      : o.level === 3
      ? (o.golden
        ? 'Sami a mélangé les jetons. Mamie ne sait plus où regarder : le carnet lui tombe des mains.'
        : 'Sami a tout misé sur un bocal. Mamie n’a même pas eu à chercher.')
      : (o.golden
        ? 'Sami a porté le gâteau <b>avec</b> Sara. Le silence est chaud, et le gâteau peut être coupé.'
        : 'Sami a grignoté. C’est sûr, c’est tiède — mais la boucle tient encore.');
    $('stars').innerHTML = starsHTML(o.stars || 1, true);
    $('vstats').innerHTML = rows(o);
    $('vf').innerHTML = fox('sami');

    const next = PROG.nextPlayable(o.level || 2);
    $('vn').innerHTML = next ? 'Salle suivante' : 'Salles';
    $('vn').classList.toggle('hid', !next);

    if (o.golden) {
      confetti();
      try { song('victory'); } catch (e) {}
      if (window.N2AUDIO) { N2AUDIO.sfx('confetti'); N2AUDIO.sfx('dore'); }
      setTimeout(() => {
        if (window.VOX) {
          VOX.react('Sami', 'win', 0); VOX.react('Karim', 'win', .3);
          VOX.react('Sara', 'chuckle', .6); VOX.react('Mamie', 'win', .9);
        }
      }, 500);
    } else {
      try { song('menu'); } catch (e) {}
      if (window.VOX) setTimeout(() => VOX.react('Mamie', 'sigh', .2), 400);
    }
  }

  function close() {
    try { $('lyr').style.opacity = ''; } catch (e) {}
    $('vic').classList.add('hid');
    $('end').classList.remove('hid');
    NIVEAUX.render();
    try { song('menu'); } catch (e) {}
  }

  function bind() {
    const vn = $('vn'), vr = $('vr'), vp = $('vp');
    if (vn) vn.onclick = () => {
      const n = PROG.nextPlayable(PROG.data.last || 2);
      if (n) { $('vic').classList.add('hid'); NIVEAUX.start(n); }
      else close();
    };
    if (vr) vr.onclick = close;
    if (vp) vp.onclick = () => { $('end').classList.add('hid'); show({ preview: true }); };
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', bind);
  else bind();

  return { show, close };
})();

/* =====================================================================
   STATS — le carnet de bord (mesures d'apprentissage du GDD)
   ===================================================================== */
window.STATS = (function () {
  function show() {
    const d = PROG.data;
    const rows = PROG.LEVELS.map(lv => {
      const s = PROG.stat(lv.n) || {};
      const stars = PROG.stars(lv.n);
      const detail = lv.n === 5
        ? `rang : ${s.rank === 'roi' ? 'roi du d\u00eener' : s.rank === 'stratege' ? 'fin strat\u00e8ge' : 'cousin timide'} \u00b7
           \u00e9preuves : ${s.wins != null ? s.wins : 0}/3 \u00b7
           menu : ${s.ep1 ? 'oui' : 'non'} \u00b7
           portes : ${s.ep2 ? 'oui' : 'non'} \u00b7
           passage : ${s.ep3 ? 'oui' : 'non'} \u00b7
           exploitabilit\u00e9 : ${s.expl != null ? s.expl + ' %' : '\u2014'} \u00b7
           parts : ${s.parts != null ? s.parts : '\u2014'}`
        : lv.n === 4
        ? `parts : ${s.parts != null ? s.parts : '\u2014'} \u00b7
           casse : ${s.crashes != null ? s.crashes : 0} \u00b7
           foncer : ${s.fonces != null ? s.fonces : 0} \u00b7
           c\u00e9der : ${s.cedes != null ? s.cedes : 0} \u00b7
           \u00e9couteurs en B : ${s.phonesB ? 'oui' : 'non'} \u00b7
           c\u00e9d\u00e9 en C : ${s.cededC ? 'oui' : 'non'} \u00b7
           fin : ${s.ending === 'doree' ? 'dor\u00e9e' : s.ending === 'tiede' ? 'ti\u00e8de' : '\u2014'}`
        : lv.n === 3
        ? `exploitabilit\u00e9 : ${s.exploitFirst != null ? s.exploitFirst.toFixed(2) : '\u2014'} \u2192
           ${s.exploitLast != null ? s.exploitLast.toFixed(2) : '\u2014'} \u00b7
           rembobinages : ${s.rewinds != null ? s.rewinds : 0} \u00b7
           jetons gagn\u00e9s : ${s.partsB != null ? s.partsB : 0} \u00b7
           fin : ${s.ending === 'doree' ? 'dor\u00e9e' : s.ending === 'tiede' ? 'ti\u00e8de' : '\u2014'}`
        : lv.n === 2
        ? `1re tentative de porter : ${s.firstCarryRound ? 'manche ' + s.firstCarryRound : '—'} ·
           chutes : ${s.falls != null ? s.falls : 0} ·
           rembobinages : ${s.rewinds != null ? s.rewinds : 0} ·
           pari : ${s.bet ? (s.betCorrect ? 'gagné' : 'perdu') : '—'} ·
           fin : ${s.lastEnding === 'doree' ? 'dorée' : s.lastEnding === 'tiede' ? 'tiède' : '—'}`
        : (lv.playable ? 'Aucune mesure pour ce niveau.' : 'Niveau en production.');
      return `<div class="statrow">
        <div class="stathead"><span class="no">${lv.n}</span><b>${lv.title}</b>
          <span class="statstars">${[0, 1, 2].map(k => `<i style="opacity:${k < stars ? 1 : .2}">${NIVEAUX.IC.star}</i>`).join('')}</span></div>
        <p>${detail}</p></div>`;
    }).join('');
    $('statbody').innerHTML = rows;
    $('stats').classList.remove('hid');
  }
  function hide() { $('stats').classList.add('hid'); }
  function bind() {
    const c = $('stx'); if (c) c.onclick = hide;
    const r = $('str'); if (r) r.onclick = () => {
      if (confirm('Effacer la progression (les réglages de voix sont conservés) ?')) {
        PROG.reset(); NIVEAUX.render(); hide();
      }
    };
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', bind);
  else bind();
  return { show, hide };
})();
