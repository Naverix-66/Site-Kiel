/* ============================================================
   COFFRET — la maison, ses portes, ses 24 tiroirs
   ============================================================
   Ce fichier :
   1. dessine les décors en SVG (le toit, la couronne, le nœud,
      le fermoir) ;
   2. crée les 24 tiroirs ;
   3. gère les gestes : dénouer le ruban, ouvrir les portes,
      ouvrir un tiroir (ou refuser s'il est trop tôt).

   La 3D elle-même est entièrement en CSS (decembre.css, sections
   4 à 10). Le JS ne fait qu'ajouter ou retirer des classes, et
   le CSS anime : c'est plus simple à lire, et le navigateur
   anime les transformations CSS sans solliciter le JavaScript.
   ============================================================ */

const COFFRET = (function () {

    const scene = document.getElementById("scene");
    const camera = document.getElementById("camera");
    const coffret = document.getElementById("coffret");
    const corps = document.getElementById("corps");
    const toit = document.getElementById("toit");
    const interieur = document.getElementById("interieur");
    const ruban = document.getElementById("ruban");

    const tiroirs = {};          // jour → l'élément <button>
    let portesOuvertes = false;
    let occupe = false;          // une animation est en cours : on ignore les touchers
    let rappels = {};            // fonctions fournies par decembre.js


    /* ============================================================
       1. LES TIROIRS : forme, couleur, place
       ============================================================
       La place de chaque tiroir est fixée dans le CSS (la grille
       « grid-template-areas » de .interieur). Ici on dit seulement
       lesquels sont plus grands, et de quelle couleur est chacun
       (choisie à la main pour que deux voisins n'aient jamais la
       même teinte).
       ============================================================ */
    const FORMES = { 6: "large", 17: "large", 23: "large", 12: "haut", 20: "haut", 24: "rond" };

    const TEINTES = {
        1: "rose", 2: "ivoire", 3: "bleu", 4: "ivoire", 5: "ivoire", 6: "rose",
        7: "bleu", 8: "bleu", 9: "rose", 10: "ivoire", 11: "rose", 12: "ivoire",
        13: "rose", 14: "ivoire", 15: "bleu", 16: "rose", 17: "bleu", 18: "rose",
        19: "bleu", 20: "ivoire", 21: "bleu", 22: "ivoire", 23: "rose", 24: "ivoire",
    };

    // L'icône qui reste sur un tiroir déjà ouvert, si le contenu n'en a pas.
    const ICONE_PAR_TYPE = { surprise: "cadeau", bon: "etoile", mot: "enveloppe", photo: "photo", lien: "musique" };


    /* ============================================================
       2. LES DESSINS SVG
       ============================================================ */

    // Arrondir pour garder un SVG lisible (190.04517 → 190)
    function r(nombre) {
        return Math.round(nombre * 10) / 10;
    }

    // Les boucles et le nœud du ruban, réutilisés en petit sur les grands tiroirs.
    const BOUCLE_G = "M75 42 C62 22 40 6 22 10 C6 14 6 34 18 44 C30 54 56 50 75 42 Z";
    const BOUCLE_D = "M75 42 C88 22 110 6 128 10 C144 14 144 34 132 44 C120 54 94 50 75 42 Z";
    const PAN_G = "M70 46 C64 60 54 74 42 90 L52 86 L57 95 C66 78 74 62 80 48 Z";
    const PAN_D = "M80 46 C86 60 96 74 108 90 L98 86 L93 95 C84 78 76 62 70 48 Z";

    function degradesSatin(prefixe) {
        return '<linearGradient id="' + prefixe + '-satin" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="#FCE1E8"/><stop offset=".45" stop-color="#F2B2C2"/>' +
            '<stop offset="1" stop-color="#D98499"/></linearGradient>' +
            '<linearGradient id="' + prefixe + '-satin-pan" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#F5BFCC"/><stop offset=".5" stop-color="#E79AAE"/>' +
            '<stop offset="1" stop-color="#C9768C"/></linearGradient>';
    }

    function dessinerNoeud() {
        return '<svg viewBox="0 0 150 96" aria-hidden="true"><defs>' + degradesSatin("noeud") + "</defs>" +
            '<path class="noeud__pan noeud__pan--g" d="' + PAN_G + '" fill="url(#noeud-satin-pan)"/>' +
            '<path class="noeud__pan noeud__pan--d" d="' + PAN_D + '" fill="url(#noeud-satin-pan)"/>' +
            '<g class="noeud__boucle noeud__boucle--g">' +
            '<path d="' + BOUCLE_G + '" fill="url(#noeud-satin)"/>' +
            '<path d="M72 42 C56 34 36 24 22 24" fill="none" stroke="#C9768C" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>' +
            '<path d="M24 14 C34 11 46 15 56 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>' +
            "</g>" +
            '<g class="noeud__boucle noeud__boucle--d">' +
            '<path d="' + BOUCLE_D + '" fill="url(#noeud-satin)"/>' +
            '<path d="M78 42 C94 34 114 24 128 24" fill="none" stroke="#C9768C" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>' +
            '<path d="M126 14 C116 11 104 15 94 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>' +
            "</g>" +
            '<g class="noeud__centre">' +
            '<rect x="62" y="31" width="26" height="22" rx="8" fill="url(#noeud-satin)"/>' +
            '<path d="M67 36 C71 34 79 34 83 36" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>' +
            "</g></svg>";
    }

    function dessinerPetitNoeud() {
        return '<svg class="tiroir__noeud" viewBox="0 0 150 60" aria-hidden="true">' +
            '<path d="' + BOUCLE_G + '" fill="#EBA3B5"/><path d="' + BOUCLE_D + '" fill="#EBA3B5"/>' +
            '<rect x="64" y="33" width="22" height="18" rx="7" fill="#D98499"/></svg>';
    }

    function dessinerFermoir() {
        // Un médaillon en cœur, doré, avec une perle.
        return '<svg viewBox="0 0 40 40" aria-hidden="true"><defs>' +
            '<linearGradient id="fermoir-or" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#FBEBC4"/><stop offset=".4" stop-color="#E0BB76"/>' +
            '<stop offset=".7" stop-color="#B38945"/><stop offset="1" stop-color="#F1D79C"/></linearGradient>' +
            '<radialGradient id="fermoir-perle" cx=".35" cy=".3" r=".8">' +
            '<stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#F7E8EC"/><stop offset="1" stop-color="#D7B9C1"/></radialGradient>' +
            "</defs>" +
            '<path d="M20 35 C10 28 4 22 4 14.5 A7.5 7.5 0 0 1 20 10 A7.5 7.5 0 0 1 36 14.5 C36 22 30 28 20 35 Z" fill="url(#fermoir-or)"/>' +
            '<path d="M20 31 C12.5 25.5 8 21 8 15.2 A5 5 0 0 1 20 13.4 A5 5 0 0 1 32 15.2 C32 21 27.5 25.5 20 31 Z" fill="none" stroke="#9C7536" stroke-width=".8" opacity=".6"/>' +
            '<circle cx="20" cy="19" r="3.4" fill="url(#fermoir-perle)"/>' +
            "</svg>";
    }

    // Le toit : un triangle chocolat, glacé de crème, avec la couronne
    // et l'étoile. On le calcule en JS parce que les festons (les petits
    // arrondis de glaçage) se répètent tout le long des pentes.
    function dessinerToit() {
        const sommet = { x: 190, y: 12 };
        const gauche = { x: 4, y: 146 };
        const droite = { x: 376, y: 146 };
        let festons = "";
        let perles = "";

        // Pour chaque pente : on avance le long du bord, et on pose un
        // petit rond de glaçage tous les 10,5 unités, légèrement décalé
        // vers l'intérieur. Le gros trait de glaçage, posé par-dessus,
        // cache la moitié haute de chaque rond : il ne reste que des
        // arrondis qui « pendent ». C'est tout le truc.
        [gauche, droite].forEach(function (bas) {
            const dx = bas.x - sommet.x;
            const dy = bas.y - sommet.y;
            const longueur = Math.hypot(dx, dy);
            const ux = dx / longueur;
            const uy = dy / longueur;
            // La normale (perpendiculaire au bord) qui pointe vers l'intérieur
            // du toit. Tourner (ux, uy) d'un quart de tour donne (uy, -ux) ou
            // (-uy, ux) : on prend celle qui descend vers le centre.
            const nx = bas === gauche ? uy : -uy;
            const ny = bas === gauche ? -ux : ux;
            for (let s = 10; s < longueur - 4; s += 10.5) {
                festons += '<circle cx="' + r(sommet.x + ux * s + nx * 4.5) + '" cy="' + r(sommet.y + uy * s + ny * 4.5) + '" r="5.6"/>';
            }
            for (let s = 26; s < longueur - 16; s += 9) {
                perles += '<circle cx="' + r(sommet.x + ux * s + nx * 17) + '" cy="' + r(sommet.y + uy * s + ny * 17) + '" r="1.7"/>';
            }
        });
        // les festons sous l'avant-toit, qui débordent sur la façade
        for (let x = 6; x <= 374; x += 10.2) {
            festons += '<circle cx="' + r(x) + '" cy="150" r="5"/>';
        }

        // La couronne : une quarantaine de feuilles posées en cercle,
        // chacune légèrement de travers, pour faire « vrai ».
        const centre = { x: 190, y: 96 };
        const verts = ["#7EA178", "#9BBB93", "#6C8F66", "#B2CCA8"];
        let feuilles = "";
        let graine = 7;
        function hasardFixe() {
            // un hasard « reproductible » : la couronne est la même à chaque visite
            graine = (graine * 9301 + 49297) % 233280;
            return graine / 233280;
        }
        for (let i = 0; i < 42; i++) {
            const angle = (i / 42) * Math.PI * 2 + hasardFixe() * 0.2;
            const rayon = 27 + (hasardFixe() - 0.5) * 6;
            const x = centre.x + Math.cos(angle) * rayon;
            const y = centre.y + Math.sin(angle) * rayon;
            const rotation = (angle * 180) / Math.PI + 90 + (hasardFixe() - 0.5) * 70;
            feuilles += '<ellipse cx="' + r(x) + '" cy="' + r(y) + '" rx="6.4" ry="2.9" fill="' + verts[i % 4] +
                '" transform="rotate(' + r(rotation) + " " + r(x) + " " + r(y) + ')"/>';
        }
        let baies = "";
        for (let i = 0; i < 11; i++) {
            const angle = (i / 11) * Math.PI * 2 + 0.3;
            baies += '<circle cx="' + r(centre.x + Math.cos(angle) * 31) + '" cy="' + r(centre.y + Math.sin(angle) * 31) +
                '" r="2" fill="' + (i % 2 ? "#F7D3DC" : "#E58FA5") + '"/>';
        }

        return '<svg viewBox="0 0 380 160" aria-hidden="true"><defs>' +
            '<linearGradient id="toit-cacao" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="#9A6852"/><stop offset="1" stop-color="#714535"/></linearGradient>' +
            '<radialGradient id="toit-etoile" cx=".5" cy=".5" r=".5">' +
            '<stop offset="0" stop-color="#FFF4D6"/><stop offset=".35" stop-color="#F6DA9A" stop-opacity=".7"/>' +
            '<stop offset="1" stop-color="#F6DA9A" stop-opacity="0"/></radialGradient>' +
            '<linearGradient id="toit-or" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#FBEBC4"/><stop offset=".5" stop-color="#D9B26F"/><stop offset="1" stop-color="#A9813F"/></linearGradient>' +
            degradesSatin("toit") +
            "</defs>" +
            // le triangle
            '<path d="M190 8 L380 147 L0 147 Z" fill="url(#toit-cacao)"/>' +
            // un filet plus sombre à l'intérieur, pour donner du relief
            '<path d="M190 34 L340 141 L40 141 Z" fill="none" stroke="#5E3628" stroke-width="1.4" opacity=".45"/>' +
            // le glaçage
            '<g fill="#FFF6EC">' + festons + "</g>" +
            '<path d="M4 146 L190 12 L376 146" fill="none" stroke="#FFF6EC" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="M2 147.5 H378" stroke="#FFF6EC" stroke-width="6" stroke-linecap="round"/>' +
            '<g fill="#FBE3E8">' + perles + "</g>" +
            // la couronne et son nœud
            '<circle cx="190" cy="96" r="27" fill="none" stroke="#5F8259" stroke-width="9" opacity=".9"/>' +
            feuilles + baies +
            '<g transform="translate(171 116) scale(.26)">' +
            '<path d="' + PAN_G + '" fill="url(#toit-satin-pan)"/><path d="' + PAN_D + '" fill="url(#toit-satin-pan)"/>' +
            '<path d="' + BOUCLE_G + '" fill="url(#toit-satin)"/><path d="' + BOUCLE_D + '" fill="url(#toit-satin)"/>' +
            '<rect x="62" y="31" width="26" height="22" rx="8" fill="url(#toit-satin)"/></g>' +
            // l'étoile du sommet (elle brille fort le 24, voir CSS)
            '<circle class="toit__halo" cx="190" cy="9" r="26" fill="url(#toit-etoile)"/>' +
            '<path class="toit__etoile" d="M190 -1 L192.9 5.6 L200 6.2 L194.6 10.9 L196.3 17.9 L190 14.2 L183.7 17.9 L185.4 10.9 L180 6.2 L187.1 5.6 Z" fill="url(#toit-or)"/>' +
            "</svg>";
    }


    /* ============================================================
       3. CONSTRUIRE
       ============================================================ */
    function creerTiroir(jour) {
        const contenu = contenuDuJour(jour) || {};
        const forme = FORMES[jour];
        const tiroir = document.createElement("button");
        tiroir.type = "button";
        tiroir.className = "tiroir tiroir--" + TEINTES[jour] + (forme ? " tiroir--" + forme : "");
        tiroir.dataset.jour = jour;
        if (forme !== "rond") {
            tiroir.style.gridArea = "j" + jour;     // sa place dans la grille (CSS)
        }

        const cotes = forme === "rond" ? "" :
            '<span class="tiroir__cote tiroir__cote--h"></span>' +
            '<span class="tiroir__cote tiroir__cote--b"></span>' +
            '<span class="tiroir__cote tiroir__cote--g"></span>' +
            '<span class="tiroir__cote tiroir__cote--d"></span>';

        tiroir.innerHTML =
            '<span class="tiroir__creux"></span>' +
            '<span class="tiroir__boite">' + cotes +
            '<span class="tiroir__face">' +
            '<span class="tiroir__halo"></span>' +
            '<span class="tiroir__reflet"></span>' +
            (forme ? dessinerPetitNoeud() : "") +
            '<span class="tiroir__numero">' + jour + "</span>" +
            '<span class="tiroir__bouton"></span>' +
            '<span class="tiroir__icone">' + icone(contenu.icone || ICONE_PAR_TYPE[contenu.type] || "coeur") + "</span>" +
            "</span></span>";

        tiroirs[jour] = tiroir;
        return tiroir;
    }

    function construire(fonctions) {
        rappels = fonctions || {};

        toit.innerHTML = dessinerToit();
        document.getElementById("noeud").innerHTML = dessinerNoeud();
        document.getElementById("fermoir").innerHTML = dessinerFermoir();
        document.getElementById("plaque").textContent = "pour " + CONFIG.prenom;

        for (let jour = 1; jour <= 23; jour++) {
            interieur.appendChild(creerTiroir(jour));
        }
        toit.appendChild(creerTiroir(24));

        if (ETAT.rubanDenoue()) {
            coffret.classList.add("coffret--denoue");
        }

        // Un seul écouteur pour tout le coffret (« délégation ») :
        // on regarde ensuite QUEL élément a été touché.
        coffret.addEventListener("click", function (evenement) {
            SONS.reveiller();
            const tiroir = evenement.target.closest(".tiroir");
            if (tiroir && (portesOuvertes || tiroir.classList.contains("tiroir--rond"))) {
                ouvrirCase(Number(tiroir.dataset.jour));
                return;
            }
            if (!portesOuvertes && corps.contains(evenement.target)) {
                ouvrirPortes();
            }
        });

        rafraichir();
    }


    /* ============================================================
       4. L'ÉTAT DE CHAQUE TIROIR
       ============================================================
       Quatre états possibles, chacun une classe CSS :
         tiroir--ferme       pas encore le jour
         tiroir--dispo       c'est le jour (ou passé) et pas encore ouvert
         tiroir--aujourdhui  la case du jour, pas encore ouverte : elle brille plus
         tiroir--deja        déjà ouvert : légèrement sorti, avec une icône
       ============================================================ */
    function rafraichir() {
        const dernier = dernierJourOuvrable();
        for (let jour = 1; jour <= 24; jour++) {
            const tiroir = tiroirs[jour];
            const ouvrable = estOuvrable(jour);
            const deja = ETAT.estOuverte(jour);
            tiroir.classList.toggle("tiroir--ferme", !ouvrable);
            tiroir.classList.toggle("tiroir--dispo", ouvrable && !deja);
            tiroir.classList.toggle("tiroir--aujourdhui", ouvrable && !deja && jour === dernier);
            tiroir.classList.toggle("tiroir--deja", deja);

            let etat = "pas encore ouvrable";
            if (deja) etat = "déjà ouverte";
            else if (ouvrable) etat = "à ouvrir";
            tiroir.setAttribute("aria-label", "Case " + jour + ", " + etat);
        }
        coffret.classList.toggle("coffret--noel", ETAT.estOuverte(24));
    }


    /* ============================================================
       5. LA CAMÉRA
       ============================================================
       Pour « s'approcher » d'un tiroir, on ne zoome pas l'image : on
       avance tout le coffret vers l'œil (translateZ) et on le décale
       pour amener le tiroir vers le centre. Comme la scène a une
       perspective, avancer en Z grossit naturellement, ET accentue
       la 3D, comme une vraie caméra qui s'approche.
       ============================================================ */
    function viser(element) {
        if (MOUVEMENT_REDUIT) return;
        const ecran = scene.getBoundingClientRect();
        const cible = element.getBoundingClientRect();
        const dx = (ecran.left + ecran.width / 2) - (cible.left + cible.width / 2);
        const dy = (ecran.top + ecran.height / 2) - (cible.top + cible.height / 2);
        camera.style.transform = "translate3d(" + Math.round(dx * 0.4) + "px, " + Math.round(dy * 0.4) + "px, 12em)";
    }

    function recentrer() {
        camera.style.transform = "";
    }


    /* ============================================================
       6. LES GESTES
       ============================================================ */

    // Le ruban (la première fois) ou le fermoir, puis les portes.
    async function ouvrirPortes() {
        if (portesOuvertes || occupe) return;

        // Avant le 1er décembre : le coffret refuse, gentiment.
        if (dernierJourOuvrable() === 0) {
            SONS.verrou();
            secouer(ETAT.rubanDenoue() ? document.getElementById("fermoir") : ruban);
            if (rappels.refus) rappels.refus(1);
            return;
        }

        occupe = true;
        if (!ETAT.rubanDenoue()) {
            SONS.ruban();
            ruban.classList.add("ruban--part");
            await attendre(MOUVEMENT_REDUIT ? 100 : 950);
            ETAT.denouerRuban();
            coffret.classList.add("coffret--denoue");
        } else {
            coffret.classList.add("coffret--fermoir-saute");
            await attendre(MOUVEMENT_REDUIT ? 50 : 320);
        }

        SONS.portes();
        coffret.classList.add("coffret--ouvert");
        await attendre(MOUVEMENT_REDUIT ? 100 : 1250);
        portesOuvertes = true;
        occupe = false;
        if (rappels.portesOuvertes) rappels.portesOuvertes();
    }

    async function ouvrirCase(jour) {
        if (occupe) return;
        const tiroir = tiroirs[jour];

        if (!estOuvrable(jour)) {
            SONS.verrou();
            secouer(tiroir);
            if (rappels.refus) rappels.refus(jour);
            return;
        }

        occupe = true;
        const premiereFois = !ETAT.estOuverte(jour);

        SONS.tiroir();
        coffret.classList.add("coffret--fige");       // on arrête le balancement
        viser(tiroir);
        tiroir.classList.add("tiroir--sorti");
        await attendre(MOUVEMENT_REDUIT ? 60 : 700);

        ETAT.ouvrir(jour);
        // La carte sort du tiroir, et on attend qu'elle y soit rentrée.
        await CARTE.montrer(jour, tiroir.querySelector(".tiroir__face"), premiereFois);

        tiroir.classList.remove("tiroir--sorti");
        recentrer();
        rafraichir();
        await attendre(MOUVEMENT_REDUIT ? 0 : 500);
        coffret.classList.remove("coffret--fige");
        occupe = false;
        if (rappels.carteFermee) rappels.carteFermee(jour, premiereFois);
    }

    // Petite secousse « c'est fermé ». On retire puis remet la classe
    // pour pouvoir rejouer l'animation à chaque toucher. La lecture de
    // offsetWidth entre les deux force le navigateur à « voir » le retrait.
    function secouer(element) {
        element.classList.remove("secoue");
        void element.offsetWidth;
        element.classList.add("secoue");
    }

    // Une case vient de s'ouvrir alors que la page est affichée (minuit !)
    function celebrer(jour) {
        const tiroir = tiroirs[jour];
        if (!tiroir) return;
        tiroir.classList.add("tiroir--nouveau");
        if (portesOuvertes || jour === 24) {
            DECOR.eclaterSur(tiroir, 40, 0.6);
            SONS.scintille();
        }
        setTimeout(function () {
            tiroir.classList.remove("tiroir--nouveau");
        }, 1500);
    }

    return {
        construire: construire,
        rafraichir: rafraichir,
        celebrer: celebrer,
        portesOuvertes: function () {
            return portesOuvertes;
        },
        ouvrirPortes: ouvrirPortes,
        ouvrirCase: ouvrirCase,
    };

})();
