/* ============================================================
   CHAPITRE 2 — « Ce qu'elle n'a pas lâché »
   ============================================================
   La nuit du 8 octobre, du côté de Rosy.

   ⚠️ CE CHAPITRE N'INVENTE RIEN. Tout ce qu'il montre est déjà
   DIT dans le chapitre 1, par trois personnages différents. On
   ne fait que le jouer depuis l'autre bout, et chaque détail
   doit tomber juste avec leur témoignage :

     CAKEY   « quelqu'un prépare une surprise à Bob pour ce soir »
             — elle le sait, et elle ne dira jamais qui. Elle est
             donc la seule dans la confidence, ici.
     FRAISY  « vers minuit, quelqu'un est venu prendre la dernière
             crêpe. Sur la pointe des pattes. » — elle la voit à
             moitié, et ne la reconnaît pas. Rosy doit donc
             traverser sans se faire identifier.
     DOUDOU  « une mouette ne résiste jamais à une crêpe. Elle la
             sent de très loin, et elle vient la prendre. »
             « Rosy tenait la crêpe. La mouette a tiré. Rosy n'a
             pas lâché. »
     BLUEY   « J'AI VU UN OISEAU GÉANT ! » — il est réveillé à la
             fin, et c'est lui qui voit.
     SAMSAM  il s'est levé parce qu'il a entendu Rosy crier son
             nom. Donc pendant tout le chapitre, Samsam DORT : il
             ne se lève qu'à la toute dernière seconde.

   D'où le placement du casting plus bas : il n'est pas choisi au
   goût, il est déduit de ce que chacun raconte en octobre.

   ------------------------------------------------------------
   CE QUE LE JOUEUR SAIT DÉJÀ, ET POURQUOI C'EST LE SUJET
   ------------------------------------------------------------
   S'il a fait le chapitre 1, il connaît la fin avant de
   commencer : elle part par la fenêtre. Le chapitre ne joue donc
   pas sur le suspense mais sur l'inverse — on la regarde
   préparer quelque chose de doux en sachant ce qui l'attend.
   La seule chose qu'il ignore encore, c'est POURQUOI la fenêtre
   était ouverte. C'est elle qui l'ouvre, pour que l'odeur ne
   réveille pas Bob et ne vende pas la surprise.
   ============================================================ */


/* ------------------------------------------------------------
   L'OBJET DU CHAPITRE
   ------------------------------------------------------------ */
OBJETS.farine = { nom: "Un fond de farine" };
OBJETS.oeuf = { nom: "Un œuf" };
OBJETS.lait = { nom: "Une goutte de lait" };
OBJETS.pate = { nom: "De la pâte à crêpes" };
OBJETS.crepe = { nom: "Une crêpe (au sucre)" };


/* ------------------------------------------------------------
   LE CASTING — tout le monde dort, sauf deux
   ------------------------------------------------------------
   Rosy n'y est pas : c'est elle qu'on incarne.
   ------------------------------------------------------------ */
const CASTING_CHAPITRE2 = [

    // Bob dort sur le tapis, exactement là où il se réveillera dans
    // quelques heures pour partir la chercher.
    {
        cle: "bob", x: 6, y: 9,
        verbe: verbeBobEndormi,
        action: regarderBobDormir,
    },

    // Cakey est debout. Elle est toujours debout quand il se prépare
    // quelque chose — et elle ne dira jamais quoi.
    {
        cle: "cakey", x: 20, y: 3,
        verbe: "Parler à Cakey",
        action: parlerACakeyC2,
    },

    // Fraisy traîne dans la cuisine à des heures impossibles. C'est
    // elle qui verra « quelqu'un sur la pointe des pattes ».
    {
        cle: "fraisy", x: 22, y: 4,
        verbe: "Fraisy est là",
        action: croiserFraisy,
    },

    // Samsam dort. Il ne se lèvera qu'au cri, à la fin.
    {
        cle: "samsam", x: 2, y: 1,
        verbe: "Samsam dort",
        action: regarderSamsamDormir,
        zone: { largeur: 2, hauteur: 1 },
        surMeuble: true,
    },

    {
        cle: "bluey", x: 15, y: 3,
        verbe: "Bluey dort",
        action: regarderBlueyDormir,
    },

    {
        cle: "doudou", x: 25, y: 14,
        verbe: "Doudou dort",
        action: regarderDoudouDormir,
    },

];


