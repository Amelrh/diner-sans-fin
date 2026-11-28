/* =====================================================================
   decor-n2.js — décor, gâteau, expressions et états d'animation du niveau 2
   ---------------------------------------------------------------------
   Le projet ne contient AUCUNE image : tout est dessiné en SVG par fox() et
   room() dans script.js. Le niveau 2 suit la même grammaire (aucune rupture
   de style) et ajoute :
     - salle()      la salle à manger « gros gâteau » (table centrale, 20:00)
     - cakeSVG()    le gâteau à trois étages, avec états porté / tombé
     - actor()      un personnage + son expression + sa classe d'animation
     - badge()      les pictogrammes d'expression (!, cœur, sueur, laser…)
   Les assets SVG autonomes (vignette, planche d'expressions) sont dans
   assets/n2/ et servent à la fiche du niveau + à la bible graphique.
   ===================================================================== */
window.N2ART = (function () {
  const D = '#3B2A1A', W = '#FFF';
  const P = {
    cream: '#FFF4DE', sponge: '#F2C48A', spongeD: '#D9A05F',
    icing: '#F6A5B8', icingD: '#E07E96', choco: '#7A4A2A',
    gold: '#F4B942', glow: '#FFDF6B', mint: '#5FD3CE', plum: '#7A4EAB'
  };

  /* ---------------------------------------------------------------- gâteau */
  /* state : 'idle' | 'carry' | 'fall' | 'cut'
     lift  : 0..1 (porté)
     tilt  : degrés                                                       */
  function cakeSVG(x, y, s, state, tilt) {
    state = state || 'idle'; tilt = tilt || 0;
    const g = [];
    /* plateau */
    g.push(`<ellipse cx="0" cy="6" rx="96" ry="15" fill="#E8DCC8"/>
            <ellipse cx="0" cy="2" rx="96" ry="15" fill="#FFF9EC"/>
            <ellipse cx="0" cy="2" rx="80" ry="10" fill="#F1E4CE"/>`);
    /* étage bas */
    g.push(`<rect x="-78" y="-58" width="156" height="60" rx="12" fill="${P.sponge}"/>
            <rect x="-78" y="-58" width="156" height="16" rx="8" fill="${P.icing}"/>
            <path d="M-78,-42 q10,12 20,0 q10,12 20,0 q10,12 20,0 q10,12 20,0 q10,12 20,0 q10,12 20,0 q10,12 20,0 q10,12 20,0"
                  fill="${P.icing}" opacity=".95"/>
            <rect x="-78" y="-20" width="156" height="6" fill="${P.spongeD}" opacity=".5"/>`);
    /* étage moyen */
    g.push(`<rect x="-58" y="-104" width="116" height="50" rx="10" fill="${P.sponge}"/>
            <rect x="-58" y="-104" width="116" height="14" rx="7" fill="${P.cream}"/>
            <path d="M-58,-90 q9,10 18,0 q9,10 18,0 q9,10 18,0 q9,10 18,0 q9,10 18,0 q9,10 18,0"
                  fill="${P.cream}"/>
            <circle cx="-30" cy="-78" r="4" fill="${P.icingD}"/><circle cx="0" cy="-74" r="4" fill="${P.mint}"/>
            <circle cx="30" cy="-78" r="4" fill="${P.icingD}"/>`);
    /* étage haut */
    g.push(`<rect x="-38" y="-142" width="76" height="42" rx="9" fill="${P.sponge}"/>
            <rect x="-38" y="-142" width="76" height="12" rx="6" fill="${P.icing}"/>
            <path d="M-38,-130 q8,9 16,0 q8,9 16,0 q8,9 16,0 q8,9 16,0" fill="${P.icing}"/>
            <path d="M-38,-104 q8,8 16,0 q8,8 16,0 q8,8 16,0 q8,8 16,0" fill="${P.cream}" opacity=".9"/>`);
    /* bougies + flammes */
    for (let i = -1; i <= 1; i++) {
      const cx = i * 20;
      g.push(`<rect x="${cx - 2.5}" y="-168" width="5" height="28" rx="2" fill="${i ? P.mint : P.plum}"/>
              <rect x="${cx - 2.5}" y="-168" width="2" height="28" fill="#fff" opacity=".35"/>
              <g class="n2-flame" style="animation-delay:${(i + 1) * .18}s">
                <circle cx="${cx}" cy="-175" r="7" fill="${P.glow}" opacity=".35"/>
                <path d="M${cx},-184 q4,7 0,11 q-4,-4 0,-11Z" fill="${P.glow}"/>
                <path d="M${cx},-180 q2,4 0,6 q-2,-2 0,-6Z" fill="#FFF6C0"/>
              </g>`);
    }
    /* cerise */
    g.push(`<circle cx="0" cy="-146" r="7" fill="#D94A4A"/><circle cx="-2" cy="-148" r="2" fill="#FF9A9A"/>
            <path d="M0,-152 q4,-8 9,-9" stroke="#3F7A4A" stroke-width="2" fill="none"/>`);
    const cls = 'n2-cake n2-cake-' + state;
    return `<g class="${cls}" transform="translate(${x},${y}) scale(${s || 1}) rotate(${tilt})">${g.join('')}</g>`;
  }

  /* ---------------------------------------------------------------- acteur */
  /* k : sami|sara|karim|mamie — expr : voir EXPR — cls : classes CSS       */
  function actor(k, x, y, z, fl, expr, cls) {
    const id = 'n2-' + k;
    return `<g id="${id}" class="n2-actor ${cls || ''}" data-expr="${expr || 'neutre'}"
              transform="translate(${x},${y}) scale(${fl ? -z : z},${z})">
              <g class="n2-body">${fox(k)}</g>
              ${badge(expr, 0, -62)}
            </g>`;
  }

  /* ------------------------------------------------------- expressions */
  /* Les expressions sont dessinées PAR-DESSUS le renard (pas de nouveaux
     portraits) : c'est le choix de production du projet, qui n'a aucune
     image. Chaque pictogramme est animé en CSS.                          */
  function badge(expr, x, y) {
    switch (expr) {
      case 'surprise':
        return `<g class="n2-ex n2-ex-surprise" transform="translate(${x + 46},${y + 6})">
          <path d="M0,-26V-4" stroke="${P.glow}" stroke-width="8" stroke-linecap="round"/>
          <circle cx="0" cy="8" r="5" fill="${P.glow}"/></g>`;
      case 'rire':
        return `<g class="n2-ex n2-ex-rire" transform="translate(${x + 40},${y - 4})">
          <path d="M0,0q6,-10 12,0M18,-6q6,-10 12,0" stroke="${P.glow}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
      case 'laser':
        return `<g class="n2-ex n2-ex-laser" transform="translate(${x},${y + 44})">
          <path d="M-40,0L-150,-14M40,0L150,-14" stroke="#FF4D4D" stroke-width="5" stroke-linecap="round" opacity=".85"/>
          <circle cx="0" cy="0" r="16" fill="#FF4D4D" opacity=".35"/></g>`;
      case 'gourmand':
        return `<g class="n2-ex n2-ex-gourmand" transform="translate(${x + 44},${y + 2})">
          <path d="M0,0q7,-9 14,0q-7,9 -14,0Z" fill="#FF8A7A"/><circle cx="7" cy="2" r="2" fill="#fff" opacity=".6"/></g>`;
      case 'sueur':
        return `<g class="n2-ex n2-ex-sueur" transform="translate(${x + 34},${y + 14})">
          <path d="M0,0q7,10 0,14q-7,-4 0,-14Z" fill="#8FD8FF"/></g>`;
      case 'coeur':
        return `<g class="n2-ex n2-ex-coeur" transform="translate(${x + 40},${y - 2})">
          <path d="M0,6C-9,-2 -4,-12 0,-7C4,-12 9,-2 0,6Z" fill="#FF8A7A"/></g>`;
      case 'etincelles':
        return `<g class="n2-ex n2-ex-etincelles" transform="translate(${x},${y - 8})">
          <path d="M0,-14V-4M-10,-9H10M-7,-2l5,5M7,-2l-5,5" stroke="${P.glow}" stroke-width="2.5" stroke-linecap="round"/></g>`;
      default:
        return '';
    }
  }

  /* ---------------------------------------------------------------- salle */
  /* st = { cake:'idle'|'carry'|'fall'|'cut', tilt, expr:{...}, cls:{...},
            golden:bool, dim:0..1, showCake:bool, plates:[..] }            */
  function salle(st) {
    st = st || {};
    const ex = st.expr || {}, cl = st.cls || {};
    let w = '', fl = '';
    for (let i = 0; i < 14; i++) w += `<rect x="${-40 + i * 80}" y="-150" width="40" height="480" fill="#96502F"/>`;
    for (let i = -8; i <= 8; i++) fl += `<path d="M${480 + i * 30},330L${480 + i * 130},540" stroke="#5A2F22" stroke-width="2"/>`;

    const lamp = x => `<path d="M${x},0V48" stroke="${D}" stroke-width="3"/>
      <path d="M${x - 44},102L${x + 44},102L${x + 22},54H${x - 22}Z" fill="#E8A33D"/>
      <path d="M${x - 44},102L${x + 44},102" stroke="#C98A2E" stroke-width="3"/>
      <circle cx="${x}" cy="112" r="150" fill="url(#gHalo)" class="gw"/>`;

    /* guirlande */
    let bunt = '';
    for (let j = 0; j <= 14; j++) {
      const t = j / 14, x = 250 + t * 460,
        y = (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * 74 + t * t * 16;
      bunt += `<path d="M${x - 9},${y}L${x + 9},${y}L${x},${y + 24}Z" fill="${['#F4B942', '#7A4EAB', '#5FD3CE', '#FF8A7A'][j % 4]}"/>`;
    }

    /* buffet + horloge + fenêtre */
    const sideboard = `<rect x="20" y="176" width="150" height="14" fill="#5A3A2A"/>
      <rect x="30" y="190" width="130" height="140" fill="#8A7A70"/>
      <rect x="52" y="216" width="86" height="108" fill="#2B1B1B"/>
      <path d="M72,324Q68,278 92,254Q92,284 106,270Q120,294 120,324Z" fill="#FF8A2A" class="fl"/>
      <path d="M88,324Q93,296 102,288Q112,302 110,324Z" fill="#FFD166"/>
      <circle cx="95" cy="286" r="120" fill="url(#gHalo)" class="gw"/>`;

    const clockG = clock ? clock(872, 128, 32) : '';

    /* table */
    const table = `<rect x="238" y="372" width="484" height="26" rx="10" fill="#7A4A2A"/>
      <rect x="238" y="398" width="484" height="12" fill="#5A2F22"/>
      <rect x="252" y="410" width="18" height="96" fill="#5A2F22"/>
      <rect x="690" y="410" width="18" height="96" fill="#5A2F22"/>
      <rect x="238" y="366" width="484" height="10" rx="5" fill="#FFF4DE"/>`;

    /* assiettes + couverts (décor de table) */
    const plates = [[300, 388], [360, 388], [600, 388], [660, 388]]
      .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="8" fill="#FFF9EC" stroke="#E8DCC8"/>
        <ellipse cx="${x}" cy="${y}" rx="16" ry="4.5" fill="#F1E4CE"/>`).join('');

    /* chaises vides de chaque côté */
    const chairs = `<rect x="196" y="300" width="64" height="120" rx="14" fill="#7A3F3A"/>
      <rect x="204" y="310" width="48" height="100" rx="10" fill="#8E4B44"/>
      <rect x="700" y="300" width="64" height="120" rx="14" fill="#7A3F3A"/>
      <rect x="708" y="310" width="48" height="100" rx="10" fill="#8E4B44"/>`;

    const cakeState = st.cake || 'idle';
    const cake = st.showCake === false ? '' :
      (cakeState === 'fall'
        ? cakeSVG(430, 470, 1, 'fall', 78) + `<g class="n2-splat">
             <ellipse cx="470" cy="486" rx="150" ry="26" fill="#F6A5B8" opacity=".9"/>
             <ellipse cx="470" cy="482" rx="120" ry="18" fill="#FFF4DE" opacity=".85"/>
             <circle cx="330" cy="492" r="9" fill="#F2C48A"/><circle cx="620" cy="488" r="11" fill="#F6A5B8"/>
             <circle cx="600" cy="500" r="6" fill="#F2C48A"/><circle cx="352" cy="504" r="7" fill="#FFF4DE"/></g>`
        : cakeSVG(480, cakeState === 'carry' ? 358 : 386, cakeState === 'carry' ? 1.06 : 1,
                  cakeState, st.tilt || 0));

    const actors =
      actor('karim', 132, 322, .95, false, ex.karim, cl.karim) +
      actor('sami', 372, 300, .92, false, ex.sami, cl.sami) +
      actor('sara', 588, 300, .92, false, ex.sara, cl.sara) +
      actor('mamie', 826, 312, .95, false, ex.mamie, cl.mamie);

    const gold = st.golden ? `<rect x="-40" y="-20" width="1040" height="580" fill="#FFDF6B" opacity=".13" class="n2-goldwash"/>` : '';

    return DEFS +
      `<g class="n2-scene" transform="translate(0,-58)">
        <rect x="-40" y="-150" width="1040" height="710" fill="#6B3A2A"/>
        <rect x="-40" y="-150" width="1040" height="480" fill="#A85C3A"/>${w}
        <rect x="-40" y="246" width="1040" height="84" fill="#5B3A7A"/>
        <rect x="-40" y="242" width="1040" height="6" fill="#F4B942"/>
        <rect x="-40" y="326" width="1040" height="10" fill="#8A3F2B"/>
        <rect x="-40" y="334" width="1040" height="210" fill="#6A3A2A"/>${fl}
        <ellipse cx="480" cy="470" rx="410" ry="62" fill="#7A4EAB" opacity=".8"/>
        <ellipse cx="480" cy="470" rx="376" ry="50" fill="none" stroke="#F4B942" stroke-width="3" opacity=".65"/>
        ${lamp(250)}${lamp(710)}
        <path d="M250,18Q480,140 710,18" stroke="${D}" stroke-width="2" fill="none"/>${bunt}
        ${sideboard}${clockG}
        <rect x="800" y="52" width="92" height="286" rx="8" fill="#5A3A2A"/>
        <rect x="816" y="186" width="60" height="132" rx="4" fill="#3B2418"/>
        <path d="M846,196V282" stroke="#E8A33D" stroke-width="3"/>
        <circle cx="846" cy="296" r="10" fill="#E8A33D"/>
        ${chairs}${table}${plates}
        ${cake}
        ${actors}
        ${gold}
        <rect id="n2dim" x="-300" y="-300" width="1600" height="1100" fill="#0A0820" opacity="${st.dim === undefined ? .16 : st.dim}" style="transition:opacity 1.2s"/>
      </g>`;
  }

  return { salle, cakeSVG, actor, badge, PAL: P };
})();
