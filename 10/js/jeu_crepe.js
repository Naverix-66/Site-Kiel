/* ============================================================
   LA CRÊPE — le petit jeu du chapitre 2
   ============================================================
   Trois gestes, dans l'ordre où on les fait vraiment :

     1. VERSER    on tient, la pâte coule de la louche et s'étale.
                  On relâche quand elle atteint le cercle doré.
                  Si elle touche le bord, elle déborde sur la
                  plaque et grésille.
     2. DORER     la crêpe cuit sous nos yeux : le bord blondit,
                  dore, brunit, noircit. On appuie quand il est
                  doré (la jauge du bas dit la même chose). Trop
                  tôt elle se déchire, trop tard elle brûle.
     3. SAUTER    on tient pour prendre l'élan, on relâche dans la
                  bande dorée. Pas assez, elle retombe pliée ; trop
                  fort, le plafond, puis le carrelage.

   ON NE PERD JAMAIS : un raté fait du bruit (jeux.js s'occupe du
   sommeil de Klara) et abîme la crêpe, c'est tout. Le nombre de
   ratés est renvoyé à chapitre2.js, qui choisit ce que dit Rosy.

   ------------------------------------------------------------
   LE DESSIN (Evan : « pas mal mais hyper moche »)
   ------------------------------------------------------------
   Tout est en pixels, comme la vaisselle d'octobre :
     - ce qui ne bouge pas (la plaque, la poêle, la louche, la
       patte de Rosy) est peint une fois au chargement (pixels.js) ;
     - ce qui bouge (la pâte, la crêpe, la vapeur, l'assiette, la
       jauge) est peint à chaque image, mais toujours pixel par
       pixel, sur la même grille.
   Le tableau fait 200 x 150 « pixels de cuisine » ; l'écran
   l'agrandit, et le plan de travail continue tout autour.
   ============================================================ */


const CREPE = {

    // La bande à viser, en fraction : du rayon de la poêle (verser),
    // de la cuisson (dorer), de l'élan (sauter).
    bandes: {
        verser: { debut: 0.58, fin: 0.84 },
        dorer:  { debut: 0.46, fin: 0.68 },
        sauter: { debut: 0.58, fin: 0.82 },
    },

    vitesseVerser: 0.40,     // fraction du rayon par seconde
    vitesseCuisson: 0.24,    // 0 -> 1 en un peu plus de quatre secondes
    vitesseSauter: 0.78,     // la charge de l'élan

    dureeSaut: 1.0,
    bruitRate: 0.34,         // ce qu'un raté ajoute à la jauge de sommeil
};

/* Les zones dorées s'élargissent à chaque crêpe ratée : il faut
   la refaire jusqu'à ce qu'elle soit parfaite, mais on ne reste
   jamais coincée. +0,025 de chaque côté par essai, +0,10 au plus. */
let aideCrepe = 0;

function bandeCrepe(nom) {
    const b = CREPE.bandes[nom];
    const marge = Math.min(0.10, 0.025 * aideCrepe);
    return { debut: Math.max(0.05, b.debut - marge), fin: Math.min(0.97, b.fin + marge) };
}

// Le tableau, en pixels de cuisine.
const CUISINE = {
    L: 200,
    H: 150,
    dosseret: 30,            // les carreaux s'arrêtent là
    bordPlan: 141,           // le chant du plan de travail
    plaque: { x: 12, y: 34, l: 138, h: 102 },
    feuArriere: { x: 132, y: 54, rx: 12, ry: 9 },
    // La poêle et l'assiette sont celles de la planche d'Evan
    // (assets/ui/cuisine_hd.png). Les nombres ci-dessous ont été
    // mesurés sur l'image : si la planche change, les remesurer.
    image: { x: 25, y: 6, cote: 131 },             // la case « poêle », posée là
    poele: { x: 77, y: 84, rx: 50, ry: 42 },       // son corps, sans le manche
    fond: { x: 76, y: 84, rx: 41, ry: 23 },        // son fond : là où cuit la crêpe
    manche: { x1: 137, y1: 28 },                   // le bout du manche, où Rosy tient
    assiette: { x: 178, y: 64, cote: 45 },
    louche: { x: 28, y: 4 },                       // coin haut-gauche du dessin
    bec: { x: 77, y: 44 },                         // d'où coule la pâte
    jauge: { x: 30, y: 142, l: 140, h: 6 },
};

const COUL_CUISINE = {
    carreau: [150, 156, 176],
    joint: [118, 124, 146],
    plan: [138, 134, 148],
    planClair: [166, 162, 176],
    chant: [96, 92, 106],
    meuble: [62, 58, 72],
    meubleJoint: [46, 42, 56],

    verre: [26, 26, 32],
    verreBord: [12, 12, 16],
    verreReflet: [58, 60, 74],
    feuEteint: [56, 56, 66],
    feuRouge: [150, 40, 26],

    fonte: [46, 46, 52],
    fonteSombre: [26, 26, 30],
    fonteClaire: [92, 94, 106],
    fondPoele: [58, 60, 72],      // le fond de la poêle dessinée
    fondPoeleClair: [70, 70, 78],
    acier: [160, 164, 176],
    acierSombre: [92, 96, 108],
    bois: [96, 64, 42],
    boisClair: [134, 94, 64],
    boisSombre: [60, 38, 24],

    pate: [238, 226, 188],
    pateClaire: [250, 244, 218],
    pateOmbre: [214, 196, 150],

    blanc: [244, 244, 246],
    blancOmbre: [204, 204, 214],
    myrtille: [64, 74, 140],
    myrtilleSombre: [38, 44, 92],
    myrtilleReflet: [156, 166, 214],

    or: [232, 196, 110],
};


/* ============================================================
   LES PEINTURES DU CHARGEMENT
   ============================================================ */

// Une ellipse pleine sur une toile, ligne par ligne.
function ovale(ctx, cx, cy, rx, ry, c) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        const k = dy / ry;
        if (k <= -1 || k >= 1) continue;
        const w = Math.round(rx * Math.sqrt(1 - k * k));
        pave(ctx, cx - w, cy + dy, 2 * w + 1, 1, c);
    }
}

