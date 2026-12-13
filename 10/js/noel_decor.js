/* ============================================================
   LE DÉCOR DE NOËL — chapitre 3
   ============================================================
   Tout ce que le chapitre 3 ajoute au monde, peint au chargement
   comme le reste (pixels.js) :

     le sapin        tordu, gratuit, « zu verschenken »
     les icônes      la guirlande, le ruban, les pommes de pin…
                     LA MÊME planche sert à l'inventaire et aux
                     décorations accrochées dans le sapin
     la cour         la cour d'octobre, sous la neige (cour.js)
     le salon        vu de face, pour les petits jeux
     Bernard         le chien du voisin
     la musique      les trois morceaux d'Evan (musiqueDeNoel) ; et si
                     l'un d'eux n'arrive pas, une boîte à musique
                     fabriquée note par note
                     (« O Tannenbaum » et « Stille Nacht », deux
                     airs du domaine public)
   ============================================================ */


/* ------------------------------------------------------------
   LES COULEURS DE LA GUIRLANDE
   ------------------------------------------------------------ */
const COULEURS_GUIRLANDE = [
    [255, 196, 92], [236, 92, 84], [120, 196, 132], [126, 176, 255], [255, 224, 150],
];


/* ============================================================
   LE SAPIN
   ============================================================
   104 x 132 pixels, à l'échelle du monde (Bob en fait 45 : le
   sapin est presque trois fois plus haut que lui). Cinq étages de
   branches, un sommet qui penche et un trou à droite : c'est pour
   ça que personne n'en voulait.
   ============================================================ */
const SAPIN = { L: 104, H: 132, pied: 118, sommet: { x: 57, y: 9 } };

const ETAGES_SAPIN = [0, 1, 2, 3, 4].map(function (i) {
    return { haut: 10 + i * 20, bas: 42 + i * 19, de: 3 + i * 5, a: 15 + i * 8 };
});

// L'axe du sapin : droit en bas, il part sur le côté en haut.
function axeDuSapin(y) {
    const k = Math.max(0, 1 - y / 60);
    return 52 + k * k * 6;
}

// La demi-largeur du feuillage à cette hauteur (0 hors du sapin).
function demiSapin(y) {
    let demi = 0;
    ETAGES_SAPIN.forEach(function (e) {
        if (y < e.haut || y > e.bas) return;
        demi = Math.max(demi, e.de + (e.a - e.de) * (y - e.haut) / (e.bas - e.haut));
    });
    return demi;
}

function dansLeSapin(x, y) {
    return Math.abs(x - axeDuSapin(y)) < demiSapin(y) - 2;
}


function peindreLeSapin(neige) {

    const t = nouvelleToile(SAPIN.L, SAPIN.H);
    const ctx = t.ctx;
    const alea = hasardFixe(20261214);

    // le tronc
    pave(ctx, 47, 110, 10, 22, [46, 30, 24]);
    pave(ctx, 48, 110, 8, 22, [96, 66, 46]);
    pave(ctx, 49, 110, 2, 22, [126, 90, 62]);

    const bord = [12, 34, 30], sombre = [24, 66, 48], moyen = [40, 96, 62], clair = [78, 142, 86];

    for (let i = ETAGES_SAPIN.length - 1; i >= 0; i--) {
        const e = ETAGES_SAPIN[i];
        const bas = [];

        // Le bas de l'étage est dentelé : chaque branche retombe.
        for (let x = 0; x < SAPIN.L; x++) bas[x] = e.bas - Math.abs(((x + i * 3) % 9) - 4) - Math.floor(alea() * 2);

        for (let y = e.haut; y <= e.bas; y++) {
            const k = (y - e.haut) / (e.bas - e.haut);
            const axe = axeDuSapin(y);
            let gauche = e.de + (e.a - e.de) * k + Math.floor(alea() * 2);
            let droite = e.de + (e.a - e.de) * k + Math.floor(alea() * 2);
            // le trou, à droite, au milieu : la branche qui manque
            if (i === 3) droite -= 9 * Math.sin(Math.PI * k);

            for (let x = Math.round(axe - gauche); x <= axe + droite; x++) {
                if (y > bas[x]) continue;
                const lateral = (x - axe) / Math.max(1, e.a);
                const auBord = x <= axe - gauche + 1 || x >= axe + droite - 1 || y >= bas[x] - 1;
                let c;
                if (auBord) c = bord;
                else {
                    const l = 0.62 - lateral * 0.55 - k * 0.45 + (alea() - 0.5) * 0.5;
                    c = l > 0.62 ? clair : (l > 0.18 ? moyen : sombre);
                }
                pixel(ctx, x, y, c);
            }
        }

        // quelques aiguilles claires, en biais
        for (let n = 0; n < 10 + i * 6; n++) {
            const y = e.haut + 6 + alea() * (e.bas - e.haut - 10);
            const demi = (e.de + (e.a - e.de) * (y - e.haut) / (e.bas - e.haut)) - 4;
            const x = axeDuSapin(y) + (alea() * 2 - 1) * demi;
            const s = x < axeDuSapin(y) ? -1 : 1;
            trait(ctx, x, y, x + s * 3, y + 2, alea() > 0.5 ? clair : moyen);
        }

        if (neige) {
            for (let x = 0; x < SAPIN.L; x++) {
                const d = Math.abs(x - axeDuSapin(e.bas));
                if (d > e.a - 3 || alea() < 0.22) continue;
                const y = bas[x] - 5 - Math.floor(alea() * 3) - Math.round((1 - d / e.a) * 4);
                pave(ctx, x, y, 1, 3, [236, 242, 252]);
                pixel(ctx, x, y + 3, [176, 194, 224]);
            }
        }
    }

    // la pointe, qui penche
    trait(ctx, 56, 14, 58, 5, bord);
    trait(ctx, 57, 14, 59, 6, moyen);
    return t.toile;
}

