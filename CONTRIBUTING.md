# Participer à Atelier Cube

Les retours de terrain, les corrections de manipulation, les traductions et les améliorations d’accessibilité sont bienvenus.

## Signaler un problème

Indiquer le navigateur et sa version, le type d’appareil, le mode de jeu, les gestes dans l’ordre, le résultat observé et le résultat attendu. Éviter les données personnelles, les captures identifiantes et les secrets. Pour une séance collective, décrire les difficultés de façon anonyme.

## Proposer une modification

Créer une branche dédiée, limiter la modification à un sujet et préciser son intérêt pour les utilisateurs. Ajouter un test quand la logique change. Lancer `node --test tests.cjs` avec Node.js 20 ou plus récent. La page doit rester utilisable sans installer de dépendance. Par convention, garder les identifiants des trois blocs de script pour les tests.

Joindre à la pull request une description du changement et des vérifications réellement effectuées. Indiquer clairement les navigateurs non testés. Ne soumettre que des contenus dont le partage sous la licence du projet est permis.

## Vérifications manuelles

- Ouvrir la page sans réseau et contrôler le cube, les commandes, les aides et les deux langues.
- Glisser en diagonale puis appuyer quatre fois sur R. Vérifier l’alignement et répéter avec les autres faces.
- Essayer deux appuis rapides sur Mélanger puis Repartir en pleine animation. Aucune rotation tardive ne doit se produire.
- En mode Défi, contrôler le départ du chrono. En mode Libre, jouer R U U’ R’ et vérifier que le chrono s’arrête.
- En mode Atelier, activer les indices après une erreur volontaire et retrouver les six couleurs.
- Tester le clavier, les lettres sur les cases, la réduction des animations, le zoom ainsi que le passage portrait/paysage.

## English

Share anonymous classroom feedback, translations, accessibility suggestions and reproducible bug reports. Include device, browser, mode, exact steps and expected behaviour. Never include personal data or secrets.

Work on a focused branch, include a regression test when changing logic and run `node --test tests.cjs` with Node.js 20+. Keep the page self-contained. In your pull request, list the devices actually tested and any remaining limitations.

Check offline loading, drag followed by four identical turns, rapid shuffle and reset, start and stop timing, workshop hints after a mistake, keyboard controls, zoom, labels and both screen orientations. Only contribute work that you can share under the project license.
