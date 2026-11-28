/* =====================================================================
   AUDIO.JS — Studio sonore « Le Dîner qui ne finit jamais »

   VOX  Voix cartoon synthétisées (Web Audio). Pas de voix humaine, pas de TTS,
        aucun fichier audio : chaque réplique est « babillée » syllabe par syllabe
        (oscillateurs + formants de voyelles), façon Animal Crossing / Beacon Pines,
        avec rires, étonnement, réflexion, victoire, tristesse, respirations
        et petits bruits de bouche propres à chaque personnage.
   MUS  Musiques composées en code (Tone.js) : maison, dîner, boucle, victoire, suspense.

   Réglages : tout le « casting » est dans la table PP (voix) et dans TR (musiques).
   Pour écouter / régler : ouvre labo-audio.html.
   ===================================================================== */
window.VOX=(function(){
 let C=null,VB=null,RV=null,NB=null,ready=false;
 const ACT=new Set(),ACR=new Set();          // paroles en cours / réactions en cours
 const rnd=(a,b)=>a+Math.random()*(b-a),cl=(x,a,b)=>Math.max(a,Math.min(b,x));
 const PENT=[0,2,4,7,9,12];

 /* ---------- Voyelles : deux formants (Hz) ---------- */
 const FM={a:[800,1250],e:[560,1750],E:[400,2050],i:[300,2400],o:[500,900],u:[330,800],m:[270,1050]};

 /* ---------- Le casting : une identité sonore par personnage ----------
    f  hauteur de base (Hz)        o  forme d'onde des 2 oscillateurs   mx  dosage du 2e
    sh taille du « conduit » (formants ×)   q  résonance                sp  secondes par caractère (vitesse)
    vib [Hz, cents]   sw  variation de hauteur   lp  voile (filtre)   amp  volume
    br souffle   bl respiration   rv réverbération   pan stéréo   tilt  exagération des réactions
    end  chute (−) ou montée (+) en fin de phrase   wob/cr  voix qui tremble / qui craque
    pent chant en gamme pentatonique   spark  paillettes sur les mots   lau  rire propre au personnage */
 const PP={
  Sami:{f:430,o:['square','sawtooth'],dt:7,mx:.35,sh:1.22,q:7,sp:.040,vib:[7,10],sw:.30,lp:7000,amp:.85,br:.01,bl:.45,rv:.06,pan:-.12,tilt:1.3,end:.035,
        lau:{n:5,gap:.085,v:'i',p:1.3,a:.8,dec:.08}},
  Sara:{f:330,o:['triangle','sine'],dt:4,mx:.5,sh:1.1,q:6,sp:.052,vib:[5,6],sw:.14,lp:4800,amp:.8,br:.05,bl:.35,rv:.1,pan:.15,tilt:.6,end:-.09,
        lau:{n:3,gap:.15,v:'e',p:1.05,a:.5,dec:.2,tail:'snort'}},
  Karim:{f:180,o:['sawtooth','square'],dt:12,mx:.5,sh:.86,q:5,sp:.056,vib:[4.2,14],sw:.38,lp:3800,amp:1,br:.02,bl:.7,rv:.05,pan:.12,wob:25,cr:.07,tilt:1.5,end:-.03,
        lau:{n:5,gap:.15,v:'a',p:1.1,a:1,dec:.1,tail:'wheeze'}},
  Mamie:{f:245,o:['sine','triangle'],dt:3,mx:.6,sh:1,q:6,sp:.070,vib:[5.2,22],sw:.12,lp:3300,amp:.8,br:.04,bl:.4,rv:.28,pan:0,tilt:.5,end:-.06,
        lau:{n:3,gap:.2,v:'e',p:1,a:.55,dec:.15}},
  N:{f:205,o:['sine','triangle'],dt:3,mx:.4,sh:.95,q:7,sp:.075,vib:[4.5,18],sw:.05,lp:3000,amp:.7,br:.03,bl:.2,rv:.38,pan:0,pent:1,spark:.3,tilt:.4,end:-.04,
        lau:{n:3,gap:.2,v:'o',p:1.2,a:.4,dec:.1}}
 };
 const KINDS=['laugh','chuckle','gasp','oh','huh','think','hum','win','sad','sigh','tsk','yum','gulp','panic'];

 /* ---------- Réactions : [décalage, hauteur×, voyelle, durée, volume, glissando] ---------- */
 const EM={
  gasp:{pre:['in',.15],_:[[.12,1.05,'o',.22,1,1.45]]},
  oh:{_:[[0,1,'o',.14,.9,1.3],[.13,1.35,'o',.24,1,.78]],Karim:[[0,.95,'o',.18,1,1.5],[.17,1.3,'o',.3,1,.7]]},
  huh:{_:[[0,1,'e',.12,.9,1.12],[.13,1.22,'e',.22,1,1.2]]},
  think:{_:[[0,.95,'m',.32,.85,1.12],[.36,1.06,'m',.4,.85,.9]],Karim:[[0,1,'e',.2,.9,1.05],[.24,.9,'u',.5,.9,.88]],
         Sara:[[0,1,'m',.22,.7,1.1],[.3,.95,'m',.2,.6,.95]],Mamie:[[0,.95,'m',.4,.7,1.1],[.45,1.08,'m',.5,.7,.95]]},
  hum:{_:[[0,1,'m',.4,.6,1],[.45,1.12,'m',.4,.6,1],[.9,1.26,'m',.6,.6,.98]]},
  win:{Sami:[[0,1,'a',.1,1,1.2],[.11,1.25,'a',.12,1,1.2],[.24,1.6,'i',.4,1,1.3]],
       Sara:[[0,1,'e',.14,.8,1.1],[.17,1.22,'e',.3,.8,1.15]],
       Karim:[[0,.9,'u',.28,1,1.45],[.3,1.25,'o',.14,1,1.1],[.46,1.3,'o',.42,1,1.2]],
       Mamie:[[0,1,'a',.25,.7,1.08],[.3,1.15,'a',.5,.7,1.1]],
       N:[[0,1,'o',.3,.6,1.2],[.35,1.5,'o',.5,.6,1.1]]},
  sad:{Sami:[[0,1.1,'o',.35,.9,.8],[.38,.95,'o',.55,.7,.75]],Sara:[[.08,.95,'e',.5,.6,.85]],
       Karim:[[0,1.2,'o',.3,1,.85],[.32,1.1,'o',.25,1,1.05],[.6,1,'o',.6,1,.7]],
       Mamie:[[0,1,'o',.6,.6,.85],[.65,.9,'o',.5,.5,.85]],N:[[0,1,'o',.6,.5,.8]]},
  sigh:{pre:['out',.5],_:[[.05,.9,'a',.4,.5,.75]]},
  yum:{_:[[0,.9,'m',.3,.9,1.2],[.3,1,'m',.25,.9,1.3]]},
  gulp:{_:[[0,1.1,'o',.12,.9,.5]]},
  panic:{_:[[0,1.5,'i',.07,1,1.1],[.08,1.7,'i',.07,1,1.1],[.16,1.9,'i',.1,1,1.15]]}
 };

 /* ---------- Réactions automatiques / scénarisées ---------- */
 const EMO={ // id de réplique -> {pre,post}
  intro_02:{pre:'gasp'},intro_03:{pre:'sigh'},intro_04:{pre:'oh'},intro_05:{pre:'tsk'},intro_06:{post:'yum'},
  intro_07:{pre:'think'},intro_08:{pre:'huh'},intro_09:{pre:'hum'},intro_10:{pre:'hum'},intro_11:{pre:'sigh'},
  intro_12:{pre:'win'},intro_13:{post:'laugh'},intro_15:{pre:'sigh'},intro_16:{post:'chuckle'},intro_18:{pre:'gasp'},
  intro_19:{pre:'huh'},intro_20:{pre:'sad'},intro_24:{pre:'huh'},intro_25:{pre:'think'},intro_26:{pre:'gasp'}
 };
 const AUTO=[[/^\s*(oh|ah|aïe|mince|oups)\b/i,'oh'],[/^\s*…?\s*(hé|hein|quoi)\b/i,'huh'],[/^\s*(hmm|euh)/i,'think'],[/^\s*yes\b/i,'win'],[/^\s*miam/i,'yum']];
 const autoCue=t=>{for(const[r,k]of AUTO)if(r.test(t))return{pre:k};return null};

 /* ---------- Bas niveau ---------- */
 function impulse(sec){const n=C.sampleRate*sec|0,b=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}return b}
 function init(ctx,dest){
  if(ready)return;C=ctx;
  NB=C.createBuffer(1,C.sampleRate*1.5|0,C.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  VB=C.createGain();VB.gain.value=.55;
  const cp=C.createDynamicsCompressor();cp.threshold.value=-18;cp.ratio.value=4;cp.attack.value=.004;cp.release.value=.12;
  VB.connect(cp);cp.connect(dest);
  RV=C.createConvolver();RV.buffer=impulse(1.6);const rg=C.createGain();rg.gain.value=.7;RV.connect(rg);rg.connect(cp);
  ready=true}
 /* bouffée de bruit filtré (consonnes, souffles, clics de bouche) */
 function nz(dest,t,type,fq,q,d,a){const s=C.createBufferSource();s.buffer=NB;const f=C.createBiquadFilter(),g=C.createGain();f.type=type;f.frequency.value=fq;f.Q.value=q;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(a,t+Math.min(.01,d/3));g.gain.exponentialRampToValueAtTime(.0005,t+d);
  s.connect(f);f.connect(g);g.connect(dest);s.start(t,rnd(0,1),d+.02)}
 /* respiration : inspiration (le souffle monte) / expiration (le souffle descend) */
 function breath(u,t,d,a,up){const s=C.createBufferSource();s.buffer=NB;const f=C.createBiquadFilter(),g=C.createGain();f.type='bandpass';f.Q.value=.8;
  f.frequency.setValueAtTime(up?700:2400,t);f.frequency.exponentialRampToValueAtTime(up?2600:600,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(a*2.5,t+d*(up?.7:.25));g.gain.linearRampToValueAtTime(.0001,t+d);
  s.connect(f);f.connect(g);g.connect(u.g);s.start(t,rnd(0,.9),d+.02)}
 const inh=(u,t,d,a)=>breath(u,t,d,a,1),exh=(u,t,d,a)=>breath(u,t,d,a,0);
 const smack=(u,t,a)=>{nz(u.g,t,'bandpass',1500,3,.025,.6*a);nz(u.g,t+.04,'lowpass',700,1,.03,.5*a)};
 function chime(u,t,f,a){[1,2.76].forEach((r,j)=>{const o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.value=f*r;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(a/(j+1),t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+.7);o.connect(g);g.connect(u.g);o.start(t);o.stop(t+.75)})}

 /* « Utterance » : une chaîne de voix (volume, voile, stéréo, réverb, vibrato) */
 function mk(P,t0,o,set){o=o||{};
  const g=C.createGain(),lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=P.lp;g.connect(lp);
  if(C.createStereoPanner){const pan=C.createStereoPanner();pan.pan.value=P.pan||0;lp.connect(pan);pan.connect(VB)}else lp.connect(VB);
  const rs=C.createGain();rs.gain.value=(P.rv||.1)*(o.rv||1);lp.connect(rs);rs.connect(RV);
  const vib=C.createGain();vib.gain.value=P.vib[1]*(o.vb||1);const lfo=C.createOscillator();lfo.frequency.value=P.vib[0];lfo.connect(vib);lfo.start(t0);
  const u={g,lp,rs,vib,lfo};set.add(u);return u}
 function fin(u,end,set){try{u.lfo.stop(end+.2)}catch(e){}
  setTimeout(()=>{try{u.g.disconnect();u.rs.disconnect()}catch(e){}set.delete(u)},Math.max(0,(end-C.currentTime)*1000)+2800)}

 /* UNE SYLLABE : 2 oscillateurs → 2 formants de voyelle (+ souffle) */
 function syl(P,u,t,o){
  const d=o.d,a=(o.a==null?1:o.a)*P.amp,fm=FM[o.v||'a'],f=o.f;
  const env=C.createGain(),g=env.gain;
  g.setValueAtTime(.0001,t);g.exponentialRampToValueAtTime(Math.max(.001,a),t+.012);g.setValueAtTime(Math.max(.001,a),t+Math.max(.013,d*.55));g.exponentialRampToValueAtTime(.0008,t+d);
  for(let j=0;j<2;j++){const os=C.createOscillator(),og=C.createGain();os.type=P.o[j];og.gain.value=j?P.mx:1-P.mx*.4;
   os.frequency.setValueAtTime(f,t);if(o.g&&o.g!==1)os.frequency.exponentialRampToValueAtTime(cl(f*o.g,50,3000),t+d*.9);
   os.detune.value=(j?P.dt:0)+(P.wob?rnd(-P.wob,P.wob):0);u.vib.connect(os.detune);
   os.connect(og);og.connect(env);os.start(t);os.stop(t+d+.05)}
  [[fm[0]*P.sh,1,P.q],[fm[1]*P.sh,.55,P.q*1.4]].forEach(([fr,gn,q])=>{const b=C.createBiquadFilter(),bg=C.createGain();
   b.type='bandpass';b.frequency.value=cl(fr,150,5500);b.Q.value=q;bg.gain.value=gn*2.2;env.connect(b);b.connect(bg);bg.connect(u.g)});
  const dg=C.createGain();dg.gain.value=.18;env.connect(dg);dg.connect(u.g);
  if(P.br>0)nz(u.g,t,'bandpass',fm[1]*P.sh,1.2,d,P.br*a*3)}

 /* ---------- Planning d'une réplique (aligné sur la machine à écrire du jeu) ---------- */
 const VOW=/[aeiouyàâäéèêëîïôöùûüœ]/,LET=/[a-zàâäéèêëîïôöùûüçœ]/;
 const vcls=c=>c=='é'?'E':'eèêë'.includes(c)?'e':'aàâä'.includes(c)?'a':'iyîï'.includes(c)?'i':'oôöœ'.includes(c)?'o':'u';
 function plan(text,sp){
  const L=text.toLowerCase(),n=L.length,sy=[],cons=[],pauses=[],ends=[];let t=0,wv=0,sent=0,cnt=0;
  for(let i=0;i<n;i++){const c=L[i],nx=L[i+1]||' ',n2=L[i+2]||' ',n3=L[i+3]||' ';
   if(LET.test(c)){
    if(VOW.test(c)){
     if(i>0&&VOW.test(L[i-1])){const l=sy[sy.length-1];if(l){if(c=='u'&&L[i-1]=='o')l.v='u';l.d+=sp*.6}}
     else{const mute=c=='e'&&wv>0&&(!LET.test(nx)||(nx=='s'&&!LET.test(n2))||(nx=='n'&&n2=='t'&&!LET.test(n3)));
      if(!mute){sy.push({t,v:vcls(c),d:sp*2.1,w:wv==0,s:sent,k:cnt++});wv++}}
    }else if(VOW.test(nx)&&'sfzjckqptbdg'.includes(c))cons.push({t,c});
   }else{wv=0;if(/[.?!…]/.test(c)&&cnt>0){ends[sent]=c;sent++;cnt=0;pauses.push({t,last:i>=n-2})}}
   t+=/[,.…?!]/.test(c)?sp*2.2:sp}
  const tot=[];sy.forEach(x=>tot[x.s]=Math.max(tot[x.s]||0,x.k+1));
  return{sy,cons,pauses,ends,tot,total:t}}
 const snap=(f,b)=>{const s=12*Math.log2(f/b),o=Math.floor(s/12),r=s-o*12;let best=0,bd=99;for(const p of PENT){const x=Math.abs(p-r);if(x<bd){bd=x;best=p}}return b*Math.pow(2,(o*12+best)/12)};

 /* ---------- Rires (un par personnage) ---------- */
 function laugh(P,u,t,soft,pc){const L=P.lau,n=Math.max(2,Math.round(L.n*(soft?.6:1)));let x=t;
  for(let j=0;j<n;j++){const a=L.a*(soft?.55:1)*(1-j*L.dec);
   nz(u.g,x,'bandpass',2200,1.5,.07,.35*a);
   syl(P,u,x+.015,{f:P.f*pc*L.p*(1+(j%2?.09:0))*(1-j*.025),d:L.gap*.9,v:L.v,a,g:.86});x+=L.gap}
  if(!soft&&L.tail=='wheeze'){inh(u,x,.22,.5);syl(P,u,x+.15,{f:P.f*pc*1.6,d:.3,v:'i',a:.6,g:1.25});x+=.5}
  if(!soft&&L.tail=='snort'){nz(u.g,x,'bandpass',900,2,.09,.6);x+=.12}
  return x-t+.1}

 /* ---------- Une réaction (renvoie sa durée en secondes) ---------- */
 function emoRun(kind,k,u,t,pc){const P=PP[k]||PP.N;
  if(kind=='laugh'||kind=='chuckle')return laugh(P,u,t,kind=='chuckle',pc);
  if(kind=='tsk'){nz(u.g,t,'bandpass',3800,3,.03,.7);nz(u.g,t+.13,'bandpass',3400,3,.03,.6);return .25}
  const E=EM[kind];if(!E)return 0;const L=E[k]||E._;if(!L)return 0;let end=0;
  if(E.pre){(E.pre[0]=='in'?inh:exh)(u,t,E.pre[1],.5*(P.bl+.3));end=E.pre[1]}
  L.forEach(([dt,mu,v,d,a,g])=>{syl(P,u,t+dt,{f:P.f*pc*mu,d,v,a,g});end=Math.max(end,dt+d)});
  if(kind=='yum'||kind=='gulp')smack(u,t,.9);
  if(kind=='sad'&&k!='Sara')inh(u,t+end*.9,.12,.25*P.bl);
  return end+.05}

 /* ---------- API : dire une réplique ---------- */
 function speak(s,k,o){o=o||{};
  if(!ready)return{sp:40,dur:1,lead:0};
  stop();
  const P=PP[k]||PP.N,spc=P.sp/(o.rate||1)*(o.slow?1.5:1),pc=(o.pitch||1)*(o.slow?.88:1);
  const t0=C.currentTime+.06,u=mk(P,t0,{rv:o.slow?3:1,vb:o.slow?3:1},ACT),cue=EMO[s.id]||autoCue(s.t);
  let lead=0;
  if(cue&&cue.pre){const d=emoRun(cue.pre,k,u,t0,pc);lead=Math.min(.45,d*.7)}
  const tS=t0+lead,pl=plan(s.t,spc),base=P.f*pc;
  if(Math.random()<.6)smack(u,tS-.03,.5);
  pl.sy.forEach(x=>{const cn=pl.tot[x.s],fe=cn-1-x.k,ty=pl.ends[x.s];
   let m=1+rnd(-1,1)*P.sw*.6;if(x.w)m*=1+P.sw*.3;m*=1-.05*(x.k/Math.max(1,cn));
   let a=rnd(.65,1)+(x.w?.12:0),g=rnd(.95,1.05),d=x.d;
   if(ty=='?'&&fe<3){m*=1+(3-fe)*.09*P.tilt;g=1.12}
   else if(ty=='!'){m*=1.07;a*=1.1;if(fe==0)g=1.1}
   else if(ty=='…'&&fe<3){m*=1-(3-fe)*.045;a*=.85;g=.93}
   else if(fe<2){m*=1+P.end*(2-fe)/2;g=1+P.end}
   if(fe==0)d*=1.7;
   let f=base*m;if(P.pent)f=snap(f,base);
   if(P.cr&&Math.random()<P.cr){f*=1.5;g=.6;d*=.8}
   syl(P,u,tS+x.t,{f,d,v:x.v,a:Math.min(1,a),g});
   if(P.spark&&x.w&&Math.random()<P.spark)chime(u,tS+x.t,base*2*Math.pow(2,PENT[Math.random()*5|0]/12),.05)});
  pl.cons.forEach(x=>{if(Math.random()<.55){const h='sfzjc'.includes(x.c);nz(u.g,tS+x.t,'bandpass',h?5200:1900,h?1:2.2,h?.06:.025,(h?.3:.5)*P.amp)}});
  pl.pauses.forEach(p=>{if(!p.last&&Math.random()<.5)inh(u,tS+p.t+spc*.8,.12,.35*P.bl)});
  let end=tS+pl.total+.2;
  if(cue&&cue.post){end+=.05;end+=emoRun(cue.post,k,u,end,pc)}
  fin(u,end,ACT);
  return{sp:spc*1000,dur:end-t0,lead:lead*1000}}
 /* réaction seule (rire, surprise…), n'est pas coupée quand la réplique change */
 function react(k,kind,delay,pc){if(!ready)return 0;const P=PP[k]||PP.N,t=C.currentTime+.03+(delay||0),u=mk(P,t,{},ACR);
  const d=emoRun(kind,k,u,t,pc||1);fin(u,t+d,ACR);return d}
 function stop(all){if(!C)return;const now=C.currentTime;(all?[...ACT,...ACR]:[...ACT]).forEach(u=>{try{u.g.gain.cancelScheduledValues(now);u.g.gain.setTargetAtTime(0,now,.03);u.lfo.stop(now+.2)}catch(e){}})}

 /* ---------- Bruitages ---------- */
 function tone(t,f,d,a,type){const o=C.createOscillator(),g=C.createGain(),r=C.createGain();o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(a,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d);r.gain.value=.5;
  o.connect(g);g.connect(VB);g.connect(r);r.connect(RV);o.start(t);o.stop(t+d+.05)}
 function sfx(name){if(!ready)return;const t=C.currentTime+.02;
  if(name=='boom'){const o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(34,t+.8);
   g.gain.setValueAtTime(1.6,t);g.gain.exponentialRampToValueAtTime(.001,t+1.1);o.connect(g);g.connect(VB);o.start(t);o.stop(t+1.2);nz(VB,t,'lowpass',900,.7,.9,.6)}
  if(name=='glow')[392,494,587,784,988,1175,1568].forEach((f,j)=>tone(t+j*.09,f,1,.07,j%2?'triangle':'sine'));
  if(name=='ding')tone(t,1319,1.2,.1)}

 return{init,ready:()=>ready,speak,react,stop,sfx,kinds:KINDS,chars:Object.keys(PP),PP,EM,EMO}
})();

/* =====================================================================
   MUS : musiques (Tone.js). Chaque piste est décrite par des événements
   {b: temps en noires, i: instrument, n: [notes MIDI], d: durée, v: vélocité}.
   Si Tone.js n'est pas chargé, MUS.play() renvoie false et le jeu garde
   son ambiance générative de secours.
   ===================================================================== */
window.MUS=(function(){
 let T=null,bus=null,rv=null,cur=null,curName=null,ok=false,ctxRef=null,destRef=null;
 const NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
 const m=s=>{const r=/^([A-G])([#b]?)(-?\d)$/.exec(s);if(!r)throw new Error('note '+s);return 12*(+r[3]+1)+NN[r[1]]+(r[2]=='#'?1:r[2]=='b'?-1:0)};
 const fq=x=>440*Math.pow(2,(x-69)/12),nts=s=>s.trim().split(/\s+/).map(m);
 /* mélodie "D5:1 B4:.5 r:1" -> événements */
 function mel(str,b0,inst,o){o=o||{};const ev=[];let b=b0;str.trim().split(/\s+/).forEach(tk=>{const p=tk.split(':'),du=+p[1];if(p[0]!='r')ev.push({b,i:inst,n:[m(p[0])],d:du*(o.leg||.9),v:o.v||.8});b+=du});return ev}
 const hits=(inst,note,bs,v,d)=>bs.map(b=>({b,i:inst,n:[m(note)],d:d||.2,v}));

 /* ---------- Les pistes ---------- */
 const TR={
  /* 🎵 MAISON — valse de boîte à musique, chaleureuse, un peu feutrée (menu, arrivée, fenêtre) */
  maison(){const ev=[],B=3;
   [['G2','G3 B3 D4'],['E2','G3 B3 E4'],['C3','G3 C4 E4'],['D3','A3 D4 F#4'],['G2','G3 B3 D4'],['E2','G3 B3 E4'],['A2','A3 C4 E4'],['D3','A3 D4 F#4']].forEach(([bs,cd],i)=>{const b=i*B;
    ev.push({b,i:'bass',n:[m(bs)],d:.9,v:.8},{b:b+1,i:'pluck',n:nts(cd),d:.5,v:.5},{b:b+2,i:'pluck',n:nts(cd),d:.5,v:.45},{b,i:'pad',n:nts(cd),d:B,v:.5},{b:b+2,i:'spark',n:nts('G5 A5 B5 D6 E6'),d:.5,v:.35,p:.35})});
   ev.push(...mel('D5:1 B4:1 D5:1 E5:1.5 D5:.5 B4:1 C5:1 E5:1 G5:1 F#5:2 A4:1 D5:1 B4:1 D5:1 E5:1 G5:1 E5:1 C5:1.5 B4:.5 A4:1 A4:1 D5:1.5 r:.5',0,'box',{v:.75}));
   ev.push(...mel('B4:1 G4:1 B4:1 B4:1 B4:1 B4:1 A4:1.5 G4:.5 E4:1 F#4:1 A4:1.5 r:.5',12,'flute',{v:.4,leg:1}));
   return{bpm:96,vol:.9,parts:[{beats:24,loop:1,ev}]}},

  /* 🎵 DÎNER — petit swing de table de fête : accordéon, pizzicati, brosses, rires dans l'air */
  diner(){const ev=[];
   [['C2','G2','E4 G4 C5'],['A1','E2','E4 A4 C5'],['F2','C3','A3 C4 F4'],['G2','D3','B3 D4 F4'],['C2','G2','E4 G4 C5'],['E2','B2','G#3 B3 D4'],['A1','E2','E4 A4 C5'],['D2','G2','F#3 A3 C4','B3 D4 F4']].forEach((p,i)=>{const b=i*4;
    ev.push({b,i:'bass',n:[m(p[0])],d:.8,v:.85},{b:b+2,i:'bass',n:[m(p[1])],d:.8,v:.75},{b:b+1,i:'pluck',n:nts(p[2]),d:.35,v:.5},{b:b+3,i:'pluck',n:nts(p[3]||p[2]),d:.35,v:.5},
     {b,i:'acc',n:nts(p[2]).map(x=>x-12),d:4,v:.6})});
   ev.push(...mel('E5:.5 G5:.5 E5:.5 C5:.5 D5:1 E5:1 C5:.5 E5:.5 A5:1 G5:.5 E5:.5 C5:1 A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1 B4:1 D5:1 G5:1.5 r:.5 E5:.5 G5:.5 E5:.5 C5:.5 G5:1 E5:1 G#4:.5 B4:.5 E5:1 D5:.5 B4:.5 G#4:1 A4:.5 C5:.5 E5:.5 A5:.5 G5:1 E5:1 F#5:1 D5:1 B4:.5 D5:.5 G4:1',0,'lead',{v:.7}));
   for(let b=0;b<32;b+=2)ev.push(...hits('kick','C1',[b],.6,.3));
   for(let b=1;b<32;b+=2)ev.push({b,i:'snare',n:[0],d:.1,v:.35});
   for(let b=0;b<32;b+=.5)ev.push({b,i:'hat',n:[0],d:.04,v:b%1?.2:.32});
   ev.forEach(e=>{if(Math.abs(e.b%1-.5)<1e-6)e.b+=.11});
   return{bpm:108,vol:.9,parts:[{beats:32,loop:1,ev}]}},

  /* 🎵 BOUCLE — ostinato de boîte à musique qui tourne en rond, tic-tac, cordes sombres */
  boucle(){const ev=[],B=4;
   [['D2','D4 F4 A4 D5 A4 F4 D4 F4','D3 F3 A3'],['Bb1','Bb3 D4 F4 Bb4 F4 D4 Bb3 D4','Bb2 D3 F3'],['G1','G3 Bb3 D4 G4 D4 Bb3 G3 Bb3','G2 Bb2 D3'],['A1','A3 C#4 E4 A4 E4 C#4 A3 C#4','A2 C#3 E3']].forEach(([bs,arp,pd],i)=>{const b=i*B;
    ev.push({b,i:'bass',n:[m(bs)],d:1.9,v:.8},{b:b+2,i:'bass',n:[m(bs)],d:1.9,v:.6},{b,i:'str',n:nts(pd),d:B,v:.7});
    nts(arp).forEach((x,j)=>ev.push({b:b+j*.5,i:'box',n:[x],d:.45,v:j%4?.45:.6}));
    for(let j=0;j<4;j++)ev.push({b:b+j,i:'tick',n:[j%2?m('E6'):m('A6')],d:.03,v:.5})});
   ev.push(...mel('r:8 A5:1 G5:1 F5:1 E5:1 D5:1 C#5:1 E5:1 A5:1',0,'bell',{v:.5}));
   ev.push({b:12,i:'riser',n:[0],d:4,v:.5});
   return{bpm:84,vol:.9,parts:[{beats:16,loop:1,ev}]}},

  /* 🎵 VICTOIRE — fanfare de cuivres + glockenspiel, puis petite ritournelle joyeuse */
  victoire(){const fan=[],gro=[],br=(b,s,d,v)=>fan.push({b,i:'brass',n:nts(s),d,v});
   br(0,'C4 E4 G4 C5',.9,.8);br(1,'C4 E4 G4 C5',.4,.7);br(1.5,'C4 E4 G4 C5',.4,.7);br(2,'E4 G4 C5 E5',1.8,.85);
   br(4,'F4 A4 C5 F5',1.8,.8);br(6,'G4 B4 D5 G5',1.8,.85);
   br(8,'C4 E4 G4 C5',.9,.8);br(9,'C4 E4 G4 C5',.4,.7);br(9.5,'C4 E4 G4 C5',.4,.7);br(10,'G4 B4 D5 G5',1.8,.85);
   br(12,'C4 E4 G4 C5 E5',3.5,1);
   [[3,'C5 E5 G5 C6'],[7,'G5 B5 D6 G6'],[11,'C5 E5 G5 C6 E6']].forEach(([b,s])=>nts(s).forEach((x,j)=>fan.push({b:b+j*.2,i:'bell',n:[x],d:.4,v:.7})));
   fan.push({b:12,i:'bell',n:[m('C6')],d:3,v:.8},{b:12,i:'bell',n:[m('E6')],d:3,v:.6},{b:12,i:'bell',n:[m('G6')],d:3,v:.5});
   [['C2',0],['F2',4],['G2',6],['C2',8],['G2',10],['C2',12]].forEach(([n,b])=>fan.push({b,i:'bass',n:[m(n)],d:1.8,v:.9}));
   for(let b=0;b<12;b+=2)fan.push({b,i:'kick',n:[m('C1')],d:.3,v:.7});
   for(let b=1;b<12;b+=2)fan.push({b,i:'snare',n:[0],d:.1,v:.5});
   for(let b=0;b<12;b+=.5)fan.push({b,i:'tamb',n:[0],d:.05,v:b%1?.3:.45});
   for(let j=0;j<8;j++)fan.push({b:14+j*.25,i:'kick',n:[m('C2')],d:.2,v:.3+j*.08});
   [['C2','G2','E4 G4 C5'],['G1','D2','D4 G4 B4'],['A1','E2','E4 A4 C5'],['F2','C3','F4 A4 C5']].forEach((p,i)=>{const b=i*4;
    gro.push({b,i:'bass',n:[m(p[0])],d:.8,v:.85},{b:b+2,i:'bass',n:[m(p[1])],d:.8,v:.75},{b:b+1,i:'pluck',n:nts(p[2]),d:.35,v:.55},{b:b+3,i:'pluck',n:nts(p[2]),d:.35,v:.55},{b,i:'pad',n:nts(p[2]),d:4,v:.5})});
   gro.push(...mel('E5:.5 G5:.5 C6:1 B5:.5 G5:.5 E5:1 D5:.5 G5:.5 B5:1 A5:.5 G5:.5 D5:1 C5:.5 E5:.5 A5:1 G5:.5 E5:.5 C5:1 F5:.5 A5:.5 C6:1 D6:1 C6:1',0,'box',{v:.8}));
   for(let b=0;b<16;b+=2)gro.push({b,i:'kick',n:[m('C1')],d:.3,v:.55});
   for(let b=1;b<16;b+=2)gro.push({b,i:'snare',n:[0],d:.1,v:.3});
   for(let b=0;b<16;b+=.5)gro.push({b,i:'tamb',n:[0],d:.05,v:b%1?.2:.3});
   return{bpm:120,vol:.9,parts:[{beats:16,loop:0,ev:fan},{at:16,beats:16,loop:1,ev:gro}]}},

  /* 🎵 SUSPENSE — bourdon, clusters de cordes, cœur qui accélère, tic-tac, cloches éparses */
  suspense(){const ev=[];
   ev.push({b:0,i:'drone',n:[m('D1')],d:15.5,v:.7},{b:16,i:'drone',n:[m('D1')],d:15.5,v:.7});
   [[0,'D3 Eb3'],[8,'A3 Bb3'],[16,'F3 Gb3'],[24,'E3 F3']].forEach(([b,s])=>ev.push({b,i:'str',n:nts(s),d:8,v:.8}));
   for(let j=0;j<16;j++){const v=.3+.5*(j/15);ev.push({b:j*2,i:'heart',n:[m('C1')],d:.2,v},{b:j*2+.6,i:'heart',n:[m('C1')],d:.2,v:v*.7})}
   for(let b=0;b<32;b++)ev.push({b,i:'tick',n:[b%2?m('E6'):m('A6')],d:.03,v:.3});
   ev.push(...mel('r:5 A5:1 r:7 Bb5:1 r:6 Eb6:1 r:4 A5:.5 Bb5:.5 r:6',0,'bell',{v:.45}));
   ev.push({b:24,i:'riser',n:[0],d:8,v:.6});
   return{bpm:66,vol:.9,parts:[{beats:32,loop:1,ev}]}}
 };

 /* ---------- Instruments (créés pour chaque piste, libérés à la fin) ---------- */
 function MK(n){
  const poly=(V,o,fx,vol)=>{const s=new T.PolySynth(V,o);s.volume.value=vol;return{k:'p',s,fx:fx?new T.Filter(fx[0],fx[1]):null}};
  const nse=(o,fx,vol)=>{const s=new T.NoiseSynth(o);s.volume.value=vol;return{k:'n',s,fx:fx?new T.Filter(fx[0],fx[1]):null}};
  const mem=(o,vol)=>{const s=new T.MembraneSynth(o);s.volume.value=vol;return{k:'m',s,fx:null}};
  const E=(a,d,s,r)=>({attack:a,decay:d,sustain:s,release:r});
  switch(n){
   case'box':return poly(T.FMSynth,{harmonicity:3.01,modulationIndex:14,oscillator:{type:'sine'},envelope:E(.001,1.1,0,1.2),modulation:{type:'square'},modulationEnvelope:E(.002,.4,0,.4)},null,-14);
   case'bell':return poly(T.FMSynth,{harmonicity:5.07,modulationIndex:8,envelope:E(.001,2,0,2),modulationEnvelope:E(.001,.8,0,1)},null,-18);
   case'pluck':return poly(T.Synth,{oscillator:{type:'triangle'},envelope:E(.004,.35,0,.3)},[2400,'lowpass'],-14);
   case'bass':return poly(T.Synth,{oscillator:{type:'triangle'},envelope:E(.01,.25,.3,.2)},[700,'lowpass'],-8);
   case'pad':return poly(T.Synth,{oscillator:{type:'triangle'},envelope:E(.6,.5,.7,1.2)},[1200,'lowpass'],-22);
   case'flute':return poly(T.Synth,{oscillator:{type:'sine'},envelope:E(.08,.1,.7,.4)},[3000,'lowpass'],-14);
   case'acc':return poly(T.Synth,{oscillator:{type:'sawtooth'},envelope:E(.05,.1,.8,.15)},[1100,'lowpass'],-26);
   case'lead':return poly(T.Synth,{oscillator:{type:'square'},envelope:E(.02,.1,.6,.15)},[2000,'lowpass'],-20);
   case'brass':return poly(T.Synth,{oscillator:{type:'sawtooth'},envelope:E(.03,.15,.7,.3)},[2600,'lowpass'],-18);
   case'str':return poly(T.Synth,{oscillator:{type:'sawtooth'},envelope:E(1.4,.5,.8,2)},[800,'lowpass'],-22);
   case'drone':return poly(T.Synth,{oscillator:{type:'sine'},envelope:E(2,.5,.9,3)},null,-14);
   case'spark':return poly(T.FMSynth,{harmonicity:4,modulationIndex:6,envelope:E(.001,.9,0,.9),modulationEnvelope:E(.001,.3,0,.3)},null,-20);
   case'tick':return poly(T.Synth,{oscillator:{type:'square'},envelope:E(.001,.03,0,.01)},null,-30);
   case'kick':return mem({pitchDecay:.03,octaves:5,envelope:E(.001,.35,0,.1)},-8);
   case'heart':return mem({pitchDecay:.08,octaves:3,envelope:E(.002,.28,0,.1)},-4);
   case'hat':return nse({noise:{type:'white'},envelope:E(.001,.04,0,.01)},[7000,'highpass'],-24);
   case'snare':return nse({noise:{type:'pink'},envelope:E(.001,.12,0,.02)},[1500,'highpass'],-22);
   case'tamb':return nse({noise:{type:'white'},envelope:E(.001,.06,0,.01)},[5000,'bandpass'],-22);
   case'riser':return nse({noise:{type:'pink'},envelope:E(3.5,.3,.6,.5)},[2500,'lowpass'],-26)}
  throw new Error('instrument '+n)}

 function init(ctx,dest){
  ctxRef=ctx||ctxRef;destRef=dest||destRef;if(ok)return true;
  T=window.Tone;if(!T||!ctxRef||!destRef)return false;
  try{T.setContext(ctxRef);bus=new T.Gain(.9);bus.connect(destRef);rv=new T.Reverb({decay:2.6,wet:1,preDelay:.01});rv.connect(bus);ok=true;return true}
  catch(e){console.warn('MUS: Tone.js indisponible',e);T=null;return false}}

 function teardown(o,delay){if(!o)return;o.tg.gain.rampTo(0,1.2);o.sd.gain.rampTo(0,1.2);
  o.parts.forEach(p=>{try{p.stop(0);p.dispose()}catch(e){}});
  setTimeout(()=>{try{Object.values(o.ins).forEach(I=>{I.s.dispose();if(I.fx)I.fx.dispose()});o.tg.dispose();o.sd.dispose()}catch(e){}},delay||3500)}

 function play(name){
  if(!name){stop();return false}
  if(!ok&&!init())return false;
  if(name===curName&&cur)return true;
  const def=TR[name];if(!def)return false;
  try{
   const old=cur;cur=null;
   T.Transport.stop();teardown(old);
   const d=def(),tg=new T.Gain(0),sd=new T.Gain(.3);tg.connect(bus);sd.connect(rv);
   const ins={},need=new Set();d.parts.forEach(p=>p.ev.forEach(e=>need.add(e.i)));
   need.forEach(n=>{const I=MK(n);ins[n]=I;if(I.fx){I.s.connect(I.fx);I.fx.connect(tg);I.fx.connect(sd)}else{I.s.connect(tg);I.s.connect(sd)}});
   T.Transport.bpm.value=d.bpm;const spb=60/d.bpm;
   const fire=(time,e)=>{const I=ins[e.i];if(!I)return;const du=Math.max(.03,e.d*spb);
    if(I.k=='n')I.s.triggerAttackRelease(du,time,e.v);
    else if(I.k=='m')I.s.triggerAttackRelease(fq(e.n[0]),du,time,e.v);
    else if(e.p!=null){if(Math.random()<e.p)I.s.triggerAttackRelease(fq(e.n[Math.random()*e.n.length|0]),du,time,e.v)}
    else I.s.triggerAttackRelease(e.n.map(fq),du,time,e.v)};
   const parts=d.parts.map(p=>{const part=new T.Part(fire,p.ev.map(e=>[Math.round(e.b*192)+'i',e]));
    if(p.loop){part.loop=true;part.loopStart=0;part.loopEnd=Math.round(p.beats*192)+'i'}
    part.start(Math.round((p.at||0)*192)+'i');return part});
   cur={ins,parts,tg,sd};curName=name;
   tg.gain.rampTo(d.vol||.9,1);
   T.Transport.start('+0.1');
   return true}
  catch(e){console.warn('MUS.play',name,e);return false}}
 function stop(){const o=cur;cur=null;curName=null;if(o){try{T.Transport.stop()}catch(e){}teardown(o)}}
 function duck(on){if(bus)try{bus.gain.rampTo(on?.4:.9,.15)}catch(e){}}
 return{init,play,stop,duck,on:()=>!!cur,now:()=>curName,names:Object.keys(TR),TR}
})();
