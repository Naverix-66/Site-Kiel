/* ============================================================
   LA LUGE — chapitre 3
   ============================================================
   Le sapin est trop lourd à porter, mais il est dans son filet, et
   la pelouse descend jusqu'au mur de l'immeuble. Bob s'assoit
   dessus. Il n'a pas prévu de frein.

   UNE SEULE RÈGLE, du début à la fin : on touche pour sauter, et
   plus on tient, plus on saute haut. Elle reste écrite en bas de
   l'écran, et un grand « SAUTE ! » s'affiche devant les deux
   premiers obstacles.

   ON NE PERD JAMAIS : un obstacle fait un gros nuage de neige, un
   coup de frein, et on repart. Les pommes de pin ramassées sont de
   vraies décorations : on les accrochera dans le sapin.

   ⚠️ On glisse vers la GAUCHE : dans la cour (cour.js), la façade
   de Klara est à gauche et l'arbre à droite. Tout le jeu est
   calculé en distance parcourue (x qui augmente), et c'est
   seulement le dessin qui est retourné (ecranLuge).
   ============================================================ */


const LUGE = {
    longueur: 5000,
    vitesse: 158,           // sa vitesse de croisière, en pixels par seconde
    gravite: 560,
    saut: 205,
    tenue: 300,             // ce que la gravité perd tant qu'on tient
    vueH: 215,              // la hauteur de monde visible

    // type : tas (de neige), buche, velo (un arceau bleu), bonhomme
    obstacles: [
        [620, "tas"], [1010, "buche"], [1370, "tas"], [1690, "bonhomme"], [2060, "velo"],
        [2380, "tas"], [2560, "tas"], [2940, "bonhomme"], [3280, "buche"], [3480, "velo"],
        [3850, "bonhomme"], [4150, "tas"], [4330, "buche"],
    ],
    tailles: { tas: [30, 14], buche: [32, 15], velo: [34, 20], bonhomme: [22, 34] },
    // le côté d'une case de la planche, dans le monde
    cases: { tas: 44, buche: 43, velo: 52, bonhomme: 51 },
};


// Le relief : une pente douce, et des bosses.
// Avant x = 60 (derrière le sapin), c'est l'autre versant : ça redescend.
function solDeLuge(x) {
    if (x < 60) return solDeLuge(60) + (60 - x) * (60 - x) * 0.0009;
    return x * 0.055 + Math.sin(x * 0.0071) * 15 + Math.sin(x * 0.0163 + 1.2) * 5;
}

function penteDeLuge(x) {
    return (solDeLuge(x + 6) - solDeLuge(x - 6)) / 12;
}


