/* ============================================================
   L'ENVOL — la cinématique de la fin du chapitre 2
   ============================================================
   Ce n'est plus un jeu (Evan n'aimait pas le mini-jeu : Rosy est
   enlevée de toute façon, un jeu qu'on ne peut ni gagner ni perdre
   sonnait faux). C'est une courte scène, plein écran, tournée dans
   la VRAIE cour d'octobre (cour.js) avec la vraie mouette :

     1. la mouette pique sur la fenêtre de Klara, où Rosy attend
        avec la crêpe ;
     2. elle prend la crêpe dans son bec, Rosy s'y agrippe — et un
        pétale et une plume tombent par la fenêtre : ce sont CEUX
        que Bob trouvera ;
     3. la mouette traverse la cour jusqu'au nid du grand arbre, la
        caméra la suit. À mi-chemin, Rosy manque de lâcher, et se
        rattrape. Le chapitre 1 le dit : « Rosy n'a pas lâché ».

   ⚠️ Le décor est « cour_sans_corde » : la même cour, une heure
   avant que Bob y noue le pyjama de Samsam.
   ============================================================ */


const ENVOL = {
    pique: 1.3,              // la descente sur la fenêtre
    accroche: 1.4,           // elle tire sur la crêpe, Rosy s'y agrippe
    vol: 5.5,                // la traversée de la cour
    glissade: 0.5,           // où Rosy manque de lâcher (part du trajet)
    arrivee: 2.8,            // posée sur le nid, jusqu'au noir

    // En pixels de cour (cour.js).
    appui: { x: 66, y: 118 },      // le rebord de la fenêtre de Klara
    prise: { x: 66, y: 50 },       // le bec quand il attrape la crêpe
    nid: { x: 604, y: 92 },        // le bec quand elle arrive au nid
    hauteurVol: 34,                // de combien elle monte au milieu

    crepe: 11,                     // le rayon de la crêpe pendue au bec
    rosyVisible: 47,               // la hauteur réelle de Rosy dans sa case (oreilles comprises, mesurée à l'écran)
};


function laPriseDeLaMouette() {

    const etat = {
        t0: time(),
        phase: "pique",       // pique -> accroche -> vol -> nid
        p: 0,                 // 0 = la fenêtre, 1 = le nid
        glisse: 0,            // 0 = bien accrochée, 1 = au bord de la crêpe
        aGlisse: false,
        fin: 0,
        cam: { x: ENVOL.prise.x + 60, y: ENVOL.appui.y - 30 },
        chutes: [],
        sousTitre: "",
        sousTitreDepuis: 0,
    };

    // Pas de page, pas de consigne : tout l'écran, comme au cinéma.
    commencerJeu(null);
    objetDeJeu([
        pos(0, 0),
        z(Z_INTERFACE + 21),
        {
            draw: function () {
                dessinerLEnvol({ vue: { x: 0, y: 0, l: width(), h: height() } }, etat);
                dessinerLeCadreDeCinema(etat);
            },
        },
    ]);

    if (typeof sonSynthe === "function") sonSynthe("rafale", 0.4);

    const boucle = boucleDeJeu(function () {

        const t = time() - etat.t0;

        if (etat.phase === "pique" && t >= ENVOL.pique) {
            etat.phase = "accroche";
            lacherLaPetaleEtLaPlume(etat);
            sousTitrer(etat, "Rosy ne lâche pas la crêpe.");
            if (typeof jouerSon === "function") jouerSon("mouette", { volume: 0.6 });
            if (typeof sonSynthe === "function") sonSynthe("rafale", 0.6);
        }

        if (etat.phase === "accroche") {
            // Elle tire, ça décolle à peine.
            etat.p = 0.03 * Math.min(1, (t - ENVOL.pique) / ENVOL.accroche);
            if (t >= ENVOL.pique + ENVOL.accroche) etat.phase = "vol";
        }

        if (etat.phase === "vol") {
            etat.p = Math.min(1, 0.03 + 0.97 * (t - ENVOL.pique - ENVOL.accroche) / ENVOL.vol);

            // À mi-chemin, elle glisse jusqu'au bord... et se rattrape.
            const g = (etat.p - ENVOL.glissade) / 0.14;
            etat.glisse = g > 0 && g < 1 ? Math.sin(Math.PI * g) * 0.85 : 0;
            if (g > 0 && !etat.aGlisse) {
                etat.aGlisse = true;
                if (typeof sonSynthe === "function") sonSynthe("grince", 0.5);
            }

            if (etat.p >= 1) {
                etat.phase = "nid";
                etat.fin = time();
                sousTitrer(etat, "Elle n'a pas lâché.");
                if (typeof jouerSon === "function") jouerSon("mouette", { volume: 0.5 });
            }
        }

        if (etat.phase === "nid" && time() - etat.fin > ENVOL.arrivee) {
            boucle.cancel();
            finirJeu();
            leTapisBlanc();
        }
    });

    return etat;     // pour les tests, depuis la console
}


