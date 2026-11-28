# Bible de voix — Le Dîner qui ne finit jamais

## Ce qui a changé : de vraies voix

Le jeu est désormais joué par de **vraies voix de comédiens**, enregistrées
puis transformées en voix de cartoon. Ce document décrit les deux étages :

1. **Les prises jouées** (`voix-off/`) — ce qu'on entend par défaut. C'est là
   que se joue le casting réel : une voix de base, un décalage de hauteur et de
   formants, une couleur, une réverbération.
2. **Le moteur synthétique** (`voices.js`) — le repli, et le mode de
   comparaison. Ses paramètres restent la référence de l'intention : ils
   décrivent l'âge, le timbre et le jeu visés pour chaque personnage.

### Le casting réel

| Personnage | Voix de base | Hauteur | Formants | Traitement | Ce qu'on doit entendre |
|---|---|---|---|---|---|
| **Sami** | masculine jeune | +5 st | +5 st | présence +1,5 dB, compression douce | un gamin de huit ans qui parle trop vite parce qu'il est en retard |
| **Sara** | féminine claire | +0,8 st | +0,8 st | brillance +1 dB, compression douce | une fille qui a déjà compris la situation et qui attend qu'on la suive |
| **Karim** | masculine | −2,6 st | −2,6 st | graves +2 dB, compression grasse | un grand corps avec un petit cerveau et un très gros cœur |
| **Mamie** | féminine posée | −1,6 st | −1,6 st | reverb 14/40/70, graves +1 dB | quatre-vingt-dix ans de patience dans une seule phrase |
| **Narrateur** | masculine chaude | +1,2 st | +1,2 st | reverb 20/45/80 | le conteur qui sait déjà comment ça finit |

Toutes les prises sont normalisées à **−16 LUFS, crête −1,5 dB** : aucune
saturation, aucun aigu agressif, un niveau homogène d'un personnage à l'autre.
Le débit est posé (+10 % de durée) pour que les répliques respirent.

La règle d'or : **la hauteur et les formants bougent ensemble**. Un décalage
de hauteur seul donne une voix de dessin animé des années 60 ; un décalage
conjugué donne un vrai corps de cartoon, avec une tête plus grande que le
torse.

### Les réactions

Chaque personnage a seize réactions enregistrées : rire, petit rire, fou rire,
surprise, oh, hein ?, réflexion, fredonne, victoire, tristesse, soupir, tsk,
miam, gulp, panique, narquois. Elles sont écrites avec le vocabulaire du
personnage (Sami dit « Hi hi hi ! », Mamie dit « Ho ho ho », Karim dit
« Miam ! Miam miam ! »), pas avec un rire générique.

---

## Intention générale

Le jeu ne doit jamais donner l'impression d'une application web qui lit du
texte. Il doit donner l'impression d'un dessin animé interactif : des
personnages qui se coupent la parole, qui rient avant d'avoir fini une phrase,
qui soupirent, qui cherchent leurs mots. La voix n'est pas là pour être
comprise mot pour mot ; le texte à l'écran porte le sens. La voix porte
l'intention, le rythme, l'âge, le caractère et l'état émotionnel.

Le parti pris est celui du babillage stylisé, comme dans *Animal Crossing*,
*Beacon Pines*, *Ni no Kuni* ou les jeux narratifs Disney/Pixar. Mais on
refuse le bip sec et le bourdonnement robotique. On veut une voix qui a un
corps, un souffle, une gorge, des dents, des lèvres. Une voix qu'on pourrait
presque situer dans une gorge.

La synthèse est construite comme un vrai instrument vocal. Une source
glottique produit un son riche en harmoniques ; des formants de voyelles
françaises la sculptent ; des consonnes l'articulent ; une prosodie de phrase
la fait vivre. Le résultat n'est pas de la parole intelligible, mais c'est de
la parole *incarnée*.

## Les cinq identités

### Sami — le héros clair

Sami est le plus jeune, le plus rapide, le plus lumineux. Sa voix de base est
à 312 Hz, avec un conduit vocal de 1,21 : des formants hauts, une gorge
courte, une énergie de petit garçon qui n'a pas encore appris à se poser. Le
timbre est volontairement clair, avec un sourire de 0,11 qui étire les
formants hauts et donne cette brillance de héros Disney.

Il parle vite, avec des syllabes de 0,148 seconde, et il termine ses phrases
par de petits scoops vers le haut, comme s'il reprenait son souffle pour
ajouter une idée. Ses questions montent de 24 %, ses exclamations de 15 %.
Son jitter est élevé (9), parce qu'il est jeune et que sa voix n'est pas
parfaitement stable. Sa réverbération est faible (0,055) : il est devant nous,
dans l'action.