loadSprite("sapin_noel", peindreLeSapin(false));
loadSprite("sapin_neige", peindreLeSapin(true));


// Le seau gris de la serpillière, qui sert de pied.
(function () {
    const t = nouvelleToile(38, 26);
    const ctx = t.ctx;
    for (let y = 2; y < 26; y++) {
        const demi = 18 - Math.round((y - 2) * 0.22);
        pave(ctx, 19 - demi, y, demi * 2, 1, [52, 54, 62]);
        pave(ctx, 19 - demi + 1, y, demi * 2 - 2, 1, [142, 146, 154]);
        pave(ctx, 19 - demi + 3, y, 4, 1, [188, 192, 198]);
        pave(ctx, 19 + demi - 6, y, 5, 1, [108, 112, 122]);
    }
    pave(ctx, 0, 0, 38, 4, [52, 54, 62]);
    pave(ctx, 1, 1, 36, 2, [188, 192, 198]);
    pave(ctx, 4, 25, 30, 1, [52, 54, 62]);
    // un ruban doré autour
    pave(ctx, 4, 12, 30, 4, [216, 176, 96]);
    pave(ctx, 4, 15, 30, 1, [160, 120, 60]);
    loadSprite("seau_gris", t.toile);
})();


/* Les ampoules : des rangées qui pendent un peu au milieu. */
const AMPOULES = (function () {
    const liste = [];
    [30, 48, 66, 84, 102].forEach(function (y, rang) {
        const demi = demiSapin(y) - 4;
        const n = 3 + rang;
        for (let i = 0; i < n; i++) {
            const k = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
            liste.push({
                x: axeDuSapin(y) + k * demi,
                y: y + (1 - k * k) * 5 + k * 3,
                c: COULEURS_GUIRLANDE[(i + rang * 2) % COULEURS_GUIRLANDE.length],
                rang: rang,
            });
        }
    });
    return liste;
})();


/* ------------------------------------------------------------
   dessinerLeSapin(P, x, yBas, o)
   ------------------------------------------------------------
   P est le repère des petits jeux (P.s, P.ox, P.oy : voir pavePx).
   x, yBas : le milieu du pied, dans ce repère.

     o.neige   la version du dehors
     o.seau    planté dans le seau
     o.decos   [{ type, x, y }] (en pixels du sapin)
     o.fil     la guirlande est posée (éteinte)
     o.allume  de 0 à 1
     o.etoile  l'étoile de paille est en haut
   ------------------------------------------------------------ */
function coinDuSapin(x, yBas, seau) {
    return { x: x - SAPIN.L / 2, y: yBas - SAPIN.H - (seau ? 6 : 0) };
}

function imagePx(P, nom, x, y, l, h, plus) {
    drawSprite(Object.assign({
        sprite: nom,
        pos: vec2(P.ox + x * P.s, P.oy + y * P.s),
        width: l * P.s, height: h * P.s,
    }, plus || {}));
}

function dessinerLeSapin(P, x, yBas, o) {

    o = o || {};
    const c = coinDuSapin(x, yBas, o.seau);
    imagePx(P, o.neige ? "sapin_neige" : "sapin_noel", c.x, c.y, SAPIN.L, SAPIN.H);
    if (o.seau) imagePx(P, "seau_gris", x - 19, yBas - 24, 38, 26);

    if (o.fil) {
        let avant = null;
        AMPOULES.forEach(function (a) {
            if (avant && avant.rang === a.rang) {
                drawLine({
                    p1: vec2(P.ox + (c.x + avant.x) * P.s, P.oy + (c.y + avant.y) * P.s),
                    p2: vec2(P.ox + (c.x + a.x) * P.s, P.oy + (c.y + a.y) * P.s),
                    width: Math.max(1, P.s * 0.8), color: rgb(20, 44, 34),
                });
            }
            avant = a;
            pavePx(P, c.x + a.x - 1, c.y + a.y, 3, 3, assombrir(a.c, 0.45));
        });
    }

    (o.decos || []).forEach(function (d) { dessinerUneDeco(P, d.type, c.x + d.x, c.y + d.y, 13); });

    if (o.etoile) {
        dessinerUneDeco(P, "etoile_paille", c.x + SAPIN.sommet.x + 1, c.y + SAPIN.sommet.y - 5, 22);
    }
}

