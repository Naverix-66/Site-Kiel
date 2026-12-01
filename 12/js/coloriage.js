/* ============================================================
   COLORIAGE MAGIQUE — un petit jeu dans une carte
   ============================================================
   Une photo est découpée en ~25 zones irrégulières (comme un vitrail).
   Chaque zone porte un numéro, chaque numéro une couleur. On choisit
   une couleur, on touche les zones qui portent son numéro. Quand tout
   est colorié, la vraie photo apparaît.

   Les trois idées techniques :
   1. LES ZONES : on pose ~25 « graines » sur une grille légèrement
      dérangée ; chaque pixel appartient à la graine la plus proche.
      C'est un diagramme de Voronoï : des formes irrégulières, mais
      jamais trop petites pour un doigt.
   2. LES COULEURS : on mesure la couleur moyenne de chaque zone DANS LA
      PHOTO, puis on regroupe ces couleurs en 5 familles (algorithme des
      « k-moyennes »). La palette vient donc de la photo : le coloriage
      fini ressemble déjà à vous deux, avant même le dévoilement.
   3. LE DESSIN : tout se passe dans un <canvas>. On garde, pour chaque
      pixel, le numéro de sa zone : colorier une zone = repeindre ses
      pixels.
   ============================================================ */

const COLORIAGE = (function () {

    const NOMBRE_COULEURS = 5;
    const GRAINES_PAR_COTE = 5;          // 5 × 5 = 25 zones : rapide sur téléphone

    // Un hasard « reproductible » : le même dessin à chaque visite.
    function hasardFixe(graine) {
        let etat = graine;
        return function () {
            etat = (etat * 9301 + 49297) % 233280;
            return etat / 233280;
        };
    }

    // Les k-moyennes : on part de K couleurs, on range chaque zone avec
    // la couleur la plus proche, on recalcule les moyennes, on recommence.
    function kMoyennes(couleurs, k) {
        const tri = couleurs.slice().sort(function (a, b) {
            return (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]);
        });
        // départ : des couleurs réparties du plus sombre au plus clair
        let centres = [];
        for (let i = 0; i < k; i++) {
            centres.push(tri[Math.floor((i + 0.5) * tri.length / k)].slice());
        }
        let groupes = [];
        for (let tour = 0; tour < 12; tour++) {
            groupes = couleurs.map(function (c) {
                let meilleur = 0;
                let distanceMin = Infinity;
                centres.forEach(function (centre, i) {
                    const d = (c[0] - centre[0]) ** 2 + (c[1] - centre[1]) ** 2 + (c[2] - centre[2]) ** 2;
                    if (d < distanceMin) {
                        distanceMin = d;
                        meilleur = i;
                    }
                });
                return meilleur;
            });
            centres = centres.map(function (ancien, i) {
                const membres = couleurs.filter(function (c, j) { return groupes[j] === i; });
                if (!membres.length) return ancien;
                return [0, 1, 2].map(function (canal) {
                    return membres.reduce(function (somme, c) { return somme + c[canal]; }, 0) / membres.length;
                });
            });
        }
        return { centres: centres, groupes: groupes };
    }

    // Une couleur un peu plus vive et plus claire que la moyenne brute
    // (une moyenne de photo est toujours un peu terne).
    function embellir(c) {
        const moyenne = (c[0] + c[1] + c[2]) / 3;
        return c.map(function (v) {
            const sature = moyenne + (v - moyenne) * 1.35;
            return Math.max(0, Math.min(255, Math.round(sature * 0.9 + 255 * 0.1)));
        });
    }

    function installer(zone, contenu, jour, quandFini) {
        const toile = zone.querySelector(".coloriage__toile");
        const palette = zone.querySelector(".coloriage__palette");
        const progression = zone.querySelector(".coloriage__progression");
        const p = toile.getContext("2d");

        const image = new Image();
        image.onload = function () {
            if (ETAT.estRevelee(jour)) {
                afficherPhoto(1);
                zone.classList.add("coloriage--fini");
                return;
            }
            preparer();
        };
        image.onerror = function () {
            zone.classList.add("coloriage--sans-photo");
        };
        image.src = contenu.image;

        let taille, n, zoneDuPixel, bord, couleurs, numeros, centresZones, coloriees, pixels, choix = null, reste;

        // dessine la photo recadrée en carré dans un contexte donné
        function dessinerPhoto(contexte, cote) {
            const c = Math.min(image.naturalWidth, image.naturalHeight);
            contexte.drawImage(image, (image.naturalWidth - c) / 2, (image.naturalHeight - c) / 2, c, c, 0, 0, cote, cote);
        }

        function afficherPhoto(opacite) {
            const cote = toile.width || preparerTaille();
            p.globalAlpha = opacite;
            dessinerPhoto(p, cote);
            p.globalAlpha = 1;
        }

        function preparerTaille() {
            taille = toile.offsetWidth || 280;
            const densite = Math.min(window.devicePixelRatio || 1, 2);
            n = Math.round(taille * densite);
            toile.width = n;
            toile.height = n;
            return n;
        }

        function preparer() {
            preparerTaille();

            // 1. les graines, sur une grille dérangée
            const hasard = hasardFixe(1000 + jour);
            const graines = [];
            for (let ligne = 0; ligne < GRAINES_PAR_COTE; ligne++) {
                for (let colonne = 0; colonne < GRAINES_PAR_COTE; colonne++) {
                    graines.push([
                        ((colonne + 0.5 + (hasard() - 0.5) * 0.75) / GRAINES_PAR_COTE) * n,
                        ((ligne + 0.5 + (hasard() - 0.5) * 0.75) / GRAINES_PAR_COTE) * n,
                    ]);
                }
            }

            // 2. à quelle zone appartient chaque pixel ? (la graine la plus proche)
            zoneDuPixel = new Uint8Array(n * n);
            const sommes = graines.map(function () { return [0, 0, 0]; });
            for (let y = 0; y < n; y++) {
                for (let x = 0; x < n; x++) {
                    let meilleur = 0;
                    let distanceMin = Infinity;
                    for (let i = 0; i < graines.length; i++) {
                        const dx = x - graines[i][0];
                        const dy = y - graines[i][1];
                        const d = dx * dx + dy * dy;
                        if (d < distanceMin) {
                            distanceMin = d;
                            meilleur = i;
                        }
                    }
                    zoneDuPixel[y * n + x] = meilleur;
                    sommes[meilleur][0] += x;
                    sommes[meilleur][1] += y;
                    sommes[meilleur][2]++;
                }
            }
            centresZones = sommes.map(function (s) { return [s[0] / s[2], s[1] / s[2]]; });

            // les bords : un pixel dont un voisin est dans une autre zone
            bord = new Uint8Array(n * n);
            const epaisseur = Math.max(1, Math.round(n / 260));
            for (let y = 0; y < n; y++) {
                for (let x = 0; x < n; x++) {
                    const z = zoneDuPixel[y * n + x];
                    if ((x + epaisseur < n && zoneDuPixel[y * n + x + epaisseur] !== z) ||
                        (y + epaisseur < n && zoneDuPixel[(y + epaisseur) * n + x] !== z)) {
                        bord[y * n + x] = 1;
                    }
                }
            }

            // 3. la couleur moyenne de chaque zone dans la photo
            const petite = document.createElement("canvas");
            petite.width = 96;
            petite.height = 96;
            const pp = petite.getContext("2d");
            dessinerPhoto(pp, 96);
            const echantillon = pp.getImageData(0, 0, 96, 96).data;
            const moyennes = graines.map(function () { return [0, 0, 0, 0]; });
            for (let y = 0; y < 96; y++) {
                for (let x = 0; x < 96; x++) {
                    const z = zoneDuPixel[Math.floor(y * n / 96) * n + Math.floor(x * n / 96)];
                    const i = (y * 96 + x) * 4;
                    moyennes[z][0] += echantillon[i];
                    moyennes[z][1] += echantillon[i + 1];
                    moyennes[z][2] += echantillon[i + 2];
                    moyennes[z][3]++;
                }
            }
            const couleursZones = moyennes.map(function (m) { return [m[0] / m[3], m[1] / m[3], m[2] / m[3]]; });

            // 4. cinq familles de couleurs → la palette et les numéros
            const resultat = kMoyennes(couleursZones, NOMBRE_COULEURS);
            couleurs = resultat.centres.map(embellir);
            numeros = resultat.groupes;          // zone → indice de couleur
            coloriees = new Array(graines.length).fill(false);
            reste = graines.length;

            // 5. le dessin de départ : papier crème + traits
            pixels = p.createImageData(n, n);
            for (let i = 0; i < n * n; i++) {
                const j = i * 4;
                if (bord[i]) {
                    pixels.data[j] = 150; pixels.data[j + 1] = 118; pixels.data[j + 2] = 110;
                } else {
                    pixels.data[j] = 255; pixels.data[j + 1] = 250; pixels.data[j + 2] = 244;
                }
                pixels.data[j + 3] = 255;
            }

            construirePalette();
            dessiner();
            toile.addEventListener("click", toucher);
        }

        function construirePalette() {
            palette.innerHTML = "";
            couleurs.forEach(function (c, i) {
                // une couleur absente de toutes les zones ne sert à rien
                if (numeros.indexOf(i) === -1) return;
                const bouton = document.createElement("button");
                bouton.type = "button";
                bouton.className = "coloriage__couleur";
                bouton.style.background = "rgb(" + c.join(",") + ")";
                bouton.textContent = String(i + 1);
                // texte blanc sur les couleurs sombres
                if (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 < 140) bouton.classList.add("coloriage__couleur--sombre");
                bouton.setAttribute("aria-label", "Couleur " + (i + 1));
                bouton.addEventListener("click", function () {
                    choix = i;
                    Array.from(palette.children).forEach(function (b) { b.classList.remove("coloriage__couleur--choisie"); });
                    bouton.classList.add("coloriage__couleur--choisie");
                    dessiner();
                });
                palette.appendChild(bouton);
            });
        }

        function dessiner() {
            p.putImageData(pixels, 0, 0);
            const police = Math.max(11, taille / 20) * (n / taille);
            p.textAlign = "center";
            p.textBaseline = "middle";
            centresZones.forEach(function (centre, z) {
                if (coloriees[z]) return;
                const actif = choix === numeros[z];
                p.font = (actif ? "700 " : "500 ") + Math.round(actif ? police * 1.25 : police) + "px Jost, sans-serif";
                p.fillStyle = actif ? "#C26F84" : "rgba(110, 82, 74, 0.75)";
                p.fillText(String(numeros[z] + 1), centre[0], centre[1]);
            });
            progression.textContent = (coloriees.length - reste) + " / " + coloriees.length;
        }

        function toucher(evenement) {
            if (!reste) return;
            const cadre = toile.getBoundingClientRect();
            const x = Math.floor((evenement.clientX - cadre.left) / cadre.width * n);
            const y = Math.floor((evenement.clientY - cadre.top) / cadre.height * n);
            if (x < 0 || y < 0 || x >= n || y >= n) return;
            const z = zoneDuPixel[y * n + x];
            if (coloriees[z]) return;

            if (choix === null) {
                palette.classList.remove("secoue");
                void palette.offsetWidth;
                palette.classList.add("secoue");
                return;
            }
            if (numeros[z] !== choix) {
                SONS.verrou();
                toile.classList.remove("secoue");
                void toile.offsetWidth;
                toile.classList.add("secoue");
                return;
            }

            // la bonne couleur : on repeint la zone
            const c = couleurs[choix];
            for (let i = 0; i < n * n; i++) {
                if (zoneDuPixel[i] === z && !bord[i]) {
                    const j = i * 4;
                    pixels.data[j] = c[0];
                    pixels.data[j + 1] = c[1];
                    pixels.data[j + 2] = c[2];
                }
            }
            coloriees[z] = true;
            reste--;
            SONS.gratte();
            dessiner();

            if (!reste) {
                terminer();
            }
        }

        // tout est colorié : la vraie photo apparaît en fondu
        function terminer() {
            const debut = performance.now();
            const duree = MOUVEMENT_REDUIT ? 1 : 1800;
            function fondu(maintenantMs) {
                const t = Math.min(1, (maintenantMs - debut) / duree);
                p.putImageData(pixels, 0, 0);
                afficherPhoto(t * t * (3 - 2 * t));
                if (t < 1) {
                    requestAnimationFrame(fondu);
                } else {
                    ETAT.reveler(jour);
                    zone.classList.add("coloriage--fini");
                    DECOR.eclaterSur(toile, 70, 0.9);
                    SONS.carillon();
                    if (quandFini) quandFini();
                }
            }
            requestAnimationFrame(fondu);
        }
    }

    return { installer: installer };

})();
