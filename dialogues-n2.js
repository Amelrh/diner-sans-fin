/* =====================================================================
   dialogues-n2.js — toutes les répliques du niveau 2 « Le Gros Gâteau »
   ---------------------------------------------------------------------
   Règles du GDD respectées :
     - zéro écran de texte, bulles courtes (6 mots en moyenne) ;
     - aucune formulation « Faux / Bonne réponse » ;
     - les règles du jeu sont dites par Mamie, pas par un didacticiel ;
     - chaque réplique a un id stable (n2_XX) pour l'enregistrement voix.
   Les ids sont aussi écrits dans outils-voix/lines-n2.json pour que
   build_voices.py puisse produire les prises (voir AUDIT-NIVEAU-2.md).
   Tant que les MP3 n'existent pas, voix-off.js renvoie false et le jeu
   retombe automatiquement sur le moteur cartoon (VOX) : rien ne casse.
   ===================================================================== */
window.N2LINES = {
  /* ---------------------------------------------------------- introduction */
  intro: [
    { id: 'n2_01', who: 'N', text: 'Vingt heures. Encore.', cap: '20 : 00 · Le gros gâteau' },
    { id: 'n2_02', who: 'N', text: 'Cette fois, le gâteau est arrivé. Il est… énorme.' },
    { id: 'n2_03', who: 'Sami', text: 'C’est un gâteau ou une colline ?', expr: 'surprise' },
    { id: 'n2_04', who: 'Karim', text: 'C’est un gâteau. Un très gros gâteau.', expr: 'gourmand', fx: 'rire' },
    { id: 'n2_05', who: 'Sara', text: 'Il est trop grand pour la table.' },
    { id: 'n2_06', who: 'Mamie', text: 'On le porte à deux. Ou on grignote.', expr: 'laser' },
    { id: 'n2_07', who: 'Mamie', text: 'À toi de voir, mon grand.' },
    { id: 'n2_08', who: 'Sami', text: 'Tout seul, il me tombe dessus. J’ai compris.' },
    { id: 'n2_09', who: 'N', text: 'Sara grignote. Toujours. Pour l’instant.' }
  ],

  /* --------------------------------------------------- manches 1 à 3 (Sara prudente) */
  prudent: [
    { id: 'n2_10', who: 'Sara', text: 'Moi je suis une fille de confiance… jusqu’au dessert.' },
    { id: 'n2_11', who: 'Sara', text: 'Je grignote. C’est plus sûr.' },
    { id: 'n2_12', who: 'Karim', text: 'Moi je dis : on le porte !', expr: 'gourmand' },
    { id: 'n2_13', who: 'Mamie', text: 'Doucement, mes petits.' }
  ],

  /* --------------------------------------------------- manches 4+ (Sara copieuse) */
  copie: [
    { id: 'n2_31', who: 'N', text: 'Sara relève la tête. Elle te regarde.' },
    { id: 'n2_32', who: 'Sara', text: 'Je note tout. Même toi.', expr: 'etincelles' },
    { id: 'n2_33', who: 'Sami', text: 'Elle copie ce que je viens de faire ?', expr: 'surprise' }
  ],

  /* ------------------------------------------------------------- réactions */
  porterSeul: [
    { id: 'n2_14', who: 'Karim', text: 'Hé, tu portes tout seul ?', expr: 'surprise' },
    { id: 'n2_15', who: 'N', text: 'Le gâteau penche.', fx: 'grince' },
    { id: 'n2_16', who: 'N', text: 'BADABOUM.', fx: 'chute' },
    { id: 'n2_17', who: 'Karim', text: 'HA ! Il a glissé !', expr: 'rire', fx: 'rire' },
    { id: 'n2_18', who: 'Sara', text: 'Tu portais tout seul, aussi.' },
    { id: 'n2_19', who: 'Mamie', text: 'Mon pauvre chou.', expr: 'sueur' },
    { id: 'n2_20', who: 'Sami', text: 'J’ai payé. Mais j’ai compris.', expr: 'sueur' }
  ],

  /* Sara porte seule (le joueur a grignoté) : le gag est symétrique. */
  porterSeulSara: [
    { id: 'n2_48', who: 'Sara', text: 'Toute seule… ça glisse.', expr: 'sueur' },
    { id: 'n2_49', who: 'N', text: 'BADABOUM.', fx: 'chute' },
    { id: 'n2_50', who: 'Karim', text: 'HA ! Sara aussi !', expr: 'rire', fx: 'rire' },
    { id: 'n2_51', who: 'Sami', text: 'Je grignotais. Tranquille.', expr: 'gourmand' },
    { id: 'n2_52', who: 'Mamie', text: 'Personne ne porte tout seul.', expr: 'laser' }
  ],

  porterDeux: [
    { id: 'n2_21', who: 'N', text: 'À deux, le gâteau tient.', fx: 'pas' },
    { id: 'n2_22', who: 'Sara', text: 'Ah. C’était donc ça.', expr: 'surprise' },
    { id: 'n2_23', who: 'Karim', text: 'Miam ! Miam !', expr: 'gourmand', fx: 'rire' },
    { id: 'n2_24', who: 'Mamie', text: 'Voilà. Ensemble.', expr: 'coeur' }
  ],

  grignoter: [
    { id: 'n2_25', who: 'N', text: 'On grignote. C’est sûr. C’est tiède.' },
    { id: 'n2_26', who: 'Mamie', text: 'C’est bien aussi, tu sais.' }
  ],

  /* ------------------------------------------------------------ rembobiner */
  rewind: [
    { id: 'n2_27', who: 'Sami', text: 'Attends… je rembobine.' },
    { id: 'n2_28', who: 'N', text: 'La scène rejoue. Sara refait pareil.' },
    { id: 'n2_29', who: 'Sami', text: 'Elle a refait exactement pareil.', expr: 'surprise' }
  ],
  noCandle: [
    { id: 'n2_30', who: 'N', text: 'Plus de bougie. Le temps tient bon.' }
  ],

  /* ------------------------------------------------------------------ pari */
  pari: [
    { id: 'n2_34', who: 'Sara', text: 'Pari : si tu portes, je fais quoi ?' },
    { id: 'n2_35', who: 'Sara', text: 'Réfléchis bien. Une part en jeu.' }
  ],
  pariPerdu: [{ id: 'n2_36', who: 'Sara', text: 'Perdu. Tu me connais mal.', expr: 'rire' }],
  pariGagne: [{ id: 'n2_37', who: 'Sara', text: 'Gagné. Tu me connais.', expr: 'coeur' }],

  /* --------------------------------------------------------------- fins */
  finDoree: [
    { id: 'n2_38', who: 'N', text: 'Le silence s’installe. Doré.', cap: 'Silence doré' },
    { id: 'n2_39', who: 'Mamie', text: 'Voilà. Ensemble, toujours.', expr: 'coeur', fx: 'win' },
    { id: 'n2_40', who: 'Karim', text: 'Le plus gros morceau, c’était ça.', expr: 'rire', fx: 'rire' },
    { id: 'n2_41', who: 'Sara', text: 'Je note : Sami a insisté.' },
    { id: 'n2_42', who: 'Sami', text: 'Le gâteau peut être coupé.', expr: 'etincelles' }
  ],
  finDoreePersist: [
    { id: 'n2_47', who: 'Mamie', text: 'Tu es tombé. Et tu as recommencé.', expr: 'coeur' }
  ],
  finTiede: [
    { id: 'n2_43', who: 'N', text: 'Le silence s’installe. Tiède.', cap: 'Silence tiède' },
    { id: 'n2_44', who: 'Mamie', text: 'C’est bien. C’est sûr.' },
    { id: 'n2_45', who: 'Karim', text: 'Y avait plus de gâteau ?', expr: 'surprise' },
    { id: 'n2_46', who: 'Sami', text: 'On a mangé. C’est déjà ça.' }
  ]
};

/* Index à plat : id -> { who, text } — utilisé pour vérifier la couverture
   voix et pour générer le manifeste. */
window.N2LINE_INDEX = (function () {
  const out = {};
  for (const k in window.N2LINES) window.N2LINES[k].forEach(l => { out[l.id] = { who: l.who, text: l.text, group: k }; });
  return out;
})();
