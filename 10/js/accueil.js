/* ============================================================
   L'ÉCRAN D'ACCUEIL — le choix du chapitre
   ============================================================
   Trois cartes illustrées sur une nuit de neige. Refait en
   décembre : la première version était dessinée au canvas, tout en
   monospace sur fond sombre, et Evan la trouvait horrible.

   Les cartes sont de vrais boutons HTML posés par-dessus le jeu
   (accueil.css) : on a les polices du site, et le clavier et le
   défilement marchent tout seuls. Kaplay dessine la nuit derrière.

   Les illustrations sont peintes ici, avec les vraies planches des
   peluches : personne n'est redessiné.
   ============================================================ */


function dansLeRectangle(r, p) {
    if (!r || !p) return false;
    return p.x >= r.x && p.x <= r.x + r.l && p.y >= r.y && p.y <= r.y + r.h;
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

    fermerLAccueil();
    choisirChapitre(id);

    memoire.acte = 1;
    memoire.drapeaux = {};
    memoire.objets = [];
    charger();
    taireLaBoiteAMusique();

    // Le chapitre 3 a sa propre cour, et son propre matin. Fini, il
    // recommence depuis la première neige.
    if (id === 3) {
        if (saitQue("c3_fini")) {
            memoire.drapeaux = {};
            memoire.objets = [];
            sauvegarder();
        }
        const ou = sceneDuChapitre3();
        if (ou === "appartement") go("appartement", "studio");
        else go(ou);
        return;
    }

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
   LES ILLUSTRATIONS
   ============================================================
   240 x 144 pixels. Le sujet est au milieu : sur un téléphone, la
   carte n'en montre qu'une bande verticale.
   ============================================================ */
const VIGNETTE = { L: 240, H: 144 };

function chargerImage(chemin) {
    return new Promise(function (ok) {
        const i = new Image();
        i.onload = function () { ok(i); };
        i.onerror = function () { ok(null); };
        i.src = chemin;
    });
}

// Une peluche, posée par les pieds. « image » : sa case, de 0 à 15.
function poserSurVignette(ctx, planche, image, x, pieds, taille, retourne) {
    if (!planche) return;
    const c = planche.width / 4, t = c * taille;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(pieds - t));
    if (retourne) ctx.scale(-1, 1);
    ctx.drawImage(planche, (image % 4) * c, Math.floor(image / 4) * c, c, c, -t / 2, 0, t, t);
    ctx.restore();
}

function cielDeNuit(ctx, haut, bas) {
    for (let y = 0; y < VIGNETTE.H; y += 4) pave(ctx, 0, y, VIGNETTE.L, 4, melanger(haut, bas, y / VIGNETTE.H));
    const alea = hasardFixe(88);
    for (let i = 0; i < 34; i++) pave(ctx, Math.floor(alea() * 240), Math.floor(alea() * 80), 1, 1, [214, 218, 244]);
}

function lune(ctx, x, y, r) {
    [[r + 7, 0.1], [r + 3, 0.14], [r, 1]].forEach(function (c) {
        ctx.globalAlpha = c[1];
        ctx.fillStyle = "rgb(246, 236, 206)";
        ctx.beginPath(); ctx.arc(x, y, c[0], 0, 7); ctx.fill();
    });
    ctx.globalAlpha = 1;
}