/* ============================================================
   L'INSTALLATION
   ============================================================
   Appelée par installerStudio() (histoire.js) à la place du
   casting d'octobre, quand CHAPITRE.courant vaut 2.
   ============================================================ */
function installerChapitre2() {

    installerCasting(CASTING_CHAPITRE2);
    installerDecor(DECOR_CHAPITRE2);

    preparerLaVie();
    verifierLePlan(PIECES.studio);

    /* ⚠️ APRÈS preparerLaVie() : c'est elle qui fait respirer et
       dandiner les peluches à chaque image, et elle écraserait
       l'angle qu'on pose ici.

       « pose » est le mécanisme que reveil.js utilise déjà pour
       faire le mort quand Klara se réveille : couché, raide, et
       plus rien ne bouge. C'est exactement ce qu'on veut — cette
       nuit, quatre d'entre eux dorment pour de bon.

       Cakey et Fraisy restent debout : ce sont les deux seules
       que le chapitre 1 place debout à cette heure-là. */
    coucherLesDormeurs();

    // ⚠️ La fenêtre est FERMÉE au début de la nuit : c'est Rosy qui
    // l'ouvre. preparerLesSons() la croit toujours ouverte (c'est vrai
    // en octobre), et le vent soufflait dans une pièce close.
    if (typeof son !== "undefined") son.fenetreFermee = !saitQue("c2_fenetre");

    // Rosy ne démarre pas à la place de Bob : elle dormait contre
    // lui, et elle vient de se lever. Deux tuiles sur le côté.
    const rosy = get("bob")[0];
    if (rosy) {
        rosy.pos = vec2(
            8 * TAILLE_TUILE + TAILLE_TUILE / 2,
            9 * TAILLE_TUILE + TAILLE_TUILE
        );
    }

    demarrerChapitre2();
}


/* Qui dort, et de quel côté. Samsam est tourné vers le mur, sous
   la fenêtre, comme dans tout le chapitre 1 ; les autres sont
   couchés face à la pièce. */
const DORMEURS = { bob: 80, samsam: -78, bluey: 80, doudou: -80 };

function coucherLesDormeurs() {
    Object.keys(DORMEURS).forEach(function (cle) {
        const p = PELUCHES[cle];
        if (p) p.pose = DORMEURS[cle];
    });
}


/* Samsam se lève — et c'est la dernière seconde du chapitre.
   En octobre il dit qu'il s'est levé parce qu'il a entendu Rosy
   crier son nom : c'est ici que ça arrive. */
function reveillerSamsam() {
    const p = PELUCHES.samsam;
    if (p) p.pose = null;
}


function chapitreDeuxEnCours() {
    return typeof CHAPITRE !== "undefined" && CHAPITRE.courant === 2;
}


/* ============================================================
   L'OBJECTIF
   ============================================================
   Il dit CE qui manque, jamais OÙ : c'est la règle d'octobre, et
   elle vaut ici aussi. Ce sont les autres qui savent où Klara
   range les choses.
   ============================================================ */
function objectifChapitre2() {

    if (!saitQue("c2_commence")) return "";
    if (saitQue("c2_fini") || saitQue("c2_enlevee")) return "";

    if (saitQue("c2_crepe_faite")) return "Refermer la fenêtre.";
    if (saitQue("c2_pate")) return "Faire la crêpe.";

    if (saitQue("c2_recette")) {
        const manque = [];
        if (!aObjet("farine")) manque.push("de la farine");
        if (!aObjet("oeuf")) manque.push("un œuf");
        if (!aObjet("lait")) manque.push("du lait");
        if (manque.length === 0) return "Mélanger.";
        if (manque.length === 1) return "Il manque " + manque[0] + ".";
        return "Il manque " + manque.join(", ") + ".";
    }

    return "Demander à Cakey.";
}


