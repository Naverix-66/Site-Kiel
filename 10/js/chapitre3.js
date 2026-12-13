/* ============================================================
   CHAPITRE 3 — « Le Noël des doudous »
   ============================================================
   Deux mois après la nuit du 8. Il neige sur Kiel, Klara dort, et
   il n'y a pas de sapin. Personne n'est en danger, personne n'a
   rien volé : c'est une nuit où toute la bande fabrique quelque
   chose pour elle.

     1. BOB      la neige, une corde, un biscuit, et un sapin dont
                 personne ne voulait (cour_noel.js, jeu_luge.js)
     2. SAMSAM   le plus grand. Il plante, il porte, il tient
                 (jeu_sapin.js). Et c'est lui qui a l'idée.
     3. LE MATIN  Klara ouvre les lettres (matin_noel.js)

   ------------------------------------------------------------
   CE QUI DOIT TOMBER JUSTE AVEC LES DEUX PREMIERS CHAPITRES

     la mouette   a rendu le pétale à la fin d'octobre : Bob et elle
                  sont à égalité, ils se disent bonsoir.
     Samsam       a retrouvé son pyjama (une couture de travers), et
                  il voudrait déjà le redonner. Il n'est PAS
                  paresseux, il dit oui à tout, et il tient.
     Cakey        compte tout le monde avant de fêter. Elle ne
                  partage pas son gâteau, et elle ne dit jamais une
                  surprise. « Il manque encore quelqu'un » : c'est
                  celui que Klara attend. On ne le nomme jamais.
     Barty        le sosie de Cakey, en tout petit, sans gâteau ni chapeau. Nouveau
                  dans la bande, toujours collé à elle. C'est son
                  premier Noël, et celui de Bernard aussi : c'est LUI
                  qui demande « c'est quoi, Noël ? ».
     le voisin    la petite silhouette à la fenêtre, à la fin du
                  chapitre 2, c'est Bernard.
   ============================================================ */


OBJETS.guirlande = { nom: "Une guirlande (éteinte)" };
OBJETS.biscuit = { nom: "Un biscuit de Fraisy" };
OBJETS.ruban = { nom: "Le ruban de Rosy" };
OBJETS.pommes = { nom: "Des pommes de pin" };
OBJETS.popcorn = { nom: "Une guirlande de pop-corn" };
OBJETS.etoile_papier = { nom: "Des étoiles en papier" };
OBJETS.bougie = { nom: "Des bougies" };
OBJETS.etoile_paille = { nom: "L'étoile de Doudou" };
OBJETS.seau = { nom: "Le seau de la serpillière" };
OBJETS.papier = { nom: "Neuf feuilles de papier" };
OBJETS.lettres = { nom: "Les lettres" };


const DONNEURS_C3 = ["c3_d_fraisy", "c3_d_bluey", "c3_d_rosy", "c3_d_cakey", "c3_d_doudou"];
const ECRIVAINS_C3 = ["c3_l_bluey", "c3_l_fraisy", "c3_l_rosy", "c3_l_cakey", "c3_l_doudou", "c3_l_bob", "c3_l_bernard", "c3_l_barty"];

// Le pied du sapin dans l'appartement : devant la troisième fenêtre,
// celle qu'on voit depuis chez le voisin.
const SAPIN_CHEZ_KLARA = { x: 13 * TAILLE_TUILE + 16, y: 4 * TAILLE_TUILE };


function chapitreTroisEnCours() {
    return typeof CHAPITRE !== "undefined" && CHAPITRE.courant === 3;
}

function cestSamsam() {
    return saitQue("c3_samsam");
}

// Où reprendre (accueil.js et octobre.js).
function sceneDuChapitre3() {
    if (saitQue("c3_matin") && !saitQue("c3_fini")) return "matin_noel";
    if (saitQue("c3_dehors") && !saitQue("c3_rentre")) {
        return saitQue("c3_butte") && !saitQue("c3_luge") ? "butte" : "cour_noel";
    }
    return "appartement";
}


/* Les raccourcis de test (octobre.js) : on avance l'histoire jusqu'à
   l'étape demandée, exactement comme si on l'avait jouée. */
function preparerLeRaccourciC3(etape) {

    const etapes = ["c3", "neige", "butte", "luge", "voisin", "samsam", "sapin", "etoile", "lettres", "matin"];
    const n = etapes.indexOf(etape);
    const d = memoire.drapeaux;
    const oui = function () { Array.from(arguments).forEach(function (c) { d[c] = true; }); };

    if (n >= 1) { oui("c3_commence", "c3_vu", "c3_dehors"); memoire.objets = ["guirlande", "biscuit", "ruban"]; }
    if (n >= 2) { oui("c3_cour", "c3_butte"); }
    if (n >= 4) { oui("c3_luge"); d.c3_pommes = 8; memoire.objets = ["guirlande", "ruban"]; }
    if (n >= 5) { oui("c3_rentre", "c3_samsam"); memoire.objets = []; }
    if (n >= 6) {
        oui("c3_s_debut", "c3_seau_dit", "c3_plante", ...DONNEURS_C3);
        memoire.objets = ["pommes", "popcorn", "ruban", "etoile_papier", "bougie", "etoile_paille"];
    }
    if (n >= 7) {
        oui("c3_decore");
        d.c3_decos = decorationsToutesPretes();
        memoire.objets = ["etoile_paille"];
    }
    if (n >= 8) { oui("c3_etoile", "c3_allume", "c3_bernard"); memoire.objets = []; }
    if (n >= 9) { oui("c3_papier", "c3_lettres", "c3_matin", ...ECRIVAINS_C3); }
    sauvegarder();
}

function decorationsToutesPretes() {
    const places = [[40, 34], [62, 38], [48, 50], [68, 54], [34, 56], [56, 66], [76, 70], [30, 72], [44, 80],
        [66, 82], [84, 88], [22, 90], [38, 96], [54, 92], [72, 100], [30, 106], [48, 108], [62, 110], [86, 104], [18, 104]];
    const libres = places.filter(function (p) { return dansLeSapin(p[0], p[1]); });
    return lesDecorationsAAccrocher().slice(0, libres.length).map(function (type, i) {
        return { type: type, x: libres[i][0], y: libres[i][1] };
    });
}


/* ============================================================
   L'INSTALLATION
   ============================================================ */
