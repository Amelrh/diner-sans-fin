const $=i=>document.getElementById(i),D='#3B2A1A',W='#FFF';
const COL={Sami:'#FF8A7A',Sara:'#5FD3CE',Karim:'#FFD166',Mamie:'#D2A8F0',N:'#F4B942'},WATCH='<circle cy="-18" r="34" fill="#F2C200"/><circle cy="-18" r="27" fill="#FFF8DC"/><path d="M0,-18V-36M0,-18L14,-10" stroke="#3B2A1A" stroke-width="4" stroke-linecap="round"/>';
const R=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/* ---------- Personnages (famille Renard) — conservés ---------- */
function fox(k){
 const a={sami:['#E8742A','#F3E3C3','#F2A900'],sara:['#E8742A','#2F8F8B','#2FBF71'],karim:['#F08A2A','#F2C23A','#8A5A2B'],mamie:['#CFC9C2','#7B4B94','#F2C200']}[k],f=a[0],c=a[1],e=a[2],K=k=='karim',M=k=='mamie',bw=K?68:48,hx=K?44:38;
 let s=`<path d="M18,96 C62,112 90,72 72,36 C70,70 46,80 16,80Z" fill="${M?W:f}"${M?' stroke="#CFC9C2" stroke-width="1.5"':''}/>`+(M?'':`<path d="M72,36 C78,52 76,66 66,76 C66,60 68,48 72,36Z" fill="${W}"/>`);
 if(k=='sami')s+=`<rect x="-30" y="42" width="60" height="56" rx="10" fill="#8A5A3A"/><rect x="-20" y="100" width="16" height="46" rx="6" fill="#6B4A2E"/><rect x="4" y="100" width="16" height="46" rx="6" fill="#6B4A2E"/><ellipse cx="-12" cy="150" rx="13" ry="6" fill="${D}"/><ellipse cx="12" cy="150" rx="13" ry="6" fill="${D}"/>`;
 if(k=='sara')s+=`<path d="M32,-16 Q80,-24 72,38 Q66,6 48,10 Q60,-4 32,0Z" fill="${f}"/><path d="M72,38 Q70,26 66,16 Q76,24 72,38Z" fill="${W}"/>`;
 s+=`<rect x="${-bw/2}" y="34" width="${bw}" height="72" rx="16" fill="${c}"/><rect x="${-bw/2-13}" y="40" width="13" height="50" rx="6" fill="${c}"/><rect x="${bw/2}" y="40" width="13" height="50" rx="6" fill="${c}"/><circle cx="${-bw/2-6}" cy="94" r="6" fill="${f}"/><circle cx="${bw/2+6}" cy="94" r="6" fill="${f}"/>`;
 if(k=='sami')s+=`<ellipse cx="0" cy="38" rx="24" ry="9" fill="#E6D2A8"/><rect x="-14" y="78" width="28" height="15" rx="5" fill="#E6D2A8"/><rect x="-28" y="28" width="56" height="14" rx="7" fill="#D94A4A"/><rect x="8" y="36" width="12" height="34" rx="5" fill="#D94A4A"/>`;
 if(k=='sara')s+=`<rect x="-7" y="36" width="14" height="68" fill="${W}"/><rect x="-16" y="52" width="30" height="36" rx="3" fill="#E5B94E"/><rect x="-16" y="52" width="5" height="36" fill="#B8863B"/><rect x="-4" y="62" width="14" height="2" fill="#B8863B"/><rect x="-4" y="70" width="14" height="2" fill="#B8863B"/>`;
 if(K)s+=`<ellipse cx="50" cy="66" rx="22" ry="5" fill="${W}" stroke="#C9C2B8"/><circle cx="42" cy="58" r="7" fill="#C88A4A"/><circle cx="54" cy="57" r="7" fill="#E0A862"/><circle cx="48" cy="51" r="6" fill="#F2C48A"/>`;
 if(M)s+=`<path d="M-14,34 Q0,48 14,34Z" fill="${W}"/><path d="M-8,40 Q-16,60 0,66 Q16,60 8,40" fill="none" stroke="#B8863B" stroke-width="1.5"/><circle cx="0" cy="72" r="9" fill="#F2C200" stroke="#B8863B" stroke-width="1.5"/><circle cx="0" cy="72" r="6.5" fill="#FFF8DC"/><path d="M0,72V67M0,72L4,74" stroke="${D}" stroke-width="1.2"/>`;
 const ei=M?'#E8A06A':'#7A3A1A';
 s+=`<polygon points="-36,-20 -32,-60 -8,-34" fill="${f}"/><polygon points="-31,-30 -29,-50 -17,-35" fill="${ei}"/><polygon points="36,-20 32,-60 8,-34" fill="${f}"/><polygon points="31,-30 29,-50 17,-35" fill="${ei}"/>`;
 if(M)s+=`<circle cy="-38" r="12" fill="${f}"/>`;
 s+=`<ellipse rx="${hx}" ry="32" fill="${f}"/><path d="M-38,4 Q-18,2 0,24 Q18,2 38,4 Q28,32 0,36 Q-28,32 -38,4Z" fill="${W}"/><path d="M-38,-4L-12,-30L-4,-6Z" fill="#fff" opacity=".16"/><path d="M38,-4L12,-30L4,-6Z" fill="#000" opacity=".1"/>`;
 if(k=='sami')s+=`<path d="M-20,-26 Q-10,-46 0,-30 Q8,-44 18,-26 Q0,-34 -20,-26Z" fill="#C85A1A"/>`;
 if(k=='sara')s+=`<path d="M-36,-6 Q-26,-32 0,-30 Q26,-32 36,-6 Q18,-20 0,-16 Q-18,-20 -36,-6Z" fill="#C85A1A"/><path d="M32,-12L44,-20L42,-4Z M32,-12L22,-22L24,-6Z" fill="#3CC8C0"/><circle cx="32" cy="-12" r="3.5" fill="#1E9E98"/>`;
 s+=`<ellipse cx="-14" cy="3" rx="6.5" ry="8.5" fill="${D}"/><ellipse cx="14" cy="3" rx="6.5" ry="8.5" fill="${D}"/><ellipse cx="-14" cy="4" rx="5" ry="7" fill="${e}"/><ellipse cx="14" cy="4" rx="5" ry="7" fill="${e}"/><circle cx="-12" cy="0" r="2.2" fill="${W}"/><circle cx="16" cy="0" r="2.2" fill="${W}"/>`;
 if(k=='sara'||M)s+=`<circle cx="-14" cy="3" r="11.5" fill="none" stroke="${D}" stroke-width="1.7"/><circle cx="14" cy="3" r="11.5" fill="none" stroke="${D}" stroke-width="1.7"/><path d="M-2.5,3H2.5" stroke="${D}" stroke-width="1.7"/>`;
 s+=`<ellipse cy="15" rx="4" ry="3" fill="${D}"/>`+(K?`<path class="mo" d="M-10,22Q0,36 10,22Z" fill="#8E2B2B"/>`:`<path class="mo" d="M-8,23Q0,30 8,23" fill="none" stroke="${D}" stroke-width="1.5" stroke-linecap="round"/>`)+`<ellipse cx="-27" cy="15" rx="5" ry="3" fill="#F29BA0" opacity=".6"/><ellipse cx="27" cy="15" rx="5" ry="3" fill="#F29BA0" opacity=".6"/>`;
 return s}