/* ============================================================
   L'OUVERTURE
   ============================================================ */
function demarrerChapitre2() {

    /* ?crepe : droit à la poêle, pour vérifier le petit jeu sans
       refaire toute la cuisine. Comme les raccourcis d'octobre, il
       prépare la partie au lieu de la sauter. */
    if (typeof location !== "undefined" && /[?&]crepe\b/.test(location.search)) {
        ["c2_commence", "c2_recette", "c2_fenetre", "c2_pate"].forEach(noter);
        if (typeof son !== "undefined") son.fenetreFermee = false;
        prendreObjet("pate");
        rafraichirObjectif();
        console.log("%cChapitre 2 : la poêle est prête (?crepe).", "color:#c9a876;font-weight:bold");
        return;
    }

    /* ?envol : la crêpe est faite, on part tout de suite à la
       fenêtre — pour vérifier la fin sans refaire la crêpe. */
    if (typeof location !== "undefined" && /[?&]envol\b/.test(location.search)) {
        ["c2_commence", "c2_recette", "c2_fenetre", "c2_pate", "c2_crepe_faite"].forEach(noter);
        if (typeof son !== "undefined") son.fenetreFermee = false;
        prendreObjet("crepe");
        rafraichirObjectif();
        wait(0.6, finDuChapitre2);
        console.log("%cChapitre 2 : direction la fenêtre (?envol).", "color:#c9a876;font-weight:bold");
        return;
    }

    // Rechargée pendant la toute fin : Rosy est déjà partie.
    if (saitQue("c2_enlevee") && !saitQue("c2_fini")) {
        wait(0.6, leTapisBlanc);
        return;
    }

    if (saitQue("c2_commence")) {
        rafraichirObjectif();
        return;
    }

    noter("c2_commence");

    lancerDialogue([
        { texte: "Minuit passé. L'appartement ne fait plus un bruit, à part le frigo." },
        { texte: "Rosy ouvre les yeux. Elle ne dormait pas vraiment." },
        { qui: "rosy", texte: "Minuit. Ça y est, on est le 8." },
        { texte: "À côté d'elle, Bob dort les pattes en l'air, comme toujours." },
        { qui: "rosy", texte: "Surtout, tu ne te réveilles pas. Pas avant que ce soit prêt." },
    ], function () {
        rafraichirObjectif();
    });
}


/* ============================================================
   LES AUTRES, ENDORMIS
   ============================================================
   Les regarder dormir ne fait pas avancer l'histoire. C'est
   voulu : Rosy est seule cette nuit, et chaque peluche endormie
   le lui rappelle. Mais chacun dit, en dormant, quelque chose
   qu'on retrouvera dans le chapitre 1.
   ============================================================ */

function verbeBobEndormi() {
    return saitQue("c2_crepe_faite") ? "Le regarder" : "Bob dort";
}


function regarderBobDormir() {

    if (saitQue("c2_crepe_faite")) {
        lancerDialogue([
            { texte: "Il dort toujours. La crêpe est encore tiède." },
            { qui: "rosy", texte: "C'est fait. Je te réveille à sept heures." },
            { qui: "rosy", texte: "…Six heures et demie." },
        ]);
        return;
    }

    lancerDialogue([
        { texte: "Bob dort les pattes en l'air. Sa couverture est tombée au pied du tapis." },
        { qui: "rosy", texte: "Tu vas avoir froid, toi." },
        { texte: "Elle la remonte. Il ne bouge pas." },
        { qui: "rosy", texte: "Quatre ans demain. Eux, pas nous. Nous un peu quand même." },
    ]);
}


function regarderSamsamDormir() {
    lancerDialogue([
        { texte: "Samsam dort sous le rideau. Il prend toute la largeur de la fenêtre à lui seul." },
        { qui: "rosy", texte: "Si je te réveille, tu te lèves pour m'aider. Je te connais." },
        { qui: "rosy", texte: "Dors. Celle-là, je la fais toute seule." },
    ]);
}