function sousTitrer(etat, texte) {
    etat.sousTitre = texte;
    etat.sousTitreDepuis = time();
}


/* Les deux bandes noires du cinéma, et le sous-titre dedans. */
function dessinerLeCadreDeCinema(etat) {
    const L = width(), H = height();
    const k = Math.min(1, (time() - etat.t0) / 0.6);
    const bande = Math.round(H * 0.1 * k);
    drawRect({ pos: vec2(0, 0), width: L, height: bande, color: rgb(0, 0, 0) });
    drawRect({ pos: vec2(0, H - bande), width: L, height: bande, color: rgb(0, 0, 0) });

    if (!etat.sousTitre) return;
    const age = time() - etat.sousTitreDepuis;
    const o = Math.min(1, age / 0.4) * Math.max(0, Math.min(1, (3.4 - age) / 0.5));
    if (o <= 0) return;
    const taille = Math.round(echelleInterface() * 1.25);
    drawText({
        text: etat.sousTitre, size: taille, width: L - 40, align: "center",
        pos: vec2(20, H - bande / 2 - taille * 0.6),
        color: rgb(...COULEUR_CREME), opacity: o,
    });
}


/* Le pétale et la plume : ils tombent par la fenêtre au moment où
   la mouette arrache la crêpe. On les verra sur le tapis blanc. */
function lacherLaPetaleEtLaPlume(etat) {
    const p = ENVOL.prise;
    etat.chutes = [
        { type: "petale", x: p.x + 4, y: p.y + 30, vx: -6, t0: time(), dephasage: 0 },
        { type: "plume", x: p.x - 6, y: p.y - 6, vx: 4, t0: time() + 0.25, dephasage: 1.3 },
    ];
}


/* ------------------------------------------------------------
   OÙ EST LE BEC
   ------------------------------------------------------------ */
function becDeLaMouette(etat) {

    const P = ENVOL.prise, N = ENVOL.nid;
    const t = time() - etat.t0;

    if (etat.phase === "pique") {
        const k = Math.min(1, t / ENVOL.pique);
        const e = k * k;
        return {
            x: P.x + 150 * (1 - e),
            y: P.y - 110 * (1 - e),
            frame: k < 0.85 ? 12 : 8 + Math.floor(time() * 10) % 4,
            gauche: true,             // elle vient de la droite
        };
    }

    const p = etat.p;
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    let x = P.x + (N.x - P.x) * e;
    let y = P.y + (N.y - P.y) * p - Math.sin(Math.PI * p) * ENVOL.hauteurVol;

    // Au départ, elle tire sur place.
    if (p < 0.04) x += Math.sin(time() * 14) * 1.5;
    // Le battement d'ailes, et le plongeon quand Rosy glisse.
    y += Math.sin(time() * 11) * 1.6 + etat.glisse * 6;

    // Arrivée : elle se pose doucement sur le bord du nid.
    if (etat.phase === "nid") y += Math.min(1, (time() - etat.fin) / 0.8) * 8;

    const vitesse = etat.phase === "nid" ? 6 : 12;
    return {
        x: x, y: y,
        frame: 8 + Math.floor(time() * vitesse) % 4,
        gauche: p < 0.05,            // elle se retourne pour partir vers l'arbre
    };
}


/* ============================================================
   DESSINER
   ============================================================ */
