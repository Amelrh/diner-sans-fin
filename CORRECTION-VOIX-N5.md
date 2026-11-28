# Correction — voix des personnages du niveau 5

## Symptôme

Dans le niveau 5 « L'Addition », les bulles de dialogue s'affichaient mais aucune voix
n'était jouée. Les niveaux 1 à 4 fonctionnaient parce que leurs répliques possèdent des
fichiers audio dans `voix-off/` (`n2_XX.mp3`, `n3_XX.mp3`, `n4_XX.mp3`). Le niveau 5,
lui, n'avait **aucun fichier** `n5_XX.mp3` : `VOIXOFF.has(id)` renvoyait toujours `false`
et le jeu retombait sur le moteur synthétique, sans le rendu « vraie voix » des autres
niveaux.

## Correction

1. **49 répliques du niveau 5 enregistrées** avec exactement le même casting que les
   niveaux précédents (`outils-voix/cast.py`) :
   - `n5_01` à `n5_47` : dialogues du niveau (ouverture, trois épisodes, bilans) ;
   - `n5_48` et `n5_49` : les deux répliques de Mamie dans la cinématique finale.
2. **Pipeline identique** à `gen_n4_voices.py` : Piper (voix neuronales françaises) →
   pitch/formants (ffmpeg) → égalisation/saturation (sox) → loudnorm + MP3 160 kbps.
3. **Manifeste mis à jour** : `voix-off/manifest.json` et `voix-off/durees.js`
   contiennent désormais 226 entrées, dont les 49 entrées `n5_*`.
4. **Cinématique finale** : `finale.js` joue `n5_48` puis `n5_49` au moment où les deux
   bulles de Mamie apparaissent, et coupe la voix si le joueur passe la cinématique.
5. **Cache navigateur** : `index.html` charge `voix-off/durees.js?v=6.1` et
   `finale.js?v=6.1` pour forcer le rechargement du manifeste et du script modifiés.
6. **Index des dialogues** : `dialogues-n5.js` expose aussi `n5_48` / `n5_49` dans
   `N5LINE_INDEX`, pour que le studio de voix et les outils couvrent 100 % des répliques.

## Vérification

- Les 49 fichiers `voix-off/n5_*.mp3` existent et sont non vides.
- `VOIXOFF.has('n5_01')` → `true`, `VOIXOFF.dur('n5_01')` → durée réelle.
- En navigateur, lancer le niveau 5 puis vérifier :
  ```js
  VOIXOFF.current   // "voix-off/n5_05.mp3"
  VOIXOFF.playing   // true
  ```
- Pendant la cinématique, `VOIXOFF.current` vaut successivement
  `voix-off/n5_48.mp3` puis `voix-off/n5_49.mp3`.

## Régénérer les voix (optionnel)

Les modèles Piper ne sont pas inclus dans l'archive (195 Mo). Pour régénérer :

```bash
pip install piper-tts
# placer les modèles dans outils-voix/models/ :
#   fr_FR-tom-medium.onnx(+.json)
#   fr_FR-upmc-medium.onnx(+.json)
#   fr_FR-siwis-medium.onnx(+.json)
cd outils-voix
python3 gen_n5_voices.py          # toutes les répliques
python3 gen_n5_voices.py n5_48    # ou une seule
```

Le script met automatiquement à jour `voix-off/manifest.json` et `voix-off/durees.js`.