// Une ellipse en trait d'un pixel (pour les foyers éteints).
function ovaleTrait(ctx, cx, cy, rx, ry, c) {
    const n = Math.round((rx + ry) * 3);
    for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        pixel(ctx, Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), c);
    }
}

// Un manche épais : un trait de Bresenham répété en travers.
function traitEpais(ctx, x0, y0, x1, y1, epaisseur, c) {
    const dx = x1 - x0, dy = y1 - y0;
    const lg = Math.sqrt(dx * dx + dy * dy);
    const nx = -dy / lg, ny = dx / lg;
    for (let e = -epaisseur / 2; e <= epaisseur / 2; e += 0.5) {
        trait(ctx, x0 + nx * e, y0 + ny * e, x1 + nx * e, y1 + ny * e, c);
    }
}


function peindreLaPlaque() {

    const C = COUL_CUISINE;
    const P = CUISINE.plaque;
    const t = nouvelleToile(CUISINE.L, CUISINE.H);
    const ctx = t.ctx;

    // La vitrocéramique : noire, un liseré, un reflet en biais.
    boite(ctx, P.x, P.y, P.l, P.h, C.verre, C.verreBord);
    pave(ctx, P.x + 2, P.y + 1, P.l - 4, 1, C.verreReflet);
    for (let i = 0; i < 46; i++) {
        pixel(ctx, P.x + 20 + i, P.y + 70 - i, [255, 255, 255, 0.05]);
        pixel(ctx, P.x + 23 + i, P.y + 70 - i, [255, 255, 255, 0.04]);
    }

    // Le foyer de devant, ALLUMÉ : un anneau rouge qui dépasse
    // un peu autour de la poêle.
    const f = CUISINE.poele;
    ovale(ctx, f.x, f.y + 3, f.rx + 7, f.ry + 6, [70, 22, 18]);
    ovale(ctx, f.x, f.y + 3, f.rx + 5, f.ry + 4, C.feuRouge);
    ovale(ctx, f.x, f.y + 3, f.rx + 3, f.ry + 2, [110, 30, 22]);

    // Le foyer de derrière, éteint.
    const a = CUISINE.feuArriere;
    ovaleTrait(ctx, a.x, a.y, a.rx, a.ry, C.feuEteint);
    ovaleTrait(ctx, a.x, a.y, a.rx - 4, a.ry - 3, [44, 44, 52]);

    // Les touches sensitives, en bas à droite.
    for (let i = 0; i < 4; i++) {
        rond(ctx, P.x + P.l - 44 + i * 10, P.y + P.h - 9, 2, [40, 40, 48], [72, 72, 84]);
    }
    pixel(ctx, P.x + P.l - 44, P.y + P.h - 9, [220, 70, 50]);   // le témoin rouge

    return t.toile;
}


// La louche, droite (on attend) ou penchée (ça coule).
function peindreLaLouche(penchee) {

    const C = COUL_CUISINE;
    const t = nouvelleToile(64, 48);
    const ctx = t.ctx;

    // le manche, jusqu'à la patte
    traitEpais(ctx, 6, 6, 34, 26, 3, C.acierSombre);
    traitEpais(ctx, 6, 5, 34, 25, 1.5, C.acier);

    if (!penchee) {
        ovale(ctx, 42, 32, 15, 10, C.acierSombre);
        ovale(ctx, 42, 31, 14, 9, C.acier);
        ovale(ctx, 42, 30, 12, 6, C.pateOmbre);
        ovale(ctx, 42, 29, 11, 5, C.pate);
        pave(ctx, 36, 27, 5, 1, C.pateClaire);
    } else {
        // Penchée vers l'avant : on voit le dessous, et la pâte au bec.
        ovale(ctx, 42, 34, 13, 12, C.acierSombre);
        ovale(ctx, 42, 33, 12, 11, C.acier);
        ovale(ctx, 40, 31, 7, 7, [196, 200, 210]);
        ovale(ctx, 49, 41, 5, 3, C.pate);
        pave(ctx, 46, 40, 3, 1, C.pateClaire);
    }
    return t.toile;
}


// La patte de Rosy : un lapin Jellycat, donc toute blanche, toute
// ronde, sans coussinet.
function peindreLaPatteDeRosy() {
    const t = nouvelleToile(15, 15);
    rond(t.ctx, 7, 7, 7, [246, 244, 240], [150, 146, 152]);
    disque(t.ctx, 8, 9, 4, [226, 222, 222]);
    disque(t.ctx, 7, 7, 4, [246, 244, 240]);
    pixel(t.ctx, 4, 4, [255, 255, 255]);
    pixel(t.ctx, 5, 3, [255, 255, 255]);
    trait(t.ctx, 6, 12, 6, 13, [196, 190, 196]);
    trait(t.ctx, 9, 12, 9, 13, [196, 190, 196]);
    return t.toile;
}

loadSprite("crepe_plaque", peindreLaPlaque());
// La planche d'objets d'Evan, en grand pour le petit jeu (cases de
// 128 px ; l'inventaire, lui, prend objets_cuisine.png en 64 px).
loadSprite("cuisine_hd", "assets/ui/cuisine_hd.png", { sliceX: 3, sliceY: 3 });
const CASE_CUISINE = { assiette: 5, louche: 6, poele: 8 };
loadSprite("crepe_louche", peindreLaLouche(false));
loadSprite("crepe_louche_penchee", peindreLaLouche(true));
loadSprite("patte_de_rosy", peindreLaPatteDeRosy());


/* ============================================================
   LE JEU
   ============================================================ */
/* Ce qu'il faut faire, geste par geste. Affiché en haut de la page
   pendant tout le geste (pas une bulle qui s'en va) : la même règle
   pour les trois, « le repère dans le doré ». */
const CONSIGNES_CREPE = {
    verser: "1/3 · Verser. Maintiens appuyé : la pâte coule. Lâche quand le repère est dans le doré.",
    dorer: "2/3 · Décoller. Maintiens appuyé : la crêpe cuit. Lâche quand le repère est dans le doré.",
    sauter: "3/3 · Retourner. Maintiens appuyé pour prendre de l'élan. Lâche dans le doré.",
};