const place=(k,x,y,z,fl,nid)=>`<g transform="translate(${x},${y}) scale(${fl?-z:z},${z})"><g${nid?'':` id="c_${k}"`}>${fox(k)}</g></g>`;
const PX=(d,s,c='')=>`<g class="px" style="--d:${d}"><g class="${c}" style="--w:${d}">${s}</g></g>`;
const DEFS=`<defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12122A"/><stop offset=".55" stop-color="#2B2155"/><stop offset="1" stop-color="#7A4EAB" stop-opacity=".75"/></linearGradient><radialGradient id="gHalo"><stop offset="0" stop-color="#FFDF6B" stop-opacity=".6"/><stop offset="1" stop-color="#FFDF6B" stop-opacity="0"/></radialGradient><linearGradient id="gGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F4A5E"/><stop offset="1" stop-color="#1B2A48"/></linearGradient></defs>`;
/* ---------- Éléments de décor ---------- */
const PAL=['#F6A5B8','#FFDF6B','#FFF4DE','#B39DDB','#FF8A7A'];
const FL=a=>a.map(([x,y,c,h],i)=>`<g class="sw" style="animation-delay:${-i*.4}s"><path d="M${x},${y}q2,-${h/2} 0,-${h}" stroke="#3F7A4A" stroke-width="2" fill="none"/><path d="M${x},${y-h/2}q-8,-4 -9,-9q8,0 9,9Z" fill="#3F7A4A"/><circle cx="${x}" cy="${y-h}" r="4.6" fill="${c}"/><circle cx="${x}" cy="${y-h}" r="1.8" fill="#FFDF6B"/></g>`).join('');
const BED=(x0,n,y,sd)=>FL(Array.from({length:n},(_,i)=>[x0+i*(190/n)+R(i+sd)*10,y+R(i+sd*3)*14,PAL[(i+sd)%5],14+R(i+sd*7)*14]));
const LAN=(x,y)=>`<circle cx="${x}" cy="${y+12}" r="55" fill="url(#gHalo)" class="gw"/><path d="M${x},${y-16}V${y}" stroke="${D}" stroke-width="2"/><rect x="${x-10}" y="${y-3}" width="20" height="5" rx="2" fill="#5A2F22"/><rect x="${x-8}" y="${y}" width="16" height="22" rx="4" fill="#F4B942"/><rect x="${x-5}" y="${y+4}" width="10" height="14" rx="3" fill="#FFF0B0"/>`;
const TREE=(x,y,s,c1,c2)=>`<rect x="${x-9*s}" y="${y-130*s}" width="${18*s}" height="${135*s}" fill="#3B2418"/><circle cx="${x}" cy="${y-150*s}" r="${75*s}" fill="${c1}"/><circle cx="${x-55*s}" cy="${y-110*s}" r="${52*s}" fill="${c1}"/><circle cx="${x+58*s}" cy="${y-118*s}" r="${54*s}" fill="${c1}"/><circle cx="${x+22*s}" cy="${y-170*s}" r="${46*s}" fill="${c2}" opacity=".5"/><circle cx="${x+66*s}" cy="${y-128*s}" r="${32*s}" fill="${c2}" opacity=".4"/>`;
const PINES=(n,y,sc,col,sd)=>Array.from({length:n},(_,i)=>{const x=-30+i*(1020/n)+R(i+sd)*30,h=(40+R(i+sd*2)*40)*sc;return `<polygon points="${x},${y-h} ${x-h*.32},${y} ${x+h*.32},${y}" fill="${col}"/><polygon points="${x},${y-h*1.15} ${x-h*.24},${y-h*.45} ${x+h*.24},${y-h*.45}" fill="${col}"/>`}).join('');
const WIN=(x,fs,ids)=>`<clipPath id="cw${x}"><rect x="${x}" y="290" width="70" height="70" rx="4"/></clipPath><circle cx="${x+35}" cy="325" r="100" fill="url(#gHalo)" class="gw"/><rect x="${x}" y="290" width="70" height="70" rx="4" fill="#FFC857"/><g clip-path="url(#cw${x})"><rect x="${x}" y="334" width="70" height="26" fill="#E8A33D" opacity=".5"/>${fs.map(([k,dx,dy,z])=>place(k,x+dx,dy,z,0,!ids)).join('')}</g><path d="M${x},290H${x+14}Q${x+6},325 ${x+12},360H${x}ZM${x+70},290H${x+56}Q${x+64},325 ${x+58},360H${x+70}Z" fill="#B8453A"/><rect x="${x}" y="290" width="70" height="70" rx="4" fill="none" stroke="#5A2F22" stroke-width="5"/><rect x="${x-14}" y="288" width="11" height="74" fill="#5A2F22"/><rect x="${x+73}" y="288" width="11" height="74" fill="#5A2F22"/><rect x="${x-4}" y="360" width="78" height="10" fill="#5A3A2A"/>${FL([[x+8,362,PAL[0],9],[x+35,362,PAL[1],11],[x+62,362,PAL[3],9]])}`;
/* ---------- Extérieur : 5 calques de parallaxe ---------- */
function outside(o={}){
 const ids=!!o.ids,wk=o.walk?'wk':'',P=(d,s)=>PX(d,s,wk);
 let st='';for(let i=0;i<70;i++)st+=`<circle cx="${(-20+R(i)*1000)|0}" cy="${(R(i+99)*300)|0}" r="${(.6+R(i+7)*1.6).toFixed(1)}" fill="#FFF4DE" class="tw" style="animation-delay:${-i*.37}s;animation-duration:${2+R(i+3)*3}s"/>`;
 const sky=`<rect x="-40" y="-20" width="1040" height="580" fill="url(#gSky)"/>${st}<ellipse cx="300" cy="150" rx="150" ry="14" fill="#7A4EAB" opacity=".2" class="cl"/><ellipse cx="640" cy="200" rx="190" ry="16" fill="#7A4EAB" opacity=".16" class="cl" style="animation-delay:-14s"/><circle cx="820" cy="95" r="130" fill="url(#gHalo)" opacity=".5"/><circle cx="820" cy="95" r="38" fill="#FFF4DE"/><circle cx="808" cy="86" r="8" fill="#EADFC8"/><circle cx="832" cy="108" r="5" fill="#EADFC8"/><circle cx="826" cy="80" r="4" fill="#EADFC8"/><g class="ss"><path d="M0,0L60,-22" stroke="#FFF4DE" stroke-width="2" stroke-linecap="round"/></g>`;
 const far=`<path d="M-40,420Q150,330 320,400T620,380T1000,400V470H-40Z" fill="#1A2350"/>${PINES(22,425,1.2,'#1A2350',1)}<path d="M-40,435Q200,375 400,425T1000,415V470H-40Z" fill="#202B5C"/>${PINES(18,445,1,'#202B5C',5)}<circle cx="180" cy="408" r="2" fill="#FFC857" class="tw"/><circle cx="205" cy="412" r="2" fill="#FFC857" class="tw"/><circle cx="600" cy="398" r="2" fill="#FFC857" class="tw"/>`;
 /* mur du fond : sol, arbres, maison */
 let road='';for(let i=0;i<26;i++)road+=`<ellipse cx="${(i*83)%960}" cy="${436+(i*29)%34}" rx="${14+i%3*4}" ry="5" fill="#9A8FB5" opacity=".5"/>`;
 let roof='';for(const y of [140,165,190,215]){const hw=(y-110)*1.6825;roof+=`M${480-hw},${y}H${480+hw}`}
 let bulbs='';for(let j=0;j<=10;j++){const t=j/10,x=(1-t)*(1-t)*290+2*(1-t)*t*480+t*t*670,y=(1-t)*(1-t)*244+2*(1-t)*t*292+t*t*244;bulbs+=`<circle cx="${x}" cy="${y}" r="9" fill="url(#gHalo)"/><circle cx="${x}" cy="${y}" r="3" fill="${PAL[j%5]}" class="tw" style="animation-delay:${-j*.3}s"/>`}
 const mid=`<rect x="-40" y="420" width="1040" height="140" fill="url(#gGr)"/>
 <path d="M-40,430Q300,408 520,424T1000,418V478Q700,490 480,480T-40,486Z" fill="#4F4470"/>${road}
 <path d="M440,440H520L660,540H300Z" fill="#FFC857" opacity=".12"/><path d="M320,362H390L430,440H270Z M570,362H640L690,440H540Z" fill="#FFC857" opacity=".08"/>
 ${TREE(92,440,1.25,'#25513A','#4C9A63')}<path d="M120,330Q150,320 170,300" stroke="#3B2418" stroke-width="6" fill="none"/>${LAN(172,300)}${TREE(885,440,.95,'#25513A','#4C9A63')}
 <rect x="290" y="230" width="380" height="210" fill="#8A4F3A"/><path d="M290,300H670M290,370H670" stroke="#7A4333" stroke-width="2"/><rect x="290" y="405" width="380" height="35" fill="#6B5A62"/><rect x="284" y="230" width="10" height="210" fill="#5A2F22"/><rect x="666" y="230" width="10" height="210" fill="#5A2F22"/>
 <polygon points="268,236 480,110 692,236" fill="#4A2A3A"/><path d="${roof}" stroke="#3A1F2D" stroke-width="3" stroke-dasharray="16 5" fill="none"/><rect x="580" y="130" width="34" height="70" fill="#4A2A3A"/><circle cx="597" cy="120" r="9" fill="#fff" opacity=".2" class="sm"/><circle cx="597" cy="120" r="9" fill="#fff" opacity=".2" class="sm" style="animation-delay:-2s"/>
 <circle cx="480" cy="190" r="60" fill="url(#gHalo)" class="gw"/><circle cx="480" cy="190" r="16" fill="#FFC857"/><circle cx="480" cy="190" r="10" fill="#FFE9A0"/><path d="M480,174V206M464,190H496" stroke="#5A2F22" stroke-width="2.5"/>
 <path d="M290,244Q480,292 670,244" stroke="${D}" stroke-width="2" fill="none"/>${bulbs}
 ${WIN(320,[['mamie',35,336,.5]],ids)}${WIN(570,[['sara',19,336,.36],['karim',51,334,.4]],ids)}
 <path d="M440,440V380Q440,340 480,340Q520,340 520,380V440Z" fill="#5A2F22"/><circle cx="508" cy="395" r="4" fill="#FFC857"/><circle cx="480" cy="372" r="10" fill="none" stroke="#6FA85A" stroke-width="4"/><rect x="425" y="436" width="110" height="9" fill="#7A6A5A"/>${LAN(428,318)}${LAN(532,318)}
 ${[[480,455,40,10],[470,482,48,12],[492,512,56,14]].map(a=>`<ellipse cx="${a[0]}" cy="${a[1]}" rx="${a[2]}" ry="${a[3]}" fill="#B8B0A0" opacity=".85"/>`).join('')}`;
 let ffl='';for(let i=0;i<14;i++)ffl+=`<g transform="translate(${80+R(i+40)*800|0},${250+R(i+60)*220|0})"><g class="ffs" style="--tx:${(R(i)*80-40)|0}px;--ty:${(-20-R(i+9)*50)|0}px;animation-duration:${5+R(i+2)*5}s;animation-delay:${-i*.8}s"><circle r="9" fill="url(#gHalo)"/><circle r="2.3" fill="#FFF6B0"/></g></g>`;
 const near=[0,1,2,3,4,5,6].map(j=>`<rect x="${815+j*20}" y="398" width="10" height="44" fill="#C9B79A"/>`).join('')+`<rect x="810" y="410" width="150" height="6" fill="#C9B79A"/>`+[[262,448,28],[690,450,30],[130,455,24]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="#2F5A3A"/>`).join('')+[215,765].map(x=>`<rect x="${x-3}" y="365" width="6" height="80" fill="${D}"/>${LAN(x,342)}`).join('')+BED(110,9,468,1)+BED(700,9,468,4);
 let gr='';for(let i=0;i<46;i++){const x=-20+i*22+R(i)*10,h=26+R(i+5)*34;gr+=`<path d="M${x},560Q${x+R(i+9)*14-7},${560-h*.6} ${x+R(i+3)*24-12},${560-h}Q${x+4},${560-h*.5} ${x+7},560Z" fill="#0B0A22"/>`}
 const fg=gr+`<ellipse cx="-10" cy="540" rx="150" ry="70" fill="#0B0A22" transform="rotate(-12 -10 540)"/><ellipse cx="980" cy="545" rx="160" ry="70" fill="#0B0A22" transform="rotate(10 980 545)"/><path d="M-40,-20Q120,10 230,-20ZM-40,-20Q60,70 150,40Q90,60 -40,-10Z" fill="#0B0A22"/><ellipse cx="60" cy="30" rx="60" ry="16" fill="#0B0A22" transform="rotate(30 60 30)"/>`;
 return DEFS+P(3,sky)+P(8,far)+P(14,mid)+P(20,ffl)+P(24,near)+P(34,fg)}
/* ---------- Horloge ---------- */
let CX,CY,TM=1196;
function clock(cx,cy,r){CX=cx;CY=cy;let t='';for(let i=0;i<12;i++){const a=i*Math.PI/6;t+=`<line x1="${cx+Math.sin(a)*r*.82}" y1="${cy-Math.cos(a)*r*.82}" x2="${cx+Math.sin(a)*r*.92}" y2="${cy-Math.cos(a)*r*.92}" stroke="#7A4A2A" stroke-width="${r/16}" stroke-linecap="round"/>`}
 return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFF4DE" stroke="#F4B942" stroke-width="${r/7}"/>${t}<line id="hh" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-r*.5}" stroke="#3B2A1A" stroke-width="${r/10}" stroke-linecap="round"/><line id="mm" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-r*.75}" stroke="#D94A4A" stroke-width="${r/16}" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${r/14}" fill="#3B2A1A"/><text id="dg" x="${cx}" y="${cy+r*1.45}" text-anchor="middle" font-size="${r*.4}" font-weight="600" font-family="Fredoka,sans-serif" fill="#FFF4DE"></text>`}
function setT(tm){tm=(tm%1440+1440)%1440;const h=$('hh');if(!h)return;h.setAttribute('transform',`rotate(${tm/2} ${CX} ${CY})`);$('mm').setAttribute('transform',`rotate(${tm%60*6} ${CX} ${CY})`);$('dg').textContent=String(tm/60|0).padStart(2,'0')+':'+String(Math.floor(tm%60)).padStart(2,'0')}
/* ---------- Salle à manger ---------- */
function room(o={}){let w='',fl='';for(let i=0;i<14;i++)w+=`<rect x="${-40+i*80}" width="40" height="330" fill="#CF7436"/>`;
 for(let i=-8;i<=8;i++)fl+=`<path d="M${480+i*30},330L${480+i*130},540" stroke="#5A2F22" stroke-width="2"/>`;
 const lamp=x=>`<path d="M${x},0V50" stroke="${D}" stroke-width="3"/><path d="M${x-40},100L${x+40},100L${x+20},55H${x-20}Z" fill="#E8A33D"/><circle cx="${x}" cy="110" r="140" fill="url(#gHalo)" class="gw"/>`;
 const ph=[330,405,555,630].map((x,j)=>`<rect x="${x}" y="130" width="52" height="62" fill="#7A4A2A"/><rect x="${x+5}" y="135" width="42" height="52" fill="${['#9AD1D4','#F6C1C1','#C8E6A0','#F2D58A'][j]}"/><circle cx="${x+26}" cy="164" r="11" fill="#E8742A"/>`).join('');
 let bunt='';for(let j=0;j<=12;j++){const t=j/12,x=300+t*360,y=(1-t)*(1-t)*20+2*(1-t)*t*80+t*t*20;bunt+=`<path d="M${x-9},${y}L${x+9},${y}L${x},${y+22}Z" fill="${['#F4B942','#7A4EAB','#5FD3CE','#FF8A7A'][j%4]}"/>`}
 const back=`<rect x="-40" width="1040" height="540" fill="#6B3A2A"/><rect x="-40" width="1040" height="330" fill="#D9803F"/>${w}<rect x="-40" y="250" width="1040" height="80" fill="#5B3A7A"/><rect x="-40" y="246" width="1040" height="6" fill="#F4B942"/><rect x="-40" y="326" width="1040" height="8" fill="#8A3F2B"/><rect x="-40" y="334" width="1040" height="210" fill="#6A3A2A"/>${fl}<ellipse cx="480" cy="480" rx="400" ry="58" fill="#7A4EAB" opacity=".85"/><ellipse cx="480" cy="480" rx="370" ry="48" fill="none" stroke="#F4B942" stroke-width="3" opacity=".7"/>${ph}`;
 const mid=`${lamp(250)}${lamp(700)}<path d="M300,20Q480,140 660,20" stroke="${D}" stroke-width="2" fill="none"/>${bunt}<rect x="20" y="170" width="160" height="14" fill="#5A3A2A"/><rect x="30" y="184" width="140" height="146" fill="#8A7A70"/><rect x="55" y="215" width="90" height="115" fill="#2B1B1B"/><path d="M75,330Q70,280 95,255Q95,285 110,270Q125,295 125,330Z" fill="#FF8A2A" class="fl"/><path d="M90,330Q95,300 105,290Q115,305 112,330Z" fill="#FFD166"/><circle cx="100" cy="290" r="130" fill="url(#gHalo)" class="gw"/><rect x="820" y="60" width="90" height="280" rx="8" fill="#5A3A2A"/><rect x="835" y="190" width="60" height="130" rx="4" fill="#3B2418"/><path d="M865,200V285" stroke="#E8A33D" stroke-width="3"/><circle cx="865" cy="298" r="10" fill="#E8A33D"/>${clock(865,130,34)}`;
 const chairs=[330,480,700].map(x=>`<rect x="${x-38}" y="222" width="76" height="130" rx="16" fill="#7A3F3A"/><rect x="${x-30}" y="232" width="60" height="110" rx="12" fill="#8E4B44"/>`).join('');
 const front=`${chairs}${place('sara',330,240,1)}${place('mamie',480,228,1)}${place('karim',700,244,1)}<rect x="200" y="340" width="560" height="130" fill="#FFF4DE"/><rect x="200" y="440" width="560" height="12" fill="#F4B942"/><rect x="180" y="326" width="600" height="22" rx="8" fill="#7A4A2A"/><rect x="515" y="296" width="90" height="30" rx="6" fill="#F6A5B8"/><rect x="530" y="270" width="60" height="28" rx="6" fill="#FFF4DE"/>${[540,558,576].map(x=>`<rect x="${x}" y="252" width="5" height="18" fill="#6FC3E8"/><circle cx="${x+2.5}" cy="247" r="5" fill="#FFC857" class="fl"/>`).join('')}${o.sami?`<g class="${o.in?'in':''}">${place('sami',150,305,.95)}</g>`:''}`;
 return DEFS+`<g class="${o.in?'cam':o.zoom?'zc':''}">${PX(4,back)}${PX(9,mid)}${PX(16,front)}<rect id="dim" x="-300" y="-300" width="1600" height="1100" fill="#0A0820" opacity="0" style="transition:opacity 1.5s"/><circle id="gl" class="gl" cx="480" cy="300" r="70" fill="url(#gHalo)"/></g>`}
function loop(){let rays='';for(let i=0;i<24;i++)rays+=`<path d="M480,240L${480+Math.cos(i*Math.PI/12)*800},${240+Math.sin(i*Math.PI/12)*800}" stroke="#FFDF6B" stroke-opacity=".07" stroke-width="24"/>`;
 return DEFS+`<rect width="960" height="540" fill="#1A1038"/><g class="rg" style="animation-duration:70s;animation-direction:reverse">${rays}</g>`+[190,250,310].map((r,i)=>`<g class="rg" style="animation-duration:${6+i*3}s;animation-direction:${i%2?'normal':'reverse'}"><circle cx="480" cy="240" r="${r}" fill="none" stroke="#F4B942" stroke-width="3" stroke-dasharray="${12+i*8} 18" opacity=".6"/><circle cx="${480+r}" cy="240" r="7" fill="#FFDF6B"/></g>`).join('')+clock(480,225,120)}
/* ---------- Audio : Howler fournit le contexte, tout est synthétisé (aucun fichier à héberger) ---------- */
let AC,M,wg,fg,padG,pf,pad=[],mute=false,mode='w',beat=0,tickEvery=0,tc=0,STEP=false,AMB={w:0,b:0,f:0};
const CH=[[220,262,330,440],[175,220,262,349],[196,262,330,392],[196,247,294,392]],PV={Sami:520,Sara:700,Karim:360,Mamie:290};
function note(f,d=1.8,v=.1,ty='triangle',dest){if(!AC||mute)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(dest||M);o.start(t);o.stop(t+d)}
let MB,BIPS=false;const mnote=(f,d,v,ty)=>{if(window.MUS&&MUS.on())return;note(f,d,v,ty,MB)},duck=on=>{if(window.MUS)MUS.duck(on);if(MB)MB.gain.setTargetAtTime(SG?0:on?.75:1.4,AC.currentTime,.15);if(SG)SG.volume(on?.2:.45)};
const MEL=[660,0,880,0,784,660,0,0, 698,0,880,0,784,698,0,0, 784,0,1047,0,880,784,0,0, 784,0,988,0,880,784,587,0];
function sweep(){if(!AC||mute)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(1400,t);o.frequency.exponentialRampToValueAtTime(70,t+3.6);g.gain.setValueAtTime(.05,t);g.gain.linearRampToValueAtTime(0,t+3.8);o.connect(g).connect(M);o.start(t);o.stop(t+3.8)}
function chirp(){if(!AC||mute)return;const f=2200+Math.random()*1400,n=2+(Math.random()*3|0);for(let j=0;j<n;j++){const t=AC.currentTime+j*.11,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.35,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.03,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+.09);o.connect(g).connect(M);o.start(t);o.stop(t+.1)}}
function crackle(){if(!AC||mute)return;const t=AC.currentTime,s=AC.createBufferSource();s.buffer=NB;const h=AC.createBiquadFilter();h.type='highpass';h.frequency.value=2500+Math.random()*2000;const g=AC.createGain();g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0005,t+.04);s.connect(h).connect(g).connect(M);s.start(t,Math.random());s.stop(t+.05)}
let NB;
function padMix(){if(!padG)return;const t=AC.currentTime,w=mode=='w';padG.gain.setTargetAtTime(mute||(window.MUS&&MUS.on())?0:w?.03:.014,t,.8);pf.frequency.setTargetAtTime(w?1100:380,t,.8);pad.forEach((o,j)=>o.detune.setTargetAtTime(w?(j?6:-6):(j?22:-22),t,.8))}
function amb(w,b,f){AMB={w,b,f};if(AC){const t=AC.currentTime;wg.gain.setTargetAtTime(w,t,.6);fg.gain.setTargetAtTime(f?.07:0,t,.6)}}
function audio(){const H=window.Howler;if(H){try{H.autoSuspend=false;H.volume(1);AC=H.ctx}catch(e){}}
 if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();AC.resume();
 M=AC.createGain();M.gain.value=mute?0:1;M.connect(AC.destination);MB=AC.createGain();MB.gain.value=1.4;MB.connect(M);
 NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;
 const n=AC.createBufferSource();n.buffer=NB;n.loop=true;
 const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=450;f.Q.value=.6;wg=AC.createGain();wg.gain.value=0;n.connect(f).connect(wg).connect(M);
 const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.13;lg.gain.value=.015;lfo.connect(lg).connect(wg.gain);lfo.start();
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=280;fg=AC.createGain();fg.gain.value=0;n.connect(lp).connect(fg).connect(M);n.start();
 pf=AC.createBiquadFilter();pf.type='lowpass';pf.frequency.value=1100;padG=AC.createGain();padG.gain.value=0;
 pad=[0,1].map(j=>{const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=110;o.connect(pf);o.start();return o});pf.connect(padG).connect(MB);
 setInterval(()=>{const c=CH[beat>>3&3];
  if(beat%8==0){pad[0].frequency.setTargetAtTime(c[0]/2,AC.currentTime,.7);pad[1].frequency.setTargetAtTime(c[2]/2,AC.currentTime,.7);padMix()}
  if(mode=='w'){mnote(c[beat%4],1.8,.1);if(beat%4==0)mnote(c[0]/2,2.4,.07,'sine');const m=MEL[beat%32];if(m)mnote(m,1.3,.055,'triangle')}
  else if(beat%2==0)mnote(c[3-beat%4]/2*(beat%4?1.0595:1),2,.07,'sine');
  if(beat%8==0)c.slice(0,3).forEach(f=>{mnote(f/2,3.6,.035,'sine');mnote(f,3.6,.018,'triangle')});beat++},420);
 setInterval(()=>{tc++;if(tickEvery&&tc%tickEvery==0)note(tc%8<4?1500:1100,.04,mode=='m'?.05:.025,'square');if(STEP&&tc%2==0)note(80,.12,.12,'sine');
  if(AMB.b&&Math.random()<.06)chirp();if(AMB.f&&Math.random()<.4)crackle()},250);
 amb(AMB.w,AMB.b,AMB.f);padMix();if(window.VOX)VOX.init(AC,M);if(window.MUS)MUS.init(AC,M);song('menu')}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