// La lumière du sapin : à dessiner PAR-DESSUS la nuit.
function dessinerLesLumieresDuSapin(P, x, yBas, allume, seau) {

    if (!allume) return;
    const c = coinDuSapin(x, yBas, seau);

    for (let i = 4; i >= 1; i--) {
        drawCircle({
            pos: vec2(P.ox + x * P.s, P.oy + (yBas - 66) * P.s), radius: (26 + i * 22) * P.s,
            color: rgb(255, 190, 96), opacity: 0.035 * allume,
        });
    }

    AMPOULES.forEach(function (a, i) {
        const vie = 0.72 + 0.28 * Math.sin(time() * 2 + i * 1.7);
        const px = vec2(P.ox + (c.x + a.x + 0.5) * P.s, P.oy + (c.y + a.y + 1.5) * P.s);
        drawCircle({ pos: px, radius: 6 * P.s, color: rgb(...a.c), opacity: 0.16 * vie * allume });
        drawCircle({ pos: px, radius: 3.2 * P.s, color: rgb(...a.c), opacity: 0.35 * vie * allume });
        pavePx(P, c.x + a.x - 1, c.y + a.y, 3, 3, a.c, allume);
        pavePx(P, c.x + a.x - 1, c.y + a.y, 1, 1, [255, 250, 230], allume * vie);
    });
}


/* ============================================================
   LES ICÔNES, QUI SONT AUSSI LES DÉCORATIONS
   ============================================================
   Douze cases de 16 pixels, peintes x4 : 64 px la case, comme les
   deux autres planches d'icônes (moteur.js).
   ============================================================ */
const ICONES_NOEL = {
    guirlande: 0, biscuit: 1, ruban: 2, pommes: 3,
    popcorn: 4, etoile_papier: 5, bougie: 6, etoile_paille: 7,
    seau: 8, papier: 9, lettres: 10, rouleau: 11,
};

const PEINTRES_NOEL = {

    guirlande: function (c) {
        trait(c, 1, 4, 5, 8, [30, 60, 44]); trait(c, 5, 8, 10, 8, [30, 60, 44]); trait(c, 10, 8, 14, 4, [30, 60, 44]);
        trait(c, 2, 12, 7, 14, [30, 60, 44]); trait(c, 7, 14, 13, 11, [30, 60, 44]);
        [[2, 6, 0], [6, 10, 1], [10, 10, 2], [13, 6, 3], [4, 14, 4], [10, 13, 0]].forEach(function (a) {
            rond(c, a[0], a[1], 1, COULEURS_GUIRLANDE[a[2]], COULEURS_GUIRLANDE[a[2]]);
            pixel(c, a[0], a[1], [255, 250, 230]);
        });
    },

    biscuit: function (c) {
        rond(c, 8, 8, 6, [214, 152, 84], [104, 60, 30]);
        disque(c, 7, 7, 4, [232, 178, 108]);
        [[5, 6], [9, 5], [10, 9], [6, 10], [8, 8]].forEach(function (p) { pave(c, p[0], p[1], 2, 1, [96, 48, 34]); });
        pave(c, 12, 3, 4, 4, [0, 0, 0, 0]);
    },

    ruban: function (c) {
        const b = [110, 20, 34], r = [206, 50, 62], l = [240, 122, 122];
        boite(c, 1, 3, 6, 6, r, b); boite(c, 9, 3, 6, 6, r, b);
        pave(c, 2, 4, 2, 1, l); pave(c, 12, 4, 2, 1, l);
        trait(c, 7, 8, 4, 14, b); trait(c, 6, 8, 3, 14, r); trait(c, 8, 8, 11, 14, b); trait(c, 9, 8, 12, 14, r);
        boite(c, 6, 4, 4, 5, l, b);
    },

    pommes: function (c) {
        pave(c, 7, 0, 2, 3, [90, 62, 40]);
        [[4, 3, 8], [3, 5, 10], [2, 7, 12], [3, 9, 10], [4, 11, 8], [6, 13, 4]].forEach(function (l, i) {
            paveArrondi(c, l[0], l[1], l[2], 3, [66, 38, 26]);
            for (let x = l[0] + 1 + (i % 2); x < l[0] + l[2] - 1; x += 3) pave(c, x, l[1] + 1, 2, 1, [170, 112, 68]);
        });
        pave(c, 4, 3, 3, 1, [236, 242, 252]); pave(c, 3, 7, 2, 1, [236, 242, 252]);
    },

    popcorn: function (c) {
        trait(c, 0, 3, 15, 5, [150, 60, 60]);
        [[2, 5], [7, 6], [12, 6]].forEach(function (p) {
            disque(c, p[0], p[1], 2, [150, 112, 60]);
            disque(c, p[0], p[1], 1, [252, 240, 200]);
            pixel(c, p[0] - 1, p[1] - 1, [255, 255, 246]); pixel(c, p[0] + 1, p[1] + 1, [244, 206, 120]);
        });
        [[4, 10], [10, 11]].forEach(function (p) {
            disque(c, p[0], p[1], 2, [150, 112, 60]);
            disque(c, p[0], p[1], 1, [252, 240, 200]);
        });
        trait(c, 1, 9, 14, 11, [150, 60, 60]);
    },

    etoile_papier: function (c) {
        etoileEnPixels(c, 8, 8, 7, [52, 74, 130]);
        etoileEnPixels(c, 8, 8, 5.4, [152, 190, 246]);
        pave(c, 6, 6, 2, 2, [214, 230, 255]);
    },

    bougie: function (c) {
        boite(c, 5, 6, 6, 9, [246, 196, 206], [132, 70, 92]);
        pave(c, 6, 8, 4, 1, [226, 120, 146]); pave(c, 6, 11, 4, 1, [226, 120, 146]);
        pave(c, 7, 4, 1, 2, [60, 40, 40]);
        pave(c, 6, 1, 3, 3, [255, 178, 72]); pixel(c, 7, 0, [255, 178, 72]); pixel(c, 7, 2, [255, 246, 190]);
        pave(c, 6, 7, 1, 6, [255, 226, 230]);
    },

    etoile_paille: function (c) {
        const o = [120, 78, 24], p = [232, 190, 96], l = [255, 232, 160];
        [[8, 0, 8, 15], [0, 8, 15, 8], [2, 2, 13, 13], [13, 2, 2, 13]].forEach(function (b) {
            trait(c, b[0] + 1, b[1], b[2] + 1, b[3], o);
            trait(c, b[0], b[1], b[2], b[3], p);
        });
        rond(c, 8, 8, 2, l, [186, 44, 54]);
    },

    seau: function (c) {
        trait(c, 2, 5, 5, 1, [120, 120, 130]); trait(c, 5, 1, 10, 1, [120, 120, 130]); trait(c, 10, 1, 13, 5, [120, 120, 130]);
        for (let y = 5; y < 15; y++) {
            const d = 7 - Math.floor((y - 5) / 4);
            pave(c, 8 - d, y, d * 2, 1, [52, 54, 62]);
            pave(c, 9 - d, y, d * 2 - 2, 1, [142, 146, 154]);
            pave(c, 10 - d, y, 2, 1, [188, 192, 198]);
        }
    },

    papier: function (c) {
        boite(c, 4, 1, 10, 13, [236, 230, 216], [96, 84, 80]);
        boite(c, 2, 3, 10, 13, [252, 248, 238], [96, 84, 80]);
        [6, 8, 10, 12].forEach(function (y) { pave(c, 4, y, 6, 1, [176, 168, 170]); });
    },

    lettres: function (c) {
        boite(c, 1, 4, 14, 10, [252, 244, 230], [104, 72, 66]);
        trait(c, 2, 5, 8, 10, [190, 160, 146]); trait(c, 14, 5, 8, 10, [190, 160, 146]);
        rond(c, 8, 9, 2, [204, 48, 60], [116, 22, 34]);
    },

    rouleau: function (c) {
        boite(c, 2, 5, 12, 7, [206, 50, 62], [110, 20, 34]);
    },
};

