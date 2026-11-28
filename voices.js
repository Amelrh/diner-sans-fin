/* =====================================================================
   VOICES.JS — Le Dîner qui ne finit jamais
   Studio de voix cartoon / anime (100 % synthèse, aucune voix humaine)

   Principe : une vraie voix chantée-parlée est faite d'une source glottique
   (cordes vocales) filtrée par des formants (conduit vocal). On modélise
   donc :
     1. une source : 2 oscillateurs + souffle + jitter + vibrato + growl
     2. un conduit : 4 formants de voyelles, un corps grave, une nasalité
     3. une articulation : plosives, fricatives, nasales, liquides, glides
     4. une prosodie : courbe de phrase, accents, pauses, questions
     5. un jeu d'acteur : chaque personnage a sa hauteur, son timbre,
        son débit, son rire, ses respirations et ses réactions.

   API compatible avec l'ancien moteur :
     VOX.init(ctx, dest) / ready() / speak(line, perso, opts)
     VOX.react(perso, emotion, delay, pitch) / stop(all) / sfx(name)
     VOX.chars / kinds / PP / EM / EMO
   Nouveau :
     VOX.setProfile(perso, patch) / getProfile(perso) / resetProfiles()
   ===================================================================== */
window.VOX=(function(){
 'use strict';

 let C=null, BUS=null, COMP=null, RV=null, NOISE=null, ready=false;
 const ACT=new Set(), ACR=new Set();
 const CUSTOM={};
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
 const pick=a=>a[Math.floor(Math.random()*a.length)];

 /* =====================================================================
     1. LE CASTING — profils de jeu
     f0      hauteur de base (Hz)
     formant échelle du conduit vocal (petit = aigu, grand = grave)
     smile   étirement des formants hauts (sourire / brillance)
     tilt    pente spectrale (plus haut = plus clair)
     body    quantité de corps grave
     drive   saturation douce (rugosité)
     breath  souffle continu
     nasal   résonance nasale
     growl   modulation de gorge (0-1)
     vib*    vibrato
     jit     jitter de hauteur (naturel)
     decl    déclinaison de fin de phrase
     rise    montée interrogative
     excl    exclamation
     syl     durée de syllabe de base
     ===================================================================== */
 const PROFILES={
  Sami:{
   role:'Jeune héros · énergique · curieux · optimiste',
   refs:'Hiccup, Milo Murphy, Gumball',
   f0:312, formant:1.21, smile:.11, tilt:7600, body:.11, drive:1.7,
   osc1:'sawtooth', osc2:'square', detune:9,
   q:[9,11,13,15], fg:[1,.64,.32,.13],
   breath:.045, breathF:2700, nasal:.16, growl:0, growlRate:34,
   vibRate:6.4, vibDepth:24, jit:9,
   amp:.92, rv:.055, pan:-.12,
   decl:.10, rise:.24, excl:.15, fall:.13, comma:.055,
   scoop:.045, pause:.15, pauseComma:.085, pauseEllipsis:.25,
   syl:.148, gap:.010, consRate:1.08,
   laugh:{notes:[[1.30,'i',.075],[1.46,'i',.075],[1.62,'i',.080],[1.52,'a',.105],[1.34,'a',.120]],gap:.012,tail:'giggle'}
  },
  Sara:{
   role:'Intelligente · observatrice · sarcastique douce',
   refs:'Hilda, Violet Evergarden jeune, Luz',
   f0:252, formant:1.10, smile:.045, tilt:5400, body:.14, drive:1.15,
   osc1:'sawtooth', osc2:'triangle', detune:5,
   q:[8,10,12,14], fg:[1,.58,.27,.10],
   breath:.075, breathF:2100, nasal:.10, growl:0, growlRate:30,
   vibRate:5.2, vibDepth:13, jit:4,
   amp:.80, rv:.11, pan:.14,
   decl:.075, rise:.13, excl:.09, fall:.10, comma:.04,
   scoop:.018, pause:.17, pauseComma:.10, pauseEllipsis:.28,
   syl:.176, gap:.014, consRate:1.0,
   laugh:{notes:[[1.02,'e',.115],[1.10,'e',.120],[1.04,'e',.135]],gap:.028,tail:'snort'}
  },
  Karim:{
   role:'Gourmand · drôle · impulsif · attachant',
   refs:'Bolin, Sokka, Beast Boy',
   f0:154, formant:.86, smile:0, tilt:3700, body:.26, drive:2.3,
   osc1:'sawtooth', osc2:'square', detune:13,
   q:[7,9,11,13], fg:[1,.56,.25,.09],
   breath:.09, breathF:1600, nasal:.09, growl:.34, growlRate:27,
   vibRate:4.3, vibDepth:19, jit:14,
   amp:1.02, rv:.05, pan:.10,
   decl:.085, rise:.19, excl:.22, fall:.11, comma:.06,
   scoop:.035, pause:.14, pauseComma:.08, pauseEllipsis:.24,
   syl:.168, gap:.012, consRate:.94,
   laugh:{notes:[[.88,'o',.135],[1.00,'o',.135],[.94,'o',.145],[.82,'o',.180]],gap:.020,tail:'belly'}
  },
  Mamie:{
   role:'Sage · mystérieuse · bienveillante · conteuse',
   refs:'Grand-mère Disney, narratrice Ghibli',
   f0:198, formant:.98, smile:.02, tilt:3500, body:.18, drive:1.2,
   osc1:'sawtooth', osc2:'triangle', detune:4,
   q:[8,10,12,14], fg:[1,.54,.24,.09],
   breath:.155, breathF:1800, nasal:.12, growl:0, growlRate:24,
   vibRate:5.4, vibDepth:27, jit:6,
   amp:.82, rv:.30, pan:0,
   decl:.060, rise:.09, excl:.07, fall:.09, comma:.035,
   scoop:.012, pause:.22, pauseComma:.13, pauseEllipsis:.34,
   syl:.194, gap:.020, consRate:.92,
   laugh:{notes:[[.96,'e',.150],[1.02,'e',.155],[.97,'e',.175]],gap:.040,tail:'warm'}
  },
  N:{
   role:'Narrateur-conteur · doux · suspendu',
   refs:'voix de conte, pas une voix IA réaliste',
   f0:172, formant:.96, smile:0, tilt:3100, body:.20, drive:1.1,
   osc1:'sawtooth', osc2:'sine', detune:3,
   q:[8,10,12,14], fg:[1,.52,.22,.08],
   breath:.12, breathF:1700, nasal:.08, growl:0, growlRate:22,
   vibRate:4.6, vibDepth:21, jit:3,
   amp:.74, rv:.40, pan:0,
   decl:.050, rise:.06, excl:.05, fall:.08, comma:.03,
   scoop:.008, pause:.26, pauseComma:.15, pauseEllipsis:.40,
   syl:.208, gap:.022, consRate:.90,
   laugh:{notes:[[.98,'o',.170],[1.05,'o',.185]],gap:.045,tail:'soft'}
  }
 };

 /* =====================================================================
     2. PHONÈMES FRANÇAIS
     ===================================================================== */
 const VOWELS={
  a:{f:[780,1250,2600,3400], g:[1,.55,.28,.12]},
  A:{f:[700,1150,2500,3300], g:[1,.50,.25,.10]},      // â
  e:{f:[480,1900,2600,3500], g:[1,.50,.25,.10]},      // é
  E:{f:[600,1800,2500,3400], g:[1,.55,.28,.12]},      // è ê
  i:{f:[300,2300,3000,3800], g:[1,.45,.22,.10]},
  o:{f:[450,850,2500,3300],  g:[1,.50,.25,.10]},
  O:{f:[560,900,2400,3200],  g:[1,.55,.30,.12]},      // ɔ
  u:{f:[320,750,2300,3200],  g:[1,.45,.20,.08]},
  y:{f:[300,1800,2200,3300], g:[1,.50,.25,.10]},      // u français
  oe:{f:[480,1400,2300,3300],g:[1,.50,.25,.10]},      // eu
  schwa:{f:[500,1500,2500,3400],g:[1,.50,.25,.10]},
  m:{f:[280,1100,2300,3000], g:[1,.35,.15,.05], nasal:1},
  n:{f:[280,1600,2600,3200], g:[1,.35,.15,.05], nasal:1},
  an:{f:[650,1100,2400,3300],g:[1,.50,.25,.10], nasal:1},
  in:{f:[500,1900,2500,3400],g:[1,.50,.25,.10], nasal:1},
  on:{f:[450,900,2400,3200], g:[1,.50,.25,.10], nasal:1},
  un:{f:[500,1400,2300,3300],g:[1,.50,.25,.10], nasal:1}
 };

 const CONS={
  p:{type:'plosive', burst:[900,1900], dur:.050, voiced:0},
  b:{type:'plosive', burst:[700,1500], dur:.045, voiced:1},
  t:{type:'plosive', burst:[3400,5200], dur:.050, voiced:0},
  d:{type:'plosive', burst:[2400,4000], dur:.045, voiced:1},
  k:{type:'plosive', burst:[1700,3000], dur:.055, voiced:0},
  g:{type:'plosive', burst:[1300,2500], dur:.050, voiced:1},
  f:{type:'fricative', band:[1100,4500], dur:.070, voiced:0, amp:.34},
  v:{type:'fricative', band:[1100,4000], dur:.060, voiced:1, amp:.24},
  s:{type:'fricative', band:[4300,8500], dur:.080, voiced:0, amp:.44},
  z:{type:'fricative', band:[3800,7800], dur:.070, voiced:1, amp:.30},
  ch:{type:'fricative', band:[2100,4500], dur:.080, voiced:0, amp:.44},
  j:{type:'fricative', band:[2100,4200], dur:.070, voiced:1, amp:.30},
  m:{type:'nasal', f:[280,1100,2300,3000], dur:.060, voiced:1},
  n:{type:'nasal', f:[280,1600,2600,3200], dur:.055, voiced:1},
  gn:{type:'nasal', f:[280,2000,2800,3400], dur:.060, voiced:1},
  l:{type:'liquid', f:[350,1200,2700,3400], dur:.050, voiced:1},
  r:{type:'liquid', f:[380,1300,2400,3300], dur:.058, voiced:1, trill:1},
  w:{type:'glide', f:[320,700,2300,3200], dur:.050, voiced:1},
  yc:{type:'glide', f:[300,1800,2200,3300], dur:.050, voiced:1}
 };

 const VOWEL_MAP={
  a:'a',à:'a',â:'a',ä:'a',
  e:'e',é:'e',
  è:'E',ê:'E',ë:'E',
  i:'i',î:'i',ï:'i',
  o:'o',ô:'o',ö:'o',
  u:'u',ù:'y',û:'y',ü:'y',
  y:'i',
  ç:'s',ñ:'gn',œ:'oe',æ:'e'
 };

 function phonemes(word){
  const w=word.replace(/[’'`]/g,'').replace(/[^a-zàâäéèêëîïôöùûüçñœæ]/g,'');
  const out=[]; let i=0;
  const isV=c=>/[aeiouyàâäéèêëîïôöùûüœæ]/.test(c);
  const next=(k=1)=>w[i+k]||'';
  const pushV=v=>out.push({t:'V',v});
  const pushC=c=>out.push({t:'C',c});
  while(i<w.length){
   const rest=w.slice(i);
   /* digrammes et trigrammes voyelles */
   if(/^eau/.test(rest)){pushV('o');i+=3;continue}
   if(/^œu/.test(rest)){pushV('oe');i+=3;continue}
   if(/^ain/.test(rest)||/^ein/.test(rest)){pushV('in');i+=3;continue}
   if(/^aim/.test(rest)||/^eim/.test(rest)){pushV('in');i+=3;continue}
   if(/^oin/.test(rest)){pushV('w');pushV('in');i+=3;continue}
   if(/^ou/.test(rest)){pushV('u');i+=2;continue}
   if(/^oi/.test(rest)){pushC('w');pushV('a');i+=2;continue}
   if(/^au/.test(rest)){pushV('o');i+=2;continue}
   if(/^ai/.test(rest)||/^ei/.test(rest)){pushV('E');i+=2;continue}
   if(/^eu/.test(rest)){pushV('oe');i+=2;continue}
   if(/^ui/.test(rest)){pushC('yc');pushV('i');i+=2;continue}
   if(/^an/.test(rest)||/^am/.test(rest)||/^en/.test(rest)||/^em/.test(rest)){
    const after=w[i+2]||'';
    if(!isV(after)&&after!=='n'&&after!=='m'){pushV('an');i+=2;continue}
   }
   if(/^in/.test(rest)||/^im/.test(rest)||/^yn/.test(rest)||/^ym/.test(rest)){
    const after=w[i+2]||'';
    if(!isV(after)&&after!=='n'&&after!=='m'){pushV('in');i+=2;continue}
   }
   if(/^on/.test(rest)||/^om/.test(rest)){
    const after=w[i+2]||'';
    if(!isV(after)&&after!=='n'&&after!=='m'){pushV('on');i+=2;continue}
   }
   if(/^un/.test(rest)||/^um/.test(rest)){
    const after=w[i+2]||'';
    if(!isV(after)&&after!=='n'&&after!=='m'){pushV('un');i+=2;continue}
   }
   /* digrammes consonnes */
   if(/^ch/.test(rest)){pushC('ch');i+=2;continue}
   if(/^gn/.test(rest)){pushC('gn');i+=2;continue}
   if(/^qu/.test(rest)){pushC('k');i+=2;continue}
   if(/^ph/.test(rest)){pushC('f');i+=2;continue}
   if(/^th/.test(rest)){pushC('t');i+=2;continue}
   if(/^ss/.test(rest)){pushC('s');i+=2;continue}
   if(/^ll/.test(rest)){pushC('l');i+=2;continue}
   if(/^rr/.test(rest)){pushC('r');i+=2;continue}
   if(/^mm/.test(rest)){pushC('m');i+=2;continue}
   if(/^nn/.test(rest)){pushC('n');i+=2;continue}
   if(/^tt/.test(rest)){pushC('t');i+=2;continue}
   if(/^pp/.test(rest)){pushC('p');i+=2;continue}
   if(/^cc/.test(rest)){pushC('k');i+=2;continue}
   if(/^ff/.test(rest)){pushC('f');i+=2;continue}
   /* voyelles simples */
   const c=w[i];
   if(VOWEL_MAP[c]&&/[aeiouyàâäéèêëîïôöùûüœæ]/.test(c)){
    /* e muet final : renarde, table, porte */
    if(c==='e'&&i===w.length-1&&w.length>2){i++;continue}
    pushV(VOWEL_MAP[c]);i++;continue
   }
   /* consonnes simples */
   if(c==='c'){pushC(/[eiyéèêëîï]/.test(next())?'s':'k');i++;continue}
   if(c==='g'){pushC(/[eiyéèêëîï]/.test(next())?'j':'g');i++;continue}
   if(c==='s'){
    const prev=w[i-1]||'',nx=next();
    pushC(isV(prev)&&isV(nx)?'z':'s');i++;continue
   }
   if(c==='x'){pushC('k');pushC('s');i++;continue}
   if(c==='h'){i++;continue}
   if(c==='r'){pushC('r');i++;continue}
   if(c==='w'){pushC('w');i++;continue}
   if('ptkbdflmnvz'.includes(c)){pushC(c);i++;continue}
   i++;
  }
  return out;
 }

 /* découpe en syllabes : attaque + voyelle + coda */
 function syllabify(ph){
  const vowels=[]; ph.forEach((p,i)=>{if(p.t==='V')vowels.push(i)});
  if(!vowels.length) return [];
  const syl=[];
  vowels.forEach((vi,k)=>{
   const prev=vowels[k-1];
   const onset=ph.slice(prev==null?0:prev+1,vi).filter(p=>p.t==='C').map(p=>p.c);
   const next=vowels[k+1];
   let coda=[];
   if(next==null){
    coda=ph.slice(vi+1).filter(p=>p.t==='C').map(p=>p.c);
   }
   syl.push({onset,v:ph[vi].v,coda});
  });
  /* si une attaque est trop lourde, on en met une partie en coda précédente */
  for(let k=1;k<syl.length;k++){
   if(syl[k].onset.length>2){
    const move=syl[k].onset.length-2;
    syl[k-1].coda=syl[k-1].coda.concat(syl[k].onset.slice(0,move));
    syl[k].onset=syl[k].onset.slice(move);
   }
  }
  return syl;
 }

 /* =====================================================================
     3. DÉCOUPAGE DU TEXTE EN PHRASES
     ===================================================================== */
 function parseText(text){
  const phrases=[]; let cur={syl:[],end:'.'}; let word='';
  const flush=()=>{ if(word){ const s=syllabify(phonemes(word)); cur.syl.push(...s); word=''; } };
  const s=String(text||'');
  for(let i=0;i<s.length;i++){
   const ch=s[i];
   if(/[a-zA-ZàâäéèêëîïôöùûüçñœæÀÂÄÉÈÊËÎÏÔÖÙÛÜÇÑŒÆ'’]/.test(ch)){ word+=ch; }
   else{
    flush();
    if(/[.!?…]/.test(ch)){
     cur.end=ch; if(cur.syl.length)phrases.push(cur);
     cur={syl:[],end:'.'};
    }else if(/[,;:]/.test(ch)){
     cur.end=','; if(cur.syl.length)phrases.push(cur);
     cur={syl:[],end:'.'};
    }
   }
  }
  flush(); if(cur.syl.length)phrases.push(cur);
  if(!phrases.length) phrases.push({syl:[{onset:[],v:'a',coda:[]}],end:'.'});
  return phrases;
 }

 /* =====================================================================
     4. GRAVE / AIGU, BRUIT, ENVELOPPES
     ===================================================================== */
 function softCurve(drive){
  const n=1024, c=new Float32Array(n), d=Math.max(.6,drive||1.4);
  for(let i=0;i<n;i++){ const x=i*2/(n-1)-1; c[i]=Math.tanh(x*d)/Math.tanh(d); }
  return c;
 }
 function impulse(sec){
  const n=C.sampleRate*sec|0, b=C.createBuffer(2,n,C.sampleRate);
  for(let ch=0;ch<2;ch++){
   const d=b.getChannelData(ch);
   for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.8);
  }
  return b;
 }
 function init(ctx,dest){
  if(ready && C===ctx) return;
  C=ctx; ready=false; ACT.clear(); ACR.clear();
  NOISE=C.createBuffer(1,C.sampleRate*2|0,C.sampleRate);
  const nd=NOISE.getChannelData(0);
  for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
  BUS=C.createGain(); BUS.gain.value=.9;
  COMP=C.createDynamicsCompressor();
  COMP.threshold.value=-20; COMP.knee.value=18; COMP.ratio.value=3.4;
  COMP.attack.value=.004; COMP.release.value=.14;
  BUS.connect(COMP); COMP.connect(dest);
  RV=C.createConvolver(); RV.buffer=impulse(1.7);
  const rg=C.createGain(); rg.gain.value=.55; RV.connect(rg); rg.connect(COMP);
  ready=true;
 }

 /* =====================================================================
     5. UNE UTTERANCE : source → formants → enveloppe → sortie
     ===================================================================== */
 function makeUtt(P,opt){
  opt=opt||{};
  const out=C.createGain(); out.gain.value=1;
  let tail=out;
  if(C.createStereoPanner){
   const pan=C.createStereoPanner(); pan.pan.value=P.pan||0;
   out.connect(pan); pan.connect(BUS); tail=pan;
  }else out.connect(BUS);
  const rv=C.createGain(); rv.gain.value=(P.rv||.1)*(opt.rv||1);
  tail.connect(rv); rv.connect(RV);

  const sum=C.createGain(); sum.gain.value=1;
  const vg=C.createGain(); vg.gain.value=.0001;
  sum.connect(vg); vg.connect(out);

  const tilt=C.createBiquadFilter(); tilt.type='lowpass';
  tilt.frequency.value=P.tilt; tilt.Q.value=.5;
  const shaper=C.createWaveShaper(); shaper.curve=softCurve(P.drive); shaper.oversample='2x';
  tilt.connect(shaper);

  const fm=[];
  for(let i=0;i<4;i++){
   const f=C.createBiquadFilter(); f.type='bandpass'; f.Q.value=P.q[i]||8;
   const g=C.createGain(); g.gain.value=0;
   shaper.connect(f); f.connect(g); g.connect(sum);
   fm.push({filter:f,gain:g});
  }
  const body=C.createBiquadFilter(); body.type='lowpass'; body.frequency.value=340;
  const bodyG=C.createGain(); bodyG.gain.value=P.body||.1;
  shaper.connect(body); body.connect(bodyG); bodyG.connect(sum);

  const osc1=C.createOscillator(); osc1.type=P.osc1||'sawtooth';
  const osc2=C.createOscillator(); osc2.type=P.osc2||'sawtooth';
  osc2.detune.value=P.detune||6;
  const mix=C.createGain(); mix.gain.value=.5;
  osc1.connect(mix); osc2.connect(mix); mix.connect(tilt);

  const br=C.createBufferSource(); br.buffer=NOISE; br.loop=true;
  const brf=C.createBiquadFilter(); brf.type='bandpass'; brf.frequency.value=P.breathF||2200; brf.Q.value=.8;
  const brg=C.createGain(); brg.gain.value=.0001;
  br.connect(brf); brf.connect(brg); brg.connect(sum);

  const nf=C.createBiquadFilter(); nf.type='bandpass'; nf.frequency.value=285; nf.Q.value=6;
  const ng=C.createGain(); ng.gain.value=.0001;
  shaper.connect(nf); nf.connect(ng); ng.connect(sum);

  const lfo=C.createOscillator(); lfo.frequency.value=P.vibRate||5;
  const lg=C.createGain(); lg.gain.value=0;
  lfo.connect(lg); lg.connect(osc1.detune); lg.connect(osc2.detune);

  const gr=C.createOscillator(); gr.frequency.value=P.growlRate||28;
  const gg=C.createGain(); gg.gain.value=(P.growl||0)*.02;
  gr.connect(gg); gg.connect(vg.gain);

  const t=C.currentTime;
  osc1.start(t); osc2.start(t); br.start(t); lfo.start(t); gr.start(t);
  return {out,sum,vg,tilt,shaper,fm,osc1,osc2,brg,ng,lfo,lg,gr,gg,rv,nodes:[osc1,osc2,br,lfo,gr]};
 }

 function setFormants(u,P,v,t,tau){
  const V=typeof v==='string'?(VOWELS[v]||VOWELS.a):(Array.isArray(v)?{f:v,g:[1,.5,.25,.1]}:v);
  const sc=P.formant||1;
  for(let i=0;i<4;i++){
   let f=(V.f[i]||[500,1500,2500,3500][i])*sc;
   if(i>=1) f*=1+(P.smile||0);
   const g=(V.g?V.g[i]:[1,.5,.25,.1][i])*(P.fg?P.fg[i]:1);
   try{
    u.fm[i].filter.frequency.setTargetAtTime(cl(f,80,9000),t,tau||.02);
    u.fm[i].gain.gain.setTargetAtTime(g,t,tau||.02);
   }catch(e){}
  }
 }

 function noiseBurst(u,t,dur,type,f1,f2,amp){
  const s=C.createBufferSource(); s.buffer=NOISE;
  const f=C.createBiquadFilter(); f.type=type||'bandpass';
  const center=Math.sqrt(Math.max(60,f1)*Math.max(60,f2));
  f.frequency.value=cl(center,80,10000);
  f.Q.value=cl(center/Math.max(200,f2-f1),.7,7);
  const g=C.createGain();
  g.gain.setValueAtTime(.0001,t);
  g.gain.linearRampToValueAtTime(Math.max(.001,amp),t+.004);
  g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  s.connect(f); f.connect(g); g.connect(u.sum);
  s.start(t,rnd(0,.8),dur+.02);
 }
 function toneBurst(u,t,f,dur,amp){
  const o=C.createOscillator(); o.type='sine';
  o.frequency.setValueAtTime(f,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(40,f*.55),t+dur);
  const g=C.createGain();
  g.gain.setValueAtTime(.0001,t);
  g.gain.linearRampToValueAtTime(amp,t+.005);
  g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  o.connect(g); g.connect(u.sum); o.start(t); o.stop(t+dur+.03);
 }
 function breathNoise(u,t,dur,amp,up){
  const s=C.createBufferSource(); s.buffer=NOISE;
  const f=C.createBiquadFilter(); f.type='bandpass'; f.Q.value=.7;
  f.frequency.setValueAtTime(up?700:2400,t);
  f.frequency.exponentialRampToValueAtTime(up?2500:600,t+dur);
  const g=C.createGain();
  g.gain.setValueAtTime(.0001,t);
  g.gain.linearRampToValueAtTime(Math.max(.001,amp),t+dur*(up?.65:.3));
  g.gain.linearRampToValueAtTime(.0001,t+dur);
  s.connect(f); f.connect(g); g.connect(u.sum);
  s.start(t,rnd(0,.5),dur+.02);
 }
 function smack(u,t,amp){
  noiseBurst(u,t,.022,'bandpass',1300,1900,.55*amp);
  noiseBurst(u,t+.045,'bandpass',600,1000,.45*amp);
 }

 function consDur(c,P){ const d=CONS[c]; return (d?d.dur:.04)/(P.consRate||1); }
 function schedCons(u,P,c,t,dur,amp){
  const D=CONS[c]; if(!D) return;
  if(D.type==='plosive'){
   noiseBurst(u,t+dur*.58,.018,'bandpass',D.burst[0],D.burst[1],1.5*amp);
   if(D.voiced) toneBurst(u,t+dur*.58,110,.032,.28*amp);
  }else if(D.type==='fricative'){
   noiseBurst(u,t,dur,'bandpass',D.band[0],D.band[1],(D.amp||.35)*amp*1.6);
   if(D.voiced) toneBurst(u,t,150,dur,.10*amp);
  }else{
   setFormants(u,P,D.f,t,.012);
  }
 }

 /* une syllabe : attaque, voyelle, coda */
 function schedSyl(u,P,s,t0,prevF,f,opt){
  opt=opt||{};
  const onset=s.onset||[], coda=s.coda||[];
  const od=onset.reduce((a,c)=>a+consDur(c,P),0);
  const tv=t0+od;
  const vd=Math.max(.045,s.dur||P.syl);
  const te=tv+vd;
  const amp=Math.max(.05,(s.amp==null?1:s.amp))*P.amp;

  /* formants de la voyelle */
  setFormants(u,P,s.v,tv,.028);

  /* hauteur : glisse depuis la syllabe précédente */
  const ramp=Math.max(.012,Math.min(.09,tv-t0+.02));
  try{
   u.osc1.frequency.setValueAtTime(Math.max(50,prevF),t0);
   u.osc1.frequency.linearRampToValueAtTime(Math.max(50,f),t0+ramp);
   u.osc2.frequency.setValueAtTime(Math.max(50,prevF*1.003),t0);
   u.osc2.frequency.linearRampToValueAtTime(Math.max(50,f*1.003),t0+ramp);
  }catch(e){}

  /* jitter humain */
  const jit=(P.jit||5)*rnd(-1,1);
  try{u.osc1.detune.setValueAtTime(jit,tv);u.osc2.detune.setValueAtTime(jit+(P.detune||6),tv)}catch(e){}

  /* enveloppe de voix */
  const voicedOnset=!onset.some(c=>{const D=CONS[c];return D&&(D.type==='plosive'||D.type==='fricative')});
  const start=voicedOnset?t0:tv;
  try{
   u.vg.gain.setValueAtTime(.0001,Math.max(0,t0-.002));
   u.vg.gain.linearRampToValueAtTime(amp,start+.014);
   u.vg.gain.setValueAtTime(amp,Math.max(start+.016,te-.018));
   u.vg.gain.exponentialRampToValueAtTime(.0008,te+.040);
  }catch(e){}

  /* vibrato : arrive après l'attaque, comme un vrai chanteur */
  try{
   u.lg.gain.setValueAtTime(0,t0);
   u.lg.gain.linearRampToValueAtTime((P.vibDepth||15)*(opt.vib==null?1:opt.vib),tv+.055);
   u.lg.gain.linearRampToValueAtTime(0,te+.03);
  }catch(e){}

  /* souffle */
  try{
   u.brg.gain.setTargetAtTime((P.breath||.05)*amp,tv,.03);
   u.brg.gain.setTargetAtTime(.0001,te,.045);
  }catch(e){}

  /* nasalité */
  const V=typeof s.v==='string'?VOWELS[s.v]:s.v;
  try{u.ng.gain.setTargetAtTime(V&&V.nasal?(P.nasal||.1)*amp:.0001,tv,.03)}catch(e){}

  /* consonnes */
  let ct=t0;
  onset.forEach(c=>{const cd=consDur(c,P);schedCons(u,P,c,ct,cd,amp);ct+=cd});
  let ct2=te;
  coda.forEach(c=>{const cd=consDur(c,P);schedCons(u,P,c,ct2,cd,amp);ct2+=cd});
  if(coda.length){
   const D=CONS[coda[0]];
   if(D&&D.f) setFormants(u,P,D.f,te,.02);
  }
  return ct2;
 }

 function finish(u,end,set){
  const stopAt=end+.45;
  u.nodes.forEach(n=>{try{n.stop(stopAt)}catch(e){}});
  setTimeout(()=>{
   try{u.out.disconnect();u.rv.disconnect();u.sum.disconnect();u.vg.disconnect()}catch(e){}
   set.delete(u);
  },Math.max(0,(stopAt-C.currentTime)*1000)+400);
 }

 /* =====================================================================
     6. RÉACTIONS — un jeu d'émotions par personnage
     ===================================================================== */
 const NOTES={
  laugh:{
   Sami:[[1.30,'i',.075],[1.46,'i',.075],[1.62,'i',.080],[1.52,'a',.105],[1.34,'a',.120]],
   Sara:[[1.02,'e',.115],[1.10,'e',.120],[1.04,'e',.135]],
   Karim:[[.88,'o',.135],[1.00,'o',.135],[.94,'o',.145],[.82,'o',.180]],
   Mamie:[[.96,'e',.150],[1.02,'e',.155],[.97,'e',.175]],
   N:[[.98,'o',.170],[1.05,'o',.185]]
  },
  chuckle:{
   Sami:[[1.22,'i',.085],[1.34,'i',.095]],
   Sara:[[1.00,'e',.135],[1.06,'e',.150]],
   Karim:[[.90,'o',.160],[.98,'o',.175]],
   Mamie:[[.97,'e',.170],[1.01,'e',.185]],
   N:[[.98,'o',.180]]
  },
  gasp:{_:[[1.55,'a',.090],[1.75,'a',.120]],pre:'in'},
  oh:{
   _:[[1.00,'o',.130],[1.32,'o',.220]],
   Karim:[[.95,'o',.160],[1.28,'o',.260]],
   Sami:[[1.05,'o',.110],[1.45,'o',.180]]
  },
  huh:{_:[[1.00,'E',.100],[1.22,'E',.190]]},
  think:{
   _:[[.95,'m',.260],[1.05,'m',.320]],
   Sara:[[1.00,'m',.200],[.96,'m',.180]],
   Mamie:[[.96,'m',.340],[1.04,'m',.380]],
   Karim:[[1.00,'oe',.180],[.92,'u',.360]]
  },
  hum:{
   _:[[1.00,'m',.300],[1.10,'m',.300],[1.20,'m',.420]],
   Mamie:[[.98,'m',.360],[1.06,'m',.380],[1.14,'m',.480]]
  },
  win:{
   Sami:[[1.00,'a',.080],[1.25,'a',.090],[1.55,'i',.300]],
   Sara:[[1.00,'e',.110],[1.18,'e',.240]],
   Karim:[[.90,'u',.220],[1.18,'o',.120],[1.28,'o',.340]],
   Mamie:[[1.00,'a',.220],[1.12,'a',.380]],
   N:[[1.00,'o',.260],[1.35,'o',.420]]
  },
  sad:{
   Sami:[[1.08,'o',.300],[.94,'o',.480]],
   Sara:[[.96,'e',.420]],
   Karim:[[1.15,'o',.260],[1.05,'o',.220],[.95,'o',.500]],
   Mamie:[[1.00,'o',.500],[.92,'o',.460]],
   N:[[1.00,'o',.520]]
  },
  sigh:{_:[[.92,'a',.380]],pre:'out'},
  tsk:{_:[]},
  yum:{_:[[.95,'m',.220],[1.05,'m',.200]],smack:1},
  gulp:{_:[[1.10,'o',.110]],gulp:1},
  panic:{_:[[1.40,'i',.060],[1.60,'i',.060],[1.82,'i',.070],[2.00,'a',.100]]},
  giggle:{
   Sami:[[1.45,'i',.060],[1.60,'i',.060],[1.72,'i',.065],[1.58,'i',.070]],
   Sara:[[1.15,'e',.080],[1.22,'e',.085],[1.16,'e',.095]],
   Karim:[[1.05,'o',.090],[1.12,'o',.095]],
   Mamie:[[1.02,'e',.110],[1.06,'e',.120]],
   N:[[1.00,'o',.120]]
  },
  scoff:{
   Sara:[[1.05,'oe',.090],[.95,'oe',.140]],
   _:[[1.10,'E',.090],[1.00,'E',.130]]
  }
 };

 function notesFor(kind,k){
  const N0=NOTES[kind]||{_:[[1,'a',.12]]};
  return N0[k]||N0._||[];
 }

 function playNotes(u,P,notes,t0,pc,soft){
  let t=t0, prev=P.f0*pc;
  notes.forEach(n=>{
   const [f,v,d]=n;
   const f0=P.f0*pc*(f||1);
   const sy={onset:[],v:v||'a',coda:[],dur:d||.12,amp:(soft?.82:1)};
   const end=schedSyl(u,P,sy,t,prev,f0);
   prev=f0;
   t=end+(soft?.012:.018);
  });
  return t-t0;
 }

 function reaction(kind,k,u,t,pc,soft){
  const P=prof(k);
  const N0=NOTES[kind]||{};
  let end=t;
  if(N0.pre==='in') breathNoise(u,t,.16,.30*P.breath,1);
  if(N0.pre==='out') breathNoise(u,t,.24,.34*P.breath,0);
  if(kind==='tsk'){
   noiseBurst(u,t,.026,'bandpass',3200,4200,.55);
   noiseBurst(u,t+.13,.026,'bandpass',3000,4000,.45);
   return .22;
  }
  const notes=notesFor(kind,k);
  if(notes.length) end=t+playNotes(u,P,notes,t,pc,soft);
  if(kind==='laugh'||kind==='giggle'||kind==='chuckle'){
   const L=(P.laugh&&P.laugh.notes)||null;
   if(kind==='laugh'&&L){
    /* le rire signature du personnage remplace la série générique */
    let tt=t, prev=P.f0*pc;
    L.forEach(n=>{
     const f0=P.f0*pc*n[0];
     const sy={onset:[],v:n[1],coda:[],dur:n[2],amp:1};
     const e=schedSyl(u,P,sy,tt,prev,f0);
     prev=f0; tt=e+.012;
    });
    end=tt;
   }
   if(kind==='laugh'&&P.laugh&&P.laugh.tail==='belly'){breathNoise(u,end-.05,.18,.35,0);toneBurst(u,end-.02,90,.12,.18)}
   if(kind==='laugh'&&P.laugh&&P.laugh.tail==='snort'){noiseBurst(u,end-.04,.08,'bandpass',800,1200,.45)}
   if(kind==='laugh'&&P.laugh&&P.laugh.tail==='giggle'){breathNoise(u,end-.02,.10,.25,1)}
  }
  if(kind==='yum') smack(u,t+end-t+.02,.9);
  if(kind==='gulp'){noiseBurst(u,t,.04,'bandpass',300,600,.5);toneBurst(u,t+.02,90,.10,.22)}
  if(kind==='sad'&&k!=='Sara') breathNoise(u,t+end-t-.10,.16,.22*P.breath,1);
  return Math.max(.12,end-t+.06);
 }

 /* =====================================================================
     7. PAROLE
     ===================================================================== */
 function prof(k){ return Object.assign({},PROFILES[k]||PROFILES.N,CUSTOM[k]||{}); }

 function speak(s,k,o){
  o=o||{};
  if(!ready) return {sp:40,dur:1,lead:0};
  stop();
  const P=prof(k);
  const rate=(o.rate||1)*(o.slow?.72:1);
  const pc=(o.pitch||1)*(o.slow?.92:1);
  const phrases=parseText(s.t);
  const t0=C.currentTime+.06;
  const u=makeUtt(P,{rv:o.slow?1.7:1});
  const cue=EMO[s.id]||autoCue(s.t);
  let lead=0;
  if(cue&&cue.pre){
   const d=reaction(cue.pre,k,u,t0,pc,true);
   lead=Math.min(.55,d*.72);
  }
  let t=t0+lead, prevF=P.f0*pc;
  phrases.forEach((ph,pi)=>{
   const n=ph.syl.length;
   const startF=P.f0*pc*(1+rnd(-.018,.018));
   let endF=startF*(1-P.decl);
   if(ph.end==='?') endF=startF*(1+P.rise);
   else if(ph.end==='!') endF=startF*(1+P.excl);
   else if(ph.end==='…') endF=startF*(1-P.fall);
   else if(ph.end===',') endF=startF*(1+P.comma);
   ph.syl.forEach((sy,si)=>{
    const prog=n>1?si/(n-1):0;
    let f=startF+(endF-startF)*prog;
    if(si===n-1) f*=1.028;
    if(si===0&&P.scoop) f*=1+P.scoop;
    f*=1+rnd(-P.jit,P.jit)*.012;
    const final=si===n-1;
    sy.dur=(P.syl/rate)*(final?1.28:1)*(1+rnd(-.08,.08));
    sy.amp=(.88+rnd(0,.16))*(si===0?1.04:1);
    const end=schedSyl(u,P,sy,t,prevF,f);
    prevF=f;
    t=end+P.gap/rate;
   });
   if(pi<phrases.length-1){
    const pause=ph.end===','?P.pauseComma:ph.end==='…'?P.pauseEllipsis:P.pause;
    t+=pause/rate;
    if(Math.random()<.55) breathNoise(u,t-pause*.55,.12,.26*P.breath,1);
   }
  });
  let endT=t;
  if(cue&&cue.post){ endT+=.05; endT+=reaction(cue.post,k,u,endT,pc,false); }
  finish(u,endT,ACT);
  const dur=endT-t0;
  const txt=String(s.t||'');
  const punct=(txt.match(/[,.;:!?…]/g)||[]).length;
  const units=Math.max(8,txt.length+punct*1.15);
  const sp=cl(dur*1000/units*.96,16,92);
  return {sp,dur,lead:lead*1000};
 }

 function react(k,kind,delay,pc){
  if(!ready) return 0;
  const P=prof(k);
  const t=C.currentTime+.03+(delay||0);
  const u=makeUtt(P,{});
  const d=reaction(kind,k,u,t,pc||1,false);
  finish(u,t+d,ACR);
  return d;
 }

 function stop(all){
  if(!C) return;
  const now=C.currentTime;
  const sets=all?[ACT,ACR]:[ACT];
  sets.forEach(set=>set.forEach(u=>{
   try{
    u.vg.gain.cancelScheduledValues(now);
    u.vg.gain.setTargetAtTime(0,now,.025);
   }catch(e){}
   u.nodes.forEach(n=>{try{n.stop(now+.16)}catch(e){}});
   set.delete(u);
  }));
 }

 /* =====================================================================
     8. BRUITAGES
     ===================================================================== */
 function sfx(name){
  if(!ready) return;
  const t=C.currentTime+.02;
  if(name==='boom'){
   const o=C.createOscillator(), g=C.createGain();
   o.type='sine'; o.frequency.setValueAtTime(150,t);
   o.frequency.exponentialRampToValueAtTime(32,t+.85);
   g.gain.setValueAtTime(1.7,t);
   g.gain.exponentialRampToValueAtTime(.001,t+1.15);
   o.connect(g); g.connect(BUS); o.start(t); o.stop(t+1.2);
   noiseBurst({sum:BUS},t,.9,'lowpass',400,900,.55);
  }
  if(name==='glow'){
   [392,494,587,784,988,1175,1568].forEach((f,j)=>{
    const o=C.createOscillator(), g=C.createGain();
    o.type=j%2?'triangle':'sine'; o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t+j*.09);
    g.gain.exponentialRampToValueAtTime(.075,t+j*.09+.012);
    g.gain.exponentialRampToValueAtTime(.0005,t+j*.09+.9);
    o.connect(g); g.connect(BUS); o.start(t+j*.09); o.stop(t+j*.09+1);
   });
  }
  if(name==='ding'){
   const o=C.createOscillator(), g=C.createGain();
   o.type='sine'; o.frequency.value=1319;
   g.gain.setValueAtTime(.0001,t);
   g.gain.exponentialRampToValueAtTime(.11,t+.01);
   g.gain.exponentialRampToValueAtTime(.0005,t+1.2);
   o.connect(g); g.connect(BUS); o.start(t); o.stop(t+1.25);
  }
 }

 /* =====================================================================
     9. CUES AUTOMATIQUES
     ===================================================================== */
 const EMO={
  intro_02:{pre:'gasp'},intro_03:{pre:'sigh'},intro_04:{pre:'oh'},intro_05:{pre:'tsk'},intro_06:{post:'yum'},
  intro_07:{pre:'think'},intro_08:{pre:'huh'},intro_09:{pre:'hum'},intro_10:{pre:'hum'},intro_11:{pre:'sigh'},
  intro_12:{pre:'win'},intro_13:{post:'laugh'},intro_15:{pre:'sigh'},intro_16:{post:'chuckle'},intro_18:{pre:'gasp'},
  intro_19:{pre:'huh'},intro_20:{pre:'sad'},intro_24:{pre:'huh'},intro_25:{pre:'think'},intro_26:{pre:'gasp'}
 };
 const AUTO=[
  [/^\s*(oh|ah|aïe|mince|oups)\b/i,'oh'],
  [/^\s*…?\s*(hé|hein|quoi)\b/i,'huh'],
  [/^\s*(hmm|euh)/i,'think'],
  [/^\s*(yes|ouais|bravo)/i,'win'],
  [/^\s*miam/i,'yum']
 ];
 function autoCue(t){for(const [r,k] of AUTO) if(r.test(t)) return {pre:k}; return null}

 /* =====================================================================
     10. API
     ===================================================================== */
 const KINDS=['laugh','chuckle','gasp','oh','huh','think','hum','win','sad','sigh','tsk','yum','gulp','panic','giggle','scoff'];

 return {
  init, ready:()=>ready, speak, react, stop, sfx,
  kinds:KINDS, chars:Object.keys(PROFILES), PP:PROFILES, EM:NOTES, EMO,
  profile:prof,
  getProfile:k=>JSON.parse(JSON.stringify(prof(k))),
  setProfile:(k,patch)=>{CUSTOM[k]=Object.assign(CUSTOM[k]||{},patch||{})},
  resetProfiles:()=>{for(const k in CUSTOM) delete CUSTOM[k]},
  custom:()=>JSON.parse(JSON.stringify(CUSTOM)),
  parse:parseText
 };
})();