function installerChapitre3() {

    // PELUCHES survit aux changements de scène : on repart à neuf,
    // sinon Samsam existerait deux fois quand on l'incarne.
    Object.keys(PELUCHES).forEach(function (cle) { delete PELUCHES[cle]; });
    delete APPARENCES.samsam;            // il a son pyjama

    const casting = cestSamsam() ? [
        { cle: "bob", x: 9, y: 6, verbe: "Bob", action: voirBobC3 },
        { cle: "rosy", x: 11, y: 7, verbe: "Parler à Rosy", action: voirRosyC3 },
        { cle: "bluey", x: 16, y: 5, verbe: "Parler à Bluey", action: voirBlueyC3 },
    ] : [
        { cle: "samsam", x: 3, y: 3, verbe: "Parler à Samsam", action: voirSamsamC3 },
        { cle: "rosy", x: 10, y: 6, verbe: "Parler à Rosy", action: voirRosyC3 },
        { cle: "bluey", x: 7, y: 3, verbe: "Parler à Bluey", action: voirBlueyC3 },
    ];
    casting.push(
        { cle: "cakey", x: 8, y: 9, verbe: "Parler à Cakey", action: voirCakeyC3 },
        { cle: "barty", x: 9, y: 9, verbe: "Parler à Barty", action: voirBartyC3 },
        { cle: "doudou", x: 12, y: 10, verbe: "Parler à Doudou", action: voirDoudouC3 },
        { cle: "fraisy", x: 23, y: 4, verbe: "Parler à Fraisy", action: voirFraisyC3 }
    );
    if (cestSamsam()) {
        casting.push({ cle: "bernard", x: 6, y: 4, verbe: "Parler à Bernard", action: voirBernardC3, cache: !saitQue("c3_bernard"),
            actif: function () { return saitQue("c3_bernard"); } });
    }
    installerCasting(casting);

    installerDecor([
        { x: 4, y: 0, largeur: 3, hauteur: 1, verbe: verbeFenetreC3, action: laFenetreC3 },
        { x: 1, y: 14, largeur: 5, hauteur: 2, verbe: "Les rangements", action: lesRangementsC3 },
        { x: 9, y: 1, largeur: 2, hauteur: 3, verbe: verbeBureauC3, action: leBureauC3 },
        { x: 16, y: 8, largeur: 4, hauteur: 4, verbe: "La douche", action: laDoucheC3 },
        { x: 18, y: 1, largeur: 3, hauteur: 3, verbe: "Le frigo", action: leFrigoC3 },
        { x: 1, y: 8, largeur: 5, hauteur: 4, verbe: "Klara dort", action: leLitC3 },
        { x: 12, y: 2, largeur: 3, hauteur: 2, verbe: verbeSapinC3, action: leSapinC3, priorite: 1, actif: cestSamsam },
    ]);

    preparerLaVie();
    verifierLePlan(PIECES.studio);
    changerDeNuit(saitQue("c3_allume") ? "nuit_sapin" : "nuit_noel", 0);
    poserLaNeigeAuxFenetres();
    poserLeSapinChezKlara();
    son.fenetreFermee = true;
    onUpdate(function () { musiqueDeNoel("noel_appart"); });

    if (cestSamsam()) {
        // Samsam reprend là où il tenait la guirlande : sous la fenêtre.
        const s = get("bob")[0];
        if (s) {
            s.pos = vec2(5 * TAILLE_TUILE, 4 * TAILLE_TUILE);
            s.allure = s.animSpeed = 0.8;        // il marche sans se presser
        }
        coucherBobC3();
        commencerSamsam();
        return;
    }
    commencerBob();
}


function coucherBobC3() {
    const p = PELUCHES.bob;
    if (p) p.pose = saitQue("c3_decore") ? null : 80;
}


/* Le sapin dans la pièce : couché dans son filet, puis planté. Sa
   lumière est un deuxième objet, au-dessus de la nuit. */
const sapinC3 = { allume: 0, pousse: 0 };

function poserLeSapinChezKlara() {

    const S = SAPIN_CHEZ_KLARA;
    const P = { s: 1, ox: 0, oy: 0 };
    sapinC3.allume = saitQue("c3_allume") ? 1 : 0;
    sapinC3.pousse = 0;

    add([pos(0, 0), z(Z_DECOR + S.y), {
        draw: function () {
            if (!cestSamsam()) return;
            if (!saitQue("c3_plante")) {
                drawEllipse({ pos: vec2(S.x - 20, S.y + 2), radiusX: 54, radiusY: 6, color: rgb(0, 0, 0), opacity: 0.2 });
                drawSprite({ sprite: "sapin_noel", pos: vec2(S.x - 20, S.y - 14), anchor: "center", width: 42, height: 118, angle: 86 });
                return;
            }
            drawEllipse({ pos: vec2(S.x, S.y - 1), radiusX: 24, radiusY: 6, color: rgb(0, 0, 0), opacity: 0.28 });
            dessinerLeSapin(P, S.x, S.y, {
                seau: true, decos: memoire.drapeaux.c3_decos, fil: saitQue("c3_decore"), etoile: saitQue("c3_etoile"),
            });
            if (saitQue("c3_lettres")) {
                for (let i = 0; i < 9; i++) dessinerUneDeco(P, "lettres", S.x - 40 + i * 10, S.y + 3 + (i % 2) * 4, 13);
            }
        },
    }]);

    add([pos(0, 0), z(Z_NUIT + 2), {
        draw: function () {
            if (!saitQue("c3_allume")) return;
            sapinC3.allume = Math.min(1, sapinC3.allume + dt() / 1.5);
            dessinerLesLumieresDuSapin(P, S.x, S.y, sapinC3.allume, true);
        },
    }]);

    if (saitQue("c3_plante")) fermerLaPlaceDuSapin();
}

// Une fois planté, on ne marche plus à travers.
function fermerLaPlaceDuSapin() {
    add([
        rect(44, 14), pos(SAPIN_CHEZ_KLARA.x - 22, SAPIN_CHEZ_KLARA.y - 14),
        area(), body({ isStatic: true }), opacity(0), "obstacle",
    ]);
    const s = get("bob")[0];
    if (s && s.pos.dist(vec2(SAPIN_CHEZ_KLARA.x, SAPIN_CHEZ_KLARA.y)) < 60) {
        s.pos = vec2(SAPIN_CHEZ_KLARA.x - 8, SAPIN_CHEZ_KLARA.y + 44);
    }
}


/* ============================================================
   L'OBJECTIF, ET QUI A DU NEUF À DIRE
   ============================================================
   Toujours CE qu'il faut, jamais OÙ.
   ============================================================ */
