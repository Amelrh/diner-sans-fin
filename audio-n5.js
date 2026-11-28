/* =====================================================================
   audio-n5.js — musique et bruitages du niveau 5 « L'Addition »
   ---------------------------------------------------------------------
   Deux musiques : l'ambiance du restaurant (boucle) et la musique
   émotionnelle de la fin. Howler.js pour les .wav générés, repli
   synthétique (note() / crackle() de script.js) si Howler ou le fichier
   manque. Tous les sons respectent le bouton Son global (mute).
   ===================================================================== */
window.N5AUDIO = (function () {
  const TRACKS = {
    restaurant: 'musique/restaurant.wav',
    fin:        'musique/fin.wav'
  };
  const VOL = { restaurant: .30, fin: .42 };

  const SFX = {
    applaudissements: { src: 'sfx/applaudissements.wav', vol: .55, synth: 'applaudissements' },
    ding:             { src: 'sfx/ding-victoire.wav',   vol: .55, synth: 'ding' },
    horloge:          { src: 'sfx/horloge-repart.wav',  vol: .65, synth: 'horloge' },
    magie:            { src: 'sfx/magie.wav',           vol: .5,  synth: 'magie' },
    verre:            { src: 'sfx/verre-casse.wav',     vol: .8,  synth: 'verre' },
    clin:             { src: 'sfx/verre-clin.wav',      vol: .35, synth: 'clin' },
    clic:             { src: 'sfx/clic.wav',            vol: .3,  synth: 'clic' },
    jeton:            { src: 'sfx/jeton.wav',           vol: .45, synth: 'jeton' },
    ecouteurs:        { src: 'sfx/ecouteurs.wav',       vol: .7,  synth: 'ecouteurs' },
    tension:          { src: 'sfx/tension.wav',         vol: .5,  synth: 'tension' },
    dore:             { src: 'sfx/victoire-doree.wav',  vol: .6,  synth: 'dore' },
    confetti:         { src: 'sfx/confetti.wav',        vol: .5,  synth: 'confetti' },
    bougie:           { src: 'sfx/bougie.wav',          vol: .6,  synth: 'bougie' },
    pas:              { src: 'sfx/pas-rapide.wav',      vol: .55, synth: 'pas' }
  };

  let music = null, musicName = null, ducked = false;
  const bad = new Set(), cache = {};

  const muted = () => (typeof mute !== 'undefined' ? mute : false);

  /* --------------------------------------------------------- repli synth */
  function synth(name) {
    if (typeof note !== 'function' || typeof AC === 'undefined' || !AC) return;
    switch (name) {
      case 'applaudissements':
        for (let i = 0; i < 26; i++)
          setTimeout(() => {
            note(700 + Math.random() * 1600, .07, .05, 'triangle');
            if (typeof crackle === 'function' && i % 3 === 0) crackle();
          }, i * 90 + Math.random() * 60);
        break;
      case 'ding':
        [1046, 1318, 1567, 2093].forEach((f, i) =>
          setTimeout(() => note(f, 1.4, .08, 'sine'), i * 55));
        break;
      case 'horloge':
        for (let i = 0; i < 12; i++)
          setTimeout(() => {
            note(i % 2 ? 1400 : 1050, .05, .06, 'square');
            note(120, .05, .05, 'triangle');
          }, i * 210 - i * i * 6);
        setTimeout(() => [523, 659, 784, 1046].forEach((f, i) =>
          setTimeout(() => note(f, 2.2, .09, 'sine'), i * 120)), 2600);
        break;
      case 'magie':
        [880, 1174, 1568, 2093, 2637].forEach((f, i) =>
          setTimeout(() => note(f, .9, .05, 'sine'), i * 70));
        break;
      case 'verre':
        note(120, .3, .18, 'triangle');
        [2637, 3136, 3520, 2093, 4186].forEach((f, i) =>
          setTimeout(() => note(f, .5, .07, 'sine'), i * 42));
        if (typeof crackle === 'function') { crackle(); setTimeout(crackle, 90); }
        break;
      case 'clin':
        note(2350, .22, .05, 'sine');
        setTimeout(() => note(3170, .18, .04, 'sine'), 30);
        break;
      case 'jeton':
        note(1568, .12, .06, 'triangle');
        setTimeout(() => note(2093, .1, .04, 'sine'), 40);
        break;
      case 'ecouteurs':
        note(220, .9, .06, 'sine');
        setTimeout(() => note(330, .8, .05, 'sine'), 90);
        setTimeout(() => note(1500, .05, .06, 'square'), 60);
        break;
      case 'tension':
        note(55, 1.2, .16, 'sawtooth');
        setTimeout(() => note(73, 1.1, .1, 'triangle'), 120);
        break;
      case 'dore':
        [698, 880, 1047, 1397, 1760].forEach((f, i) =>
          setTimeout(() => note(f, 1.6, .09, 'sine'), i * 90));
        break;
      case 'confetti':
        [1568, 1976, 2349, 2637].forEach((f, i) =>
          setTimeout(() => note(f, .3, .06, 'sine'), i * 70));
        break;
      case 'bougie':
        if (typeof crackle === 'function') { crackle(); setTimeout(crackle, 160); }
        note(320, .4, .05, 'sine');
        break;
      case 'pas':
        [0, 1, 2, 3, 4].forEach(i => setTimeout(() => {
          note(95, .12, .16, 'triangle'); note(70, .1, .1, 'sine');
        }, i * 190));
        break;
      default:
        note(880, .09, .04, 'sine');
    }
  }

  /* ------------------------------------------------------------- bruitages */
  function sfx(name, opt) {
    opt = opt || {};
    const def = SFX[name];
    if (!def || muted()) return;
    if (window.Howl && !bad.has(def.src)) {
      try {
        let h = cache[def.src];
        if (!h) {
          h = cache[def.src] = new Howl({
            src: [def.src], format: ['wav'], volume: def.vol,
            onloaderror: () => { bad.add(def.src); delete cache[def.src]; synth(def.synth); },
            onplayerror: () => { synth(def.synth); }
          });
        }
        h.volume(opt.vol == null ? def.vol : opt.vol);
        h.play();
        return;
      } catch (e) { /* repli */ }
    }
    synth(def.synth);
  }

  /* --------------------------------------------------------------- musique */
  function playTrack(name, fade) {
    const src = TRACKS[name];
    if (!src) return;
    if (musicName === name && music) return;
    stopMusic(fade == null ? 900 : fade);
    musicName = name;
    if (!window.Howl || bad.has(src)) return;
    try {
      music = new Howl({
        src: [src], format: ['wav'], loop: name === 'restaurant', html5: true,
        volume: 0, mute: muted(),
        onloaderror: () => { bad.add(src); music = null; },
        onplayerror: () => { if (music) setTimeout(() => { try { music.play(); } catch (e) {} }, 400); }
      });
      music.play();
      music.fade(0, ducked ? .11 : VOL[name], fade == null ? 1800 : fade);
    } catch (e) { music = null; }
  }

  function startMusic() { playTrack('restaurant', 1800); }

  function stopMusic(fade) {
    if (!music) { musicName = null; return; }
    const m = music; music = null; musicName = null;
    const d = fade == null ? 700 : fade;
    try { m.fade(m.volume(), 0, d); } catch (e) {}
    setTimeout(() => { try { m.stop(); m.unload(); } catch (e) {} }, d + 120);
  }

  function duck(on) {
    ducked = !!on;
    if (music) {
      try { music.volume(ducked ? .11 : (VOL[musicName] || .3)); } catch (e) {}
    }
  }

  function syncMute() {
    if (music) { try { music.mute(muted()); } catch (e) {} }
  }

  return { sfx, startMusic, playTrack, stopMusic, duck, syncMute, TRACKS, SFX };
})();
