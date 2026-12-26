# Atelier Cube · V2.1

**Un cube interactif à explorer seul ou à deux.** Un navigateur récent suffit pour jouer, même sans connexion. L’interface et les consignes existent en français et en anglais.

[Jouer en ligne](https://musel67.github.io/rubiks-cube-mobile-v2/) · [Démarrer le tutoriel](https://musel67.github.io/rubiks-cube-mobile-v2/#tutoriel) · [English](#english)

[Fiche pour un atelier de 15 minutes](ATELIER.md) · [Contribuer](CONTRIBUTING.md)

![Le cube part de son état résolu. Après R puis U, les coups inverses U’ puis R’ rétablissent le cube.](apercu.png)

## Premier essai avec le tutoriel

Sur téléphone, ouvrir le lien du jeu dans un navigateur. Pour jouer hors connexion, extraire le ZIP et ouvrir **index.html** dans un navigateur qui exécute JavaScript. Certaines visionneuses de fichiers affichent seulement un aperçu.

Le jeu s’ouvre en mode **Libre**. Choisir **Tutoriel** pour découvrir six étapes sans chronomètre. Le lien direct ouvre cet onglet sur les sites qui hébergent la V2.1.

1. Glisser sur le cube ou toucher **Tourner la vue**, puis **Recentrer**. Le compteur reste à zéro.
2. Observer la flèche et toucher **R**, puis **U**. **Voir le geste** montre la rotation et revient au point de départ sans ajouter de coup.
3. Retrouver les deux rotations inverses en commençant par la dernière. Le bouton **Indice** révèle la touche attendue. Une erreur de face ou de sens laisse le cube en place.

Pour refaire le parcours, toucher **Repartir**. Pour vérifier ce qu’on a appris, choisir **Passer à l’atelier** ou refaire **R U U’ R’** en mode **Libre**.

## Autres modes

**Libre** permet de choisir les rotations et de mélanger le cube.

**Atelier** propose trois exercices à difficulté progressive. Le bouton **Indice** indique le prochain coup pour remonter le chemin déjà parcouru. Une erreur peut donc être défaite. Le programme ne recherche pas une solution optimale.

**Défi** prépare un mélange de vingt coups. Le chronomètre part au premier coup du joueur et s’arrête quand chaque face présente une seule couleur. Le compteur indique la longueur de l’historique du joueur après annulations. Le mélange est destiné à la pratique.

## Commandes

| Face | Gauche | Droite | Haut | Bas | Avant | Arrière |
| --- | --- | --- | --- | --- | --- | --- |
| Touche | L | R | U | D | F | B |

Regarder la face concernée de face pour juger du sens de rotation. La première rangée tourne dans le sens horaire. La seconde, marquée d’une apostrophe, tourne dans le sens opposé.

- Au clavier, utiliser **Maj** pour inverser un coup, **Z** pour annuler et les flèches pour orienter la vue.
- L’œil affiche une lettre par case. Le bouton en forme d’orbite recentre la vue sans modifier les couleurs.
- **Repartir** réinitialise la partie. Un changement de mode efface également la partie en cours.
- Le bouton **EN** change la langue sans effacer la partie. Les animations respectent la préférence de réduction des mouvements du navigateur.

## Pour les développeurs

La page ne charge aucune bibliothèque distante. Elle ne contient ni suivi de navigation ni sauvegarde de la partie. Le moteur manipule 54 cases visibles sur une grille à coordonnées entières. La projection 3D sur Canvas et les animations restent séparées de la logique des rotations.

Les blocs de script de la page sont identifiés par `engine`, `renderer` et `interface`. Le moteur expose notamment `CubeCore.fresh()`, `CubeCore.turn(state, "R")` et `CubeCore.solved(state)`. La rotation modifie l’état fourni.

Le mode guidé utilise `CubeCore.Tutorial`. Les deux premières étapes portent sur la vue. Les quatre suivantes comptent les coups validés. Les démonstrations modifient seulement le rendu. Au chargement, `#tutoriel` ouvre le parcours en français et `#tutorial` en anglais.

Pour exécuter les tests avec Node.js 20 ou plus récent, lancer `node --test tests.cjs`. Aucun paquet à installer. Les tests de commandes utilisent une horloge et une interface simulées. Les vérifications sur appareils réels sont décrites dans [le guide de contribution](CONTRIBUTING.md).

## Prochains essais

- Vérifier les commandes avec Safari sur iPhone et Chrome sur Android en portrait et en paysage.
- Observer si des binômes débutants savent défaire une séquence de deux coups avec les seuls indices.
- Prototyper des exercices sur les arêtes et les coins, avec des descriptions utilisables sans perception des couleurs.

## English

**Atelier Cube** is a bilingual 3D puzzle for solo practice and short workshops. Extract the archive and open **index.html** in a modern browser. All rendering and game logic run locally. No account, external library or internet connection is needed once the file is on your device. Some mobile file viewers disable scripts. Use a browser or a web server instead. Select **EN** to switch languages.

[Start the tutorial in English](https://musel67.github.io/rubiks-cube-mobile-v2/#tutorial) on the v2.1 site or choose **Tutorial** in your local copy. The six steps are untimed. Rotate the view, recenter, follow the arrows for **R** and **U**, then reverse the two turns in the correct order. **Show me** previews a turn without changing the puzzle. **Hint** reveals the next inverse move. A wrong choice gives feedback without adding a move. Select **Try Workshop** to continue.

In **Free play**, try **R U** followed by **U’ R’**. Drag to change the view, use the eye icon to label every sticker, and use the orbit icon to centre the view. A letter turns the corresponding face clockwise when looking directly at it. An apostrophe reverses the turn. Use **Shift** for inverse moves, **Z** for undo and the arrow keys to rotate the view.

**Free play** supports manual turns and shuffling. **Workshop** offers three exercises with hints that retrace the scramble and your moves. **Challenge** starts the clock on the first move after a 20-turn scramble and stops on a solved cube. Switching modes or resetting clears the round.

Run `node --test tests.cjs` with Node.js 20 or later. No installation is required. See the [workshop guide](ATELIER.md) and [contribution guide](CONTRIBUTING.md) for practical tests and ideas.

## Licence / License

[MIT](LICENSE) · Projet indépendant / Independent project.
