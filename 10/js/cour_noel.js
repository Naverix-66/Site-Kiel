/* ============================================================
   LA COUR SOUS LA NEIGE — chapitre 3, au milieu
   ============================================================
   Bob est descendu au bout de la guirlande. Derrière la cour, il y a
   une butte ; tout en haut, un sapin tordu avec un mot (« Zu
   verschenken » : à donner) et, à la place de l'étoile, la mouette
   d'octobre.

     marche    Bob traverse la cour (gauche, droite, rien d'autre)
     butte     il monte, à pied, la pente qu'il va redescendre : ce
               sont les mêmes obstacles, dans l'autre sens. C'est ce
               qui rend la descente en luge crédible.
     luge      le sapin est lourd, mais ça descend (jeu_luge.js)
     montee    Samsam les remonte, et la guirlande s'arrête devant
               une fenêtre
     voisin    Bernard. C'était lui, la silhouette du chapitre 2.

   Les repères sont ceux de cour.js, comme à l'acte IV.
   ============================================================ */


const COUR_NOEL = {
    fil: { x: 65, haut: 116 },           // la guirlande, depuis la fenêtre de Klara
    sortie: 486,                         // au bout de la cour, la butte commence
    voisin: { x: 141, appui: 115 },      // = TEMOIN (jeu_envol.js)
    hauteurVoisin: 119,                  // les pieds de Bob, face à Bernard
};

const courNoel = {};


scene("cour_noel", function () {

    oublierLeDialogue();
    charger();
    preparerLesSons();
    son.fenetreFermee = true;            // pas de courant d'air : c'est Noël
    inventaire.aDroite = true;           // la fenêtre de Klara est à gauche
    creerObjectif();
    preparerInventaire();
    creerJoystick();

    Object.assign(courNoel, {
        etat: "attente", t0: time(), k: 0, cadre: null, noir: 0,
        bob: { x: 78, y: COUR.sol, vers: 1, marche: false },
        traces: [], derniereTrace: 78,
        oiseau: { x: COUR.nid.x, y: COUR.nid.y + 12, visible: false },
        voisin: 0, prochainPas: 0,
    });

    onUpdate(function () {
        musiqueDeNoel("noel_neige");
        if (courNoel.etat === "marche" && !dialogueEnCours() && !jeuEnCours()) marcherDansLaNeige();
        else courNoel.bob.marche = false;
        if (courNoel.etat === "montee") majLaMontee();
        if (courNoel.etat === "voisin" || courNoel.etat === "montee") {
            courNoel.k = Math.min(1, courNoel.k + dt() / 2.2);
        }
        cadrerLaCourNoel();
    });

    onDraw(dessinerLaCourNoel);

    // Rechargée après la luge : on reprend à la remontée.
    if (saitQue("c3_luge")) {
        commencerLaMontee();
        return;
    }
    if (saitQue("c3_cour")) {
        courNoel.etat = "marche";
        rafraichirObjectif();
        return;
    }
    lancerDialogue([
        { texte: "La neige lui arrive aux genoux. Elle craque comme du sucre." },
        { qui: "bob", texte: "D'accord." },
        { qui: "bob", texte: "C'est froid." },
    ], function () {
        noter("c3_cour");
        courNoel.etat = "marche";
        rafraichirObjectif();
    });
});


// Pour tester la descente toute seule (?luge).
scene("luge_seule", function () {
    charger();
    preparerLesSons();
    onUpdate(function () { musiqueDeNoel("noel_neige"); });
    jeuDeLaLuge(function (pommes) {
        memoire.drapeaux.c3_pommes = pommes;
        noter("c3_luge");
        go("cour_noel");
    });
});


function marcherDansLaNeige() {

    const b = courNoel.bob;
    const d = lireDirection().x;
    b.marche = Math.abs(d) > 0.15;
    if (!b.marche) return;

    b.vers = d > 0 ? 1 : -1;
    b.x = Math.max(COUR.marche.gauche, Math.min(COUR_NOEL.sortie, b.x + d * 92 * dt()));

    if (Math.abs(b.x - courNoel.derniereTrace) > 8) {
        courNoel.derniereTrace = b.x;
        courNoel.traces.push({ x: b.x, haut: courNoel.traces.length % 2 });
    }
    if (time() > courNoel.prochainPas) {
        courNoel.prochainPas = time() + 0.3;
        jouerSon("pas", { vitesse: 0.7 + Math.random() * 0.15 });
    }
    if (b.x >= COUR_NOEL.sortie) {
        courNoel.etat = "sort";
        noter("c3_butte");
        fondreAuNoir(function () { go("butte"); });
    }
}