function objectifChapitre3() {

    if (!saitQue("c3_commence") || saitQue("c3_matin") || saitQue("c3_fini")) return "";

    if (!cestSamsam()) {
        if (saitQue("c3_dehors")) return saitQue("c3_luge") ? "" : "Monter chercher le sapin.";
        if (!saitQue("c3_vu")) return "Trouver un sapin.";
        const manque = [];
        if (!aObjet("guirlande")) manque.push("une corde");
        if (!aObjet("biscuit")) manque.push("de quoi négocier avec la mouette");
        if (manque.length) return "Il manque " + manque.join(", et ") + ".";
        return "Descendre par la fenêtre.";
    }

    if (!saitQue("c3_s_debut")) return "";
    if (!saitQue("c3_plante")) return aObjet("seau") ? "Planter le sapin." : "Trouver un pied pour le sapin.";
    if (!saitQue("c3_decore")) {
        const n = combien(DONNEURS_C3);
        return n < 5 ? "Demander des décorations à chacun. (" + n + "/5)" : "Décorer le sapin.";
    }
    if (!saitQue("c3_etoile")) return "Mettre l'étoile tout en haut.";
    if (!saitQue("c3_allume")) return "Trouver une prise pour la guirlande.";
    if (!saitQue("c3_bernard")) return "Ouvrir à celui qui frappe au carreau.";
    if (!saitQue("c3_papier")) return "Trouver du papier.";
    const n = combien(ECRIVAINS_C3);
    if (n < 8) return "Donner une feuille à chacun. (" + n + "/8)";
    return "Poser les lettres sous le sapin.";
}


function bullesChapitre3() {
    if (!saitQue("c3_commence")) return;
    const dire = function (cles, prefixe) {
        cles.forEach(function (c) { marquerDuNeuf(c, !saitQue(prefixe + c)); });
    };
    if (!cestSamsam()) {
        if (!saitQue("c3_vu")) { marquerDuNeuf("bluey", true); return; }
        marquerDuNeuf("fraisy", !aObjet("biscuit"));
        marquerDuNeuf("samsam", !aObjet("guirlande") && !saitQue("c3_carton"));
        marquerDuNeuf("rosy", !aObjet("ruban"));
        return;
    }
    if (!saitQue("c3_plante")) { marquerDuNeuf("doudou", !aObjet("seau") && !saitQue("c3_seau_dit")); return; }
    if (!saitQue("c3_decore")) { dire(["fraisy", "bluey", "rosy", "cakey", "doudou"], "c3_d_"); return; }
    if (saitQue("c3_papier") && combien(ECRIVAINS_C3) < 8) dire(["bluey", "fraisy", "rosy", "cakey", "barty", "doudou", "bob", "bernard"], "c3_l_");
}


/* ============================================================
   1. BOB
   ============================================================ */
function commencerBob() {

    if (saitQue("c3_commence")) { rafraichirObjectif(); return; }

    afficherCarton("Le Noël des doudous", "Kiel, en décembre. Deux heures du matin.", function () {
        lancerDialogue([
            { texte: "Dehors, il neige. Dedans, tout le monde est réveillé, sauf Klara." },
            { qui: "bluey", texte: "BOB !! LE CIEL, IL TOMBE !!" },
            { qui: "bob", texte: "C'est de la neige, Bluey." },
            { qui: "bluey", texte: "ELLE VA OÙ ?!" },
            { qui: "bob", texte: "Par terre." },
            { qui: "bluey", texte: "ET APRÈS ?!" },
            { qui: "doudou", texte: "Après, on la regarde." },
            { qui: "cakey", texte: "Justement ! Venez tous. Sans courir." },
            { qui: "cakey", texte: "C'est bientôt Noël." },
            { texte: "Contre sa patte, il y a Barty. Même couleur, même sourire, en tout petit." },
            { qui: "barty", texte: "C'est quoi, Noël ?" },
            { qui: "fraisy", texte: "C'est quand on mange !" },
            { qui: "bluey", texte: "Y A DES LUMIÈRES PARTOUT !!" },
            { qui: "cakey", texte: "Tu vas voir, Barty. C'est ton premier." },
            { qui: "cakey", texte: "Bon. Regardez bien l'appartement, et dites-moi ce que vous voyez." },
            { texte: "Tout le monde regarde. Un lit, un tapis, un frigo." },
            { qui: "fraisy", texte: "Je vois rien." },
            { qui: "cakey", texte: "Voilà. Pas une guirlande, pas un sapin. Rien." },
            { qui: "rosy", texte: "Klara travaille tout le temps, en ce moment. Elle n'a pas eu une minute." },
            { qui: "bob", texte: "Alors on s'en occupe." },
            { qui: "samsam", texte: "Cette nuit ?" },
            { qui: "bob", texte: "Cette nuit." },
            { qui: "cakey", texte: "Elle se réveille, et c'est Noël. Et personne ne lui a rien dit. Surtout pas moi." },
        ], function () {
            noter("c3_commence");
            rafraichirObjectif();
        });
    });
}


function voirLaCour() {
    lancerDialogue([
        { qui: "bluey", texte: "BOB ! REGARDE LÀ-BAS !!" },
        { texte: "La cour est toute blanche. Derrière, tout en haut de la butte, il y a une tache verte." },
        { qui: "bluey", texte: "Y A UN ARBRE TOUT SEUL !!" },
        { qui: "bob", texte: "C'est un sapin." },
        { qui: "bluey", texte: "ET Y A L'OISEAU GÉANT DESSUS !!" },
        { texte: "Tout en haut, à la place de l'étoile, la mouette dort en boule." },
        { qui: "bob", texte: "On se connaît." },
        { qui: "bob", texte: "Il me faut une corde pour descendre. Et de quoi négocier." },
    ], function () {
        noter("c3_vu");
        rafraichirObjectif();
    });
}


function verbeFenetreC3() {
    if (cestSamsam()) return saitQue("c3_allume") && !saitQue("c3_bernard") ? "Ouvrir la fenêtre" : "La fenêtre";
    return aObjet("guirlande") && aObjet("biscuit") ? "Descendre" : "La fenêtre";
}


