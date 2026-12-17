/* ============================================================
   CARTE — ce qui sort du tiroir
   ============================================================
   CARTE.montrer(jour, faceDuTiroir, premiereFois) :
   1. fabrique la carte du jour (selon son type : surprise, bon,
      mot, photo, lien) ;
   2. la fait sortir du tiroir, voler jusqu'au centre et se
      retourner ;
   3. attend qu'on la referme, la renvoie dans son tiroir ;
   4. et seulement alors, « résout » sa promesse : coffret.js peut
      repousser le tiroir.

   L'astuce de l'envol (« FLIP ») : la carte est posée À SA PLACE
   FINALE, au centre de l'écran. Au départ, on lui applique une
   transformation qui la fait paraître exactement sur le tiroir
   (décalée, toute petite, retournée), puis on anime cette
   transformation jusqu'à « aucune transformation ». Le navigateur
   n'a qu'une transformation à interpoler, c'est très fluide.
   ============================================================ */

const CARTE = (function () {

    const voile = document.getElementById("voile");

    const GENRES = {
        surprise: "Une surprise",
        bon: "Un bon",
        mot: "Un mot",
        photo: "Un souvenir",
        lien: "Pour toi",
        coloriage: "Un petit jeu",
    };

    // Le contenu vient de contenus.js : on le « nettoie » avant de
    // l'insérer en HTML, pour qu'un < ou un & ne casse pas la carte.
    function echapper(texte) {
        return String(texte || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    // Le format de lien qu'attend Messages sur iPhone.
    function lienSms(message) {
        return "sms:" + CONFIG.telephone + "&body=" + encodeURIComponent(message);
    }

    function dateCourte(iso) {
        return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    }


    /* ============================================================
       1. FABRIQUER LA CARTE
       ============================================================ */
    function boutonDuContenu(contenu) {
        const bouton = contenu.bouton;
        if (!bouton) return "";
        if (bouton.sms) {
            if (!CONFIG.telephone) return "";
            return '<a class="carte__bouton" href="' + echapper(lienSms("")) + '">' + echapper(bouton.texte) + "</a>";
        }
        if (!bouton.lien) return "";       // lien pas encore rempli : on n'affiche rien
        return '<a class="carte__bouton" href="' + echapper(bouton.lien) + '" target="_blank" rel="noopener">' +
            echapper(bouton.texte) + "</a>";
    }

    function corpsDeCarte(jour, contenu) {
        const titre = echapper(contenu.titre);
        const texte = echapper(contenu.texte);

        switch (contenu.type) {

            case "bon":
                return '<div class="ticket">' +
                    '<div class="ticket__haut">' +
                    '<span class="ticket__pour">Bon pour</span>' +
                    '<h2 class="ticket__titre">' + titre + "</h2>" +
                    '<p class="ticket__texte">' + texte + "</p>" +
                    "</div>" +
                    '<div class="ticket__perforation"></div>' +
                    '<div class="ticket__bas"><span>' + echapper(contenu.validite || "Valable pour toujours") + "</span>" +
                    '<span class="ticket__serie">N° ' + String(jour).padStart(2, "0") + "/24</span></div>" +
                    '<div class="tampon"><span>Utilisé</span><small></small></div>' +
                    "</div>" +
                    '<button class="carte__bouton" type="button" data-action="bon">Utiliser mon bon</button>';

            case "mot":
                return '<div class="lettre">' +
                    '<h2 class="lettre__titre">' + titre + "</h2>" +
                    '<p class="lettre__texte">' + texte + "</p>" +
                    '<p class="lettre__signature">' + echapper(CONFIG.signature) + "</p>" +
                    "</div>" + boutonDuContenu(contenu);

            case "photo":
                return '<figure class="polaroid">' +
                    '<div class="polaroid__cadre">' +
                    '<img class="polaroid__image" src="' + echapper(contenu.image) + '" alt="">' +
                    "</div>" +
                    '<figcaption class="polaroid__legende">' + echapper(contenu.legende || contenu.titre) + "</figcaption>" +
                    "</figure>" +
                    '<h2 class="carte__titre carte__titre--petit">' + titre + "</h2>";

            case "coloriage":
                return '<h2 class="carte__titre carte__titre--petit">' + titre + "</h2>" +
                    '<div class="coloriage">' +
                    '<p class="coloriage__consigne">' + texte + "</p>" +
                    '<canvas class="coloriage__toile" aria-label="Le coloriage"></canvas>' +
                    '<div class="coloriage__vide">' + icone("coeur") + "<span>photo à venir</span></div>" +
                    '<div class="coloriage__bas"><div class="coloriage__palette"></div>' +
                    '<span class="coloriage__progression"></span></div>' +
                    '<p class="coloriage__fin">' + echapper(contenu.fin || "♡") + "</p>" +
                    "</div>";

            case "lien":
            case "surprise":
            default: {
                const grattable = contenu.grattage && !ETAT.estRevelee(jour);
                return '<div class="revelation">' +
                    '<div class="medaillon">' + icone(contenu.icone || (contenu.type === "lien" ? "musique" : "cadeau")) + "</div>" +
                    '<h2 class="carte__titre">' + titre + "</h2>" +
                    (grattable ? '<canvas class="grattage" aria-label="Gratte pour découvrir"></canvas>' : "") +
                    "</div>" +
                    '<p class="carte__texte">' + texte + "</p>" +
                    boutonDuContenu(contenu);
            }
        }
    }

    function fabriquer(jour, contenu, premiereFois) {
        const carte = document.createElement("div");
        carte.className = "carte carte--" + contenu.type;
        carte.setAttribute("role", "dialog");
        carte.setAttribute("aria-label", "Case " + jour + " : " + (contenu.titre || ""));
        if (contenu.grattage && !ETAT.estRevelee(jour) && contenu.type !== "bon") {
            carte.classList.add("carte--a-gratter");
        }
        if (premiereFois) {
            carte.classList.add("carte--neuve");
        }

        carte.innerHTML =
            '<div class="carte__face carte__face--avant">' +
            '<button class="carte__croix" type="button" aria-label="Refermer">' + icone("croix") + "</button>" +
            '<div class="carte__haut"><span>N° ' + String(jour).padStart(2, "0") + "</span>" +
            "<span>" + dateEnToutesLettres(jour) + "</span></div>" +
            '<p class="carte__genre">' + (GENRES[contenu.type] || "Pour toi") + "</p>" +
            '<div class="carte__corps">' + corpsDeCarte(jour, contenu) + "</div>" +
            '<button class="carte__refermer" type="button">Refermer</button>' +
            "</div>" +
            '<div class="carte__face carte__face--dos">' +
            '<div class="dos__cadre"><span class="dos__numero">' + jour + "</span>" +
            '<span class="dos__mot">décembre</span></div>' +
            "</div>";

        // Une photo absente (pas encore déposée dans assets/) : un joli
        // cadre vide plutôt qu'une icône d'image cassée.
        const image = carte.querySelector(".polaroid__image");
        if (image) {
            image.addEventListener("error", function () {
                image.replaceWith(Object.assign(document.createElement("div"), {
                    className: "polaroid__vide",
                    innerHTML: icone("coeur") + "<span>photo à venir</span>",
                }));
            });
        }
        return carte;
    }


    /* ============================================================
       2. LES INTERACTIONS PROPRES À CHAQUE TYPE
       ============================================================ */

    // --- le bon : deux touchers pour l'utiliser (pas d'accident) ---
    function brancherBon(carte, jour, contenu) {
        const bouton = carte.querySelector('[data-action="bon"]');
        if (!bouton) return;
        const legende = carte.querySelector(".tampon small");

        const dejaUtilise = ETAT.bonUtilise(jour);
        if (dejaUtilise) {
            carte.classList.add("carte--bon-utilise");
            legende.textContent = "le " + dateCourte(dejaUtilise);
            bouton.textContent = "Bon déjà utilisé";
            bouton.disabled = true;
            return;
        }

        let confirmation = null;
        bouton.addEventListener("click", function () {
            if (!confirmation) {
                bouton.textContent = "Sûre ? Touche encore";
                bouton.classList.add("carte__bouton--confirmer");
                confirmation = setTimeout(function () {
                    confirmation = null;
                    bouton.textContent = "Utiliser mon bon";
                    bouton.classList.remove("carte__bouton--confirmer");
                }, 3500);
                return;
            }
            clearTimeout(confirmation);
            ETAT.utiliserBon(jour);
            legende.textContent = "le " + dateCourte(new Date().toISOString());
            carte.classList.add("carte--bon-utilise", "carte--tamponne");
            bouton.classList.remove("carte__bouton--confirmer");
            bouton.textContent = "Bon utilisé";
            bouton.disabled = true;
            setTimeout(SONS.tampon, MOUVEMENT_REDUIT ? 0 : 280);

            if (CONFIG.telephone) {
                setTimeout(function () {
                    window.location.href = lienSms("J'utilise mon bon n° " + jour + " : « " + contenu.titre + " » ♡");
                }, 1200);
            }
        });
    }

    // --- la carte à gratter ---
    // Une couche dorée dessinée dans un <canvas> ; à chaque passage du
    // doigt, on « efface » un trait (destination-out). Quand plus de la
    // moitié est effacée, on révèle tout.
    function brancherGrattage(carte, jour) {
        const toile = carte.querySelector(".grattage");
        if (!toile) return;
        const zone = toile.parentElement;

        // offsetWidth donne la taille « de mise en page », sans tenir
        // compte des transformations : juste, même pendant l'envol.
        const largeur = zone.offsetWidth;
        const hauteur = zone.offsetHeight;
        const densite = Math.min(window.devicePixelRatio || 1, 2);
        toile.width = Math.round(largeur * densite);
        toile.height = Math.round(hauteur * densite);
        const p = toile.getContext("2d");
        p.scale(densite, densite);

        // la feuille d'or
        const degrade = p.createLinearGradient(0, 0, largeur, hauteur);
        degrade.addColorStop(0, "#F3DFAE");
        degrade.addColorStop(0.3, "#D6AF68");
        degrade.addColorStop(0.55, "#F8E8C0");
        degrade.addColorStop(0.8, "#C79B52");
        degrade.addColorStop(1, "#EAD19A");
        p.fillStyle = degrade;
        p.fillRect(0, 0, largeur, hauteur);
        for (let i = 0; i < 500; i++) {
            p.fillStyle = "rgba(255, 255, 255, " + (Math.random() * 0.45) + ")";
            p.fillRect(Math.random() * largeur, Math.random() * hauteur, 1.3, 1.3);
        }
        // un petit cœur et l'invitation
        p.save();
        p.translate(largeur / 2, hauteur / 2 - 16);
        p.scale(1.1, 1.1);
        p.fillStyle = "rgba(120, 80, 30, 0.55)";
        p.beginPath();
        p.moveTo(0, 8);
        p.bezierCurveTo(-11, 0, -9, -10, 0, -5);
        p.bezierCurveTo(9, -10, 11, 0, 0, 8);
        p.fill();
        p.restore();
        p.fillStyle = "rgba(110, 72, 28, 0.78)";
        p.font = "500 12px Jost, sans-serif";
        p.textAlign = "center";
        p.fillText("G R A T T E   I C I", largeur / 2, hauteur / 2 + 16);

        let gratte = false;
        let dernier = null;
        let traits = 0;
        let fini = false;

        function position(evenement) {
            const cadre = toile.getBoundingClientRect();
            return {
                x: (evenement.clientX - cadre.left) * (largeur / cadre.width),
                y: (evenement.clientY - cadre.top) * (hauteur / cadre.height),
            };
        }

        function gratter(a, b) {
            p.globalCompositeOperation = "destination-out";
            p.lineWidth = 34;
            p.lineCap = "round";
            p.beginPath();
            p.moveTo(a.x, a.y);
            p.lineTo(b.x + 0.1, b.y);
            p.stroke();
            traits++;
            if (traits % 5 === 0) {
                SONS.gratte();
            }
            if (traits % 8 === 0) {
                verifier();
            }
        }

        function verifier() {
            if (fini) return;
            const pixels = p.getImageData(0, 0, toile.width, toile.height).data;
            let vides = 0;
            let total = 0;
            // On ne regarde qu'un pixel sur 24 : largement assez pour estimer.
            for (let i = 3; i < pixels.length; i += 4 * 24) {
                total++;
                if (pixels[i] < 40) vides++;
            }
            if (vides / total > 0.5) {
                reveler();
            }
        }

        function reveler() {
            fini = true;
            toile.classList.add("grattage--fini");
            carte.classList.remove("carte--a-gratter");
            ETAT.reveler(jour);
            DECOR.eclaterSur(zone, 55, 0.75);
            SONS.carillon();
        }

        toile.addEventListener("pointerdown", function (evenement) {
            if (fini) return;
            gratte = true;
            toile.setPointerCapture(evenement.pointerId);
            dernier = position(evenement);
            gratter(dernier, dernier);
        });
        toile.addEventListener("pointermove", function (evenement) {
            if (!gratte || fini) return;
            const point = position(evenement);
            gratter(dernier, point);
            dernier = point;
        });
        ["pointerup", "pointercancel"].forEach(function (nom) {
            toile.addEventListener(nom, function () {
                gratte = false;
                verifier();
            });
        });
    }


    /* ============================================================
       3. L'ENVOL ET LE RETOUR
       ============================================================ */

    // Une transformation complète, toujours écrite avec les MÊMES
    // fonctions dans le même ordre : ainsi le navigateur interpole
    // chaque nombre séparément (rotateY passe de 180° à 0° en
    // passant par 90° : la carte se retourne vraiment).
    function transformation(dx, dy, echelle, rx, ry) {
        return "translate3d(" + dx + "px, " + dy + "px, 0) scale(" + echelle + ") rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
    }

    // Où est le tiroir par rapport à la carte posée au centre ?
    function ecartAvec(element, centre, largeurCarte) {
        const cadre = element.getBoundingClientRect();
        return {
            dx: Math.round(cadre.left + cadre.width / 2 - centre.x),
            dy: Math.round(cadre.top + cadre.height / 2 - centre.y),
            echelle: Math.max(cadre.width / largeurCarte, 0.06),
            hauteurTiroir: cadre.height,
        };
    }

    /* Quelle face voit-on ?
       ⚠️ Piège rencontré : on animait aussi l'opacité de la carte. Or une
       opacité sur un élément 3D l'« aplatit » : la carte perdait sa
       profondeur et le recto s'affichait des deux côtés. On n'anime donc
       JAMAIS l'opacité de .carte (seulement sa transformation).
       Par sécurité, on vérifie en plus nous-mêmes, à chaque image :
       dans la matrice 3D de la carte, la case n° 10 (m33) est la
       composante « vers l'écran » de la carte. Négative = on voit le dos. */
    function suivreLesFaces(carte, animation) {
        function verifier() {
            const matrice = getComputedStyle(carte).transform;
            let dos = false;
            if (matrice.indexOf("matrix3d(") === 0) {
                const valeurs = matrice.slice(9, -1).split(",").map(Number);
                dos = valeurs[10] < 0;
            }
            carte.classList.toggle("carte--montre-dos", dos);
            if (animation.playState === "running" || animation.playState === "pending") {
                requestAnimationFrame(verifier);
            }
        }
        requestAnimationFrame(verifier);
        animation.finished.then(verifier).catch(function () {});
    }

    function montrer(jour, faceTiroir, premiereFois) {
        return new Promise(function (resoudre) {
            const contenu = contenuDuJour(jour) || { type: "mot", titre: "Bientôt…", texte: "Cette case attend encore son secret." };

            voile.innerHTML = "";
            voile.hidden = false;
            const carte = fabriquer(jour, contenu, premiereFois);
            carte.style.visibility = "hidden";
            voile.appendChild(carte);

            // Mesures, carte posée au centre et pas encore transformée.
            const cadre = carte.getBoundingClientRect();
            const centre = { x: cadre.left + cadre.width / 2, y: cadre.top + cadre.height / 2 };
            const ecart = ecartAvec(faceTiroir, centre, cadre.width);

            brancherBon(carte, jour, contenu);
            brancherGrattage(carte, jour);


            const depart = transformation(ecart.dx, ecart.dy, ecart.echelle * 0.9, 0, 180);
            const sortie = transformation(ecart.dx, ecart.dy - Math.max(46, ecart.hauteurTiroir * 1.3), ecart.echelle * 1.5, -24, 180);
            const presque = transformation(0, 0, 1.03, 0, -7);
            const arrivee = transformation(0, 0, 1, 0, 0);

            const duree = MOUVEMENT_REDUIT ? 1 : (premiereFois ? 1550 : 1150);
            carte.style.visibility = "";
            requestAnimationFrame(function () {
                voile.classList.add("voile--actif");
            });

            const envol = carte.animate([
                { transform: depart, offset: 0 },
                { transform: depart, offset: 0.06, easing: "cubic-bezier(.3,.7,.4,1)" },
                { transform: sortie, offset: 0.3, easing: "cubic-bezier(.55,0,.2,1)" },
                { transform: presque, offset: 0.84, easing: "ease-out" },
                { transform: arrivee, offset: 1 },
            ], { duration: duree, fill: "both" });
            carte.classList.add("carte--montre-dos");     // elle sort du tiroir de dos

            // le coloriage ne se calcule qu'une fois la carte posée (sinon l'envol saccade)
            const coloriage = carte.querySelector(".coloriage");
            if (coloriage) {
                COLORIAGE.installer(coloriage, contenu, jour, envol.finished.catch(function () {}));
            }
            suivreLesFaces(carte, envol);

            // Le moment où la carte « se pose » : paillettes et carillon.
            setTimeout(function () {
                DECOR.eclater(centre.x, centre.y, premiereFois ? 80 : 30, premiereFois ? 1 : 0.6);
                if (contenu.pluie === "oursons") DECOR.pluieOursons(premiereFois ? 70 : 35);
                SONS.carillon();
            }, duree * 0.8);

            let enFermeture = false;

            async function fermer() {
                if (enFermeture) return;
                enFermeture = true;
                document.removeEventListener("keydown", surTouche);
                await envol.finished.catch(function () {});

                const retour = ecartAvec(faceTiroir, centre, cadre.width);
                voile.classList.remove("voile--actif");
                const rangement = carte.animate([
                    { transform: arrivee },
                    { transform: transformation(0, -18, 1.03, 0, 0), offset: 0.15 },
                    { transform: transformation(retour.dx, retour.dy - 40, retour.echelle * 1.3, -18, 180), offset: 0.78 },
                    { transform: transformation(retour.dx, retour.dy, retour.echelle * 0.85, 0, 180) },
                ], { duration: MOUVEMENT_REDUIT ? 1 : 850, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
                suivreLesFaces(carte, rangement);
                await rangement.finished;

                voile.hidden = true;
                voile.innerHTML = "";
                resoudre();
            }

            function surTouche(evenement) {
                if (evenement.key === "Escape") fermer();
            }
            document.addEventListener("keydown", surTouche);

            carte.querySelector(".carte__croix").addEventListener("click", fermer);
            carte.querySelector(".carte__refermer").addEventListener("click", fermer);
            voile.onclick = function (evenement) {
                if (evenement.target === voile) fermer();
            };

        });
    }

    return { montrer: montrer };

})();