function regarderBlueyDormir() {
    lancerDialogue([
        { texte: "Bluey dort la tête tournée vers la fenêtre." },
        { qui: "bluey", texte: "…ça c'est pas un pigeon…" },
        { qui: "rosy", texte: "Rendors-toi, mon grand." },
    ]);
}


function regarderDoudouDormir() {
    lancerDialogue([
        { texte: "Doudou dort assis, le dos contre le mur." },
        { qui: "doudou", texte: "…le train de Sylt… il y avait du sable dans le wagon…" },
        { qui: "rosy", texte: "Dors, Doudou." },
    ]);
}


/* ============================================================
   CAKEY — la seule dans la confidence
   ============================================================
   ⚠️ Cakey ne dit JAMAIS une surprise. Elle en laisse échapper
   la moitié, et elle ne partage jamais son gâteau. Les deux
   règles tiennent ici : elle donne le sucre, pas le gâteau.
   ============================================================ */
function parlerACakeyC2() {

    if (saitQue("c2_crepe_faite")) {
        lancerDialogue([
            { qui: "cakey", texte: "Alors ?" },
            { qui: "rosy", texte: "Un peu de travers." },
            { qui: "cakey", texte: "Elles le sont toutes. C'est à ça qu'on les reconnaît." },
            { qui: "cakey", texte: "Pose-la, et ferme cette fenêtre. Il fait un froid de canard." },
        ]);
        return;
    }

    if (saitQue("c2_recette")) {
        lancerDialogue([
            { qui: "cakey", texte: "Farine, œuf, lait. Dans cet ordre." },
            { qui: "cakey", texte: "Et ne touche pas à mon gâteau." },
        ]);
        return;
    }

    lancerDialogue([
        { texte: "Cakey est debout dans la cuisine, son gâteau devant elle. Elle n'a pas l'air surprise." },
        { qui: "cakey", texte: "Tiens. Toi." },
        { qui: "rosy", texte: "Je—" },
        { qui: "cakey", texte: "Ne me dis rien. Si je le sais, je le dis. Je me connais." },
        { qui: "rosy", texte: "Je n'ai rien dit." },
        { qui: "cakey", texte: "Parfait. Donc je ne sais rien." },
        { texte: "Elle pousse son gâteau de trois centimètres. Vers elle." },
        { qui: "cakey", texte: "Mais si quelqu'un voulait faire une crêpe cette nuit : farine, œuf, lait. Dans cet ordre." },
        { qui: "cakey", texte: "Et sans réveiller celui qui dort sur le tapis." },
        { qui: "rosy", texte: "Et le sucre ?" },
        { qui: "cakey", texte: "Le sucre est à moi. On verra à la fin." },
    ], function () {
        noter("c2_recette");
        rafraichirObjectif();
    });
}


/* ============================================================
   FRAISY — celle qui la voit à moitié
   ============================================================
   En octobre, Fraisy raconte « quelqu'un est venu prendre la
   dernière crêpe, sur la pointe des pattes ». Elle ne dit jamais
   « Rosy ». Ici on joue le moment exact où elle ne reconnaît
   pas : il fait noir, elle a sommeil, et Rosy ne répond pas.
   ============================================================ */
function croiserFraisy() {

    if (saitQue("c2_fraisy")) {
        lancerDialogue([
            { texte: "Fraisy s'est rendormie contre le pied du plan de travail, la joue sur une miette." },
            { qui: "rosy", texte: "Bonne nuit, Fraisy." },
        ]);
        return;
    }

    lancerDialogue([
        { texte: "Fraisy est assise par terre, à moitié endormie, une tomate entière dans les pattes." },
        { qui: "fraisy", texte: "…y a quelqu'un ?" },
        { texte: "Rosy ne bouge plus. Il fait noir, entre le frigo et le mur." },
        { qui: "fraisy", texte: "Y a quelqu'un qui marche sur la pointe des pattes. Je dis ça, je dis rien." },
        { qui: "fraisy", texte: "Si c'est toi Bob, t'as intérêt à m'en garder." },
        { texte: "Elle repose sa joue sur la tomate, et ronfle." },
        { qui: "rosy", texte: "Pardon, Fraisy." },
    ], function () {
        noter("c2_fraisy");
        rafraichirObjectif();
    });
}