/* ---------- Musique chantée (fichiers dans /musique, voir GUIDE.md) ---------- */
let SG=null,SGK=null,lyT;const BAD=new Set(),LYR={"musique/menu": [[0.0, "Un dîner, une famille, un gâteau qui attend"], [9.14, "Une montre qui tourne, le temps qui se répète"], [18.29, "Viens, Sami, on va tout recommencer"], [27.43, "Pour enfin, enfin, le couper"]], "musique/arrivee": [[0.0, "Je cours, je cours, les lanternes brillent"], [8.14, "Mamie m’attend, l’odeur de cannelle"], [16.27, "J’suis en retard mais j’garde le sourire"], [24.41, "Ce soir c’est fête, rien ne peut m’retenir"]], "musique/fenetre": [[0.0, "Où est le gâteau ? Chut, je le protège !"], [8.57, "Tu penses qu’à manger, page douze du cahier"], [17.14, "Tout le monde est là, on se chamaille, on s’adore"], [25.71, "Une famille, c’est un joyeux désordre"]], "musique/diner": [[0.0, "Autour de la table, on se retrouve"], [11.43, "Les rires, les cris, les histoires qui roulent"], [22.86, "Mamie sourit, la montre brille"], [34.29, "Ce soir tout le monde est là"]], "musique/boucle": [[0.0, "Encore le même soir, encore la même porte"], [9.6, "Le temps tourne en rond, qui l’arrêtera ?"], [19.2, "Comprendre les siens, c’est la clé"], [28.8, "Et la boucle se brisera"]]},
SONGS={menu:'musique/menu',walk:'musique/arrivee',win:'musique/fenetre',room:'musique/diner',enter:'musique/diner',clk:'musique/boucle',loop:'musique/boucle',back:'musique/boucle',victory:'musique/fenetre',suspense:'musique/boucle'};
function songStop(){clearInterval(lyT);$('lyr').textContent='';SGK=null;if(SG){const o=SG;SG=null;try{o.fade(o.volume(),0,500)}catch(e){}setTimeout(()=>{o.stop();o.unload()},550)}duck(false)}
const USE_SUNG_FILES=true,MUSMAP={menu:'maison',walk:'maison',win:'maison',room:'diner',enter:'diner',clk:'suspense',loop:'boucle',back:'boucle',victory:'victoire',suspense:'suspense'};
function song(k){if(!USE_SUNG_FILES){const n=MUSMAP[k];if(n&&window.MUS)MUS.play(n);padMix();return}const f=SONGS[k];if(!f||f===SGK)return;songStop();SGK=f;if(!window.Howl||BAD.has(f))return;
 const h=new Howl({src:[f+'.mp3',f+'.ogg'],loop:true,volume:0,html5:true,mute:mute,onloaderror:()=>{BAD.add(f);if(SG===h){SG=null;duck(false)}},onplayerror:()=>{if(SG===h)setTimeout(()=>{try{h.play()}catch(e){}},350)}});
 SG=h;h.play();h.fade(0,.45,450);duck(false);
 if(LYR[f])lyT=setInterval(()=>{const t=h.seek();let x='';for(const[a,b]of LYR[f])if(t>=a)x=b;if($('lyr').textContent!=x)$('lyr').textContent=x},200)}
