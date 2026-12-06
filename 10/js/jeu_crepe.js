/* ============================================================
   LA CRÊPE — le petit jeu du chapitre 2
   ============================================================
   Trois gestes, dans l'ordre où on les fait vraiment :

     1. VERSER    on tient, la pâte coule, on relâche quand il y
                  en a assez. Trop, ça déborde sur la plaque et
                  ça grésille — du bruit.
     2. DORER     un curseur balaie la barre. On appuie quand le
                  bord est doré. Trop tôt elle se déchire, trop
                  tard elle brûle — et ça sent, et ça fume.
     3. SAUTER    on tient pour prendre de l'élan, on relâche.
                  Pas assez, elle retombe pliée ; trop fort, elle
                  touche le plafond et atterrit par terre.

   Le même geste pour les trois — tenir, relâcher, viser une
   bande — pour qu'on l'apprenne une fois et qu'on l'ait pour
   tout le jeu. Ce qui change, c'est ce qu'on regarde.

   ------------------------------------------------------------
   LA RÈGLE DE LA MAISON : ON NE PERD JAMAIS
   ------------------------------------------------------------
   Aucune de ces trois erreurs n'arrête quoi que ce soit. Elles
   font du bruit (jeux.js s'occupe du sommeil de Klara) et elles
   abîment la crêpe, c'est tout. Le nombre de ratés est renvoyé à
   la fin : chapitre2.js s'en sert pour choisir ce que Rosy dit
   en la regardant — parfaitement ronde, de travers, ou franchement
   abstraite. Une crêpe ratée reste une crêpe offerte.
   ============================================================ */


const CREPE = {

    // La bande à viser, en fraction de la barre. Large au début,
    // plus serrée ensuite : le dernier geste est le plus difficile,
    // et c'est celui qu'on raconte après.
    bandes: {
        verser: { debut: 0.58, fin: 0.86 },
        dorer:  { debut: 0.44, fin: 0.68 },
        sauter: { debut: 0.60, fin: 0.82 },
    },

    vitesseVerser: 0.42,     // fraction de barre par seconde
    vitesseDorer: 0.62,      // le curseur qui balaie
    vitesseSauter: 0.78,     // la charge de l'élan

    bruitRate: 0.34,         // ce qu'un raté ajoute à la jauge de sommeil
};


