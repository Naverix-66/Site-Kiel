/* ============================================================
   COLORIAGE MAGIQUE — un petit jeu dans une carte
   ============================================================
   Une vraie page de cahier de coloriage, fabriquée à partir d'une
   photo :
   - au départ, la photo est dessinée AU CRAYON (ses contours) : on la
     reconnaît déjà, sans ses couleurs ;
   - elle est découpée en ~60 zones qui SUIVENT LES FORMES de la photo ;
   - chaque zone a un numéro, chaque numéro une couleur ;
   - on choisit une couleur et on PEINT EN GLISSANT LE DOIGT : toutes les
     zones du bon numéro sous le doigt se remplissent ; une zone coloriée
     garde les détails de la photo (ombres, visages) dans sa couleur ;
   - à la fin, la vraie photo apparaît en fondu.

   Les quatre idées techniques :
   1. LE CRAYON : un filtre de Sobel mesure, en chaque pixel, à quel point
      la luminosité change brusquement. Là où elle change beaucoup, il y a
      un contour : on y met un trait de crayon.
   2. LES ZONES : l'algorithme SLIC (« superpixels »). On pose des centres
      sur une grille, puis on range chaque pixel avec le centre le plus
      proche À LA FOIS en position et en couleur, et on recommence. Les
      zones finissent par épouser les formes de la photo.
   3. LES COULEURS : la couleur moyenne de chaque zone, regroupée en
      6 familles (algorithme des « k-moyennes ») : la palette vient de la
      photo.
   4. LE DESSIN : tout se passe dans un <canvas>. On garde pour chaque
      pixel le numéro de sa zone : colorier une zone = repeindre ses pixels.
   ============================================================ */