function consigneCrepe(page, phase) {
    if (page && page.consigne) page.consigne.text = CONSIGNES_CREPE[phase] || "";
}


function jeuDeLaCrepe(o) {

    const etat = {
        phase: "verser",      // verser -> dorer -> sauter -> fini
        valeur: 0,            // le remplissage / l'élan
        cuisson: 0,           // 0 = pâte crue, 1 = carbonisée
        tenait: false,        // le pointeur était-il tenu à l'image d'avant
        attendRelache: false, // un geste vient de finir doigt posé : on attend qu'il se lève
        rates: 0,
        flash: 0,             // le liseré rouge d'un raté

        // ce que la crêpe garde de chaque geste
        versee: 0,            // quelle taille elle a prise
        deborde: false,
        dechiree: false,
        cuite: 0,             // la cuisson au moment où on l'a décollée
        decolle: 0,           // la petite secousse quand elle se décolle
        saut: 0,              // le temps qui reste au saut
        sautType: "",         // "faible" | "parfait" | "fort"
        resultat: "",         // "ronde" | "pliee" | "froissee"
        fini: false,
        depuis: 0,
    };

    aideCrepe = (o && o.essai) || 0;
    commencerJeu(null);

    const page = ouvrirPage({
        titre: "La crêpe",
        consigne: CONSIGNES_CREPE.verser,
        aide: "Maintenir = garder le doigt (ou la souris, ou Espace) appuyé.",
        couleurVue: COUL_CUISINE.meuble,
        dessiner: function (g) { dessinerLaCrepe(g, etat); },
    });

    direDansLaPage(page, aideCrepe
        ? "On recommence. Le doré est un peu plus large."
        : "Maintiens appuyé pour verser. Lâche quand le repère est dans le doré.", 3.4);

    const boucle = boucleDeJeu(function () {

        if (jeu.verrou > 0) jeu.verrou -= dt();
        placerPage(page);
        if (surveillerLeSommeil(page)) return;

        etat.flash = Math.max(0, etat.flash - dt() * 2.2);
        etat.decolle = Math.max(0, etat.decolle - dt());

        if (etat.fini) {
            if (time() - etat.depuis > 3.4) {
                boucle.cancel();
                finirJeu();
                if (o && o.puis) o.puis(etat.rates);
            }
            return;
        }

        // Le saut est une animation : on regarde, on ne pilote plus.
        if (etat.saut > 0) {
            etat.saut -= dt();
            if (etat.saut <= 0) terminerLeSaut(etat, page);
            return;
        }

        const tenu = !!pointeurTenu() || isKeyDown("space") || isKeyDown("enter") || isKeyDown("e");

        if (etat.phase === "verser") majVerser(etat, page, tenu);
        else if (etat.phase === "dorer") majDorer(etat, page, tenu);
        else if (etat.phase === "sauter") majSauter(etat, page, tenu);

        etat.tenait = tenu;
    });

    return etat;     // pour les tests, depuis la console
}


/* ---- 1. VERSER ---- */
function majVerser(etat, page, tenu) {

    if (tenu) {
        etat.valeur += CREPE.vitesseVerser * dt();
        if (etat.valeur >= 1) {
            etat.valeur = 1;
            etat.deborde = true;
            raterUnGeste(etat, page, "Ça déborde ! Lâche plus tôt, dans le doré.");
            passerADorer(etat, page);
        }
        return;
    }

    if (etat.tenait && etat.valeur > 0.04) {
        const b = bandeCrepe("verser");
        if (etat.valeur < b.debut) {
            raterUnGeste(etat, page, "Pas assez de pâte. Lâche un peu plus tard.");
        } else if (etat.valeur > b.fin) {
            raterUnGeste(etat, page, "Trop de pâte. Lâche un peu plus tôt.");
        } else {
            direDansLaPage(page, "Juste ce qu'il faut.", 1.8, COULEUR_OR);
            if (typeof jouerSon === "function") jouerSon("pop", { volume: 0.4 });
        }
        passerADorer(etat, page);
    }
}


function passerADorer(etat, page) {
    etat.versee = etat.valeur;
    etat.phase = "dorer";
    etat.valeur = 0;
    etat.attendRelache = true;   // ⚠️ si ça a débordé, le doigt est encore
                                 // posé : ce n'est pas le geste suivant
    consigneCrepe(page, "dorer");
}


/* ---- 2. DORER ----
   Le même geste que les deux autres (Evan : « pour décoller il faut
   maintenir ») : tant qu'on maintient, la crêpe cuit ; on lâche
   pour la décoller. Maintenue jusqu'au noir, elle se décolle quand
   même — brûlée. */
function majDorer(etat, page, tenu) {

    if (etat.attendRelache) {
        if (!tenu) etat.attendRelache = false;
        return;
    }

    if (tenu) {
        etat.cuisson = Math.min(1, etat.cuisson + CREPE.vitesseCuisson * dt());
        if (etat.cuisson < 1) return;
    } else if (!(etat.tenait && etat.cuisson > 0.04)) {
        return;
    }

    const b = bandeCrepe("dorer");
    if (etat.cuisson < b.debut) {
        etat.dechiree = true;
        raterUnGeste(etat, page, "Trop tôt, elle se déchire. Lâche dans le doré.");
    } else if (etat.cuisson > b.fin) {
        raterUnGeste(etat, page, "Trop tard, elle brûle. Lâche dès que c'est doré.");
    } else {
        direDansLaPage(page, "Elle se décolle toute seule.", 1.8, COULEUR_OR);
        if (typeof sonSynthe === "function") sonSynthe("tok", 0.4);
    }
    etat.cuite = etat.cuisson;
    etat.decolle = 0.35;
    etat.phase = "sauter";
    etat.valeur = 0;
    etat.attendRelache = true;   // brûlée doigt posé : on attend qu'il se lève
    consigneCrepe(page, "sauter");
}


