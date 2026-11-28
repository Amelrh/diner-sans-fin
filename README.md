# 🦊 Le Dîner qui ne finit jamais

Un conte interactif de famille, en boucle. Sami le renard arrive en retard au
quatre-vingt-dixième anniversaire de Mamie Renarde… et le dîner recommence,
encore et encore, jusqu'à ce qu'il comprenne enfin sa famille.

## Lancer le jeu

Dans le dossier du projet :

```bash
python -m http.server 8000
```

- Jeu : http://localhost:8000
- Studio voix : http://localhost:8000/studio-voix.html
- Labo audio (banc d'essai) : http://localhost:8000/labo-audio.html

Un clic sur « Touchez pour entrer » débloque l'audio du navigateur.

## Progression : le niveau 2 s'ouvre après l'intro

Le niveau 1 (« Le chemin vers le gâteau ») est la porte d'entrée. Tant qu'il
n'a pas été terminé — ou passé avec le bouton « Passer l'intro » — la carte du
niveau 2 reste verrouillée, avec le message « Cette salle s'ouvrira quand la
précédente sera terminée. ». La fin de l'intro marque le niveau 1 comme vu et
déverrouille le niveau 2. Les anciennes sauvegardes qui avaient le niveau 2
ouvert d'office sont re-verrouillées tant que l'intro n'a pas été jouée.

## Progression : chaque salle s'ouvre après la précédente

Le déverrouillage est **strictement séquentiel** : une salle ne s'ouvre que si la
précédente a été terminée.

| Salle | S'ouvre quand… |
|---|---|
| 1 · Le chemin vers le gâteau | dès le départ |
| 2 · Le gros gâteau | le niveau 1 est terminé (ou l'intro passée) |
| 3 · Les bocaux de Mamie | le niveau 2 est terminé (`PROG.record(2, …)`) |
| 4 · Le couloir étroit | le niveau 3 est terminé (`PROG.record(3, …)`) |
| 5 · L'addition | le niveau 4 est terminé (contenu à venir) |

Tant qu'une salle est verrouillée, `NIVEAUX.start(n)` refuse de la lancer et
affiche « Cette salle s'ouvrira quand la précédente sera terminée. » : on ne
peut donc pas sauter une étape. `progression.js` filtre aussi les anciennes
sauvegardes au chargement (`load()`), pour qu'un niveau 2 ou 3 ouvert d'office
par une version antérieure soit re-verrouillé si l'étape d'avant n'est pas
marquée comme jouée.

## Niveau 3 · Les bocaux de Mamie

Le niveau 3 est complet et jouable. Il s'appuie sur les mêmes briques que le
niveau 2 (boîte de dialogue `#box`, portraits SVG, frappe au caractère,
`VOIXOFF` puis repli `VOX`) et ajoute sa propre couche.

**Phase A — 4 manches, 6 bougies.** Trois bocaux : Makroud (2 parts), Biscuits
(1 part), Baklawa (3 parts). Mamie surveille un bocal en secret ; si Sami prend
celui-là il ne gagne rien, sinon il gagne la valeur du bocal. L'IA de Mamie
maximise `fréquence de choix × valeur` avec 10 % de hasard, ce qui la rend
lisible sans être mécanique. Le rembobinage **surprend** : Mamie ne rejoue
jamais le même bocal, et l'écran affiche « Avant → Maintenant ».

**Phase B — 10 jetons, 10 manches.** Sami répartit 10 jetons entre les trois
bocaux (boutons +/− et répartitions types 6/0/4, 5/1/4, 4/3/3, 4/4/2). Chaque
manche tire un jeton ; Mamie parie sur un bocal. Un bocal vide s'endort. À la
manche 5, Sami redistribue : on compare alors l'**exploitabilité** de la
première et de la dernière répartition.

`exploitabilité = part du bocal le plus chargé − 1/3`. Sous **0,10**, Mamie ne
peut plus deviner : c'est le **silence doré**. Au-dessus, c'est le **silence
tiède**. Autrement dit : 6/0/4 (0,27) et 5/1/4 (0,17) échouent, 4/3/3 et 4/4/2
(0,07) réussissent.

### Fichiers du niveau 3

```
dialogues-n3.js   les 52 répliques (ids n3_01…n3_53), 6 mots max par bulle
decor-n3.js       N3ART : cuisine, bocaux, carnet, jetons, acteurs, tableau
audio-n3.js       N3AUDIO : musique cuisine + 6 bruitages, repli synthétique
niveau3.js        N3 : intro, phase A, rembobinage, phase B, fins, stats
assets/n3/        vignette-niveau3.svg (carte de la salle)
voix-off/n3_*.mp3 52 prises enregistrées avec le MÊME casting que l'intro
musique/cuisine.wav  boucle d'ambiance (76 BPM, boîte à musique, horloge, feu)
sfx/page|jeton|magie|tic|carnet-tombe|bocal-endormi.wav
outils-voix/lines-n3.json      texte source des prises
outils-voix/gen_n3_voices.py   génère les MP3 + manifeste + durees.js
outils-voix/gen_audio_n3.py    génère la musique et les bruitages (stdlib)
```

Régénérer les voix et l'audio du niveau 3 :

```bash
cd outils-voix
python3 gen_n3_voices.py     # nécessite piper + les modèles fr_FR-*.onnx
python3 gen_audio_n3.py      # WAV synthétisés, aucune dépendance
```

## Niveau 4 · Le couloir étroit

Le niveau 4 est complet et jouable. C'est le niveau **d'équilibres asymétriques**
et d'**engagement crédible** : deux renards, un couloir, deux plateaux de verres,
et un seul passage possible.

**Le tableau caché.** Le joueur ne voit jamais la matrice ; il la découvre en
jouant. Sami choisit `Foncer` ou `Céder`, Karim choisit en face :

| Sami \ Karim | Céder | Foncer |
|---|---|---|
| **Céder** | (1, 1) | (0, 3) |
| **Foncer** | (3, 0) | (−4, −4) |

Foncer quand l'autre cède rapporte 3 parts ; céder quand l'autre fonce coûte 0 ;
céder contre céder donne 1 à chacun ; foncer contre foncer casse des verres
(−4 pour les deux). L'optimum social est donc (Céder, Céder), mais chacun a
intérêt à foncer si l'autre cède — d'où le piège.

**Série A — 4 manches, verres.** Karim fonce environ **une fois sur trois**
(`p = 1/3`, forcé à la manche 4 s'il n'a pas encore chargé). Le joueur apprend
le rythme. Aucun engagement possible : c'est un jeu simultané répété.

**Série B — les écouteurs.** Sami peut mettre ses **écouteurs** : il n'entend
plus Karim, donc il ne peut plus céder (le bouton `Céder` se verrouille, la
bulle « Je ne t'entends pas ! » apparaît). C'est un **engagement crédible** :
Karim, qui voit les écouteurs, sait que Sami foncera quoi qu'il arrive, et
**cède**. Deux manches à +3. Le prix de l'engagement est l'irréversibilité.

**Série C — le piège inversé.** Karim sort **ses** écouteurs. Le joueur ne peut
plus compter sur la reculade de Karim : foncer mène à la casse. La seule bonne
réponse est de **céder**, en acceptant de perdre la manche pour sauver les verres.

**Plateaux en plastique (option).** Le bouton `Plateaux` du HUD bascule du verre
au plastique : la casse ne coûte plus que **−2** au lieu de −4, mais Karim fonce
alors **une fois sur deux** (gain moyen 0,5 par manche). Un confort qui change
l'équilibre.

**La fin dorée** exige les trois choses ensemble : écouteurs en série B,
recul en série C, et **zéro verre cassé**. Les trois étoiles suivent les deux
mesures du document (écouteurs en B, céder en C).

### Ouverture cinématique

Comme les niveaux 2 et 3, le niveau 4 s'ouvre sur une **page de chapitre plein
écran** : `assets/n4/ouverture-niveau4.jpg` (illustration 1536×1024), titre
« Le Couloir Étroit » et sous-titre « Niveau 4 · 20 : 00 », avec un zoom lent de
4,4 s puis un fondu. Le niveau 3 a reçu le même traitement avec
`assets/n3/ouverture-niveau3.jpg` (« Les Bocaux de Mamie »). Les deux cartons
retombent proprement sur un décor SVG si l'image est absente.

L'intro jouée ensuite enchaîne quatre intentions de caméra (`hall`, `travel`,
`zoom`, `tray`) sur la réplique clé : Karim « Je passe ! », Sami « Moi aussi ! »,
Karim « Alors bonne chance. »

### Décor et animations

Le couloir est dessiné en SVG, en perspective à un point de fuite : plafond à
poutres, lambris, plancher, **tapis rouge**, porte du fond, six portraits de
famille, quatre appliques et une lanterne. Les personnages respirent, clignent
des yeux, remuent oreilles et queue ; les plateaux tremblent quand la tension
monte (`trays.tense`). Animations dédiées : 💥 éclats de verre et secousse de
l'écran à la casse, 🧩 écouteurs qui s'allument, 🏃 Karim qui charge, 😅 Sami qui
hésite (goutte de sueur, points de suspension).

### Fichiers du niveau 4

```
dialogues-n4.js   les 46 répliques (ids n4_01…n4_46), 14 groupes de scène
decor-n4.js       N4ART : couloir, portraits, lampes, plateaux, écouteurs, bulles
audio-n4.js       N4AUDIO : musique du couloir + 8 bruitages, repli synthétique
niveau4.js        N4 : carton, intro, séries A/B/C, écouteurs, fins, stats
assets/n4/        ouverture-niveau4.jpg (chapitre) + vignette-niveau4.svg (carte)
musique/couloir.wav  boucle tendue (pas, horloge, cordes pizzicato)
sfx/verre|clin|pas|ecouteurs|tension|clic|dore|confetti.wav
outils-voix/gen_audio_n4.py  génère la musique et les bruitages (stdlib)
```

Régénérer l'audio du niveau 4 :

```bash
cd outils-voix
python3 gen_audio_n4.py      # WAV synthétisés, aucune dépendance
```

## Les voix : de vrais comédiens, transformés en cartoon

Chaque réplique et chaque réaction est **jouée par une vraie voix**, puis
retravaillée pour devenir une voix de dessin animé. Pas de voix robotique, pas
de narrateur synthétique plat : on entend une intention, un souffle, un rire.

Le procédé, en trois temps :

1. **Jeu** — une voix neuronale française enregistre la ligne avec son
   intention (débit, respirations, ponctuation).
2. **Transformation cartoon** — décalage de hauteur *et* de formants (le
   fameux effet « petit corps, grande tête »), égalisation douce, compression
   légère, réverbération selon le personnage. Pas de saturation : les prises
   sont normalisées à −16 LUFS avec une crête à −1,5 dB, donc jamais de
   distorsion ni d'aigu qui pique.
3. **Montage** — chaque prise est exportée en MP3 160 kbit/s, mesurée, et la
   frappe du texte est calée sur la durée réelle du son. Le débit est
   volontairement posé : +10 % de durée par rapport à la diction naturelle.

### Le casting

| Personnage | Voix de base | Transformation | Hauteur mesurée | Signature |
|---|---|---|---|---|
| **Sami** | voix masculine jeune | +5 demi-tons, présence | ≈ 186 Hz | gamin surexcité, rire « hi hi hi » |
| **Sara** | voix féminine claire | +0,8 demi-ton, brillance | ≈ 253 Hz | douce et précise, petit rire sec |
| **Karim** | voix masculine | −2,6 demi-tons, graves | ≈ 119 Hz | gros gourmand, rire ventru |
| **Mamie Renarde** | voix féminine posée | −2,8 demi-tons, reverb large | ≈ 169 Hz | conteuse feutrée, soupirs |
| **Narrateur** | voix masculine chaude | +1,2 demi-ton, reverb | ≈ 143 Hz | voix de conte, lente |

Cinq timbres réellement distincts, du plus grave (Karim) au plus aigu (Sara),
avec Sami et Mamie bien séparés au milieu.

### Les fichiers

- `voix-off/intro_XX.mp3` — les 27 répliques de l'introduction.
- `voix-off/n2_XX.mp3` — les 52 répliques du niveau 2, générées avec
  **exactement le même casting** (`outils-voix/cast.py`) que l'introduction :
  Sami, Sara, Karim, Mamie et le narrateur gardent le même timbre d'un niveau
  à l'autre. Régénération : `python3 outils-voix/gen_n2_voices.py`.
- `voix-off/react/{Personnage}_{émotion}.mp3` — 80 réactions : rire, petit
  rire, fou rire, surprise, oh, hein ?, réflexion, fredonne, victoire,
  tristesse, soupir, tsk, miam, gulp, panique, narquois.
- `voix-off/durees.js` et `voix-off/react/durees.js` — manifestes de durées
  (chargés en `<script>` pour fonctionner aussi en `file://`).
- `voix-off.js` — le lecteur : joue la prise, cale la frappe, retombe sur le
  moteur synthétique si un fichier manque.

### Régénérer les voix

Le dossier `outils-voix/` contient toute la chaîne :

```bash
pip install piper-tts          # + ffmpeg et sox
# télécharger les modèles fr_FR-*.onnx dans outils-voix/
cd outils-voix
python build_voices.py         # les 27 répliques
python build_react.py          # les 80 réactions
python emit-manifests.py       # les manifestes JS
```

`cast.py` centralise le casting (modèle, locuteur, débit, hauteur, chaîne
d'effets) : c'est là qu'on règle une voix.

## Le moteur synthétique (secours et comparaison)

`voices.js` reste disponible : c'est un moteur de voix cartoon entièrement
synthétisé (source glottique, quatre formants, consonnes françaises, prosodie,
jeu d'acteur). Il sert de **repli automatique** si un fichier audio manque, et
de **mode de comparaison** dans le sélecteur de voix (« Voix cartoon »).

Il expose la même API que l'ancien `VOX` : `init`, `speak`, `react`, `stop`,
`sfx`, `getProfile`, `setProfile`, `resetProfiles`.

## Les musiques

Le jeu joue les **vraies pistes MP3** de `musique/` (maison, arrivée, fenêtre,
dîner, boucle), avec fondu d'entrée, boucle et baisse automatique sous les
voix. Le synthé Tone.js reste disponible comme secours et dans le studio pour
les ambiances victoire et suspense.

## Le studio voix

`studio-voix.html` est la table de mixage du directeur artistique :

- **Les vraies voix** : les 27 prises + les 80 réactions, classées par
  personnage, écoutables une par une.
- **Cinq cartes personnages** : réplique éditable, six curseurs (hauteur,
  timbre, souffle, vibrato, rugosité, sourire), banque de 16 émotions
  synthétiques, bouton « Dire la réplique ».
- **Visualiseur de spectre**, volume général, « Tout couper ».
- **Export du casting** en JSON.
- Raccourcis : `1`–`5` personnages, `R` réinitialiser, `Espace` couper.

## Fichiers du projet

```
index.html            le jeu
style.css             l'habillage
script.js             la narration, les scènes, le moteur de dialogue
voices.js             moteur de voix cartoon synthétique (secours)
voix-off.js           lecteur des vraies voix + réactions
voix-off/             les 159 prises audio + manifestes
audio.js              musique (Tone.js) et ambiance
lexique.js            le lexique du conte
studio-voix.html      le studio de direction vocale
labo-audio.html       banc d'essai audio
enregistreur.html     enregistrement de voix humaines (optionnel)
outils-voix/          la chaîne de fabrication des voix
dialogues-n3.js       répliques du niveau 3
decor-n3.js           décor SVG du niveau 3
audio-n3.js           musique et bruitages du niveau 3
niveau3.js            moteur du niveau 3
dialogues-n4.js       répliques du niveau 4
decor-n4.js           décor SVG du niveau 4
audio-n4.js           musique et bruitages du niveau 4
niveau4.js            moteur du niveau 4
assets/n3/            ouverture-niveau3.jpg + vignette-niveau3.svg
assets/n4/            ouverture-niveau4.jpg + vignette-niveau4.svg
musique/              les pistes musicales
voix/                 emplacements pour vos propres enregistrements
```

## Régler une voix dans le jeu

Bouton **🎙 Voix** : pour chaque personnage, on choisit entre

- **Vraies voix (comédiens)** — par défaut, les prises jouées ;
- **Voix cartoon** — le moteur synthétique ;
- **Voix de l'appareil (TTS)** — déconseillé ;
- **Mes enregistrements** — vos fichiers dans `voix/` ;
- **Sons (bips)** — les timbres percussifs d'origine.

Le curseur *Vitesse de parole* ralentit ou accélère la prise sans la déformer
outre mesure, et les bips peuvent être ajoutés par-dessus si on le souhaite.
