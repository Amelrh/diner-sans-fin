# ARCHITECTURE — NIVEAU 5 « L'Addition » + progression globale

Document de conception et de livraison. Il répond aux quatre questions posées avant toute
modification — analyse de l'architecture, fichiers à modifier, nouveaux assets, scènes
concernées — puis décrit ce qui a réellement été implémenté, comment le tester et comment
le démontrer devant un jury.

---

## 1. Analyse de l'architecture existante (v4)

### 1.1 Nature du projet

`Le Dîner qui ne finit jamais` est un **jeu éducatif de théorie des jeux** jouable dans le
navigateur, en français, sans framework ni build. C'est une **single page** : un seul
`index.html`, une seule scène SVG (`<svg id="sv" viewBox="0 0 960 540">`), et des couches
HTML superposées pour les interfaces. Tout le rendu visuel des personnages et des décors est
**généré en SVG par du JavaScript** : aucun sprite, aucune image de personnage. C'est ce qui
donne au jeu son unité graphique et permet d'animer les renards (bouche, oreilles, queue)
sans atlas d'animation.

L'histoire : une famille de renards est coincée dans une boucle temporelle de 20 : 00 à
20 : 01, le soir de l'anniversaire de Mamie. Chaque niveau enseigne un concept de théorie
des jeux (élimination itérative, équilibre, distributions, choix intelligents, coordination)
et le rembobinage de l'horloge magique sert de mécanique de réessai.

### 1.2 Découpage des fichiers

| Couche | Fichiers | Rôle |
|---|---|---|
| Noyau | `script.js` (50 Ko) | Moteur de scène, constructeur `fox(k)`, `DEFS` (dégradés), boucle de rendu, caméra, boîte de dialogue partagée (`#box`, `#pt`, `#who`, `#txt`, `#nx`, `#pg`, `#cap`), voix (`VOX`, `VOIXOFF`), horloge magique. |
| Progression | `progression.js` | `window.PROG` : clé `localStorage` **`diner.v5`**, `unlocked()`, `unlock()`, `stars()`, `record()`, `stat()`, `reset()`, `onChange()`. |
| Menu des niveaux | `niveaux.js` | `window.NIVEAUX` : cartes de niveaux, `art()`, `start(n)`, `VICTOIRE.show()`, écran de statistiques `STATS`. |
| Niveaux | `niveau2.js`, `niveau3.js`, `niveau4.js` | Un module IIFE par niveau, exposé sur `window` (`N2`, `N3`, `N4`). |
| Décors | `decor-n2.js`, `decor-n3.js`, `decor-n4.js` | Générateurs SVG purs : `N2ART`, `N3ART`, `N4ART`. |
| Dialogues | `dialogues-n2.js`, `dialogues-n3.js`, `dialogues-n4.js` | Données de répliques (`N2LINES`…), index `N*LINE_INDEX`, ids `n2_01`… |
| Audio | `audio.js` (noyau, 27 Ko), `audio-n2/n3/n4.js` | `Howler.js` si présent, sinon repli **Web Audio API** synthétique (`note()`, `crackle()`, `NB`). |
| Styles | `style.css` (65 Ko) | Tout le jeu v4 : scène, HUD, dialogues, menu, victoire. |
| Voix | `voices.js`, `voix-off.js`, `voix/`, `voix-off/` | Banque de voix et voix off. |
| Outils | `enregistreur.html`, `studio-voix.html`, `labo-audio.html`, `outils-voix/` | Studios internes (hors jeu). |

### 1.3 Conventions structurantes (à respecter absolument)

1. **Modules IIFE sur `window`.** Aucun `import`/`export`, aucun bundler. L'ordre des
   `<script>` dans `index.html` est la seule résolution de dépendances.
2. **Une seule scène.** `#sv` est réécrit par `scene(kind)` à chaque changement de décor.
   Les acteurs sont des nœuds SVG identifiés (`#n4-sami`, `#n4-karim`, …) réutilisés d'un
   niveau à l'autre, avec des transformations `translate() scale()` dans un tableau `POS`.
3. **La caméra est une classe CSS sur `#sv`.** `setCam('clock')` ajoute `n5-cam-clock`,
   qui applique un `transform` sur `#n5scene`. Aucune animation de caméra en JS.