function laFenetreC3() {

    if (cestSamsam()) {
        if (saitQue("c3_allume") && !saitQue("c3_bernard")) { ouvrirABernard(); return; }
        lancerDialogue([{ texte: "La neige monte doucement sur le rebord. En face, une fenêtre sur deux a une étoile allumée." }]);
        return;
    }

    if (!saitQue("c3_vu")) { voirLaCour(); return; }

    if (!aObjet("guirlande") || !aObjet("biscuit")) {
        lancerDialogue([
            { texte: "Là-haut, sur la butte, le sapin attend. La mouette aussi." },
            aObjet("guirlande")
                ? { qui: "bob", texte: "Il me faut quelque chose qu'elle aime." }
                : { qui: "bob", texte: "Pas sans corde. J'ai déjà fait." },
        ]);
        return;
    }

    const repliques = [];
    if (!aObjet("ruban")) {
        repliques.push({ qui: "rosy", texte: "Bob, attends !" });
        repliques.push({ qui: "rosy", texte: "Prends mon ruban. Pour attacher le sapin. Et pour penser à revenir.", quand: function () { prendreObjet("ruban"); } });
        repliques.push({ qui: "bob", texte: "J'y— oui. J'y pense déjà." });
    }
    repliques.push({ texte: "Samsam passe la guirlande deux fois autour de son ventre." });
    repliques.push({ qui: "samsam", texte: "Je tiens." });
    repliques.push({ qui: "bob", texte: "Je sais." });
    repliques.push({ qui: "bluey", texte: "TU ME RAPPORTES DE LA NEIGE ?!" });
    repliques.push({ qui: "bob", texte: "Si elle tient jusqu'en haut." });

    lancerDialogue(repliques, function () {
        noter("c3_dehors");
        afficherCarton("La cour", "Deux étages plus bas.", function () { go("cour_noel"); });
    });
}


function voirSamsamC3() {

    if (!saitQue("c3_vu")) {
        lancerDialogue([
            { qui: "samsam", texte: "Je peux aider ?" },
            { qui: "bob", texte: "Bientôt. Je cherche un sapin." },
            { qui: "samsam", texte: "D'accord. Je reste prêt." },
        ]);
        return;
    }
    if (aObjet("guirlande")) {
        lancerDialogue([
            { qui: "samsam", texte: "Quand tu veux descendre, je suis là." },
            { qui: "bob", texte: "Tu es toujours là." },
            { qui: "samsam", texte: "Oui." },
        ]);
        return;
    }
    lancerDialogue([
        { qui: "bob", texte: "Samsam, il me faut une corde." },
        { texte: "Samsam attrape le bas de son pyjama." },
        { qui: "bob", texte: "Non." },
        { qui: "samsam", texte: "Il a l'habitude, maintenant." },
        { qui: "bob", texte: "Il neige. Tu le gardes." },
        { qui: "samsam", texte: "Alors il y a un carton, dans les rangements. Il y a « Noël » écrit dessus." },
        { qui: "samsam", texte: "J'ai dormi contre tout l'été. Il fait un petit bruit de verre." },
    ], function () {
        noter("c3_carton");
        rafraichirObjectif();
    });
}


function lesRangementsC3() {
    if (cestSamsam() || aObjet("guirlande")) {
        lancerDialogue([{ texte: "Des manteaux, des pulls, et un carton vide marqué « Noël »." }]);
        return;
    }
    if (!saitQue("c3_vu")) {
        lancerDialogue([
            { texte: "Des manteaux, des pulls, des cartons. Pas de sapin." },
            { qui: "bob", texte: "Ça aurait été étonnant." },
        ]);
        return;
    }
    lancerDialogue([
        { texte: "Tout au fond, un carton. Dessus, au feutre : « Noël »." },
        { texte: "Dedans, il y a une guirlande lumineuse. Un seul nœud, énorme." },
        { qui: "bob", texte: "J'ai déjà vu un nid mieux rangé." },
        { texte: "Dix minutes plus tard, elle est presque droite." },
        { qui: "bob", texte: "C'est long, c'est solide. Ça ira." },
    ], function () {
        prendreObjet("guirlande");
        rafraichirObjectif();
    });
}


/* ============================================================
   LES SEPT, QUI QU'ON INCARNE
   ============================================================ */
function donnerSaDecoration(cle, objet, repliques) {
    lancerDialogue(repliques, function () {
        prendreObjet(objet);
        noter("c3_d_" + cle);
        rafraichirObjectif();
    });
}

function recevoirSaLettre(cle, repliques) {
    lancerDialogue(repliques, function () {
        noter("c3_l_" + cle);
        if (combien(ECRIVAINS_C3) >= 8) { donnerObjet("papier"); prendreObjet("lettres"); }
        rafraichirObjectif();
    });
}

// Samsam est-il en train de demander des décorations ? des lettres ?
function tempsDesDecos(cle) { return saitQue("c3_plante") && !saitQue("c3_decore") && !saitQue("c3_d_" + cle); }
function tempsDesLettres(cle) { return saitQue("c3_papier") && !saitQue("c3_l_" + cle); }


function voirFraisyC3() {

    if (!cestSamsam()) {
        if (!saitQue("c3_vu") || aObjet("biscuit")) {
            lancerDialogue([
                { texte: "Le four est allumé. Ça sent la cannelle dans toute la cuisine." },
                { qui: "fraisy", texte: "Je fais des biscuits ! J'en ai fait douze !" },
                { texte: "Sur la plaque, il y en a trois." },
                { qui: "bob", texte: "Fraisy." },
                { qui: "fraisy", texte: "Je goûte. Un cuisinier, ça goûte." },
            ]);
            return;
        }
        lancerDialogue([
            { qui: "bob", texte: "Il me faut un biscuit. C'est pour la mouette." },
            { qui: "fraisy", texte: "CELLE QUI A VOLÉ ROSY ?!" },
            { qui: "bob", texte: "Elle a rendu le pétale." },
            { qui: "fraisy", texte: "Ah oui. C'est vrai que ça compte." },
            { qui: "fraisy", texte: "Tiens. C'est le plus beau." },
            { texte: "C'est aussi le dernier." },
        ], function () {
            prendreObjet("biscuit");
            rafraichirObjectif();
        });
        return;
    }

    if (!saitQue("c3_plante")) {
        lancerDialogue([
            { qui: "fraisy", texte: "Un sapin couché, c'est un buisson ! Mets-le debout, et je te donne un truc." },
            { qui: "samsam", texte: "Oui." },
        ]);
        return;
    }
    if (tempsDesDecos("fraisy")) {
        donnerSaDecoration("fraisy", "popcorn", [
            { qui: "fraisy", texte: "J'ai fait une guirlande en pop-corn ! Elle fait deux mètres !" },
            { texte: "Elle fait quarante centimètres." },
            { qui: "fraisy", texte: "Elle faisait deux mètres." },
            { qui: "samsam", texte: "Elle est très bien comme ça." },
            { qui: "fraisy", texte: "Merci ! C'est moi qui ai choisi lesquels garder." },
        ]);
        return;
    }
    if (tempsDesLettres("fraisy")) {
        recevoirSaLettre("fraisy", [
            { qui: "fraisy", texte: "Je peux dessiner une crêpe ?" },
            { qui: "samsam", texte: "Oui." },
            { qui: "fraisy", texte: "Et si je rate, je peux manger la feuille ?" },
            { qui: "samsam", texte: "Non." },
            { texte: "Samsam dit rarement non. Il s'excuse deux fois." },
        ]);
        return;
    }
    lancerDialogue([{ qui: "fraisy", texte: "J'ai remis des biscuits au four. Ceux-là, je les garde. Dans mon ventre." }]);
}


