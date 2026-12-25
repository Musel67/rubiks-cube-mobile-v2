# Atelier Cube · V2

**Un cube interactif à explorer seul ou à deux.** Un navigateur récent suffit pour jouer, même sans connexion. L’interface et les consignes existent en français et en anglais.

[English](#english) · [Fiche pour un atelier de 15 minutes](ATELIER.md) · [Contribuer](CONTRIBUTING.md)

![Le cube part de son état résolu. Après R puis U, les coups inverses U’ puis R’ rétablissent le cube.](apercu.png)

## Premier essai

Télécharger les fichiers du projet, extraire le ZIP puis ouvrir **index.html** dans un navigateur. Sur mobile, utiliser un navigateur capable d’exécuter JavaScript, ou ouvrir la page depuis un serveur web. Certaines visionneuses de fichiers affichent seulement un aperçu.

1. En mode **Libre**, appuyer sur **R** puis **U**.
2. Faire glisser le doigt ou la souris. L’angle change et les lettres restent liées aux mêmes faces.
3. Appuyer sur **U’** puis **R’**. Les six faces retrouvent leur couleur de départ.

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

Pour exécuter les tests avec Node.js 20 ou plus récent, lancer `node --test tests.cjs`. Aucun paquet à installer. Les tests de commandes utilisent une horloge et une interface simulées. Les vérifications sur appareils réels sont décrites dans [le guide de contribution](CONTRIBUTING.md).

## Prochains essais

- Vérifier les commandes avec Safari sur iPhone et Chrome sur Android en portrait et en paysage.
- Observer si des binômes débutants savent défaire une séquence de deux coups avec les seuls indices.
- Prototyper des exercices sur les arêtes et les coins, avec des descriptions utilisables sans perception des couleurs.

## English

**Atelier Cube** is a bilingual 3D puzzle for solo practice and short workshops. Extract the archive and open **index.html** in a modern browser. All rendering and game logic run locally. No account, external library or internet connection is needed once the file is on your device. Some mobile file viewers disable scripts. Use a browser or a web server instead. Select **EN** to switch languages.

Try **R U** followed by **U’ R’**. Drag to change the view, use the eye icon to label every sticker, and use the orbit icon to centre the view. A letter turns the corresponding face clockwise when looking directly at it. An apostrophe reverses the turn. Use **Shift** for inverse moves, **Z** for undo and the arrow keys to rotate the view.

**Free play** supports manual turns and shuffling. **Workshop** offers three exercises with hints that retrace the scramble and your moves. **Challenge** starts the clock on the first move after a 20-turn scramble and stops on a solved cube. Switching modes or resetting clears the round.

Run `node --test tests.cjs` with Node.js 20 or later. No installation is required. See the [workshop guide](ATELIER.md) and [contribution guide](CONTRIBUTING.md) for practical tests and ideas.

## Licence / License

[MIT](LICENSE) · Projet indépendant / Independent project.