function etoileEnPixels(c, cx, cy, r, coul) {
    for (let y = -8; y <= 8; y++) {
        for (let x = -8; x <= 8; x++) {
            const a = Math.atan2(y, x) + Math.PI / 2;
            const onde = (Math.cos(a * 5) + 1) / 2;
            if (Math.hypot(x, y) <= r * (0.48 + 0.52 * onde)) pixel(c, cx + x, cy + y, coul);
        }
    }
}

(function () {
    const t = nouvelleToile(64 * 4, 64 * 3);
    t.ctx.scale(4, 4);
    Object.keys(ICONES_NOEL).forEach(function (nom) {
        const n = ICONES_NOEL[nom];
        t.ctx.save();
        t.ctx.translate((n % 4) * 16, Math.floor(n / 4) * 16);
        PEINTRES_NOEL[nom](t.ctx);
        t.ctx.restore();
    });
    loadSprite("icones_noel", t.toile, { sliceX: 4, sliceY: 3 });
})();

function dessinerUneDeco(P, type, x, y, taille, opacite) {
    drawSprite({
        sprite: "icones_noel", frame: ICONES_NOEL[type],
        pos: vec2(P.ox + x * P.s, P.oy + y * P.s),
        width: taille * P.s, height: taille * P.s, anchor: "center",
        opacity: opacite === undefined ? 1 : opacite,
    });
}


/* ============================================================
   LA COUR SOUS LA NEIGE
   ============================================================ */
loadSprite("cour_neige", peindreLaCour({ sansCorde: true, neige: true }));


/* ============================================================
   LA NEIGE QUI TOMBE
   ============================================================
   Chaque flocon est une formule, pas un objet : sa place se
   calcule d'après l'heure. Rien à stocker, rien à nettoyer.

   zone = { x, y, l, h } en pixels d'écran (ou du monde).
   ============================================================ */
function neigerSur(zone, nombre, taille, vitesse, opacite, vent) {
    const t = time();
    for (let i = 0; i < nombre; i++) {
        const a = (i * 0.6180339) % 1, b = (i * 0.7548776) % 1, c = (i * 0.5698402) % 1;
        const chute = vitesse * (0.6 + c * 0.8);
        const y = (b * zone.h + t * chute) % zone.h;
        let x = a * zone.l + Math.sin(t * (0.5 + c) + i) * taille * 4 + (vent || 0) * t;
        x = ((x % zone.l) + zone.l) % zone.l;
        const r = Math.max(1, Math.round(taille * (0.5 + c)));
        drawRect({
            pos: vec2(zone.x + x, zone.y + y), width: r, height: r,
            color: rgb(244, 248, 255), opacity: opacite * (0.5 + c * 0.5),
        });
    }
}