function jeuDeLaLuge(puis) {

    const etat = {
        x: 60, y: solDeLuge(60), vy: 0, v: 20, auSol: true, angle: 0,
        pommes: [], prises: 0, obstacles: [], neige: [], touches: 0,
        secousse: 0, fin: 0, t0: time(), dernierePomme: 0, gratte: 0,
    };

    LUGE.obstacles.forEach(function (o, i) {
        etat.obstacles.push({ x: o[0], type: o[1], l: LUGE.tailles[o[1]][0], h: LUGE.tailles[o[1]][1], casse: 0 });
        // Un arc de pommes de pin au-dessus d'un obstacle sur deux, et
        // une au sol entre les autres : il y en a pour tout le monde.
        if (i % 2 === 0) {
            [-34, 0, 34].forEach(function (d, n) {
                etat.pommes.push({ x: o[0] + d, h: n === 1 ? 64 : 46, prise: 0 });
            });
        } else {
            etat.pommes.push({ x: o[0] + 150, h: 18, prise: 0 });
        }
    });

    commencerJeu(function () {
        if (etat.fin || !etat.auSol) return;
        etat.auSol = false;
        etat.vy = -LUGE.saut;
        etat.y -= 1;
        projeterLaNeige(etat, 6, 40);
        if (typeof jouerSon === "function") jouerSon("tire", { vitesse: 0.7 });
    });

    objetDeJeu([pos(0, 0), z(Z_INTERFACE + 21), { draw: function () { dessinerLaLuge(etat); } }]);

    const tient = function () {
        return !!pointeurTenu() || isKeyDown("space") || isKeyDown("enter") || isKeyDown("e");
    };

    const boucle = boucleDeJeu(function () {

        if (jeu.verrou > 0) jeu.verrou -= dt();
        const d = Math.min(dt(), 0.05);
        if (etat.secousse > 0) etat.secousse -= d;

        // ---- l'arrivée : la congère au pied du mur ----
        if (etat.fin) {
            if (time() - etat.fin > 2.6) { boucle.cancel(); finirJeu(); puis(etat.prises); }
            return;
        }
        if (etat.x >= LUGE.longueur) {
            etat.fin = time();
            etat.secousse = 0.4;
            projeterLaNeige(etat, 60, 130);
            if (typeof sonSynthe === "function") sonSynthe("terre", 1);
            return;
        }

        // ---- avancer ----
        const pente = penteDeLuge(etat.x);
        etat.v += (LUGE.vitesse + pente * 190 - etat.v) * Math.min(1, d * 1.5);
        etat.x += etat.v * d;
        const sol = solDeLuge(etat.x);

        if (etat.auSol) {
            etat.y = sol;
            etat.gratte -= d;
            if (etat.gratte <= 0) { etat.gratte = 0.06; projeterLaNeige(etat, 1, 24); }
        } else {
            etat.vy += (LUGE.gravite - (etat.vy < 0 && tient() ? LUGE.tenue : 0)) * d;
            etat.y += etat.vy * d;
            if (etat.y >= sol && etat.vy > 0) {
                etat.auSol = true;
                etat.y = sol;
                projeterLaNeige(etat, 10, 60);
                if (typeof jouerSon === "function") jouerSon("atterrissage", { volume: 0.5, vitesse: 1.2 });
            }
        }
        const vise = etat.auSol ? Math.atan(pente) : Math.max(-0.35, Math.min(0.5, etat.vy / 620));
        etat.angle += (vise - etat.angle) * Math.min(1, d * 9);

        // ---- les pommes de pin ----
        etat.pommes.forEach(function (p) {
            if (p.prise || Math.abs(p.x - etat.x) > 34) return;
            const dy = (solDeLuge(p.x) - p.h) - (etat.y - 26);
            if (Math.abs(dy) < 34) {
                p.prise = time();
                etat.prises++;
                etat.dernierePomme = time();
                if (typeof sonSynthe === "function") sonSynthe("tinte", 0.7);
            }
        });

        // ---- les obstacles ----
        etat.obstacles.forEach(function (o) {
            if (o.casse || Math.abs(o.x - etat.x) > o.l / 2 + 18) return;
            if (etat.y > solDeLuge(o.x) - o.h + 5) {
                o.casse = time();
                etat.touches++;
                etat.v *= 0.35;
                etat.secousse = 0.3;
                projeterLaNeige(etat, 34, 110);
                if (typeof sonSynthe === "function") sonSynthe("tok", 1);
                if (typeof jouerSon === "function") jouerSon("atterrissage", { volume: 0.7 });
            }
        });

        etat.neige = etat.neige.filter(function (n) { return time() - n.t0 < n.vie; });
    });

    return etat;
}


function projeterLaNeige(etat, n, force) {
    for (let i = 0; i < n; i++) {
        etat.neige.push({
            x: etat.x - 20 + Math.random() * 44, y: etat.y - Math.random() * 6,
            vx: (Math.random() - 0.65) * force * 1.6, vy: -Math.random() * force - 12,
            t0: time(), vie: 0.5 + Math.random() * 0.5, r: 1 + Math.floor(Math.random() * 3),
        });
    }
}


/* ------------------------------------------------------------
   LE DESSIN
   ------------------------------------------------------------ */