/* ============================================================
   LE DÉCOR DU CHAPITRE 2
   ============================================================
   Les mêmes cases que l'acte I — elles sont déjà vérifiées
   contre le plan — mais elles ne racontent pas la même chose :
   cette nuit, la cuisine est un atelier.
   ============================================================ */
const DECOR_CHAPITRE2 = [

    { x: 4, y: 0, largeur: 3, hauteur: 1, verbe: verbeFenetreC2, action: laFenetreC2 },
    { x: 18, y: 1, largeur: 3, hauteur: 3, verbe: verbeFrigoC2, action: leFrigoC2 },
    { x: 25, y: 1, largeur: 3, hauteur: 4, verbe: verbePlanC2, action: lePlanC2 },

    // Le décor qui ne sert à rien, et qui sert à tout : il dit où
    // elle est, et depuis combien de temps elle y vit.
    { x: 27, y: 5, largeur: 1, hauteur: 2, verbe: "L'évier", action: lEvierC2 },
    { x: 1, y: 10, largeur: 3, hauteur: 2, verbe: "Klara dort", action: leLitC2 },
    { x: 1, y: 4, largeur: 1, hauteur: 1, verbe: "La table de nuit", action: laTableDeNuitC2 },

];


/* ============================================================
   LA FENÊTRE — le geste qui décide de tout
   ============================================================
   ⚠️ C'est LA réponse que le chapitre 1 ne donne jamais : pourquoi
   la fenêtre était-elle entrouverte ? Parce que Rosy l'a ouverte
   elle-même, pour que l'odeur ne réveille pas Bob.

   On ne le souligne pas. On la laisse le faire, et le joueur, qui
   sait déjà ce qui va entrer par là, le fait de ses propres
   pattes. C'est tout l'intérêt de rejouer la nuit à l'envers.
   ============================================================ */
function verbeFenetreC2() {
    if (saitQue("c2_crepe_faite")) return "Refermer la fenêtre";
    return saitQue("c2_fenetre") ? "La fenêtre est ouverte" : "La fenêtre";
}


function laFenetreC2() {

    // Après la crêpe : c'est par là que tout arrive.
    if (saitQue("c2_crepe_faite")) {
        finDuChapitre2();
        return;
    }

    if (saitQue("c2_fenetre")) {
        lancerDialogue([
            { texte: "Le battant est entrouvert de deux doigts. L'air de la cour sent la pluie." },
            { qui: "rosy", texte: "Comme ça l'odeur part dehors, et il ne devine rien." },
        ]);
        return;
    }

    lancerDialogue([
        { texte: "La fenêtre est fermée. Derrière, la cour, et le mur d'en face." },
        { qui: "rosy", texte: "Si je fais cuire ça ici, dans dix minutes tout l'appartement sent la crêpe." },
        { qui: "rosy", texte: "Et il a le nez d'un ours. Il se lève, il vient voir, et c'est fini." },
        { texte: "Elle pousse le battant. Il grince.", quand: ouvrirLaFenetreC2 },
        { texte: "Elle se fige. Personne ne bouge." },
        { qui: "rosy", texte: "Deux doigts. Pas plus, il fait froid pour Samsam." },
    ], function () {
        noter("c2_fenetre");
        rafraichirObjectif();
    });
}


/* Le grincement, puis le vent qui entre : il est coupé depuis le
   début du chapitre (installerChapitre2), et c'est ici qu'il revient. */
function ouvrirLaFenetreC2() {
    if (typeof son !== "undefined") son.fenetreFermee = false;
    if (typeof jouerSon === "function") jouerSon("fenetreOuvre");
}


/* ============================================================
   LE FRIGO — l'œuf et le lait
   ============================================================ */
