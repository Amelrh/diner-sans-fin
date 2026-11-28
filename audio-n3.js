/* =====================================================================
   audio-n3.js — musique et bruitages propres au niveau 3
   ---------------------------------------------------------------------
   Même philosophie que audio-n2.js : Howler.js pour les .wav générés,
   repli synthétique (note()/NB de script.js) si Howler ou le fichier
   manque. La musique de cuisine tourne en boucle et baisse sous les
   dialogues. Tous les sons respectent le bouton Son global (mute).
   ===================================================================== */
window.N3AUDIO = (function () {
  const TRACK = 'musique/cuisine.wav';
  const SFX = {
    page:        { src: 'sfx/page.wav',          vol: .5,  synth: 'page' },
    jeton:       { src: 'sfx/jeton.wav',         vol: .55, synth: 'jeton' },
    magie:       { src: 'sfx/magie.wav',         vol: .6,  synth: 'magie' },
    tic:         { src: 'sfx/tic.wav',           vol: .35, synth: 'tic' },
    carnet:      { src: 'sfx/carnet-tombe.wav',  vol: .8,  synth: 'carnet' },
    bocalEndormi:{ src: 'sfx/bocal-endormi.wav', vol: .55, synth: 'bocalEndormi' },
    clic:        { src: 'sfx/clic.wav',          vol: .3,  synth: 'clic' },
    dore:        { src: 'sfx/victoire-doree.wav',vol: .6,  synth: 'dore' },
    confetti:    { src: 'sfx/confetti.wav',      vol: .5,  synth: 'confetti' }
  };

  let music = null, musicOn = false, ducked = false;
  const bad = new Set(), cache = {};

  const muted = () => (typeof mute !== 'undefined' ? mute : false);

  /* --------------------------------------------------------- repli synth */
  function synth(name) {
    if (typeof note !== 'function' || typeof AC === 'undefined' || !AC) return;
    const t = AC.currentTime;
    switch (name) {
      case 'page':                       // froissement de papier
        if (typeof NB !== 'undefined' && NB && typeof M !== 'undefined' && M) {
          const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter();
          s.buffer = NB; f.type = 'highpass'; f.frequency.value = 2200;
          g.gain.setValueAtTime(.10, t); g.gain.exponentialRampToValueAtTime(.001, t + .5);
          s.connect(f).connect(g).connect(M); s.start(t); s.stop(t + .55);
        } else note(2400, .1, .04, 'triangle');
        break;
      case 'jeton':                      // petite pièce qui tombe
        note(1320, .07, .07, 'square');
        setTimeout(() => note(1760, .12, .05, 'sine'), 45);
        break;
      case 'magie':                      // scintillement magique
        [880, 1175, 1568, 2093, 2637].forEach((f, i) =>
          setTimeout(() => note(f, .5, .05, 'sine'), i * 55));
        break;
      case 'tic':                        // tic-tac d'horloge
        note(1500, .035, .035, 'square');
        break;
      case 'carnet':                     // carnet qui tombe
        note(120, .35, .22, 'triangle');
        setTimeout(() => note(80, .25, .16, 'sine'), 90);
        if (typeof crackle === 'function') crackle();
        break;
      case 'bocalEndormi':               // bocal qui s'endort
        note(392, .5, .07, 'sine');
        setTimeout(() => note(294, .6, .06, 'sine'), 180);
        setTimeout(() => note(196, .8, .05, 'sine'), 360);
        break;
      case 'dore':
        [698, 880, 1047, 1397, 1760].forEach((f, i) =>
          setTimeout(() => note(f, 1.6, .09, 'sine'), i * 90));
        break;
      case 'confetti':
        [1568, 1976, 2349, 2637].forEach((f, i) =>
          setTimeout(() => note(f, .3, .06, 'sine'), i * 70));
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
  function startMusic() {
    if (musicOn) return;
    musicOn = true;
    if (!window.Howl || bad.has(TRACK)) return;
    try {
      music = new Howl({
        src: [TRACK], format: ['wav'], loop: true, html5: true,
        volume: 0, mute: muted(),
        onloaderror: () => { bad.add(TRACK); music = null; },
        onplayerror: () => { if (music) setTimeout(() => { try { music.play(); } catch (e) {} }, 400); }
      });
      music.play();
      music.fade(0, .34, 1600);
    } catch (e) { music = null; }
  }

  function stopMusic(fade) {
    musicOn = false;
    if (!music) return;
    const m = music; music = null;
    try { m.fade(m.volume(), 0, fade == null ? 700 : fade); } catch (e) {}
    setTimeout(() => { try { m.stop(); m.unload(); } catch (e) {} }, (fade == null ? 700 : fade) + 120);
  }

  function duck(on) {
    ducked = !!on;
    if (music) { try { music.volume(ducked ? .12 : .34); } catch (e) {} }
  }

  function syncMute() {
    if (music) { try { music.mute(muted()); } catch (e) {} }
  }

  return { sfx, startMusic, stopMusic, duck, syncMute, TRACK, SFX };
})();
