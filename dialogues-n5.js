/* =====================================================================
   dialogues-n5.js — répliques du niveau 5 « L'Addition »
   ---------------------------------------------------------------------
   Règles héritées des niveaux 2 à 4 :
     - 6 mots maximum par bulle (sauf la phrase de Mamie, coupée en deux) ;
     - jamais « Faux » ni « Bonne réponse » ;
     - aucune aide, aucun indice : le joueur a déjà appris ;
     - ids stables n5_XX pour la voix off / le manifeste.
   `cam` déclenche une intention de caméra, `fx` un bruitage.
   ===================================================================== */
window.N5LINES = {
  /* ------------------------------------------------------------ ouverture */
  intro: [
    { id: 'n5_01', who: 'N', text: 'Le restaurant. Vingt heures. Enfin.', cap: '20 : 00 · L’Addition', cam: 'wide' },
    { id: 'n5_02', who: 'N', text: 'Le temps ne rembobine plus.', cam: 'clock' },
    { id: 'n5_03', who: 'Sami', text: 'Plus de bougies. Plus d’aide.', expr: 'surprise' },
    { id: 'n5_04', who: 'Mamie', text: 'Débrouille-toi, mon grand.', expr: 'sourire', cam: 'wide' },
    { id: 'n5_05', who: 'N', text: 'Trois moments. Trois leçons. Une addition.' }
  ],

  /* ---------------------------------------------------------- épisode 1 */
  ep1: [
    { id: 'n5_06', who: 'N', text: 'Épisode un. Le menu.', cap: 'Épisode 1 · Le Menu', cam: 'table' },
    { id: 'n5_07', who: 'Karim', text: 'Trois plats. Trois tables.', expr: 'defi', cam: 'chef' },
    { id: 'n5_08', who: 'Karim', text: 'Je choisis la table.', expr: 'rire' },
    { id: 'n5_09', who: 'Sami', text: 'Et moi, le plat.', expr: 'neutre' },
    { id: 'n5_10', who: 'N', text: 'Sers le bon plat.', cam: 'table' }
  ],
  ep1Good: [
    { id: 'n5_11', who: 'N', text: 'Le cuisinier hoche la tête.', fx: 'ding' },
    { id: 'n5_12', who: 'Karim', text: 'Ce plat me plaît.', expr: 'sourire' }
  ],
  ep1Bad: [
    { id: 'n5_13', who: 'N', text: 'Le cuisinier hausse les épaules.', fx: 'clic' },
    { id: 'n5_14', who: 'Karim', text: 'Bof. Pas terrible.', expr: 'neutre' }
  ],
  ep1Win: [
    { id: 'n5_15', who: 'N', text: 'Le menu est compris.', cap: 'Épisode réussi', fx: 'ding' },
    { id: 'n5_16', who: 'Sami', text: 'Daube. Fenêtre. Toujours.', expr: 'etincelles' }
  ],
  ep1Lose: [
    { id: 'n5_17', who: 'N', text: 'Le menu reste flou.', cap: 'Épisode manqué' },
    { id: 'n5_18', who: 'Sami', text: 'J’ai servi au hasard.', expr: 'sueur' }
  ],

  /* ---------------------------------------------------------- épisode 2 */
  ep2: [
    { id: 'n5_19', who: 'N', text: 'Épisode deux. Le jardin.', cap: 'Épisode 2 · Les Trois Portes', cam: 'garden' },
    { id: 'n5_20', who: 'N', text: 'Trois portes. Un serveur.', cam: 'doors' },
    { id: 'n5_21', who: 'Karim', text: 'Une porte reste fermée.', expr: 'defi' },
    { id: 'n5_22', who: 'Sami', text: 'Laquelle ?', expr: 'hesitation' },
    { id: 'n5_23', who: 'N', text: 'Une porte ne sert à rien.' }
  ],
  ep2Dist: [
    { id: 'n5_24', who: 'N', text: 'Dix jetons. Trois portes.', cap: 'Répartis les dix jetons', cam: 'doors' },
    { id: 'n5_25', who: 'Sami', text: 'À moi de choisir.', expr: 'neutre' },
    { id: 'n5_26', who: 'N', text: 'Le serveur garde une porte.' }
  ],
  ep2Win: [
    { id: 'n5_27', who: 'N', text: 'Les portes s’ouvrent.', cap: 'Épisode réussi', fx: 'magie' },
    { id: 'n5_28', who: 'Karim', text: 'Tu m’as bien eu.', expr: 'rire' }
  ],
  ep2Lose: [
    { id: 'n5_29', who: 'N', text: 'Le serveur sourit trop.', cap: 'Épisode manqué' },
    { id: 'n5_30', who: 'Sami', text: 'J’ai laissé une porte.', expr: 'sueur' }
  ],

  /* ---------------------------------------------------------- épisode 3 */
  ep3: [
    { id: 'n5_31', who: 'N', text: 'Épisode trois. Le passage.', cap: 'Épisode 3 · Le Passage du Serveur', cam: 'corridor' },
    { id: 'n5_32', who: 'Karim', text: 'Pousse-toi, le serveur.', expr: 'defi' },
    { id: 'n5_33', who: 'Sami', text: 'Mon plateau est plein.', expr: 'sueur' },
    { id: 'n5_34', who: 'N', text: 'Un seul passe.' }
  ],
  ep3Phones: [
    { id: 'n5_35', who: 'N', text: 'Les écouteurs. Encore une fois.', cap: 'S’engager', fx: 'ecouteurs' },
    { id: 'n5_36', who: 'Sami', text: 'Je ne peux plus reculer.', expr: 'defi' },
    { id: 'n5_37', who: 'Karim', text: 'D’accord. Je cède.', expr: 'sourire' }
  ],
  ep3Crash: [
    { id: 'n5_38', who: 'N', text: 'Tout se casse.', fx: 'verre' },
    { id: 'n5_39', who: 'Karim', text: 'Aïe. Mon plateau.', expr: 'panique' }
  ],
  ep3Pass: [
    { id: 'n5_40', who: 'Karim', text: 'Merci, le serveur.', expr: 'sourire' },
    { id: 'n5_41', who: 'Sami', text: 'Un seul passe.', expr: 'etincelles' }
  ],
  ep3Win: [
    { id: 'n5_42', who: 'N', text: 'Le passage est libre.', cap: 'Épisode réussi', fx: 'ding' },
    { id: 'n5_43', who: 'Sami', text: 'J’ai trouvé la mesure.', expr: 'etincelles' }
  ],
  ep3Lose: [
    { id: 'n5_44', who: 'N', text: 'Le plateau tremble encore.', cap: 'Épisode manqué' },
    { id: 'n5_45', who: 'Sami', text: 'J’ai forcé, ou trop reculé.', expr: 'sueur' }
  ],

  /* ------------------------------------------------------------- bilans */
  bilan: [
    { id: 'n5_46', who: 'N', text: 'Trois épreuves. Une seule addition.', cap: 'L’Addition', cam: 'clock' },
    { id: 'n5_47', who: 'Mamie', text: 'Venez. On va souffler.', expr: 'sourire' }
  ],

  /* ------------------------------------------------------- cinématique fin */
  finale: [
    { id: 'n5_48', who: 'Mamie', text: 'Je voulais que vous appreniez' },
    { id: 'n5_49', who: 'Mamie', text: 'à vous parler.' }
  ]
};

/* Index à plat : id -> { who, text } — couverture voix / manifeste. */
window.N5LINE_INDEX = (function () {
  const out = {};
  for (const k in window.N5LINES) {
    window.N5LINES[k].forEach(l => { out[l.id] = { who: l.who, text: l.text, group: k }; });
  }
  return out;
})();