function voirBlueyC3() {

    if (!cestSamsam()) {
        if (!saitQue("c3_vu")) { voirLaCour(); return; }
        lancerDialogue([
            { qui: "bluey", texte: "J'AI COMPTÉ LES FLOCONS !! Y EN A QUATRE !!" },
            { qui: "bob", texte: "Il y en a plus que ça." },
            { qui: "bluey", texte: "JE SAIS COMPTER QUE JUSQU'À QUATRE !!" },
        ]);
        return;
    }

    if (!saitQue("c3_plante")) {
        lancerDialogue([
            { qui: "bluey", texte: "IL DORT, LE SAPIN ?!" },
            { qui: "samsam", texte: "Il a voyagé." },
            { qui: "bluey", texte: "FAUT LE RÉVEILLER !!" },
        ]);
        return;
    }
    if (tempsDesDecos("bluey")) {
        donnerSaDecoration("bluey", "etoile_papier", [
            { qui: "bluey", texte: "J'AI DÉCOUPÉ DES ÉTOILES !! TOUT SEUL !!" },
            { qui: "samsam", texte: "Celle-là est ronde." },
            { qui: "bluey", texte: "C'EST UNE ÉTOILE TRÈS LOIN !!" },
            { qui: "samsam", texte: "C'est vrai. De loin, elles sont rondes." },
        ]);
        return;
    }
    if (tempsDesLettres("bluey")) {
        recevoirSaLettre("bluey", [
            { qui: "bluey", texte: "COMMENT ON ÉCRIT « MAMAN » ?!" },
            { qui: "samsam", texte: "M, A, M, A, N." },
            { qui: "bluey", texte: "Y A DEUX FOIS LA MÊME CHOSE !!" },
            { qui: "samsam", texte: "Oui. C'est pour que ça dure." },
            { texte: "Bluey écrit à plat ventre. La feuille est plus grande que lui." },
        ]);
        return;
    }
    lancerDialogue([saitQue("c3_allume")
        ? { qui: "bluey", texte: "je regarde les lumières. chut." }
        : { qui: "bluey", texte: "IL EST DEBOUT !! LE SAPIN IL EST DEBOUT !!" }]);
}


function voirRosyC3() {

    if (!cestSamsam()) {
        if (aObjet("ruban")) {
            lancerDialogue([
                { qui: "rosy", texte: "Tu redescends ce mur. Encore." },
                { qui: "bob", texte: "Cette fois, je sais où sont les briques." },
                { qui: "rosy", texte: "Fais attention quand même." },
            ]);
            return;
        }
        if (!saitQue("c3_vu")) {
            lancerDialogue([
                { qui: "rosy", texte: "Tu crois qu'elle sera contente ?" },
                { qui: "bob", texte: "Elle sera contente." },
                { qui: "rosy", texte: "Et nous, on sera ensemble pour Noël." },
                { qui: "bob", texte: "Oui. Je— oui. Beaucoup." },
            ]);
            return;
        }
        lancerDialogue([
            { qui: "rosy", texte: "Il fait moins quatre, dehors." },
            { qui: "bob", texte: "Je suis en peluche." },
            { qui: "rosy", texte: "Moi aussi, et j'ai froid pour toi." },
            { texte: "Elle défait le ruban rouge qu'elle gardait autour de sa rose." },
            { qui: "rosy", texte: "Pour attacher le sapin. Et pour que tu penses à revenir." },
            { qui: "bob", texte: "J'y pense déjà. Enfin— au ruban. À toi. Aux deux." },
        ], function () {
            prendreObjet("ruban");
            rafraichirObjectif();
        });
        return;
    }

    if (!saitQue("c3_plante")) {
        lancerDialogue([
            { qui: "rosy", texte: "Montre tes pattes. La guirlande t'a fait mal ?" },
            { qui: "samsam", texte: "Un peu. C'est pas grave." },
            { qui: "rosy", texte: "Un peu, ça compte aussi." },
            { texte: "Elle souffle dessus. Ça va mieux." },
        ]);
        return;
    }
    if (tempsDesDecos("rosy")) {
        donnerSaDecoration("rosy", "ruban", [
            { qui: "rosy", texte: "J'ai gardé les rubans de tous les cadeaux de l'année." },
            { qui: "rosy", texte: "Klara les jette. Moi, je les repêche." },
            { qui: "samsam", texte: "Celui-là est mouillé." },
            { qui: "rosy", texte: "Il a fait de la luge avec Bob. C'est mon préféré." },
        ]);
        return;
    }
    if (tempsDesLettres("rosy")) {
        recevoirSaLettre("rosy", [
            { qui: "rosy", texte: "Tu crois qu'elle sait qu'on l'aime ?" },
            { qui: "samsam", texte: "Oui." },
            { qui: "rosy", texte: "Alors pourquoi on l'écrit ?" },
            { qui: "samsam", texte: "Pour les jours où elle oublie." },
        ]);
        return;
    }
    lancerDialogue([{ qui: "rosy", texte: "Bob a encore de la neige dans les oreilles. Je le laisse croire que je n'ai rien vu." }]);
}


function voirCakeyC3() {

    if (!cestSamsam()) {
        lancerDialogue([
            { qui: "cakey", texte: "J'ai fait une liste. Un sapin. Des décorations. Du silence." },
            { qui: "bob", texte: "Et du gâteau ?" },
            { qui: "cakey", texte: "Mon gâteau n'est pas sur la liste." },
        ]);
        return;
    }
    if (!saitQue("c3_plante")) {
        lancerDialogue([
            { qui: "cakey", texte: "Il faut d'abord qu'il tienne debout. Je parle du sapin." },
            { qui: "cakey", texte: "Bob, on le laisse dormir." },
        ]);
        return;
    }
    if (tempsDesDecos("cakey")) {
        donnerSaDecoration("cakey", "bougie", [
            { qui: "cakey", texte: "Des bougies ! J'en ai toujours sur moi, en cas de fête imprévue." },
            { qui: "samsam", texte: "Il est beau, ton gâteau." },
            { qui: "cakey", texte: "Merci, Samsam." },
            { texte: "Elle le recule de trois centimètres." },
            { qui: "barty", texte: "La rose, c'est moi qui l'ai choisie." },
        ]);
        return;
    }
    if (tempsDesLettres("cakey")) {
        recevoirSaLettre("cakey", [
            { qui: "cakey", texte: "J'ai déjà fini ! Quatre pages !" },
            { qui: "samsam", texte: "Je t'ai donné une feuille." },
            { qui: "cakey", texte: "J'ai écrit tout petit. Et j'ai barré les surprises." },
        ]);
        return;
    }
    lancerDialogue([{ qui: "cakey", texte: "Tu te débrouilles très bien. Je le note, on le fêtera." }]);
}