const VIGNETTES = {

    // Bob descend la façade, la mouette rôde.
    1: { images: ["bob", "mouette"], peindre: function (ctx, im) {
        cielDeNuit(ctx, [30, 32, 70], [74, 70, 118]);
        lune(ctx, 54, 50, 15);
        pave(ctx, 84, 0, 156, 144, [112, 74, 70]);
        pave(ctx, 84, 0, 3, 144, [74, 48, 52]);
        for (let y = 0; y < 144; y += 6) {
            pave(ctx, 87, y, 153, 1, [96, 62, 62]);
            for (let x = 90 + (y % 12 ? 7 : 0); x < 240; x += 14) pave(ctx, x, y, 1, 6, [96, 62, 62]);
        }
        [[184, 14, 1], [184, 88, 0]].forEach(function (f) {
            pave(ctx, f[0] - 3, f[1] - 3, 42, 48, [222, 212, 204]);
            pave(ctx, f[0], f[1], 36, 42, f[2] ? [250, 204, 124] : [52, 50, 84]);
            pave(ctx, f[0] + 17, f[1], 2, 42, [222, 212, 204]);
            pave(ctx, f[0], f[1] + 18, 36, 2, [222, 212, 204]);
            pave(ctx, f[0] - 6, f[1] + 45, 48, 4, [196, 184, 180]);
        });
        pave(ctx, 127, 0, 2, 62, [236, 214, 170]);
        poserSurVignette(ctx, im.bob, 1, 128, 136, 0.92);
        pave(ctx, 127, 92, 2, 52, [236, 214, 170]);
        poserSurVignette(ctx, im.mouette, 9, 46, 130, 0.44);
    } },

    // Rosy, seule au clair de lune.
    2: { images: ["rosy", "icones"], peindre: function (ctx, im) {
        pave(ctx, 0, 0, 240, 108, [94, 72, 108]);
        for (let x = 0; x < 240; x += 16) pave(ctx, x, 0, 8, 108, [100, 78, 114]);
        pave(ctx, 0, 104, 240, 4, [66, 48, 78]);
        pave(ctx, 0, 108, 240, 36, [98, 70, 80]);
        [116, 125, 135].forEach(function (y) { pave(ctx, 0, y, 240, 1, [80, 56, 68]); });
        // la fenêtre, et son carré de lumière par terre
        pave(ctx, 78, 8, 84, 72, [236, 224, 226]);
        pave(ctx, 82, 12, 76, 64, [44, 48, 98]);
        lune(ctx, 136, 32, 11);
        pave(ctx, 119, 12, 3, 64, [236, 224, 226]);
        pave(ctx, 82, 42, 76, 3, [236, 224, 226]);
        ctx.globalAlpha = 0.2; ctx.fillStyle = "rgb(214, 220, 255)";
        ctx.beginPath(); ctx.moveTo(82, 80); ctx.lineTo(158, 80); ctx.lineTo(192, 144); ctx.lineTo(48, 144); ctx.fill();
        ctx.globalAlpha = 1;
        poserSurVignette(ctx, im.rosy, 0, 120, 140, 1.14);
        if (im.icones) [[4, 60, 112, 22], [4, 174, 120, 18], [5, 182, 92, 24], [4, 88, 124, 14]].forEach(function (p) {
            const c = im.icones.width / 3;         // trois icônes par ligne
            ctx.drawImage(im.icones, (p[0] % 3) * c, Math.floor(p[0] / 3) * c, c, c, p[1] - p[3] / 2, p[2], p[3], p[3]);
        });
    } },

    // Le sapin sous la neige, et ceux qui l'ont rapporté.
    3: { images: ["bob", "samsam", "bluey"], peindre: function (ctx, im) {
        cielDeNuit(ctx, [28, 34, 78], [112, 118, 172]);
        lune(ctx, 206, 26, 12);
        ctx.fillStyle = "rgb(226, 232, 248)";
        ctx.beginPath(); ctx.ellipse(120, 160, 190, 46, 0, 0, 7); ctx.fill();
        const lueur = ctx.createRadialGradient(124, 78, 8, 124, 78, 92);
        lueur.addColorStop(0, "rgba(255, 214, 130, 0.55)");
        lueur.addColorStop(1, "rgba(255, 214, 130, 0)");
        ctx.fillStyle = lueur;
        ctx.fillRect(0, 0, 240, 144);
        const x0 = 72, y0 = 2;
        ctx.drawImage(peindreLeSapin(false), x0, y0);
        AMPOULES.forEach(function (a) { pave(ctx, x0 + a.x - 1, y0 + a.y - 1, 3, 3, a.c); });
        const ex = x0 + SAPIN.sommet.x, ey = y0 + SAPIN.sommet.y;
        pave(ctx, ex - 1, ey - 7, 3, 13, [255, 226, 130]); pave(ctx, ex - 6, ey - 2, 13, 3, [255, 226, 130]);
        pave(ctx, ex - 3, ey - 4, 7, 7, [255, 242, 190]);
        poserSurVignette(ctx, im.samsam, 0, 56, 141, 0.68);
        poserSurVignette(ctx, im.bluey, 0, 108, 143, 0.68);
        poserSurVignette(ctx, im.bob, 0, 168, 142, 0.68);
        const alea = hasardFixe(14);
        for (let i = 0; i < 46; i++) { const t = alea() < 0.3 ? 2 : 1; pave(ctx, Math.floor(alea() * 240), Math.floor(alea() * 144), t, t, [255, 255, 255]); }
    } },
};