/* ============================================================
   LA BUTTE
   ============================================================
   Le décor de la luge (dessinerLaLuge), mais à pied et dans l'autre
   sens. x est la distance depuis le sapin : elle DIMINUE en montant.
   ============================================================ */
const BUTTE = {
    depart: 1980, arret: 118,
    sapin: 46,                           // où il est planté
    echelle: 0.92, pas: 132,
};

const butte = {};

scene("butte", function () {

    oublierLeDialogue();
    charger();
    preparerLesSons();
    son.fenetreFermee = true;
    inventaire.aDroite = true;
    creerObjectif();
    preparerInventaire();
    creerJoystick();

    Object.assign(butte, {
        montee: true, x: BUTTE.depart, y: 0, vers: 1, marche: false, etat: "marche", noir: 1, versNoir: 0,
        obstacles: LUGE.obstacles.map(function (o) { return { x: o[0], type: o[1], casse: 0 }; }),
        pommes: [], neige: [], traces: [], secousse: 0, prochainPas: 0,
        oiseau: { frame: ANIMS_MOUETTE.posee, depuis: 0 },
    });

    onUpdate(function () {
        setCamScale(1);
        setCamPos(width() / 2, height() / 2);
        musiqueDeNoel("noel_neige");
        butte.noir += (butte.versNoir - butte.noir) * Math.min(1, dt() * 5);
        butte.marche = false;
        if (butte.etat === "marche" && !dialogueEnCours()) monterLaButte();
    });

    onDraw(function () {
        if (jeuEnCours()) return;        // la luge dessine par-dessus
        dessinerLaLuge(butte);
        if (butte.noir > 0.01) drawRect({ pos: vec2(0, 0), width: width(), height: height(), color: rgb(12, 12, 26), opacity: Math.min(1, butte.noir) });
    });

    rafraichirObjectif();
});


function monterLaButte() {

    const d = lireDirection().x;
    if (Math.abs(d) < 0.15) return;
    butte.marche = true;
    butte.vers = d > 0 ? 1 : -1;
    butte.x = Math.max(BUTTE.arret, Math.min(BUTTE.depart + 60, butte.x - d * BUTTE.pas * dt()));

    const derniere = butte.traces[butte.traces.length - 1];
    if (derniere === undefined || Math.abs(derniere - butte.x) > 9) butte.traces.push(butte.x);
    if (time() > butte.prochainPas) {
        butte.prochainPas = time() + 0.3;
        jouerSon("pas", { vitesse: 0.7 + Math.random() * 0.15 });
    }
    if (butte.x <= BUTTE.arret) rencontrerLaMouette();
}


// Ce que la montée ajoute au décor : le sapin, la mouette, Bob à pied.
function dessinerLaMontee(etat, X, Y, s) {

    etat.traces.forEach(function (x, i) {
        drawEllipse({ pos: vec2(X(x), Y(solDeLuge(x)) + (2 + (i % 2) * 3) * s), radiusX: 3 * s, radiusY: 1.3 * s, color: rgb(140, 156, 200) });
    });

    const g = BUTTE.echelle, sx = X(BUTTE.sapin), sy = Y(solDeLuge(BUTTE.sapin)) + 4 * s;
    if (sx < width() + 90 * s) {
        drawEllipse({ pos: vec2(sx, sy), radiusX: 34 * s, radiusY: 5 * s, color: rgb(70, 84, 128), opacity: 0.4 });
        drawSprite({ sprite: "sapin_neige", pos: vec2(sx, sy), anchor: "bot", width: SAPIN.L * g * s, height: SAPIN.H * g * s });
        // le mot
        drawRect({ pos: vec2(sx - 31 * s, sy - 44 * s), width: 17 * s, height: 11 * s, color: rgb(250, 244, 228), angle: -6 });
        [0, 4].forEach(function (d) { drawRect({ pos: vec2(sx - 28 * s, sy + (d - 41) * s), width: 11 * s, height: s, color: rgb(120, 90, 80), angle: -6 }); });

        // La mouette a les pattes DANS la pointe, pas au-dessus : la
        // planche garde quelques pixels vides sous ses pieds.
        const o = etat.oiseau;
        const k = o.depuis ? (time() - o.depuis) / 2.4 : 0;
        if (k < 1) {
            const px = sx + (SAPIN.sommet.x - SAPIN.L / 2 + 2) * g * s;
            const py = sy - (SAPIN.H - SAPIN.sommet.y) * g * s + 5 * s;
            drawSprite({
                sprite: "mouette", frame: k > 0 ? 8 + Math.floor(time() * 10) % 4 : o.frame, flipX: true, anchor: "bot",
                pos: vec2(px - k * 330 * s, py - (k * 90 + Math.sin(Math.PI * k) * 34) * s),
                width: CASE_MOUETTE * s, height: CASE_MOUETTE * s,
            });
        }
    }

    const by = Y(solDeLuge(etat.x));
    drawEllipse({ pos: vec2(X(etat.x), by + 2 * s), radiusX: 13 * s, radiusY: 3.5 * s, color: rgb(60, 74, 120), opacity: 0.4 });
    drawSprite({
        sprite: "bob", frame: etat.marche ? 12 + Math.floor(time() * 8) % 4 : 2, flipX: etat.vers < 0, anchor: "bot",
        pos: vec2(X(etat.x), by + 3 * s), width: 56 * s, height: 56 * s,
    });
}


