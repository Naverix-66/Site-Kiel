/* ============================================================
   LE SAPIN, À LA MAIN — chapitre 3
   ============================================================
   Deux moments, dans le même salon vu de face (noel_decor.js) :

     decorerLeSapin    on accroche chaque décoration OÙ ON VEUT. Le
                       sapin obtenu est gardé (memoire.drapeaux.
                       c3_decos) : c'est le sien, et on le revoit
                       dans l'appartement puis le matin.

     jeuDeLaPyramide   Samsam porte Bob, qui porte Fraisy, et Bluey
                       grimpe tout seul avec l'étoile. Ça penche d'un
                       côté, on pousse la pile de l'autre.

   On ne perd jamais : si la pyramide tombe, tout le monde atterrit
   sur le tapis, et elle est plus stable à l'essai suivant.
   ============================================================ */


const NOMS_DES_DECOS = {
    pommes: "une pomme de pin", popcorn: "un bout de guirlande de pop-corn", ruban: "un ruban de Rosy",
    etoile_papier: "une étoile de Bluey", bougie: "une bougie de Cakey",
};


/* ============================================================
   DÉCORER
   ============================================================ */
function lesDecorationsAAccrocher() {
    // Entre trois et cinq pommes de pin, selon la descente en luge.
    // Treize à quinze décorations en tout : au-delà, on se lasse.
    const pommes = Math.max(3, Math.min(5, memoire.drapeaux.c3_pommes || 0));
    const restes = { pommes: pommes, popcorn: 3, ruban: 2, etoile_papier: 3, bougie: 2 };
    const liste = [];
    // On mélange les sortes : jamais huit pommes de pin d'affilée.
    let encore = true;
    while (encore) {
        encore = false;
        Object.keys(restes).forEach(function (k) {
            if (restes[k] > 0) { restes[k]--; liste.push(k); encore = true; }
        });
    }
    return liste;
}