function voirBartyC3() {

    if (!cestSamsam()) {
        lancerDialogue([
            { qui: "barty", texte: "Moi aussi, j'ai fait une liste. Comme Cakey." },
            { qui: "bob", texte: "Il y a quoi, dessus ?" },
            { qui: "barty", texte: "Cakey." },
        ]);
        return;
    }
    if (!saitQue("c3_plante")) {
        lancerDialogue([
            { qui: "barty", texte: "T'es très grand." },
            { qui: "samsam", texte: "Oui." },
            { qui: "barty", texte: "Tu le vois, Noël, de là-haut ?" },
            { qui: "samsam", texte: "Pas encore. Bientôt." },
        ]);
        return;
    }
    if (tempsDesLettres("barty")) {
        recevoirSaLettre("barty", [
            { qui: "barty", texte: "Je sais pas bien écrire." },
            { qui: "samsam", texte: "Tu me dis, et je t'aide." },
            { texte: "Barty parle tout bas, à l'oreille de Samsam. Ça prend un moment. Samsam renifle un peu." },
        ]);
        return;
    }
    lancerDialogue([saitQue("c3_allume")
        ? { qui: "barty", texte: "On peut faire Noël demain aussi ?" }
        : { qui: "barty", texte: "Moi, je tiens la patte de Cakey. C'est mon travail." }]);
}


function voirDoudouC3() {

    if (!cestSamsam()) {
        if (!saitQue("c3_vu")) {
            lancerDialogue([
                { qui: "doudou", texte: "J'ai connu un sapin qui tenait dans un verre d'eau." },
                { qui: "doudou", texte: "C'était une seule branche, avec un fil doré. Le plus beau de tous." },
                { qui: "bob", texte: "Pourquoi le plus beau ?" },
                { qui: "doudou", texte: "Tout le monde était là." },
            ]);
            return;
        }
        lancerDialogue([
            { qui: "doudou", texte: "Ici, quand on ne veut plus d'une chose, on la pose dehors avec un mot. « Zu verschenken »." },
            { qui: "bob", texte: "Ça veut dire quoi ?" },
            { qui: "doudou", texte: "« À donner ». J'ai attendu une nuit avec ce mot-là, moi aussi, il y a longtemps." },
            { qui: "bob", texte: "Et après ?" },
            { qui: "doudou", texte: "Après, quelqu'un est passé." },
        ]);
        return;
    }

    if (!saitQue("c3_plante")) {
        lancerDialogue([
            { qui: "doudou", texte: "Autrefois, on les plantait dans un seau, avec des cailloux." },
            { qui: "samsam", texte: "Il y a un seau dans la douche." },
            { qui: "doudou", texte: "Tu vois. Tu savais déjà." },
        ], function () {
            noter("c3_seau_dit");
            rafraichirObjectif();
        });
        return;
    }
    if (tempsDesDecos("doudou")) {
        donnerSaDecoration("doudou", "etoile_paille", [
            { qui: "doudou", texte: "Approche, mon grand. Il y a une couture, là, sous mon bras. Tire." },
            { texte: "Samsam tire. Dedans, bien à plat, il y a une étoile en paille." },
            { qui: "doudou", texte: "Elle a fait tous mes Noëls. Je la gardais au chaud." },
            { qui: "samsam", texte: "Elle est un peu abîmée." },
            { qui: "doudou", texte: "Moi aussi. On n'a jamais raté un sapin." },
        ]);
        return;
    }
    if (tempsDesLettres("doudou")) {
        recevoirSaLettre("doudou", [
            { qui: "doudou", texte: "Ma patte tremble un peu. Tu me tiens la feuille ?" },
            { qui: "samsam", texte: "Je tiens." },
            { texte: "Doudou écrit quatre phrases d'un coup. Il les avait prêtes depuis longtemps." },
        ]);
        return;
    }
    lancerDialogue([{ qui: "doudou", texte: "Assieds-toi quand tu veux. Un sapin, ça se regarde assis." }]);
}


function voirBobC3() {

    if (!saitQue("c3_decore")) {
        lancerDialogue([
            { texte: "Bob dort d'un coup, comme une lampe qu'on éteint. Il a un flocon sur le nez." },
            { qui: "samsam", texte: "Dors. Je m'occupe de la suite." },
        ]);
        return;
    }
    if (tempsDesLettres("bob")) {
        recevoirSaLettre("bob", [
            { qui: "bob", texte: "J'ai mis « Bonjour Klara ». Après, je sais pas." },
            { qui: "samsam", texte: "Qu'est-ce que tu fais, la nuit, quand elle dort ?" },
            { qui: "bob", texte: "Je surveille." },
            { qui: "samsam", texte: "Écris ça." },
        ]);
        return;
    }
    lancerDialogue([
        { qui: "bob", texte: "T'es un bon chef, Samsam." },
        { qui: "samsam", texte: "Je fais juste ce qu'on me demande." },
        { qui: "bob", texte: "Personne t'a demandé tout ça." },
    ]);
}


function voirBernardC3() {
    if (tempsDesLettres("bernard")) {
        recevoirSaLettre("bernard", [
            { qui: "bernard", texte: "Je mets quoi ? « Salut, c'est Bernard » ?" },
            { qui: "samsam", texte: "Oui. C'est très bien." },
            { qui: "bernard", texte: "Ah. Je disais ça pour rire. Bon, je le garde." },
        ]);
        return;
    }
    lancerDialogue([
        { qui: "bernard", texte: "On est bien, chez vous. Ça sent le biscuit." },
        { qui: "bernard", texte: "Je me suis assis cinq minutes. C'était y a une heure, je crois." },
    ]);
}


/* ============================================================
   2. SAMSAM
   ============================================================ */