function dessinerLaLuge(etat) {

    const L = width(), H = height();
    // En montant à pied (la butte, cour_noel.js), on voit plus large :
    // il faut la place pour le sapin debout et la mouette dessus.
    const aPied = !!etat.montee;
    const s = aPied ? Math.min(H / 300, L / 235) : Math.max(H / LUGE.vueH, L / 620);
    const tremble = etat.secousse > 0 ? etat.secousse * 14 : 0;

    // Bob est au tiers droit : la place est devant lui, à gauche.
    // À pied, il va vers la droite : elle est de l'autre côté.
    const bobX = L * (aPied ? 0.36 : 0.7) + (Math.random() - 0.5) * tremble;
    const basY = H * (aPied ? 0.6 : 0.68) + (Math.random() - 0.5) * tremble;
    const camY = solDeLuge(etat.x) * 0.75 + solDeLuge(etat.x + (aPied ? -120 : 120)) * 0.25;
    const X = function (x) { return bobX - (x - etat.x) * s; };
    const Y = function (y) { return basY + (y - camY) * s; };

    // ---- le ciel d'hiver ----
    for (let i = 0; i < 16; i++) {
        const k = i / 15;
        drawRect({
            pos: vec2(0, Math.floor(H * i / 16)), width: L, height: Math.ceil(H / 16) + 1,
            color: rgb(...melanger([24, 30, 62], [104, 106, 150], k * k)),
        });
    }
    drawCircle({ pos: vec2(L * 0.2, H * 0.17), radius: 34 * s * 0.5, color: rgb(255, 244, 214), opacity: 0.08 });
    drawCircle({ pos: vec2(L * 0.2, H * 0.17), radius: 20 * s * 0.5, color: rgb(250, 240, 216), opacity: 0.85 });

    // ---- les immeubles au loin, avec leurs fenêtres ----
    const horizon = H * 0.6;
    const decal = etat.x * 0.16;
    for (let n = Math.floor(decal / 96) - 1; n < decal / 96 + L / (96 * s) + 2; n++) {
        const a = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
        const l = 70 + a * 18, h = 46 + ((a * 7) % 1) * 34;
        const x = L - (n * 96 - decal + l) * s;
        drawRect({ pos: vec2(x, horizon - h * s), width: l * s, height: h * s + 60 * s, color: rgb(46, 46, 78) });
        drawRect({ pos: vec2(x - 2 * s, horizon - (h + 4) * s), width: (l + 4) * s, height: 5 * s, color: rgb(150, 162, 202) });
        for (let e = 0; e < 3; e++) for (let f = 0; f < 4; f++) {
            const b = Math.abs(Math.sin(n * 7.3 + e * 3.1 + f * 5.7) * 1000) % 1;
            drawRect({
                pos: vec2(x + (8 + f * 16) * s, horizon - (h - 9 - e * 17) * s), width: 7 * s, height: 9 * s,
                color: b > 0.45 ? rgb(255, 204, 122) : rgb(34, 34, 60), opacity: b > 0.45 ? 0.85 : 1,
            });
        }
    }

    // ---- les sapins et les réverbères, plus près ----
    const d2 = etat.x * 0.5;
    for (let n = Math.floor(d2 / 120) - 1; n < d2 / 120 + L / (120 * s) + 2; n++) {
        const a = Math.abs(Math.sin(n * 4.137) * 9178.31) % 1;
        const x = L - (n * 120 + a * 50 - d2) * s;
        const pied = horizon + (26 + a * 10) * s;
        if (n % 3 === 0) {
            for (let i = 3; i >= 1; i--) drawCircle({ pos: vec2(x, pied - 74 * s), radius: i * 15 * s, color: rgb(255, 206, 128), opacity: 0.07 });
            drawRect({ pos: vec2(x - s, pied - 72 * s), width: 2 * s, height: 72 * s, color: rgb(30, 30, 46) });
            drawRect({ pos: vec2(x - 4 * s, pied - 78 * s), width: 8 * s, height: 8 * s, color: rgb(255, 226, 160) });
            drawRect({ pos: vec2(x - 5 * s, pied - 81 * s), width: 10 * s, height: 3 * s, color: rgb(236, 242, 254) });
        } else {
            const g = 0.55 + a * 0.35;
            drawSprite({
                sprite: "sapin_neige", pos: vec2(x, pied), anchor: "bot",
                width: SAPIN.L * g * s, height: SAPIN.H * g * s, color: rgb(150, 160, 205),
            });
        }
    }

    // ---- la neige du sol, colonne par colonne ----
    const pas = 5;
    const debut = Math.floor((etat.x - (L - bobX) / s) / pas) * pas - pas;
    const fin = etat.x + bobX / s + pas * 2;
    for (let x = debut; x < fin; x += pas) {
        const y = Math.round(Y(solDeLuge(x)));
        const gauche = Math.floor(X(x + pas)), droite = Math.ceil(X(x));
        const l = droite - gauche;
        drawRect({ pos: vec2(gauche, y), width: l, height: H - y + 2, color: rgb(178, 192, 226) });
        drawRect({ pos: vec2(gauche, y), width: l, height: 9 * s, color: rgb(212, 222, 245) });
        drawRect({ pos: vec2(gauche, y), width: l, height: 3 * s, color: rgb(244, 248, 255) });
        // des ombres douces, accrochées au monde
        const a = Math.abs(Math.sin(x * 0.917) * 5371.7) % 1;
        if (a > 0.55) drawRect({ pos: vec2(gauche, y + (16 + a * 60) * s), width: l + 12 * s * a, height: 2 * s, color: rgb(146, 162, 204), opacity: 0.5 });
    }
    // la trace du sapin, derrière lui
    if (!aPied) for (let x = Math.max(60, debut); x < etat.x - 30; x += pas) {
        drawRect({ pos: vec2(X(x + pas), Y(solDeLuge(x)) + 2 * s), width: pas * s + 1, height: 2 * s, color: rgb(150, 166, 208) });
    }

    // ---- le mur de l'immeuble, tout au bout ----
    const mur = X(LUGE.longueur + 92);
    if (mur > -60 * s) {
        drawRect({ pos: vec2(mur - 400 * s, 0), width: 400 * s, height: H, color: rgb(104, 52, 46) });
        for (let y = 0; y < H; y += 7 * s) drawRect({ pos: vec2(mur - 400 * s, y), width: 400 * s, height: s, color: rgb(78, 38, 36) });
        drawRect({ pos: vec2(mur - 3 * s, 0), width: 3 * s, height: H, color: rgb(64, 30, 32) });
        drawRect({ pos: vec2(mur - 58 * s, Y(solDeLuge(LUGE.longueur)) - 112 * s), width: 40 * s, height: 52 * s, color: rgb(250, 244, 236) });
        drawRect({ pos: vec2(mur - 54 * s, Y(solDeLuge(LUGE.longueur)) - 108 * s), width: 32 * s, height: 44 * s, color: rgb(255, 204, 122) });
    }

    // ---- les obstacles, les pommes de pin ----
    etat.obstacles.forEach(function (o) {
        const x = X(o.x);
        if (x < -60 * s || x > L + 60 * s) return;
        dessinerUnObstacle(o, x, Y(solDeLuge(o.x)), s);
    });
    if (!aPied) etat.pommes.forEach(function (p) {
        const x = X(p.x);
        if (x < -20 * s || x > L + 20 * s) return;
        const k = p.prise ? (time() - p.prise) / 0.4 : 0;
        if (k >= 1) return;
        const y = Y(solDeLuge(p.x) - p.h + Math.sin(time() * 3 + p.x) * 2) - k * 24 * s;
        drawCircle({ pos: vec2(x, y), radius: 11 * s, color: rgb(255, 224, 150), opacity: 0.2 * (1 - k) });
        drawSprite({ sprite: "icones_noel", frame: ICONES_NOEL.pommes, pos: vec2(x, y), anchor: "center", width: 17 * s, height: 17 * s, opacity: 1 - k });
    });

    if (aPied) {
        dessinerLaMontee(etat, X, Y, s);
        neigerSur({ x: 0, y: 0, l: L, h: H }, 80, 1.5 * s, 28 * s, 0.85, 6 * s);
        return;
    }

    // ---- la congère de l'arrivée ----
    const cx = X(LUGE.longueur + 34), cy = Y(solDeLuge(LUGE.longueur + 34));
    const congere = function (devant) {
        const boules = devant ? [[-26, 4, 26], [8, 6, 28], [40, 6, 24]] : [[-34, -6, 34], [4, -14, 40], [42, -4, 32]];
        boules.forEach(function (b) {
            drawCircle({ pos: vec2(cx + b[0] * s, cy + b[1] * s), radius: b[2] * s, color: devant ? rgb(246, 250, 255) : rgb(206, 218, 244) });
        });
    };
    if (cx > -90 * s) congere(false);

    // ---- Bob sur son sapin ----
    const bx = bobX, by = Y(etat.y);
    const deg = -etat.angle * 180 / Math.PI;
    if (etat.fin) {
        // Enfoncé dans la neige : on ne voit plus que le haut de Bob
        // et la pointe du sapin.
        const k = Math.min(1, (time() - etat.fin) / 0.35);
        const sort = Math.max(0, Math.min(1, (time() - etat.fin - 0.9) / 0.4));
        drawSprite({ sprite: "sapin_couche", pos: vec2(cx + 34 * s, cy - 2 * s), anchor: "center", width: 118 * s, height: 33 * s, angle: -38 });
        if (k >= 1) {
            drawSprite({ sprite: "bob", frame: 0, pos: vec2(cx - 12 * s, cy + (44 - sort * 22) * s), anchor: "bot", width: 58 * s, height: 58 * s });
        }
        congere(true);
        if (sort >= 1) drawRect({ pos: vec2(cx - 20 * s, cy - 27 * s), width: 15 * s, height: 4 * s, radius: 2 * s, color: rgb(250, 252, 255) });
    } else {
        // L'ombre, qui reste au sol quand il saute.
        drawEllipse({ pos: vec2(bx, Y(solDeLuge(etat.x)) + 2 * s), radiusX: 48 * s, radiusY: 4 * s, color: rgb(60, 74, 120), opacity: 0.28 });
        // Le sapin, couché dans son filet : le tronc devant, la pointe derrière.
        drawSprite({ sprite: "sapin_couche", pos: vec2(bx, by - 13 * s), anchor: "center", width: 118 * s, height: 33 * s, angle: deg });
        const rebond = etat.auSol ? Math.sin(time() * 22) * 0.6 : -2;
        drawSprite({ sprite: "bob", frame: 2, flipX: true, pos: vec2(bx - 4 * s, by + (rebond - 14) * s), anchor: "bot", width: 58 * s, height: 58 * s, angle: deg });
    }
    if (!etat.fin && cx > -90 * s) congere(true);

    // ---- la neige qui vole ----
    etat.neige.forEach(function (n) {
        const t = time() - n.t0;
        drawRect({
            pos: vec2(X(n.x + n.vx * t), Y(n.y + n.vy * t + 110 * t * t)), width: n.r * s, height: n.r * s,
            color: rgb(250, 252, 255), opacity: Math.max(0, 1 - t / n.vie),
        });
    });
    neigerSur({ x: 0, y: 0, l: L, h: H }, 70, 1.5 * s, 34 * s, 0.8, etat.fin ? 6 * s : 46 * s);

    dessinerLInterfaceDeLaLuge(etat, X, L, H);
}