function dessinerLEnvol(g, etat) {

    const v = g.vue;
    const Z = Math.max(v.l / 300, v.h / 230);
    const demiL = v.l / (2 * Z), demiH = v.h / (2 * Z);

    // La caméra suit le bec, avec un peu de retard, et ne sort jamais
    // de la cour.
    const bec = becDeLaMouette(etat);
    const aLaFenetre = etat.phase === "pique" || etat.phase === "accroche";
    const viseX = aLaFenetre ? ENVOL.prise.x + 40 : bec.x;
    const viseY = aLaFenetre ? ENVOL.appui.y - 30 : bec.y + 30;
    const k = Math.min(1, dt() * 3);
    etat.cam.x += (viseX - etat.cam.x) * k;
    etat.cam.y += (viseY - etat.cam.y) * k;
    etat.cam.x = Math.max(demiL, Math.min(COUR.L - demiL, etat.cam.x));
    etat.cam.y = Math.max(demiH - 70, Math.min(COUR.H - demiH, etat.cam.y));

    const P = {
        s: Z,
        ox: Math.round(v.x + v.l / 2 - etat.cam.x * Z),
        oy: Math.round(v.y + v.h / 2 - etat.cam.y * Z),
        vue: v,
    };

    // Au-dessus de la toile, le ciel continue (la couleur du haut de la cour).
    drawRect({ pos: vec2(v.x, v.y), width: v.l, height: v.h, color: rgb(...COUL_COUR.ciel) });

    // ---- la cour, découpée à la taille de la vue ----
    const sx = Math.max(0, etat.cam.x - demiL), sy = Math.max(0, etat.cam.y - demiH);
    const sl = Math.min(COUR.L - sx, etat.cam.x + demiL - sx), sh = Math.min(COUR.H - sy, etat.cam.y + demiH - sy);
    drawSprite({
        sprite: "cour_sans_corde",
        pos: vec2(P.ox + sx * Z, P.oy + sy * Z),
        width: sl * Z, height: sh * Z,
        quad: quad(sx / COUR.L, sy / COUR.H, sl / COUR.L, sh / COUR.H),
    });

    // La fenêtre de Klara, allumée par la veilleuse.
    const a = ENVOL.appui;
    pavePx(P, a.x - 34, a.y - 47, 68, 46, [255, 214, 140], 0.10 + Math.sin(time() * 1.3) * 0.02);

    dessinerLeTemoin(P, etat, bec);

    // Le vent, quand on vole.
    if (etat.phase === "vol") dessinerLeVent(P, v, etat);

    // L'assiette sur le rebord.
    const ax = a.x - 16;
    ovalePx(P, ax, a.y - 1, 7, 2.2, [204, 204, 214]);
    ovalePx(P, ax, a.y - 2, 6, 1.6, [244, 244, 246]);
    pavePx(P, ax, a.y - 2, 1, 1, [64, 74, 140]);
    if (etat.phase === "pique") {
        ovalePx(P, ax, a.y - 3, 5, 1.3, [222, 170, 84]);    // la crêpe, encore là
    }

    dessinerLesChutes(P, etat);

    if (etat.phase === "pique") {
        dessinerRosyALaFenetre(P);
    } else {
        dessinerLaCrepePendue(P, etat, bec);
    }

    dessinerLaMouetteEnVol(P, bec);

    // Le noir, à l'arrivée.
    if (etat.phase === "nid") {
        const n = Math.max(0, Math.min(1, (time() - etat.fin - 1.4) / 1.4));
        drawRect({ pos: vec2(v.x, v.y), width: v.l, height: v.h, color: rgb(6, 6, 14), opacity: n });
    }
}


function dessinerLaMouetteEnVol(P, bec) {
    const c = CASE_MOUETTE;
    // Le bout du bec dans la case : 78 % de la largeur, 88 % de la
    // hauteur sur les images de vol (96 % sur celle du piqué).
    const bx = bec.gauche ? 0.22 : 0.78;
    const by = bec.frame === 12 ? 0.96 : 0.88;
    drawSprite({
        sprite: "mouette", frame: bec.frame,
        pos: vec2(Math.round(P.ox + (bec.x - bx * c) * P.s), Math.round(P.oy + (bec.y - by * c) * P.s)),
        width: c * P.s, height: c * P.s,
        flipX: bec.gauche,
    });
}


// Avant la prise : Rosy debout sur le rebord, face à la cour.
function dessinerRosyALaFenetre(P) {
    const a = ENVOL.appui;
    const t = PERSONNAGES.rosy.taille * 56;
    drawSprite({
        sprite: "rosy", frame: 0,
        pos: vec2(Math.round(P.ox + a.x * P.s), Math.round(P.oy + a.y * P.s)),
        width: t * P.s, height: t * P.s, anchor: "bot",
    });
}


/* La crêpe pend au bec comme un torchon, et Rosy pend à la crêpe.
   Evan trouvait l'ancien disque « moche », on ne voyait pas que
   c'était une crêpe (les points faisaient du sucre). C'est donc ce
   qui dit « crêpe » de loin : une chose FINE et SOUPLE, pincée en
   haut par le bec, qui s'évase en cloche avec deux plis et un bas
   qui ondule. Dorée, quelques taches de cuisson, pas un grain de
   sucre. Quand Rosy glisse, elle s'étire. */