/* ============================================================
   LA MOUETTE — elles se connaissent, maintenant
   ============================================================ */
function rencontrerLaMouette() {

    const oiseau = butte.oiseau;
    butte.etat = "mouette";
    butte.vers = 1;
    objectif("");

    lancerDialogue([
        { texte: "Tout en haut de la butte, le sapin penche. Il lui manque une branche, à droite." },
        { texte: "Un mot pend à une aiguille : « Zu verschenken »." },
        { qui: "bob", texte: "Ça veut dire « à donner »." },
        { texte: "Tout en haut, la mouette ouvre un œil.", quand: function () { oiseau.frame = ANIMS_MOUETTE.jacasse; jouerSon("mouette", { volume: 0.5 }); } },
        { qui: "bob", texte: "Bonsoir." },
        { texte: "Elle le reconnaît. Elle ne se lève pas.", quand: function () { oiseau.frame = ANIMS_MOUETTE.posee; } },
        { qui: "bob", texte: "J'ai besoin de l'arbre. C'est pour Klara." },
        { texte: "Un long silence de mouette." },
        { qui: "bob", texte: "J'ai un biscuit." },
        { texte: "Elle se penche, et le prend du bout du bec. Sans pincer.", quand: function () { donnerObjet("biscuit"); oiseau.frame = ANIMS_MOUETTE.picore; } },
        { texte: "Puis elle laisse la place.", quand: function () { oiseau.depuis = time(); jouerSon("mouette", { volume: 0.4 }); } },
        { qui: "bob", texte: "Merci. Joyeux Noël." },
        { texte: "Le sapin est trop lourd pour lui. Mais la butte descend tout droit, jusqu'au mur de Klara." },
        { qui: "bob", texte: "Je l'attache, je m'assois dessus, et je freine avec les pieds." },
        { texte: "Bob n'a jamais freiné avec les pieds." },
    ], function () {
        butte.etat = "luge";
        butte.versNoir = 1;
        wait(0.8, function () {
            jeuDeLaLuge(function (pommes) {
                memoire.drapeaux.c3_pommes = pommes;
                noter("c3_luge");
                go("cour_noel");
            });
        });
    });
}


// Un noir d'une demi-seconde, puis la suite.
function fondreAuNoir(puis) {
    const t0 = time();
    courNoel.noir = 0.01;
    const b = onUpdate(function () {
        courNoel.noir = Math.min(1, (time() - t0) / 0.6);
        if (courNoel.noir >= 1) { b.cancel(); puis(); }
    });
}


/* ============================================================
   LA REMONTÉE
   ============================================================ */
function commencerLaMontee() {

    courNoel.etat = "pied";
    courNoel.bob.x = COUR_NOEL.fil.x + 4;
    courNoel.bob.y = COUR.sol;
    courNoel.traces = [];
    courNoel.oiseau.visible = true;      // elle est rentrée chez elle
    objectif("");

    lancerDialogue([
        { texte: "Bob a freiné avec la tête. Le sapin n'a rien." },
        { qui: "bob", texte: "On est arrivés." },
        { texte: "Il noue le ruban de Rosy autour du tronc, et la guirlande autour de lui." },
        { qui: "bluey", texte: "TOUT LE MONDE TIRE !! SURTOUT SAMSAM !!" },
        { texte: "La guirlande se tend. Bob décolle." },
    ], function () {
        courNoel.etat = "montee";
        courNoel.t0 = time();
    });
}