function dessinerUnObstacle(o, x, y, s) {
    // Le sol est aux quatre cinquièmes de la case (mesuré sur la planche).
    const c = LUGE.cases[o.type] * s;
    const colonne = ["tas", "buche", "velo", "bonhomme"].indexOf(o.type);
    drawSprite({
        sprite: "obstacles_noel", frame: colonne + (o.casse ? 4 : 0),
        pos: vec2(x - c / 2, y + 3 * s - c * (o.casse ? 0.84 : 0.81)), width: c, height: c,
    });
}


function dessinerLInterfaceDeLaLuge(etat, X, L, H) {

    if (etat.fin) return;
    const t = echelleInterface();

    // Le compteur, en haut à gauche, qui saute quand on en prend une.
    const saut = Math.max(0, 1 - (time() - etat.dernierePomme) / 0.3);
    const c = t * 2.2 * (1 + saut * 0.25);
    drawRect({ pos: vec2(14, 14), width: t * 5.2, height: t * 2.6, radius: 10, color: rgb(...COULEUR_NUIT), opacity: 0.6 });
    drawSprite({ sprite: "icones_noel", frame: ICONES_NOEL.pommes, pos: vec2(14 + t * 1.5, 14 + t * 1.3), anchor: "center", width: c, height: c });
    drawText({ text: "x " + etat.prises, size: t * 1.15, pos: vec2(14 + t * 2.8, 14 + t * 1.3), anchor: "left", color: rgb(...COULEUR_CREME) });

    // La règle, toujours là.
    const regle = "Touche pour sauter. Tiens pour sauter plus haut.";
    const l = Math.min(L - 28, t * 27);
    const m = formatText({ text: regle, size: t, width: l - 24, align: "center" });
    drawRect({ pos: vec2((L - l) / 2, H - m.height - 30), width: l, height: m.height + 18, radius: 10, color: rgb(...COULEUR_NUIT), opacity: 0.62 });
    drawText({ text: regle, size: t, width: l - 24, align: "center", pos: vec2((L - l) / 2 + 12, H - m.height - 21), color: rgb(...COULEUR_CREME) });

    // Le grand mot, devant les deux premiers obstacles (et après un
    // choc, devant le suivant).
    const prochain = etat.obstacles.find(function (o) { return !o.casse && o.x > etat.x + 10; });
    if (!prochain || !etat.auSol) return;
    const n = etat.obstacles.indexOf(prochain);
    const rate = n > 0 && etat.obstacles[n - 1].casse;
    const distance = prochain.x - etat.x;
    if ((n > 1 && !rate) || distance > 175 || distance < 34) return;
    const bat = 1 + Math.sin(time() * 14) * 0.06;
    const taille = Math.round(t * 2.4 * bat);
    drawText({ text: "SAUTE !", size: taille, pos: vec2(L / 2 + 2, H * 0.26 + 3), anchor: "center", color: rgb(30, 24, 50) });
    drawText({ text: "SAUTE !", size: taille, pos: vec2(L / 2, H * 0.26), anchor: "center", color: rgb(255, 222, 140) });
}
