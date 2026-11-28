/* =====================================================================
   progression.js — sauvegarde, déverrouillage, étoiles, statistiques
   ---------------------------------------------------------------------
   Le projet v4 ne sauvegardait que les réglages de voix (clés « dv4 »,
   « dvs », « dvb »). Aucune progression n'était conservée : impossible de
   débloquer un niveau 2, de compter les rembobinages ou de comparer deux
   parties. Ce module ajoute la seule clé « diner.v5 » et ne touche pas aux
   clés existantes (rétro-compatibilité totale avec les réglages de voix).

   API :
     PROG.data                     état complet (sérialisable)
     PROG.unlocked(n)              booléen
     PROG.unlock(n)                déverrouille (idempotent)
     PROG.stars(n)                 nombre d'étoiles du niveau n (0-3)
     PROG.record(n, res)           enregistre une fin de niveau
     PROG.stat(n)                  statistiques agrégées du niveau n
     PROG.reset()                  efface la progression (garde les voix)
     PROG.onChange(fn)             abonnement (rafraîchit les cartes)
   ===================================================================== */
window.PROG = (function () {
  const KEY = 'diner.v5';
  const VERSION = 1;

  /* Niveaux déclarés dans le jeu. « playable » = contenu réellement livré.
     Le niveau 1 n'est, en v4, qu'une cinématique d'introduction : on le
     marque comme « intro » pour ne pas promettre un gameplay inexistant. */
  const LEVELS = [
    { n: 1, key: 'chemin',  title: 'Le chemin vers le gâteau', kind: 'intro',    playable: true  },
    { n: 2, key: 'gateau',  title: 'Le gros gâteau',            kind: 'niveau',   playable: true  },
    { n: 3, key: 'bocaux',  title: 'Les bocaux de Mamie',       kind: 'niveau',   playable: true  },
    { n: 4, key: 'couloir', title: 'Le couloir étroit',         kind: 'niveau',   playable: true  },
    { n: 5, key: 'addition',title: "L'addition",                kind: 'finale',   playable: true  }
  ];

  const blank = () => ({
    v: VERSION,
    unlocked: [1],          // seul le niveau 1 (introduction) est ouvert au départ
    stars: {},              // { "2": 3 }
    plays: {},              // { "2": 4 }
    stats: {},              // { "2": {...} }
    seen: {},               // { "2": true }  (cinématique déjà vue)
    last: null,             // dernier niveau joué
    created: Date.now(),
    updated: Date.now()
  });

  let data = blank();
  const subs = [];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return;
      data = Object.assign(blank(), p);
      if (!Array.isArray(data.unlocked) || !data.unlocked.length) data.unlocked = [1];
      if (!data.unlocked.includes(1)) data.unlocked.unshift(1);
      /* Règle de progression : le niveau 2 ne s'ouvre qu'une fois le niveau 1
         (l'introduction) réellement vu/terminé. Les anciennes sauvegardes qui
         avaient le niveau 2 ouvert d'office sont donc re-verrouillées tant que
         l'intro n'a pas été jouée. */
      const introDone = !!(data.seen && data.seen['1']) || !!(data.plays && data.plays['1']);
      data.unlocked = data.unlocked.filter(n => +n === 1 || +n !== 2 || introDone);
      if (introDone && !data.unlocked.includes(2)) data.unlocked.push(2);
      data.unlocked.sort((a, b) => a - b);
    } catch (e) { /* stockage indisponible (mode privé) : on joue sans sauvegarde */ }
  }

  function save() {
    data.updated = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    subs.forEach(fn => { try { fn(data); } catch (e) {} });
  }

  const unlocked = n => data.unlocked.includes(+n);
  function unlock(n) {
    n = +n;
    if (!unlocked(n)) { data.unlocked.push(n); data.unlocked.sort((a, b) => a - b); save(); }
    return true;
  }
  const stars = n => Math.max(0, Math.min(3, data.stars[String(n)] || 0));
  const plays = n => data.plays[String(n)] || 0;
  const stat = n => data.stats[String(n)] || null;

  /* Enregistre une fin de niveau.
     res = { stars, golden, stats:{...} } */
  function record(n, res) {
    n = +n;
    const k = String(n);
    data.plays[k] = (data.plays[k] || 0) + 1;
    data.stars[k] = Math.max(data.stars[k] || 0, res.stars || 0);
    data.seen[k] = true;
    data.last = n;
    const prev = data.stats[k];
    const s = Object.assign({}, res.stats || {});
    s.bestStars = data.stars[k];
    s.lastEnding = res.golden ? 'doree' : 'tiede';
    s.runs = data.plays[k];
    /* On garde la meilleure tentative pour les mesures du GDD
       (manche de la 1re tentative de porter, persistance, rembobinages). */
    if (!prev || (res.stars || 0) >= (prev.bestStars || 0)) data.stats[k] = s;
    if (!prev) data.stats[k] = s;
    if (n < LEVELS.length) unlock(n + 1);   // ouvre la salle suivante
    save();
    return data.stats[k];
  }

  function reset() {
    data = blank();
    save();
  }

  load();

  return {
    LEVELS, KEY,
    get data() { return data; },
    load, save, unlocked, unlock, stars, plays, stat, record, reset,
    onChange(fn) { subs.push(fn); return () => subs.splice(subs.indexOf(fn), 1); },
    level: n => LEVELS.find(l => l.n === +n) || null,
    nextPlayable(n) {
      for (let i = +n + 1; i <= LEVELS.length; i++) {
        const l = LEVELS.find(x => x.n === i);
        if (l && l.playable) return l.n;
      }
      return null;
    }
  };
})();