function decorerLeSapin(puis) {

    const liste = lesDecorationsAAccrocher();
    const etat = { t0: time(), decos: [], fin: 0, P: null, appui: false, tient: false, depuis: 0, ou: null, pose: -9 };

    /* On n'a jamais « raté » le sapin : où qu'on vise, la décoration
       va à la branche la plus proche. */
    const laBranche = function (position) {
        const c = coinDuSapin(SALON.sapin, SALON.pieds, true);
        let x = (position.x - etat.P.ox) / etat.P.s - c.x;
        const y = Math.max(20, Math.min(108, (position.y - etat.P.oy) / etat.P.s - c.y));
        const axe = axeDuSapin(y), demi = Math.max(0, demiSapin(y) - 5);
        x = Math.max(axe - demi, Math.min(axe + demi, x));
        return { x: x, y: y };
    };

    // Au doigt, la décoration monte au-dessus du pouce dès qu'on reste
    // appuyé : sinon on ne voit pas ce qu'on accroche.
    const viser = function () {
        const p = jeu.pointeur.position;
        if (!p || !etat.P) return null;
        const tactile = typeof pointeurEstTactile === "function" && pointeurEstTactile();
        const k = etat.tient && tactile ? Math.max(0, Math.min(1, (time() - etat.depuis - 0.15) / 0.2)) : 0;
        return laBranche(vec2(p.x, p.y - k * echelleInterface() * 3.2));
    };

    const accrocher = function (ou) {
        if (etat.fin || !ou || etat.decos.length >= liste.length) return;
        etat.decos.push({ type: liste[etat.decos.length], x: Math.round(ou.x), y: Math.round(ou.y), t0: time() });
        etat.pose = time();
        if (typeof sonSynthe === "function") sonSynthe("tinte", 0.8);
        if (etat.decos.length >= liste.length) {
            etat.fin = time();
            if (typeof jouerSon === "function") jouerSon("revelation");
        }
    };

    commencerJeu(function () {
        if (jeu.pointeur.enfonce) { etat.appui = true; return; }
        // Au clavier : on lui trouve une place tout seul.
        let ou = { x: axeDuSapin(70), y: 70 };
        for (let i = 0; i < 200; i++) {
            const x = 10 + Math.random() * 84, y = 26 + Math.random() * 80;
            const libre = etat.decos.every(function (d) { return Math.hypot(d.x - x, d.y - y) > 11; });
            if (dansLeSapin(x, y) && libre) { ou = { x: x, y: y }; break; }
        }
        accrocher(ou);
    });

    objetDeJeu([pos(0, 0), z(Z_INTERFACE + 21), {
        draw: function () {
            const L = width(), H = height(), t = echelleInterface();
            const P = etat.P = cadrerLeSalon(SALON.sapin, 124, 182);
            dessinerLeSalon(P, {});
            dessinerLeSapin(P, SALON.sapin, SALON.pieds, { seau: true });

            // Les petits regardent, et sautent à chaque décoration.
            const saut = function (retard) {
                const a = time() - etat.pose - retard;
                return etat.fin ? Math.abs(Math.sin((time() + retard) * 7)) * 5 : (a > 0 && a < 0.4 ? Math.sin(a / 0.4 * Math.PI) * 6 : 0);
            };
            dessinerPelucheEn(P, "cakey", 0, SALON.sapin - 92, SALON.pieds - 2);
            dessinerPelucheEn(P, "barty", 0, SALON.sapin - 76, SALON.pieds + 4 - saut(0.12));
            dessinerPelucheEn(P, "bluey", 0, SALON.sapin - 57, SALON.pieds + 6 - saut(0));

            const c = coinDuSapin(SALON.sapin, SALON.pieds, true);
            etat.decos.forEach(function (d) {
                // Elle se balance un peu quand on vient de l'accrocher.
                const age = time() - d.t0;
                const k = Math.max(0, 1 - age / 0.7);
                drawSprite({
                    sprite: "icones_noel", frame: ICONES_NOEL[d.type], anchor: "center",
                    pos: vec2(P.ox + (c.x + d.x) * P.s, P.oy + (c.y + d.y) * P.s),
                    width: (13 + 7 * k * k) * P.s, height: (13 + 7 * k * k) * P.s, angle: Math.sin(age * 16) * 18 * k,
                });
            });

            if (etat.fin) return;

            // Celle qu'on tient : on la voit déjà à sa place.
            const suivante = liste[etat.decos.length];
            const ou = viser();
            if (ou) {
                const centre = vec2(P.ox + (c.x + ou.x) * P.s, P.oy + (c.y + ou.y) * P.s);
                drawCircle({ pos: centre, radius: 11 * P.s, color: rgb(255, 236, 180), opacity: etat.tient ? 0.35 : 0.18 });
                drawSprite({
                    sprite: "icones_noel", frame: ICONES_NOEL[suivante], anchor: "center",
                    pos: centre, width: 15 * P.s, height: 15 * P.s, opacity: etat.tient ? 1 : 0.75,
                });
            }

            // Le bandeau : ce qu'on tient, et combien il en reste.
            const texte = "Glisse, puis lâche, pour accrocher " + NOMS_DES_DECOS[suivante] + ".";
            const l = Math.min(L - 24, t * 27);
            const m = formatText({ text: texte, size: t, width: l - t * 5, align: "left" });
            const h = Math.max(t * 3, m.height + 20);
            const x0 = (L - l) / 2;
            drawRect({ pos: vec2(x0, 14), width: l, height: h, radius: 12, color: rgb(...COULEUR_CREME), outline: { width: 3, color: rgb(...COULEUR_ACCENT) } });
            drawSprite({ sprite: "icones_noel", frame: ICONES_NOEL[suivante], anchor: "center", pos: vec2(x0 + t * 1.8, 14 + h / 2), width: t * 2.3, height: t * 2.3 });
            drawText({ text: texte, size: t, width: l - t * 5, pos: vec2(x0 + t * 3.4, 14 + (h - m.height) / 2), color: rgb(...COULEUR_ENCRE) });

            const reste = (etat.decos.length + 1) + " / " + liste.length;
            drawRect({ pos: vec2(L / 2 - t * 2.6, H - t * 2.4), width: t * 5.2, height: t * 1.8, radius: 9, color: rgb(...COULEUR_NUIT), opacity: 0.6 });
            drawText({ text: reste, size: t, anchor: "center", pos: vec2(L / 2, H - t * 1.5), color: rgb(...COULEUR_CREME) });
        },
    }]);

    const boucle = boucleDeJeu(function () {
        if (jeu.verrou > 0) jeu.verrou -= dt();

        // On accroche en LÂCHANT. Une touche très brève (posée et levée
        // entre deux images) compte aussi.
        const tenu = jeu.pointeur.enfonce && !jeu.enPause && (etat.tient || etat.appui);
        if (tenu && !etat.tient) etat.depuis = time();
        if (!tenu && (etat.tient || etat.appui) && !jeu.enPause) accrocher(viser());
        etat.tient = tenu;
        etat.appui = false;

        if (etat.fin && time() - etat.fin > 2.2) {
            boucle.cancel();
            finirJeu();
            puis(etat.decos.map(function (d) { return { type: d.type, x: d.x, y: d.y }; }));
        }
    });
    return etat;
}


