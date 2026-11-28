/* =====================================================================
   dialogues-n4.js — toutes les répliques du niveau 4 « Le couloir étroit »
   ---------------------------------------------------------------------
   Mêmes règles que les niveaux 2 et 3 :
     - zéro écran de texte, bulles de 6 mots maximum ;
     - jamais « Faux / Bonne réponse » ;
     - les règles sont dites par Karim, pas par un didacticiel ;
     - chaque réplique a un id stable (n4_XX) pour l'enregistrement voix.
   Le champ `cam` déclenche une intention de caméra (zoom, travelling,
   focus plateaux, focus couloir) au moment où la bulle s'affiche.
   Si un MP3 manque, voix-off.js renvoie false et le jeu retombe sur le
   moteur cartoon (VOX) : rien ne casse.
   ===================================================================== */
window.N4LINES = {
  /* ------------------------------------------------------- intro cinématique */
  intro: [
    { id: 'n4_01', who: 'N', text: 'Le couloir. Vingt heures. Encore.', cap: '20 : 00 · Le couloir', cam: 'hall' },
    { id: 'n4_02', who: 'N', text: 'Sami d’un côté. Karim de l’autre.', cam: 'travel' },
    { id: 'n4_03', who: 'Karim', text: 'Je passe !', expr: 'defi', cam: 'zoom' },
    { id: 'n4_04', who: 'Sami', text: 'Moi aussi !', expr: 'surprise' },
    { id: 'n4_05', who: 'Karim', text: 'Alors bonne chance.', expr: 'sourire', cam: 'tray' },
    { id: 'n4_06', who: 'N', text: 'Deux plateaux. Un couloir trop étroit.', cam: 'tray' },
    { id: 'n4_07', who: 'N', text: 'Les verres tremblent déjà.', fx: 'clin' }
  ],

  /* ---------------------------------------------------------------- règles */
  regles: [
    { id: 'n4_08', who: 'Karim', text: 'Un seul passe. Devine qui.', expr: 'defi', cam: 'hall' },
    { id: 'n4_09', who: 'Sami', text: 'Et si on avance tous les deux ?', expr: 'sueur' },
    { id: 'n4_10', who: 'Karim', text: 'Tout se casse.', expr: 'rire' },
    { id: 'n4_11', who: 'N', text: 'Avancer. Ou céder. À toi.' }
  ],

  /* ------------------------------------------------------ série A : réactions */
  crash: [
    { id: 'n4_12', who: 'N', text: 'Tout se casse.', cap: '💥 Casse', fx: 'verre' },
    { id: 'n4_13', who: 'Karim', text: 'Aïe. Mes verres.', expr: 'panique' },
    { id: 'n4_14', who: 'Sami', text: 'Les miens aussi.', expr: 'sueur' }
  ],
  samiPasse: [
    { id: 'n4_15', who: 'Sami', text: 'Pardon ! Pardon !', expr: 'etincelles' },
    { id: 'n4_16', who: 'Karim', text: 'Tu me dois un thé.', expr: 'sourire' }
  ],
  karimPasse: [
    { id: 'n4_17', who: 'Karim', text: 'Merci, cousin.', expr: 'sourire' },
    { id: 'n4_18', who: 'Sami', text: 'J’ai failli tout lâcher.', expr: 'sueur' }
  ],
  deuxCedent: [
    { id: 'n4_19', who: 'N', text: 'Deux pas de recul. Personne ne passe.' },
    { id: 'n4_20', who: 'Karim', text: 'Après toi. Non, après toi.', expr: 'rire' }
  ],

  /* --------------------------------------------------- série B : écouteurs */
  serieB: [
    { id: 'n4_21', who: 'N', text: 'Une nouvelle icône. Des écouteurs.', cap: 'Série B · Les écouteurs', fx: 'tension' },
    { id: 'n4_22', who: 'Sami', text: 'Je ne t’entends pas !', expr: 'defi' },
    { id: 'n4_23', who: 'Karim', text: 'Quoi ? Je n’entends rien !', expr: 'surprise' },
    { id: 'n4_24', who: 'N', text: 'Les écouteurs ferment une porte.' }
  ],
  phonesOn: [
    { id: 'n4_25', who: 'Sami', text: 'Je ne peux plus reculer.', expr: 'defi', fx: 'ecouteurs' },
    { id: 'n4_26', who: 'Karim', text: 'D’accord. Je cède.', expr: 'sourire' },
    { id: 'n4_27', who: 'N', text: 'Il sait que tu n’entendras pas.' }
  ],
  phonesIgnored: [
    { id: 'n4_28', who: 'N', text: 'Les écouteurs restent dans la poche.' }
  ],

  /* ------------------------------------------- série C : Karim s'engage */
  serieC: [
    { id: 'n4_29', who: 'N', text: 'Karim met ses écouteurs.', cap: 'Série C · Le piège', fx: 'ecouteurs' },
    { id: 'n4_30', who: 'Karim', text: 'Quoi ? Je n’entends rien !', expr: 'defi' },
    { id: 'n4_31', who: 'Sami', text: 'Il ne m’entend plus.', expr: 'panique' },
    { id: 'n4_32', who: 'N', text: 'S’il fonce, il ne s’arrêtera pas.' }
  ],
  karimEngage: [
    { id: 'n4_33', who: 'N', text: 'Il ne t’a pas entendu.' },
    { id: 'n4_34', who: 'Karim', text: 'Pardon ! Je n’entends rien !', expr: 'rire' }
  ],

  /* ------------------------------------------------------------- fins */
  finDoree: [
    { id: 'n4_35', who: 'N', text: 'Le silence s’installe. Doré.', cap: 'Silence doré' },
    { id: 'n4_36', who: 'Sami', text: 'J’ai posé mes écouteurs.', expr: 'etincelles' },
    { id: 'n4_37', who: 'Karim', text: 'Et moi, j’ai cédé.', expr: 'sourire' },
    { id: 'n4_38', who: 'N', text: 'Un seul passe. Mais personne ne casse.' }
  ],
  finTiedeCalme: [
    { id: 'n4_43', who: 'N', text: 'Le silence s’installe. Personne n’a cassé. Mais personne n’a vraiment choisi.', cap: 'Silence tiède' },
    { id: 'n4_44', who: 'Karim', text: 'On a reculé tous les deux. On est polis, quoi.', expr: 'sourire' },
    { id: 'n4_45', who: 'Sami', text: 'Poli, c’est pas pareil que malin.', expr: 'sueur' },
    { id: 'n4_46', who: 'N', text: 'Le couloir attend la prochaine boucle.' }
  ],
  finTiede: [
    { id: 'n4_39', who: 'N', text: 'Le silence s’installe. Tiède.', cap: 'Silence tiède' },
    { id: 'n4_40', who: 'Karim', text: 'On a encore cassé des verres.', expr: 'panique' },
    { id: 'n4_41', who: 'Sami', text: 'Mamie va entendre ça.', expr: 'sueur' },
    { id: 'n4_42', who: 'N', text: 'Le couloir attend la prochaine boucle.' }
  ]
};

/* Index à plat : id -> { who, text } — couverture voix / manifeste. */
window.N4LINE_INDEX = (function () {
  const out = {};
  for (const k in window.N4LINES) {
    window.N4LINES[k].forEach(l => { out[l.id] = { who: l.who, text: l.text, group: k }; });
  }
  return out;
})();