function jeuDeLaCrepe(o) {

    const etat = {
        phase: "verser",      // verser -> dorer -> sauter -> fini
        valeur: 0,            // la position du curseur / le remplissage
        sens: 1,              // pour le balayage de la phase 2
        tenait: false,        // le pointeur était-il tenu à l'image d'avant
        rates: 0,
        cuisson: 0,           // 0 = pâte blanche, 1 = bien dorée
        saut: 0,              // l'animation du saut, en secondes
        sautForce: 0,
        fini: false,
        depuis: 0,
        flash: 0,             // l'éclair rouge d'un raté
    };

    commencerJeu(null);

    const page = ouvrirPage({
        titre: "La crêpe",
        consigne: "Verse la pâte, laisse-la dorer, puis fais-la sauter. Vise la bande dorée à chaque fois.",
        aide: "Tiens le doigt (ou la souris, ou Espace) et relâche au bon moment.",
        couleurVue: [34, 30, 38],
        dessiner: function (g) { dessinerLaCrepe(g, etat); },
    });

    direDansLaPage(page, "D'abord, la pâte.", 2.2);

    const boucle = boucleDeJeu(function () {

        if (jeu.verrou > 0) jeu.verrou -= dt();
        const g = placerPage(page);
        if (surveillerLeSommeil(page)) return;

        etat.flash = Math.max(0, etat.flash - dt() * 2.2);

        if (etat.fini) {
            if (time() - etat.depuis > 1.8) {
                boucle.cancel();
                finirJeu();
                if (o && o.puis) o.puis(etat.rates);
            }
            return;
        }

        // Le saut est une animation : pendant qu'elle dure, on ne
        // pilote plus rien, on regarde.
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
}


/* ------------------------------------------------------------
   1. VERSER
   ------------------------------------------------------------
   Tant qu'on tient, ça coule. On relâche pour s'arrêter. Si on
   laisse couler au-delà du bord, ça déborde tout seul.
   ------------------------------------------------------------ */
function majVerser(etat, page, tenu) {

    if (tenu) {
        etat.valeur += CREPE.vitesseVerser * dt();

        // Débordement : la pâte passe par-dessus le bord et grésille.
        if (etat.valeur >= 1) {
            etat.valeur = 1;
            raterUnGeste(etat, page, "Ça déborde. Ça grésille sur la plaque.");
            passerADorer(etat, page);
        }
        return;
    }

    // On vient de relâcher.
    if (etat.tenait) {
        const b = CREPE.bandes.verser;
        if (etat.valeur < b.debut) {
            raterUnGeste(etat, page, "Pas assez. Elle sera toute fine d'un côté.");
        } else if (etat.valeur > b.fin) {
            raterUnGeste(etat, page, "Un peu trop. Elle va être épaisse.");
        } else {
            direDansLaPage(page, "Juste ce qu'il faut.", 1.8, COULEUR_OR);
            if (typeof jouerSon === "function") jouerSon("pop", { volume: 0.4 });
        }
        passerADorer(etat, page);
    }
}


function passerADorer(etat, page) {
    etat.phase = "dorer";
    etat.valeur = 0;
    etat.sens = 1;
    etat.tenait = true;        // ⚠️ évite que le relâchement en cours
                               // compte aussitôt comme le geste suivant
    wait(0.5, function () {
        if (jeu.actif) direDansLaPage(page, "Maintenant, le bord qui dore.", 2);
    });
}


/* ------------------------------------------------------------
   2. DORER
   ------------------------------------------------------------
   Le curseur balaie la barre d'un bord à l'autre. On APPUIE
   dedans. C'est le seul des trois gestes où l'on appuie au lieu
   de relâcher — parce qu'attendre, puis saisir l'instant, c'est
   exactement ce qu'on fait devant une poêle.
   ------------------------------------------------------------ */
function majDorer(etat, page, tenu) {

    etat.valeur += CREPE.vitesseDorer * etat.sens * dt();
    if (etat.valeur >= 1) { etat.valeur = 1; etat.sens = -1; }
    if (etat.valeur <= 0) { etat.valeur = 0; etat.sens = 1; }

    // La crêpe dore pendant qu'on hésite : c'est ce qu'on voit
    // dans la poêle, et ça pousse à ne pas trop attendre.
    etat.cuisson = Math.min(1, etat.cuisson + dt() * 0.12);

    if (tenu && !etat.tenait) {
        const b = CREPE.bandes.dorer;
        if (etat.valeur < b.debut) {
            raterUnGeste(etat, page, "Trop tôt. Elle se déchire en se décollant.");
        } else if (etat.valeur > b.fin) {
            raterUnGeste(etat, page, "Trop tard. Ça sent le brûlé dans tout l'appartement.");
        } else {
            direDansLaPage(page, "Elle se décolle toute seule.", 1.8, COULEUR_OR);
            if (typeof sonSynthe === "function") sonSynthe("tok", 0.4);
        }
        etat.phase = "sauter";
        etat.valeur = 0;
        etat.tenait = true;
        wait(0.5, function () {
            if (jeu.actif) direDansLaPage(page, "Et maintenant… le saut.", 2);
        });
    }
}


/* ------------------------------------------------------------
   3. SAUTER
   ------------------------------------------------------------
   On tient pour prendre de l'élan, on relâche pour lancer. Si on
   tient trop longtemps, la patte part toute seule : on ne peut
   pas rester à charger indéfiniment.
   ------------------------------------------------------------ */
function majSauter(etat, page, tenu) {

    if (tenu) {
        etat.valeur += CREPE.vitesseSauter * dt();
        if (etat.valeur >= 1) {
            etat.valeur = 1;
            lancerLeSaut(etat, page);
        }
        return;
    }

    if (etat.tenait) lancerLeSaut(etat, page);
}


function lancerLeSaut(etat, page) {
    etat.sautForce = etat.valeur;
    etat.saut = 1.1;
    if (typeof sonSynthe === "function") sonSynthe("tok", 0.55);
}


function terminerLeSaut(etat, page) {

    const b = CREPE.bandes.sauter;
    const f = etat.sautForce;

    if (f < b.debut) {
        raterUnGeste(etat, page, "Elle retombe pliée en deux.");
    } else if (f > b.fin) {
        raterUnGeste(etat, page, "Trop fort. Le plafond, puis le carrelage.");
    } else {
        direDansLaPage(page, "Elle retourne à plat. Parfait.", 2.4, COULEUR_OR);
        if (typeof jouerSon === "function") jouerSon("revelation", { volume: 0.45 });
    }

    etat.cuisson = Math.min(1, etat.cuisson + 0.25);
    etat.fini = true;
    etat.depuis = time();
}


/* ------------------------------------------------------------
   UN RATÉ
   ------------------------------------------------------------
   Du bruit, un éclair rouge, une phrase. Jamais un échec.
   ------------------------------------------------------------ */
function raterUnGeste(etat, page, phrase) {
    etat.rates++;
    etat.flash = 1;
    faireDuBruit(CREPE.bruitRate);
    direDansLaPage(page, phrase, 2.2, COULEUR_ACCENT_FONCE);
    if (typeof sonSynthe === "function") sonSynthe("grince", 0.45);
}


/* ============================================================
   LE DESSIN
   ============================================================ */
function dessinerLaCrepe(g, etat) {

    const v = g.vue;
    const cx = v.x + v.l / 2;
    const cy = v.y + v.h * 0.42;
    const rayon = Math.min(v.l, v.h) * 0.27;

    // ---- LA PLAQUE ----
    drawCircle({ pos: vec2(cx, cy), radius: rayon * 1.26, color: rgb(26, 24, 28) });

    // ---- LA POÊLE ----
    // Le manche part vers la droite : Rosy la tient de ce côté.
    drawRect({
        pos: vec2(cx + rayon * 0.9, cy - rayon * 0.09),
        width: rayon * 1.5, height: rayon * 0.18, radius: 4,
        color: rgb(48, 44, 48),
    });
    drawCircle({ pos: vec2(cx, cy), radius: rayon, color: rgb(58, 54, 58) });
    drawCircle({ pos: vec2(cx, cy), radius: rayon * 0.93, color: rgb(38, 35, 38) });

    // ---- LA CRÊPE ----
    dessinerLaPate(etat, cx, cy, rayon);

    // ---- L'ÉCLAIR D'UN RATÉ ----
    if (etat.flash > 0) {
        drawCircle({
            pos: vec2(cx, cy), radius: rayon * 1.3,
            color: rgb(...COULEUR_ACCENT_FONCE), opacity: etat.flash * 0.3,
        });
    }

    // ---- LA BARRE ----
    if (!etat.fini && etat.saut <= 0) {
        dessinerLaBarre(g, etat, v);
    }
}


function dessinerLaPate(etat, cx, cy, rayon) {

    // Pendant le saut, elle monte, grossit un peu, et redescend.
    let monte = 0;
    let large = 1;
    if (etat.saut > 0) {
        const p = 1 - (etat.saut / 1.1);           // 0 -> 1
        const arc = Math.sin(p * Math.PI);          // 0 -> 1 -> 0
        monte = arc * rayon * (1.2 + etat.sautForce * 2.6);
        large = 1 + arc * 0.14;
    }

    // Le remplissage de la phase 1 décide de sa taille ; ensuite
    // elle ne bouge plus.
    const part = etat.phase === "verser" ? etat.valeur : Math.max(etat.valeur, 0.75);
    const r = rayon * 0.9 * Math.min(1, Math.max(0.12, part)) * large;
    if (r <= 0) return;

    // Elle passe de la pâte crue (presque blanche) au doré.
    const k = etat.cuisson;
    const couleur = rgb(
        Math.round(243 - k * 38),
        Math.round(232 - k * 62),
        Math.round(204 - k * 96)
    );

    if (monte > 0) {
        drawEllipse({
            pos: vec2(cx, cy + 3), radiusX: r * 0.9, radiusY: r * 0.3,
            color: rgb(0, 0, 0), opacity: 0.3,
        });
    }

    drawEllipse({
        pos: vec2(cx, cy - monte),
        radiusX: r, radiusY: r * (monte > 0 ? 0.42 : 0.9),
        color: couleur,
    });

    // Les cloques qui se forment en cuisant.
    if (k > 0.25 && monte === 0) {
        for (let i = 0; i < 5; i++) {
            const a = i * 1.9 + 0.6;
            const d = r * (0.28 + (i % 3) * 0.19);
            drawCircle({
                pos: vec2(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9),
                radius: r * 0.07,
                color: rgb(Math.round(190 - k * 60), Math.round(156 - k * 60), Math.round(110 - k * 40)),
                opacity: Math.min(1, (k - 0.25) * 2.4),
            });
        }
    }
}


function dessinerLaBarre(g, etat, v) {

    const l = Math.min(v.l * 0.72, 420);
    const h = Math.max(14, Math.round(g.t * 0.8));
    const x = v.x + (v.l - l) / 2;
    const y = v.y + v.h - h - Math.max(18, v.h * 0.09);

    const bande = CREPE.bandes[etat.phase];

    // Le rail
    drawRect({ pos: vec2(x, y), width: l, height: h, radius: h / 2, color: rgb(22, 20, 24) });

    // La bande à viser
    if (bande) {
        drawRect({
            pos: vec2(x + l * bande.debut, y),
            width: l * (bande.fin - bande.debut), height: h,
            radius: h / 2,
            color: rgb(...COULEUR_OR), opacity: 0.55,
        });
    }

    // Le remplissage (phases « tenir ») ou le curseur (phase « viser »)
    if (etat.phase === "dorer") {
        drawRect({
            pos: vec2(x + l * etat.valeur - 2, y - 3),
            width: 4, height: h + 6, radius: 2,
            color: rgb(...COULEUR_CREME),
        });
    } else {
        drawRect({
            pos: vec2(x, y), width: l * etat.valeur, height: h, radius: h / 2,
            color: rgb(...COULEUR_CREME), opacity: 0.85,
        });
    }

    drawRect({
        pos: vec2(x, y), width: l, height: h, radius: h / 2,
        fill: false, outline: { width: 2, color: rgb(...COULEUR_ACCENT) }, opacity: 0.5,
    });
}