function majLaMontee() {
    const k = Math.min(1, (time() - courNoel.t0) / 5);
    const e = k * k * (3 - 2 * k);
    courNoel.bob.y = COUR.sol + (COUR_NOEL.hauteurVoisin - COUR.sol) * e;
    if (k > 0.55) courNoel.voisin = Math.min(1, courNoel.voisin + dt());
    if (k < 1) return;
    courNoel.etat = "voisin";
    parlerAuVoisin();
}


/* ============================================================
   BERNARD
   ============================================================ */
function parlerAuVoisin() {
    lancerDialogue([
        { texte: "Presque en haut, la guirlande s'arrête. Samsam reprend son souffle." },
        { texte: "À côté de Bob, il y a une fenêtre. Et dans la fenêtre, deux yeux ronds." },
        { qui: "bob", texte: "Bonsoir." },
        { qui: "bernard", texte: "Je regardais pas." },
        { qui: "bernard", texte: "Bon. Si. Un peu." },
        { qui: "bob", texte: "Moi, c'est Bob." },
        { qui: "bernard", texte: "Je sais. T'es l'ours qui descend les murs. Je suis un peu fan." },
        { qui: "bernard", texte: "Moi, c'est Bernard." },
        { qui: "bob", texte: "Tu as vu la mouette, en octobre ?" },
        { qui: "bernard", texte: "Oui. Quand elle a pris la lapine, j'ai aboyé. Enfin, j'ai fait « ouf ». Tout doucement." },
        { qui: "bob", texte: "Rosy est rentrée. Elle va bien." },
        { qui: "bernard", texte: "Ah, ouf. Celui-là, c'était du soulagement." },
        { qui: "bob", texte: "Viens chez nous." },
        { qui: "bernard", texte: "Oh. C'est gentil. Je veux pas m'incruster." },
        { qui: "bob", texte: "On est huit dans un studio. On s'incruste déjà tous." },
        { qui: "bernard", texte: "C'est que... le rebord est étroit. Et il fait noir. Et je suis un chien d'intérieur." },
        { qui: "bob", texte: "Alors on va te faire de la lumière. Quand tu la vois, tu viens." },
        { qui: "bernard", texte: "Ça marche. Je bouge pas. Je suis très fort pour ça." },
        { texte: "La guirlande repart vers le haut." },
    ], function () {
        noter("c3_rentre");
        noter("c3_samsam");
        donnerObjet("guirlande");
        donnerObjet("ruban");            // il est sur le sapin : Rosy le récupère
        fondreAuNoir(function () { go("appartement", "studio"); });
    });
}


/* ============================================================
   LA CAMÉRA ET LE DESSIN
   ============================================================ */
function cadrerLaCourNoel() {

    const c = cadrerLArene(COUR.L, COUR.H, courNoel.bob.x, 430, 62, 496);

    // Pendant la remontée, on se rapproche des deux fenêtres.
    const k = courNoel.k * courNoel.k * (3 - 2 * courNoel.k);
    if (k > 0) {
        const z = c.zoom * (1 + 1.15 * k);
        const viseY = Math.max(96, courNoel.bob.y - 26);
        c.x += (112 - c.x) * k;
        c.y += (viseY + (height() / 2 - c.libre / 2) / z - c.y) * k;
        c.zoom = z;
        c.demi = width() / (2 * z);
        c.demiH = height() / (2 * z);
        if (c.demi < COUR.L / 2) c.x = Math.max(c.demi, c.x);
        setCamScale(z);
    }
    courNoel.cadre = c;
    setCamPos(c.x, c.y);
}