function commencerSamsam() {

    if (saitQue("c3_s_debut")) { rafraichirObjectif(); return; }

    afficherCarton("Samsam", "C'est à lui de jouer.", function () {
        lancerDialogue([
            { texte: "Samsam pose la guirlande. Il a encore la marque du fil dans les pattes." },
            { qui: "rosy", texte: "Bob, tu as de la neige jusque dans les oreilles." },
            { qui: "bob", texte: "Ça va. Je m'assois juste deux—" },
            { texte: "Bob dort." },
            { qui: "bluey", texte: "IL EST CASSÉ ?!" },
            { qui: "doudou", texte: "Non. Il a fini sa journée." },
            { qui: "cakey", texte: "Bon. Pour la suite, il nous faut quelqu'un de grand." },
            { texte: "Tout le monde regarde Samsam." },
            { qui: "samsam", texte: "Moi ?" },
            { qui: "samsam", texte: "Oui. D'accord. Oui." },
        ], function () {
            noter("c3_s_debut");
            rafraichirObjectif();
        });
    });
}


function laDoucheC3() {
    if (!cestSamsam() || aObjet("seau") || saitQue("c3_plante")) {
        lancerDialogue([{ texte: "La douche goutte. Une goutte toutes les onze secondes. Samsam les a comptées, une nuit." }]);
        return;
    }
    lancerDialogue([
        { texte: "Derrière le rideau, il y a le seau gris, celui de la serpillière. Il est lourd : il y a des galets de la plage dedans." },
        { qui: "samsam", texte: "Pardon. Je t'emprunte." },
        { texte: "Samsam parle aussi aux seaux." },
    ], function () {
        prendreObjet("seau");
        rafraichirObjectif();
    });
}


function verbeSapinC3() {
    if (!saitQue("c3_plante")) return aObjet("seau") ? "Planter le sapin" : "Le sapin";
    if (!saitQue("c3_decore")) return combien(DONNEURS_C3) < 5 ? "Le sapin" : "Décorer";
    if (!saitQue("c3_etoile")) return "Mettre l'étoile";
    if (aObjet("lettres")) return "Poser les lettres";
    return "Le sapin";
}


function leSapinC3() {

    if (!saitQue("c3_plante")) {
        if (!aObjet("seau")) {
            lancerDialogue([
                { texte: "Samsam le met debout. Il le lâche. Le sapin se recouche." },
                { qui: "samsam", texte: "Je comprends." },
            ]);
            return;
        }
        lancerDialogue([
            { texte: "Samsam prend le sapin dans ses bras. C'est le seul de la bande qui peut." },
            { texte: "Il le pose dans le seau, très doucement, et tasse les galets.", quand: planterLeSapin },
            { texte: "Le sapin penche un peu." },
            { qui: "samsam", texte: "Moi aussi, je penche. C'est rien." },
            { qui: "cakey", texte: "Il est MAGNIFIQUE ! Il est tordu, et il est magnifique !" },
            { qui: "cakey", texte: "Mais il est tout nu. Va voir les autres, chacun a préparé quelque chose." },
        ], function () { rafraichirObjectif(); });
        return;
    }

    if (!saitQue("c3_decore")) {
        if (combien(DONNEURS_C3) < 5) {
            lancerDialogue([{ texte: "Il sent la forêt et un peu la mouette. Il lui manque encore des décorations." }]);
            return;
        }
        decorerLeSapin(function (decos) {
            memoire.drapeaux.c3_decos = decos;
            ["popcorn", "ruban", "etoile_papier", "bougie", "pommes"].forEach(donnerObjet);
            noter("c3_decore");
            apresLaDecoration();
        });
        return;
    }

    if (!saitQue("c3_etoile")) { mettreLEtoile(); return; }
    if (aObjet("lettres")) { poserLesLettres(); return; }
    lancerDialogue([saitQue("c3_allume")
        ? { texte: "Il brille. Il penche. Il est parfait." }
        : { texte: "L'étoile est en haut. La guirlande attend une prise." }]);
}


function planterLeSapin() {
    noter("c3_plante");
    donnerObjet("seau");
    if ((memoire.drapeaux.c3_pommes || 0) > 0) prendreObjet("pommes");
    jouerSon("atterrissage");
    shake(3);
    fermerLaPlaceDuSapin();
}


function apresLaDecoration() {
    rafraichirObjectif();
    lancerDialogue([
        { qui: "bluey", texte: "C'EST LE PLUS BEAU SAPIN DU MONDE !! ET J'EN AI VU UN !!" },
        { qui: "samsam", texte: "Il reste l'étoile." },
        { texte: "Samsam tend la patte. Il lui manque la hauteur d'un Bob." },
        { texte: "Sur le tapis, Bob ouvre un œil.", quand: coucherBobC3 },
        { qui: "bob", texte: "Quelqu'un a besoin de moi ?" },
    ], mettreLEtoile);
}


function mettreLEtoile() {
    lancerDialogue([
        { qui: "samsam", texte: "Monte. Je te porte." },
        { qui: "bob", texte: "Il manque encore un bout." },
        { qui: "fraisy", texte: "J'arrive ! Je suis légère ! Presque !" },
        { qui: "bluey", texte: "MOI JE VAIS TOUT EN HAUT !! TOUT EN HAUT !!" },
        { qui: "cakey", texte: "Moi, je dirige. J'ai les pattes prises." },
    ], function () {
        wait(0.2, function () {
            jeuDeLaPyramide(function () {
                donnerObjet("etoile_paille");
                noter("c3_etoile");
                rafraichirObjectif();
                lancerDialogue([
                    { qui: "bluey", texte: "J'AI TOUCHÉ L'ÉTOILE !! C'EST MOI L'ÉTOILE !!" },
                    { qui: "rosy", texte: "Descends doucement. Doucement. Doucement !" },
                    { qui: "barty", texte: "Encore !" },
                    { qui: "cakey", texte: "Non, Barty." },
                    { qui: "bob", texte: "On était pas trop lourds ?" },
                    { qui: "samsam", texte: "Vous n'êtes jamais trop lourds." },
                    { qui: "cakey", texte: "Il ne manque plus que la lumière !" },
                ]);
            });
        });
    });
}


function verbeBureauC3() {
    if (cestSamsam() && saitQue("c3_etoile") && !saitQue("c3_allume")) return "Brancher la guirlande";
    if (cestSamsam() && saitQue("c3_bernard") && !saitQue("c3_papier")) return "Prendre du papier";
    return "Le bureau";
}