function verbeFrigoC2() {
    if (aObjet("oeuf") && aObjet("lait")) return "Le frigo";
    return "Ouvrir le frigo";
}


function leFrigoC2() {

    if (!saitQue("c2_recette")) {
        lancerDialogue([
            { texte: "Le frigo ronronne. C'est le seul bruit de l'appartement." },
            { qui: "rosy", texte: "Pas encore. Je ne sais même pas ce qu'il me faut." },
        ]);
        return;
    }

    if (aObjet("oeuf") && aObjet("lait")) {
        lancerDialogue([
            { texte: "Il reste de la bolognaise, trois yaourts, et un jus de mangue tout au fond." },
            { qui: "rosy", texte: "J'ai ce qu'il me faut." },
        ]);
        return;
    }

    lancerDialogue([
        { texte: "La poignée est à deux fois sa hauteur. Elle s'y suspend des deux pattes, et tire." },
        // La porte s'ouvre pour de vrai (animes.js), comme en octobre.
        { texte: "Le joint cède d'un coup. La lumière du frigo traverse toute la cuisine.", quand: ouvrirLeFrigo },
        { texte: "Sur la porte, Moin se balance.", quand: sonner("moin") },
        { qui: "rosy", texte: "Chut, Moin !" },
        { texte: "Dans le salon, personne ne bouge." },
        { texte: "Un œuf dans la porte, un fond de lait. Elle referme en retenant le battant de tout son poids.", quand: fermerLeFrigo },
        { qui: "rosy", texte: "Je remettrai la bouteille avant qu'elle se lève. Promis." },
    ], function () {
        prendreObjet("oeuf");
        prendreObjet("lait");
        rafraichirObjectif();
    });
}


/* ============================================================
   LE PLAN DE TRAVAIL — la farine, le mélange, puis la poêle
   ============================================================
   Une seule zone pour les trois moments : c'est le même endroit,
   et on ne fabrique pas trois zones là où la cuisine n'en a
   qu'une. Ce qu'on y fait dépend d'où on en est.
   ============================================================ */
function verbePlanC2() {
    if (saitQue("c2_crepe_faite")) return "Le plan de travail";
    if (saitQue("c2_pate")) return "La poêle";
    if (aObjet("farine") && aObjet("oeuf") && aObjet("lait")) return "Mélanger";
    if (!aObjet("farine")) return "Le plan de travail";
    return "Le plan de travail";
}


function lePlanC2() {

    if (saitQue("c2_crepe_faite")) {
        lancerDialogue([
            { texte: "La poêle refroidit dans l'évier. La farine est remise exactement où elle était." },
            { qui: "rosy", texte: "Personne ne saura que je suis passée par là." },
        ]);
        return;
    }

    // 3) la poêle : le petit jeu
    if (saitQue("c2_pate")) {
        if (!saitQue("c2_fenetre")) {
            lancerDialogue([
                { qui: "rosy", texte: "Pas tant que c'est fermé. L'odeur monterait droit à son nez." },
            ]);
            return;
        }
        if (typeof jeuDeLaCrepe === "function") faireLaCrepe();
        return;
    }

    // 2) mélanger
    if (aObjet("farine") && aObjet("oeuf") && aObjet("lait")) {
        lancerDialogue([
            { texte: "Elle casse l'œuf du premier coup, ce qui ne lui arrive jamais." },
            { qui: "rosy", texte: "Bon. Ça commence bien." },
            { texte: "La farine, le lait petit à petit. Le fouet est plus grand qu'elle : elle le tient à deux pattes, comme une rame." },
            { qui: "rosy", texte: "Des grumeaux. Il ne verra pas les grumeaux." },
            { texte: "La pâte est un peu trop liquide. Personne ne le saura jamais." },
        ], function () {
            donnerObjet("farine");
            donnerObjet("oeuf");
            donnerObjet("lait");
            prendreObjet("pate");
            noter("c2_pate");
            rafraichirObjectif();
        });
        return;
    }

    // 1) la farine
    if (!aObjet("farine")) {
        if (!saitQue("c2_recette")) {
            lancerDialogue([
                { texte: "Le plan de travail, très haut au-dessus d'elle. Dans la poussière, trois marques espacées comme des doigts." },
                { qui: "rosy", texte: "Quelqu'un est monté là. Récemment." },
            ]);
            return;
        }
        lancerDialogue([
            { texte: "Le paquet est tout en haut. Elle grimpe par le tiroir entrouvert, puis par la poignée du four." },
            { qui: "rosy", texte: "Ne pas regarder en bas. Ne pas regarder en bas." },
            { texte: "Il en reste un fond. Juste assez." },
        ], function () {
            prendreObjet("farine");
            rafraichirObjectif();
        });
        return;
    }

    lancerDialogue([
        { texte: "Le saladier est sorti, le fouet posé en travers. Il manque encore quelque chose." },
    ]);
}


