/* ============================================================
   CONTENUS — ce qu'il y a derrière les 24 cases
   ============================================================
   ⚠️ BROUILLON : ce sont des PROPOSITIONS, pensées pour un mois
   à distance. Remplace, déplace, réécris avec tes mots — surtout
   les « mot ». Le reste du code s'adapte tout seul.

   Pour vérifier d'un coup d'œil ce que TU dois faire chaque jour :
   ouvre decembre.html?dev → bouton « Planning ».

   ------------------------------------------------------------
   LES CHAMPS
   ------------------------------------------------------------
   jour       1 à 24 (obligatoire)
   type       la forme de la carte (obligatoire) :
                "surprise"  une vraie action de ta part (virement,
                            livraison, appel…) ; icone + titre + texte
                "bon"       un ticket à utiliser plus tard, tamponné
                            « utilisé » quand elle s'en sert
                "mot"       un petit mot écrit à la main
                "photo"     un polaroid qui se développe
                "lien"      un bouton vers une playlist, une vidéo…
                "coloriage" un coloriage magique : la photo (image) devient
                            une page de coloriage au crayon, découpée en
                            zones numérotées qu'on peint au doigt ;
                            « fin » = le mot qui apparaît à la fin ;
                            « zones » (facultatif) = combien de zones (60)
   titre      la phrase principale (courte !)
   texte      une ou deux phrases, pas plus

   (facultatifs)
   icone      voir la liste dans icones.js : tasse, film, musique,
              coeur, telephone, botte, etoile, enveloppe, couronne,
              bulle, couverts, sapin, cadeau, lune, soleil, photo, fleur, verre,
              flocon, bougie
   grattage   true → elle doit gratter la carte pour découvrir
              (marche avec "surprise")
   validite   la petite ligne en bas d'un bon
   image      chemin de la photo, depuis le dossier 12/
              (ex. "assets/souvenir_1.jpg")
   legende    le texte écrit sous le polaroid
   bouton     { texte: "Écouter", lien: "https://…" }
              ou { texte: "Répondre", sms: true } (ouvre Messages
              vers CONFIG.telephone)
   pourEvan   ton pense-bête : n'apparaît QUE dans le planning dev
   ============================================================ */

const RETROUVAILLES = "À utiliser à nos retrouvailles";