/* ---------- Narration (8 scènes) ---------- */
const S=[
{id:'intro_01',k:'walk',w:'N',t:'Il était une fois une famille de renards. Ce soir-là, Mamie Renarde fêtait ses quatre-vingt-dix ans. Le dîner, c’était à vingt heures. Pile.',hold:300,cap:'19 h 56 · Chez les Renard'},
{id:'intro_02',k:'walk',w:'Sami',t:'Oh là là… dix-neuf heures cinquante-six ! Mamie va me tuer.',hold:300},
{id:'intro_03',k:'walk',w:'Sami',t:'Allez, courage. Les lanternes sont allumées, ça sent la cannelle… j’ai peut-être encore une chance.',hold:900},
{id:'intro_04',k:'win',w:'Karim',t:'Alors, il est prêt, ce gâteau ? Dis-moi qu’il est prêt !'},
{id:'intro_05',k:'win',w:'Sara',t:'Karim, c’est la troisième fois en cinq minutes.'},
{id:'intro_06',k:'win',w:'Karim',t:'Un gâteau tout seul, c’est un gâteau en danger. Moi, je le surveille, c’est tout.'},
{id:'intro_07',k:'win',w:'Sara',t:'Hmm. Je note. Page douze : « Karim, très constant dans l’effort. »'},
{id:'intro_08',k:'win',w:'Karim',t:'Hé ! C’est un compliment, ça ?',hold:500},
{id:'intro_09',k:'win',w:'Mamie',t:'Doucement, mes petits. On attend Sami. Une famille, ça mange ensemble.',hold:700},
{id:'intro_10',k:'room',w:'Mamie',t:'Alors ? On est tous là ?',cap:'La salle à manger'},
{id:'intro_11',k:'room',w:'Sara',t:'Presque. Il manque Sami. Il arrive toujours cinq minutes avant la fin du monde, celui-là.'},
{id:'intro_12',k:'enter',w:'Sami',t:'Me voilà, me voilà ! Pas de panique !'},
{id:'intro_13',k:'enter',w:'Karim',t:'Sami ! Assieds-toi vite, le gâteau commence à me regarder bizarrement.'},
{id:'intro_14',k:'enter',w:'N',t:'Karim éclate de rire. Sara relève le nez de son carnet.',fx:'laugh',hold:500},
{id:'intro_15',k:'enter',w:'Sami',t:'Désolé… je suis passé par le chemin des lanternes. Il y avait plein de lucioles, vous auriez dû voir ça.'},
{id:'intro_16',k:'enter',w:'Mamie',t:'Ce n’est pas grave, mon grand. Tu arrives juste à temps.'},
{id:'intro_17',k:'enter',w:'N',t:'Sur la poitrine de Mamie, la vieille montre se met à briller…',fx:'glow',hold:1000},
{id:'intro_18',k:'enter',w:'Sara',t:'Vous avez vu ? Elle brille. Et elle tourne beaucoup trop vite.'},
{id:'intro_19',k:'enter',w:'Sami',t:'Quoi ? Vu quoi ?'},
{id:'intro_20',k:'enter',w:'Mamie',t:'Oh… déjà ? Je croyais avoir encore un peu de temps.'},
{id:'intro_21',k:'clk',w:'N',t:'Tic… tac… tic… Vingt heures.',fx:'tic',hold:1400,cap:'20 : 00'},
{id:'intro_22',k:'loop',w:'N',t:'BOUM !',auto:1500,cap:'Le temps se rembobine…'},
{id:'intro_23',k:'loop',w:'Mamie',t:'Alors… on est… tous là… ?',d:1,auto:3600},
{id:'intro_24',k:'back',w:'Sami',t:'…Hein ?',cap:'Dehors. De nouveau.'},
{id:'intro_25',k:'back',w:'Sami',t:'Attends. Je viens d’arriver, là.'},
{id:'intro_26',k:'back',w:'Sami',t:'Les lanternes, la porte, la cannelle… tout recommence.',hold:500},
{id:'intro_27',k:'back',w:'N',t:'Le dîner ne finira jamais. Sauf si Sami comprend enfin sa famille.',hold:900}];
let i=-1,cur='',tw,au,busy=false,ck,raf,kb;
function fit(){$('sv').setAttribute('viewBox',innerHeight>innerWidth?'200 0 620 540':'0 0 960 540')}
function draw(k){
 clearInterval(ck);cancelAnimationFrame(raf);$('flash').style.animation='';let h='';
 const OUTK=['walk','win','back'].includes(k),RM_=['room','enter','clk'].includes(k);
 amb(OUTK?.05:RM_?.012:0,OUTK,RM_);mode='w';tickEvery=RM_?4:0;STEP=false;padMix();
 if(k=='walk'){h=outside({walk:1,ids:1})+`<g class="walk">${place('sami',330,310,.8,1)}</g>`;STEP=true;setTimeout(()=>STEP=false,3600)}
 if(k=='win')h=`<g class="zm">${outside({ids:1})}</g>`;
 if(k=='back')h=outside({ids:1})+`<g class="appear">${place('sami',330,310,.8)}</g><text class="q" x="330" y="232" text-anchor="middle">?!</text>`;
 if(k=='room'||k=='enter'){$('sv').innerHTML=room({sami:k=='enter',in:k=='enter'});setT(TM);ck=setInterval(()=>{if(TM<1199)setT(++TM)},1300);if(k=='enter'){STEP=true;setTimeout(()=>STEP=false,1600)}return}
 if(k=='clk'){$('sv').innerHTML=room({sami:1,zoom:1});$('dim').style.opacity=.4;$('gl').classList.add('on');setT(TM=1198);ck=setInterval(()=>{if(TM<1200)setT(++TM)},900);return}
 if(k=='loop'){$('sv').innerHTML=loop();mode='m';tickEvery=1;padMix();sweep();note(55,1.6,.3,'sine');if(window.VOX)VOX.sfx('boom');$('flash').style.animation='fa 2s ease-out';const t0=performance.now();(function f(n){setT(1200-(n-t0)/1000*110);raf=requestAnimationFrame(f)})(t0);return}
 $('sv').innerHTML=h}