/* ============================================================
   LA CRÊPE, JUSQU'À CE QU'ELLE SOIT PARFAITE
   ============================================================
   Un seul raté et elle recommence. Elle ne perd jamais pour
   autant : chaque essai raté élargit les zones dorées (voir
   bandeCrepe dans jeu_crepe.js), la parfaite finit toujours
   par venir.
   ============================================================ */
let crepesRatees = 0;

function faireLaCrepe() {
    jeuDeLaCrepe({
        essai: crepesRatees,
        puis: function (rate) {
            if (rate > 0) {
                crepesRatees++;
                crepeRatee();
            } else {
                apresLaCrepe();
            }
        },
    });
}


function crepeRatee() {
    let repliques;
    if (crepesRatees === 1) {
        repliques = [
            { qui: "rosy", texte: "La première est toujours ratée. Tout le monde sait ça." },
            { texte: "Elle la mange en trois bouchées. Il reste de la pâte." },
        ];
    } else if (crepesRatees === 2) {
        repliques = [{ qui: "rosy", texte: "Celle-là, c'était pour m'entraîner." }];
    } else {
        repliques = [{ qui: "rosy", texte: "Encore une. Il aura une crêpe parfaite, c'est tout." }];
    }
    // Un petit temps : le clic qui ferme le dialogue ne doit pas
    // se mettre à verser tout seul.
    lancerDialogue(repliques, function () { wait(0.3, faireLaCrepe); });
}


function apresLaCrepe() {

    const repliques = [
        { texte: "Elle la fait glisser sur l'assiette blanche, celle avec la myrtille au milieu." },
        crepesRatees === 0
            ? { qui: "rosy", texte: "Parfaitement ronde. Je ne referai jamais ça de ma vie." }
            : { qui: "rosy", texte: "Parfaitement ronde. Il ne saura jamais combien il y en a eu avant." },
    ];
    repliques.push({ texte: "Sur le coin du plan de travail, un petit tas de sucre. Cakey est retournée se coucher sans rien dire." });
    repliques.push({ qui: "rosy", texte: "Merci, Cakey." });
    repliques.push({ qui: "rosy", texte: "Une crêpe au sucre, et beaucoup trop de sucre. Pour le 8." });

    lancerDialogue(repliques, function () {
        donnerObjet("pate");
        prendreObjet("crepe");
        noter("c2_crepe_faite");
        rafraichirObjectif();
    });
}


/* ============================================================
   LE DÉCOR QUI NE SERT À RIEN
   ============================================================ */
function lEvierC2() {
    lancerDialogue([
        { texte: "La pile de vaisselle de mardi tient toujours debout. Tout au fond, une chose qu'on ne peut plus identifier." },
        { qui: "rosy", texte: "Un jour, quelqu'un rangera ça. Pas cette nuit." },
    ]);
}


function leLitC2() {
    lancerDialogue([
        { texte: "Klara dort sur le côté, une main sortie de la couette." },
        { qui: "rosy", texte: "Il arrive bientôt, tu sais. Celui que tu attends." },
        { qui: "rosy", texte: "On compte les jours à ta place. On est six, ça va plus vite." },
    ]);
}