4. **Les dialogues sont une chaîne de promesses.** `say()` / `sayAll()` → `one()` →
   `renderLine()` (machine à écrire, `blip()` tous les 2 caractères) → avance automatique
   par minuterie ou par clic. Toute séquence de jeu s'écrit donc en `async/await`.
5. **Les panneaux de choix sont des promesses.** `askPanel(html)` stocke son `resolve`
   dans `panelRes` ; `answer(v)` le résout. Un panneau doit donc toujours être suivi de
   l'attachement de ses gestionnaires de clic (piège corrigé en cours de route, voir §6).
6. **La progression passe par `PROG.record(n, res)`.** C'est le seul point d'écriture :
   il incrémente les parties, garde le meilleur score d'étoiles, marque `seen`, met `last`,
   agrège `stats`, puis appelle `unlock(n+1)`.
7. **Audio tolérant à la panne.** Chaque son a un `src` *et* une fonction `synth()` de
   repli. Si le fichier manque ou si `Howler` est absent, le jeu reste sonore.

### 1.4 Ce qui manquait

Le niveau 5 n'existait pas. `progression.js` déclarait quatre niveaux, `niveaux.js`
affichait quatre cartes, et la boucle narrative n'avait pas de fin : après le niveau 4, le
joueur revenait au menu sans conclusion. Il manquait donc **le dernier niveau, sa
cinématique de fin, l'écran des rangs, le générique**, et surtout **la certitude que la
chaîne 1→2→3→4→5 est réellement sauvegardée et restaurée**.

---

## 2. Fichiers à modifier (et modifiés)

| Fichier | Nature de la modification |
|---|---|
| `index.html` | Ajout du `<link>` vers `style-n5.css`, du conteneur `#n5` (HUD, bannière, choix, résultat, effets, illustration d'ouverture), de l'overlay `#fin` (cinématique, horloge, titre, rangs, générique), et des cinq `<script>` du niveau 5. `niveaux.js` passé en `?v=6.0`. |
| `progression.js` | Le niveau 5 devient `{ n: 5, key: 'addition', title: "L'addition", kind: 'finale', playable: true }`. Aucune autre règle touchée : `record(4)` déverrouille déjà 5 par la règle générique `unlock(n+1)`. |
| `niveaux.js` | Quatre points d'accroche : `art()` renvoie `assets/n5/vignette-niveau5.svg` pour le niveau 5 ; `start(5)` délègue à `N5.start()` ; `VICTOIRE.show()` appelle `N5.exit()` ; `rows()` et `STATS.show()` ajoutent le détail des statistiques du niveau 5 ; `vsub` reçoit son texte de victoire. |
| `decor-n5.js` | Les aiguilles de l'horloge magique reçoivent un `transform` inline initial (`rotate(240deg)` pour l'heure, `rotate(0deg)` pour la minute) afin que 20 : 00 soit juste avant l'animation finale. |

Aucun fichier du niveau 1 à 4 n'a été réécrit : le niveau 5 est **additif**. C'est ce qui
permet de livrer sans risque de régression sur les niveaux déjà validés.

---

## 3. Nouveaux assets à créer (et créés)

### 3.1 Images

| Fichier | Description |
|---|---|
| `assets/n5/ouverture-niveau5.jpg` | **Illustration d'ouverture** affichée avant le niveau. Restaurant chaleureux, famille renard réunie autour d'une grande table, serveur, lumières chaudes, horloge magique visible au fond. Ambiance de fin d'aventure. Style Disney / Pixar / Beacon Pines / Spiritfarer. |
| `assets/n5/finale.jpg` | **Image finale.** Mamie souffle ses bougies, la famille sourit autour de la table, l'horloge repart, particules lumineuses, boucle terminée. |
| `assets/n5/vignette-niveau5.svg` | Vignette de la carte du niveau 5 dans le menu (SVG, cohérente avec les vignettes 2–4). |

### 3.2 Audio (WAV synthétisés en Python, stdlib pure)