let AUTO=true,TYPED=false,SPDONE=true,au2,T0=0;
function autoAdv(){clearTimeout(au2);const s=S[i];if(!AUTO||!TYPED||!s||s.auto||$('box').classList.contains('hid'))return;
 if(!SPDONE&&Date.now()-T0<15000){au2=setTimeout(autoAdv,250);return}
 au2=setTimeout(()=>{if(AUTO&&!busy)next()},Math.round((s.hold||650)*.6))}
function done(){TYPED=true;busy=false;document.querySelectorAll('.talk,.speak').forEach(e=>e.classList.remove('talk','speak'));$('pt').classList.remove('speak');$('nx').style.opacity=AUTO?0:1;autoAdv()}
function show(){const s=S[i];
 if(s.k!=cur){cur=s.k;draw(s.k);song(s.k);$('sv').animate([{opacity:0,filter:'blur(10px) brightness(.4)'},{opacity:1,filter:'blur(0) brightness(1)'}],{duration:520,easing:'ease-out'});
  if(kb)kb.cancel();kb=$('sv').animate([{transform:'scale(1.04)'},{transform:'scale(1.11)'}],{duration:16000,easing:'ease-out',fill:'forwards'})}
 if(s.cap){const c=$('cap');c.textContent=s.cap;c.classList.remove('on');void c.offsetWidth;c.classList.add('on')}
 if(s.fx=='glow'){if(window.VOX)VOX.sfx('glow');$('dim').style.opacity=.35;$('gl').classList.add('on');mode='m';padMix()}
 if(s.fx=='tic'){mode='m';tickEvery=2;padMix()}
 if(s.fx=='laugh'&&window.VOX){VOX.react('Karim','laugh',.15);VOX.react('Sara','chuckle',.7)}
 document.querySelectorAll('.talk,.speak').forEach(e=>e.classList.remove('talk','speak'));
 const c=$('c_'+s.w.toLowerCase());if(c)c.classList.add('talk','speak');
 const col=COL[s.w],b=$('box');b.style.setProperty('--c',col);
 $('pt').innerHTML=s.w=='N'?WATCH:fox(s.w.toLowerCase());
 $('who').textContent=s.w=='N'?'Narrateur':s.w;
 const cl=$('col');cl.style.animation='none';void cl.offsetWidth;cl.style.animation='';
 $('pg').firstElementChild.style.width=(i+1)/S.length*100+'%';$('nx').style.opacity=0;
 TYPED=false;T0=Date.now();const LEAD=speakLine(s)||0;let n=0;busy=true;$('pt').classList.toggle('speak',s.w!='N');clearTimeout(tw);$('txt').textContent='';
 tw=setTimeout(function step(){const ch=s.t[n];n++;$('txt').textContent=s.t.slice(0,n);
  if(/\S/.test(ch)&&n%2)blip(s.w,s.d);
  if(n>=s.t.length){done();return}tw=setTimeout(step,/[,.…?!]/.test(ch)?(SPEAKING?SP*2.2:130):(SPEAKING?SP:24))},LEAD);
 clearTimeout(au);if(s.auto)au=setTimeout(next,s.auto)}
