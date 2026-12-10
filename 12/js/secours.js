/* ============================================================
   SECOURS — le calendrier en 2D, quand la 3D est impossible
   ============================================================
   Certains navigateurs n'arrivent pas à créer d'affichage WebGL
   (carte graphique désactivée, pilote bloqué, mode économie…).
   Sans plan B, tout plantait. Ici, on affiche les 24 cases en
   grille : mêmes cartes, même sauvegarde, même compte à rebours.
   Ce fichier fournit le même « COFFRET » que la version 3D, donc
   decembre.js ne voit pas la différence.
   ============================================================ */

function webglDisponible() {
    try {
        const essai = document.createElement("canvas");
        return Boolean(essai.getContext("webgl2") || essai.getContext("webgl"));
    } catch (erreur) {
        return false;
    }
}

function lancerSecours() {
    if (window.COFFRET) return;                    // déjà lancé
    document.body.classList.add("pret", "mode-secours");

    const TEINTES = ["rose", "ivoire", "bleu"];
    const grille = document.createElement("div");
    grille.className = "secours";
    const cases = {};
    let rappels = {};
    let occupe = false;

    for (let jour = 1; jour <= 24; jour++) {
        const bouton = document.createElement("button");
        bouton.type = "button";
        bouton.className = "secours__case secours__case--" + TEINTES[(jour * 7) % 3] + (jour === 24 ? " secours__case--noel" : "");
        bouton.innerHTML = "<span>" + jour + "</span>";
        bouton.addEventListener("click", function () {
            ouvrir(jour, bouton);
        });
        cases[jour] = bouton;
        grille.appendChild(bouton);
    }
    document.querySelector(".scene").appendChild(grille);

    async function ouvrir(jour, bouton) {
        SONS.reveiller();
        if (occupe) return;
        if (!estOuvrable(jour)) {
            SONS.verrou();
            bouton.classList.remove("secoue");
            void bouton.offsetWidth;
            bouton.classList.add("secoue");
            if (rappels.refus) rappels.refus(jour);
            return;
        }
        occupe = true;
        const premiereFois = !ETAT.estOuverte(jour);
        SONS.tiroir();
        ETAT.ouvrir(jour);
        await CARTE.montrer(jour, bouton, premiereFois);
        rafraichir();
        occupe = false;
        if (rappels.carteFermee) rappels.carteFermee(jour, premiereFois);
    }

    function rafraichir() {
        const dernier = dernierJourOuvrable();
        for (let jour = 1; jour <= 24; jour++) {
            const ouvrable = estOuvrable(jour);
            const deja = ETAT.estOuverte(jour);
            const c = cases[jour];
            c.classList.toggle("secours__case--ferme", !ouvrable);
            c.classList.toggle("secours__case--dispo", ouvrable && !deja);
            c.classList.toggle("secours__case--aujourdhui", ouvrable && !deja && jour === dernier);
            c.classList.toggle("secours__case--deja", deja);
            c.setAttribute("aria-label", "Case " + jour + (deja ? ", déjà ouverte" : ouvrable ? ", à ouvrir" : ", pas encore ouvrable"));
        }
    }

    window.COFFRET = {
        construire: function (fonctions) {
            rappels = fonctions || {};
            rafraichir();
        },
        rafraichir: rafraichir,
        celebrer: function (jour) {
            DECOR.eclaterSur(cases[jour], 40, 0.6);
            SONS.scintille();
        },
        portesOuvertes: function () {
            return true;
        },
    };

    console.warn("[Décembre] 3D indisponible sur ce navigateur : version 2D.");
    window.lancerDecembre();
}
