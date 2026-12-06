/* ============================================================
   LES CHAPITRES
   ============================================================
   Le dossier 10/ ne contient plus un jeu, mais deux. Les deux se
   passent LA MÊME NUIT — celle du 8 octobre — et se regardent
   l'un l'autre :

     chapitre 1   Bob se réveille, Rosy n'est plus là, et il
                  descend la façade pour aller la chercher.
     chapitre 2   la même nuit, du côté de Rosy. Ce qu'elle
                  faisait pendant que tout le monde dormait, et
                  pourquoi elle n'est jamais revenue se coucher.

   Le chapitre 2 n'invente rien : tout ce qu'il montre est déjà
   RACONTÉ dans le chapitre 1, par Cakey, par Fraisy et par
   Doudou. On ne fait que le jouer depuis l'autre bout.

   ------------------------------------------------------------
   CE QUE CE FICHIER RÈGLE, ET QUI NE DOIT SURTOUT PAS RATER
   ------------------------------------------------------------
   DEUX SAUVEGARDES SÉPARÉES. La partie d'octobre de Klara est
   finie et précieuse : si le chapitre 2 écrivait dans la même
   clé localStorage, il effacerait sa nuit du 8 à la première
   seconde. Chaque chapitre a donc sa clé, et histoire.js ne lit
   plus CLE_SAUVEGARDE en dur mais cleDeSauvegarde().

   QUI ON INCARNE. Le joueur était codé en dur sur la planche de
   Bob. Il est maintenant donné par le chapitre.

   ⚠️ LE SENS DE LA PLANCHE. Il n'y a qu'UNE animation de profil
   par personnage, retournée pour l'autre côté. Mais Bob marche
   vers la DROITE sur sa planche, et Rosy vers la GAUCHE sur la
   sienne. Avec la règle de Bob appliquée telle quelle, Rosy
   marche à reculons — c'est exactement le bug qu'Evan avait
   attrapé en octobre quand elle suivait Bob dans le nid. D'où
   « sens », qui vaut -1 chez elle.
   ============================================================ */

const CHAPITRES = [

    {
        id: 1,
        titre: "La Nuit du 8",
        sousTitre: "Rosy a disparu. La fenêtre est entrouverte.",
        resume: "Bob interroge tout le monde, s'équipe de bric et de broc, "
            + "et descend la façade d'un immeuble de Kiel.",
        joueur: "bob",
        sens: 1,
        cle: "bob-octobre-sauvegarde",
        duree: "45 min",
    },

    {
        id: 2,
        titre: "Ce qu'elle n'a pas lâché",
        sousTitre: "La même nuit, de l'autre côté.",
        resume: "Minuit passé. Rosy a quelque chose à finir avant "
            + "le 8, et personne ne doit la voir.",
        joueur: "rosy",
        sens: -1,
        cle: "bob-chapitre2-sauvegarde",
        duree: "15 min",
    },

];


/* Le chapitre en cours. On démarre sur 1 pour que TOUT le code
   d'octobre (qui ne connaît pas les chapitres) continue de lire
   et d'écrire exactement là où il a toujours écrit. */
const CHAPITRE = { courant: 1 };


function chapitreActuel() {
    return CHAPITRES.find(function (c) {
        return c.id === CHAPITRE.courant;
    }) || CHAPITRES[0];
}


function choisirChapitre(id) {
    CHAPITRE.courant = id;
}


/* La clé localStorage du chapitre en cours. Lue par histoire.js :
   sauvegarder(), charger(), recommencer(). */
function cleDeSauvegarde() {
    return chapitreActuel().cle;
}


/* La planche du personnage qu'on incarne. */
function plancheDuJoueur() {
    return chapitreActuel().joueur;
}


/* +1 si la planche marche vers la droite, -1 si elle marche vers
   la gauche (voir l'avertissement en tête de fichier). */
function sensDeLaPlanche() {
    return chapitreActuel().sens || 1;
}


/* ------------------------------------------------------------
   OÙ EN EST CHAQUE CHAPITRE
   ------------------------------------------------------------
   Lu par l'écran d'accueil pour écrire « Jouer », « Reprendre »
   ou « Rejouer » sous chaque carte, sans toucher à la partie.
   On lit la clé directement : passer par charger() écraserait la
   mémoire vive du chapitre en cours.

   Renvoie "neuf" | "encours" | "fini".
   ------------------------------------------------------------ */
function etatDuChapitre(id) {

    const def = CHAPITRES.find(function (c) { return c.id === id; });
    if (!def) return "neuf";

    let lu = null;
    try {
        const brut = localStorage.getItem(def.cle);
        if (brut) lu = JSON.parse(brut);
    } catch (e) {
        return "neuf";      // navigation privée, ou sauvegarde illisible
    }

    if (!lu) return "neuf";

    const acte = lu.acte || 1;
    const drapeaux = lu.drapeaux || {};

    if (id === 1) {
        if (acte >= 6) return "fini";
        // « ouverture » est noté dès la première réplique de la nuit.
        return drapeaux.ouverture ? "encours" : "neuf";
    }

    if (drapeaux.c2_fini) return "fini";
    return drapeaux.c2_commence ? "encours" : "neuf";
}


function verbeDuChapitre(id) {
    const etat = etatDuChapitre(id);
    if (etat === "fini") return "Rejouer";
    if (etat === "encours") return "Reprendre";
    return "Jouer";
}
