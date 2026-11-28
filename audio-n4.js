/* =====================================================================
   audio-n4.js — musique et bruitages propres au niveau 4
   ---------------------------------------------------------------------
   Même philosophie que audio-n2.js / audio-n3.js : Howler.js pour les .wav
   générés, repli synthétique (note() / NB de script.js) si Howler ou le
   fichier manque. L'ambiance du couloir tourne en boucle et baisse sous les
   dialogues. Tous les sons respectent le bouton Son global (mute).
   ===================================================================== */
window.N4AUDIO = (function () {
  const TRACK = 'musique/couloir.wav';
  const SFX = {
    verre:     { src: 'sfx/verre-casse.wav',   vol: .85, synth: 'verre' },
    clin:      { src: 'sfx/verre-clin.wav',    vol: .35, synth: 'clin' },
    pas:       { src: 'sfx/pas-rapide.wav',    vol: .7,  synth: 'pas' },
    ecouteurs: { src: 'sfx/ecouteurs.wav',     vol: .7,  synth: 'ecouteurs' },
    tension:   { src: 'sfx/tension.wav',       vol: .5,  synth: 'tension' },
    clic:      { src: 'sfx/clic.wav',          vol: .3,  synth: 'clic' },
    dore:      { src: 'sfx/victoire-doree.wav',vol: .6,  synth: 'dore' },
    confetti:  { src: 'sfx/confetti.wav',      vol: .5,  synth: 'confetti' }
  };

  let music = null, musicOn = false, ducked = false;
  const bad = new Set(), cache = {};

  const muted = () => (typeof mute !== 'undefined' ? mute : false);

  /* --------------------------------------------------------- repli synth */
  function synth(name) {
    if (typeof note !== 'function' || typeof AC === 'undefined' || !AC) return;
    const t = AC.currentTime;
    switch (name) {
      case 'verre':                       // casse : impact + pluie d'éclats
        note(120, .3, .18, 'triangle');
        [2637, 3136, 3520, 2093, 4186, 2794].forEach((f, i) =>
          setTimeout(() => note(f, .5, .07, 'sine'), i * 42));
        if (typeof crackle === 'function') { crackle(); setTimeout(crackle, 90); }
        break;
      case 'clin':                        // deux verres qui se touchent
        note(2350, .22, .05, 'sine');
        setTimeout(() => note(3170, .18, .04, 'sine'), 30);
        break;
      case 'pas':                         // course
        [0, 1, 2, 3, 4].forEach(i => setTimeout(() => {
          note(95, .12, .16, 'triangle'); note(70, .1, .1, 'sine');
        }, i * 190));
        break;
      case 'ecouteurs':                   // whoosh + clic + sourdine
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
      music.fade(0, .3, 1800);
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
    if (music) { try { music.volume(ducked ? .11 : .3); } catch (e) {} }
  }

  function syncMute() {
    if (music) { try { music.mute(muted()); } catch (e) {} }
  }

  return { sfx, startMusic, stopMusic, duck, syncMute, TRACK, SFX };
})();
