/* ============================================================
   L'ÉCRAN D'ACCUEIL — par où on entre, maintenant
   ============================================================
   Le dossier 10/ contenait un jeu ; il en contient deux. On ne
   tombe donc plus directement dans l'appartement : on arrive
   d'abord ici, et on choisit son chapitre.

   L'image de fond n'est pas décorative. C'est le tapis blanc, la
   pétale et la plume — exactement ce que Bob trouve en se
   réveillant au chapitre 1, et exactement ce que Rosy laisse
   derrière elle à la fin du chapitre 2. Les deux chapitres se
   rejoignent sur cette image : autant la mettre à l'entrée.

   ------------------------------------------------------------
   POURQUOI TOUT EST DESSINÉ DANS onDraw()
   ------------------------------------------------------------
   Plutôt que des objets add([text(...)]) qu'il faudrait replacer
   à chaque changement de taille d'écran. Ici, chaque image
   recalcule la mise en page à partir de width()/height() : la
   page est juste au premier rendu comme après une rotation du
   téléphone, sans une ligne de code en plus.

   ⚠️ Les zones cliquables sont calculées par la MÊME fonction que
   le dessin (disposition()). Deux repères qui doivent coïncider
   ne se règlent jamais séparément — c'est la leçon de la fenêtre
   allumée de l'acte IV.
   ============================================================ */


const ACCUEIL = {
    survol: null,       // la carte sous le doigt / la souris
    presse: null,       // celle qu'on est en train d'enfoncer
    depuis: 0,          // pour le fondu d'entrée
    doigt: null,        // la dernière position touchée
};


/* ------------------------------------------------------------
   LA MISE EN PAGE
   ------------------------------------------------------------
   Un seul endroit décide où va quoi. Renvoie les rectangles de
   chaque carte et du bouton retour.

   Sur un écran large, les deux chapitres sont côte à côte ; sur
   un téléphone tenu droit, l'un au-dessus de l'autre. La bascule
   se fait à 760 px, mesurée sur la LARGEUR seule : une tablette
   en paysage a de la place, un téléphone n'en a pas.
   ------------------------------------------------------------ */
function disposition() {

    const L = width();
    const H = height();
    const cote = L < 760;

    const marge = Math.max(16, Math.min(40, L * 0.05));
    const titreH = Math.min(150, H * 0.26);

    const cartes = [];

    if (cote) {
        // En colonne : deux cartes, l'une sous l'autre, centrées
        // dans la place qui reste entre le titre et le bas.
        const dispo = H - titreH - 90;
        const h = Math.min(170, (dispo - 18) / 2);
        const l = L - marge * 2;
        const y0 = titreH + (dispo - (h * 2 + 18)) / 2;
        cartes.push({ id: 1, x: marge, y: y0, l: l, h: h });
        cartes.push({ id: 2, x: marge, y: y0 + h + 18, l: l, h: h });
    } else {
        const l = Math.min(360, (L - marge * 3) / 2);
        const h = Math.min(230, H - titreH - 110);
        const y0 = titreH + Math.max(0, (H - titreH - 90 - h) / 2);
        const total = l * 2 + 24;
        const x0 = (L - total) / 2;
        cartes.push({ id: 1, x: x0, y: y0, l: l, h: h });
        cartes.push({ id: 2, x: x0 + l + 24, y: y0, l: l, h: h });
    }

    return {
        cote: cote,
        marge: marge,
        titreH: titreH,
        cartes: cartes,
        retour: { x: 14, y: H - 52, l: 150, h: 38 },
    };
}


function dansLeRectangle(r, p) {
    if (!r || !p) return false;
    return p.x >= r.x && p.x <= r.x + r.l && p.y >= r.y && p.y <= r.y + r.h;
}


// Quelle carte est sous ce point ? (null si aucune)
function carteSous(p) {
    const d = disposition();
    const trouvee = d.cartes.find(function (c) { return dansLeRectangle(c, p); });
    return trouvee ? trouvee.id : null;
}