const CONTENUS = [

    {
        jour: 1,
        type: "surprise",
        icone: "soleil",
        grattage: true,
        titre: "Pour bien commencer la journée",
        texte: "Regarde ton compte : 7 € rien que pour toi. Un petit soin chez Rossmann, un café, ou une raclette : c'est toi qui choisis. (Et montre-moi !)",
        pourEvan: "Le 1er au matin : virement de 7 €.",
    },

    {
        jour: 2,
        type: "coloriage",
        image: "assets/coloriage.jpg",
        titre: "Un coloriage magique",
        texte: "Choisis une couleur, puis touche les cases qui portent son numéro.",
        fin: "Toi et moi, tu te souviens… ❤️",
        pourEvan: "Déposer une photo de vous dans 12/assets/coloriage.jpg (carrée de préférence, visages au centre).",
    },

    {
        jour: 3,
        type: "lien",
        icone: "fleur",
        titre: "Un bouquet rien qu'à toi",
        texte: "Je ne peux pas te les apporter, alors je les ai cueillies. Ouvre-le !",
        bouton: { texte: "Voir mon bouquet", lien: "https://digibouquet.app/b/bouquet-mx6rmn65-7e05bd" },
    },

    {
        jour: 4,
        type: "surprise",
        icone: "verre",
        grattage: true,
        titre: "Cadeau : un verre offert ce soir !",
        texte: "(Virement de 5 € fait !)",
        pourEvan: "Virement de 5 € le 4.",
    },

    {
        jour: 5,
        type: "surprise",
        icone: "soleil",
        grattage: true,
        titre: "Un super réveil !",
        texte: "Garde un œil sur ta porte ce matin…",
        pourEvan: "Faire livrer un café le matin du 5.",
    },

    {
        jour: 6,
        type: "surprise",
        icone: "botte",
        titre: "Joyeux Nikolaus !",
        texte: "Je ne peux pas glisser de chocolat dans tes chaussures… mais tu peux piocher un petit paquet de bonbons. Régale-toi !",
        pourEvan: "Les bonbons livrés : elle pioche un sachet.",
    },

    {
        jour: 7,
        type: "lien",
        icone: "etoile",
        titre: "La suite du jeu de Bob",
        texte: "Tu te souviens de la nuit du 8 octobre ? Il y avait une autre histoire en même temps, de l'autre côté de l'appartement. C'est celle de Rosy.",
        bouton: { texte: "Ouvrir le chapitre 2", lien: "../10/octobre.html" },
        pourEvan: "Rien à faire : le lien ouvre l'écran d'accueil du jeu, "
            + "avec le chapitre 1 (octobre) et le chapitre 2 (la nuit de Rosy).",
    },

    /* Le bon « massage » était ici avant que le 7 devienne le jeu.
       Je ne l'efface pas : repose-le le jour que tu veux.

    {
        jour: 7,
        type: "bon",
        icone: "coeur",
        titre: "Vingt minutes de massage",
        texte: "Dos, épaules ou pieds : tu choisis. Je compte large.",
        validite: RETROUVAILLES,
    },
    */

    {
        jour: 8,
        type: "surprise",
        icone: "cadeau",
        titre: "Aujourd'hui, SURPRISE !!",
        texte: "4 ans et 2 mois, toi et moi. Quelque chose devrait arriver dans la journée… ❤️",
        pourEvan: "Le bouquet livré le 8 (4 ans et 2 mois).",
    },

    /* L'ancienne case 8 (photo souvenir), gardée de côté :
    {
        jour: 8,
        type: "photo",
        image: "assets/souvenir_1.jpg",
        titre: "Tu te souviens ?",
        legende: "Ce jour-là, je savais déjà.",
        pourEvan: "Déposer une photo de vous dans 12/assets/souvenir_1.jpg.",
    },
    */

    {
        jour: 9,
        type: "surprise",
        icone: "cadeau",
        titre: "Encore des bonbons !",
        texte: "Retourne piocher un petit paquet dans le colis Haribo. Régale-toi !",
        pourEvan: "Rien à faire : les bonbons sont déjà chez elle.",
    },

    {
        jour: 10,
        type: "coloriage",
        image: "assets/coloriage_10.jpg",
        titre: "Un coloriage magique",
        texte: "Choisis une couleur, puis glisse ton doigt sur les zones qui portent son numéro.",
        fin: "Je sais que t'as mille trucs à faire en ce moment, mais ensemble on va s'en sortir ! Tout va bien se passer, tu verras ❤️ Courage pour tes oraux aujourd'hui : tu vas tout déchirer, comme d'hab !",
    },

    {
        jour: 11,
        type: "surprise",
        icone: "soleil",
        titre: "De quoi t'aider avec ta journée",
        texte: "5 € pour un petit snack, un café, ou des fruits ! ❤️",
        pourEvan: "Virement de 5 € le 11.",
    },

    {
        jour: 12,
        type: "surprise",
        icone: "enveloppe",
        titre: "Regarde ta boîte aux lettres",
        texte: "Une vraie lettre, avec un vrai timbre. Il paraît que ça existe encore.",
        pourEvan: "Poster une carte vers le 7–8 pour qu'elle arrive le 12.",
    },

    {
        jour: 13,
        type: "bon",
        icone: "couronne",
        titre: "Une soirée où tu décides tout",
        texte: "Le repas, le film, l'heure du coucher. Je dis oui à tout.",
        validite: RETROUVAILLES,
    },

    {
        jour: 14,
        // L'idée d'avant, à remettre un jour si tu veux : « Notre chanson »
        // (icone "musique", bouton vers le lien de la chanson).
        type: "lien",
        icone: "cadeau",
        titre: "Les doudous préparent Noël",
        texte: "Il neige sur Kiel, et il n'y a pas de sapin. Cette nuit, pendant que tu dors, Bob et toute la bande te préparent une surprise. Mets le son, et ouvre le chapitre 3.",
        bouton: { texte: "Ouvrir le chapitre 3", lien: "../10/octobre.html" },
    },

    {
        jour: 15,
        type: "surprise",
        icone: "bulle",
        titre: "Un bubble tea sur moi",
        texte: "Le parfum de ton choix, la taille de ton choix. Regarde ton compte.",
        pourEvan: "Virement bubble tea (≈ 6 €).",
    },

    {
        jour: 16,
        type: "bon",
        icone: "couverts",
        titre: "Un resto, tu choisis",
        texte: "N'importe lequel. Même celui dont je n'arrive pas à prononcer le nom.",
        validite: RETROUVAILLES,
    },

    {
        jour: 17,
        type: "surprise",
        icone: "sapin",
        titre: "Ce soir, marché de Noël",
        texte: "Ton vin chaud et ta gourmandise sont payés. Une seule condition : m'envoyer une photo.",
        pourEvan: "Virement (≈ 10 €) dans la journée.",
    },

    {
        jour: 18,
        type: "mot",
        titre: "Une question pour toi",
        texte: "Quel a été ton plus beau moment de l'année ? Réponds-moi, je veux tous les détails.",
        bouton: { texte: "Lui répondre", sms: true },
    },

    {
        jour: 19,
        type: "photo",
        image: "assets/souvenir_2.jpg",
        titre: "Nous deux",
        legende: "Ma photo préférée. De loin.",
        pourEvan: "Déposer une photo dans 12/assets/souvenir_2.jpg.",
    },

    {
        jour: 20,
        type: "surprise",
        icone: "cadeau",
        titre: "Un colis arrive",
        texte: "Guette le facteur aujourd'hui : il a quelque chose pour toi.",
        pourEvan: "Commander un petit cadeau livré le 20.",
    },

    {
        jour: 21,
        type: "bon",
        icone: "lune",
        titre: "Le premier câlin",
        texte: "Celui des retrouvailles. Dix minutes minimum, sans téléphone, sans regarder l'heure.",
        validite: RETROUVAILLES,
    },

    {
        jour: 22,
        type: "surprise",
        icone: "soleil",
        titre: "Le petit-déjeuner",
        texte: "Croissants, jus d'orange et grasse matinée. C'est réglé, regarde ton compte.",
        pourEvan: "Virement petit-déj (≈ 8 €) avant 9 h.",
    },

    {
        jour: 23,
        type: "mot",
        titre: "Demain…",
        texte: "Plus qu'une case. La plus belle, tout en haut. Dors bien.",
    },

    {
        jour: 24,
        type: "surprise",
        icone: "cadeau",
        grattage: true,
        titre: "Joyeux Noël, Klara",
        texte: "Ton vrai cadeau t'attend. Appelle-moi, je veux voir ta tête quand tu l'ouvres.",
        pourEvan: "Le cadeau principal : envoyé à temps, ou caché quelque part.",
    },

];


