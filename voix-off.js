/* =====================================================================
   voix-off.js — les VRAIES voix des personnages
   ---------------------------------------------------------------------
   Les répliques et les réactions sont jouées par de vrais comédiens
   (voix neuronales françaises, puis transformées en voix de cartoon :
   hauteur, formants, grain, reverb). Ce module joue les fichiers, cale
   la frappe du texte sur la durée réelle du son, et retombe proprement
   sur le moteur synthétique si un fichier manque.
   ===================================================================== */
(function () {
  const LINES = window.VOIX_OFF || {};
  const REACT = window.VOIX_REACT || {};
  const DIR = 'voix-off/';
  const RDIR = 'voix-off/react/';
  let cur = null, curId = null, muted = false;

  const has = id => !!LINES[id];
  const dur = id => (LINES[id] ? LINES[id].dur : 0);
  const reactId = (who, kind) => (REACT[who + '_' + kind] ? who + '_' + kind : null);
  const reactDur = (who, kind) => {
    const k = reactId(who, kind);
    return k ? REACT[k].dur : 0;
  };

  function stop() {
    if (cur) {
      const h = cur; cur = null; curId = null;
      try { h.fade(h.volume(), 0, 90); } catch (e) {}
      setTimeout(() => { try { h.stop(); h.unload(); } catch (e) {} }, 110);
    }
  }

  function play(file, opt, tries) {
    opt = opt || {};
    tries = tries || 0;
    if (muted) { if (opt.onend) setTimeout(opt.onend, 0); return null; }
    if (!window.Howl) {
      /* Howler est chargé en async : on patiente un peu au lieu de couper le son. */
      if (tries < 40) return setTimeout(() => play(file, opt, tries + 1), 50);
      if (opt.onerror) opt.onerror();
      return null;
    }
    stop();
    const h = new Howl({
      src: [file],
      format: ['mp3'],
      html5: true,
      volume: opt.vol == null ? 1 : opt.vol,
      rate: opt.rate || 1,
      onend: () => { if (cur === h) { cur = null; curId = null; } if (opt.onend) opt.onend(); },
      onloaderror: () => { if (cur === h) { cur = null; curId = null; } if (opt.onerror) opt.onerror(); },
      onplayerror: () => { if (cur === h) { cur = null; curId = null; } if (opt.onerror) opt.onerror(); }
    });
    cur = h; curId = file;
    h.play();
    return h;
  }

  /* Joue une réplique du jeu. Renvoie true si un vrai fichier a été lancé. */
  function say(id, opt) {
    opt = opt || {};
    if (!has(id)) return false;
    const rate = Math.max(.7, Math.min(1.45, opt.rate || 1));
    const ok = play(DIR + id + '.mp3', {
      rate: rate,
      vol: opt.vol == null ? 1 : opt.vol,
      onend: opt.onend,
      onerror: opt.onerror
    });
    return !!ok;
  }

  /* Joue une réaction (rire, sursaut, soupir…). */
  function react(who, kind, opt) {
    opt = opt || {};
    const k = reactId(who, kind);
    if (!k) return false;
    return !!play(RDIR + k + '.mp3', {
      rate: opt.rate || 1,
      vol: opt.vol == null ? 1 : opt.vol,
      onend: opt.onend
    });
  }

  window.VOIXOFF = {
    lines: LINES, reactions: REACT,
    has, dur, say, react, reactId, reactDur, stop, play,
    get playing() { return !!cur; },
    get current() { return curId; },
    setMute(v) { muted = !!v; if (muted) stop(); },
    /* branché par script.js : faut-il jouer la vraie réaction de ce perso ? */
    shouldReact: () => true,
    count: Object.keys(LINES).length,
    reactCount: Object.keys(REACT).length
  };

  /* On enveloppe le moteur synthétique : si la vraie voix existe, elle gagne. */
  if (window.VOX) {
    const synthReact = VOX.react.bind(VOX);
    VOX.react = function (who, kind, u, t, pc, soft) {
      if (window.VOIXOFF.shouldReact(who) && reactId(who, kind)) {
        react(who, kind, { rate: t || 1, vol: u == null ? 1 : Math.min(1, .55 + u) });
        return { real: true, dur: reactDur(who, kind) };
      }
      return synthReact(who, kind, u, t, pc, soft);
    };
  }
})();