/* ---- 3. SAUTER ---- */
function majSauter(etat, page, tenu) {

    if (etat.attendRelache) {
        if (!tenu) etat.attendRelache = false;
        return;
    }

    if (tenu) {
        etat.valeur += CREPE.vitesseSauter * dt();
        if (etat.valeur >= 1) {
            etat.valeur = 1;
            lancerLeSaut(etat);
        }
        return;
    }

    if (etat.tenait && etat.valeur > 0.04) lancerLeSaut(etat);
}


function lancerLeSaut(etat) {
    const b = bandeCrepe("sauter");
    const f = etat.valeur;
    etat.sautType = f < b.debut ? "faible" : (f > b.fin ? "fort" : "parfait");
    etat.saut = CREPE.dureeSaut;
    if (typeof sonSynthe === "function") sonSynthe("tok", 0.55);
}


function terminerLeSaut(etat, page) {

    if (etat.sautType === "faible") {
        etat.resultat = "pliee";
        raterUnGeste(etat, page, "Pas assez d'élan, elle retombe pliée. Tiens plus longtemps.");
    } else if (etat.sautType === "fort") {
        etat.resultat = "froissee";
        raterUnGeste(etat, page, "Trop d'élan ! Le plafond, puis le carrelage. Lâche plus tôt.");
        if (typeof sonSynthe === "function") sonSynthe("terre", 0.5);
    } else {
        etat.resultat = "ronde";
        direDansLaPage(page, "Elle retombe à plat. Parfait.", 2.4, COULEUR_OR);
        if (typeof jouerSon === "function") jouerSon("revelation", { volume: 0.45 });
    }

    etat.phase = "fini";
    etat.fini = true;
    etat.depuis = time();
}


/* Un raté : du bruit, un liseré rouge, une phrase. Jamais un échec. */
function raterUnGeste(etat, page, phrase) {
    etat.rates++;
    etat.flash = 1;
    faireDuBruit(CREPE.bruitRate);
    direDansLaPage(page, phrase, 2.2, COULEUR_ACCENT_FONCE);
    if (typeof sonSynthe === "function") sonSynthe("grince", 0.45);
}


/* ============================================================
   LE PINCEAU DE L'ÉCRAN
   ============================================================
   Tout ce qui bouge est dessiné en « pixels de cuisine », arrondis
   sur les vrais pixels de l'écran : pas de trou entre deux pavés,
   et la même grille que les images peintes au chargement. */
function pinceauCuisine(g) {
    const v = g.vue;
    const s = Math.min(v.l / CUISINE.L, v.h / CUISINE.H);
    return {
        s: s,
        ox: Math.round(v.x + (v.l - CUISINE.L * s) / 2),
        oy: Math.round(v.y + (v.h - CUISINE.H * s) / 2),
        vue: v,
    };
}

function pavePx(P, x, y, l, h, c, a) {
    const x0 = Math.round(P.ox + x * P.s), y0 = Math.round(P.oy + y * P.s);
    const x1 = Math.round(P.ox + (x + l) * P.s), y1 = Math.round(P.oy + (y + h) * P.s);
    if (x1 <= x0 || y1 <= y0) return;
    drawRect({ pos: vec2(x0, y0), width: x1 - x0, height: y1 - y0, color: rgb(c[0], c[1], c[2]), opacity: a === undefined ? 1 : a });
}

/* Une ellipse pleine, ligne par ligne. « bord(angle) » déforme le
   contour (une pâte n'est jamais ronde) ; « coupe » ne garde que les
   lignes au-dessus d'un y (la crêpe pliée). */
function ovalePx(P, cx, cy, rx, ry, c, a, bord, coupe) {
    if (rx <= 0 || ry <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const n = Math.ceil(ry);
    for (let dy = -n; dy <= n; dy++) {
        const k = dy / ry;
        if (k <= -1 || k >= 1) continue;
        if (coupe !== undefined && dy > coupe) break;
        const w = rx * Math.sqrt(1 - k * k);
        let gauche = w, droite = w;
        if (bord) {
            const t = Math.asin(k);
            droite = w * bord(t);
            gauche = w * bord(Math.PI - t);
        }
        const xa = Math.round(cx - gauche), xb = Math.round(cx + droite) + 1;
        pavePx(P, xa, cy + dy, xb - xa, 1, c, a);
    }
}

function melangeRGB(a, b, k) {
    return [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * k); });
}


/* La couleur d'une pâte qui cuit, de crue à carbonisée. La jauge du
   bas utilise EXACTEMENT ces couleurs : ce qu'on lit dessous, on le
   voit au bord de la crêpe. */
const TEINTES_CUISSON = [
    [0.00, [238, 226, 188]],
    [0.30, [240, 216, 160]],
    [0.50, [228, 178, 96]],
    [0.64, [212, 150, 68]],
    [0.80, [156, 98, 46]],
    [1.00, [64, 42, 26]],
];

function couleurCuisson(d) {
    d = Math.max(0, Math.min(1, d));
    for (let i = 1; i < TEINTES_CUISSON.length; i++) {
        const a = TEINTES_CUISSON[i - 1], b = TEINTES_CUISSON[i];
        if (d <= b[0]) return melangeRGB(a[1], b[1], (d - a[0]) / (b[0] - a[0]));
    }
    return TEINTES_CUISSON[TEINTES_CUISSON.length - 1][1];
}


// Le contour irrégulier d'une pâte : une table fixe, lissée.
const BORD_PATE = (function () {
    let graine = 8102026;
    const brut = [];
    for (let i = 0; i < 24; i++) {
        graine = (graine * 16807) % 2147483647;
        brut.push(graine / 2147483647);
    }
    return brut.map(function (v, i) {
        return (v + brut[(i + 1) % 24] + brut[(i + 23) % 24]) / 3;
    });
})();

function bordDePate(ampleur) {
    return function (angle) {
        const u = ((angle / (Math.PI * 2)) % 1 + 1) % 1 * BORD_PATE.length;
        const i = Math.floor(u), k = u - i;
        const v = BORD_PATE[i] * (1 - k) + BORD_PATE[(i + 1) % BORD_PATE.length] * k;
        return 1 + (v - 0.5) * ampleur;
    };
}

