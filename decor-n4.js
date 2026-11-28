/* =====================================================================
   decor-n4.js — le couloir étroit, les plateaux, les verres, les écouteurs
   ---------------------------------------------------------------------
   Même grammaire graphique que les niveaux 1 à 3 (famille de renards,
   aplats chauds, contours bruns, halos dorés). Le niveau 4 ajoute :
     - corridor()     un couloir en perspective : tapis rouge, portraits de
                      famille, lampes murales, poutres, porte du fond, ombres,
                      poussière, trois calques de parallaxe ;
     - actorInner()   un personnage + paupières qui clignent + plateau de
                      verres qui tremble + écouteurs + pictogramme d'expression ;
     - tray()         un plateau plein ou vide ;
     - glass()        un verre d'eau ou de thé ;
     - badge()        les expressions du niveau (défi, panique, hésitation…) ;
     - shard()        un éclat de verre pour l'animation de casse.
   Les acteurs sont des groupes persistants (#n4-sami, #n4-karim) : le moteur
   ne redessine que leur contenu, et déplace le groupe par CSS pour que le
   travelling reste fluide.
   ===================================================================== */
window.N4ART = (function () {
  const D = '#3B2A1A';
  const P = {
    cream: '#FFF4DE', wall: '#A85C3A', wallL: '#C4784E', wallD: '#7E3F2A',
    wood: '#6A3A2A', woodD: '#4A2418', woodL: '#A9713F',
    carpet: '#8A2F3A', carpetD: '#6B1F2B', gold: '#F4B942', glow: '#FFDF6B',
    glass: '#CFEAF2', tea: '#B4562A', water: '#9FD8E8', plum: '#7A4EAB',
    rose: '#FF8A7A', mint: '#5FD3CE', night: '#1B2145'
  };
  const FUR = { sami: '#E8742A', karim: '#F08A2A', mamie: '#CFC9C2' };

  /* ------------------------------------------------------------- portraits */
  function portrait(x, y, w, h, variant, flip) {
    const inner = variant % 3 === 0
      ? `<circle cx="0" cy="-6" r="14" fill="#C98A5A"/><polygon points="-13,-14 -11,-30 -3,-18" fill="#C98A5A"/><polygon points="13,-14 11,-30 3,-18" fill="#C98A5A"/>
         <ellipse cy="-6" rx="14" ry="12" fill="#D99A64"/><path d="M-14,4 Q0,18 14,4 L30,34 H-30Z" fill="#7A4EAB"/><path d="M-6,10 L0,22 L6,10Z" fill="#FFF4DE" opacity=".9"/>
         <circle cx="-5" cy="-8" r="1.6" fill="${D}"/><circle cx="5" cy="-8" r="1.6" fill="${D}"/>`
      : variant % 3 === 1
      ? `<circle cx="-8" cy="-4" r="12" fill="#B06A3A"/><circle cx="10" cy="-2" r="10" fill="#C98A5A"/>
         <polygon points="-19,-10 -18,-24 -11,-14" fill="#B06A3A"/><polygon points="2,-8 4,-22 10,-12" fill="#C98A5A"/>
         <path d="M-20,8 Q0,20 20,8 L34,34 H-34Z" fill="#2F8F8B"/>`
      : `<circle cy="-2" r="13" fill="#E8B27A"/><polygon points="-12,-10 -10,-26 -3,-14" fill="#E8B27A"/><polygon points="12,-10 10,-26 3,-14" fill="#E8B27A"/>
         <path d="M-14,8 Q0,20 14,8 L30,34 H-30Z" fill="#D94A4A"/><circle cx="-5" cy="-4" r="1.6" fill="${D}"/><circle cx="5" cy="-4" r="1.6" fill="${D}"/>`;
    return `<g class="n4-portrait" transform="translate(${x},${y})${flip ? ' scale(-1,1)' : ''}">
      <rect x="${-w / 2 - 5}" y="${-h / 2 - 5}" width="${w + 10}" height="${h + 10}" rx="3" fill="#8A5A2B" stroke="#5A2F22" stroke-width="2"/>
      <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#4A2A1E"/>
      <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="url(#n4PortGlow)" opacity=".55"/>
      <g transform="translate(0,${h * .22}) scale(${w / 70})">${inner}</g>
      <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="none" stroke="#2A1008" stroke-width="3" opacity=".5"/>
      <rect x="${-w / 2 - 5}" y="${-h / 2 - 5}" width="${w + 10}" height="${h + 10}" rx="3" fill="none" stroke="${P.gold}" stroke-width="1.4" opacity=".75"/>
      <circle cx="0" cy="${-h / 2 - 5}" r="3" fill="${P.gold}" opacity=".8"/>
    </g>`;
  }

  /* ---------------------------------------------------------------- lampes */
  function lamp(x, y, s, side) {
    const dir = side === 'l' ? 1 : -1;
    return `<g class="n4-lamp" transform="translate(${x},${y}) scale(${s || 1})">
      <circle cy="8" r="86" fill="url(#n4LampGlow)" class="n4-lamp-glow"/>
      <path d="M0,0 H${dir * 16}" stroke="#5A2F22" stroke-width="4" stroke-linecap="round"/>
      <path d="M${dir * 16},0 q${dir * 10},0 ${dir * 10},10" stroke="#5A2F22" stroke-width="4" fill="none"/>
      <path d="M${dir * 14},10 h${dir * 24} l${dir * -5},-14 h${dir * -14}Z" fill="${P.gold}" stroke="#8A5A2B" stroke-width="1.6"/>
      <ellipse cx="${dir * 26}" cy="11" rx="12" ry="4" fill="#FFF0B0"/>
      <path d="M${dir * 26},15 v10" stroke="${P.gold}" stroke-width="2" opacity=".8"/>
      <circle cx="${dir * 26}" cy="27" r="3" fill="${P.glow}" class="n4-lamp-bulb"/>
    </g>`;
  }

  /* ---------------------------------------------------------------- verres */
  /* kind : eau | the — state : full | empty */
  function glass(x, y, s, kind, state, delay) {
    if (state === 'empty') return '';
    const liquid = kind === 'the' ? P.tea : P.water;
    return `<g class="n4-glass" transform="translate(${x},${y}) scale(${s || 1})" style="animation-delay:${delay || 0}s">
      <path d="M-5.5,0 L-4,-17 H4 L5.5,0Z" fill="${P.glass}" opacity=".55"/>
      <path d="M-5.5,0 L-4,-17 H4 L5.5,0Z" fill="none" stroke="#8FB9C6" stroke-width="1.1"/>
      <path d="M-4.4,-5 L-3.4,-15 H3.4 L4.4,-5Z" fill="${liquid}" opacity=".9"/>
      <ellipse cy="-15" rx="3.4" ry="1.2" fill="#FFF4DE" opacity=".8"/>
      <path d="M-3.2,-15 V-4" stroke="#FFFFFF" stroke-width="1.1" opacity=".55"/>
    </g>`;
  }

  /* --------------------------------------------------------------- plateau */
  function tray(side, state, tense) {
    const full = state !== 'empty';
    const glasses = [
      [-24, -2, .92, 'eau'], [-9, -4, .95, 'the'], [7, -3, .9, 'eau'], [22, -2, .92, 'the'],
      [-17, -13, .85, 'the'], [0, -15, .9, 'eau'], [17, -13, .86, 'the']
    ];
    return `<g class="n4-tray n4-tray-${side}${tense ? ' tense' : ''}${full ? '' : ' broken'}">
      <ellipse cx="0" cy="2" rx="42" ry="11" fill="#B9C3C9"/>
      <ellipse cx="0" cy="-1" rx="42" ry="11" fill="#E7EDF0"/>
      <ellipse cx="0" cy="-1" rx="35" ry="8" fill="#C9D3D9" opacity=".55"/>
      <path d="M-42,-1 Q0,14 42,-1" stroke="#8FA0A8" stroke-width="2" fill="none"/>
      ${full ? glasses.map((g, i) => glass(g[0], g[1], g[2], g[3], 'full', (i % 4) * .07)).join('') : ''}
      ${full ? '' : `<path d="M-22,-4 l9,5 M-6,-6 l7,6 M12,-5 l8,5" stroke="#9FB0B8" stroke-width="1.6" opacity=".7"/>`}
    </g>`;
  }

  /* ------------------------------------------------------------ expressions */
  function badge(expr, x, y, k) {
    const w = k === 'karim' ? 1.16 : 1;   /* Karim a la tête plus large */
    const at = (dx, dy) => `translate(${(x + dx) * w},${y + dy})`;
    let pos = at(44, -14), body = '';
    switch (expr) {
      case 'surprise':
        pos = at(46, -14);
        body = `<path d="M0,-22V-5" stroke="${P.glow}" stroke-width="7" stroke-linecap="round"/>
          <circle cy="6" r="4.5" fill="${P.glow}"/>`;
        break;
      case 'sueur':
        pos = at(38, -12);
        body = `<path d="M0,0q7,10 0,15q-7,-5 0,-15Z" fill="#8FD8FF"/>
          <path d="M-2,5q3,4 0,7" stroke="#E6F7FF" stroke-width="1.4" fill="none" opacity=".8"/>`;
        break;
      case 'defi':
        pos = at(46, -22);
        body = `<path d="M0,8 Q6,-12 14,-4 Q20,-16 26,4 Q14,0 12,10Z" fill="${P.rose}" stroke="#B8453A" stroke-width="1.4"/>
          <path d="M8,4 Q13,-6 18,2" stroke="#FFDF6B" stroke-width="2" fill="none"/>`;
        break;
      case 'rire':
        pos = at(42, -10);
        body = `<path d="M0,0q6,-10 12,0M18,-6q6,-10 12,0" stroke="${P.glow}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
        break;
      case 'panique':
        pos = at(42, -26);
        body = `<g class="n4-swirl"><circle r="10" fill="none" stroke="#B39DDB" stroke-width="2.4" stroke-dasharray="5 4"/></g>
          <path d="M16,-10V4M16,10v1" stroke="${P.glow}" stroke-width="4" stroke-linecap="round"/>`;
        break;
      case 'hesitation':
        pos = at(40, -34);
        body = `<circle cx="0" cy="0" r="3" fill="${P.cream}"/><circle cx="12" cy="-2" r="3.6" fill="${P.cream}"/><circle cx="26" cy="-4" r="4.2" fill="${P.cream}"/>`;
        break;
      case 'etincelles':
        pos = at(0, -46);
        body = `<path d="M0,-14V-4M-10,-9H10M-7,-2l5,5M7,-2l-5,5" stroke="${P.glow}" stroke-width="2.5" stroke-linecap="round"/>`;
        break;
      case 'coeur':
        pos = at(44, -6);
        body = `<path d="M0,6C-9,-2 -4,-12 0,-7C4,-12 9,-2 0,6Z" fill="${P.rose}"/>`;
        break;
      case 'sourire':
        pos = at(44, 2);
        body = `<path d="M0,0q7,7 14,0" stroke="${P.glow}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
        break;
      default:
        return '';
    }
    /* le wrapper porte la position : les @keyframes CSS ne peuvent donc plus
       écraser le translate et coller le pictogramme sur la tête. */
    return `<g class="n4-ex-wrap" transform="${pos}"><g class="n4-ex n4-ex-${expr}">${body}</g></g>`;
  }

  /* ---------------------------------------------------------- écouteurs */
  function headphones(x, y, s) {
    return `<g class="n4-phones-wrap" transform="translate(${x},${y}) scale(${s || 1})"><g class="n4-phones-on">
      <path d="M-34,-18 Q-34,-62 0,-62 Q34,-62 34,-18" fill="none" stroke="#4A3A6A" stroke-width="8" stroke-linecap="round"/>
      <path d="M-34,-18 Q-34,-62 0,-62 Q34,-62 34,-18" fill="none" stroke="#8A6FC0" stroke-width="3" stroke-linecap="round"/>
      <rect x="-44" y="-26" width="18" height="26" rx="8" fill="#4A3A6A"/>
      <rect x="26" y="-26" width="18" height="26" rx="8" fill="#4A3A6A"/>
      <rect x="-41" y="-23" width="12" height="20" rx="6" fill="${P.plum}"/>
      <rect x="29" y="-23" width="12" height="20" rx="6" fill="${P.plum}"/>
      <circle cx="-35" cy="-13" r="2.4" fill="${P.glow}" class="n4-phones-led"/>
      <circle cx="35" cy="-13" r="2.4" fill="${P.glow}" class="n4-phones-led"/>
    </g></g>`;
  }

  /* --------------------------------------------------------- bulle de texte */
  function bubble(text, x, y, flip) {
    const w = Math.max(120, text.length * 7.4 + 26);
    return `<g class="n4-bubble-wrap" transform="translate(${x},${y})${flip ? ' scale(-1,1)' : ''}"><g class="n4-bubble">
      <rect x="${-w / 2}" y="-22" width="${w}" height="34" rx="16" fill="${P.cream}" stroke="#8A5A2B" stroke-width="2"/>
      <path d="M-8,12 l6,12 l8,-12Z" fill="${P.cream}" stroke="#8A5A2B" stroke-width="2"/>
      <text x="0" y="1" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="13" font-weight="700" fill="#5A3A2A">${text}</text>
    </g></g>`;
  }

  /* ------------------------------------------------------------- acteur */
  /* opt = { phones, tray:'full'|'empty'|'none', tense, bubble, expr } */
  function actorInner(k, expr, opt) {
    opt = opt || {};
    const fur = FUR[k] || FUR.sami;
    const traySide = k === 'sami' ? 1 : -1;
    return `<g class="n4-inner">
      <g class="n4-body">${fox(k)}</g>
      <g class="n4-lids" aria-hidden="true">
        <ellipse class="n4-lid" cx="-14" cy="3" rx="7" ry="9" fill="${fur}" style="animation-delay:${k === 'karim' ? .7 : 0}s"/>
        <ellipse class="n4-lid" cx="14" cy="3" rx="7" ry="9" fill="${fur}" style="animation-delay:${k === 'karim' ? .7 : 0}s"/>
      </g>
      ${opt.tray === 'none' ? '' : `<g class="n4-traywrap" transform="translate(${traySide * 38},74) scale(${traySide},1)">${tray(k, opt.tray || 'full', opt.tense)}</g>`}
      ${opt.phones ? headphones(0, 4, 1) : ''}
      ${badge(expr, 0, 0, k)}
      ${opt.bubble ? bubble(opt.bubble, k === 'sami' ? 34 : -34, -104, false) : ''}
    </g>`;
  }

  /* ------------------------------------------------------------- éclats */
  function shard(x, y, s, c) {
    return `<g class="n4-shard" transform="translate(${x},${y}) scale(${s || 1})">
      <path d="M0,-8 L6,4 L-3,7Z" fill="${c || P.glass}" opacity=".9"/>
      <path d="M0,-8 L6,4 L-3,7Z" fill="none" stroke="#FFFFFF" stroke-width=".8" opacity=".7"/>
    </g>`;
  }

  /* ------------------------------------------------------------ couloir */
  /* st = { expr:{sami,karim}, phones:{sami,karim}, trays:{sami,karim},
            tense, bubble:{sami,karim} } */
  function corridor(st) {
    st = st || {};
    const ex = st.expr || {}, ph = st.phones || {}, tr = st.trays || {};
    const VPX = 480;

    /* ---- plafond + poutres ---- */
    let beams = '';
    for (let i = 0; i <= 8; i++) {
      const xTop = -40 + i * 130;
      const xBack = 404 + i * 19;
      beams += `<path d="M${xTop},-20 L${xBack},150 L${xBack + 12},150 L${xTop + 22},-20Z" fill="#3A2119" opacity=".9"/>`;
    }
    const ceiling = `<polygon points="-40,-20 1000,-20 556,150 404,150" fill="#4A2A1E"/>
      ${beams}
      <polygon points="-40,-20 1000,-20 556,150 404,150" fill="url(#n4CeilShade)"/>`;

    /* ---- murs ---- */
    const wallL = `<polygon points="-40,-20 404,150 404,340 -40,540" fill="${P.wall}"/>
      <polygon points="-40,-20 404,150 404,340 -40,540" fill="url(#n4WallShadeL)"/>`;
    const wallR = `<polygon points="1000,-20 556,150 556,340 1000,540" fill="${P.wall}"/>
      <polygon points="1000,-20 556,150 556,340 1000,540" fill="url(#n4WallShadeR)"/>`;

    /* ---- lambris ---- */
    const wainL = `<polygon points="-40,420 404,292 404,340 -40,540" fill="#7A4A2A"/>
      <polygon points="-40,420 404,292 404,340 -40,540" fill="url(#n4WainShadeL)"/>`;
    const wainR = `<polygon points="1000,420 556,292 556,340 1000,540" fill="#7A4A2A"/>
      <polygon points="1000,420 556,292 556,340 1000,540" fill="url(#n4WainShadeR)"/>`;
    let panels = '';
    for (let i = 0; i < 7; i++) {
      const t = i / 7, t2 = (i + .7) / 7;
      const x1 = -40 + t * 444, y1 = 420 - t * 128;
      const x2 = -40 + t2 * 444, y2 = 420 - t2 * 128;
      panels += `<path d="M${x1 + 14},${y1 + 14} L${x2 - 10},${y2 + 14} L${x2 - 10},${y2 + 58} L${x1 + 14},${y1 + 58}Z" fill="none" stroke="#5A2F22" stroke-width="2" opacity=".55"/>`;
      const rx1 = 1000 - t * 444, ry1 = 420 - t * 128;
      const rx2 = 1000 - t2 * 444, ry2 = 420 - t2 * 128;
      panels += `<path d="M${rx1 - 14},${ry1 + 14} L${rx2 + 10},${ry2 + 14} L${rx2 + 10},${ry2 + 58} L${rx1 - 14},${ry1 + 58}Z" fill="none" stroke="#5A2F22" stroke-width="2" opacity=".55"/>`;
    }

    /* ---- sol ---- */
    let planks = '';
    for (let i = 0; i <= 12; i++) {
      const xb = -40 + i * 87;
      planks += `<path d="M${xb},540 L${VPX + (xb - VPX) * .12},340" stroke="#4A2418" stroke-width="2" opacity=".55"/>`;
    }
    for (let j = 1; j <= 6; j++) {
      const y = 340 + j * 28;
      planks += `<path d="M-40,${y} H1000" stroke="#4A2418" stroke-width="1.4" opacity=".25"/>`;
    }
    const floor = `<polygon points="-40,540 1000,540 556,340 404,340" fill="${P.wood}"/>
      ${planks}
      <polygon points="-40,540 1000,540 556,340 404,340" fill="url(#n4FloorShade)"/>`;

    /* ---- tapis rouge ---- */
    let carpetPat = '';
    for (let j = 0; j < 9; j++) {
      const t = j / 9, t2 = (j + .55) / 9;
      const y1 = 540 - t * 200, y2 = 540 - t2 * 200;
      const w1 = 230 - t * 90, w2 = 230 - t2 * 90;
      carpetPat += `<path d="M${VPX - w1},${y1} L${VPX - w2},${y2} L${VPX + w2},${y2} L${VPX + w1},${y1}Z" fill="none" stroke="#C98A46" stroke-width="1.6" opacity=".55"/>`;
      carpetPat += `<path d="M${VPX - w1 * .45},${y1 - 8} l${14 - t * 6},${-10} l${14 - t * 6},10 l${-(14 - t * 6)},10Z" fill="#E0A862" opacity=".35"/>`;
    }
    const carpet = `<polygon points="250,540 710,540 520,340 440,340" fill="${P.carpet}"/>
      <polygon points="250,540 710,540 520,340 440,340" fill="url(#n4CarpetShade)"/>
      ${carpetPat}
      <path d="M262,540 L444,340 M698,540 L516,340" stroke="${P.gold}" stroke-width="3" opacity=".55"/>
      <path d="M286,540 L452,340 M674,540 L508,340" stroke="#E0A862" stroke-width="1.4" opacity=".45"/>`;

    /* ---- porte du fond ---- */
    const door = `<g class="n4-door">
      <rect x="432" y="206" width="96" height="134" rx="4" fill="#3A1F16"/>
      <rect x="440" y="214" width="80" height="126" rx="3" fill="#5A2F22"/>
      <rect x="448" y="222" width="28" height="50" rx="2" fill="#4A2418"/>
      <rect x="484" y="222" width="28" height="50" rx="2" fill="#4A2418"/>
      <rect x="448" y="282" width="28" height="50" rx="2" fill="#4A2418"/>
      <rect x="484" y="282" width="28" height="50" rx="2" fill="#4A2418"/>
      <circle cx="512" cy="280" r="4" fill="${P.gold}"/>
      <rect x="436" y="334" width="88" height="5" fill="${P.gold}" opacity=".85" class="n4-doorlight"/>
      <rect x="432" y="200" width="96" height="8" rx="3" fill="#8A5A2B"/>
    </g>
    <circle cx="480" cy="300" r="120" fill="url(#n4DoorGlow)" opacity=".5"/>`;

    /* ---- portraits ---- */
    const portraits =
      portrait(52, 150, 108, 82, 0, false) +
      portrait(188, 204, 78, 60, 1, false) +
      portrait(298, 248, 52, 40, 2, false) +
      portrait(908, 150, 108, 82, 1, true) +
      portrait(772, 204, 78, 60, 2, true) +
      portrait(662, 248, 52, 40, 0, true);

    /* ---- lampes ---- */
    const lamps = lamp(128, 236, 1, 'l') + lamp(318, 276, .72, 'l') +
      lamp(832, 236, 1, 'r') + lamp(642, 276, .72, 'r');

    /* ---- lanterne de plafond ---- */
    const lantern = `<g class="n4-lantern" transform="translate(480,86)">
      <path d="M0,-40V-6" stroke="#4A2418" stroke-width="3"/>
      <circle cy="8" r="70" fill="url(#n4LampGlow)"/>
      <path d="M-16,0 H16 L22,26 H-22Z" fill="#C98A46" stroke="#5A2F22" stroke-width="2"/>
      <path d="M-16,0 H16 L22,26 H-22Z" fill="url(#n4LanternGlow)" opacity=".8"/>
      <path d="M-22,26 H22 L14,36 H-14Z" fill="#8A5A2B"/>
      <path d="M0,-6 V0" stroke="#5A2F22" stroke-width="2"/>
      <circle cy="14" r="4" fill="${P.glow}" class="n4-lamp-bulb"/>
    </g>`;

    /* ---- poussière ---- */
    let dust = '';
    for (let i = 0; i < 46; i++) {
      const x = 30 + (i * 137) % 900, y = 90 + (i * 73) % 380;
      dust += `<circle cx="${x}" cy="${y}" r="${.8 + (i % 3) * .6}" fill="#FFE9A0" opacity=".5" class="tw" style="animation-delay:${-i * .31}s"/>`;
    }

    /* ---- ombres ---- */
    const shadows = `<ellipse cx="165" cy="444" rx="88" ry="17" fill="#2A1008" opacity=".45" class="n4-shadow n4-shadow-sami"/>
      <ellipse cx="795" cy="444" rx="92" ry="18" fill="#2A1008" opacity=".45" class="n4-shadow n4-shadow-karim"/>`;

    /* ---- premier plan ---- */
    const fg = `<path d="M-40,540 L-40,380 Q40,430 90,540Z" fill="#2A1008" opacity=".55"/>
      <path d="M1000,540 L1000,380 Q920,430 870,540Z" fill="#2A1008" opacity=".55"/>`;

    const sami = `<g id="n4-sami" class="n4-actor n4-actor-sami" data-expr="${ex.sami || 'neutre'}"
        style="transform:translate(165px,292px) scale(1)">${actorInner('sami', ex.sami, {
          phones: ph.sami, tray: tr.sami, tense: st.tense, bubble: st.bubble && st.bubble.sami
        })}</g>`;
    const karim = `<g id="n4-karim" class="n4-actor n4-actor-karim" data-expr="${ex.karim || 'neutre'}"
        style="transform:translate(795px,292px) scale(1)">${actorInner('karim', ex.karim, {
          phones: ph.karim, tray: tr.karim, tense: st.tense, bubble: st.bubble && st.bubble.karim
        })}</g>`;

    return `${typeof DEFS !== 'undefined' ? DEFS : ''}
      <defs>
        <radialGradient id="n4LampGlow"><stop offset="0" stop-color="#FFDF6B" stop-opacity=".55"/><stop offset=".55" stop-color="#FFB347" stop-opacity=".18"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient>
        <radialGradient id="n4DoorGlow"><stop offset="0" stop-color="#FFC857" stop-opacity=".45"/><stop offset="1" stop-color="#FFC857" stop-opacity="0"/></radialGradient>
        <radialGradient id="n4PortGlow"><stop offset="0" stop-color="#FFDF6B" stop-opacity=".5"/><stop offset="1" stop-color="#FFDF6B" stop-opacity="0"/></radialGradient>
        <linearGradient id="n4CeilShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120A08" stop-opacity=".55"/><stop offset="1" stop-color="#120A08" stop-opacity="0"/></linearGradient>
        <linearGradient id="n4WallShadeL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A1008" stop-opacity=".45"/><stop offset="1" stop-color="#2A1008" stop-opacity="0"/></linearGradient>
        <linearGradient id="n4WallShadeR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#2A1008" stop-opacity=".45"/><stop offset="1" stop-color="#2A1008" stop-opacity="0"/></linearGradient>
        <linearGradient id="n4WainShadeL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A0A05" stop-opacity=".5"/><stop offset="1" stop-color="#1A0A05" stop-opacity="0"/></linearGradient>
        <linearGradient id="n4WainShadeR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#1A0A05" stop-opacity=".5"/><stop offset="1" stop-color="#1A0A05" stop-opacity="0"/></linearGradient>
        <linearGradient id="n4FloorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A0A05" stop-opacity=".35"/><stop offset="1" stop-color="#1A0A05" stop-opacity="0"/></linearGradient>
        <linearGradient id="n4CarpetShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A0F16" stop-opacity=".55"/><stop offset="1" stop-color="#3A0F16" stop-opacity="0"/></linearGradient>
        <radialGradient id="n4LanternGlow"><stop offset="0" stop-color="#FFF0B0" stop-opacity=".95"/><stop offset="1" stop-color="#F4B942" stop-opacity=".2"/></radialGradient>
        <linearGradient id="n4Warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB870" stop-opacity=".16"/><stop offset=".55" stop-color="#FF8A3D" stop-opacity=".06"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></linearGradient>
      </defs>
      <g id="n4scene">
        <rect x="-40" y="-20" width="1040" height="580" fill="#2A1712"/>
        <g class="n4-layer n4-far">${ceiling}${door}${lantern}</g>
        <g class="n4-layer n4-mid">${wallL}${wallR}${wainL}${wainR}${panels}${portraits}${lamps}${floor}${carpet}</g>
        <g class="n4-layer n4-near">${dust}${shadows}${fg}</g>
        <rect x="-40" y="-20" width="1040" height="580" fill="url(#n4Warm)" pointer-events="none"/>
        ${karim}${sami}
        <rect id="n4dim" x="-300" y="-300" width="1600" height="1200" fill="#0A0820" opacity="0" style="transition:opacity .6s"/>
      </g>`;
  }

  return { corridor, actorInner, tray, glass, badge, portrait, lamp, headphones, bubble, shard, PAL: P, FUR };
})();