Son rire signature est une série de « hi-hi-hi » qui monte puis redescend,
avec une queue de fou rire. Il ne rit pas comme un adulte ; il rit comme
quelqu'un qui vient de comprendre une blague et qui ne peut plus s'arrêter.

Références de jeu : Hiccup dans *Dragons*, Milo Murphy, Gumball. La direction
à donner serait : « Tu es le seul de la famille qui croit encore que tout peut
bien se passer. Tu cours plus vite que tes phrases. »

### Sara — l'héroïne lisse

Sara est plus basse, plus lente, plus précise. Sa voix est à 252 Hz, avec un
conduit de 1,10 et un sourire de seulement 0,045. Elle ne cherche pas à
plaire ; elle observe. Son timbre est lisse, presque feutré, avec un souffle
de 0,075 qui donne l'impression qu'elle parle à voix basse même quand elle
parle normalement.

Son débit est plus posé (0,176 seconde par syllabe), ses fins de phrase
tombent doucement. Elle a un vibrato discret (13) et très peu de jitter (4) :
elle contrôle sa voix, comme elle contrôle son carnet. Son rire est un petit
rire sec, presque un snort, qui la trahit quand quelque chose l'amuse
vraiment.

Références : Hilda, Violet Evergarden jeune, Luz dans *The Owl House*. La
direction : « Tu as déjà compris la situation avant tout le monde. Tu ne le
dis pas tout de suite, parce que tu attends de voir qui va faire l'erreur. »

### Karim — le grave rugueux

Karim est l'ancrage grave de la famille. Sa voix est à 154 Hz, avec un
conduit de 0,86 : des formants bas, une gorge large, une poitrine. Il a un
growl de 0,34, un souffle de 0,09, et une saturation douce qui donne de la
rugosité. Il est plus fort que les autres, mais pas méchant : sa voix déborde
parce qu'il est trop content, trop affamé, trop impatient.

Son débit est moyen (0,168), ses consonnes un peu plus lentes (0,94), comme
s'il mâchait ses mots. Ses exclamations montent de 22 %, mais ses fins de
phrase retombent vite. Son rire est un rire de ventre en « ho-ho-ho », avec
une queue de souffle. C'est le rire qui remplit la pièce.

Références : Bolin dans *Avatar: The Legend of Korra*, Sokka, Beast Boy. La
direction : « Tu es la personne la plus honnête de la table. Tu dis ce que tu
veux, tu le dis fort, et tu es surpris que les autres ne soient pas d'accord. »

### Mamie — la chaude soufflée

Mamie est la voix du conte. Sa hauteur est à 198 Hz, mais son conduit est
presque neutre (0,98), avec un souffle de 0,155 et une réverbération de 0,30.
Elle ne projette pas ; elle enveloppe. Son vibrato est large (27) et lent
(5,4 Hz), comme une berceuse. Son jitter est modéré (6), parce qu'elle a
vécu, et que sa voix porte les années.

Elle parle lentement (0,194 seconde par syllabe), avec de longues pauses
(0,22) et des points de suspension qui durent (0,34). Ses questions montent à
peine (9 %), ses exclamations sont douces (7 %). Elle ne hausse presque jamais
le ton. Son rire est un petit rire chaud, soufflé, qui ressemble à un
souvenir.

Références : les grands-mères Disney, la narratrice de *Studio Ghibli*. La
direction : « Tu connais déjà la fin de l'histoire. Tu ne la dis pas. Tu
laisses les enfants la trouver. »

### Le narrateur — le conteur suspendu

Le narrateur n'est pas une voix IA réaliste. C'est un conteur de veillée, un
peu en retrait, qui pose les images. Sa voix est à 172 Hz, avec un conduit de
0,96, un souffle de 0,12 et une réverbération de 0,40. Il est plus lent que
tout le monde (0,208 seconde par syllabe), avec de longues pauses (0,26) et
des silences de conte (0,40 sur les points de suspension).

Il ne fait pas de vannes. Il ne surjoue pas. Il laisse la phrase respirer. Sa
prosodie est très plate, avec une déclinaison de 5 % et une montée
interrogative de 6 %. C'est la voix qui dit « il était une fois » sans qu'on
ait besoin de l'écrire.

## Le traitement des émotions

