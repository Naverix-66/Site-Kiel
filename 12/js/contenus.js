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
                "coloriage" un coloriage magique : la photo (image) est
                            découpée en zones numérotées ; « fin » = le
                            petit mot qui apparaît quand c'est terminé
   titre      la phrase principale (courte !)
   texte      une ou deux phrases, pas plus

   (facultatifs)
   icone      voir la liste dans icones.js : tasse, film, musique,
              coeur, telephone, botte, etoile, enveloppe, couronne,
              bulle, couverts, sapin, cadeau, lune, soleil, photo,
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
   indice     une phrase visible LA VEILLE quand elle touche le
              tiroir encore fermé : de quoi la faire attendre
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
        fin: "Toi et moi ♡",
        pourEvan: "Déposer une photo de vous dans 12/assets/coloriage.jpg (carrée de préférence, visages au centre).",
        indice: "Demain, sors tes crayons (enfin, ton doigt).",
    },

    {
        jour: 3,
        type: "lien",
        icone: "musique",
        titre: "Une playlist rien qu'à toi",
        texte: "Douze chansons qui me font penser à toi. Dans l'ordre, si possible.",
        bouton: { texte: "Écouter", lien: "" },
        pourEvan: "Créer la playlist et coller son lien dans bouton.lien.",
    },

    {
        jour: 4,
        type: "mot",
        titre: "Pour ton réveil",
        texte: "Je ne suis pas là ce matin, alors voilà : bonjour, tu es belle, et tu vas tout réussir aujourd'hui.",
        pourEvan: "À réécrire avec tes mots.",
    },

    {
        jour: 5,
        type: "surprise",
        icone: "telephone",
        titre: "Ce soir, 21 h",
        texte: "Garde ton téléphone près de toi : je t'appelle, et j'ai une question très importante. (Elle ne l'est pas du tout.)",
        pourEvan: "L'appeler à 21 h pile.",
    },

    {
        jour: 6,
        type: "surprise",
        icone: "botte",
        titre: "Nikolaus est passé",
        texte: "C'est la Saint-Nicolas. Il a laissé quelque chose pour toi : guette ta porte aujourd'hui.",
        pourEvan: "Faire livrer des chocolats le 6 (commander vers le 2–3).",
        indice: "Demain, laisse tes bottes bien en vue.",
    },

    {
        jour: 7,
        type: "bon",
        icone: "coeur",
        titre: "Vingt minutes de massage",
        texte: "Dos, épaules ou pieds : tu choisis. Je compte large.",
        validite: RETROUVAILLES,
    },

    {
        jour: 8,
        type: "photo",
        image: "assets/souvenir_1.jpg",
        titre: "Tu te souviens ?",
        legende: "Ce jour-là, je savais déjà.",
        pourEvan: "Déposer une photo de vous dans 12/assets/souvenir_1.jpg.",
    },

    {
        jour: 9,
        type: "surprise",
        icone: "tasse",
        grattage: true,
        titre: "Ton café est payé",
        texte: "Regarde ton compte, et prends-le grand. Avec la mousse.",
        pourEvan: "Virement café (≈ 4 €) avant 8 h.",
    },

    {
        jour: 10,
        type: "bon",
        icone: "etoile",
        titre: "Joker : tu as raison",
        texte: "À sortir au milieu de n'importe quel débat. Effet immédiat, sans appel.",
        validite: "Une seule fois — choisis bien",
    },

    {
        jour: 11,
        type: "mot",
        titre: "Ce que je préfère",
        texte: "Ta façon de rire avant la fin de tes propres blagues. Ne change jamais ça.",
        pourEvan: "À réécrire avec tes mots.",
    },

    {
        jour: 12,
        type: "surprise",
        icone: "enveloppe",
        titre: "Regarde ta boîte aux lettres",
        texte: "Une vraie lettre, avec un vrai timbre. Il paraît que ça existe encore.",
        pourEvan: "Poster une carte vers le 7–8 pour qu'elle arrive le 12.",
        indice: "Demain, quelque chose voyage jusqu'à toi.",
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
        type: "lien",
        icone: "musique",
        titre: "Notre chanson",
        texte: "Mets tes écouteurs et ferme les yeux trois minutes. Je suis là.",
        bouton: { texte: "Écouter", lien: "" },
        pourEvan: "Coller le lien de votre chanson dans bouton.lien.",
    },

    {
        jour: 15,
        type: "surprise",
        icone: "bulle",
        grattage: true,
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
        indice: "Demain, reste près de ta porte.",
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
        grattage: true,
        titre: "Le petit-déjeuner",
        texte: "Croissants, jus d'orange et grasse matinée. C'est réglé, regarde ton compte.",
        pourEvan: "Virement petit-déj (≈ 8 €) avant 9 h.",
    },

    {
        jour: 23,
        type: "mot",
        titre: "Demain…",
        texte: "Plus qu'une case. La plus belle, tout en haut. Dors bien.",
        indice: "La dernière case est celle de la couronne.",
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