/* Trouver le contenu d'une case (undefined si la case n'existe pas). */
function contenuDuJour(jour) {
    return CONTENUS.find(function (contenu) {
        return contenu.jour === jour;
    });
}


/* ============================================================
   LES CONTENUS EN LIGNE (sans redéployer le site)
   ============================================================
   Chaque déploiement Netlify coûte des crédits. Pour ajouter une
   case sans redéployer, la page va lire le fichier contenus.json
   directement sur GitHub, sur la branche « contenus » (que Netlify
   ne publie pas). Tu modifies ce fichier sur GitHub, et c'est en
   ligne en quelques minutes, sans aucun déploiement.

   Si le fichier est injoignable ou mal écrit (une virgule oubliée…),
   la page garde la liste CONTENUS ci-dessus : rien ne casse.
   ============================================================ */
const DEPOT_CONTENUS = "https://raw.githubusercontent.com/Naverix-66/Site-Kiel/contenus/12/";
let SOURCE_CONTENUS = "intégrés au site";

const CHARGEMENT_CONTENUS = (function () {
    if (!window.fetch) return Promise.resolve();
    const delai = new Promise(function (resoudre) { setTimeout(resoudre, 4000); });
    // ?v=… : évite qu'un navigateur nous resserve une vieille copie
    const lecture = fetch(DEPOT_CONTENUS + "contenus.json?v=" + Date.now(), { cache: "no-store" })
        .then(function (reponse) {
            if (!reponse.ok) throw new Error("contenus.json : " + reponse.status);
            return reponse.json();
        })
        .then(function (liste) {
            if (!Array.isArray(liste) || !liste.length) throw new Error("contenus.json vide");
            // les images (« assets/… ») sont, elles aussi, prises sur GitHub
            liste.forEach(function (c) {
                if (c.image && !/^https?:/.test(c.image)) c.image = DEPOT_CONTENUS + c.image;
            });
            CONTENUS.length = 0;
            Array.prototype.push.apply(CONTENUS, liste);
            SOURCE_CONTENUS = "GitHub (branche contenus)";
        })
        .catch(function (erreur) {
            console.warn("[Décembre] contenus en ligne indisponibles, on garde ceux du site :", erreur.message);
        });
    return Promise.race([lecture, delai]);
})();
