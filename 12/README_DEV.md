# Notes de dev — décembre

**L'Avent de Klara** : un coffret en forme de maison, en 3D CSS. On dénoue
le ruban, les portes s'ouvrent comme une armoire, et 24 tiroirs attendent.
Chaque tiroir glisse vers soi, et une carte en sort, vole au centre et se
retourne. Aucune dépendance, comme les autres mois.

---

## Ce que tu dois faire avant le 1er

1. **Lire et réécrire `js/contenus.js`.** Ce sont des propositions pensées
   pour un mois à distance. Les `mot` surtout : réécris-les avec tes mots.
2. **Ton numéro dans `js/config.js`** (`telephone`). Sans lui, « Utiliser
   mon bon » tamponne le bon sans t'envoyer de message, et le bouton
   « Lui répondre » du 18 n'apparaît pas.
3. **Les liens** des cases 3 et 14 (playlist, chanson). Tant qu'ils sont
   vides, le bouton est caché.
4. **Les photos** des cases 8 et 19, à déposer dans `12/assets/`
   (`souvenir_1.jpg`, `souvenir_2.jpg`). Format carré de préférence. Sans
   photo, un cadre « photo à venir » s'affiche.

## Voir la page

Comme d'habitude : **Live Server** sur `12/decembre.html`.

Mode développement :

```
12/decembre.html?dev             le bouton « dev » en bas à gauche
12/decembre.html?dev&jour=7      faire comme si on était le 7
12/decembre.html?dev&jour=0      la veille (30 novembre)
12/decembre.html?dev&tout        toutes les cases ouvrables
```

Le panneau dev contient **ton planning** : pour chaque jour, ce que tu dois
faire en vrai (`pourEvan`), et des ⚠ quand il manque un lien, un numéro ou
un texte à personnaliser. « Effacer la progression » referme toutes les
cases (sur TON appareil seulement).

Sans `?dev`, les paramètres `jour` et `tout` sont ignorés : elle ne peut
pas ouvrir la case 24 en tapant `?jour=24`.

## Comment c'est construit

```
decembre.html     la coquille : le coffret, les portes, le ruban
decembre.css      TOUT le style, en 15 sections numérotées
js/
  config.js       année, heure d'ouverture, prénom, téléphone, mode dev
  contenus.js     LES 24 CASES (le seul fichier à remplir)
  sauvegarde.js   ce dont la page se souvient (localStorage)
  icones.js       les petites icônes au trait
  sons.js         les sons, synthétisés (aucun fichier audio)
  decor.js        la neige, les lumières, les paillettes (canvas)
  coffret.js      le toit en SVG, les tiroirs, les gestes
  carte.js        la carte qui sort du tiroir, ses 5 types
  decembre.js     les perles, le compte à rebours, le panneau dev
```

### La 3D, en trois idées

- `.scene` a une `perspective` : c'est la distance de l'œil.
- Chaque parent a `transform-style: preserve-3d`, sinon tout s'aplatit.
  ⚠️ Un `overflow: hidden`, un `filter` ou une `opacity` sur un parent 3D
  l'aplatit aussi : il n'y en a nulle part dans la chaîne du coffret.
- Un tiroir est une vraie boîte : une façade + 4 côtés tournés de 90° qui
  partent vers l'arrière. Au repos, les côtés sont cachés derrière le mur.
  `translateZ(3.4em)` fait sortir la boîte, et les côtés apparaissent.

### La carte qui vole (« FLIP »)

La carte est posée à sa place finale, au centre. Au départ, on lui applique
une transformation qui la fait paraître pile sur le tiroir (petite,
décalée, retournée), puis on anime jusqu'à « aucune transformation ».
`rotateY` passe de 180° à 0° : elle se retourne pendant le vol.

### Le temps

Une case s'ouvre à `CONFIG.heureOuverture` (minuit par défaut), heure du
téléphone. Si la page est ouverte à minuit, la nouvelle case s'illumine
toute seule, avec un carillon. Le compte à rebours du bas montre toujours
la prochaine case.

La date est vérifiée **dans la page de décembre**, pas seulement sur
l'accueil : même avec le lien direct, une case ne s'ouvre pas avant son jour.

## L'accueil (`js/index.js`)

`MOIS_ACTUEL` est passé à 12, et décembre se débloque le **1er** au lieu du
8 (`JOURS_DE_DEBLOCAGE_SPECIAUX`). Au passage, `estDisponible()` compare
maintenant de vraies dates : avant, « le 30 novembre » était vu comme
« jour 30 ≥ 8 » et le mois suivant s'ouvrait trop tôt.

## Reste à faire

- [ ] tester sur iPhone (Safari est plus capricieux que Chrome en 3D CSS)
- [ ] une icône d'écran d'accueil (PNG 180 × 180, puis décommenter la ligne
      `apple-touch-icon` dans `decembre.html`)
- [ ] les contenus définitifs, les liens, les photos, le numéro
