/* =====================================================================
   decor-n3.js — la cuisine de Mamie, les trois bocaux, le carnet, les jetons
   ---------------------------------------------------------------------
   Le projet ne contient aucune photo : tout est dessiné en SVG par fox() et
   par les modules de décor. Le niveau 3 suit exactement la même grammaire
   graphique que les niveaux 1 et 2 (famille de renards, aplats chauds,
   contours bruns, halos dorés) et ajoute :
     - cuisine()      la cuisine détaillée (étagères, bocaux, horloge,
                      cheminée, carnets, lumière chaude, nuit au carreau)
     - bocal()        un bocal + son contenu + ses états (brille, surveillé,
                      endormi, pris)
     - carnet()       le carnet de Mamie (fermé, ouvert, écrit, tombe)
     - jeton()        un jeton du sac
     - actor()        un personnage + expression + classe d'animation
     - badge()        les pictogrammes d'expression, dont les nouveaux
                      « triomphe », « confusion » et « réflexion » de Mamie
   Les fichiers autonomes de la fiche niveau sont dans assets/n3/.
   ===================================================================== */
window.N3ART = (function () {
  const D = '#3B2A1A';
  const P = {
    cream: '#FFF4DE', wood: '#7A4A2A', woodD: '#5A2F22', woodL: '#A9713F',
    wall: '#A85C3A', wallL: '#C4784E', tile: '#F3DFC2', tileD: '#E0C6A4',
    night: '#1B2145', glow: '#FFDF6B', gold: '#F4B942',
    mint: '#5FD3CE', plum: '#7A4EAB', rose: '#FF8A7A',
    makroud: '#8A4B22', makroudL: '#C98A46', biscuit: '#E8C48A',
    baklawa: '#F2C24A', baklawaD: '#C98A2E', glass: '#CFEAF2'
  };

  /* --------------------------------------------------------------- bocaux */
  /* kind : makroud | biscuits | baklawa
     state : idle | glow | watch | sleep | taken | empty
     s : échelle — le bocal est dessiné depuis sa base (0,0) vers le haut. */
  function bocal(kind, x, y, s, state) {
    state = state || 'idle';
    const id = 'n3jar-' + kind;
    const g = [];

    /* halo (surveillé / qui brille) */
    if (state === 'watch') {
      g.push(`<ellipse cx="0" cy="-58" rx="62" ry="72" fill="url(#n3HaloRed)" class="n3-jar-watch"/>`);
      g.push(`<g class="n3-eye" transform="translate(0,-128)">
        <path d="M-26,0Q0,-16 26,0Q0,16 -26,0Z" fill="#FFF4DE" stroke="${D}" stroke-width="2.5"/>
        <circle cx="0" cy="0" r="8" fill="#3B2A1A"/><circle cx="3" cy="-3" r="2.6" fill="#fff"/>
      </g>`);
    } else if (state === 'glow' || state === 'idle') {
      g.push(`<ellipse cx="0" cy="-58" rx="52" ry="62" fill="url(#gHalo)" class="n3-jar-glow"/>`);
    }

    /* corps du bocal */
    g.push(`<path d="M-30,-96 Q-34,-104 -28,-110 H28 Q34,-104 30,-96 V-10 Q30,0 20,0 H-20 Q-30,0 -30,-10Z"
              fill="${P.glass}" opacity=".34"/>
            <path d="M-30,-96 Q-34,-104 -28,-110 H28 Q34,-104 30,-96 V-10 Q30,0 20,0 H-20 Q-30,0 -30,-10Z"
              fill="none" stroke="#9FC9D6" stroke-width="2.4" opacity=".85"/>`);

    /* contenu */
    if (kind === 'makroud') {
      for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) {
        const cx = c * 15 + (r % 2 ? 6 : 0), cy = -18 - r * 20;
        g.push(`<path d="M${cx},${cy - 8}L${cx + 10},${cy}L${cx},${cy + 8}L${cx - 10},${cy}Z"
                  fill="${r % 2 ? P.makroudL : P.makroud}" stroke="#5E2F14" stroke-width="1.2"/>
                <path d="M${cx - 4},${cy - 2}l8,0" stroke="#E8C48A" stroke-width="1.4" opacity=".7"/>`);
      }
    } else if (kind === 'biscuits') {
      for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) {
        const cx = c * 15 + (r % 2 ? 6 : 0), cy = -20 - r * 19;
        g.push(`<circle cx="${cx}" cy="${cy}" r="9" fill="${P.biscuit}" stroke="#B98A50" stroke-width="1.4"/>
                <circle cx="${cx - 3}" cy="${cy - 2}" r="1.5" fill="#8A5A2B"/>
                <circle cx="${cx + 3}" cy="${cy + 2}" r="1.5" fill="#8A5A2B"/>
                <circle cx="${cx}" cy="${cy + 4}" r="1.3" fill="#8A5A2B"/>`);
      }
    } else {
      for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) {
        const cx = c * 15 + (r % 2 ? 6 : 0), cy = -20 - r * 19;
        g.push(`<rect x="${cx - 10}" y="${cy - 7}" width="20" height="14" rx="2"
                  fill="${r % 2 ? P.baklawa : P.baklawaD}" stroke="#A9711F" stroke-width="1.2"/>
                <path d="M${cx - 10},${cy - 2}h20M${cx - 10},${cy + 2}h20" stroke="#FFF0B0" stroke-width="1" opacity=".8"/>
                <circle cx="${cx}" cy="${cy}" r="2" fill="#8A5A2B" opacity=".6"/>`);
      }
    }

    /* reflet + couvercle + étiquette */
    g.push(`<path d="M-22,-100V-16" stroke="#FFFFFF" stroke-width="4" opacity=".45" stroke-linecap="round"/>
            <rect x="-32" y="-118" width="64" height="12" rx="5" fill="${P.plum}"/>
            <rect x="-32" y="-118" width="64" height="4" rx="2" fill="#A57BD6"/>
            <circle cx="0" cy="-112" r="3" fill="${P.gold}"/>
            <rect x="-20" y="-72" width="40" height="22" rx="4" fill="${P.cream}" stroke="#D9C7A6" stroke-width="1.2"/>
            <text x="0" y="-57" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="9"
                  font-weight="700" fill="#5A3A2A">${kind === 'makroud' ? 'MAKROUD' : kind === 'biscuits' ? 'BISCUITS' : 'BAKLAWA'}</text>`);

    /* valeur (petite pastille, jamais un chiffre « scolaire » : des parts) */
    const val = kind === 'makroud' ? 2 : kind === 'biscuits' ? 1 : 3;
    for (let i = 0; i < val; i++) {
      g.push(`<path d="M${-14 + i * 14},-132 l5,7 l-5,7 l-5,-7Z" fill="${P.gold}" opacity=".95"/>`);
    }

    /* endormi */
    if (state === 'sleep') {
      g.push(`<g class="n3-zzz" transform="translate(24,-120)">
        <text x="0" y="0" font-family="Baloo 2,sans-serif" font-size="16" font-weight="800" fill="#B39DDB">z</text>
        <text x="12" y="-14" font-family="Baloo 2,sans-serif" font-size="12" font-weight="800" fill="#B39DDB">z</text>
        <text x="22" y="-26" font-family="Baloo 2,sans-serif" font-size="9" font-weight="800" fill="#B39DDB">z</text>
      </g>`);
    }
    /* pris par Sami */
    if (state === 'taken') {
      g.push(`<g class="n3-taken-spark" transform="translate(0,-60)">
        <path d="M0,-26V-12M0,12V26M-26,0H-12M12,0H26M-18,-18l9,9M9,9l9,9M18,-18l-9,9M-9,9l-9,9"
              stroke="${P.glow}" stroke-width="3" stroke-linecap="round"/></g>`);
    }

    return `<g id="${id}" class="n3-jar n3-jar-${state}" transform="translate(${x},${y}) scale(${s || 1})">${g.join('')}</g>`;
  }

  /* ---------------------------------------------------------------- carnet */
  /* state : closed | open | write | fall */
  function carnet(x, y, s, state) {
    state = state || 'closed';
    const rot = state === 'fall' ? 26 : 0;
    const open = state === 'open' || state === 'write';
    let g = '';
    if (!open) {
      g = `<rect x="-34" y="-44" width="68" height="88" rx="6" fill="#8A3F2B"/>
           <rect x="-30" y="-40" width="60" height="80" rx="4" fill="#A94E33"/>
           <rect x="-30" y="-40" width="12" height="80" rx="4" fill="#7A3423"/>
           <rect x="-12" y="-24" width="34" height="5" rx="2.5" fill="${P.gold}" opacity=".85"/>
           <rect x="-12" y="-12" width="26" height="4" rx="2" fill="${P.cream}" opacity=".5"/>
           <path d="M-22,-46 q22,-8 44,0" stroke="#5A2F22" stroke-width="3" fill="none"/>`;
    } else {
      g = `<g class="n3-book-open">
        <path d="M-64,-40 L-2,-48 L-2,44 L-64,38 Z" fill="#FFF4DE" stroke="#D9C7A6" stroke-width="2"/>
        <path d="M64,-40 L2,-48 L2,44 L64,38 Z" fill="#FFF9EC" stroke="#D9C7A6" stroke-width="2"/>
        <path d="M-64,-40 L-2,-48 L2,-48 L64,-40 L64,-34 L2,-42 L-64,-34 Z" fill="#A94E33"/>
        <path d="M-2,-48 L2,-48 L2,44 L-2,44 Z" fill="#8A3F2B"/>
        ${[0, 1, 2, 3, 4].map(i => `<path d="M-54,${-26 + i * 12} H-12" stroke="#8A6A4A" stroke-width="1.6" opacity=".55"/>`).join('')}
        ${[0, 1, 2, 3, 4].map(i => `<path d="M12,${-26 + i * 12} H${i === 4 ? 40 : 54}" stroke="#8A6A4A" stroke-width="1.6" opacity=".55"/>`).join('')}
        <g class="n3-pen" transform="translate(30,-30)">
          <rect x="-2" y="-26" width="4" height="34" rx="2" fill="${P.plum}"/>
          <path d="M-2,8 L2,8 L0,16Z" fill="${P.gold}"/>
        </g>
        <g class="n3-ink">${[0, 1, 2].map(i => `<path d="M14,${-4 + i * 12} H${34 + i * 6}" stroke="#4A3A6A" stroke-width="2" stroke-linecap="round"/>`).join('')}</g>
      </g>`;
    }
    return `<g class="n3-notebook n3-notebook-${state}" transform="translate(${x},${y}) scale(${s || 1}) rotate(${rot})">${g}</g>`;
  }

  /* ----------------------------------------------------------------- jeton */
  function jeton(x, y, s, kind, cls) {
    const c = kind === 'makroud' ? '#C98A46' : kind === 'biscuits' ? '#E8C48A' : '#F2C24A';
    return `<g class="n3-token ${cls || ''}" transform="translate(${x},${y}) scale(${s || 1})">
      <circle r="9" fill="${c}" stroke="#7A4A2A" stroke-width="2"/>
      <circle r="4.6" fill="none" stroke="#FFF4DE" stroke-width="1.4" opacity=".8"/>
    </g>`;
  }

  /* --------------------------------------------------------------- acteur */
  function actor(k, x, y, z, fl, expr, cls) {
    return `<g id="n3-${k}" class="n3-actor ${cls || ''}" data-expr="${expr || 'neutre'}"
              transform="translate(${x},${y}) scale(${fl ? -z : z},${z})">
              <g class="n3-body">${fox(k)}</g>
              ${badge(expr, 0, -62)}
            </g>`;
  }

  /* --------------------------------------------------------- expressions */
  function badge(expr, x, y) {
    switch (expr) {
      case 'surprise':
        return `<g class="n3-ex n3-ex-surprise" transform="translate(${x + 46},${y + 6})">
          <path d="M0,-26V-4" stroke="${P.glow}" stroke-width="8" stroke-linecap="round"/>
          <circle cx="0" cy="8" r="5" fill="${P.glow}"/></g>`;
      case 'rire':
        return `<g class="n3-ex n3-ex-rire" transform="translate(${x + 40},${y - 4})">
          <path d="M0,0q6,-10 12,0M18,-6q6,-10 12,0" stroke="${P.glow}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
      case 'laser':
        return `<g class="n3-ex n3-ex-laser" transform="translate(${x},${y + 44})">
          <path d="M-40,0L-150,-14M40,0L150,-14" stroke="#FF4D4D" stroke-width="5" stroke-linecap="round" opacity=".85"/>
          <circle cx="0" cy="0" r="16" fill="#FF4D4D" opacity=".35"/></g>`;
      case 'gourmand':
        return `<g class="n3-ex n3-ex-gourmand" transform="translate(${x + 44},${y + 2})">
          <path d="M0,0q7,-9 14,0q-7,9 -14,0Z" fill="#FF8A7A"/><circle cx="7" cy="2" r="2" fill="#fff" opacity=".6"/></g>`;
      case 'sueur':
        return `<g class="n3-ex n3-ex-sueur" transform="translate(${x + 34},${y + 14})">
          <path d="M0,0q7,10 0,14q-7,-4 0,-14Z" fill="#8FD8FF"/></g>`;
      case 'coeur':
        return `<g class="n3-ex n3-ex-coeur" transform="translate(${x + 40},${y - 2})">
          <path d="M0,6C-9,-2 -4,-12 0,-7C4,-12 9,-2 0,6Z" fill="#FF8A7A"/></g>`;
      case 'etincelles':
        return `<g class="n3-ex n3-ex-etincelles" transform="translate(${x},${y - 8})">
          <path d="M0,-14V-4M-10,-9H10M-7,-2l5,5M7,-2l-5,5" stroke="${P.glow}" stroke-width="2.5" stroke-linecap="round"/></g>`;
      /* ---------------- nouveaux pictogrammes du niveau 3 ---------------- */
      case 'triomphe':
        return `<g class="n3-ex n3-ex-triomphe" transform="translate(${x},${y - 26})">
          <path d="M-22,10 L-22,-6 L-12,2 L0,-12 L12,2 L22,-6 L22,10 Z" fill="${P.gold}" stroke="#B8863B" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="-22" cy="-8" r="3" fill="${P.rose}"/><circle cx="0" cy="-14" r="3" fill="${P.mint}"/><circle cx="22" cy="-8" r="3" fill="${P.rose}"/>
          <g class="n3-spark"><path d="M-34,-14V-6M-38,-10H-30M34,-14V-6M30,-10H38" stroke="${P.glow}" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
      case 'confusion':
        return `<g class="n3-ex n3-ex-confusion" transform="translate(${x + 30},${y - 20})">
          <g class="n3-swirl"><circle r="11" fill="none" stroke="#B39DDB" stroke-width="2.6" stroke-dasharray="5 4"/></g>
          <text x="16" y="-14" font-family="Baloo 2,sans-serif" font-size="26" font-weight="800" fill="${P.glow}">?</text>
          <text x="30" y="4" font-family="Baloo 2,sans-serif" font-size="18" font-weight="800" fill="#B39DDB">?</text></g>`;
      case 'reflexion':
        return `<g class="n3-ex n3-ex-reflexion" transform="translate(${x + 34},${y - 16})">
          <circle cx="0" cy="0" r="4" fill="${P.cream}" opacity=".9"/>
          <circle cx="12" cy="-8" r="5.5" fill="${P.cream}" opacity=".8"/>
          <circle cx="27" cy="-18" r="7.5" fill="${P.cream}" opacity=".7"/></g>`;
      default:
        return '';
    }
  }

  /* ---------------------------------------------------------------- cuisine */
  /* st = { expr:{sami,mamie}, cls:{}, jars:{makroud:'idle'|'glow'|'watch'|'sleep'|'taken',…},
            book:'closed'|'open'|'write'|'fall', mamieBook:bool, focus:kind|null,
            tokens:{makroud,biscuits,baklawa}, drawn:kind|null, dim, golden } */
  function cuisine(st) {
    st = st || {};
    const ex = st.expr || {}, cl = st.cls || {}, jars = st.jars || {};
    const focus = st.focus || null;

    /* ---- mur, carrelage ---- */
    let tiles = '';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 16; c++) {
      const x = -20 + c * 64 + (r % 2 ? 32 : 0), y = 60 + r * 46;
      tiles += `<rect x="${x}" y="${y}" width="60" height="42" rx="3" fill="${(r + c) % 3 ? P.tile : P.tileD}" opacity=".92"/>`;
    }

    /* ---- poutres ---- */
    const beam = `<rect x="-40" y="18" width="1040" height="20" fill="${P.woodD}"/>
      <rect x="-40" y="38" width="1040" height="6" fill="#43241A"/>`;

    /* ---- fenêtre nuit ---- */
    const window_ = `<rect x="52" y="86" width="150" height="132" rx="8" fill="${P.woodD}"/>
      <rect x="62" y="96" width="130" height="112" rx="4" fill="${P.night}"/>
      ${[[84, 122], [112, 108], [148, 140], [168, 118], [96, 168], [140, 178], [176, 166]]
        .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.6 : 2.4}" fill="#FFF4DE" opacity=".9"/>`).join('')}
      <circle cx="150" cy="130" r="16" fill="#FFF4DE" opacity=".9"/>
      <circle cx="158" cy="126" r="14" fill="${P.night}"/>
      <path d="M127,96V208M62,152H192" stroke="${P.woodD}" stroke-width="5"/>
      <path d="M40,86 q22,-10 22,0 v132 q0,10 -22,0Z" fill="#8A3F2B"/>
      <path d="M214,86 q-22,-10 -22,0 v132 q0,10 22,0Z" fill="#8A3F2B"/>
      <path d="M52,218 h150" stroke="${P.woodL}" stroke-width="7" stroke-linecap="round"/>`;

    /* ---- horloge 20:00 ---- */
    const clock = `<g transform="translate(262,152)">
      <circle r="40" fill="${P.woodD}"/><circle r="34" fill="${P.cream}"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const a = i * Math.PI / 6;
        return `<line x1="${Math.sin(a) * 25}" y1="${-Math.cos(a) * 25}" x2="${Math.sin(a) * 29}" y2="${-Math.cos(a) * 29}" stroke="#7A4A2A" stroke-width="2.4" stroke-linecap="round"/>`;
      }).join('')}
      <path d="M0,0V-20M0,0L13,7" stroke="${D}" stroke-width="3.4" stroke-linecap="round"/>
      <circle r="3" fill="${D}"/>
      <path d="M-40,0 h-6M40,0 h6" stroke="${P.gold}" stroke-width="4"/>
      <g class="n3-pendulum"><path d="M0,40V56" stroke="${P.gold}" stroke-width="2.4"/><circle cy="60" r="6" fill="${P.gold}"/></g>
    </g>`;

    /* ---- étagère + bocaux ---- */
    const shelfY = 268;
    const shelf = `<rect x="286" y="${shelfY}" width="392" height="16" rx="4" fill="${P.woodL}"/>
      <rect x="286" y="${shelfY + 16}" width="392" height="8" fill="${P.woodD}"/>
      <path d="M310,${shelfY + 24} l14,26 h-10Z M654,${shelfY + 24} l-14,26 h10Z" fill="${P.woodD}"/>`;

    /* bocaux : mis en avant selon le focus */
    const jarAt = (kind, x) => {
      const state = jars[kind] || (focus === kind ? 'watch' : 'glow');
      const sc = focus === kind ? 1.06 : 1;
      return bocal(kind, x, shelfY, sc, state);
    };

    /* ---- cheminée ---- */
    const fire = `<g transform="translate(838,300)">
      <rect x="-78" y="0" width="156" height="150" rx="6" fill="#8A5A4A"/>
      <rect x="-64" y="14" width="128" height="120" rx="10" fill="#3B2418"/>
      <path d="M-46,134 Q-34,80 -18,104 Q-6,64 8,100 Q24,72 34,108 Q46,86 46,134Z" fill="#FF8A2A" class="n3-fire"/>
      <path d="M-24,134 Q-14,104 0,118 Q12,96 22,134Z" fill="#FFD166" class="n3-fire2"/>
      <circle cy="118" r="86" fill="url(#gHalo)" class="n3-fireglow"/>
      <rect x="-88" y="-14" width="176" height="18" rx="5" fill="${P.woodL}"/>
      <rect x="-70" y="-2" width="140" height="6" fill="#5A2F22"/>
      <path d="M-58,150 h116" stroke="#5A2F22" stroke-width="8" stroke-linecap="round"/>
    </g>`;

    /* ---- carnet de Mamie sur le manteau ---- */
    const bookOnMantel = carnet(838, 268, .34, st.book || 'closed');

    /* ---- table + ustensiles ---- */
    const table = `<rect x="150" y="404" width="660" height="20" rx="8" fill="${P.woodL}"/>
      <rect x="150" y="424" width="660" height="10" fill="${P.woodD}"/>
      <rect x="186" y="434" width="16" height="80" fill="${P.woodD}"/>
      <rect x="758" y="434" width="16" height="80" fill="${P.woodD}"/>
      <ellipse cx="300" cy="398" rx="52" ry="12" fill="${P.cream}" stroke="#D9C7A6" stroke-width="2"/>
      <path d="M262,394 q38,14 76,0" stroke="#E0C6A4" stroke-width="3" fill="none"/>
      <rect x="470" y="384" width="120" height="16" rx="8" fill="#C98A46" transform="rotate(-8 530 392)"/>
      <circle cx="600" cy="394" r="14" fill="${P.cream}" stroke="#D9C7A6" stroke-width="2"/>
      <path d="M600,382 v24M588,394 h24" stroke="#E0C6A4" stroke-width="2"/>`;

    /* ---- suspensions (herbes, ail, casseroles) ---- */
    const hang = `<g class="n3-hang">
      <path d="M120,44V78" stroke="${P.woodD}" stroke-width="2"/>
      <path d="M104,78 q16,26 32,0Z" fill="#3F7A4A"/>
      <path d="M112,84 q8,22 16,0" fill="#4E8F58"/>
      <path d="M210,44V70" stroke="${P.woodD}" stroke-width="2"/>
      <circle cx="210" cy="80" r="11" fill="#F3E3C3" stroke="#C9B48A" stroke-width="1.6"/>
      <path d="M210,69 q6,-8 0,-12" stroke="#3F7A4A" stroke-width="2" fill="none"/>
      <path d="M700,44V76" stroke="${P.woodD}" stroke-width="2"/>
      <path d="M676,76 h48 l-6,26 h-36Z" fill="#8A7A70"/><path d="M676,76 h48" stroke="#5A4A42" stroke-width="3"/>
      <path d="M760,44V70" stroke="${P.woodD}" stroke-width="2"/>
      <path d="M744,70 h32 l-4,22 h-24Z" fill="#9AA0A6"/><path d="M744,70 h32" stroke="#5A4A42" stroke-width="3"/>
    </g>`;

    /* ---- sol ---- */
    let floor = '';
    for (let i = 0; i < 10; i++) floor += `<rect x="${-40 + i * 104}" y="470" width="104" height="120" fill="${i % 2 ? '#6A3A2A' : '#75412F'}"/>`;
    const rug = `<ellipse cx="480" cy="512" rx="330" ry="42" fill="${P.plum}" opacity=".55"/>
      <ellipse cx="480" cy="512" rx="300" ry="34" fill="none" stroke="${P.gold}" stroke-width="2.5" opacity=".5"/>`;

    /* ---- acteurs ---- */
    const actors =
      actor('sami', 214, 372, .96, false, ex.sami, cl.sami) +
      actor('mamie', 700, 366, 1.0, true, ex.mamie, cl.mamie);

    /* ---- jetons posés sur l'étagère pendant la phase B ---- */
    let tokens = '';
    if (st.tokens) {
      const cols = { makroud: 370, biscuits: 480, baklawa: 590 };
      ['makroud', 'biscuits', 'baklawa'].forEach(k => {
        for (let i = 0; i < (st.tokens[k] || 0); i++) {
          tokens += jeton(cols[k] - 18 + (i % 5) * 9, 300 + Math.floor(i / 5) * 10, .8, k);
        }
      });
    }

    /* ---- jeton tiré, en grand, au centre ---- */
    let drawn = '';
    if (st.drawn) {
      drawn = `<g class="n3-drawn" transform="translate(480,196)">${jeton(0, 0, 3.2, st.drawn)}</g>`;
    }

    const gold = st.golden ? `<rect x="-40" y="-20" width="1040" height="600" fill="#FFDF6B" opacity=".12" class="n3-goldwash"/>` : '';

    return DEFS +
      `<defs>
        <radialGradient id="n3HaloRed"><stop offset="0" stop-color="#FF6B6B" stop-opacity=".55"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
        <linearGradient id="n3Warm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FFB870" stop-opacity=".22"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></linearGradient>
      </defs>
      <g class="n3-scene" transform="translate(0,-46)">
        <rect x="-40" y="-160" width="1040" height="760" fill="${P.wall}"/>
        <rect x="-40" y="-160" width="1040" height="240" fill="${P.wallL}"/>
        ${tiles}
        <rect x="-40" y="290" width="1040" height="16" fill="${P.woodD}"/>
        <rect x="-40" y="306" width="1040" height="176" fill="#9A5236"/>
        ${beam}${window_}${clock}${hang}
        ${fire}${bookOnMantel}
        ${shelf}
        ${jarAt('makroud', 370)}${jarAt('biscuits', 480)}${jarAt('baklawa', 590)}
        ${tokens}${drawn}
        ${table}
        ${floor}${rug}
        <rect x="-40" y="-160" width="1040" height="760" fill="url(#n3Warm)" pointer-events="none"/>
        ${actors}
        ${gold}
        <rect id="n3dim" x="-300" y="-300" width="1600" height="1200" fill="#0A0820"
              opacity="${st.dim === undefined ? .1 : st.dim}" style="transition:opacity .8s"/>
      </g>`;
  }

  /* ------------------------------------------------------- tableau d'ouverture */
  /* Une illustration pleine page, dans le même vocabulaire graphique, pour le
     carton-titre du niveau (remplace la photo du niveau 2).                 */
  function tableau() {
    return `<svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" class="n3-tableau-svg">
      ${DEFS}
      <defs><radialGradient id="n3TabGlow"><stop offset="0" stop-color="#FFDF6B" stop-opacity=".85"/><stop offset="1" stop-color="#FFDF6B" stop-opacity="0"/></radialGradient></defs>
      <rect width="960" height="540" fill="#2A1B3D"/>
      <rect width="960" height="540" fill="url(#n3Warm)"/>
      <circle cx="480" cy="250" r="300" fill="url(#n3TabGlow)" opacity=".55"/>
      <rect x="120" y="330" width="720" height="18" rx="6" fill="${P.woodL}"/>
      <rect x="120" y="348" width="720" height="10" fill="${P.woodD}"/>
      ${bocal('makroud', 300, 330, 1.35, 'glow')}
      ${bocal('biscuits', 480, 330, 1.5, 'glow')}
      ${bocal('baklawa', 660, 330, 1.35, 'glow')}
      <g opacity=".9">${actor('mamie', 800, 430, 1.15, true, 'laser', '')}</g>
      <g opacity=".75">${actor('sami', 150, 440, 1.05, false, 'surprise', '')}</g>
    </svg>`;
  }

  return { cuisine, bocal, carnet, jeton, actor, badge, tableau, PAL: P };
})();