/* ============================================================
   L'APPARTEMENT : la neige derrière les vitres
   ============================================================ */
function poserLaNeigeAuxFenetres() {

    const vitres = [[4, 3], [8, 3], [12, 3], [21, 4]].map(function (f) {
        return { x: f[0] * TAILLE_TUILE + 4, y: -18, l: f[1] * TAILLE_TUILE - 8, h: 44 };
    });

    add([
        pos(0, 0),
        z(Z_DECOR + TAILLE_TUILE + 2),
        {
            draw: function () {
                vitres.forEach(function (v) {
                    drawRect({ pos: vec2(v.x, v.y), width: v.l, height: v.h, color: rgb(40, 52, 92), opacity: 0.86 });
                    drawRect({ pos: vec2(v.x, v.y + v.h * 0.55), width: v.l, height: v.h * 0.45, color: rgb(96, 112, 160), opacity: 0.35 });
                    neigerSur(v, Math.round(v.l / 3.4), 1.5, 13, 0.95);
                    // la neige posée sur le rebord, et les montants
                    drawRect({ pos: vec2(v.x, v.y + v.h - 5), width: v.l, height: 5, color: rgb(232, 240, 252) });
                    drawRect({ pos: vec2(v.x, v.y + v.h - 1), width: v.l, height: 1, color: rgb(170, 188, 220) });
                    for (let x = v.x + 28; x < v.x + v.l - 8; x += 32) {
                        drawRect({ pos: vec2(x - 1, v.y), width: 2, height: v.h, color: rgb(108, 110, 133) });
                    }
                });
            },
        },
    ]);
}


/* ------------------------------------------------------------
   Deux nuits d'hiver : avant le sapin allumé, et après.
   ------------------------------------------------------------
   Plus chaudes que celles d'octobre : le four de Fraisy tourne, et
   la neige renvoie la lumière de la ville par les fenêtres.
   ------------------------------------------------------------ */
const LUMIERES_NOEL = [
    { x: 1.6, y: 4.4, rayon: 4.2, etire: 1, efface: 0.97, couleur: [255, 190, 96], teinte: 0.34 },
    { x: 5.5, y: 2.2, rayon: 2.8, etire: 1.7, efface: 0.6, couleur: [190, 208, 255], teinte: 0.16 },
    { x: 9.5, y: 2.2, rayon: 2.8, etire: 1.7, efface: 0.6, couleur: [190, 208, 255], teinte: 0.16 },
    { x: 13.5, y: 2.2, rayon: 2.8, etire: 1.7, efface: 0.6, couleur: [190, 208, 255], teinte: 0.16 },
    { x: 24, y: 3, rayon: 5, etire: 0.9, efface: 0.95, couleur: [255, 160, 84], teinte: 0.34 },
    { x: 10, y: 8.5, rayon: 4.4, etire: 0.9, efface: 0.7, couleur: [255, 196, 120], teinte: 0.2 },
    { x: 23, y: 16, rayon: 1.6, etire: 0.5, efface: 0.6, couleur: [255, 186, 120], teinte: 0.25 },
];

loadSprite("nuit_noel", dessinerLeVoileDeNuit(PIECES.studio, LUMIERES_NOEL));
loadSprite("nuit_sapin", dessinerLeVoileDeNuit(PIECES.studio, [
    { x: 13.5, y: 3, rayon: 10.5, etire: 0.95, efface: 1, couleur: [255, 184, 92], teinte: 0.4 },
].concat(LUMIERES_NOEL)));


/* ============================================================
   LE SALON VU DE FACE — le décor des petits jeux et du matin
   ============================================================ */
const SALON = { L: 420, H: 200, sol: 138, pieds: 176, sapin: 232, fenetre: { x: 96, y: 34, l: 78, h: 66 } };

