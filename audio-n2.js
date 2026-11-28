/* =====================================================================
   audio-n2.js — musique et bruitages propres au niveau 2
   ---------------------------------------------------------------------
   script.js / song() ne sait charger que des .mp3 et .ogg (src codée en
   dur). Le niveau 2 possède un .wav (aucun ffmpeg dans le projet) : ce
   module gère donc sa propre piste, avec :
     - fondu d'entrée, boucle, baisse automatique sous les dialogues ;
     - respect du bouton Son global (variable « mute » de script.js) ;
     - repli synthétique (note() de script.js) si Howler ou le fichier
       manque, pour que le niveau reste sonore en cas de pépin.
   ===================================================================== */
window.N2AUDIO = (function () {
  const TRACK = 'musique/gateau.wav';
  const SFX = {
    grince:   { src: 'sfx/gateau-grince.wav',   vol: .55, synth: 'grince' },
    chute:    { src: 'sfx/gateau-chute.wav',    vol: .85, synth: 'chute' },
    pas:      { src: 'sfx/gateau-pas.wav',      vol: .45, synth: 'pas' },
    confetti: { src: 'sfx/confetti.wav',        vol: .55, synth: 'confetti' },
    dore:     { src: 'sfx/victoire-doree.wav',  vol: .6,  synth: 'dore' },
    bougie:   { src: 'sfx/bougie.wav',          vol: .5,  synth: 'bougie' },
    clic:     { src: 'sfx/clic.wav',            vol: .35, synth: 'clic' }
  };

  let music = null, musicOn = false, ducked = false;
  const bad = new Set(), cache = {};

  const muted = () => (typeof mute !== 'undefined' ? mute : false);

  /* --------------------------------------------------------- repli synth */
  function synth(name) {
    if (typeof note !== 'function' || typeof AC === 'undefined' || !AC) return;
    const t = AC.currentTime;
    switch (name) {
      case 'grince':
        for (let i = 0; i < 4; i++) note(180 - i * 22, .3, .05, 'sawtooth');
        break;
      case 'chute':
        note(70, .7, .28, 'sine'); note(48, .9, .2, 'triangle');
        if (typeof crackle === 'function') { crackle(); crackle(); }
        break;
      case 'pas':
        note(62, .18, .18, 'sine');
        break;
      case 'confetti':
        [1568, 1976, 2349, 2637].forEach((f, i) => setTimeout(() => note(f, .3, .06, 'sine'), i * 70));
        break;
      case 'dore':
        [698, 880, 1047, 1397, 1760].forEach((f, i) => setTimeout(() => note(f, 1.6, .09, 'sine'), i * 90));
        break;
      case 'bougie':
        if (typeof NB !== 'undefined' && NB && AC && typeof M !== 'undefined' && M) {
          const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter();
          s.buffer = NB; f.type = 'lowpass'; f.frequency.value = 900;
          g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .8);
          s.connect(f).connect(g).connect(M); s.start(t); s.stop(t + .85);
        }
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
      } catch (e) { /* on tombe sur le repli */ }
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
      music.fade(0, .38, 1400);
    } catch (e) { music = null; }
  }

  function stopMusic(fade) {
    musicOn = false;
    if (!music) return;
    const m = music; music = null;
    try { m.fade(m.volume(), 0, fade == null ? 700 : fade); } catch (e) {}
    setTimeout(() => { try { m.stop(); m.unload(); } catch (e) {} }, (fade == null ? 700 : fade) + 120);
  }

  /* Baisse la musique sous les dialogues (comme duck() pour les voix). */
  function duck(on) {
    ducked = !!on;
    if (music) { try { music.volume(ducked ? .13 : .38); } catch (e) {} }
  }

  function syncMute() {
    if (music) { try { music.mute(muted()); } catch (e) {} }
  }

  return { sfx, startMusic, stopMusic, duck, syncMute, TRACK, SFX };
})();