// Les bulles qui crèvent à la surface : des places fixes, et chacune
// apparaît à son tour quand la cuisson avance.
const BULLES_CREPE = (function () {
    let graine = 20261208;
    const alea = function () { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
    const l = [];
    for (let i = 0; i < 46; i++) {
        l.push({ r: 0.12 + alea() * 0.72, a: alea() * Math.PI * 2, seuil: 0.10 + alea() * 0.42 });
    }
    return l;
})();


/* ============================================================
   DESSINER
   ============================================================ */
function dessinerLaCrepe(g, etat) {

    const P = pinceauCuisine(g);
    const C = COUL_CUISINE;

    dessinerLaCuisineAutour(P);

    drawSprite({ sprite: "crepe_plaque", pos: vec2(P.ox, P.oy), width: CUISINE.L * P.s, height: CUISINE.H * P.s });

    // La chaleur du foyer, qui respire.
    const p = CUISINE.poele;
    const souffle = 0.75 + Math.sin(time() * 2.1) * 0.25;
    ovalePx(P, p.x, p.y + 3, p.rx + 12, p.ry + 10, [255, 90, 40], 0.05 * souffle);
    ovalePx(P, p.x, p.y + 3, p.rx + 8, p.ry + 7, [255, 90, 40], 0.06 * souffle);

    if (etat.deborde) dessinerLeDebordement(P);

    // L'assiette AVANT la crêpe : à la fin, la crêpe glisse dessus.
    dessinerLAssiette(P, etat);

    // La poêle s'enfonce un peu quand on prend l'élan, et remonte d'un
    // coup au lancer.
    let dx = 0, dy = 0;
    if (etat.phase === "sauter" && etat.saut <= 0) { dx = etat.valeur * 3; dy = etat.valeur * 4; }
    if (etat.saut > 0) {
        const t = 1 - etat.saut / CREPE.dureeSaut;
        if (t < 0.18) dy = -6 * (1 - t / 0.18);
    }
    dx = Math.round(dx); dy = Math.round(dy);

    // La poêle dessinée, calée pour que son fond tombe sous CUISINE.fond.
    const im = CUISINE.image;
    ovalePx(P, p.x + 3 + dx, p.y + 5 + dy, p.rx, p.ry - 2, [0, 0, 0], 0.4);
    drawSprite({
        sprite: "cuisine_hd", frame: CASE_CUISINE.poele,
        pos: vec2(P.ox + (im.x + dx) * P.s, P.oy + (im.y + dy) * P.s),
        width: im.cote * P.s, height: im.cote * P.s,
    });

    dessinerLaPateOuLaCrepe(P, etat, dx, dy);

    // La patte de Rosy sur le manche, pendant tout le jeu.
    const m = CUISINE.manche;
    poserPatteDeRosy(P, m.x1 - 4 + dx, m.y1 - 3 + dy);

    if (etat.phase === "verser") dessinerLaLouche(P, etat);

    dessinerLaVapeur(P, etat, dx, dy);

    if (etat.phase === "verser") dessinerLaJauge(P, etat.valeur, bandeCrepe("verser"), false);
    if (etat.phase === "dorer") dessinerLaJauge(P, etat.cuisson, bandeCrepe("dorer"), true);
    if (etat.phase === "sauter" && etat.saut <= 0) dessinerLaJauge(P, etat.valeur, bandeCrepe("sauter"), false);

    dessinerLeGeste(P, etat);

    dessinerLeCadreDeNuit(P, etat);
}


/* Le geste à faire, en gros, juste au-dessus de la barre. Evan :
   « explique qu'il faut maintenir ». Il change dès qu'on appuie. */
function dessinerLeGeste(P, etat) {

    if (etat.saut > 0 || etat.fini) return;

    const appuie = etat.tenait && !etat.attendRelache && (etat.phase === "dorer" ? etat.cuisson > 0 : etat.valeur > 0);
    let texte = "";
    if (etat.phase === "verser") texte = appuie ? "...et lâche dans le doré !" : "MAINTIENS appuyé pour verser";
    else if (etat.phase === "dorer") texte = appuie ? "...et lâche dans le doré !" : "MAINTIENS appuyé pour cuire";
    else if (etat.phase === "sauter") texte = appuie ? "...et lâche dans le doré !" : "MAINTIENS appuyé pour l'élan";
    if (!texte) return;

    const taille = Math.max(12, Math.round(6 * P.s));
    const ft = formatText({
        text: texte, size: taille, anchor: "center",
        pos: vec2(P.ox + 100 * P.s, P.oy + 132 * P.s),
        color: appuie ? rgb(...COUL_CUISINE.or) : rgb(250, 244, 232),
        opacity: appuie ? 1 : 0.8 + Math.sin(time() * 5) * 0.2,
    });
    drawRect({
        pos: vec2(P.ox + 100 * P.s, P.oy + 132 * P.s),
        width: ft.width + taille * 1.2, height: ft.height + taille * 0.5,
        anchor: "center", radius: taille * 0.4,
        color: rgb(16, 14, 22), opacity: 0.78,
    });
    drawFormattedText(ft);
}


/* Le dosseret, le plan de travail et le meuble, sur TOUTE la vue :
   le tableau est au milieu, la cuisine continue autour. */
function dessinerLaCuisineAutour(P) {

    const C = COUL_CUISINE;
    const v = P.vue;
    const u0 = Math.floor((v.x - P.ox) / P.s) - 1;
    const u1 = Math.ceil((v.x + v.l - P.ox) / P.s) + 1;
    const h0 = Math.floor((v.y - P.oy) / P.s) - 1;
    const h1 = Math.ceil((v.y + v.h - P.oy) / P.s) + 1;
    const L = u1 - u0;

    // le dosseret : des carreaux de 12 x 10, joints décalés d'un rang
    // sur l'autre
    pavePx(P, u0, h0, L, CUISINE.dosseret - h0, C.carreau);
    for (let y = CUISINE.dosseret - 10; y > h0 - 10; y -= 10) {
        pavePx(P, u0, y, L, 1, C.joint);
        const decale = (Math.round(y / 10) % 2 === 0) ? 0 : 6;
        for (let x = Math.floor(u0 / 12) * 12 + decale; x < u1; x += 12) {
            pavePx(P, x, y, 1, 10, C.joint);
        }
    }

    // le plan de travail, puis son chant, puis le meuble
    pavePx(P, u0, CUISINE.dosseret, L, 2, C.chant);
    pavePx(P, u0, CUISINE.dosseret + 2, L, CUISINE.bordPlan - CUISINE.dosseret - 2, C.plan);
    pavePx(P, u0, CUISINE.bordPlan, L, 1, C.planClair);
    pavePx(P, u0, CUISINE.bordPlan + 1, L, 8, C.chant);
    pavePx(P, u0, CUISINE.bordPlan + 9, L, Math.max(0, h1 - CUISINE.bordPlan - 9), C.meuble);
    pavePx(P, u0, CUISINE.bordPlan + 9, L, 1, C.meubleJoint);
    for (let x = Math.floor(u0 / 64) * 64 + 40; x < u1; x += 64) {
        pavePx(P, x, CUISINE.bordPlan + 10, 1, Math.max(0, h1 - CUISINE.bordPlan - 10), C.meubleJoint);
        pavePx(P, x - 6, CUISINE.bordPlan + 18, 3, 1, [120, 116, 130]);   // une poignée
        pavePx(P, x + 4, CUISINE.bordPlan + 18, 3, 1, [120, 116, 130]);
    }
}


function poserPatteDeRosy(P, x, y) {
    drawSprite({ sprite: "patte_de_rosy", pos: vec2(Math.round(P.ox + (x - 7) * P.s), Math.round(P.oy + (y - 7) * P.s)), width: 15 * P.s, height: 15 * P.s });
}


function dessinerLaLouche(P, etat) {
    const coule = etat.tenait && etat.valeur > 0 && etat.valeur < 1;
    const L = CUISINE.louche;
    drawSprite({
        sprite: coule ? "crepe_louche_penchee" : "crepe_louche",
        pos: vec2(P.ox + L.x * P.s, P.oy + L.y * P.s),
        width: 64 * P.s, height: 48 * P.s,
    });
    poserPatteDeRosy(P, L.x + 6, L.y + 6);

    if (!coule) return;

    // Le filet de pâte, qui ondule un peu.
    const b = CUISINE.bec;
    const f = CUISINE.fond;
    for (let y = b.y + 3; y < f.y; y++) {
        const x = b.x + Math.round(Math.sin(time() * 9 + y * 0.35) * 0.7);
        pavePx(P, x - 1, y, 3, 1, COUL_CUISINE.pate);
        pavePx(P, x - 1, y, 1, 1, COUL_CUISINE.pateClaire);
    }
}


/* La pâte qui s'étale (phase 1), puis la crêpe qui cuit, saute et
   retombe. */
function dessinerLaPateOuLaCrepe(P, etat, dx, dy) {

    const f = CUISINE.fond;
    const C = COUL_CUISINE;
    const rapport = f.ry / f.rx;
    const cx = f.x + dx, cy = f.y + dy;

    // ---- 1. la pâte qui s'étale, et le cercle à viser ----
    if (etat.phase === "verser") {
        const b = bandeCrepe("verser");
        const r1 = b.debut * f.rx, r2 = b.fin * f.rx;

        const r = etat.valeur * f.rx;
        if (r > 0.5) {
            const bord = bordDePate(0.10);
            ovalePx(P, cx, cy + 1, r, r * rapport, C.pateOmbre, 1, bord);
            ovalePx(P, cx, cy, r, r * rapport, C.pate, 1, bord);
            ovalePx(P, cx - r * 0.2, cy - r * rapport * 0.25, r * 0.45, r * 0.45 * rapport, C.pateClaire, 0.6);
        }

        // Le cercle à viser, PAR-DESSUS la pâte : on la voit arriver
        // dedans. Il s'allume quand elle y est.
        const dedans = etat.valeur >= b.debut && etat.valeur <= b.fin;
        const vif = dedans ? 0.75 + Math.sin(time() * 14) * 0.25 : 1;
        anneauPx(P, cx, cy, r1, r2, rapport, C.or, dedans ? 0.34 : 0.2);
        anneauPointille(P, cx, cy, r1, rapport, [255, 220, 130], vif);
        anneauPointille(P, cx, cy, r2, rapport, [255, 220, 130], vif);
        return;
    }

    // ---- la crêpe : sa taille, sa forme ----
    const taille = Math.max(0.3, Math.min(1, etat.versee)) * f.rx * 0.98;
    const ampleur = etat.versee < bandeCrepe("verser").debut ? 0.22 : 0.10;
    const bord = bordDePate(ampleur);

    let x = cx, y = cy, rx = taille, ry = taille * rapport;
    let face = "dessus";        // "dessus" = la face qui cuisait en haut
    let coupe;                  // la crêpe pliée n'a plus que sa moitié haute

    // La petite secousse du décollage.
    if (etat.decolle > 0) x += Math.round(Math.sin(time() * 60) * 1.2);

    // Le vol.
    if (etat.saut > 0) {
        const t = 1 - etat.saut / CREPE.dureeSaut;
        const hauteur = etat.sautType === "fort" ? 190 : (etat.sautType === "faible" ? 14 : 36);
        const demiTours = etat.sautType === "fort" ? 2.5 : (etat.sautType === "faible" ? 0.5 : 1);
        const monte = 4 * hauteur * t * (1 - t);
        const c = Math.cos(Math.PI * demiTours * t);

        // l'ombre sur la poêle, qui rapetisse quand elle monte
        const k = Math.max(0.3, 1 - monte / 60);
        ovalePx(P, cx, cy, rx * k, ry * k, [0, 0, 0], 0.4 * k);

        y = cy - Math.round(etat.sautType === "fort" && t > 0.5 ? 400 : monte);
        const grossit = 1 + Math.min(0.35, monte / 120);
        rx *= grossit;
        ry = Math.max(1, ry * grossit * Math.abs(c));
        face = c >= 0 ? "dessus" : "dessous";
    } else if (etat.resultat) {
        // Elle est retombée.
        face = "dessous";
        if (etat.resultat === "pliee") { coupe = 0; }
        if (etat.resultat === "froissee") { rx *= 0.8; ry *= 0.72; }

        // À la fin, elle glisse sur l'assiette.
        const t = Math.max(0, Math.min(1, (time() - etat.depuis - 0.9) / 0.6));
        if (t > 0) {
            const a = CUISINE.assiette;
            const e = t * t * (3 - 2 * t);
            x = Math.round(cx + (a.x - cx) * e);
            y = Math.round(cy + (a.y - cy) * e) - Math.round(Math.sin(e * Math.PI) * 8);
            const vers = 15 / Math.max(rx, 1);
            rx *= 1 + (vers - 1) * e;
            ry *= 1 + (vers - 1) * e;
        }
    }

    if (y < -40) return;

    // ---- les couleurs de chaque face ----
    const d = etat.phase === "dorer" ? etat.cuisson : etat.cuite;
    let fond, bordure;
    if (face === "dessus") {
        fond = couleurCuisson(Math.min(0.32, d * 0.6));    // le dessus prend, il ne dore pas
        bordure = couleurCuisson(d);                       // le bord, lui, dore
    } else {
        fond = couleurCuisson(d * 0.92);
        bordure = couleurCuisson(Math.min(1, d + 0.08));
    }

    // l'épaisseur (trop de pâte = une tranche plus haute)
    const epais = etat.versee > bandeCrepe("verser").fin ? 2 : 1;
    ovalePx(P, x, y + epais, rx, ry, melangeRGB(bordure, [0, 0, 0], 0.35), 1, bord, coupe);
    ovalePx(P, x, y, rx, ry, bordure, 1, bord, coupe);
    if (rx > 3 && ry > 2) ovalePx(P, x, y, rx - 2, Math.max(1, ry - 1.5), fond, 1, bord, coupe);

    // La face du dessous est dentelée de brun : c'est elle qu'on veut voir.
    if (face === "dessous" && ry > 4) {
        BULLES_CREPE.forEach(function (b, i) {
            if (i % 2) return;
            const bx = x + Math.cos(b.a) * b.r * rx * 0.9;
            const by = y + Math.sin(b.a) * b.r * ry * 0.9;
            if (coupe !== undefined && by - y > coupe) return;
            pavePx(P, Math.round(bx), Math.round(by), 2, 1, melangeRGB(fond, [90, 50, 20], 0.35));
        });
    }

    // Les bulles qui crèvent pendant la cuisson.
    if (face === "dessus" && etat.phase === "dorer" && ry > 4) {
        BULLES_CREPE.forEach(function (b) {
            if (d < b.seuil) return;
            const bx = Math.round(x + Math.cos(b.a) * b.r * rx);
            const by = Math.round(y + Math.sin(b.a) * b.r * ry);
            pavePx(P, bx, by, 1, 1, melangeRGB(fond, [120, 90, 50], 0.45));
            pavePx(P, bx - 1, by - 1, 1, 1, melangeRGB(fond, [255, 255, 255], 0.4));
        });
    }

    // La déchirure : un accroc qui reste.
    if (etat.dechiree && ry > 4 && coupe === undefined) {
        for (let i = 0; i < 14; i++) {
            const tx = Math.round(x - rx * 0.5 + i * rx * 0.05);
            const ty = Math.round(y - ry * 0.1 + ((i % 3) - 1) * 1.2 + i * ry * 0.03);
            pavePx(P, tx, ty, 2, 1, C.fondPoele);
        }
    }

    // La pliure.
    if (coupe !== undefined) {
        pavePx(P, Math.round(x - rx * 0.95), y, Math.round(rx * 1.9), 1, melangeRGB(bordure, [0, 0, 0], 0.3));
    }

    // Parfaite : deux éclats sur l'assiette.
    if (etat.resultat === "ronde" && time() - etat.depuis > 1.5) {
        etincelleCuisine(P, x - rx - 2, y - ry - 3, 0);
        etincelleCuisine(P, x + rx + 1, y - 2, 1.7);
    }
}


// Un anneau plein entre deux rayons : la zone où la pâte doit
// s'arrêter. Seulement l'anneau — le fond de la poêle reste visible.
function anneauPx(P, cx, cy, r1, r2, rapport, c, a) {
    cx = Math.round(cx); cy = Math.round(cy);
    const ry1 = r1 * rapport, ry2 = r2 * rapport;
    for (let dy = -Math.ceil(ry2); dy <= Math.ceil(ry2); dy++) {
        const k2 = dy / ry2;
        if (k2 <= -1 || k2 >= 1) continue;
        const w2 = Math.round(r2 * Math.sqrt(1 - k2 * k2));
        const k1 = dy / ry1;
        const w1 = Math.abs(k1) < 1 ? Math.round(r1 * Math.sqrt(1 - k1 * k1)) : 0;
        if (w1 === 0) { pavePx(P, cx - w2, cy + dy, 2 * w2 + 1, 1, c, a); continue; }
        pavePx(P, cx - w2, cy + dy, w2 - w1, 1, c, a);
        pavePx(P, cx + w1 + 1, cy + dy, w2 - w1, 1, c, a);
    }
}


function anneauPointille(P, cx, cy, r, rapport, c, a) {
    const n = Math.max(16, Math.round(r * 2.2));
    for (let i = 0; i < n; i++) {
        if (Math.floor(i / 3) % 2) continue;
        const t = i / n * Math.PI * 2 + time() * 0.4;
        const x = Math.round(cx + Math.cos(t) * r), y = Math.round(cy + Math.sin(t) * r * rapport);
        pavePx(P, x, y + 1, 1, 1, [60, 40, 10], 0.5 * (a === undefined ? 1 : a));
        pavePx(P, x, y, 1, 1, c, a === undefined ? 1 : a);
    }
}


function etincelleCuisine(P, x, y, decalage) {
    const k = (Math.sin(time() * 3 + decalage) + 1) / 2;
    if (k < 0.4) return;
    const a = (k - 0.4) / 0.6;
    x = Math.round(x); y = Math.round(y);
    pavePx(P, x - 2, y, 5, 1, [255, 248, 220], a);
    pavePx(P, x, y - 2, 1, 5, [255, 248, 220], a);
}


/* L'assiette de Klara : blanche, une myrtille peinte au milieu. */
function dessinerLAssiette(P, etat) {
    // L'assiette blanche à la myrtille, celle de la planche.
    const a = CUISINE.assiette;
    const demi = a.cote / 2;
    ovalePx(P, a.x + 2, a.y + 3, 22, 17, [0, 0, 0], 0.3);
    drawSprite({
        sprite: "cuisine_hd", frame: CASE_CUISINE.assiette,
        pos: vec2(P.ox + (a.x - demi) * P.s, P.oy + (a.y - demi) * P.s),
        width: a.cote * P.s, height: a.cote * P.s,
    });
}


function dessinerLeDebordement(P) {
    const p = CUISINE.poele;
    const bord = bordDePate(0.35);
    ovalePx(P, p.x - 34, p.y + 30, 11, 4, [86, 54, 30], 1, bord);
    ovalePx(P, p.x - 34, p.y + 29, 9, 3, [128, 84, 44], 1, bord);
    ovalePx(P, p.x - 24, p.y + 33, 4, 2, [110, 70, 38]);
}


/* La vapeur quand ça cuit, la fumée quand ça brûle. */
function dessinerLaVapeur(P, etat, dx, dy) {
    const f = CUISINE.fond;
    let vapeur = 0, fumee = 0;
    if (etat.phase === "verser") vapeur = Math.min(1, etat.valeur * 2) * 0.5;
    else if (!etat.resultat) {
        const d = etat.phase === "dorer" ? etat.cuisson : etat.cuite;
        vapeur = 0.4 + d * 0.6;
        fumee = Math.max(0, (d - 0.78) / 0.22);
    } else vapeur = 0.3;
    if (etat.deborde) fumee = Math.max(fumee, 0.4);

    for (let i = 0; i < 9; i++) {
        const t = (time() * 0.55 + i / 9) % 1;
        const x = f.x + dx + Math.round(Math.sin(i * 2.3 + time() * 1.1) * f.rx * 0.55);
        const y = f.y + dy - Math.round(t * 46);
        const a = (1 - t) * t * 4;
        if (vapeur > 0) pavePx(P, x, y, 1, 3, [232, 234, 244], a * 0.32 * vapeur);
        if (fumee > 0 && i % 2 === 0) pavePx(P, x - 1, y - 4, 3, 3, [64, 62, 70], a * 0.55 * fumee);
    }
}


/* La jauge du bas, sur le chant du plan de travail. En cuisson, elle
   a les couleurs de la pâte ; pour le saut, elle se remplit. Dans les
   deux cas, la bande dorée est encadrée. */
function dessinerLaJauge(P, valeur, bande, cuisson) {
    const J = CUISINE.jauge;
    const C = COUL_CUISINE;
    pavePx(P, J.x - 1, J.y - 1, J.l + 2, J.h + 2, [20, 18, 26]);
    for (let i = 0; i < J.l; i++) {
        const k = i / J.l;
        let c;
        if (cuisson) c = couleurCuisson(k);
        else c = k <= valeur ? (k >= bande.debut && k <= bande.fin ? C.or : [214, 206, 222]) : [54, 52, 64];
        pavePx(P, J.x + i, J.y, 1, J.h, c);
    }
    // la bande à viser : elle s'allume quand le repère y est
    const dedans = valeur >= bande.debut && valeur <= bande.fin;
    const xa = J.x + Math.round(bande.debut * J.l), xb = J.x + Math.round(bande.fin * J.l);
    if (dedans) pavePx(P, xa - 2, J.y - 5, xb - xa + 4, J.h + 9, C.or, 0.35 + Math.sin(time() * 14) * 0.15);
    pavePx(P, xa - 1, J.y - 3, xb - xa + 2, 1, C.or);
    pavePx(P, xa - 1, J.y - 3, 1, J.h + 5, C.or);
    pavePx(P, xb, J.y - 3, 1, J.h + 5, C.or);
    // le repère
    const xm = J.x + Math.round(Math.max(0, Math.min(1, valeur)) * J.l);
    pavePx(P, xm - 1, J.y - 2, 3, J.h + 4, dedans ? C.or : [255, 255, 255]);
    pavePx(P, xm, J.y - 1, 1, J.h + 2, [30, 28, 38]);
}


/* La nuit sur les bords de la vue, et le liseré rouge d'un raté. */
function dessinerLeCadreDeNuit(P, etat) {
    const v = P.vue;
    const e = Math.max(6, Math.round(Math.min(v.l, v.h) * 0.02));
    for (let i = 0; i < 6; i++) {
        const a = 0.09 * (1 - i / 6);
        const k = i * e;
        drawRect({ pos: vec2(v.x, v.y + k), width: v.l, height: e, color: rgb(10, 10, 22), opacity: a });
        drawRect({ pos: vec2(v.x, v.y + v.h - k - e), width: v.l, height: e, color: rgb(10, 10, 22), opacity: a });
        drawRect({ pos: vec2(v.x + k, v.y), width: e, height: v.h, color: rgb(10, 10, 22), opacity: a });
        drawRect({ pos: vec2(v.x + v.l - k - e, v.y), width: e, height: v.h, color: rgb(10, 10, 22), opacity: a });
    }
    if (etat.flash > 0) {
        const r = rgb(226, 90, 80);
        const a = etat.flash * 0.6;
        drawRect({ pos: vec2(v.x, v.y), width: v.l, height: e, color: r, opacity: a });
        drawRect({ pos: vec2(v.x, v.y + v.h - e), width: v.l, height: e, color: r, opacity: a });
        drawRect({ pos: vec2(v.x, v.y), width: e, height: v.h, color: r, opacity: a });
        drawRect({ pos: vec2(v.x + v.l - e, v.y), width: e, height: v.h, color: r, opacity: a });
    }
}