function dessinerLaCourNoel() {

    const c = courNoel.cadre;
    if (!c) return;
    const P = { s: 1, ox: 0, oy: 0 };

    remplirAutourDeLArene(c, COUR.L, COUR.H, rgb(22, 26, 40), rgb(96, 110, 150), "cour_neige");
    drawSprite({ sprite: "cour_neige", pos: vec2(0, 0), width: COUR.L, height: COUR.H });

    // La fenêtre de Klara, et sa lumière sur la neige.
    const vie = 0.02 * Math.sin(time() * 1.3);
    drawRect({ pos: vec2(32, 71), width: 68, height: 45, color: rgb(255, 206, 128), opacity: 0.34 + vie });
    for (let i = 3; i >= 1; i--) drawEllipse({ pos: vec2(74, COUR.sol + 10), radiusX: 46 * i, radiusY: 9 * i, color: rgb(255, 206, 128), opacity: 0.05 });

    dessinerLeVoisin(P);

    // Les traces de Bob.
    courNoel.traces.forEach(function (t) {
        drawEllipse({ pos: vec2(t.x - 3, COUR.sol + 1 + t.haut * 3), radiusX: 3, radiusY: 1.3, color: rgb(120, 136, 180), opacity: 0.8 });
    });

    const b = courNoel.bob;
    const enLAir = courNoel.etat === "montee" || courNoel.etat === "voisin";
    const auPied = enLAir || courNoel.etat === "pied";

    // La guirlande qui pend, avec ses ampoules éteintes.
    const bout = enLAir ? b.y - 26 : COUR.sol - 12;
    drawLine({ p1: vec2(COUR_NOEL.fil.x, COUR_NOEL.fil.haut - 26), p2: vec2(COUR_NOEL.fil.x, bout), width: 1.4, color: rgb(30, 60, 44) });
    for (let y = COUR_NOEL.fil.haut - 18, i = 0; y < bout; y += 13, i++) {
        pavePx(P, COUR_NOEL.fil.x - 1 + (i % 2 ? 1 : -1), y, 3, 3, assombrir(COULEURS_GUIRLANDE[i % 5], 0.15));
    }

    // Le sapin, attaché sous Bob (avant, il est en haut de la butte).
    if (enLAir) {
        const balance = Math.sin(time() * 1.7) * 4;
        drawSprite({ sprite: "sapin_couche", pos: vec2(COUR_NOEL.fil.x, b.y - 8), anchor: "left", width: 112, height: 32, angle: 90 + balance });
        dessinerUneDeco(P, "ruban", COUR_NOEL.fil.x, b.y - 1, 12);
    } else if (auPied) {
        drawSprite({ sprite: "sapin_couche", pos: vec2(COUR_NOEL.fil.x + 70, COUR.sol - 12), anchor: "center", width: 112, height: 32, angle: -3 });
    }

    // Bob.
    let frame = 2;
    if (enLAir) frame = courNoel.etat === "voisin" ? 2 : 1;
    else if (auPied) frame = 0;
    else if (b.marche) frame = 12 + Math.floor(time() * 8) % 4;
    if (!enLAir) drawEllipse({ pos: vec2(b.x, b.y + 2), radiusX: 13, radiusY: 3.5, color: rgb(60, 74, 120), opacity: 0.4 });
    drawSprite({
        sprite: "bob", frame: frame, flipX: !enLAir && b.vers < 0,
        pos: vec2(enLAir ? COUR_NOEL.fil.x + 3 : b.x, b.y + 3), width: 56, height: 56, anchor: "bot",
        angle: enLAir ? Math.sin(time() * 1.7) * 3 : 0,
    });

    // La mouette.
    const o = courNoel.oiseau;
    if (o.visible) drawSprite({
        sprite: "mouette", frame: ANIMS_MOUETTE.posee, flipX: true,
        pos: vec2(o.x, o.y + 4), width: CASE_MOUETTE, height: CASE_MOUETTE, anchor: "bot",
    });

    neigerSur({ x: c.x - c.demi, y: c.y - c.demiH, l: c.demi * 2, h: c.demiH * 2 }, 150, 1.6, 26, 0.9, 5);

    if (courNoel.noir > 0) {
        drawRect({ pos: vec2(c.x - c.demi - 4, c.y - c.demiH - 4), width: c.demi * 2 + 8, height: c.demiH * 2 + 8, color: rgb(12, 12, 26), opacity: courNoel.noir });
    }
}


// Bernard derrière sa vitre : d'abord deux yeux, puis lui.
function dessinerLeVoisin(P) {
    const v = courNoel.voisin;
    if (v <= 0) return;
    const f = TEMOIN.fenetre;
    pavePx(P, f.x, f.y, f.l, f.h, [58, 62, 104], 0.75 * v);
    const cote = 34;
    drawSprite({
        sprite: "bernard", frame: 0, pos: vec2(COUR_NOEL.voisin.x, COUR_NOEL.voisin.appui + 1), anchor: "bot",
        width: cote, height: cote, opacity: v,
    });
    // le reflet de la vitre, et la croisée
    pavePx(P, f.x + 2, f.y + 3, 2, f.h - 8, [210, 224, 255], 0.16 * v);
    pavePx(P, f.x, f.y + f.h - 2, f.l, 2, [226, 234, 250], v);
}