(function () {
    const t = nouvelleToile(SALON.L, SALON.H);
    const ctx = t.ctx;
    const alea = hasardFixe(1412);

    // le mur crème, en bandes
    pave(ctx, 0, 0, SALON.L, SALON.sol, [226, 206, 182]);
    for (let x = 0; x < SALON.L; x += 14) pave(ctx, x, 0, 6, SALON.sol, [233, 215, 192]);
    for (let i = 0; i < 260; i++) pixel(ctx, alea() * SALON.L, alea() * SALON.sol, [214, 192, 168]);
    pave(ctx, 0, SALON.sol - 10, SALON.L, 10, [246, 238, 228]);
    pave(ctx, 0, SALON.sol - 10, SALON.L, 1, [190, 168, 150]);
    pave(ctx, 0, SALON.sol - 2, SALON.L, 2, [160, 134, 116]);

    // le parquet
    for (let y = SALON.sol; y < SALON.H; y += 8) {
        pave(ctx, 0, y, SALON.L, 8, [190, 142, 98]);
        pave(ctx, 0, y, SALON.L, 1, [146, 102, 68]);
        for (let x = (y % 16) * 3 - 30; x < SALON.L; x += 54 + Math.floor(alea() * 10)) pave(ctx, x, y, 1, 8, [146, 102, 68]);
        for (let i = 0; i < 16; i++) pave(ctx, alea() * SALON.L, y + 2 + alea() * 4, 8 + alea() * 14, 1, [204, 158, 114]);
    }

    // le tapis blanc
    for (let y = 0; y < 34; y++) {
        const k = (y - 17) / 17;
        const demi = 132 * Math.sqrt(Math.max(0, 1 - k * k * 0.5)) + (alea() - 0.5) * 5;
        pave(ctx, 210 - demi, 156 + y, demi * 2, 1, y > 30 ? [204, 194, 188] : [244, 239, 234]);
    }
    for (let i = 0; i < 420; i++) pave(ctx, 88 + alea() * 244, 158 + alea() * 28, 2, 1, alea() > 0.5 ? [255, 253, 250] : [226, 218, 212]);

    // l'encadrement de la fenêtre (la nuit est dessinée par-dessus, à l'image)
    const f = SALON.fenetre;
    boite(ctx, f.x - 6, f.y - 6, f.l + 12, f.h + 12, [248, 242, 234], [140, 116, 104]);
    pave(ctx, f.x - 10, f.y + f.h + 4, f.l + 20, 6, [250, 246, 240]);
    pave(ctx, f.x - 10, f.y + f.h + 9, f.l + 20, 1, [150, 126, 112]);
    // deux rideaux rouges
    [[f.x - 22, 1], [f.x + f.l + 4, -1]].forEach(function (r) {
        for (let x = 0; x < 18; x++) {
            const pli = Math.sin(x * 1.1) > 0.2;
            pave(ctx, r[0] + x, f.y - 12, 1, f.h + 34, pli ? [176, 52, 58] : [146, 38, 48]);
        }
        pave(ctx, r[0], f.y - 12, 18, 2, [104, 26, 36]);
    });
    pave(ctx, f.x - 28, f.y - 16, f.l + 56, 4, [122, 88, 62]);

    // une étagère avec trois livres et une plante, à droite
    pave(ctx, 318, 78, 64, 4, [122, 88, 62]);
    [[324, 18, [94, 124, 160]], [332, 22, [196, 112, 96]], [340, 16, [214, 180, 110]]].forEach(function (l) {
        boite(ctx, l[0], 78 - l[1], 7, l[1], l[2], assombrir(l[2], 0.45));
    });
    boite(ctx, 360, 66, 12, 12, [206, 138, 106], [110, 66, 50]);
    for (let i = 0; i < 9; i++) trait(ctx, 366, 66, 357 + i * 2.4, 52 + Math.abs(i - 4) * 2, [86, 132, 88]);

    loadSprite("salon_noel", t.toile);
})();


/* Le repère P du salon, cadré sur focusX. besoinL x besoinH est ce
   qu'il faut absolument voir (en pixels du salon). */
// reserve : des pixels d'écran à laisser libres en bas (les enveloppes).
function cadrerLeSalon(focusX, besoinL, besoinH, reserve) {
    const L = width(), H = height() - (reserve || 0);
    const s = Math.max(Math.min(L / besoinL, H / besoinH), L / SALON.L);
    let ox = L / 2 - focusX * s;
    ox = Math.min(0, Math.max(L - SALON.L * s, ox));
    const oy = Math.round(H - (H - besoinH * s) * 0.35 - (SALON.pieds + 14) * s);
    return { s: s, ox: Math.round(ox), oy: oy };
}

// o.jour : 0 = la nuit, 1 = le matin. o.chaud : la lumière du sapin.
function dessinerLeSalon(P, o) {

    o = o || {};
    const L = width(), H = height();
    drawRect({ pos: vec2(0, 0), width: L, height: Math.max(0, P.oy + 4), color: rgb(229, 210, 186) });
    const bas = P.oy + SALON.H * P.s;
    if (bas < H) drawRect({ pos: vec2(0, bas - 2), width: L, height: H - bas + 2, color: rgb(186, 138, 95) });
    imagePx(P, "salon_noel", 0, 0, SALON.L, SALON.H);

    // la fenêtre
    const f = SALON.fenetre, j = o.jour || 0;
    pavePx(P, f.x, f.y, f.l, f.h, melanger([36, 46, 84], [214, 222, 240], j));
    pavePx(P, f.x, f.y + f.h * 0.6, f.l, f.h * 0.4, melanger([84, 100, 148], [250, 226, 206], j), 0.55);
    neigerSur({ x: P.ox + f.x * P.s, y: P.oy + f.y * P.s, l: f.l * P.s - 2 * P.s, h: f.h * P.s - 4 * P.s }, 36, 1.6 * P.s, 12 * P.s, 0.95);
    pavePx(P, f.x, f.y + f.h - 6, f.l, 6, [238, 244, 254]);
    pavePx(P, f.x + f.l / 2 - 1, f.y, 3, f.h, [248, 242, 234]);
    pavePx(P, f.x, f.y + f.h / 2 - 1, f.l, 3, [248, 242, 234]);

    // la nuit dans la pièce
    const nuit = (1 - j) * (0.42 - 0.2 * (o.chaud || 0));
    if (nuit > 0) drawRect({ pos: vec2(0, 0), width: L, height: H, color: rgb(34, 24, 56), opacity: nuit });
    if (j > 0) drawRect({ pos: vec2(0, 0), width: L, height: H, color: rgb(255, 216, 168), opacity: j * 0.1 });
}