| Fichier | Rôle |
|---|---|
| `musique/restaurant.wav` | Ambiance de restaurant, boucle douce, jouée à 30 % pendant tout le niveau. |
| `musique/fin.wav` | Musique émotionnelle de la cinématique finale, jouée à 42 %. |
| `sfx/applaudissements.wav` | Applaudissements à l'apparition du titre « 🦊 FIN ». |
| `sfx/ding-victoire.wav` | Ding de victoire (rangs, étoiles). |
| `sfx/horloge-repart.wav` | Déclic mécanique de l'horloge qui repart. |

Les autres sons du niveau 5 (`magie`, `tension`, `jeton`, `ecouteurs`, `verre`, `clin`,
`clic`, `dore`, `confetti`, `bougie`, `pas`) réutilisent les WAV déjà présents dans `sfx/`.
Chacun possède en plus un repli synthétique dans `audio-n5.js` : le jeu ne devient jamais
muet si un fichier est absent.

### 3.3 Aucune dépendance ajoutée

Le cahier des charges citait Howler.js, Tone.js, GSAP, Motion One, Anime.js. Le projet
étant sans build, ces bibliothèques auraient imposé un CDN ou une copie locale lourde.
Le choix retenu est **zéro dépendance** : Howler est utilisé s'il est déjà chargé, sinon
Web Audio API ; toutes les animations sont en CSS (`@keyframes`) et en transitions, avec
`prefers-reduced-motion` respecté. Résultat identique à l'écran, chargement instantané,
aucune panne réseau possible en démonstration.

---

## 4. Scènes concernées

| Scène | Module | Contenu |
|---|---|---|
| **Restaurant, salle** | `N5ART.restaurant()` | Épisode 1 « Le Menu » : trois plats, deux tables, le cuisinier choisit une table. Réutilise les concepts du niveau 1 (élimination itérative). |
| **Jardin aux trois portes** | `N5ART.garden()` | Épisode 2 « Les Trois Portes » : trois portes dont une inutile, distribution de 10 jetons. Réutilise les distributions et choix intelligents du niveau 3. |
| **Couloir du service** | `N5ART.corridor()` | Épisode 3 « Le Passage du Serveur » : Karim doit passer, Sami peut foncer, céder ou mettre des écouteurs. Réutilise la coordination du niveau 4. |
| **Horloge magique** | `N5ART.magicClock()` | Plan de caméra `n5-cam-clock` à la fin du niveau : les aiguilles avancent de 20 : 00 à 20 : 01, la boucle se brise. |
| **Cinématique finale** | `#fin-cine` | Image finale en Ken Burns, particules, horloge qui repart, deux répliques de Mamie, titre « 🦊 FIN ». |
| **Écran des rangs** | `#fin-ranks` | Trois cartes 🥉 Cousin timide / 🥈 Fin stratège / 🥇 Roi du dîner, trophées, confettis, statistiques de la partie. |
| **Générique** | `#fin-credits` | Défilement vertical des crédits, se terminant sur « 🦊 FIN ». |

---

## 5. Ce qui a été implémenté

### 5.1 Progression globale

`PROG` conserve l'état complet dans `localStorage` sous la clé `diner.v5` :

```json
{ "v": 1, "unlocked": [1,2,3,4,5], "stars": {"2":3}, "plays": {"5":1},
  "stats": {"5":{...}}, "seen": {"1":true}, "last": 5 }
```

Règles vérifiées :

- Le niveau 1 est toujours ouvert ; le niveau 2 ne s'ouvre qu'une fois l'intro vue.
- `record(n, res)` appelle `unlock(n + 1)` : terminer 1 ouvre 2, terminer 2 ouvre 3,
  terminer 3 ouvre 4, terminer 4 ouvre 5.
- `load()` est appelé au démarrage du module : la progression est **restaurée
  automatiquement** au lancement, sans action du joueur.
- Le stockage est encapsulé dans `try/catch` : en navigation privée, le jeu fonctionne
  sans sauvegarde au lieu de planter.
- Les clés de voix de la v4 (`dv4`, `dvs`, `dvb`) ne sont jamais touchées.

### 5.2 Le niveau 5 en trois épreuves

Le contexte narratif est posé dès l'ouverture : **le rembobinage est cassé**. Pas de
bougie, pas d'aide, pas d'indice, pas de « recommencer ». Le joueur doit appliquer seul
ce qu'il a appris. Chaque épreuve est une version resserrée d'un niveau précédent.