/* ============================================================
   LA PYRAMIDE
   ============================================================
   penche : de -1 (à gauche) à 1 (à droite). Au-delà, tout le monde
   par terre. On pousse LA PILE du côté opposé : les flèches du
   clavier, ou toucher d'un côté ou de l'autre de Samsam.

   Deux reproches d'Evan sur la première version, à ne pas refaire :
     - « trop dur de passer d'une flèche à l'autre » : les flèches
       sont collées à Samsam, plus aux bords de l'écran ; la pile
       penche lentement, et elle se cale toute seule au milieu quand
       on la redresse (pousserLaPyramide) ;
     - « on ne voit pas si on contrôle Bluey ou la pile » : les
       flèches et le balancier sont sur la pile, la consigne dit que
       Bluey grimpe tout seul, et son portrait est sur SA barre.
   ============================================================ */
const ETAGES_PYRAMIDE = [
    { cle: "samsam", h: 60 }, { cle: "bob", h: 35 }, { cle: "fraisy", h: 24 }, { cle: "bluey", h: 26 },
];
const PYRAMIDE = { x: 211, duree: 12 };


// Un pas du balancier. « pousse » : -1, 0 ou 1.
function pousserLaPyramide(etat, pousse, d, t) {

    // Une fois tombée, elle est plus stable ; à la troisième, elle
    // tient presque toute seule.
    const facile = Math.max(0.3, 1 - etat.chutes * 0.25);
    const souffle = (Math.sin(t * 0.8) + Math.sin(t * 1.5 + 2) * 0.6) * 0.4 * facile;
    const redresse = pousse !== 0 && pousse * etat.penche < 0;

    // On redresse franchement ; pousser du mauvais côté compte peu.
    const force = redresse ? 3 : 0.9;
    etat.vitesse += (etat.penche * 0.9 * facile + souffle + pousse * force) * d;

    // Près du milieu, la pile se cale : on peut garder la flèche
    // enfoncée un peu trop longtemps sans la jeter de l'autre côté.
    const frein = Math.abs(etat.penche) < 0.18 && pousse !== 0 ? 6 : 1.5;
    etat.vitesse *= 1 - Math.min(1, d * frein);
    etat.penche += etat.vitesse * d;
}


