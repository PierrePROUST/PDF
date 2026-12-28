# PDF

PWA de lecture de PDF pour Android (Chrome) : table des matières, signets perso, retour à l'emplacement d'origine.

- **Adresse** : https://pierreproust.github.io/PDF/
- Tout reste sur le téléphone : aucun serveur, aucun envoi de données.

## Installer sur Android

1. Ouvrir l'adresse ci-dessus dans **Chrome**.
2. Menu ⋮ → **Ajouter à l'écran d'accueil** → **Installer**.
3. Lancer PDF depuis l'icône : l'application s'ouvre en plein écran et fonctionne hors ligne.

## Fonctions disponibles

- Installation en PWA, fonctionnement hors ligne (étape 1).
- Ouvrir un PDF (bouton « Ouvrir un PDF »), défilement vertical continu, zoom par pincement à deux doigts, rendu paresseux (seules les pages visibles sont dessinées). Toucher « page X / N » pour aller à une page (étape 2).
- Table des matières du PDF (bouton ☰ à puces) : arbre dépliable, indentation par niveau, numéro de page, section courante mise en évidence. Toucher une entrée amène à l'endroit exact visé dans la page. Les entrées vers une adresse web s'ouvrent dans le navigateur (étape 3).
- Retour à l'emplacement d'origine : chaque saut (table des matières, signet, lien interne du PDF, numéro de page) mémorise l'endroit exact (page, hauteur dans la page, zoom). Les boutons ← / → de la barre **et le geste retour d'Android** reviennent en arrière ou avancent, comme dans un navigateur. Après un saut, un bandeau « ← Revenir à la page X » s'affiche quelques secondes. Quand il n'y a plus de saut à défaire, le retour ramène à la liste des documents (étape 4).
- Signets perso (bouton signet) : « + Ajouter un signet ici » mémorise l'emplacement exact ; le titre proposé est celui de la section courante de la table des matières, modifiable. Liste triée par position, renommage, suppression, saut (qui alimente aussi l'historique Retour). Les signets sont rattachés à l'empreinte du fichier : ils le suivent même s'il est rouvert depuis un autre endroit (étape 5).
- Documents récents sur l'écran d'accueil, avec reprise à la dernière position lue. Une copie de chaque PDF ouvert est gardée dans l'application (Chrome avant la version 132 ne permet pas de garder un accès au fichier d'origine) : toucher un document récent le rouvre directement. Le fichier d'origine n'est jamais modifié. Le bouton « Effacer les N copies de PDF » libère la place ; toucher ensuite un récent fait re-choisir son fichier, et signets et position sont retrouvés grâce à l'empreinte du contenu. L'icône corbeille retire un document de la liste avec sa copie et ses signets. L'espace utilisé est affiché, et le stockage persistant est demandé au premier enregistrement (étape 6).
- **Extraire des pages** (bouton à quatre cases de la barre) : toutes les pages en vignettes avec une case à cocher ; « Extraire » fabrique un nouveau PDF avec les pages cochées et l'ouvre ; une fenêtre propose alors « Enregistrer dans Téléchargements » (ou « Partager… »). L'original n'est pas modifié. La table des matières et les liens internes ne sont pas repris dans l'extrait ; les liens web le sont. L'extrait ne contient que les images et polices utilisées par les pages cochées.
- **Enregistrer ou partager le PDF ouvert** (bouton flèche vers le bas de la barre) : « Enregistrer dans Téléchargements » ou « Partager… » (vers Fichiers, Drive, e-mail…). Le téléchargement part toujours d'un toucher sur ce bouton : lancé automatiquement après la fabrication, Chrome pour Android pouvait l'ignorer.
- **Assembler un dossier de PDF** (écran d'accueil) : choisir un dossier ; tous ses PDF (sous-dossiers compris) sont mis bout à bout dans l'ordre des noms (« 2 » avant « 10 ») en un nouveau PDF, ouvert dans le lecteur, avec la même proposition d'enregistrement. Le choix d'un dossier demande **Chrome 132 ou plus** sur Android ; avec un Chrome plus ancien, le sélecteur ne propose que des fichiers. Un PDF illisible ou protégé par mot de passe est laissé de côté et signalé.
- L'écriture des PDF utilise `@cantoo/pdf-lib` 2.11.1 (licence MIT), chargée seulement à la demande ; PDF.js ne sait que lire.
- Recevoir un PDF depuis une autre application : **Partager → PDF** (PWA installée uniquement, Web Share Target) (étape 6).

- **Lecture en colonnes** pour les PDF en deux colonnes (livres de règles, articles) : détectée automatiquement à l'ouverture, une colonne occupe la largeur de l'écran. En défilant, arriver en bas d'une colonne amène en haut de la suivante — avec une marge : la fin de la colonne remonte d'abord jusqu'aux 4/5 de la hauteur de l'écran pour laisser lire les dernières lignes — (colonne gauche → colonne droite → page suivante), et inversement en remontant ; un balayage horizontal change aussi de colonne. Le pincement zoome à l'intérieur de la colonne en cours (quand elle dépasse la largeur de l'écran, le doigt sert à s'y déplacer et le balayage est coupé). Le bouton à deux colonnes de la barre active ou coupe le mode, et ce choix est retenu pour chaque document. Retour, signets et reprise de lecture retrouvent la bonne colonne.

- **Pleine largeur** (bouton rond à flèches ↔, en bas à gauche pendant la lecture) : il n'apparaît que lorsque la page n'est plus à la largeur de l'écran — après un zoom par pincement, un zoom restauré par un signet ou la reprise de lecture, ou en lecture en colonnes. Le toucher remet la page entière à la largeur de l'écran en restant à la même page et à la même hauteur (ce n'est pas un saut : rien dans l'historique Retour). En lecture en colonnes, il coupe le mode, comme le bouton à deux colonnes, et ce choix est retenu pour le document.

- **Sélectionner et copier du texte** : appui long sur un mot de la page, puis tirer les poignées pour étendre la sélection. Un bouton **« Copier »** apparaît en haut de l'écran tant que du texte est sélectionné ; le toucher copie le texte dans le presse-papiers (ligatures remplacées par les lettres ordinaires) et confirme par « Texte copié ». Le menu natif d'Android (Copier, Partager…) reste disponible. En lecture en colonnes, étendre une sélection ne change pas de colonne. Limite : un PDF scanné (images sans texte) n'a rien à sélectionner.

- **Mode sombre** de l'application **et des pages PDF** : bouton de thème (en haut de l'accueil, et rond en bas à droite pendant la lecture). Chaque toucher passe de **automatique** (suit le réglage du téléphone, icône ◐) à **clair** (soleil) puis **sombre** (lune) ; le choix est retenu. En thème sombre, les pages PDF (et les vignettes d'extraction) sont affichées en couleurs inversées et adoucies : fond gris très foncé, texte gris clair, teintes conservées. Limite : les photos apparaissent elles aussi inversées (en négatif) ; repasser en thème clair pour les voir normalement. Les PDF fabriqués (extraction, assemblage) ne sont pas modifiés.

- Espace de stockage : l'écran d'accueil détaille l'espace par application. Le site `pierreproust.github.io` est partagé avec l'ancien LecteurPDF et VASLweb, et le total affiché par Chrome les inclut. Un bouton efface les données de l'ancien LecteurPDF.

Non disponible en V1 : annotations, édition, formulaires, recherche plein texte. « Ouvrir avec » n'est pas possible : l'API File Handling n'existe pas sur Chrome Android ([étude](docs/etude.md)).

## Compatibilité

- Appareil cible : tablette **Huawei SHT-AL09**. **Chrome 125 minimum.**
- PDF.js est importé en version **legacy** (`pdfjs-dist/legacy/…`), qui contient les polyfills des API absentes des Chrome anciens (`Map.prototype.getOrInsertComputed`, `Math.sumPrecise`…).
- Limite dure : même en legacy, PDF.js dimensionne les pages avec la fonction CSS `round()`, disponible seulement depuis Chrome 125. En dessous, les pages s'affichent écrasées.
- En cas d'erreur au démarrage (script, PDF.js, service worker) ou de Chrome < 125, un **bandeau rouge** affiche l'erreur et la version du navigateur.

## Mises à jour

Le service worker prend la page d'accueil **sur le réseau d'abord** (le cache ne sert qu'hors ligne) : après une nouvelle publication, l'application se met à jour au rechargement suivant. Si un fichier manque malgré tout, la page se recharge automatiquement une fois avant d'afficher le bandeau d'erreur.

## Vérifications faites

Pour chaque étape, vérification automatisée dans Chromium (Playwright) avec l'émulation d'un **Pixel 7** (écran tactile, mode portrait). **Aucun test n'a encore été fait sur un vrai téléphone Android.**

| Étape | Vérifié |
|---|---|
| 1 | Aucune erreur d'installabilité (DevTools `Page.getInstallabilityErrors`), manifeste sans erreur, application rechargée **hors ligne** |
| 2 | PDF de 500 pages : premier affichage ≈ 0,5 s, 6 pages dessinées sur 500 après défilement jusqu'au milieu ; pincement à deux doigts (événements tactiles simulés) : zoom ×3 |
| 3 | Arbre complet, destinations nommées et explicites, arrivée au milieu de la page visée, section courante, message pour un PDF sans table des matières |
| 4 | Suite de sauts (table des matières, numéro de page, lien interne du PDF) puis retours par `history.back()` (équivalent du geste retour) : retour au pixel près, Avancer, branche effacée après un nouveau saut, retour à la liste quand la pile est vide |
| 5 | Signet (titre proposé = section courante), saut avec restauration du zoom (à 1–2 px près, arrondi d'échelle), retour, renommage, suppression, conservation après rechargement |
| 6 | Reprise de lecture après fermeture de l'onglet, liste des récents, suppression, partage simulé (formulaire `POST multipart/form-data` vers `./partage`, intercepté par le service worker), ouverture hors ligne, thème sombre |
| Copie du texte | Chromium (Playwright, émulation Pixel 7) : couche de texte de PDF.js présente sur les pages, sélection posée par script → bouton « Copier » affiché, toucher → texte exact dans le presse-papiers, message « Texte copié », bouton masqué. L'appui long d'Android n'est pas simulable : non testé |
| Pleine largeur | Chromium (Playwright, émulation Pixel 7) : bouton masqué à l'ouverture ; pincement simulé (zoom ×3) → bouton affiché ; toucher → page à la largeur de l'écran, toujours page 4 / 31, bouton masqué. PDF en deux colonnes : bouton affiché, toucher → mode colonnes coupé, page entière |
| Mode sombre | Chromium 157 (Playwright, fenêtre 400 × 760) : cycle automatique → clair → sombre, pages PDF assombries, choix retenu après rechargement, thème automatique avec téléphone réglé en sombre, couleur de la barre système (`theme-color`) |

### À vérifier sur le téléphone (Chrome Android)

1. Chrome propose bien « Installer l'application ».
2. Une fois installée : **Partager** un PDF depuis Fichiers ou Gmail → « PDF » apparaît et ouvre le document.
3. Le **geste retour** d'Android dépile les sauts, puis revient à la liste, puis quitte l'application. Chrome peut ignorer, au retour, les entrées d'historique ajoutées sans action de l'utilisateur : ce cas peut se produire pour un document reçu par partage.
4. Le zoom par pincement est fluide sur un gros PDF.
5. Le stockage persistant est accordé (message sous la liste des récents).
6. Le mode sombre : lisibilité des pages assombries, couleur de la barre d'état, fluidité du défilement avec le filtre d'inversion.
7. La copie : appui long sur un mot, poignées de sélection, bouton « Copier », collage dans une autre application (en mode normal et en lecture en colonnes).
8. Le bouton « Pleine largeur » après un pincement, et en lecture en colonnes.

## Historique

Ce dépôt reprend le code de [LecteurPDF](https://github.com/PierrePROUST/LecteurPDF) (étapes 0 à 6) sous une nouvelle adresse : sur le téléphone, Chrome considérait LecteurPDF comme « déjà installée » sans pouvoir l'ouvrir. Les caches et la base IndexedDB portent le préfixe `pdfapp` pour ne pas entrer en conflit avec les autres PWA du même site (`pierreproust.github.io`).

## Développement

```sh
npm install
npm run dev        # serveur de développement
npm test           # tests unitaires (Vitest)
npm run build      # build de production dans dist/ (+ génération de dist/sw.js)
npm run preview    # sert dist/ localement
```

- Vite + TypeScript, sans framework d'interface. Moteur PDF : `pdfjs-dist` (version figée).
- Le service worker (`src/sw.js`) est un modèle : la liste des fichiers à mettre en cache et la version sont injectées au build par `vite.config.ts`. Les ressources de PDF.js (polices standard, CMaps, wasm) sont copiées dans `dist/pdfjs/` pour le hors-ligne.
- Polices non incluses dans un PDF : `useSystemFonts: false` (`src/pdfjs.ts`) fait utiliser celles livrées avec PDF.js, et non celles du téléphone (Android n'a pas Times).
- Icônes : `node outils/generer-icones.mjs` (à partir de `outils/icone.svg`, nécessite Playwright).

### PDF de test

`npm run pdf-test` régénère `pdf-test/avec-tdm.pdf` (table des matières imbriquée sur 3 niveaux, destinations nommées et explicites `XYZ`/`FitH`, liens internes, lien externe) et `pdf-test/sans-tdm.pdf`, ainsi que `pdf-test/deux-colonnes.pdf` (mise en page en deux colonnes, titres pleine largeur, une page de tableau pleine largeur, entrées de table des matières visant la colonne de droite). Ils sont produits par `outils/generer-pdf-test.mjs`, sans dépendance, et appartiennent au dépôt.
`python3 outils/generer-pdf-images.py` régénère `pdf-test/images.pdf` : une page par type d'image (Flate, JPEG RVB/CMJN/gris, JPEG 2000, transparence, grande photo), centre de chaque image en jaune.
Pour tester la fluidité : `node outils/generer-pdf-test.mjs --gros 500 gros.pdf`.

### Déploiement

Chaque push sur `main` lance `.github/workflows/deploiement.yml` (tests, build, publication).
À faire une fois : **Settings → Pages → Build and deployment → Source : GitHub Actions**.

Étude préalable et choix techniques : [docs/etude.md](docs/etude.md). Instructions : [CLAUDE.md](CLAUDE.md).