**Épisode 1 — Le Menu.** Matrice de gains sur deux tables (`Fenêtre`, `Milieu`) et trois
plats : daube `[3, 1]`, poisson `[2, 0]`, jardin `[0, −1]`. L'élimination itérative
désigne la daube. Trois manches, victoire à deux daubes servies. Chaque service rapporte
des « parts » au compteur.

**Épisode 2 — Les Trois Portes.** Trois portes de valeurs `[1, 4, 3]`, dix jetons à
répartir. Le jeu calcule l'**exploitabilité** de la distribution : `(meilleure valeur −
espérance) / meilleure valeur`. Il faut rester sous **15 %**. La distribution 0 / 4 / 6
donne exactement 15 % et ouvre les portes. C'est la leçon du niveau 3, sans filet.

**Épisode 3 — Le Passage du Serveur.** Matrice de coordination : foncer/foncer = −6
(plateaux cassés), foncer/céder = +4, céder/foncer = 0, céder/céder = +2. Karim fonce à la
manche 3 — sauf si Sami porte les écouteurs, auquel cas il ne peut plus céder et la
collision est évitée autrement. Succès si `crashes === 0` **et** (écouteurs utilisés **ou**
au plus une fois « foncer »).

**Bilan.** Le plan caméra se resserre sur l'horloge : les aiguilles passent de 20 : 00 à
20 : 01, le libellé affiche « 20 : 01 », l'horloge repart. `PROG.record(5, {stars, golden,
stats})` est appelé, puis `FINALE.start(done)` prend la main.

### 5.3 La fin du jeu

`finale.js` enchaîne quatre temps :

1. **Cinématique.** Fondu sur l'image finale, Ken Burns lent, musique `fin.wav` en fondu
   de 2,2 s. À 1,5 s, l'horloge SVG se met en marche (`horloge-repart.wav`) et les
   particules montent. Les deux répliques de Mamie apparaissent l'une après l'autre :
   « Je voulais que vous appreniez » / « à vous parler. » Puis le titre **« 🦊 FIN »** avec
   « Le temps recommence à avancer. », ding, applaudissements, confettis.
2. **Rangs.** Trois cartes calculées depuis `done.wins` : 0–1 victoire → 🥉 **Cousin
   timide**, 2 → 🥈 **Fin stratège**, 3 → 🥇 **Roi du dîner**. Apparition en cascade
   (320 ms d'écart), la carte obtenue brille et reçoit des confettis supplémentaires.
   Les statistiques de la partie sont affichées dessous (parts, exploitabilité, plateaux
   cassés).
3. **Générique.** Défilement vertical, masque en dégradé pour que le texte ne se superpose
   jamais aux boutons, dernière ligne « 🦊 FIN ».
4. **Sortie.** `Rejouer` relance le niveau 5, `Menu` revient aux cartes via
   `NIVEAUX.open()`. `Échap`, `Espace`, `Entrée` ou un clic permettent de passer.

### 5.4 Dialogues

Toutes les répliques du niveau 5 respectent la contrainte : **6 mots maximum par bulle**,
portrait du personnage, animation de bouche, machine à écrire, `blip()` cartoon, ton
humoristique. Elles sont dans `dialogues-n5.js`, ids `n5_01` à `n5_49`, indexés dans
`N5LINE_INDEX` pour que le studio de voix puisse les enregistrer sans toucher au code.

---

## 6. Pièges rencontrés et corrigés

Ces corrections sont documentées parce qu'elles expliquent la forme actuelle du code.

| Symptôme | Cause | Correction |
|---|---|---|
| Les plats de l'épisode 1 ne réagissaient pas au clic | `ep1Panel()` injectait le HTML mais aucun gestionnaire n'était attaché, contrairement aux épisodes 2 et 3 | Attachement des `.n5-dish` juste après `askPanel`, avant l'`await` |
| Le bouton « Écouteurs » disparaissait après usage | Le panneau testait `st.phones`, remis à zéro à chaque manche | Test sur `st.phonesUsed`, persistant sur tout l'épisode ; le bouton « Céder » est masqué quand les écouteurs sont portés |
| Karim fonçait alors que Sami portait les écouteurs | La condition de charge ignorait l'état des écouteurs | `const karimRush = n === EP3_RUSH_ROUND && !st.phones;` |
| L'horloge affichait une mauvaise heure à 20 : 00 | Aiguilles sans transformation initiale | `transform` inline `rotate(240deg)` / `rotate(0deg)` dans `magicClock()` |
| Le panneau de choix masquait la table et les acteurs | `bottom: 23%` | Descente à `bottom: 9%` (6 % mobile, 4 % carré) |
| Le générique se superposait aux boutons | Masque trop large | Arrêts `12%` / `72%`, barre de boutons opaque à 97 % |

---

## 7. Checklist d'intégration

| # | Point à vérifier | État |
|---|---|---|
| 1 | Terminer le niveau 1 déverrouille le niveau 2 | ✅ `record(1)` → `unlock(2)` |
| 2 | Terminer le niveau 2 déverrouille le niveau 3 | ✅ `record(2)` → `unlock(3)` |
| 3 | Terminer le niveau 3 déverrouille le niveau 4 | ✅ `record(3)` → `unlock(4)` |
| 4 | Terminer le niveau 4 déverrouille le niveau 5 | ✅ `record(4)` → `unlock(5)` |
| 5 | Progression sauvegardée et restaurée au lancement | ✅ clé `diner.v5`, `load()` au démarrage |
| 6 | Illustration d'ouverture pour les niveaux 3, 4 et 5 | ✅ `assets/n3/…`, `assets/n4/…`, `assets/n5/ouverture-niveau5.jpg` |
| 7 | Image finale (Mamie, bougies, horloge, particules) | ✅ `assets/n5/finale.jpg` |
| 8 | Écran des rangs avec trophées et confettis | ✅ `#fin-ranks`, `RANKS`, `.fin-rank` |
| 9 | Cinématique finale + réplique de Mamie | ✅ `#fin-cine`, `#fin-l1`, `#fin-l2` |
| 10 | Générique de fin | ✅ `#fin-credits`, `CREDITS` |
| 11 | Musique de fin, ambiance, applaudissements, ding, horloge | ✅ `audio-n5.js`, `musique/`, `sfx/` |
| 12 | Jeu entièrement terminable de 1 à 5 | ✅ vérifié en navigateur |