const COLORIAGE = (function () {

    const NOMBRE_COULEURS = 6;
    const ZONES_PAR_DEFAUT = 60;

    const PAPIER = [255, 250, 244];
    const CRAYON = [112, 90, 86];
    const TRAIT_DE_ZONE = [214, 186, 180];


    /* ------------------------------------------------------------
       Outils de calcul
       ------------------------------------------------------------ */
    function luminance(r, g, b) {
        return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    }

    function borner(v) {
        return v < 0 ? 0 : v > 255 ? 255 : v;
    }

    function lisser(t, a, b) {
        const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
        return x * x * (3 - 2 * x);
    }

    // Les k-moyennes : on part de K couleurs, on range chaque zone avec la
    // couleur la plus proche, on recalcule les moyennes, on recommence.
    // (« poids » : une grande zone compte plus qu'une petite.)
    function kMoyennes(couleurs, poids, k) {
        const ordre = couleurs.map(function (c, i) { return i; }).sort(function (a, b) {
            return luminance(couleurs[a][0], couleurs[a][1], couleurs[a][2]) - luminance(couleurs[b][0], couleurs[b][1], couleurs[b][2]);
        });
        let centres = [];
        for (let i = 0; i < k; i++) {
            centres.push(couleurs[ordre[Math.floor((i + 0.5) * ordre.length / k)]].slice());
        }
        let groupes = [];
        for (let tour = 0; tour < 15; tour++) {
            groupes = couleurs.map(function (c) {
                let meilleur = 0;
                let distanceMin = Infinity;
                for (let i = 0; i < k; i++) {
                    const d = (c[0] - centres[i][0]) ** 2 + (c[1] - centres[i][1]) ** 2 + (c[2] - centres[i][2]) ** 2;
                    if (d < distanceMin) {
                        distanceMin = d;
                        meilleur = i;
                    }
                }
                return meilleur;
            });
            centres = centres.map(function (ancien, i) {
                const somme = [0, 0, 0];
                let total = 0;
                couleurs.forEach(function (c, j) {
                    if (groupes[j] !== i) return;
                    somme[0] += c[0] * poids[j];
                    somme[1] += c[1] * poids[j];
                    somme[2] += c[2] * poids[j];
                    total += poids[j];
                });
                return total ? somme.map(function (v) { return v / total; }) : ancien;
            });
        }
        return { centres: centres, groupes: groupes };
    }

    // Une moyenne de photo est toujours un peu terne : on avive.
    function aviver(c) {
        const m = (c[0] + c[1] + c[2]) / 3;
        return c.map(function (v) {
            return Math.round(borner((m + (v - m) * 1.4) * 0.92 + 255 * 0.08));
        });
    }


    /* ------------------------------------------------------------
       SLIC : découper l'image en zones qui suivent ses formes
       ------------------------------------------------------------
       px : les pixels (r, g, b, a…) d'une image de L × L
       Renvoie l'étiquette (le numéro de zone) de chaque pixel.
       ------------------------------------------------------------ */
    function superpixels(px, L, nombreVoulu) {
        const S = Math.max(8, Math.round(Math.sqrt((L * L) / nombreVoulu)));
        const compacite = 28;        // plus grand = zones plus rondes, moins collées aux contours
        const centres = [];
        for (let y = S / 2; y < L; y += S) {
            for (let x = S / 2; x < L; x += S) {
                const i = (Math.floor(y) * L + Math.floor(x)) * 4;
                centres.push([x, y, px[i], px[i + 1], px[i + 2]]);
            }
        }
        const etiquette = new Int32Array(L * L).fill(-1);
        const distance = new Float32Array(L * L);
        const facteur = (compacite * compacite) / (S * S);

        for (let tour = 0; tour < 8; tour++) {
            distance.fill(Infinity);
            centres.forEach(function (c, k) {
                const x0 = Math.max(0, Math.floor(c[0] - S));
                const x1 = Math.min(L, Math.ceil(c[0] + S));
                const y0 = Math.max(0, Math.floor(c[1] - S));
                const y1 = Math.min(L, Math.ceil(c[1] + S));
                for (let y = y0; y < y1; y++) {
                    for (let x = x0; x < x1; x++) {
                        const p = y * L + x;
                        const i = p * 4;
                        const dc = (px[i] - c[2]) ** 2 + (px[i + 1] - c[3]) ** 2 + (px[i + 2] - c[4]) ** 2;
                        const ds = (x - c[0]) ** 2 + (y - c[1]) ** 2;
                        const d = dc + ds * facteur;
                        if (d < distance[p]) {
                            distance[p] = d;
                            etiquette[p] = k;
                        }
                    }
                }
            });
            // nouveaux centres = moyenne de leurs pixels
            const sommes = centres.map(function () { return [0, 0, 0, 0, 0, 0]; });
            for (let p = 0; p < L * L; p++) {
                const s = sommes[etiquette[p]];
                const i = p * 4;
                s[0] += p % L;
                s[1] += Math.floor(p / L);
                s[2] += px[i];
                s[3] += px[i + 1];
                s[4] += px[i + 2];
                s[5]++;
            }
            sommes.forEach(function (s, k) {
                if (s[5]) centres[k] = [s[0] / s[5], s[1] / s[5], s[2] / s[5], s[3] / s[5], s[4] / s[5]];
            });
        }

        // Connexité : une zone doit être d'un seul morceau, et pas minuscule.
        // On parcourt chaque morceau ; s'il est trop petit, on le fond dans
        // son voisin.
        const finale = new Int32Array(L * L).fill(-1);
        const tailleMin = Math.floor((S * S) / 3);
        const file = new Int32Array(L * L);
        let suivante = 0;
        for (let depart = 0; depart < L * L; depart++) {
            if (finale[depart] !== -1) continue;
            const ancienne = etiquette[depart];
            let voisine = -1;
            let debut = 0;
            let fin = 0;
            file[fin++] = depart;
            finale[depart] = suivante;
            while (debut < fin) {
                const p = file[debut++];
                const x = p % L;
                const y = (p - x) / L;
                const voisins = [x > 0 ? p - 1 : -1, x < L - 1 ? p + 1 : -1, y > 0 ? p - L : -1, y < L - 1 ? p + L : -1];
                for (let v = 0; v < 4; v++) {
                    const q = voisins[v];
                    if (q < 0) continue;
                    if (finale[q] === -1 && etiquette[q] === ancienne) {
                        finale[q] = suivante;
                        file[fin++] = q;
                    } else if (finale[q] !== -1 && finale[q] !== suivante) {
                        voisine = finale[q];
                    }
                }
            }
            if (fin < tailleMin && voisine !== -1) {
                for (let j = 0; j < fin; j++) finale[file[j]] = voisine;
            } else {
                suivante++;
            }
        }

        // renuméroter 0, 1, 2… sans trous
        const nouveau = new Map();
        for (let p = 0; p < L * L; p++) {
            if (!nouveau.has(finale[p])) nouveau.set(finale[p], nouveau.size);
            finale[p] = nouveau.get(finale[p]);
        }
        return { etiquette: finale, nombre: nouveau.size };
    }


    /* ------------------------------------------------------------
       Le jeu
       ------------------------------------------------------------ */
    function installer(zone, contenu, jour, quandPret) {
        const toile = zone.querySelector(".coloriage__toile");
        const palette = zone.querySelector(".coloriage__palette");
        const progression = zone.querySelector(".coloriage__progression");
        const p = toile.getContext("2d", { willReadFrequently: true });

        const image = new Image();
        const imageChargee = new Promise(function (resoudre, rejeter) {
            image.onload = resoudre;
            image.onerror = rejeter;
        });
        // image venue de GitHub : on l'annonce « anonyme », sinon le navigateur
        // nous interdit de lire ses pixels (et le coloriage ne peut pas se calculer)
        image.crossOrigin = "anonymous";
        image.src = contenu.image;

        // On calcule APRÈS l'envol de la carte : le calcul prend un dixième
        // de seconde, et il ferait saccader l'animation.
        Promise.all([imageChargee, quandPret || Promise.resolve()]).then(function () {
            if (ETAT.estRevelee(jour)) {
                dimensionner();
                dessinerPhoto(p, n);
                zone.classList.add("coloriage--fini");
            } else {
                preparer();
            }
            zone.classList.add("coloriage--pret");
        }, function () {
            zone.classList.add("coloriage--sans-photo");
        });

        let taille, f, L, n;
        let zoneDuPixel, bordure, numeros, couleurs, positions, coloriees, pixelsDeZone, debutsDeZone;
        let lum, photoN, lumZone, image0, restantes, choix = null, aRedessiner = false;

        function dessinerPhoto(contexte, cote) {
            const c = Math.min(image.naturalWidth, image.naturalHeight);
            contexte.drawImage(image, (image.naturalWidth - c) / 2, (image.naturalHeight - c) / 2, c, c, 0, 0, cote, cote);
        }

        function dimensionner() {
            taille = Math.min(340, toile.offsetWidth || 280);
            f = (window.devicePixelRatio || 1) >= 1.5 ? 2 : 1;     // pixels d'écran par pixel de calcul
            L = Math.round(taille);
            n = L * f;
            toile.width = n;
            toile.height = n;
        }

        function lirePhoto(cote) {
            const c = document.createElement("canvas");
            c.width = cote;
            c.height = cote;
            const pc = c.getContext("2d", { willReadFrequently: true });
            dessinerPhoto(pc, cote);
            return pc.getImageData(0, 0, cote, cote).data;
        }

        function preparer() {
            dimensionner();

            // --- 1. les zones (calculées sur l'image à L × L, légèrement floutée) ---
            const petite = lirePhoto(L);
            const floue = new Uint8ClampedArray(petite.length);
            for (let y = 0; y < L; y++) {
                for (let x = 0; x < L; x++) {
                    for (let canal = 0; canal < 3; canal++) {
                        let somme = 0;
                        let nombre = 0;
                        for (let dy = -1; dy <= 1; dy++) {
                            for (let dx = -1; dx <= 1; dx++) {
                                const xx = x + dx;
                                const yy = y + dy;
                                if (xx < 0 || yy < 0 || xx >= L || yy >= L) continue;
                                somme += petite[(yy * L + xx) * 4 + canal];
                                nombre++;
                            }
                        }
                        floue[(y * L + x) * 4 + canal] = somme / nombre;
                    }
                }
            }
            const decoupe = superpixels(floue, L, contenu.zones || ZONES_PAR_DEFAUT);
            const nombre = decoupe.nombre;

            // --- 2. couleur moyenne et taille de chaque zone ---
            const sommes = [];
            for (let z = 0; z < nombre; z++) sommes.push([0, 0, 0, 0]);
            for (let q = 0; q < L * L; q++) {
                const s = sommes[decoupe.etiquette[q]];
                s[0] += petite[q * 4];
                s[1] += petite[q * 4 + 1];
                s[2] += petite[q * 4 + 2];
                s[3]++;
            }
            const moyennes = sommes.map(function (s) { return [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
            const groupes = kMoyennes(moyennes, sommes.map(function (s) { return s[3]; }), NOMBRE_COULEURS);
            couleurs = groupes.centres.map(aviver);
            numeros = groupes.groupes;

            // --- 3. où écrire le numéro : le point le plus « au cœur » de la zone ---
            // (une carte des distances au bord, en deux passages)
            const profondeur = new Float32Array(L * L);
            for (let q = 0; q < L * L; q++) {
                const x = q % L;
                const y = (q - x) / L;
                const z = decoupe.etiquette[q];
                const auBord = x === 0 || y === 0 || x === L - 1 || y === L - 1 ||
                    decoupe.etiquette[q - 1] !== z || decoupe.etiquette[q + 1] !== z ||
                    decoupe.etiquette[q - L] !== z || decoupe.etiquette[q + L] !== z;
                profondeur[q] = auBord ? 0 : 1e9;
            }
            for (let q = 0; q < L * L; q++) {
                const x = q % L;
                if (x > 0) profondeur[q] = Math.min(profondeur[q], profondeur[q - 1] + 1);
                if (q >= L) profondeur[q] = Math.min(profondeur[q], profondeur[q - L] + 1);
            }
            for (let q = L * L - 1; q >= 0; q--) {
                const x = q % L;
                if (x < L - 1) profondeur[q] = Math.min(profondeur[q], profondeur[q + 1] + 1);
                if (q < L * L - L) profondeur[q] = Math.min(profondeur[q], profondeur[q + L] + 1);
            }
            positions = [];
            for (let z = 0; z < nombre; z++) positions.push({ x: 0, y: 0, d: -1 });
            for (let q = 0; q < L * L; q++) {
                const pos = positions[decoupe.etiquette[q]];
                if (profondeur[q] > pos.d) {
                    pos.d = profondeur[q];
                    pos.x = q % L;
                    pos.y = Math.floor(q / L);
                }
            }

            // --- 4. passer à la pleine résolution de l'écran (n × n) ---
            zoneDuPixel = new Int32Array(n * n);
            for (let y = 0; y < n; y++) {
                const ligne = Math.floor(y / f) * L;
                for (let x = 0; x < n; x++) {
                    zoneDuPixel[y * n + x] = decoupe.etiquette[ligne + Math.floor(x / f)];
                }
            }
            bordure = new Uint8Array(n * n);
            for (let y = 0; y < n; y++) {
                for (let x = 0; x < n; x++) {
                    const q = y * n + x;
                    if ((x < n - 1 && zoneDuPixel[q + 1] !== zoneDuPixel[q]) || (y < n - 1 && zoneDuPixel[q + n] !== zoneDuPixel[q])) {
                        bordure[q] = 1;
                    }
                }
            }
            // la liste des pixels de chaque zone (pour la repeindre vite)
            const compte = new Int32Array(nombre + 1);
            for (let q = 0; q < n * n; q++) compte[zoneDuPixel[q] + 1]++;
            for (let z = 0; z < nombre; z++) compte[z + 1] += compte[z];
            debutsDeZone = compte.slice();
            pixelsDeZone = new Int32Array(n * n);
            const curseur = compte.slice();
            for (let q = 0; q < n * n; q++) pixelsDeZone[curseur[zoneDuPixel[q]]++] = q;

            // --- 5. la photo en pleine résolution, sa luminosité, et le crayon ---
            photoN = lirePhoto(n);
            lum = new Float32Array(n * n);
            for (let q = 0; q < n * n; q++) lum[q] = luminance(photoN[q * 4], photoN[q * 4 + 1], photoN[q * 4 + 2]);
            lumZone = new Float32Array(nombre);
            const compteLum = new Int32Array(nombre);
            for (let q = 0; q < n * n; q++) {
                lumZone[zoneDuPixel[q]] += lum[q];
                compteLum[zoneDuPixel[q]]++;
            }
            for (let z = 0; z < nombre; z++) lumZone[z] /= compteLum[z];

            image0 = p.createImageData(n, n);
            const d = image0.data;
            for (let y = 0; y < n; y++) {
                for (let x = 0; x < n; x++) {
                    const q = y * n + x;
                    // Sobel : la variation de luminosité horizontale et verticale
                    let trait = 0;
                    if (x > 0 && y > 0 && x < n - 1 && y < n - 1) {
                        const gx = -lum[q - n - 1] - 2 * lum[q - 1] - lum[q + n - 1] + lum[q - n + 1] + 2 * lum[q + 1] + lum[q + n + 1];
                        const gy = -lum[q - n - 1] - 2 * lum[q - n] - lum[q - n + 1] + lum[q + n - 1] + 2 * lum[q + n] + lum[q + n + 1];
                        trait = lisser(Math.sqrt(gx * gx + gy * gy), 0.12, 0.6) * 0.8;
                    }
                    // un très léger lavis de la photo, pour qu'on la devine mieux
                    const lavis = (1 - lum[q]) * 18;
                    const i = q * 4;
                    for (let c = 0; c < 3; c++) {
                        let v = PAPIER[c] - lavis;
                        v = v + (CRAYON[c] - v) * trait;
                        if (bordure[q]) v = v + (TRAIT_DE_ZONE[c] - v) * 0.85;
                        d[i + c] = v;
                    }
                    d[i + 3] = 255;
                }
            }

            coloriees = new Array(nombre).fill(false);
            restantes = nombre;
            construirePalette();
            choisir(premiereCouleurRestante());
            dessiner();
            brancherDoigt();
        }

        function premiereCouleurRestante() {
            for (let c = 0; c < couleurs.length; c++) {
                if (zonesRestantes(c) > 0) return c;
            }
            return null;
        }

        function zonesRestantes(c) {
            let total = 0;
            for (let z = 0; z < numeros.length; z++) {
                if (numeros[z] === c && !coloriees[z]) total++;
            }
            return total;
        }

        function construirePalette() {
            palette.innerHTML = "";
            couleurs.forEach(function (c, i) {
                if (numeros.indexOf(i) === -1) return;       // couleur inutilisée
                const bouton = document.createElement("button");
                bouton.type = "button";
                bouton.className = "coloriage__couleur";
                bouton.dataset.couleur = i;
                bouton.style.background = "rgb(" + c.join(",") + ")";
                bouton.textContent = String(i + 1);
                if (luminance(c[0], c[1], c[2]) < 0.55) bouton.classList.add("coloriage__couleur--sombre");
                bouton.setAttribute("aria-label", "Couleur " + (i + 1));
                bouton.addEventListener("click", function () {
                    if (zonesRestantes(i) > 0) choisir(i);
                });
                palette.appendChild(bouton);
            });
        }

        function choisir(c) {
            choix = c;
            Array.from(palette.children).forEach(function (b) {
                const i = Number(b.dataset.couleur);
                b.classList.toggle("coloriage__couleur--choisie", i === c);
                b.classList.toggle("coloriage__couleur--finie", zonesRestantes(i) === 0);
            });
            demanderDessin();
        }

        function demanderDessin() {
            if (aRedessiner) return;
            aRedessiner = true;
            requestAnimationFrame(function () {
                aRedessiner = false;
                dessiner();
            });
        }

        function dessiner() {
            p.putImageData(image0, 0, 0);
            p.textAlign = "center";
            p.textBaseline = "middle";
            positions.forEach(function (pos, z) {
                if (coloriees[z]) return;
                const actif = numeros[z] === choix;
                const corps = Math.max(7, Math.min(11, pos.d * 1.1)) * (actif ? 1.18 : 1);
                p.font = (actif ? "600 " : "400 ") + Math.round(corps * f) + "px Jost, sans-serif";
                if (actif) {
                    // une petite pastille sous les numéros de la couleur choisie
                    p.fillStyle = "rgba(255, 250, 244, 0.85)";
                    p.beginPath();
                    p.arc(pos.x * f + f / 2, pos.y * f + f / 2, corps * 0.8 * f, 0, Math.PI * 2);
                    p.fill();
                }
                p.fillStyle = actif ? "#C26F84" : "rgba(120, 92, 86, 0.7)";
                p.fillText(String(numeros[z] + 1), pos.x * f + f / 2, pos.y * f + f / 2 + f * 0.5);
            });
            progression.textContent = (coloriees.length - restantes) + " / " + coloriees.length;
        }

        // Colorier une zone : sa couleur, MAIS avec les détails de la photo
        // (on ajoute l'écart de luminosité de chaque pixel par rapport à la
        // moyenne de la zone, et une pointe de la vraie couleur).
        function colorier(z) {
            const c = couleurs[numeros[z]];
            const d = image0.data;
            for (let k = debutsDeZone[z]; k < debutsDeZone[z + 1]; k++) {
                const q = pixelsDeZone[k];
                const i = q * 4;
                const ecart = (lum[q] - lumZone[z]) * 230;
                for (let canal = 0; canal < 3; canal++) {
                    let v = borner(c[canal] + ecart) * 0.82 + photoN[i + canal] * 0.18;
                    if (bordure[q]) v = v * 0.88;
                    d[i + canal] = v;
                }
            }
            coloriees[z] = true;
            restantes--;
        }

        function brancherDoigt() {
            let dernier = null;
            let parcours = 0;

            function versPixel(evenement) {
                const cadre = toile.getBoundingClientRect();
                return {
                    x: (evenement.clientX - cadre.left) / cadre.width * n,
                    y: (evenement.clientY - cadre.top) / cadre.height * n,
                };
            }

            // peindre en un point : renvoie la zone touchée (ou -1)
            function peindre(point) {
                const x = Math.floor(point.x);
                const y = Math.floor(point.y);
                if (x < 0 || y < 0 || x >= n || y >= n) return -1;
                const z = zoneDuPixel[y * n + x];
                if (!coloriees[z] && numeros[z] === choix) {
                    colorier(z);
                    SONS.gratte();
                    demanderDessin();
                    if (zonesRestantes(choix) === 0) {
                        // couleur terminée : on passe toute seule à la suivante
                        const suivante = premiereCouleurRestante();
                        setTimeout(function () { choisir(suivante); }, 250);
                    }
                    if (!restantes) terminer();
                }
                return z;
            }

            toile.addEventListener("pointerdown", function (evenement) {
                if (!restantes) return;
                toile.setPointerCapture(evenement.pointerId);
                dernier = versPixel(evenement);
                parcours = 0;
                peindre(dernier);
            });
            toile.addEventListener("pointermove", function (evenement) {
                if (!dernier || !restantes) return;
                const point = versPixel(evenement);
                // on peint aussi ENTRE deux positions du doigt, sinon un geste
                // rapide sauterait des petites zones
                const pas = Math.max(1, Math.hypot(point.x - dernier.x, point.y - dernier.y) / (3 * f));
                for (let k = 1; k <= pas; k++) {
                    peindre({ x: dernier.x + (point.x - dernier.x) * k / pas, y: dernier.y + (point.y - dernier.y) * k / pas });
                }
                parcours += Math.hypot(point.x - dernier.x, point.y - dernier.y);
                dernier = point;
            });
            toile.addEventListener("pointerup", function (evenement) {
                if (!dernier) return;
                // un simple toucher sur une zone d'une autre couleur : petite secousse
                if (parcours < 6 * f && restantes) {
                    const point = versPixel(evenement);
                    const x = Math.floor(point.x);
                    const y = Math.floor(point.y);
                    if (x >= 0 && y >= 0 && x < n && y < n) {
                        const z = zoneDuPixel[y * n + x];
                        if (!coloriees[z] && numeros[z] !== choix) {
                            toile.classList.remove("secoue");
                            void toile.offsetWidth;
                            toile.classList.add("secoue");
                        }
                    }
                }
                dernier = null;
            });
            toile.addEventListener("pointercancel", function () {
                dernier = null;
            });
        }

        // Tout est colorié : la vraie photo apparaît en fondu.
        function terminer() {
            const debut = performance.now();
            const duree = MOUVEMENT_REDUIT ? 1 : 1800;
            function fondu(instant) {
                const t = Math.min(1, (instant - debut) / duree);
                p.putImageData(image0, 0, 0);
                p.globalAlpha = t * t * (3 - 2 * t);
                dessinerPhoto(p, n);
                p.globalAlpha = 1;
                if (t < 1) {
                    requestAnimationFrame(fondu);
                } else {
                    ETAT.reveler(jour);
                    zone.classList.add("coloriage--fini");
                    DECOR.eclaterSur(toile, 70, 0.9);
                    SONS.carillon();
                }
            }
            setTimeout(function () { requestAnimationFrame(fondu); }, 300);
        }
    }

    return { installer: installer };

})();
