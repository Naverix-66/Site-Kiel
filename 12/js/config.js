/* ============================================================
   CONFIG — les réglages de décembre
   ============================================================
   Tout ce qui est « réglable » est ici. Le contenu des 24 cases,
   lui, est dans contenus.js.
   ============================================================ */

const CONFIG = {

    annee: 2026,

    // Heure (0 à 23) à laquelle chaque case s'ouvre, le jour J.
    // 0 = à minuit pile : si elle veille, elle peut ouvrir la case
    // du lendemain à 00 h 00, c'est un petit rendez-vous.
    // Mets 7 si tu préfères qu'elle l'ouvre au réveil (pratique si
    // une case dit « regarde ton compte » et que tu fais le virement
    // le matin).
    heureOuverture: 0,

    prenom: "Klara",
    signature: "Evan",

    // Le bouton « Utiliser mon bon » ouvre Messages avec un texte
    // déjà écrit, adressé à ce numéro (format international, ex.
    // "+33612345678"). Laisse vide : le bon est juste tamponné.
    telephone: "",

    // Change ce nom pour repartir de zéro chez elle (toutes les
    // cases redeviennent fermées). À ne faire qu'avant le 1er !
    cleSauvegarde: "avent-2026",
};


/* ============================================================
   MODE DÉVELOPPEMENT
   ============================================================
   decembre.html?dev            → le panneau dev + ton planning
   decembre.html?dev&jour=7     → on fait comme si on était le 7
   decembre.html?dev&jour=0     → la veille (30 novembre)
   decembre.html?dev&tout       → toutes les cases ouvrables
   Sans ?dev, les paramètres jour et tout sont ignorés : elle ne
   peut pas tricher en tapant ?jour=24.
   ============================================================ */
const PARAMETRES = new URLSearchParams(window.location.search);
const DEV = PARAMETRES.has("dev");
const DEV_TOUT = DEV && PARAMETRES.has("tout");

// Si on simule un jour, on calcule une seule fois l'écart entre la
// vraie date et la date simulée. Ensuite le temps continue de
// s'écouler normalement (le compte à rebours reste vivant).
const DECALAGE_MS = (function () {
    if (!DEV || !PARAMETRES.has("jour")) {
        return 0;
    }
    const vraie = new Date();
    const simulee = new Date(vraie);
    const jour = Number(PARAMETRES.get("jour"));
    if (jour <= 0) {
        simulee.setFullYear(CONFIG.annee, 10, 30);       // 30 novembre
    } else {
        simulee.setFullYear(CONFIG.annee, 11, jour);     // jour de décembre
    }
    return simulee - vraie;
})();


/* ============================================================
   LES DATES
   ============================================================ */

// « Maintenant », éventuellement décalé en mode dev.
function maintenant() {
    return new Date(Date.now() + DECALAGE_MS);
}

// La date exacte à laquelle la case `jour` s'ouvre.
// (En JavaScript, les mois vont de 0 à 11 : 11 = décembre.)
function dateOuverture(jour) {
    return new Date(CONFIG.annee, 11, jour, CONFIG.heureOuverture, 0, 0);
}

function estOuvrable(jour) {
    return DEV_TOUT || maintenant() >= dateOuverture(jour);
}

// Le numéro de la dernière case ouvrable (0 avant le 1er, 24 après).
function dernierJourOuvrable() {
    let dernier = 0;
    for (let jour = 1; jour <= 24; jour++) {
        if (estOuvrable(jour)) {
            dernier = jour;
        }
    }
    return dernier;
}

// "lundi 7 décembre"
function dateEnToutesLettres(jour) {
    return new Date(CONFIG.annee, 11, jour).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });
}


/* ============================================================
   PETITS OUTILS
   ============================================================ */

// Une pause qu'on peut attendre avec await (pour enchaîner les animations).
function attendre(ms) {
    return new Promise(function (resoudre) {
        setTimeout(resoudre, ms);
    });
}

// Les personnes qui ont demandé « moins d'animations » dans leurs réglages.
const MOUVEMENT_REDUIT = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