/* ------------------------------------------------------------
   Une peluche, posée par les pieds, dans un repère P.
   ------------------------------------------------------------ */
function dessinerPelucheEn(P, cle, image, x, yPieds, plus) {
    const cote = CASES_PELUCHES[cle] / FINESSE_PELUCHES;
    drawSprite(Object.assign({
        sprite: apparenceDe(cle), frame: image,
        pos: vec2(P.ox + x * P.s, P.oy + yPieds * P.s),
        width: cote * P.s, height: cote * P.s, anchor: "bot",
    }, plus || {}));
}

// Le côté d'une case de chaque planche (assets/peluches/*_anim.png / 4).
const CASES_PELUCHES = {
    bluey: 76, bob: 116, cakey: 136, doudou: 108, fraisy: 80, rosy: 92, samsam: 164, bernard: 84, barty: 72,
};


/* ============================================================
   BERNARD — le chien en peluche du voisin
   ============================================================
   La petite silhouette à la fenêtre de la fin du chapitre 2
   (le TÉMOIN, jeu_envol.js), c'était lui.

   Sa planche vient d'Evan : outils/detourer_bernard.ps1 l'a
   détourée, refaire_peluches.ps1 l'a mise aux dimensions du jeu.
   ============================================================ */
(function () {
    const optionsPlanche = { sliceX: 4, sliceY: 4, anims: ANIMS_PELUCHE };
    loadSprite("bernard", "assets/peluches/bernard_anim.png", optionsPlanche);
    loadSprite("portrait_bernard", "assets/peluches/portraits/bernard.png");
    // Il a un dessin et un portrait, comme les autres.
    PELUCHES_DESSINEES.push("bernard");
    STYLES_IDLE.bernard = "regarde";

    // Barty a sa vraie planche, tirée de celle de Cakey (outils/faire_barty.ps1).
    loadSprite("barty", "assets/peluches/barty_anim.png", optionsPlanche);
    loadSprite("portrait_barty", "assets/peluches/portraits/barty.png");
    PELUCHES_DESSINEES.push("barty");
    STYLES_IDLE.barty = STYLES_IDLE.cakey;

    // La luge, dessinée par Evan (outils/detourer_noel.ps1). Le sapin
    // couché a le tronc à gauche. Les obstacles : intacts en haut,
    // renversés en bas.
    loadSprite("sapin_couche", "assets/noel/sapin_couche.png");
    loadSprite("obstacles_noel", "assets/noel/obstacles.png", { sliceX: 4, sliceY: 2 });
})();


/* ------------------------------------------------------------
   musiqueDeNoel("noel_neige") : à appeler à chaque image. Le
   morceau est téléchargé la première fois ; d'ici là, silence. On
   n'en garde qu'un en mémoire à la fois (décodé, il pèse 60 Mo :
   un iPhone n'aimerait pas en porter trois). Introuvable ? La
   boîte à musique joue à sa place.
   ------------------------------------------------------------ */
const musiquesDeNoel = {};       // nom -> "arrive" | "prete" | "ratee"

function musiqueDeNoel(nom) {

    if (!son.ctx) return;
    if (musiquesDeNoel[nom] === "ratee") { tournerLaBoiteAMusique(0.9); return; }

    if (son.musiqueEnCours !== nom) {
        const avant = son.musiqueEnCours;
        arreterBoucle(avant);
        if (SONS[avant].noel) { delete son.tampons[SONS[avant].fichier]; delete musiquesDeNoel[avant]; }
        son.musiqueEnCours = nom;
        son.pousseMusique = null;
    }
    if (musiquesDeNoel[nom]) return;

    musiquesDeNoel[nom] = "arrive";
    const fichier = SONS[nom].fichier;
    fetch("assets/sounds/" + fichier)
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(function (b) { return son.ctx.decodeAudioData(b); })
        .then(function (tampon) {
            if (son.musiqueEnCours !== nom) { delete musiquesDeNoel[nom]; return; }   // déjà reparti
            son.tampons[fichier] = tampon;
            musiquesDeNoel[nom] = "prete";
            son.pousseMusique = null;
            demarrerBoucle(nom);
        })
        .catch(function () { musiquesDeNoel[nom] = "ratee"; });
}


/* ============================================================
   LA BOÎTE À MUSIQUE
   ============================================================
   Deux airs du domaine public, joués note par note par le
   navigateur. Chaque note : [hauteur MIDI, durée en temps] ;
   0 = un silence. Puis une basse par mesure (trois temps).
   ============================================================ */
