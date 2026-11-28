/* =====================================================================
   decor-n5.js — décors du niveau 5 « L'Addition »
   ---------------------------------------------------------------------
   Trois lieux, une même grammaire graphique que les niveaux 2 à 4 :
     restaurant()  la grande salle, la table de famille, le passe du chef,
                   l'horloge magique au mur (elle ne rembobine plus) ;
     garden()      le jardin de nuit, trois portes de pierre, le serveur ;
     corridor()    le couloir de service — réutilise N4ART.corridor() et
                   l'habille en couloir de restaurant (plaque Service,
                   menus encadrés, plantes).
   Les personnages de la salle sont dessinés avec fox() (script.js) pour
   rester exactement dans le style de la famille Renard.
   ===================================================================== */
window.N5ART = (function () {
  const D = '#3B2A1A';
  const P = {
    cream: '#FFF4DE', wall: '#A85C3A', wallL: '#C4784E', wallD: '#7E3F2A',
    wood: '#6A3A2A', woodD: '#4A2418', woodL: '#A9713F',
    gold: '#F4B942', glow: '#FFDF6B', cloth: '#FFF4DE',
    night: '#1B2145', leaf: '#2F5A3A', leafL: '#4C9A63',
    stone: '#8A7A70', stoneD: '#5A4A42', rose: '#FF8A7A', mint: '#5FD3CE'
  };

  const actor = (k, x, y, z, flip) =>
    `<g transform="translate(${x},${y}) scale(${flip ? -z : z},${z})"><g id="c_${k}">${fox(k)}</g></g>`;

  /* ------------------------------------------------------------ horloge */
  function magicClock(x, y, r, broken) {
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      ticks += `<line x1="${x + Math.sin(a) * r * .78}" y1="${y - Math.cos(a) * r * .78}"
        x2="${x + Math.sin(a) * r * .9}" y2="${y - Math.cos(a) * r * .9}"
        stroke="#7A4A2A" stroke-width="${Math.max(1, r / 20)}" stroke-linecap="round"/>`;
    }
    return `<g class="n5-clock${broken ? ' broken' : ''}" id="n5clock">
      <circle cx="${x}" cy="${y}" r="${r * 1.75}" fill="url(#n5ClockGlow)"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="#F4B942" stroke="#8A5A2B" stroke-width="${r / 9}"/>
      <circle cx="${x}" cy="${y}" r="${r * .86}" fill="#FFF4DE"/>
      ${ticks}
      <g id="n5hh" style="transform-origin:${x}px ${y}px;transform:rotate(240deg)"><line x1="${x}" y1="${y}" x2="${x}" y2="${y - r * .48}" stroke="#3B2A1A" stroke-width="${r / 11}" stroke-linecap="round"/></g>
      <g id="n5mm" style="transform-origin:${x}px ${y}px;transform:rotate(0deg)"><line x1="${x}" y1="${y}" x2="${x}" y2="${y - r * .7}" stroke="#D94A4A" stroke-width="${r / 15}" stroke-linecap="round"/></g>
      <circle cx="${x}" cy="${y}" r="${r / 12}" fill="#3B2A1A"/>
      <text x="${x}" y="${y + r * 1.32}" text-anchor="middle" font-family="Fredoka,sans-serif"
        font-size="${r * .34}" font-weight="700" fill="#FFF4DE" id="n5clocklabel">20 : 00</text>
      <g class="n5-clock-spark" fill="#FFDF6B">
        <circle cx="${x - r * 1.15}" cy="${y - r * .8}" r="2"/><circle cx="${x + r * 1.2}" cy="${y - r * .55}" r="1.6"/>
        <circle cx="${x + r * .95}" cy="${y + r * 1.05}" r="1.8"/><circle cx="${x - r * 1.05}" cy="${y + r * .9}" r="1.4"/>
      </g>
    </g>`;
  }

  /* ----------------------------------------------------------- restaurant */
  /* st = { round, dish, table, reveal, expr:{sami,mamie,sara,karim}, served } */
  function restaurant(st) {
    st = st || {};
    const ex = st.expr || {};
    let panels = '';
    for (let i = 0; i < 9; i++) {
      panels += `<rect x="${-20 + i * 112}" y="120" width="92" height="150" rx="6" fill="none" stroke="#7A3F2A" stroke-width="2" opacity=".55"/>`;
    }
    let bottles = '';
    const cols = ['#7A4EAB', '#2F8F8B', '#B8453A', '#D9962B', '#5A3A7A'];
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 108, h = 22 + (i % 3) * 10;
      bottles += `<rect x="${x}" y="${72 - h}" width="12" height="${h}" rx="4" fill="${cols[i % 5]}" opacity=".85"/>
        <rect x="${x + 3}" y="${64 - h}" width="6" height="9" rx="2" fill="${cols[i % 5]}"/>`;
    }
    let city = '';
    for (let i = 0; i < 18; i++) {
      city += `<rect x="${24 + (i * 37) % 150}" y="${300 - (i * 23) % 70}" width="${5 + i % 4}" height="${8 + i % 6}" fill="#FFC857" opacity=".7"/>`;
    }
    let bunting = '';
    for (let j = 0; j <= 16; j++) {
      const t = j / 16, x = 40 + t * 880, y = 10 + Math.sin(t * Math.PI) * 34;
      bunting += `<path d="M${x - 9},${y} L${x + 9},${y} L${x},${y + 20}Z" fill="${['#F4B942', '#7A4EAB', '#5FD3CE', '#FF8A7A'][j % 4]}" opacity=".9"/>`;
    }
    const lamp = (x, y) => `<g><path d="M${x},0 V${y - 30}" stroke="${D}" stroke-width="3"/>
      <path d="M${x - 30},${y - 30} H${x + 30} L${x + 16},${y - 58} H${x - 16}Z" fill="#E8A33D" stroke="#8A5A2B" stroke-width="2"/>
      <ellipse cx="${x}" cy="${y - 28}" rx="16" ry="5" fill="#FFF0B0"/>
      <circle cx="${x}" cy="${y - 18}" r="90" fill="url(#n5LampGlow)"/></g>`;

    const table = `<g>
      <ellipse cx="480" cy="500" rx="430" ry="46" fill="#2A1008" opacity=".5"/>
      <path d="M90,372 H870 L900,470 Q480,510 60,470Z" fill="url(#n5Cloth)"/>
      <path d="M90,372 H870" stroke="${P.gold}" stroke-width="5" opacity=".85"/>
      <path d="M60,470 Q480,510 900,470 L900,492 Q480,532 60,492Z" fill="#E8D2A8"/>
      <path d="M150,390 Q480,430 810,390" stroke="#E8D2A8" stroke-width="2" fill="none" opacity=".7"/>
    </g>`;

    const settings = [180, 340, 480, 620, 780].map((x, i) => {
      const y = 408 + (i % 2) * 6;
      return `<g>
        <ellipse cx="${x}" cy="${y}" rx="38" ry="13" fill="#FFF4DE" stroke="#C9B79A" stroke-width="1.4"/>
        <ellipse cx="${x}" cy="${y - 2}" rx="28" ry="9" fill="#F6EBD4"/>
        <ellipse cx="${x - 12}" cy="${y - 3}" rx="8" ry="4" fill="#D9962B" opacity=".8"/>
        <ellipse cx="${x + 10}" cy="${y - 1}" rx="6" ry="3" fill="#B8453A" opacity=".7"/>
        <path d="M${x + 30},${y - 6} v-22" stroke="#C9B79A" stroke-width="2"/>
        <path d="M${x + 26},${y - 28} h8 v8 h-8z" fill="#CFEAF2" opacity=".7"/>
      </g>`;
    }).join('');

    const candles = [250, 480, 710].map((x, i) => `<g class="n5-candle" style="animation-delay:${-i * .3}s">
      <rect x="${x - 4}" y="352" width="8" height="26" rx="3" fill="#F6A5B8"/>
      <ellipse cx="${x}" cy="350" rx="4.5" ry="8" fill="#FFDF6B" class="n5-flame"/>
      <circle cx="${x}" cy="348" r="16" fill="url(#n5LampGlow)" opacity=".7"/>
    </g>`).join('');

    /* le passe du chef, à droite */
    const pass = `<g>
      <rect x="740" y="250" width="220" height="120" rx="6" fill="#5A2F22"/>
      <rect x="748" y="258" width="204" height="104" rx="4" fill="#7A4333"/>
      <rect x="736" y="238" width="228" height="16" rx="6" fill="#8A5A2B"/>
      <path d="M752,250 V370 M948,250 V370" stroke="#3B2418" stroke-width="6"/>
      <rect x="800" y="270" width="90" height="56" rx="4" fill="#2B1B1D" opacity=".6"/>
      <text x="845" y="302" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#FFDF6B" opacity=".9">PASSE</text>
    </g>`;

    const mamie = actor('mamie', 470, 300, .95);
    const sara = actor('sara', 640, 312, .9);
    const sami = actor('sami', 300, 318, .95);
    const chef = `<g transform="translate(800,250) scale(.95)"><g id="c_karim">${fox('karim')}</g>
      <g transform="translate(0,-52)"><path d="M-26,0 Q-30,-26 0,-30 Q30,-26 26,0Z" fill="#FFF4DE" stroke="#C9B79A" stroke-width="2"/>
      <rect x="-28" y="-2" width="56" height="10" rx="4" fill="#FFF4DE" stroke="#C9B79A" stroke-width="2"/></g></g>`;
    const waiter = `<g transform="translate(890,318) scale(.78)"><g id="c_serveur">
      <ellipse rx="38" ry="32" fill="#E8742A"/><path d="M-38,4 Q-18,2 0,24 Q18,2 38,4 Q28,32 0,36 Q-28,32 -38,4Z" fill="#FFF4DE"/>
      <path d="M-36,-20 -32,-60 -8,-34Z M36,-20 32,-60 8,-34Z" fill="#E8742A"/>
      <circle cx="-14" cy="3" r="5" fill="${D}"/><circle cx="14" cy="3" r="5" fill="${D}"/>
      <rect x="-34" y="40" width="68" height="80" rx="10" fill="#2B1B3D"/>
      <path d="M-8,40 L0,58 L8,40Z" fill="#FFF4DE"/>
      <rect x="-10" y="40" width="20" height="10" fill="${D}"/>
      <g transform="translate(44,70) scale(.9)"><ellipse rx="30" ry="7" fill="#E7EDF0"/><rect x="-24" y="-16" width="10" height="14" rx="2" fill="#CFEAF2"/><rect x="-6" y="-18" width="10" height="16" rx="2" fill="#CFEAF2"/><rect x="12" y="-16" width="10" height="14" rx="2" fill="#CFEAF2"/></g>
    </g></g>`;

    const dishes = st.served
      ? `<g class="n5-served">
          <ellipse cx="480" cy="392" rx="54" ry="18" fill="#FFF4DE" stroke="#C9B79A" stroke-width="2"/>
          <ellipse cx="480" cy="388" rx="40" ry="13" fill="${st.servedColor || '#D9962B'}"/>
          <path d="M440,384 Q480,364 520,384" stroke="#FFF4DE" stroke-width="3" fill="none" opacity=".8"/>
        </g>` : '';

    return `${typeof DEFS !== 'undefined' ? DEFS : ''}
      <defs>
        <radialGradient id="n5LampGlow"><stop offset="0" stop-color="#FFDF6B" stop-opacity=".55"/><stop offset=".55" stop-color="#FFB347" stop-opacity=".18"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient>
        <radialGradient id="n5ClockGlow"><stop offset="0" stop-color="#FFDF6B" stop-opacity=".55"/><stop offset=".6" stop-color="#FFB347" stop-opacity=".16"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient>
        <linearGradient id="n5Cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF9EC"/><stop offset="1" stop-color="#E8D2A8"/></linearGradient>
        <linearGradient id="n5WallShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1008" stop-opacity=".35"/><stop offset="1" stop-color="#2A1008" stop-opacity="0"/></linearGradient>
        <linearGradient id="n5Warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB870" stop-opacity=".18"/><stop offset=".6" stop-color="#FF8A3D" stop-opacity=".05"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></linearGradient>
      </defs>
      <g id="n5scene">
        <rect x="-40" y="-20" width="1040" height="580" fill="#2A1712"/>
        <rect x="-40" y="-20" width="1040" height="420" fill="${P.wall}"/>
        <rect x="-40" y="-20" width="1040" height="420" fill="url(#n5WallShade)"/>
        ${panels}
        <rect x="-40" y="60" width="1040" height="14" fill="#5A2F22"/>
        <rect x="-40" y="66" width="1040" height="4" fill="${P.gold}" opacity=".7"/>
        ${bottles}
        <rect x="-40" y="330" width="1040" height="30" fill="#5A3A2A"/>
        <rect x="-40" y="326" width="1040" height="6" fill="${P.gold}" opacity=".8"/>
        <rect x="-40" y="360" width="1040" height="200" fill="#6A3A2A"/>
        <rect x="-40" y="360" width="1040" height="200" fill="url(#n5WallShade)"/>
        <rect x="10" y="86" width="210" height="170" rx="8" fill="#1B2145" stroke="#3B2418" stroke-width="7"/>
        <circle cx="150" cy="126" r="18" fill="#FFF4DE" opacity=".95"/>
        <circle cx="142" cy="120" r="4" fill="#EADFC8"/><circle cx="158" cy="132" r="3" fill="#EADFC8"/>
        <path d="M10,220 L60,180 L100,205 L140,170 L190,200 L220,180 V256 H10Z" fill="#2B2155"/>
        ${city}
        <path d="M10,256 H220" stroke="#3B2418" stroke-width="7"/>
        <path d="M115,86 V256" stroke="#3B2418" stroke-width="5"/>
        ${magicClock(480, 132, 58, true)}
        ${lamp(300, 260)}${lamp(660, 260)}
        <path d="M40,10 Q480,80 920,10" stroke="${D}" stroke-width="2" fill="none"/>
        ${bunting}
        ${pass}
        ${table}
        ${settings}
        ${candles}
        ${dishes}
        ${sami}${mamie}${sara}${chef}${waiter}
        <rect x="-40" y="-20" width="1040" height="580" fill="url(#n5Warm)" pointer-events="none"/>
        <g id="n5fx-layer"></g>
      </g>`;
  }

  /* --------------------------------------------------------------- jardin */
  /* st = { guard, chosen, open, values:[1,4,3], phase } */
  function garden(st) {
    st = st || {};
    const values = st.values || [1, 4, 3];
    let stars = '';
    for (let i = 0; i < 46; i++) {
      stars += `<circle cx="${(-20 + (i * 137) % 1000)}" cy="${20 + (i * 71) % 210}" r="${.6 + (i % 3) * .5}" fill="#FFF4DE" class="tw" style="animation-delay:${-i * .31}s"/>`;
    }
    let lights = '';
    for (let j = 0; j <= 14; j++) {
      const t = j / 14, x = 40 + t * 880, y = 70 + Math.sin(t * Math.PI) * 46;
      lights += `<circle cx="${x}" cy="${y}" r="16" fill="url(#n5LampGlow)"/><circle cx="${x}" cy="${y}" r="3.4" fill="${['#FFDF6B', '#FF8A7A', '#5FD3CE', '#D2A8F0'][j % 4]}" class="tw" style="animation-delay:${-j * .3}s"/>`;
    }
    let hedge = '';
    for (let i = 0; i < 26; i++) {
      const x = -20 + i * 40, y = 300 + (i % 3) * 8;
      hedge += `<circle cx="${x}" cy="${y}" r="${30 + (i % 4) * 5}" fill="${i % 2 ? P.leaf : '#25513A'}"/>`;
    }
    const doors = values.map((v, i) => {
      const x = 130 + i * 250;
      const guarded = st.guard === i;
      const open = st.open === i;
      const chosen = st.chosen === i;
      const label = ['Entrée', 'Plat', 'Dessert'][i] || ('Porte ' + (i + 1));
      return `<g class="n5-door${guarded ? ' guarded' : ''}${open ? ' open' : ''}${chosen ? ' chosen' : ''}" id="n5-door-${i}" data-i="${i}">
        <ellipse cx="${x + 75}" cy="486" rx="78" ry="16" fill="#1A0F0B" opacity=".5"/>
        <path d="M${x - 12},486 V250 Q${x + 75},190 ${x + 162},250 V486Z" fill="${P.stone}" stroke="${P.stoneD}" stroke-width="5"/>
        <path d="M${x + 4},486 V258 Q${x + 75},206 ${x + 146},258 V486Z" fill="#2B1B1D"/>
        <path d="M${x + 10},486 V262 Q${x + 75},214 ${x + 140},262 V486Z" fill="${open ? '#FFC857' : '#6A3A2A'}"/>
        <path d="M${x + 10},486 V262 Q${x + 75},214 ${x + 140},262 V486Z" fill="url(#n5DoorGlow)" opacity="${open ? '.55' : '.15'}"/>
        <path d="M${x + 20},486 V270 Q${x + 75},228 ${x + 130},270 V486" fill="none" stroke="#4A2418" stroke-width="3"/>
        <path d="M${x + 75},240 V486" stroke="#4A2418" stroke-width="3"/>
        <circle cx="${x + 62}" cy="372" r="5" fill="${P.gold}"/><circle cx="${x + 88}" cy="372" r="5" fill="${P.gold}"/>
        <g class="n5-door-sign" transform="translate(${x + 75},224)">
          <rect x="-42" y="-20" width="84" height="34" rx="8" fill="${P.cream}" stroke="#8A5A2B" stroke-width="2"/>
          <text x="0" y="4" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#5A3A2A">${label}</text>
          <text x="0" y="22" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="13" font-weight="800" fill="#D9962B">${v} part${v > 1 ? 's' : ''}</text>
        </g>
        ${guarded ? `<g class="n5-guard-mark" transform="translate(${x + 75},300)">
          <circle r="26" fill="#B8453A" opacity=".9"/><path d="M-8,-10 V4 a8 8 0 0016 0 V-10" fill="none" stroke="#FFF4DE" stroke-width="3"/>
          <rect x="-11" y="-2" width="22" height="16" rx="3" fill="#FFF4DE"/></g>` : ''}
        ${open ? `<g class="n5-open-mark" transform="translate(${x + 75},300)"><circle r="30" fill="url(#n5LampGlow)"/><path d="M-10,0 L-2,10 L12,-10" stroke="#FFDF6B" stroke-width="5" fill="none" stroke-linecap="round"/></g>` : ''}
      </g>`;
    }).join('');

    const serveur = `<g transform="translate(480,392) scale(.92)"><g id="c_serveur">
      <ellipse rx="38" ry="32" fill="#E8742A"/><path d="M-38,4 Q-18,2 0,24 Q18,2 38,4 Q28,32 0,36 Q-28,32 -38,4Z" fill="#FFF4DE"/>
      <path d="M-36,-20 -32,-60 -8,-34Z M36,-20 32,-60 8,-34Z" fill="#E8742A"/>
      <circle cx="-14" cy="3" r="5" fill="${D}"/><circle cx="14" cy="3" r="5" fill="${D}"/>
      <rect x="-34" y="40" width="68" height="80" rx="10" fill="#2B1B3D"/>
      <path d="M-8,40 L0,58 L8,40Z" fill="#FFF4DE"/>
      <rect x="-10" y="40" width="20" height="10" fill="${D}"/>
      <g transform="translate(44,70) scale(.9)"><ellipse rx="30" ry="7" fill="#E7EDF0"/><rect x="-24" y="-16" width="10" height="14" rx="2" fill="#CFEAF2"/><rect x="-6" y="-18" width="10" height="16" rx="2" fill="#CFEAF2"/><rect x="12" y="-16" width="10" height="14" rx="2" fill="#CFEAF2"/></g>
    </g></g>`;

    let flowers = '';
    for (let i = 0; i < 30; i++) {
      const x = 10 + (i * 61) % 940, y = 500 + (i * 13) % 30;
      flowers += `<circle cx="${x}" cy="${y}" r="3" fill="${['#F6A5B8', '#FFDF6B', '#D2A8F0'][i % 3]}" opacity=".8"/>`;
    }

    return `${typeof DEFS !== 'undefined' ? DEFS : ''}
      <defs>
        <radialGradient id="n5LampGlow"><stop offset="0" stop-color="#FFDF6B" stop-opacity=".55"/><stop offset=".55" stop-color="#FFB347" stop-opacity=".18"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient>
        <radialGradient id="n5DoorGlow"><stop offset="0" stop-color="#FFDF6B" stop-opacity=".7"/><stop offset="1" stop-color="#FFDF6B" stop-opacity="0"/></radialGradient>
        <linearGradient id="n5Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12122A"/><stop offset=".6" stop-color="#2B2155"/><stop offset="1" stop-color="#4A2A5A"/></linearGradient>
        <linearGradient id="n5Grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F5A3A"/><stop offset="1" stop-color="#1A3A28"/></linearGradient>
      </defs>
      <g id="n5scene">
        <rect x="-40" y="-20" width="1040" height="580" fill="url(#n5Sky)"/>
        ${stars}
        <circle cx="820" cy="86" r="120" fill="url(#n5LampGlow)" opacity=".55"/>
        <circle cx="820" cy="86" r="34" fill="#FFF4DE"/><circle cx="810" cy="78" r="7" fill="#EADFC8"/><circle cx="830" cy="98" r="4" fill="#EADFC8"/>
        <path d="M-40,300 Q200,250 480,285 T1000,275 V540 H-40Z" fill="#1A3A28"/>
        ${hedge}
        <path d="M-40,360 Q480,330 1000,360 V540 H-40Z" fill="url(#n5Grass)"/>
        <path d="M430,540 Q470,430 480,360 Q490,430 530,540Z" fill="#C9B79A" opacity=".55"/>
        ${doors}
        ${serveur}
        ${flowers}
        <path d="M40,70 Q480,150 920,70" stroke="${D}" stroke-width="2" fill="none"/>
        ${lights}
        <g id="n5fx-layer"></g>
      </g>`;
  }

  /* -------------------------------------------------------------- couloir */
  /* Réutilise le couloir du niveau 4, habillé en couloir de restaurant. */
  function corridor(st) {
    st = st || {};
    if (!window.N4ART || !N4ART.corridor) {
      return `<rect width="960" height="540" fill="#2A1712"/>`;
    }
    const base = N4ART.corridor(st);
    const overlay = `<g class="n5-corridor-dress" pointer-events="none">
      <g transform="translate(480,196)">
        <rect x="-58" y="-16" width="116" height="34" rx="6" fill="#5A2F22" stroke="#F4B942" stroke-width="2"/>
        <text x="0" y="7" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#FFDF6B">SERVICE</text>
      </g>
      <g transform="translate(232,190) rotate(-3)">
        <rect x="-34" y="-44" width="68" height="88" rx="3" fill="#FFF4DE" stroke="#8A5A2B" stroke-width="3"/>
        <path d="M-22,-28 H22 M-22,-14 H18 M-22,0 H20 M-22,14 H10" stroke="#B8A58A" stroke-width="2.4" stroke-linecap="round"/>
        <text x="0" y="34" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="9" font-weight="700" fill="#8A5A2B">MENU</text>
      </g>
      <g transform="translate(728,190) rotate(3)">
        <rect x="-34" y="-44" width="68" height="88" rx="3" fill="#FFF4DE" stroke="#8A5A2B" stroke-width="3"/>
        <path d="M-22,-28 H22 M-22,-14 H18 M-22,0 H20 M-22,14 H10" stroke="#B8A58A" stroke-width="2.4" stroke-linecap="round"/>
        <text x="0" y="34" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="9" font-weight="700" fill="#8A5A2B">MENU</text>
      </g>
      <g transform="translate(360,392)">
        <path d="M-16,0 H16 L12,26 H-12Z" fill="#8A5A2B"/><path d="M-14,-18 Q-26,-40 -8,-44 Q-2,-30 -6,-18Z" fill="#2F5A3A"/>
        <path d="M8,-18 Q22,-42 30,-30 Q20,-18 14,-10Z" fill="#4C9A63"/>
      </g>
    </g>`;
    return base.replace('</g>\n    </g>', '</g>\n    </g>') + overlay;
  }

  return { restaurant, garden, corridor, magicClock, actor, PAL: P };
})();