/* ============================================================
   LANCER UN CHAPITRE
   ============================================================
   ⚠️ « memoire » est un objet GLOBAL, partagé par tout le jeu.
   charger() n'écrase que ce qu'il trouve dans la sauvegarde : si
   on passe du chapitre 1 au chapitre 2 et que le 2 n'a jamais
   été joué, charger() ne trouve rien et la mémoire garderait
   l'acte VI et les drapeaux d'octobre. Rosy démarrerait sa nuit
   avec la partie de Bob terminée dans les poches.

   On remet donc la mémoire à neuf AVANT de charger celle du
   chapitre choisi.
   ============================================================ */
function lancerChapitre(id) {

    choisirChapitre(id);

    memoire.acte = 1;
    memoire.drapeaux = {};
    memoire.objets = [];
    charger();

    // Le chapitre 2 se joue dans LE MÊME appartement, la même nuit :
    // même décor, même plan, même obscurité, même Klara qui dort.
    // C'est installerStudio() qui voit le chapitre et installe l'autre
    // casting (comme il le fait déjà pour l'épilogue).
    if (id === 2) {
        go("appartement", "studio");
        return;
    }

    const depart = sceneDeDepart();
    if (depart === "appartement") go("appartement", "studio");
    else go(depart);
}


/* ============================================================
   LA SCÈNE
   ============================================================ */
scene("accueil", function () {

    if (typeof oublierLeDialogue === "function") oublierLeDialogue();

    setCamScale(1);
    setCamPos(width() / 2, height() / 2);

    ACCUEIL.survol = null;
    ACCUEIL.presse = null;
    ACCUEIL.depuis = time();
    ACCUEIL.doigt = null;

    // Le son a besoin d'un premier geste pour démarrer (sons.js s'en
    // occupe), et la page d'accueil est justement le premier endroit
    // où elle touche l'écran.
    if (typeof preparerLesSons === "function") preparerLesSons();

    onMouseMove(function () {
        ACCUEIL.survol = carteSous(mousePos());
    });

    onMousePress(function () {
        ACCUEIL.presse = carteSous(mousePos());
    });

    onMouseRelease(function () {
        const p = mousePos();
        if (dansLeRectangle(disposition().retour, p)) { retourAuCalendrier(); return; }
        const sur = carteSous(p);
        if (sur && sur === ACCUEIL.presse) lancerChapitre(sur);
        ACCUEIL.presse = null;
    });

    onTouchStart(function (p) {
        ACCUEIL.doigt = p;
        ACCUEIL.presse = carteSous(p);
        ACCUEIL.survol = ACCUEIL.presse;
    });

    onTouchEnd(function (p) {
        const point = p || ACCUEIL.doigt;
        if (dansLeRectangle(disposition().retour, point)) { retourAuCalendrier(); return; }
        const sur = carteSous(point);
        if (sur && sur === ACCUEIL.presse) lancerChapitre(sur);
        ACCUEIL.presse = null;
        ACCUEIL.survol = null;
    });

    // Au clavier : 1 et 2 ouvrent directement leur chapitre.
    onKeyPress("1", function () { lancerChapitre(1); });
    onKeyPress("2", function () { lancerChapitre(2); });

    /* ⚠️ La caméra est remise à chaque image, pas une seule fois à
       l'ouverture. onDraw() dessine en coordonnées du MONDE : si la
       fenêtre change de taille après l'entrée dans la scène (le
       navigateur qui finit sa mise en page, une rotation du
       téléphone), le centre calculé à l'ouverture n'est plus le bon
       et toute la page part en diagonale d'un demi-écran. C'est
       exactement ce que fait la scène « fin ». */
    onUpdate(function () {
        setCamScale(1);
        setCamPos(width() / 2, height() / 2);
    });

    onDraw(function () { dessinerLAccueil(); });
});


/* ⚠️ On ne revient pas toujours au même endroit. Klara arrive ici
   par la case 7 de l'Avent (12/decembre.html), pas par le
   calendrier de l'année — et la renvoyer sur l'année lui ferait
   perdre son coffret et ses cases déjà ouvertes.

   On regarde donc d'où elle vient. document.referrer est vide
   quand on ouvre la page directement (ou depuis un fichier
   local) : dans ce cas, le calendrier de l'année reste le bon
   défaut. */