function next(){
 clearTimeout(au2);
 if(busy){clearTimeout(tw);$('txt').textContent=S[i].t;done();return}
 clearTimeout(au);
 if(i>=S.length-1){titleCard();return}
 i++;show()}
/* ---------- Écrans ---------- */
const IC={play:'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',grid:'<svg viewBox="0 0 24 24"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" fill="currentColor"/></svg>',lock:'<svg viewBox="0 0 24 24"><path d="M7 10V8a5 5 0 0110 0v2h1v10H6V10zm2 0h6V8a3 3 0 00-6 0z" fill="currentColor"/></svg>',star:'<svg viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" fill="currentColor"/></svg>'};
const ART=[
 `<rect width="200" height="120" fill="#1C1B42"/><circle cx="165" cy="24" r="11" fill="#FFF4DE"/><path d="M0,88Q60,70 120,84T200,80V120H0Z" fill="#16204A"/><rect x="118" y="52" width="52" height="40" fill="#8A4F3A"/><polygon points="112,54 144,28 176,54" fill="#4A2A3A"/><rect x="126" y="62" width="12" height="12" fill="#FFC857"/><rect x="150" y="62" width="12" height="12" fill="#FFC857"/><path d="M20,120L132,92H146L190,120Z" fill="#4F4470"/><ellipse cx="90" cy="108" rx="12" ry="3" fill="#9A8FB5"/><ellipse cx="118" cy="100" rx="9" ry="2.5" fill="#9A8FB5"/><circle cx="36" cy="82" r="3" fill="#FFDF6B"/><circle cx="36" cy="82" r="14" fill="#FFDF6B" opacity=".25"/><circle cx="60" cy="60" r="2" fill="#FFF6B0"/><circle cx="88" cy="48" r="2" fill="#FFF6B0"/>`,
 `<rect width="200" height="120" fill="#2B2155"/><ellipse cx="100" cy="100" rx="70" ry="10" fill="#E8E0F0"/><rect x="48" y="70" width="104" height="28" rx="8" fill="#F6A5B8"/><rect x="62" y="46" width="76" height="26" rx="8" fill="#FFF4DE"/><rect x="76" y="26" width="48" height="22" rx="8" fill="#7A4EAB"/><path d="M48,80Q60,90 72,80T96,80T120,80T152,80" stroke="#FFF4DE" stroke-width="3" fill="none"/><path d="M90,26V14M100,26V12M110,26V14" stroke="#6FC3E8" stroke-width="3"/><circle cx="90" cy="10" r="4" fill="#FFDF6B"/><circle cx="100" cy="8" r="4" fill="#FFDF6B"/><circle cx="110" cy="10" r="4" fill="#FFDF6B"/>`,
 `<rect width="200" height="120" fill="#4A2A3A"/><rect x="10" y="38" width="180" height="6" fill="#7A4A2A"/><rect x="10" y="84" width="180" height="6" fill="#7A4A2A"/>`+[24,66,108,150].map((x,j)=>`<rect x="${x}" y="8" width="26" height="30" rx="6" fill="#9AD1D4" opacity=".55"/><circle cx="${x+13}" cy="24" r="3" fill="#FFDF6B"/><circle cx="${x+13}" cy="24" r="12" fill="#FFDF6B" opacity=".3"/><rect x="${x}" y="54" width="26" height="30" rx="6" fill="#C8E6A0" opacity=".5"/><circle cx="${x+9}" cy="70" r="2.5" fill="#FFF6B0"/><circle cx="${x+18}" cy="64" r="2.5" fill="#FFF6B0"/>`).join('')+`<rect x="30" y="98" width="140" height="14" rx="4" fill="#E8A33D" opacity=".5"/>`,
 `<rect width="200" height="120" fill="#1C1B42"/><polygon points="0,0 70,30 70,90 0,120" fill="#2B2155"/><polygon points="200,0 130,30 130,90 200,120" fill="#2B2155"/><polygon points="70,30 130,30 130,90 70,90" fill="#12122A"/><polygon points="0,120 70,90 130,90 200,120" fill="#4F4470"/><rect x="88" y="44" width="24" height="46" rx="12" fill="#FFC857"/><rect x="88" y="44" width="24" height="46" rx="12" fill="#FFDF6B" opacity=".4"/><circle cx="100" cy="68" r="34" fill="#FFDF6B" opacity=".18"/>`,
 `<rect width="200" height="120" fill="#2B2155"/><rect x="62" y="14" width="76" height="92" rx="5" fill="#FFF4DE" transform="rotate(-4 100 60)"/><path d="M74,34H126M74,48H118M74,62H122M74,76H104" stroke="#B8A58A" stroke-width="3" stroke-linecap="round" transform="rotate(-4 100 60)"/><circle cx="40" cy="92" r="14" fill="#F4B942"/><circle cx="40" cy="92" r="9" fill="#FFDF6B"/><circle cx="162" cy="80" r="14" fill="#F4B942"/><circle cx="162" cy="80" r="9" fill="#FFDF6B"/>`];