function leBureauC3() {

    if (cestSamsam() && saitQue("c3_etoile") && !saitQue("c3_allume")) {
        lancerDialogue([
            { texte: "Derrière le bureau, il reste une prise libre. Tout le monde retient son souffle." },
            { qui: "samsam", texte: "Elle a tenu Bob. Elle peut bien tenir une nuit de plus." },
            { texte: "Clic.", quand: allumerLeSapin },
            { texte: "D'un coup, tout l'appartement est doré." },
            { qui: "fraisy", texte: "Oh." },
            { qui: "bluey", texte: "...oh." },
            { texte: "C'est la première fois que Bluey parle tout bas." },
            { qui: "barty", texte: "C'est ça, Noël ?" },
            { qui: "cakey", texte: "Oui, Barty. C'est ça." },
            { qui: "doudou", texte: "Voilà. Comme dans le verre d'eau." },
            { texte: "Au carreau, quelqu'un frappe. Trois petits coups, très polis.", quand: frapperAuCarreau },
        ], function () { rafraichirObjectif(); });
        return;
    }

    if (cestSamsam() && saitQue("c3_bernard") && !saitQue("c3_papier")) {
        lancerDialogue([
            { texte: "Une pile de feuilles, un stylo bleu. Samsam en prend neuf, et remet la pile bien droite." },
            { qui: "samsam", texte: "Une chacun." },
        ], function () {
            noter("c3_papier");
            prendreObjet("papier");
            rafraichirObjectif();
        });
        return;
    }

    lancerDialogue([{ texte: "Un écran en veille, un mug vide, et un calendrier de l'Avent. La case du jour n'est pas encore ouverte." }]);
}


function allumerLeSapin() {
    noter("c3_allume");
    if (typeof jouerSon === "function") { jouerSon("prise"); jouerSon("revelation"); }
    [0.1, 0.25, 0.4, 0.6].forEach(function (q) { wait(q, function () { sonSynthe("tinte", 0.6); }); });
    changerDeNuit("nuit_sapin", 1.6);
}

function frapperAuCarreau() {
    [0, 0.28, 0.56].forEach(function (q) { wait(q, function () { sonSynthe("vitre", 0.8); }); });
}


function ouvrirABernard() {
    lancerDialogue([
        { texte: "Sur le rebord, il y a un petit chien en peluche, avec de la neige entre les oreilles. Il a l'air d'attendre le bus.", quand: function () { jouerSon("fenetreOuvre"); } },
        { qui: "bernard", texte: "Salut. J'ai vu la lumière." },
        { qui: "bernard", texte: "Si c'était pas pour moi, je fais demi-tour, hein. Y a pas de souci." },
        { qui: "samsam", texte: "C'était pour toi. Entre, il fait chaud.", quand: faireEntrerBernard },
        { qui: "bluey", texte: "UN CHIEN !! T'ES DOUX ?!" },
        { qui: "bernard", texte: "Je crois. Vas-y, touche." },
        { qui: "bluey", texte: "IL EST DOUX !! ON LE GARDE !!" },
        { qui: "barty", texte: "Moi, c'est mon premier Noël. Et toi ?" },
        { qui: "bernard", texte: "Moi aussi. On va faire comme si on savait." },
        { qui: "rosy", texte: "C'est toi qui m'as vue partir, en octobre ?" },
        { qui: "bernard", texte: "J'ai aboyé. Mais j'ai une toute petite voix. Désolé." },
        { qui: "rosy", texte: "Tu étais le seul à regarder. Merci." },
        { qui: "cakey", texte: "Attendez. Je compte." },
        { qui: "cakey", texte: "Bluey. Fraisy. Doudou. Samsam. Rosy. Bob. Barty. Et Bernard." },
        { qui: "bernard", texte: "Je compte, moi ? Ça fait deux minutes que je suis là." },
        { qui: "cakey", texte: "Deux minutes, ça suffit largement." },
        { qui: "fraisy", texte: "Alors on coupe le gâteau ?" },
        { qui: "cakey", texte: "Non. Il manque encore quelqu'un. Il arrive bientôt." },
        { texte: "Personne ne demande qui. Klara sourit en dormant." },
        { qui: "bernard", texte: "Il est beau, votre sapin. Et dessous, y a quoi ?" },
        { texte: "Tout le monde regarde sous le sapin. Il y a un seau." },
        { qui: "bluey", texte: "ON A OUBLIÉ LES CADEAUX !!" },
        { qui: "rosy", texte: "On n'a pas d'argent. On n'a même pas de poches." },
        { texte: "Long silence. Puis Samsam lève la patte." },
        { qui: "samsam", texte: "On pourrait lui dire merci." },
        { qui: "samsam", texte: "Par écrit. Chacun sa lettre." },
        { qui: "cakey", texte: "Samsam. C'est la meilleure idée de l'année." },
        { qui: "cakey", texte: "Et l'année est presque finie, donc c'est officiel." },
    ], function () {
        noter("c3_bernard");
        rafraichirObjectif();
    });
}

function faireEntrerBernard() {
    noter("c3_bernard");
    const p = PELUCHES.bernard;
    if (!p) return;
    montrerPeluche(p, true);
    p.bump = 6;
    jouerSon("porteFerme", { volume: 0.5 });
}


function poserLesLettres() {
    lancerDialogue([
        { texte: "Il reste une feuille. La sienne." },
        { texte: "Samsam écrit lentement. Il écrit gros. Il relit, et il ne change rien." },
        { texte: "Neuf enveloppes sous le sapin.", quand: function () { noter("c3_lettres"); donnerObjet("lettres"); } },
        { texte: "Dehors, il ne neige presque plus. Dans le lit, quelque chose bouge." },
        { qui: "bob", texte: "Elle se réveille." },
        { qui: "cakey", texte: "Tout le monde à sa place !" },
        { qui: "bernard", texte: "Euh. Elle est où, ma place ?" },
        { qui: "samsam", texte: "Là. À côté de moi." },
    ], function () {
        noter("c3_matin");
        rafraichirObjectif();
        afficherCarton("Le matin", "Klara ouvre les yeux.", function () { go("matin_noel"); });
    });
}


/* ============================================================
   LE DÉCOR QUI NE SERT À RIEN
   ============================================================ */
function leFrigoC3() {
    lancerDialogue([
        { texte: "Moin la mouette porte un bonnet de Noël en papier d'aluminium. Fraisy jure que ce n'est pas elle.", quand: sonner("moin") },
    ]);
}


function leLitC3() {
    if (cestSamsam()) {
        lancerDialogue([
            { texte: "Klara dort, le nez dans la couette." },
            { qui: "samsam", texte: "Encore un peu. C'est presque prêt." },
        ]);
        return;
    }
    lancerDialogue([
        { texte: "Klara dort. Un pied dépasse de la couette." },
        { qui: "bob", texte: "Dors. On s'occupe de tout." },
        { texte: "Il recouvre le pied." },
    ]);
}