function jeuDeLaPyramide(puis) {

    const etat = {
        t0: time(), penche: 0, vitesse: 0, monte: 0, pousse: 0,
        chutes: 0, parTerre: 0, fin: 0, vent: Math.random() * 9, xPile: null,
    };
    const decos = memoire.drapeaux.c3_decos || [];

    commencerJeu(null);
    objetDeJeu([pos(0, 0), z(Z_INTERFACE + 21), { draw: function () { dessinerLaPyramide(etat, decos); } }]);

    const boucle = boucleDeJeu(function () {

        if (jeu.enPause) return;
        if (jeu.verrou > 0) jeu.verrou -= dt();
        const d = Math.min(dt(), 0.05);

        if (etat.fin) {
            etat.penche *= 1 - Math.min(1, d * 4);
            if (time() - etat.fin > 2.4) { boucle.cancel(); finirJeu(); puis(etat.chutes); }
            return;
        }

        // ---- par terre : on se relève, et on recommence ----
        if (etat.parTerre) {
            if (time() - etat.parTerre > 2.2) {
                etat.parTerre = 0;
                etat.penche = 0; etat.vitesse = 0;
                // Bluey ne repart pas de zéro.
                etat.monte = Math.max(0, etat.monte - 0.15);
            }
            return;
        }

        // ---- à gauche ou à droite de Samsam, où que ce soit ----
        const doigt = pointeurTenu();
        let pousse = Math.sign(lireFleches().x);
        if (doigt) pousse = doigt.x < (etat.xPile === null ? width() / 2 : etat.xPile) ? -1 : 1;
        etat.pousse = pousse;
        pousserLaPyramide(etat, pousse, d, time() - etat.t0 + etat.vent);

        // Bluey grimpe tout seul, tant que ça ne penche pas trop.
        const etage = Math.floor(etat.monte * 3);
        if (Math.abs(etat.penche) < 0.7) etat.monte = Math.min(1, etat.monte + d / PYRAMIDE.duree);
        if (Math.floor(etat.monte * 3) > etage && typeof sonSynthe === "function") sonSynthe("tinte", 0.6);

        if (Math.abs(etat.penche) >= 1) {
            if (etat.chutes >= 3) {
                etat.penche = Math.sign(etat.penche) * 0.98;
                etat.vitesse = 0;
            } else {
                etat.chutes++;
                etat.parTerre = time();
                if (typeof jouerSon === "function") jouerSon("atterrissage");
                if (typeof sonSynthe === "function") sonSynthe("tok", 1);
                shake(6);
            }
        }

        if (etat.monte >= 1) {
            etat.fin = time();
            if (typeof jouerSon === "function") jouerSon("revelation");
            [0, 0.12, 0.24, 0.4].forEach(function (q) { wait(q, function () { sonSynthe("tinte", 0.9); }); });
        }
    });
    return etat;
}


// Pour tester la pyramide toute seule (?pyramide). Ensuite, on
// reprend l'histoire là où elle mène : brancher la guirlande.
scene("pyramide_seule", function () {
    charger();
    preparerLesSons();
    onUpdate(function () { musiqueDeNoel("noel_appart"); });
    jeuDeLaPyramide(function () {
        donnerObjet("etoile_paille");
        noter("c3_etoile");
        go("appartement", "studio");
    });
});