---

## 8. Comment lancer et démontrer

Le jeu est statique : aucun serveur applicatif n'est nécessaire, mais les modules JS et les
WAV doivent être servis en HTTP (pas en `file://`).

```bash
cd diner_project
python3 -m http.server 8090
# puis ouvrir http://localhost:8090/
```

Pour une démonstration devant un jury, deux options :

- **Partie complète** : commencer au niveau 1, enchaîner les cinq niveaux. Compter environ
  12 à 15 minutes. La progression se sauvegarde seule ; un rechargement de page reprend
  exactement où l'on s'était arrêté.
- **Saut direct à la fin** : dans la console, `PROG.unlock(5); NIVEAUX.start(5);` puis
  jouer les trois épreuves (environ 5 minutes) pour arriver à la cinématique, aux rangs et
  au générique.

Pour réinitialiser une démonstration : `PROG.reset()` (les réglages de voix sont conservés).

---

## 9. Bilan des fichiers

**Créés** — `dialogues-n5.js`, `decor-n5.js`, `audio-n5.js`, `niveau5.js`, `finale.js`,
`style-n5.css`, `assets/n5/ouverture-niveau5.jpg`, `assets/n5/finale.jpg`,
`assets/n5/vignette-niveau5.svg`, `musique/restaurant.wav`, `musique/fin.wav`,
`sfx/applaudissements.wav`, `sfx/ding-victoire.wav`, `sfx/horloge-repart.wav`,
`outils-voix/gen_audio_n5.py`, ce document.

**Modifiés** — `index.html`, `progression.js`, `niveaux.js`, `decor-n5.js`.

**Intacts** — tout le reste : `script.js`, `style.css`, `niveau2/3/4.js`,
`decor-n2/3/4.js`, `dialogues-n2/3/4.js`, `audio*.js`, `voices.js`, `voix-off.js`,
les studios internes et la banque de voix.

Le niveau 5 s'ajoute sans modifier une ligne des niveaux précédents : la chaîne 1→5 est
donc couverte par la même mécanique de progression que celle déjà validée en v4, et le jeu
se termine désormais sur une vraie fin.