function peindreLaVignette(toile, id) {
    const v = VIGNETTES[id];
    toile.width = VIGNETTE.L * 2;             // deux fois : les peluches gardent leur détail
    toile.height = VIGNETTE.H * 2;
    const ctx = toile.getContext("2d");
    Promise.all(v.images.map(function (nom) {
        return chargerImage(nom === "icones" ? "assets/ui/objets.png" : "assets/peluches/" + nom + "_anim.png");
    })).then(function (images) {
        const im = {};
        v.images.forEach(function (nom, i) { im[nom] = images[i]; });
        ctx.scale(2, 2);
        ctx.imageSmoothingEnabled = false;
        v.peindre(ctx, im);
    });
}


/* ============================================================
   LA PAGE
   ============================================================ */
function fermerLAccueil() {
    const page = document.getElementById("accueil");
    if (!page) return;
    page.remove();
    // Kaplay n'écoute le clavier que si son canvas a le focus.
    const jeuCanvas = document.querySelector("canvas");
    if (jeuCanvas) jeuCanvas.focus();
}

function element(balise, classe, texte) {
    const e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte) e.textContent = texte;
    return e;
}

function ouvrirLAccueil() {

    fermerLAccueil();
    const page = element("main");
    page.id = "accueil";

    const barre = element("div", "accueil-barre");
    const retour = element("button", "", "← Le calendrier");
    retour.onclick = retourAuCalendrier;
    const musique = element("button");
    const direLeSon = function () { musique.textContent = son.coupe ? "♪ Son coupé" : "♪ Son"; };
    musique.onclick = function () { basculerLeSon(); direLeSon(); };
    direLeSon();
    barre.append(retour, musique);

    const titre = element("header", "accueil-titre");
    titre.append(element("h1", "", "Bob"), element("p", "", "et toute la bande"));

    const cartes = element("div", "accueil-cartes");
    CHAPITRES.forEach(function (def) {
        const carte = element("button", "carte");
        const toile = element("canvas");
        toile.setAttribute("aria-hidden", "true");
        const texte = element("div", "carte-texte");
        const bas = element("div", "carte-bas");
        bas.append(element("span", "carte-verbe", verbeDuChapitre(def.id)), element("span", "carte-duree", def.duree));
        texte.append(element("span", "carte-numero", "Chapitre " + def.id), element("h2", "", def.titre),
            element("p", "", def.sousTitre), bas);
        carte.append(toile, texte);

        const etat = etatDuChapitre(def.id);
        if (etat === "fini") carte.append(element("span", "carte-etat", "Terminé ✓"));
        else if (etat === "encours") carte.append(element("span", "carte-etat", "En cours"));
        else if (def.id === CHAPITRES.length) carte.append(element("span", "carte-etat nouveau", "Nouveau"));

        carte.onclick = function () { lancerChapitre(def.id); };
        cartes.append(carte);
        peindreLaVignette(toile, def.id);
    });

    page.append(barre, titre, cartes);
    document.body.append(page);
}


/* ============================================================
   LA SCÈNE
   ============================================================ */
scene("accueil", function () {

    if (typeof oublierLeDialogue === "function") oublierLeDialogue();

    // Le son a besoin d'un premier geste pour démarrer (sons.js s'en
    // occupe), et la page d'accueil est justement le premier endroit
    // où elle touche l'écran.
    if (typeof preparerLesSons === "function") preparerLesSons();

    ouvrirLAccueil();
    onSceneLeave(fermerLAccueil);

    // Au clavier : 1, 2 et 3 ouvrent directement leur chapitre.
    CHAPITRES.forEach(function (c) {
        onKeyPress(String(c.id), function () { lancerChapitre(c.id); });
    });

    /* ⚠️ La caméra est remise à chaque image : onDraw() dessine en
       coordonnées du MONDE, et si la fenêtre change de taille, tout
       le fond partirait en diagonale. */
    onUpdate(function () {
        setCamScale(1);
        setCamPos(width() / 2, height() / 2);
    });

    onDraw(function () {
        const L = width(), H = height(), n = 24;
        for (let i = 0; i < n; i++) {
            drawRect({ pos: vec2(0, H * i / n), width: L, height: H / n + 1, color: rgb(...melanger([24, 22, 48], [72, 66, 112], i / n)) });
        }
        drawEllipse({ pos: vec2(L / 2, H * 1.06), radiusX: L * 0.75, radiusY: H * 0.2, color: rgb(178, 184, 220), opacity: 0.5 });
        neigerSur({ x: 0, y: 0, l: L, h: H }, 80, Math.max(2, L / 480), 26, 0.6, 6);
    });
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