function retourAuCalendrier() {
    let cible = "../index.html";
    try {
        if (typeof document !== "undefined" && /\/12\/decembre\.html/.test(document.referrer || "")) {
            cible = "../12/decembre.html";
        }
    } catch (e) { /* on garde le défaut */ }
    try { location.href = cible; } catch (e) { /* tant pis */ }
}


/* ============================================================
   LE DESSIN
   ============================================================ */
function dessinerLAccueil() {

    const L = width();
    const H = height();
    const d = disposition();
    const t = time() - ACCUEIL.depuis;
    const entree = Math.min(1, t / 0.8);

    // ---- LA NUIT ----
    drawRect({ pos: vec2(0, 0), width: L, height: H, color: rgb(...COULEUR_NUIT) });

    // Le tapis blanc, en biais, très sombre : on devine une forme
    // claire par terre plutôt qu'on ne la voit.
    drawEllipse({
        pos: vec2(L * 0.5, H * 0.72), radiusX: Math.max(L, H) * 0.42, radiusY: H * 0.26,
        color: rgb(228, 222, 220), opacity: 0.07,
    });

    // La veilleuse, hors cadre à gauche : la seule chose chaude de
    // l'écran, comme dans tout le reste du jeu.
    for (let i = 4; i >= 1; i--) {
        drawCircle({
            pos: vec2(L * 0.16, H * 0.34), radius: Math.max(L, H) * 0.09 * i,
            color: rgb(255, 206, 128), opacity: 0.035,
        });
    }

    dessinerLesDeuxIndices(L, H, t);

    // ---- LE TITRE ----
    const grand = Math.max(34, Math.min(66, Math.round(L / 13)));
    drawText({
        text: "BOB",
        size: grand,
        font: "monospace",
        pos: vec2(L / 2, d.titreH * 0.42),
        anchor: "center",
        color: rgb(...COULEUR_OR),
        opacity: entree,
    });
    drawText({
        text: "la nuit du 8 octobre",
        size: Math.max(12, Math.min(18, Math.round(L / 48))),
        font: "monospace",
        pos: vec2(L / 2, d.titreH * 0.42 + grand * 0.72),
        anchor: "center",
        color: rgb(...COULEUR_CREME),
        opacity: entree * 0.6,
    });

    // ---- LES DEUX CARTES ----
    d.cartes.forEach(function (c, i) {
        // Elles arrivent l'une après l'autre, très vite : ça donne
        // le sens de lecture sans qu'on ait à y penser.
        const a = Math.max(0, Math.min(1, (t - 0.25 - i * 0.12) / 0.5));
        dessinerLaCarte(c, a, d.cote);
    });

    // ---- LE RETOUR ----
    const r = d.retour;
    drawRect({
        pos: vec2(r.x, r.y), width: r.l, height: r.h, radius: 8,
        color: rgb(...COULEUR_NUIT), opacity: entree * 0.5,
    });
    drawText({
        text: "<  Le calendrier",
        size: Math.max(13, Math.min(16, Math.round(L / 52))),
        font: "monospace",
        pos: vec2(r.x + 16, r.y + r.h / 2),
        anchor: "left",
        color: rgb(...COULEUR_CREME),
        opacity: entree * 0.85,
    });
}


/* La pétale et la plume, posées sur le tapis. Ce sont les vraies
   icônes du jeu (assets/ui/objets.png), pas des dessins refaits :
   ce sont celles qu'on a dans l'inventaire pendant la partie. */
function dessinerLesDeuxIndices(L, H, t) {

    if (typeof ICONES_OBJETS === "undefined") return;

    const taille = Math.max(26, Math.min(44, L / 22));
    const flotte = Math.sin(t * 0.9) * 2;

    if (typeof ICONES_OBJETS.petale === "number") {
        drawSprite({
            sprite: "icones_objets", frame: ICONES_OBJETS.petale,
            pos: vec2(L * 0.40, H * 0.71 + flotte),
            width: taille, height: taille, anchor: "center",
            angle: -12, opacity: 0.85,
        });
    }
    if (typeof ICONES_OBJETS.plume === "number") {
        drawSprite({
            sprite: "icones_objets", frame: ICONES_OBJETS.plume,
            pos: vec2(L * 0.58, H * 0.745 - flotte),
            width: taille * 1.15, height: taille * 1.15, anchor: "center",
            angle: 18, opacity: 0.8,
        });
    }
}


