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
    if (saitQue("c2_fini")) return "";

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
        prendreObjet("pate");
        rafraichirObjectif();
        console.log("%cChapitre 2 : la poêle est prête (?crepe).", "color:#c9a876;font-weight:bold");
        return;
    }

    if (saitQue("c2_commence")) {
        rafraichirObjectif();
        return;
    }

    noter("c2_commence");

    lancerDialogue([
        { texte: "Minuit passé. L'appartement ne fait plus un bruit, à part le frigo." },
        { texte: "Rosy ouvre les yeux. Elle ne s'était pas vraiment endormie." },
        { qui: "rosy", texte: "C'est aujourd'hui." },
        { qui: "rosy", texte: "Enfin — c'était hier. Il est minuit passé, donc c'est aujourd'hui." },
        { qui: "rosy", texte: "Le 8." },
        { texte: "À côté d'elle, Bob dort sur le dos, les deux pattes en l'air, comme toujours." },
        { qui: "rosy", texte: "Il ne doit pas se réveiller. Pas avant que ce soit prêt." },
        { qui: "rosy", texte: "Et pas après non plus, parce que ça refroidit. Donc… pas maintenant." },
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
            { qui: "rosy", texte: "Voilà. C'est fait." },
            { qui: "rosy", texte: "Je te réveille à sept heures. Pas avant." },
            { qui: "rosy", texte: "…Six heures et demie." },
        ]);
        return;
    }

    lancerDialogue([
        { texte: "Bob dort sur le tapis blanc, les pattes en l'air. Il a repoussé sa couverture jusqu'aux pieds." },
        { qui: "rosy", texte: "Tu vas avoir froid." },
        { texte: "Elle remonte la couverture. Il ne se réveille pas." },
        { qui: "rosy", texte: "Quatre ans, Bob." },
        { qui: "rosy", texte: "Enfin, pas nous. Eux. Mais nous aussi, un peu." },
    ]);
}


function regarderSamsamDormir() {
    lancerDialogue([
        { texte: "Samsam dort sous la fenêtre, là où il dort toujours. Il occupe à lui seul tout le dessous du rideau." },
        { qui: "rosy", texte: "Tu as froid, toi aussi. Je le sais." },
        { qui: "rosy", texte: "Tu ne le diras jamais, mais je le sais." },
        { texte: "Elle ne le réveille pas. Si elle le réveillait, il se lèverait pour l'aider — et il ne devrait pas." },
    ]);
}


function regarderBlueyDormir() {
    lancerDialogue([
        { texte: "Bluey dort la tête tournée vers la fenêtre. Il dort toujours tourné vers quelque chose." },
        { qui: "bluey", texte: "…pas un pigeon…" },
        { qui: "rosy", texte: "Chut." },
        { qui: "rosy", texte: "Rendors-toi, mon grand." },
    ]);
}