const AIRS_DE_NOEL = (function () {

    const a = [[65, .75], [65, .25], [65, 1.5], [67, .5], [69, .75], [69, .25], [69, 1.5], [69, .5],
        [67, .5], [69, .5], [70, 1], [64, 1], [67, 1], [65, 1], [0, .5]];
    const b = [[72, .5], [72, .5], [69, .5], [74, 1.5], [72, .5], [72, .5], [70, .5], [70, 1.5], [70, .5],
        [70, .5], [67, .5], [72, 1.5], [70, .5], [70, .5], [69, .5], [69, 1], [0, .5], [60, .5]];
    const tannenbaum = {
        temps: 0.66, avant: [[60, .5]],
        notes: [].concat(a, [[60, .5]], a, b, a, [[0, .5], [0, 3]]),
        basses: [41, 41, 48, 41, 41, 41, 48, 41, 41, 48, 48, 41, 41, 41, 48, 41],
    };

    const douce = [[67, 1.5], [69, .5], [67, 1], [64, 3]];
    const milieu = [[69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1]];
    const nacht = {
        temps: 0.52, avant: [],
        notes: [].concat(douce, douce, [[74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3]],
            milieu, douce, milieu, douce,
            [[74, 2], [74, 1], [77, 1.5], [74, .5], [71, 1], [72, 3], [76, 3]],
            [[72, 1.5], [67, .5], [64, 1], [67, 1.5], [65, .5], [62, 1], [60, 3], [0, 3]]),
        basses: [48, 48, 48, 48, 43, 43, 48, 48, 41, 41, 48, 48, 41, 41, 48, 48, 43, 43, 48, 48, 48, 43, 48],
    };
    return [tannenbaum, nacht];
})();

const boiteAMusique = { gain: null, air: 0, i: 0, prochaine: 0, basse: 0, prochaineBasse: 0, avant: false };

function remonterLaBoiteAMusique() {
    boiteAMusique.gain = null;
    boiteAMusique.i = 0;
    boiteAMusique.prochaine = 0;
}

// En quittant le chapitre 3 : les dernières notes s'éteignent, et
// la musique d'octobre reprend sa place.
function taireLaBoiteAMusique() {
    const nom = son.musiqueEnCours;
    if (SONS[nom].noel) {
        if (son.ctx) arreterBoucle(nom);
        delete son.tampons[SONS[nom].fichier];
        delete musiquesDeNoel[nom];
        son.musiqueEnCours = "musique";
        son.pousseMusique = null;
        if (son.ctx) demarrerBoucle("musique");
    }
    const b = boiteAMusique;
    if (b.gain && son.ctx) {
        b.gain.gain.cancelScheduledValues(son.ctx.currentTime);
        b.gain.gain.setTargetAtTime(0, son.ctx.currentTime, 0.3);
    }
    remonterLaBoiteAMusique();
}

function noteDeBoite(t, midi, duree, volume) {
    const ctx = son.ctx;
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    // la lame, et deux partiels qui s'éteignent plus vite
    [[1, 1, 1], [2, 0.28, 0.6], [4.02, 0.12, 0.25]].forEach(function (p) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = f * p[0];
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(volume * p[1], t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, duree * 1.9) * p[2]);
        o.connect(g);
        g.connect(boiteAMusique.gain);
        o.start(t);
        o.stop(t + Math.max(0.5, duree * 1.9) * p[2] + 0.05);
    });
}

// À appeler à chaque image. Elle écrit les notes une demi-seconde à
// l'avance, baisse quand quelqu'un parle, et remplace la musique.
function tournerLaBoiteAMusique(niveau) {

    if (!son.ctx || son.ctx.state !== "running") return;
    const b = boiteAMusique, ctx = son.ctx;

    if (!b.gain || b.gain.context !== ctx) {
        b.gain = ctx.createGain();
        b.gain.gain.value = 0;
        b.gain.connect(son.maitre);
        b.prochaine = 0;
    }
    const parle = dialogueEnCours() || (voix.lecture && jeuEnCours());
    b.gain.gain.setTargetAtTime((niveau === undefined ? 1 : niveau) * (parle ? 0.45 : 1), ctx.currentTime, 0.4);
    son.pousseMusique = null;            // sons.js la remettra en partant
    volumeDeBoucle(son.musiqueEnCours, 0);
    volumeDeBoucle("dehors", 0);

    // Un onglet mis en veille : on reprend maintenant, pas dans le passé.
    if (b.prochaine < ctx.currentTime - 0.3) {
        b.i = 0;
        b.prochaine = ctx.currentTime + 0.3;
        b.avant = true;
    }

    while (b.prochaine < ctx.currentTime + 0.5) {
        const air = AIRS_DE_NOEL[b.air];
        if (b.avant) {
            air.avant.forEach(function (n) {
                noteDeBoite(b.prochaine, n[0] + 12, n[1] * air.temps, 0.05);
                b.prochaine += n[1] * air.temps;
            });
            b.avant = false;
            air.basses.forEach(function (m, i) {
                // Toute la ligne de basse du morceau, écrite d'un coup.
                const t = b.prochaine + i * 3 * air.temps;
                noteDeBoite(t, m + 12, 2.6, 0.035);
                noteDeBoite(t + air.temps, m + 19, 1.2, 0.016);
                noteDeBoite(t + 2 * air.temps, m + 19, 1.2, 0.016);
            });
        }
        const n = air.notes[b.i];
        if (n[0]) noteDeBoite(b.prochaine, n[0] + 12, n[1] * air.temps, 0.05);
        b.prochaine += n[1] * air.temps;
        b.i++;
        if (b.i >= air.notes.length) {
            b.i = 0;
            b.air = (b.air + 1) % AIRS_DE_NOEL.length;
            b.avant = true;
        }
    }
}