Chaque émotion est jouée avec le même conduit vocal que le personnage, pas
avec un effet plaqué. Le rire de Sami est plus aigu que sa parole ; le rire de
Karim est plus grave ; le soupir de Mamie est plus soufflé. Les réactions sont
écrites note par note, avec des durées, des hauteurs et des voyelles
différentes.

Le rire de Sami monte en « i » puis retombe en « a ». Le rire de Sara est un
« e » court, presque murmuré, avec une queue de snort. Le rire de Karim est un
« o » grave répété, avec une queue de ventre. Le rire de Mamie est un « e »
chaud, lent, avec une queue de souffle. Le narrateur rit à peine : deux notes,
comme un conteur qui sourit.

La surprise est une inspiration rapide suivie d'un « a » haut. Le « oh » est
un « o » qui s'ouvre. Le « hein ? » est un « è » qui monte. La réflexion est
un « m » nasal qui cherche. Le fredonnement est une petite mélodie nasale. La
victoire est un arpège de voyelles. La tristesse est un « o » qui descend et
qui s'éteint. Le soupir est une expiration. Le « tsk » est un clic de langue.
Le « miam » est un « m » suivi d'un claquement de lèvres. Le « gulp » est une
déglutition. La panique est une série de « i » qui montent trop vite.

## Le rythme et la synchronisation

Le texte à l'écran est écrit caractère par caractère, au rythme de la voix.
La durée de la réplique est calculée à partir du nombre de syllabes, de la
ponctuation et du débit du personnage. Les virgules suspendent la voix, les
points laissent retomber la phrase, les points de suspension l'étirent, les
points d'interrogation la font monter, les points d'exclamation la font
claquer.

Les pauses sont jouées, pas subies. Une respiration peut précéder une
réplique longue. Un petit claquement de bouche peut ponctuer un « miam ». Un
rire peut déborder après la dernière syllabe. C'est ce qui donne l'impression
d'un dessin animé et non d'un lecteur de texte.

## La musique

La musique ne doit jamais masquer la voix. Le module `MUS` baisse
automatiquement le volume quand un personnage parle (`duck`). Les cinq pistes
ont des rôles narratifs précis : la maison est une valse de boîte à musique
qui rassure ; le dîner est un swing de table de fête ; la boucle est un
ostinato qui tourne et qui inquiète ; la victoire est une fanfare de cuivres ;
le suspense est un bourdon avec un cœur qui accélère.

La musique est composée en code, avec Tone.js. Elle n'utilise aucun sample
externe, ce qui garantit qu'elle fonctionne hors ligne et qu'elle reste
cohérente avec l'univers.

## Ce qu'il faut éviter

Il faut éviter la voix de synthèse réaliste, le narrateur monocorde, le bip
d'interface, le rire générique, la réverbération excessive sur les
consonnes, et les formants trop fixes qui donnent un effet de robot. Il faut
aussi éviter de surjouer : un personnage qui crie tout le temps n'est plus
drôle. Le contraste entre le calme de Sara, l'énergie de Sami, la gravité de
Karim et la douceur de Mamie est ce qui crée la musique de la famille.

## Réglages de référence

Les valeurs complètes sont dans `PROFILES`, au début de `voices.js`. Le studio
`studio-voix.html` permet de les modifier en direct et d'exporter le casting
en JSON. Pour revenir au casting d'origine, appeler `VOX.resetProfiles()` ou
cliquer sur « Profils d'origine » dans le studio.

## Niveaux 3 et 4 : même casting, nouveaux registres

Les niveaux 3 et 4 ne changent pas le casting : Sami, Sara, Karim et Mamie
gardent leurs profils (`PROFILES` dans `voices.js`). Ce qui change, c'est le
**registre**. Mamie, au niveau 3, parle plus bas et plus lentement : elle
surveille, elle compte, elle ne s'énerve jamais. Karim, au niveau 4, gagne une
**deuxième vitesse** : la phrase « Alors bonne chance. » doit être souriante et
presque tendre, pas menaçante — c'est ce qui rend le piège drôle au lieu d'être
brutal.

Les répliques du niveau 4 sont dans `dialogues-n4.js` (ids `n4_01`…`n4_46`).
Elles suivent la même règle que les autres niveaux : **six mots maximum par
bulle**, une intention par réplique, et une `expr` explicite (`sueur`, `defi`,
`etincelles`, `panique`, `sourire`) pour que le visage du renard dise la même
chose que sa voix. Le silence est un personnage à part entière : quand Sami met
ses écouteurs, il n'y a plus de voix du tout, seulement le bruit du couloir.
C'est le seul moment du jeu où l'absence de voix est la réplique.