function regarderDoudouDormir() {
    lancerDialogue([
        { texte: "Doudou dort assis, le dos contre le mur. Il paraît qu'il dort comme ça depuis le train de Sylt." },
        { qui: "rosy", texte: "Toi, tu saurais me dire si c'est une bonne idée." },
        { qui: "rosy", texte: "Et tu me dirais sûrement que non." },
        { texte: "Elle le laisse dormir." },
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
            { qui: "rosy", texte: "Elle est un peu de travers." },
            { qui: "cakey", texte: "Elles sont toujours de travers, Rosy. C'est à ça qu'on les reconnaît." },
            { qui: "cakey", texte: "Va la poser avant qu'elle refroidisse. Et ferme cette fenêtre, il fait un froid de canard." },
        ]);
        return;
    }

    if (saitQue("c2_recette")) {
        lancerDialogue([
            { qui: "cakey", texte: "De la farine, un œuf, du lait. Dans cet ordre, et pas dans un autre." },
            { qui: "cakey", texte: "Le sucre, c'est pour la fin. Et le sucre, c'est à moi." },
            { qui: "cakey", texte: "…Pour ça, d'accord." },
        ]);
        return;
    }

    lancerDialogue([
        { texte: "Cakey est debout dans la cuisine, son gâteau posé devant elle. Elle n'a pas l'air surprise de voir quelqu'un à cette heure-ci." },
        { qui: "cakey", texte: "Tiens. Toi." },
        { qui: "rosy", texte: "Je—" },
        { qui: "cakey", texte: "Non non. Ne me dis rien." },
        { qui: "cakey", texte: "Si tu me le dis, je le saurai, et si je le sais je vais le dire. Je me connais." },
        { qui: "rosy", texte: "Je n'ai rien dit." },
        { qui: "cakey", texte: "Parfait. Donc je ne sais rien." },
        { texte: "Elle pousse son gâteau de trois centimètres. Vers elle." },
        { qui: "cakey", texte: "Bon. Quelqu'un, cette nuit, pourrait avoir envie de faire quelque chose qui se mange." },
        { qui: "cakey", texte: "Ce quelqu'un aurait besoin de farine, d'un œuf et de lait." },
        { qui: "cakey", texte: "Et de ne réveiller personne. Surtout pas celui qui dort sur le tapis." },
        { qui: "rosy", texte: "Et le sucre ?" },
        { qui: "cakey", texte: "Le sucre, on verra à la fin." },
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
        { texte: "Fraisy est assise par terre dans la cuisine, à moitié endormie, une tomate entière dans les pattes." },
        { qui: "fraisy", texte: "…y a quelqu'un ?" },
        { texte: "Rosy ne bouge plus. Elle est de dos, dans le noir, entre le frigo et le mur." },
        { qui: "fraisy", texte: "Y a quelqu'un qui marche sur la pointe des pattes." },
        { qui: "fraisy", texte: "Je dis ça, je dis rien. Mais y a quelqu'un." },
        { texte: "Elle ne se lève pas. Elle repose sa joue sur la tomate." },
        { qui: "fraisy", texte: "…si c'est toi, Bob, t'as intérêt à m'en garder." },
        { texte: "Rosy attend. Fraisy ronfle." },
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
            { texte: "Le battant est entrouvert de deux doigts. L'air de la cour entre, froid, et sent la pluie de la veille." },
            { qui: "rosy", texte: "Voilà. Comme ça l'odeur part dehors." },
            { qui: "rosy", texte: "Et il ne devinera rien." },
        ]);
        return;
    }

    lancerDialogue([
        { texte: "La fenêtre est fermée. Derrière, la cour, et de l'autre côté de la cour, le mur d'en face." },
        { qui: "rosy", texte: "Si je fais cuire quelque chose ici, dans dix minutes tout l'appartement sent la crêpe." },
        { qui: "rosy", texte: "Et il a le nez d'un ours. Il va se lever, il va venir voir, et ce ne sera plus une surprise." },
        { texte: "Elle pousse le battant. Il cède sans un bruit, de deux doigts." },
        { qui: "rosy", texte: "Deux doigts. Pas plus. Il fait froid pour Samsam." },
    ], function () {
        noter("c2_fenetre");
        if (typeof son !== "undefined") son.fenetreFermee = false;
        rafraichirObjectif();
    });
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
            { texte: "Le frigo ronronne dans le noir. C'est le seul bruit de tout l'appartement." },
            { qui: "rosy", texte: "Pas encore. Je ne sais même pas ce qu'il me faut." },
        ]);
        return;
    }

    if (aObjet("oeuf") && aObjet("lait")) {
        lancerDialogue([
            { texte: "Il reste de la bolognaise, trois yaourts, et une bouteille de jus de mangue tout au fond." },
            { qui: "rosy", texte: "J'ai ce qu'il me faut." },
        ]);
        return;
    }

    lancerDialogue([
        { texte: "La poignée est à deux fois sa hauteur. Elle s'y suspend des deux pattes, et tire." },
        { texte: "Le joint cède d'un coup. La lumière du frigo tombe en travers de la cuisine, blanche, énorme." },
        { qui: "rosy", texte: "Oh non. Non non non." },
        { texte: "Elle se glisse devant pour faire écran de son dos. Dans le salon, personne ne bouge." },
        { qui: "rosy", texte: "…d'accord." },
        { texte: "Un œuf dans la porte, et un fond de lait. Elle prend les deux, et referme en retenant le battant avec tout son poids." },
        { qui: "rosy", texte: "Je remettrai la bouteille avant qu'elle se lève. Promis." },
    ], function () {
        prendreObjet("oeuf");
        prendreObjet("lait");
        if (typeof jouerSon === "function") jouerSon("frigoFerme");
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
            { texte: "La poêle refroidit dans l'évier. Le paquet de farine est remis exactement où il était, l'ouverture tournée vers le mur." },
            { qui: "rosy", texte: "Personne ne saura que je suis passée par là." },
        ]);
        return;
    }

    // 3) la poêle : le petit jeu
    if (saitQue("c2_pate")) {
        if (!saitQue("c2_fenetre")) {
            lancerDialogue([
                { qui: "rosy", texte: "Non. Pas tant que c'est fermé ici." },
                { qui: "rosy", texte: "L'odeur va monter droit jusqu'à son nez." },
            ]);
            return;
        }
        if (typeof jeuDeLaCrepe === "function") {
            jeuDeLaCrepe({
                puis: function (rate) { apresLaCrepe(rate); },
            });
        }
        return;
    }

    // 2) mélanger
    if (aObjet("farine") && aObjet("oeuf") && aObjet("lait")) {
        lancerDialogue([
            { texte: "Elle casse l'œuf sur le bord du saladier. Du premier coup, ce qui ne lui arrive jamais." },
            { qui: "rosy", texte: "Bon. Ça commence bien." },
            { texte: "La farine, puis le lait, petit à petit, en tournant. Le fouet est plus grand qu'elle : elle le tient à deux pattes, comme une rame." },
            { qui: "rosy", texte: "Il y a des grumeaux. Il ne faut pas qu'il y ait de grumeaux." },
            { qui: "rosy", texte: "…Il ne verra pas les grumeaux." },
            { texte: "La pâte est prête. Elle est un peu trop liquide, et personne ne le saura jamais." },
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
            { texte: "Le paquet de farine est tout en haut, couché sur le côté. Elle grimpe par le tiroir entrouvert, puis par la poignée du four." },
            { qui: "rosy", texte: "Ne pas regarder en bas. Ne pas regarder en bas." },
            { texte: "Le paquet est presque vide. Il en reste un fond — juste assez." },
            { qui: "rosy", texte: "Juste assez, c'est déjà beaucoup." },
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
   APRÈS LA CRÊPE
   ============================================================
   « rate » est le nombre de maladresses du petit jeu. Elle ne
   perd jamais : la crêpe est plus ou moins belle, c'est tout.
   ============================================================ */
function apresLaCrepe(rate) {

    const repliques = [
        { texte: "Elle la fait glisser de la poêle sur la petite assiette bleue, celle que Klara préfère." },
    ];

    if (rate <= 0) {
        repliques.push({ qui: "rosy", texte: "Elle est… parfaitement ronde." });
        repliques.push({ qui: "rosy", texte: "Je ne referai jamais ça de ma vie." });
    } else if (rate === 1) {
        repliques.push({ qui: "rosy", texte: "Elle est un peu de travers d'un côté." });
        repliques.push({ qui: "rosy", texte: "Du côté qu'il ne verra pas." });
    } else {
        repliques.push({ qui: "rosy", texte: "Bon. Elle est… abstraite." });
        repliques.push({ qui: "rosy", texte: "C'est l'intention qui compte. C'est ce qu'on dit, non ? C'est ce qu'on dit." });
    }

    repliques.push({ texte: "Il reste le sucre. Cakey en a posé un tout petit tas sur le coin du plan de travail, sans rien dire, et elle est retournée se coucher." });
    repliques.push({ qui: "rosy", texte: "Merci, Cakey." });
    repliques.push({ texte: "Elle en met partout. Beaucoup trop. C'est très bien." });
    repliques.push({ qui: "rosy", texte: "Une crêpe au sucre. Pour le 8." });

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
        { qui: "rosy", texte: "Un jour, quelqu'un rangera ça." },
        { qui: "rosy", texte: "Pas cette nuit." },
    ]);
}


function leLitC2() {
    lancerDialogue([
        { texte: "Klara dort sur le côté, une main sortie de la couette. Elle respire lentement." },
        { qui: "rosy", texte: "Toi non plus, tu ne te réveilles pas." },
        { texte: "Rosy reste là un moment, sans bouger." },
        { qui: "rosy", texte: "Il arrive bientôt, tu sais. Celui que tu attends." },
        { qui: "rosy", texte: "Nous, on compte les jours à ta place. On est six, ça va plus vite." },
    ]);
}


function laTableDeNuitC2() {
    lancerDialogue([
        { texte: "La veilleuse jaune est éteinte. À côté, un verre d'eau à moitié vide, et le bouquet qui perd ses pétales." },
        { qui: "rosy", texte: "Il en tombe une par jour, à peu près." },
        { qui: "rosy", texte: "Et le matin, il y en a toujours une posée là, bien à plat. Je me suis toujours demandé qui faisait ça." },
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
        { texte: "Elle pose l'assiette bleue sur le rebord, le temps de tirer le battant." },
        { qui: "rosy", texte: "Et voilà. Personne n'aura rien vu." },
        { texte: "Dehors, la cour est noire. Le mur d'en face est noir. Tout est noir, sauf une chose, très haut, qui tourne." },
        { qui: "rosy", texte: "…" },
        { texte: "L'odeur de sucre chaud sort par les deux doigts d'ouverture et monte droit dans l'air froid." },
        { qui: "rosy", texte: "Oh non." },
        { texte: "Ça descend vite. Beaucoup plus vite qu'on ne croit." },
    ], function () {
        if (typeof jouerSon === "function") jouerSon("mouette", { volume: 0.6 });
        laPriseDeLaMouette();
    });
}


/* ------------------------------------------------------------
   LE DERNIER GESTE
   ------------------------------------------------------------ */
const PRISE = {
    duree: 7.0,          // combien de temps elle tient, en tout
    repriseAuto: 0.45,   // délai avant qu'elle se raccroche seule
};


function laPriseDeLaMouette() {

    const etat = {
        debut: 0,
        tenu: 0,            // le temps réellement tenu par le joueur
        laches: 0,          // combien de fois il a relâché
        relacheDepuis: null,
        fini: false,
        depuis: 0,
        secousse: 0,
    };

    commencerJeu(null);

    const page = ouvrirPage({
        titre: "Ne lâche pas",
        consigne: "Le bec s'est refermé sur la crêpe. Elle la tient des deux pattes.",
        aide: "Tiens le doigt (ou la souris, ou Espace). Ne relâche pas.",
        couleurVue: [22, 22, 34],
        dessiner: function (g) { dessinerLaPrise(g, etat); },
    });

    etat.debut = time();
    direDansLaPage(page, "TIENS.", 2);

    const boucle = boucleDeJeu(function () {

        if (jeu.verrou > 0) jeu.verrou -= dt();
        const g = placerPage(page);
        // ⚠️ Pas de surveillerLeSommeil() ici : à ce moment précis,
        // tout l'appartement se réveille, et c'est l'histoire qui le
        // veut. Une jauge de discrétion n'aurait plus aucun sens.

        etat.secousse = Math.max(0, etat.secousse - dt() * 2);

        if (etat.fini) {
            if (time() - etat.depuis > 2.0) {
                boucle.cancel();
                finirJeu();
                leTapisBlanc();
            }
            return;
        }

        const tenu = !!pointeurTenu() || isKeyDown("space") || isKeyDown("enter") || isKeyDown("e");

        if (tenu) {
            if (etat.relacheDepuis !== null) etat.relacheDepuis = null;
            etat.tenu += dt();
        } else if (etat.tenu > 0.3) {
            // Il a relâché. Elle, non.
            if (etat.relacheDepuis === null) {
                etat.relacheDepuis = time();
                etat.laches++;
                etat.secousse = 1;
                direDansLaPage(page, "Elle se raccroche.", 1.6, COULEUR_ACCENT);
                if (typeof sonSynthe === "function") sonSynthe("grince", 0.5);
            } else if (time() - etat.relacheDepuis > PRISE.repriseAuto) {
                // Elle a repris toute seule : le temps repart.
                etat.relacheDepuis = null;
                etat.tenu += dt();
            }
        }

        if (etat.tenu >= PRISE.duree) {
            etat.fini = true;
            etat.depuis = time();
            direDansLaPage(page, "Et la fenêtre s'éloigne.", 2.4, COULEUR_OR);
            if (typeof jouerSon === "function") jouerSon("mouette", { volume: 0.5 });
        }
    });
}


function dessinerLaPrise(g, etat) {

    const v = g.vue;
    const cx = v.x + v.l / 2;
    const cy = v.y + v.h / 2;
    const s = Math.min(v.l, v.h);

    const p = Math.min(1, etat.tenu / PRISE.duree);
    const tremble = etat.secousse * 6;
    const dx = Math.sin(time() * 34) * (2 + tremble);

    // La fenêtre qui s'éloigne, en bas : le seul repère qui dit
    // qu'on monte. Elle rétrécit à mesure qu'on tient.
    const wl = s * 0.3 * (1 - p * 0.72);
    drawRect({
        pos: vec2(cx - wl / 2, cy + s * (0.26 + p * 0.22)),
        width: wl, height: wl * 0.62, radius: 3,
        color: rgb(255, 214, 150), opacity: 0.5 * (1 - p * 0.6),
    });

    // La mouette, tout en haut, qui grandit.
    const m = s * (0.16 + p * 0.1);
    drawEllipse({
        pos: vec2(cx + dx * 0.6, cy - s * 0.3),
        radiusX: m, radiusY: m * 0.42,
        color: rgb(236, 236, 240),
    });
    drawEllipse({
        pos: vec2(cx + dx * 0.6 - m * 0.75, cy - s * 0.3 + m * 0.1),
        radiusX: m * 0.34, radiusY: m * 0.26,
        color: rgb(248, 248, 250),
    });

    // La crêpe, entre les deux.
    drawEllipse({
        pos: vec2(cx + dx * 0.3, cy - s * 0.12),
        radiusX: s * 0.1, radiusY: s * 0.042,
        color: rgb(214, 176, 112),
    });

    // Rosy, accrochée dessous. Blanche, minuscule, et elle tient.
    drawEllipse({
        pos: vec2(cx + dx, cy + s * 0.02),
        radiusX: s * 0.052, radiusY: s * 0.072,
        color: rgb(248, 246, 244),
    });
    // ses deux oreilles, qui partent vers le bas
    drawEllipse({
        pos: vec2(cx + dx - s * 0.045, cy + s * 0.085),
        radiusX: s * 0.018, radiusY: s * 0.05,
        color: rgb(240, 238, 236), angle: 16,
    });
    drawEllipse({
        pos: vec2(cx + dx + s * 0.045, cy + s * 0.085),
        radiusX: s * 0.018, radiusY: s * 0.05,
        color: rgb(240, 238, 236), angle: -16,
    });
    // la rose, qu'elle n'a pas lâchée non plus
    drawEllipse({
        pos: vec2(cx + dx + s * 0.03, cy + s * 0.0),
        radiusX: s * 0.016, radiusY: s * 0.012,
        color: rgb(168, 52, 62),
    });

    // La barre : combien de temps elle tient encore.
    const bl = Math.min(v.l * 0.66, 380);
    const bh = Math.max(12, Math.round(g.t * 0.7));
    const bx = v.x + (v.l - bl) / 2;
    const by = v.y + v.h - bh - Math.max(16, v.h * 0.08);

    drawRect({ pos: vec2(bx, by), width: bl, height: bh, radius: bh / 2, color: rgb(20, 20, 28) });
    drawRect({
        pos: vec2(bx, by), width: bl * p, height: bh, radius: bh / 2,
        color: rgb(...COULEUR_ACCENT),
    });
    drawRect({
        pos: vec2(bx, by), width: bl, height: bh, radius: bh / 2,
        fill: false, outline: { width: 2, color: rgb(...COULEUR_CREME) }, opacity: 0.4,
    });
}


/* ------------------------------------------------------------
   LE TAPIS BLANC
   ------------------------------------------------------------
   La toute dernière image du chapitre 2 est la toute PREMIÈRE du
   chapitre 1 : une pétale, une plume, et une fenêtre entrouverte.
   On ne l'explique pas. Qui a joué octobre la reconnaîtra, et
   c'est exactement là qu'on veut le laisser.
   ------------------------------------------------------------ */
function leTapisBlanc() {

    reveillerSamsam();

    lancerDialogue([
        { texte: "Dans l'appartement, quelqu'un se lève d'un coup sous la fenêtre." },
        { qui: "samsam", texte: "ROSY ?" },
        { qui: "bluey", texte: "J'AI VU UN OISEAU GÉANT !! IL AVAIT UN TRUC BLANC QUI BOUGEAIT DANS LE BEC !!" },
        { texte: "Personne ne l'écoute. Tout le monde cherche, partout, et personne ne pense à regarder en l'air." },
        { texte: "Sur le tapis blanc, deux choses sont tombées." },
        { texte: "Une pétale de rose. Et une plume blanche." },
        { texte: "Bob dort encore. Il lui reste une heure." },
    ], function () {
        noter("c2_fini");
        sauvegarder();
        afficherCarton(
            "Fin du chapitre 2",
            "La suite, c'est la nuit de Bob.",
            function () { go("accueil"); }
        );
    });
}