const RMN=[['Le chemin vers le gâteau','Suis les lanternes jusqu’à la maison.'],['Le gros gâteau','Il est trop grand pour la table.'],['Les bocaux de Mamie','Chaque luciole garde un souvenir.'],['Le couloir étroit','On ne passe qu’un à la fois.'],['L’addition','Qui a déjà dîné ici ?']];
$('rooms').innerHTML=RMN.map((r,j)=>`<div class="card${j?' lk':''}" style="--i:${j}" data-j="${j}" tabindex="0" role="button"><svg class="art" viewBox="0 0 200 120" aria-hidden="true">${ART[j]}</svg><div class="meta"><span class="no">${j+1}</span>${j?`<span class="lki">${IC.lock}</span>`:''}<b>${r[0]}</b><small>${r[1]}</small><span class="st">${j?'<em>Bientôt</em>':`<span style="opacity:.35;display:flex">${IC.star.repeat(3)}</span><em>À jouer</em>`}</span></div></div>`).join('');
const toast=t=>{const m=$('msg');m.textContent=t};
$('rooms').onclick=e=>{const c=e.target.closest('.card');if(!c)return;if(window.NIVEAUX)NIVEAUX.start(+c.dataset.j);else toast('Cette salle arrive à la prochaine étape.')};
$('rooms').onkeydown=e=>{if(e.key=='Enter')$('rooms').onclick(e)};
$('rooms').addEventListener('pointermove',e=>{const c=e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*10+'deg');c.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*10+'deg')});
$('rooms').addEventListener('pointerout',e=>{const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget)){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
function flies(el,n,sx,sy){for(let j=0;j<n;j++){const d=document.createElement('div');d.className='ff';d.style.cssText=`left:${(j*sx)%96}%;top:${(j*sy)%80}%;animation-delay:${-j*.6}s;animation-duration:${5+j%4}s`;el.appendChild(d)}}
flies($('fx'),16,53,37);flies($('vic'),18,47,29);
function confetti(){const v=$('vic');v.querySelectorAll('.cf').forEach(e=>e.remove());const C=['#F4B942','#FF8A7A','#5FD3CE','#D2A8F0','#FFF4DE'];
 for(let j=0;j<46;j++){const d=document.createElement('i');d.className='cf';d.style.cssText=`left:${Math.random()*100}%;background:${C[j%5]};--dx:${(Math.random()-.5)*180}px;--rt:${Math.random()*720}deg;animation-duration:${3+Math.random()*3}s;animation-delay:${Math.random()*1.2}s`;v.appendChild(d)}}
$('go').innerHTML=IC.play+' Jouer';$('rm').innerHTML=IC.grid+' Salles';
$('ts').innerHTML=outside()+place('sami',330,310,.8,1,1);$('vf').innerHTML=fox('sami');fit();addEventListener('resize',fit);
const hideAll=()=>['title','end','vic','card','box','ctl','voices'].forEach(x=>$(x).classList.add('hid'));
$('rm').onclick=()=>{$('title').classList.add('hid');$('end').classList.remove('hid')};
$('bk').onclick=()=>{$('end').classList.add('hid');$('title').classList.remove('hid')};
$('vp').onclick=()=>{if(window.VICTOIRE)VICTOIRE.show({preview:1});else{$('end').classList.add('hid');$('vic').classList.remove('hid')}};
if(!window.VICTOIRE)$('vr').onclick=$('vn').onclick=()=>{$('vic').classList.add('hid');$('end').classList.remove('hid');song('menu')};
$('fs').onclick=()=>{const d=document.documentElement;document.fullscreenElement?document.exitFullscreen():d.requestFullscreen&&d.requestFullscreen().catch(()=>{})};
/* Parallaxe : souris / doigt / gyroscope */
const rs=document.documentElement.style;
addEventListener('pointermove',e=>{rs.setProperty('--px',e.clientX/innerWidth-.5);rs.setProperty('--py',e.clientY/innerHeight-.5)});
addEventListener('deviceorientation',e=>{if(e.gamma==null)return;rs.setProperty('--px',Math.max(-.5,Math.min(.5,e.gamma/60)));rs.setProperty('--py',Math.max(-.5,Math.min(.5,(e.beta-45)/90)))});
/* Sons d'interface */
document.addEventListener('pointerover',e=>{if(e.target.closest&&e.target.closest('button,.card'))note(660,.08,.03,'sine')});
document.addEventListener('click',e=>{if(e.target.closest('button,.card'))note(880,.14,.05,'sine')});
/* Carton-titre (scène 8) puis salles */
const letters=s=>[...s].map((c,j)=>c==' '?'<span class="sp"> </span>':`<span style="animation-delay:${.5+j*.05}s">${c}</span>`).join('');
function titleCard(){song('menu');stopSpeak();clearTimeout(au2);clearTimeout(au);clearTimeout(tw);$('box').classList.add('hid');$('ctl').classList.add('hid');$('ct').innerHTML=letters('LE DÎNER')+'<small>'+letters('QUI NE FINIT JAMAIS')+'</small>';$('card').classList.remove('hid');
 CH[0].forEach((f,j)=>setTimeout(()=>note(f,3,.08),j*140));au=setTimeout(fin,6500)}
$('card').onclick=()=>fin();
function fin(){song('menu');stopSpeak();clearTimeout(au2);clearInterval(ck);cancelAnimationFrame(raf);clearTimeout(tw);clearTimeout(au);STEP=false;tickEvery=0;mode='w';amb(.04,true,false);padMix();
 hideAll();$('end').classList.remove('hid');if(window.PROG){PROG.data.seen['1']=true;PROG.unlock(2);PROG.save();}if(window.NIVEAUX)NIVEAUX.render();$('stage').classList.remove('cine');cur='';if(kb)kb.cancel();$('sv').innerHTML=outside();toast('Pour briser la boucle, Sami devra comprendre sa famille.')}
function start(){i=-1;cur='';TM=1196;hideAll();$('box').classList.remove('hid');$('ctl').classList.remove('hid');$('flash').style.animation='';$('stage').classList.add('cine');if(!AC)audio();else AC.resume();next()}
$('go').onclick=start;$('re').onclick=start;$('box').onclick=next;$('sk').onclick=fin;
function setMute(){mute=!mute;if(mute)stopSpeak();if(SG)SG.mute(mute);if(M)M.gain.setTargetAtTime(mute?0:1,AC.currentTime,.05);padMix();$('mu').textContent='Son : '+(mute?'non':'oui');$('mt').textContent=mute?'🔇 Son : non':'🔊 Son : oui'}
$('mt').textContent='🔊 Son : oui';$('mu').onclick=$('mt').onclick=setMute;
/* ---------- Voix : un caractère sonore par personnage ---------- */
const PRE={clair:['Clair (espiègle)','square',520,.05,.08,.25],perle:['Perle (vive)','sine',700,.08,.12,.2],rond:['Rond (gourmand)','triangle',360,.09,.1,.3],tremble:['Tremblante (douce)','sawtooth',290,.035,.12,.15],conte:['Conte (narrateur)','sine',230,.07,.18,.1],bulle:['Bulle (aiguë)','sine',900,.06,.07,.5],grave:['Grave (rugueux)','sawtooth',150,.035,.1,.2],robot:['Robot','square',260,.04,.06,0]};
const VDEF={Sami:{p:'vraie',t:1},Sara:{p:'vraie',t:1},Karim:{p:'vraie',t:1},Mamie:{p:'vraie',t:1},N:{p:'vraie',t:1}};
/* Caractère de chaque voix réelle : hauteur (t), débit (r), genre (g) + bip de secours si aucune voix n'existe */
const TUNE={Sami:{t:1.06,r:1.35,g:'m'},Sara:{t:1.1,r:1.4,g:'f'},Karim:{t:.92,r:1.3,g:'m'},Mamie:{t:.96,r:1.15,g:'f'},N:{t:.98,r:1.2,g:'m'}},FB={Sami:'clair',Sara:'perle',Karim:'rond',Mamie:'tremble',N:'conte'};
const VN={Sami:'Sami',Sara:'Sara',Karim:'Karim',Mamie:'Mamie',N:'Narrateur'},SAMPLE=new Proxy({},{get:(o,k)=>window.LEX?LEX.say(k,'sample'):'Salut !'});
let VS=JSON.parse(JSON.stringify(VDEF));try{const sv=JSON.parse(localStorage.getItem('dv4')||'null');if(sv)for(const k in VDEF)if(sv[k])VS[k]=sv[k]}catch(e){}
if(window.VOIXOFF)VOIXOFF.shouldReact=k=>((VS[k]||VDEF[k]).p=='vraie');
const saveV=()=>{try{localStorage.setItem('dv4',JSON.stringify(VS))}catch(e){}};
const TTS='speechSynthesis' in window;
function blip(w,slow){const v=VS[w]||VDEF[w];if(v.p=='vraie')return;const pk=(v.p=='auto'||v.p.startsWith('tts:'))?FB[w]:v.p;if(SPEAKING&&!BIPS)return;const P=PRE[pk]||PRE.clair,g=SPEAKING?.5:1,f=P[2]*v.t*(1+Math.random()*P[5])*(slow?(Math.random()<.5?.5:.62):1);
 note(f,P[4],P[3]*g,slow?'sawtooth':P[1]);if(pk=='tremble')note(f*1.015,P[4],P[3]*.7*g,'sawtooth')}
let SPEAKING=false,SP=40,HW,GV=1.0;const HAS={};try{GV=+localStorage.getItem('dvs')||1}catch(e){}
const MALE=/henri|paul|claude|thomas|antoine|nicolas|male|homme|jean|mathieu|remy|rémy|guillaume|bruno|alain|fabrice|lucas|maxime/i,NAT=/natural|neural|online|premium|enhanced|siri|google/i,frVoices=()=>TTS?speechSynthesis.getVoices().filter(x=>/^fr/i.test(x.lang)):[];
function voiceFor(k){const v=VS[k];const all=frVoices();if(v.p.startsWith('tts:'))return all.find(x=>x.voiceURI==v.p.slice(4))||null;
 if(!all.length)return null;const rank=a=>a.slice().sort((x,y)=>(NAT.test(y.name)-NAT.test(x.name))||((/fr-FR/i.test(y.lang))-(/fr-FR/i.test(x.lang))));
 const m=rank(all.filter(x=>MALE.test(x.name))),f=rank(all.filter(x=>!MALE.test(x.name))),pool=(TUNE[k].g=='m'?m:f),p=pool.length?pool:rank(all);
 const same=Object.keys(TUNE).filter(z=>TUNE[z].g==TUNE[k].g);return p[same.indexOf(k)%p.length]}
function sayText(txt,k,slow){if(!TTS)return false;const u=new SpeechSynthesisUtterance(txt),vo=voiceFor(k);if(vo){u.voice=vo;u.lang=vo.lang}else u.lang='fr-FR';
 u.pitch=Math.max(.1,Math.min(2,TUNE[k].t*VS[k].t));u.rate=Math.min(2,TUNE[k].r*GV*(slow?.7:1));SP=Math.round(50/u.rate);SPDONE=false;duck(true);u.onend=u.onerror=()=>{SPDONE=true;duck(false);autoAdv()};speechSynthesis.speak(u);return true}
let SPT;
function stopSpeak(){duck(false);clearTimeout(SPT);if(TTS)speechSynthesis.cancel();if(window.VOX)VOX.stop(true);if(window.VOIXOFF)VOIXOFF.stop();if(HW){try{HW.stop();HW.unload()}catch(e){}HW=null}}
/* Voix cartoon synthétisée : renvoie le délai (ms) avant que le texte démarre (réaction d'attaque) */
function cartoon(s,k,v){if(!window.VOX||!VOX.ready())return 0;
 const r=VOX.speak(s,k,{rate:GV,slow:!!s.d,pitch:v.t});SPEAKING=true;SP=r.sp;SPDONE=false;duck(true);
 clearTimeout(SPT);SPT=setTimeout(()=>{SPDONE=true;duck(false);autoAdv()},r.dur*1000+150);return r.lead}
function speakLine(s){stopSpeak();SPEAKING=false;SPDONE=true;if(mute)return 0;const k=s.w,v=VS[k]||VDEF[k],cart=()=>{if(TTS){SPEAKING=sayText(s.t,k,s.d);return 0}return cartoon(s,k,v)};
 if(v.p=='vraie'){const real=()=>{if(!window.VOIXOFF||!VOIXOFF.has(s.id))return false;SPEAKING=true;SPDONE=false;duck(true);const d=VOIXOFF.dur(s.id)/GV;SP=Math.max(14,Math.min(80,d*1000/Math.max(8,s.t.length+2*((s.t.match(/[,.;:!?…]/g)||[]).length))));VOIXOFF.say(s.id,{rate:GV,onend:()=>{SPDONE=true;duck(false);autoAdv()},onerror:()=>{SPEAKING=false;SPDONE=true;duck(false);cart()}});return true};if(real())return 0;return cart()}
 if(v.p=='cartoon')return cartoon(s,k,v);
 if(v.p!='rec')return(v.p=='auto'||v.p.startsWith('tts:'))?cart():0;
 if(!window.Howl||HAS[s.id]===false)return cart();
 const X=['wav','mp3','ogg','webm'],tryX=n=>{
  if(n>=X.length){HAS[s.id]=false;SPEAKING=false;SPDONE=true;cart();return}
  SPEAKING=true;SP=45;SPDONE=false;
  const h=new Howl({src:['voix/'+s.id+'.'+X[n]],format:[X[n]],html5:true,rate:Math.min(1.5,GV),
   onend:()=>{SPDONE=true;duck(false);autoAdv()},
   onload:()=>{HAS[s.id]=true;SP=Math.max(14,Math.min(70,h.duration()*1000/GV/(s.t.length+2*(s.t.match(/[,.…?!]/g)||[]).length)))},
   onloaderror:()=>{try{h.unload()}catch(e){}if(HW===h)tryX(n+1)},onplayerror:()=>{if(HW===h){SPEAKING=false;SPDONE=true;cart()}}});
  HW=h;duck(true);h.play()};
 tryX(0);return 0}
const PVC={};
/* ▶ : enchaîne phrase, rire, surprise, réflexion, victoire, tristesse */
function preview(k){stopSpeak();SPEAKING=false;const v=VS[k];
 if(!(v.p=='cartoon')&&(v.p=='auto'||v.p=='rec'||v.p.startsWith('tts:'))&&sayText(SAMPLE[k],k))return;
 if(window.VOX&&VOX.ready()&&v.p=='cartoon'){const seq=['say','laugh','gasp','think','win','sad'],i=PVC[k]=((PVC[k]==null?-1:PVC[k])+1)%seq.length;
  if(seq[i]=='say')VOX.speak({id:'pv',t:SAMPLE[k]},k,{rate:GV,pitch:v.t});else VOX.react(k,seq[i],0,v.t);return}
 [...SAMPLE[k]].forEach((c,j)=>{if(/\S/.test(c)&&j%2)setTimeout(()=>blip(k),j*45)})}
function buildVoices(){const vs=TTS?speechSynthesis.getVoices().filter(x=>/^fr/i.test(x.lang)):[];
 $('vl').innerHTML=Object.keys(VN).map(k=>`<div class="vrow"><svg viewBox="-52 -70 104 104">${k=='N'?WATCH:fox(k.toLowerCase())}</svg><b style="color:${COL[k]}">${VN[k]}</b><select data-k="${k}" aria-label="Voix de ${VN[k]}"><optgroup label="Voix jouées"><option value="vraie"${VS[k].p=='vraie'?' selected':''}>Vraies voix (comédiens) — recommandé</option></optgroup><optgroup label="Automatique"><option value="cartoon"${VS[k].p=='cartoon'?' selected':''}>Voix cartoon (recommandé)</option><option value="auto"${VS[k].p=='auto'||VS[k].p.startsWith('tts:')?' selected':''}>Voix de l’appareil (TTS — déconseillé)</option><option value="rec"${VS[k].p=='rec'?' selected':''}>Mes enregistrements (voix/)</option></optgroup><optgroup label="Sons (bips)">${Object.entries(PRE).map(([id,p])=>`<option value="${id}"${VS[k].p==id?' selected':''}>${p[0]}</option>`).join('')}</optgroup>${vs.length?`<optgroup label="Voix parlées de l’appareil">${vs.map(x=>`<option value="tts:${x.voiceURI}"${VS[k].p=='tts:'+x.voiceURI?' selected':''}>${x.name}</option>`).join('')}</optgroup>`:''}</select><input type="range" min=".6" max="1.6" step=".05" value="${VS[k].t}" data-k="${k}" aria-label="Hauteur de ${VN[k]}"><button class="gl2" data-pv="${k}" aria-label="Écouter ${VN[k]}">▶</button></div>`).join('')}
$('vl').onchange=e=>{if(e.target.tagName=='SELECT'){VS[e.target.dataset.k].p=e.target.value;saveV();preview(e.target.dataset.k)}};
$('vl').oninput=e=>{if(e.target.type=='range'){VS[e.target.dataset.k].t=+e.target.value;saveV()}};
$('vl').addEventListener('change',e=>{if(e.target.type=='range')preview(e.target.dataset.k)});
$('vb').onchange=e=>{BIPS=e.target.checked;try{localStorage.setItem('dvb',BIPS?'1':'0')}catch(x){}};try{if(localStorage.getItem('dvb')=='1')BIPS=true;$('vb').checked=BIPS}catch(x){}
$('vl').onclick=e=>{const b=e.target.closest('[data-pv]');if(b)preview(b.dataset.pv)};
$('vs').value=GV;$('vs').oninput=e=>{GV=+e.target.value;try{localStorage.setItem('dvs',GV)}catch(x){}};
$('vo').onclick=$('ve').onclick=()=>{buildVoices();$('voices').classList.remove('hid')};
if($('st'))$('st').onclick=()=>{location.href='studio-voix.html'};
$('vx').onclick=()=>{stopSpeak();$('voices').classList.add('hid')};
if(TTS)speechSynthesis.onvoiceschanged=()=>{if(!$('voices').classList.contains('hid'))buildVoices()};
/* Écran d'entrée : un geste utilisateur débloque l'audio */
function enter(){if(!$('gate').classList.contains('hid')){$('gate').classList.add('hid');if(!AC)audio()}}
$('gate').onclick=enter;
addEventListener('keydown',e=>{if(window.N2ACTIVE)return;if(!$('gate').classList.contains('hid')&&(e.code=='Space'||e.code=='Enter')){enter();return}
 if((e.code=='Space'||e.code=='Enter')&&!$('box').classList.contains('hid')&&document.activeElement.tagName!='BUTTON'){e.preventDefault();next()}
 if(e.code=='Escape'&&!$('box').classList.contains('hid'))fin()});