/* ============================================================
   LEXIQUE : bibliothèque de mots et d'expressions par personnage
   Sert à écrire / varier les répliques des niveaux (réactions,
   encouragements, gags) sans répéter la même phrase.
   Usage :  LEX.say('Karim','faim')   ->  "J'ai TRÈS faim."
            LEX.tic('Sami')           ->  "Bon," / "Euh…"
            LEX.fill('Sara','{ouv} tu as vu ça ?') -> remplit les {mots}
   ============================================================ */
window.LEX=(function(){
 const D={
  Sami:{ // cousin en retard, charmant, un peu paniqué
   tic:['Bon,','Euh…','Attends,','Alors,','Ah oui,'],
   ouv:['Oh là là,','Aïe,','Mince,','Non mais','Franchement,'],
   joie:['Yes !','Trop bien !','Ça marche !','Génial !'],
   doute:['Hmm… je suis pas sûr.','Attends, attends…','Ça sent le piège, ça.'],
   rate:['Aïe.','Raté.','Bon… ça, c’était pas prévu.'],
   gagne:['Ça y est, j’ai compris !','Ah ! Donc c’était ça.'],
   sample:['Salut, c’est moi !','Oh là là, je suis en retard !']},
  Sara:{ // cousine observatrice, sèche, carnet de notes
   tic:['Hmm.','Je note.','Logique.','Évidemment,','Voyons,'],
   ouv:['Écoute,','Soyons précis :','Statistiquement,','Pour info,'],
   joie:['Bien joué.','Pas mal du tout.','Je le savais.'],
   doute:['Tu es sûr de toi ?','Intéressant… mais non.','Hmm, je ne crois pas.'],
   rate:['Page treize : « Sami, très créatif ».','C’était prévisible.'],
   gagne:['Voilà. Tu vois, tu y arrives.','Je note : Sami progresse.'],
   sample:['Évidemment, j’avais raison.','Je note ça.']},
  Karim:{ // oncle gourmand, bruyant, fonce
   tic:['Hé !','Ouais !','Bah quoi ?','Allez,','Hop,'],
   ouv:['Écoute,','Moi je dis :','Sérieux,','Franchement,'],
   faim:['J’ai TRÈS faim.','Mon ventre parle tout seul.','Y a du gâteau ?'],
   joie:['Miam !','Ça, c’est du bon !','À table !'],
   doute:['Quoi ? C’est pas pour moi ?','Hein ? Pourquoi ?'],
   rate:['Aïe, ma part !','Hé, c’est pas juste !'],
   gagne:['Bon… j’avoue, c’était mieux comme ça.'],
   sample:['Miam, du gâteau !','J’ai TRÈS faim.']},
  Mamie:{ // Mamie Renarde, douce, tendre, un peu mystérieuse
   tic:['Allons,','Voyons,','Eh bien,','Mon petit,','Oh…'],
   ouv:['Écoute, mon grand,','Doucement,','Tu sais,','Mes petits,'],
   joie:['À la bonne heure !','Voilà qui est bien.','Je suis fière de toi.'],
   doute:['Tu es sûr, mon grand ?','Réfléchis encore un peu.'],
   rate:['Ce n’est pas grave, on recommence.','Allons, ce n’est rien.'],
   gagne:['Tu vois ? Une famille, ça se comprend.'],
   sample:['Alors ? On est tous là ?','Doucement, mes petits.']},
  N:{ // narrateur de conte
   tic:['Et puis,','Alors,','Soudain,'],
   ouv:['Ce soir-là,','Cette fois,','Une fois encore,'],
   joie:['Et la boucle se desserra.'],
   rate:['Le temps se rembobina.'],
   gagne:['Le silence se fit autour de la table.'],
   sample:['Il était une fois…']}
 };
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const get=(w,c)=>(D[w]&&D[w][c])||[];
 return{
  D,
  say:(w,c)=>pick(get(w,c))||'',
  tic:w=>pick(get(w,'tic'))||'',
  fill:(w,s)=>s.replace(/\{(\w+)\}/g,(m,c)=>pick(get(w,c))||''),
  all:(w,c)=>get(w,c).slice()
 }})();
