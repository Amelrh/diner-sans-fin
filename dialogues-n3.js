/* =====================================================================
   dialogues-n3.js — toutes les répliques du niveau 3 « Les bocaux de Mamie »
   ---------------------------------------------------------------------
   Règles du GDD respectées :
     - zéro écran de texte, bulles de 6 mots maximum ;
     - aucune formulation « Faux / Bonne réponse » ;
     - les règles sont dites par Mamie, jamais par un didacticiel ;
     - chaque réplique a un id stable (n3_XX) pour l'enregistrement voix.
   Les ids sont repris dans outils-voix/lines-n3.json : les prises sont
   fabriquées avec le MÊME casting que l'introduction (cast.py), donc Sami,
   Sara, Karim, Mamie et le narrateur gardent leur voix d'un niveau à l'autre.
   Si un MP3 manque, voix-off.js renvoie false et le jeu retombe sur le
   moteur cartoon (VOX) : rien ne casse.
   ===================================================================== */
window.N3LINES = {
  /* ---------------------------------------------------------- introduction */
  intro: [
    { id: 'n3_01', who: 'N', text: 'La cuisine. Vingt heures. Encore.', cap: '20 : 00 · La cuisine de Mamie' },
    { id: 'n3_02', who: 'N', text: 'Trois bocaux brillent sur l’étagère.' },
    { id: 'n3_03', who: 'Mamie', text: 'Mon petit…', expr: 'laser' },
    { id: 'n3_04', who: 'Mamie', text: 'Je te connais depuis toujours.', expr: 'laser' },
    { id: 'n3_05', who: 'Sami', text: 'Heu…', expr: 'sueur' },
    { id: 'n3_06', who: 'Mamie', text: 'C’est exactement le problème.', expr: 'triomphe' },
    { id: 'n3_07', who: 'N', text: 'Elle ouvre son carnet. Page un.' },
    { id: 'n3_08', who: 'Mamie', text: 'Un bocal. Une leçon.' }
  ],

  /* ------------------------------------------------------- règles (phase A) */
  regles: [
    { id: 'n3_09', who: 'Mamie', text: 'Je surveille un bocal. Un seul.', expr: 'laser' },
    { id: 'n3_10', who: 'Sami', text: 'Et si je prends le bon ?' },
    { id: 'n3_11', who: 'Mamie', text: 'Tu gagnes. Sinon, je garde tout.', expr: 'triomphe' },
    { id: 'n3_12', who: 'N', text: 'Quatre manches. Choisis vite.' }
  ],

  /* --------------------------------------------------- réactions phase A */
  gain: [
    { id: 'n3_13', who: 'Mamie', text: 'Hm. Bien joué.', expr: 'reflexion' },
    { id: 'n3_14', who: 'Sami', text: 'Deux parts !', expr: 'etincelles' }
  ],
  gainBaklawa: [
    { id: 'n3_50', who: 'Sami', text: 'Trois parts ! Le jackpot.', expr: 'etincelles' },
    { id: 'n3_51', who: 'Mamie', text: 'Profite. Ça ne durera pas.', expr: 'laser' }
  ],
  gainBiscuits: [
    { id: 'n3_52', who: 'Sami', text: 'Un biscuit. Sec.', expr: 'sueur' },
    { id: 'n3_53', who: 'Mamie', text: 'Les biscuits, c’est honnête.', expr: 'neutre' }
  ],
  caught: [
    { id: 'n3_15', who: 'Mamie', text: 'Je t’attendais.', expr: 'triomphe' },
    { id: 'n3_16', who: 'Sami', text: 'Comment elle savait ?', expr: 'surprise' }
  ],
  caughtBaklawa: [
    { id: 'n3_17', who: 'Mamie', text: 'Le baklawa. Encore.', expr: 'triomphe' },
    { id: 'n3_18', who: 'N', text: 'Elle note. Sans regarder.' }
  ],
  note: [
    { id: 'n3_19', who: 'N', text: 'Le carnet griffonne. Page deux.' }
  ],

  /* ---------------------------------------------------------- rembobiner */
  rewind: [
    { id: 'n3_20', who: 'Sami', text: 'Attends… je rembobine.' },
    { id: 'n3_21', who: 'N', text: 'Mamie ne rejoue pas pareil.' },
    { id: 'n3_22', who: 'Sami', text: 'Elle a changé de bocal ?!', expr: 'surprise' },
    { id: 'n3_23', who: 'Mamie', text: 'Je ne répète jamais. Jamais.', expr: 'rire' }
  ],
  noCandle: [
    { id: 'n3_24', who: 'N', text: 'Plus de bougie. Le temps tient bon.' }
  ],

  /* --------------------------------------------------------- phase B */
  sac: [
    { id: 'n3_25', who: 'Mamie', text: 'Maintenant, le sac de jetons.' },
    { id: 'n3_26', who: 'N', text: 'Dix jetons. Trois bocaux. Répartis.' },
    { id: 'n3_27', who: 'Sami', text: 'Dix jetons ? Pour quoi faire ?' },
    { id: 'n3_28', who: 'Mamie', text: 'Pour parier sur tes envies.', expr: 'laser' },
    { id: 'n3_29', who: 'N', text: 'Un jeton tiré au hasard. Dix manches.' },
    { id: 'n3_30', who: 'Mamie', text: 'Un bocal vide s’endort.' },
    { id: 'n3_31', who: 'Sami', text: 'Alors je répartis comment ?' },
    { id: 'n3_32', who: 'Mamie', text: 'Devine. Moi, je te connais.', expr: 'rire' }
  ],

  /* --------------------------------------------------- résultats phase B */
  mancheVide: [
    { id: 'n3_33', who: 'N', text: 'Le sac se vide. Le carnet compte.' }
  ],
  quatreEchecs: [
    { id: 'n3_34', who: 'Mamie', text: 'Les biscuits secs… vraiment ?', expr: 'confusion' }
  ],
  echec: [
    { id: 'n3_39', who: 'Mamie', text: 'Je te connais trop bien.', expr: 'triomphe' },
    { id: 'n3_40', who: 'Sami', text: 'Encore raté.', expr: 'sueur' }
  ],
  reussi: [
    { id: 'n3_35', who: 'Mamie', text: 'Trois parts égales. Tu as compris.', expr: 'confusion' },
    { id: 'n3_36', who: 'Sami', text: 'Elle ne sait plus où regarder.', expr: 'etincelles' },
    { id: 'n3_37', who: 'N', text: 'Ses yeux tournent. Le carnet tombe.' },
    { id: 'n3_38', who: 'Mamie', text: 'Mon petit… tu m’as eue.', expr: 'rire' }
  ],

  /* ------------------------------------------------------------- fins */
  finDoree: [
    { id: 'n3_42', who: 'N', text: 'Le silence s’installe. Doré.', cap: 'Silence doré' },
    { id: 'n3_43', who: 'Mamie', text: 'Voilà. Tu as appris.', expr: 'coeur' },
    { id: 'n3_44', who: 'Sami', text: 'Le hasard, ça se mélange.', expr: 'etincelles' },
    { id: 'n3_45', who: 'Mamie', text: 'Et moi, je range mes bocaux.', expr: 'coeur' }
  ],
  finTiede: [
    { id: 'n3_46', who: 'N', text: 'Le silence s’installe. Tiède.', cap: 'Silence tiède' },
    { id: 'n3_47', who: 'Mamie', text: 'C’est bien. C’est sûr.' },
    { id: 'n3_48', who: 'Sami', text: 'J’ai encore tout misé.', expr: 'sueur' },
    { id: 'n3_49', who: 'Mamie', text: 'Un jour, mon grand.', expr: 'coeur' }
  ]
};

/* Index à plat : id -> { who, text } — vérification de la couverture voix
   et génération du manifeste. */
window.N3LINE_INDEX = (function () {
  const out = {};
  for (const k in window.N3LINES) window.N3LINES[k].forEach(l => { out[l.id] = { who: l.who, text: l.text, group: k }; });
  return out;
})();