function dessinerLaCrepePendue(P, etat, bec) {

    const H = Math.round(ENVOL.crepe * 2 * (1 + etat.glisse * 0.2));
    const W = 26;                                   // la largeur, en bas
    const x0 = Math.round(bec.x), y0 = Math.round(bec.y);
    const xBas = x0 + Math.round(Math.sin(time() * 3.1) * 1.5);   // le bas se balance
    const accroche = y0 + H;

    // Rosy d'abord : ses pattes passent par-dessus le bas de la crêpe.
    dessinerRosyPendue(P, etat, xBas, accroche);

    const or = [238, 200, 122], bord = [150, 98, 44], pli = [212, 166, 92];
    const clair = [250, 228, 172], tache = [190, 128, 60];

    // Le corps, ligne par ligne : une cloche, étroite en haut.
    const ligne = function (y) {
        const k = y / H;
        return { cx: Math.round(x0 + (xBas - x0) * k), demi: Math.max(1, Math.round((W / 2) * Math.sqrt(k))) };
    };
    for (let y = 0; y <= H; y++) {
        const l = ligne(y);
        pavePx(P, l.cx - l.demi - 1, y0 + y, 1, 1, bord);
        pavePx(P, l.cx - l.demi, y0 + y, l.demi * 2 + 1, 1, or);
        pavePx(P, l.cx + l.demi + 1, y0 + y, 1, 1, bord);
        if (y > 3) {
            pavePx(P, l.cx - Math.round(l.demi * 0.45), y0 + y, 1, 1, pli);    // deux plis
            pavePx(P, l.cx + Math.round(l.demi * 0.5), y0 + y, 1, 1, pli);
            pavePx(P, l.cx - Math.round(l.demi * 0.15), y0 + y, 1, 1, clair);  // le reflet
        }
    }

    // Quelques taches de cuisson, larges et douces.
    [[-0.6, 0.6], [0.3, 0.45], [0.7, 0.85], [-0.25, 0.9]].forEach(function (t) {
        const y = Math.round(t[1] * H);
        const l = ligne(y);
        pavePx(P, l.cx + Math.round(t[0] * l.demi) - 1, y0 + y, 3, 2, tache, 0.45);
    });

    // Le bas ondule (et cache le bord droit de la dernière ligne).
    const fin = ligne(H);
    for (let dx = -fin.demi - 1; dx <= fin.demi + 1; dx++) {
        const onde = Math.max(0, Math.round(1 + Math.sin(dx * 0.7 + time() * 4) * 1.2));
        if (Math.abs(dx) <= fin.demi) pavePx(P, fin.cx + dx, accroche + 1, 1, onde, or);
        pavePx(P, fin.cx + dx, accroche + 1 + onde, 1, 1, bord);
    }

    // Le bout pincé dans le bec.
    pavePx(P, x0 - 1, y0 - 1, 3, 2, bord);

    // Ses deux pattes, agrippées au bas de la crêpe.
    const p = 5;
    [-3, 3].forEach(function (d) {
        drawSprite({
            sprite: "patte_de_rosy",
            pos: vec2(Math.round(P.ox + (xBas + d - p / 2) * P.s), Math.round(P.oy + (accroche - p / 2) * P.s)),
            width: p * P.s, height: p * P.s,
        });
    });
}


// Rosy, pendue par les pattes, qui se balance — plus fort quand elle glisse.
function dessinerRosyPendue(P, etat, x, accroche) {

    const t = PERSONNAGES.rosy.taille * 56;
    const marge = t - ENVOL.rosyVisible;            // le vide au-dessus de ses oreilles
    const balance = Math.sin(time() * 2.6) * (6 + etat.glisse * 10) + (etat.p > 0.05 ? -4 : 0);

    // Au départ, ses pieds ne descendent pas sous le rebord.
    let y = accroche - marge;
    if (y + t > ENVOL.appui.y) y = ENVOL.appui.y - t;

    drawSprite({
        sprite: "rosy", frame: 0,
        pos: vec2(Math.round(P.ox + x * P.s), Math.round(P.oy + y * P.s)),
        width: t * P.s, height: t * P.s, anchor: "top",
        angle: etat.p > 0.03 ? balance : 0,
    });
}