function dessinerLaPyramide(etat, decos) {

    const L = width(), H = height(), t = echelleInterface();
    const P = cadrerLeSalon(192, 150, 190);
    dessinerLeSalon(P, {});
    dessinerLeSapin(P, SALON.sapin, SALON.pieds - 4, { seau: true, decos: decos, fil: true, etoile: !!etat.fin });

    // Ceux qui regardent : Cakey, Rosy et Doudou, à gauche.
    const saute = etat.fin ? Math.abs(Math.sin(time() * 7)) * 5 : 0;
    dessinerPelucheEn(P, "cakey", 0, 116, SALON.pieds - 2 - saute);
    dessinerPelucheEn(P, "doudou", 0, 84, SALON.pieds - saute * 0.4);
    dessinerPelucheEn(P, "barty", 0, 101, SALON.pieds + 4 - saute * 1.3);
    dessinerPelucheEn(P, "rosy", 0, 143, SALON.pieds + 2 - saute * 0.8);

    if (etat.parTerre) {
        dessinerLaChute(P, etat);
    } else {
        // ---- la pile ----
        const angle = etat.penche * 24 * Math.PI / 180;
        let x = PYRAMIDE.x, y = SALON.pieds + 4;
        const places = [];
        ETAGES_PYRAMIDE.forEach(function (e, i) {
            places.push({ x: x, y: y, a: angle * (0.35 + i * 0.3) });
            const a = angle * (0.5 + i * 0.35);
            x += Math.sin(a) * e.h;
            y -= Math.cos(a) * e.h;
        });

        [0, 1, 2].forEach(function (i) {
            const p = places[i];
            const souffle = i === 0 ? 1 + Math.sin(time() * 2.4) * 0.015 : 1;
            const cote = CASES_PELUCHES[ETAGES_PYRAMIDE[i].cle] / FINESSE_PELUCHES;
            dessinerPelucheEn(P, ETAGES_PYRAMIDE[i].cle, 0, p.x, p.y, {
                angle: p.a * 180 / Math.PI, height: cote * souffle * P.s,
            });
        });

        // Bluey grimpe, étage par étage, le long des autres.
        const n = Math.min(2.999, etat.monte * 3), bas = Math.floor(n), k = n - bas;
        const de = places[bas], a = places[bas + 1];
        const cotes = Math.sin(Math.PI * k) * (bas % 2 ? 16 : -16);
        const bx = de.x + (a.x - de.x) * k + cotes;
        const by = de.y + (a.y - de.y) * k;
        const grimpe = Math.sin(time() * 12) * (etat.fin ? 0 : 7);
        dessinerPelucheEn(P, "bluey", etat.fin ? 0 : 1, bx, by - saute * 0.3, { angle: grimpe + a.a * 60 * k });
        if (!etat.fin) dessinerUneDeco(P, "etoile_paille", bx + 4, by - 38, 17);
    }

    if (etat.fin) {
        const k = Math.min(1, (time() - etat.fin) / 0.5);
        const c = coinDuSapin(SALON.sapin, SALON.pieds - 4, true);
        for (let i = 3; i >= 1; i--) {
            drawCircle({
                pos: vec2(P.ox + (c.x + SAPIN.sommet.x) * P.s, P.oy + (c.y + SAPIN.sommet.y - 5) * P.s),
                radius: i * 13 * k * P.s, color: rgb(255, 222, 140), opacity: 0.14,
            });
        }
        return;
    }

    // ---- la consigne, toujours là ----
    const texte = etat.parTerre ? "Tout le monde va bien. On recommence !"
        : "Tiens la pile droite ! Bluey grimpe tout seul.";
    const l = Math.min(L - 24, t * 28);
    const m = formatText({ text: texte, size: t, width: l - 24, align: "center" });
    drawRect({ pos: vec2((L - l) / 2, 12), width: l, height: m.height + 18 + t * 1.1, radius: 12, color: rgb(...COULEUR_CREME), outline: { width: 3, color: rgb(...COULEUR_ACCENT) } });
    drawText({ text: texte, size: t, width: l - 24, align: "center", pos: vec2((L - l) / 2 + 12, 21), color: rgb(...COULEUR_ENCRE) });
    // l'ascension de Bluey
    const yb = 21 + m.height + t * 0.4, lb = l - 48;
    drawRect({ pos: vec2((L - lb) / 2, yb), width: lb, height: t * 0.5, radius: t * 0.25, color: rgb(...COULEUR_ENCRE), opacity: 0.15 });
    drawRect({ pos: vec2((L - lb) / 2, yb), width: Math.max(t * 0.5, lb * etat.monte), height: t * 0.5, radius: t * 0.25, color: rgb(...COULEUR_OR) });
    drawSprite({ sprite: "icones_noel", frame: ICONES_NOEL.etoile_paille, anchor: "center", pos: vec2((L + lb) / 2, yb + t * 0.25), width: t * 1.5, height: t * 1.5 });
    drawSprite({ sprite: "portrait_bluey", anchor: "center", pos: vec2((L - lb) / 2 + lb * etat.monte, yb + t * 0.25), width: t * 1.9, height: t * 1.9 });

    if (etat.parTerre) return;

    // ---- les deux flèches, de part et d'autre de Samsam ----
    // Elles sont SUR la pile : c'est elle qu'on pousse. Celle qu'il
    // faut toucher s'allume dès que ça penche.
    const xPile = etat.xPile = P.ox + PYRAMIDE.x * P.s;
    const danger = Math.abs(etat.penche);
    const ecart = Math.min(47 * P.s, xPile - t * 2.4, L - xPile - t * 2.4);
    const cy = Math.min(P.oy + (SALON.pieds - 22) * P.s, H - t * 3);
    [-1, 1].forEach(function (cote) {
        const aToucher = danger > 0.2 && Math.sign(etat.penche) === -cote;
        const enfonce = etat.pousse === cote;
        const r = t * ((aToucher ? 2.3 + Math.sin(time() * 10) * 0.15 : 1.9) - (enfonce ? 0.25 : 0));
        const cx = xPile + cote * ecart;
        drawCircle({
            pos: vec2(cx, cy), radius: r,
            color: aToucher ? rgb(255, 206, 110) : rgb(...COULEUR_NUIT), opacity: aToucher || enfonce ? 1 : 0.6,
            outline: { width: 3, color: rgb(...COULEUR_CREME) },
        });
        const f = r * 0.5 * cote;
        drawTriangle({
            p1: vec2(cx + f, cy), p2: vec2(cx - f * 0.7, cy - r * 0.5), p3: vec2(cx - f * 0.7, cy + r * 0.5),
            color: aToucher ? rgb(...COULEUR_ENCRE) : rgb(...COULEUR_CREME),
        });
    });

    // ---- le balancier, sous les pieds de Samsam ----
    const lg = Math.min(60 * P.s, L * 0.5), hg = t * 0.55;
    const yg = Math.min(P.oy + (SALON.pieds + 8) * P.s, H - t * 0.9);
    drawRect({ pos: vec2(xPile - lg / 2, yg), width: lg, height: hg, radius: hg / 2, color: rgb(...COULEUR_NUIT), opacity: 0.75 });
    drawRect({ pos: vec2(xPile - lg * 0.16, yg), width: lg * 0.32, height: hg, radius: hg / 2, color: rgb(132, 196, 132) });
    drawCircle({
        pos: vec2(xPile + Math.max(-1, Math.min(1, etat.penche)) * lg / 2, yg + hg / 2), radius: t * 0.6,
        color: danger > 0.65 ? rgb(226, 92, 80) : rgb(...COULEUR_CREME), outline: { width: 2, color: rgb(...COULEUR_ENCRE) },
    });

    if (danger > 0.7) {
        drawRect({ pos: vec2(0, 0), width: L, height: H, color: rgb(214, 84, 72), opacity: 0.1 + 0.05 * Math.sin(time() * 12) });
    }
}


// Le tas : chacun tombe de son côté, rebondit, et se relève.
function dessinerLaChute(P, etat) {
    const t = time() - etat.parTerre;
    const sens = Math.sign(etat.penche) || 1;
    const releve = Math.max(0, Math.min(1, (t - 1.6) / 0.5));
    const hauteurs = [0, 56, 90, 112];
    [3, 2, 1, 0].forEach(function (i) {
        const e = ETAGES_PYRAMIDE[i];
        const k = Math.min(1, t / (0.28 + i * 0.09));
        const bond = k >= 1 ? Math.abs(Math.sin((t - 0.28 - i * 0.09) * 9)) * Math.max(0, 8 - t * 9) : 0;
        const x = PYRAMIDE.x + sens * i * 17 * k * (1 - releve);
        const y = SALON.pieds + 4 + i * 2 - hauteurs[i] * (1 - k * k) - bond;
        const angle = (i === 0 ? 8 : 74 + i * 9) * sens * k * (1 - releve);
        dessinerPelucheEn(P, e.cle, 0, x, y, { angle: angle });
    });
}