function dessinerLaCarte(c, apparition, enColonne) {

    if (apparition <= 0) return;

    const def = CHAPITRES.find(function (x) { return x.id === c.id; });
    if (!def) return;

    const actif = ACCUEIL.survol === c.id;
    const enfonce = ACCUEIL.presse === c.id;

    // Elle se soulève un peu au survol, et s'enfonce quand on appuie.
    const leve = (actif ? -3 : 0) + (enfonce ? 5 : 0);
    const x = c.x;
    const y = c.y + leve + (1 - apparition) * 14;
    const o = apparition;

    // Le fond
    drawRect({
        pos: vec2(x, y), width: c.l, height: c.h, radius: 12,
        color: rgb(...COULEUR_CREME),
        opacity: o * (actif ? 0.13 : 0.08),
    });
    drawRect({
        pos: vec2(x, y), width: c.l, height: c.h, radius: 12,
        fill: false,
        outline: { width: actif ? 2 : 1, color: rgb(...COULEUR_OR) },
        opacity: o * (actif ? 0.85 : 0.4),
    });

    const pad = Math.max(14, c.l * 0.055);
    const petit = Math.max(11, Math.min(14, Math.round(width() / 62)));
    const moyen = Math.max(17, Math.min(26, Math.round(width() / 34)));

    // « CHAPITRE 1 »
    drawText({
        text: "CHAPITRE " + def.id,
        size: petit,
        font: "monospace",
        pos: vec2(x + pad, y + pad),
        anchor: "topleft",
        color: rgb(...COULEUR_OR),
        opacity: o * 0.8,
    });

    // Le titre
    const largeurTexte = c.l - pad * 2;
    drawText({
        text: def.titre,
        size: moyen,
        font: "monospace",
        width: largeurTexte,
        pos: vec2(x + pad, y + pad + petit * 1.7),
        anchor: "topleft",
        color: rgb(...COULEUR_CREME),
        opacity: o,
    });

    /* ⚠️ Combien de lignes fait ce titre ?
       « Ce qu'elle n'a pas lâché » en fait DEUX dans une carte, et
       le sous-titre posé à un décalage fixe lui passait dessus.
       En monospace, un caractère mesure ~0,6 fois la taille : on
       peut donc compter les lignes au lieu de les supposer. Le
       jour où un titre en fera trois, ça tiendra encore. */
    const parLigne = Math.max(1, Math.floor(largeurTexte / (moyen * 0.6)));
    const lignesTitre = Math.max(1, Math.ceil(def.titre.length / parLigne));
    const basDuTitre = y + pad + petit * 1.7 + moyen * 1.25 * lignesTitre + 8;

    // Le sous-titre, et le résumé seulement quand il y a la place
    // (sur un téléphone en colonne, la carte est trop basse).
    drawText({
        text: enColonne ? def.sousTitre : def.sousTitre + "\n\n" + def.resume,
        size: petit,
        font: "monospace",
        width: largeurTexte,
        lineSpacing: 3,
        pos: vec2(x + pad, basDuTitre),
        anchor: "topleft",
        color: rgb(...COULEUR_CREME),
        opacity: o * 0.62,
    });

    // Le verbe, en bas : « Jouer », « Reprendre » ou « Rejouer »,
    // selon où en est CE chapitre (chapitres.js).
    const verbe = typeof verbeDuChapitre === "function" ? verbeDuChapitre(def.id) : "Jouer";
    drawText({
        text: verbe + "  >",
        size: petit + 1,
        font: "monospace",
        pos: vec2(x + pad, y + c.h - pad),
        anchor: "botleft",
        color: rgb(...COULEUR_OR),
        opacity: o * (actif ? 1 : 0.8),
    });
    drawText({
        text: def.duree,
        size: petit,
        font: "monospace",
        pos: vec2(x + c.l - pad, y + c.h - pad),
        anchor: "botright",
        color: rgb(...COULEUR_CREME),
        opacity: o * 0.4,
    });
}