function dessinerLesChutes(P, etat) {
    const a = ENVOL.appui;
    etat.chutes.forEach(function (c) {
        const t = time() - c.t0;
        if (t < 0) return;
        const x = Math.round(c.x + c.vx * t + Math.sin(t * 3 + c.dephasage) * 5);
        const y = Math.round(c.y + t * 16);
        // Elles disparaissent en passant la fenêtre : elles tombent DEDANS.
        const dedans = Math.max(0, (y - (a.y - 14)) / 14);
        const o = Math.max(0, 1 - dedans);
        if (o <= 0) return;
        if (c.type === "petale") {
            pavePx(P, x, y, 3, 2, [196, 34, 52], o);
            pavePx(P, x, y, 1, 1, [236, 90, 100], o);
        } else {
            pavePx(P, x, y, 6, 2, [240, 240, 244], o);
            pavePx(P, x, y + 1, 6, 1, [190, 192, 204], o);
            pavePx(P, x + 6, y + 1, 2, 1, [120, 120, 130], o);
        }
    });
}


/* ------------------------------------------------------------
   L'EASTER EGG — le témoin
   ------------------------------------------------------------
   Pour un prochain épisode (Evan : « pas sûr de continuer
   l'histoire du 8, mais le même univers »).

   La fenêtre juste à droite de celle de Klara, au même étage :
   chez le voisin. Au moment où la mouette arrache la crêpe, la
   lumière s'y allume, et une petite silhouette aux oreilles
   POINTUES se colle à la vitre. Ce n'est aucune des peluches de
   Klara (elles ont toutes les oreilles rondes ou tombantes). Elle
   suit la mouette des yeux, puis la lumière s'éteint.

   Personne n'en parle, nulle part. Quelqu'un, de l'autre côté du
   mur, a tout vu cette nuit-là — et on en fera ce qu'on voudra.
   ------------------------------------------------------------ */
const TEMOIN = { x: 140, appui: 114, fenetre: { x: 131, y: 74, l: 20, h: 41 } };

function dessinerLeTemoin(P, etat, bec) {

    const debut = etat.t0 + ENVOL.pique - 0.4;
    const t = time() - debut;
    if (t < 0) return;
    // Il s'en va quand la mouette est loin.
    const part = etat.phase !== "pique" ? Math.max(0, (etat.p - 0.22) / 0.06) : 0;
    const lumiere = Math.min(1, t / 0.3) * Math.max(0, 1 - part);
    if (lumiere <= 0) return;

    const f = TEMOIN.fenetre;
    pavePx(P, f.x, f.y, f.l, f.h, [255, 206, 128], 0.55 * lumiere);

    // La silhouette, un peu après la lumière.
    const o = Math.min(1, Math.max(0, (t - 0.5) / 0.3)) * lumiere;
    if (o <= 0) return;
    const sombre = [26, 20, 22];
    const x = TEMOIN.x, y = TEMOIN.appui;
    // Elle tourne la tête vers la mouette.
    const regard = bec.x > x + 20 ? 1 : (bec.x < x - 20 ? -1 : 0);

    pavePx(P, x - 5, y - 8, 10, 8, sombre, o);          // le corps
    pavePx(P, x - 4, y - 9, 8, 1, sombre, o);
    pavePx(P, x - 4 + regard, y - 15, 8, 6, sombre, o); // la tête
    pavePx(P, x - 3 + regard, y - 16, 6, 1, sombre, o);
    // les oreilles, pointues
    pavePx(P, x - 4 + regard, y - 18, 2, 2, sombre, o);
    pavePx(P, x - 4 + regard, y - 19, 1, 1, sombre, o);
    pavePx(P, x + 2 + regard, y - 18, 2, 2, sombre, o);
    pavePx(P, x + 3 + regard, y - 19, 1, 1, sombre, o);
    // deux yeux qui brillent
    pavePx(P, x - 2 + regard * 2, y - 13, 1, 1, [255, 240, 200], o);
    pavePx(P, x + 1 + regard * 2, y - 13, 1, 1, [255, 240, 200], o);
}


// Des traits de vent qui filent : on sent la vitesse.
function dessinerLeVent(P, v, etat) {
    const n = 7;
    for (let i = 0; i < n; i++) {
        const t = (time() * 1.1 + i / n) % 1;
        const x = v.x + v.l * (1 - t) - 40;
        const y = v.y + v.h * ((i * 0.37) % 1);
        drawRect({ pos: vec2(Math.round(x), Math.round(y)), width: Math.round(30 + (i % 3) * 14), height: 2, color: rgb(200, 210, 230), opacity: 0.12 + (i % 2) * 0.06 });
    }
}