function laTableDeNuitC2() {
    lancerDialogue([
        { texte: "La veilleuse jaune est éteinte. À côté, un verre d'eau et le bouquet qui perd ses pétales." },
        { qui: "rosy", texte: "Il en tombe une par jour." },
        { qui: "rosy", texte: "Et le matin, il y en a toujours une posée bien à plat sur la table. Je n'ai jamais su qui faisait ça." },
    ]);
}


/* ============================================================
   LA FIN — ce qu'elle n'a pas lâché
   ============================================================
   On y arrive en retournant à la fenêtre, la crêpe à la patte.

   ⚠️ CE MOMENT EST ÉCRIT DANS LE CHAPITRE 1, MOT POUR MOT :
   « Rosy tenait la crêpe. La mouette a tiré. Rosy n'a pas lâché.
     Alors la mouette a tout emporté : la crêpe, et Rosy accrochée
     à la crêpe. »
   On ne peut donc pas en faire une épreuve qu'on réussit ou qu'on
   rate : on SAIT qu'elle n'a pas lâché. Le petit jeu du bas ne
   demande pas si on va tenir — il demande de tenir, et si le
   joueur relâche, elle se raccroche toute seule. On ne joue pas
   pour décider de la fin, on joue pour la vivre.
   ============================================================ */

function finDuChapitre2() {

    lancerDialogue([
        { texte: "Elle pose l'assiette sur le rebord, le temps de tirer le battant." },
        { qui: "rosy", texte: "Et voilà. Personne n'aura rien vu." },
        { texte: "L'odeur de sucre chaud sort par les deux doigts d'ouverture et monte dans l'air froid." },
        { texte: "Très haut au-dessus de la cour, quelque chose tourne." },
        { qui: "rosy", texte: "Oh non." },
        { texte: "Ça descend vite. Beaucoup plus vite qu'on ne croit." },
    ], function () {
        if (typeof jouerSon === "function") jouerSon("mouette", { volume: 0.6 });
        laPriseDeLaMouette();
    });
}


/* Le dernier geste (la mouette, la prise, la traversée de la cour)
   est dans jeu_envol.js : laPriseDeLaMouette(). */


/* ------------------------------------------------------------
   LE TAPIS BLANC
   ------------------------------------------------------------
   La toute dernière image du chapitre 2 est la toute PREMIÈRE du
   chapitre 1 : une pétale, une plume, et une fenêtre entrouverte.
   On ne l'explique pas. Qui a joué octobre la reconnaîtra, et
   c'est exactement là qu'on veut le laisser.
   ------------------------------------------------------------ */
function leTapisBlanc() {

    // Elle est partie avec la mouette : plus de Rosy dans
    // l'appartement, ni d'ombre, ni de crêpe dans les poches.
    const rosy = get("bob")[0];
    if (rosy) {
        rosy.hidden = true;
        if (rosy.ombre) rosy.ombre.hidden = true;
    }
    donnerObjet("crepe");
    noter("c2_enlevee");
    rafraichirObjectif();

    reveillerSamsam();

    lancerDialogue([
        { texte: "Sous la fenêtre, quelqu'un se lève d'un coup." },
        { qui: "samsam", texte: "ROSY ?" },
        { qui: "bluey", texte: "J'AI VU UN OISEAU GÉANT !! IL AVAIT UN TRUC BLANC DANS LE BEC !!" },
        { texte: "Bluey crie encore un moment, puis tout le monde se rendort." },
        { texte: "Sauf Samsam, sous la fenêtre ouverte." },
        { texte: "Sur le tapis blanc, il reste un pétale de rose. Dans le cadre de la fenêtre, une plume." },
        { texte: "Bob dort toujours. Dans une heure, il aura froid d'un seul côté." },
        { texte: "La suite, tu la connais." },
        { texte: "C'est le chapitre 1." },
    ], function () {
        noter("c2_fini");
        sauvegarder();
        afficherCarton(
            "Fin du chapitre 2",
            "Bob se réveille à 2 h 14.",
            function () { go("accueil"); }
        );
    });
}
