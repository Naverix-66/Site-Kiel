/* ============================================================
   DÉCOR — la neige, les lumières floues, les paillettes
   ============================================================
   Deux <canvas> :
     #fond        derrière tout : des halos de lumière qui flottent
                  (le flou « bokeh » d'une photo de produit) et la neige
     #paillettes  devant tout : les éclats dorés quand une carte apparaît

   Pourquoi un canvas plutôt que 80 <div> animées ? Parce qu'un canvas,
   c'est UNE seule image redessinée 60 fois par seconde : bien plus
   léger pour un téléphone que 80 éléments que le navigateur doit
   suivre un par un.
   ============================================================ */

const DECOR = (function () {

    // #fond est facultatif : en décembre 3D, la neige est dans la scène.
    const fond = document.getElementById("fond");
    const pinceauFond = fond ? fond.getContext("2d") : null;
    const paillettes = document.getElementById("paillettes");
    const pinceauPaillettes = paillettes.getContext("2d");

    let largeur = 0;
    let hauteur = 0;
    let densite = 1;

    const halos = [];
    const flocons = [];
    const eclats = [];

    // Un halo flou coûte cher à dessiner (dégradé radial). On le dessine
    // donc UNE fois dans un petit canvas caché (un « sprite »), puis on
    // recopie ce sprite à chaque image : beaucoup plus rapide.
    function spriteHalo(couleur) {
        const taille = 128;
        const sprite = document.createElement("canvas");
        sprite.width = taille;
        sprite.height = taille;
        const p = sprite.getContext("2d");
        const degrade = p.createRadialGradient(taille / 2, taille / 2, 0, taille / 2, taille / 2, taille / 2);
        degrade.addColorStop(0, couleur);
        degrade.addColorStop(0.55, couleur.replace("1)", "0.35)"));
        degrade.addColorStop(1, couleur.replace("1)", "0)"));
        p.fillStyle = degrade;
        p.fillRect(0, 0, taille, taille);
        return sprite;
    }

    const SPRITES = [
        spriteHalo("rgba(255, 214, 150, 1)"),   // or chaud
        spriteHalo("rgba(242, 170, 190, 1)"),   // rose
        spriteHalo("rgba(255, 238, 220, 1)"),   // crème
    ];

    function hasard(min, max) {
        return min + Math.random() * (max - min);
    }

    function redimensionner() {
        densite = Math.min(window.devicePixelRatio || 1, 2);
        largeur = window.innerWidth;
        hauteur = window.innerHeight;
        [fond, paillettes].filter(Boolean).forEach(function (canvas) {
            canvas.width = Math.round(largeur * densite);
            canvas.height = Math.round(hauteur * densite);
            canvas.style.width = largeur + "px";
            canvas.style.height = hauteur + "px";
        });
        if (pinceauFond) pinceauFond.setTransform(densite, 0, 0, densite, 0, 0);
        pinceauPaillettes.setTransform(densite, 0, 0, densite, 0, 0);
    }

    function peupler() {
        halos.length = 0;
        flocons.length = 0;
        const nombreHalos = 14;
        for (let i = 0; i < nombreHalos; i++) {
            halos.push({
                x: Math.random() * largeur,
                y: Math.random() * hauteur,
                rayon: hasard(30, 110),
                sprite: SPRITES[i % SPRITES.length],
                opacite: hasard(0.05, 0.16),
                vx: hasard(-5, 5),
                vy: hasard(-4, 2),
                phase: Math.random() * Math.PI * 2,
            });
        }
        const nombreFlocons = MOUVEMENT_REDUIT ? 25 : Math.round(Math.min(90, largeur / 5));
        for (let i = 0; i < nombreFlocons; i++) {
            flocons.push(nouveauFlocon(true));
        }
    }

    function nouveauFlocon(nImporteOu) {
        const profondeur = Math.random();          // 0 = loin, 1 = près
        return {
            x: Math.random() * largeur,
            y: nImporteOu ? Math.random() * hauteur : -10,
            rayon: 0.6 + profondeur * 1.9,
            vitesse: (MOUVEMENT_REDUIT ? 6 : 14) + profondeur * 30,
            opacite: 0.25 + profondeur * 0.55,
            balancement: hasard(8, 22),
            phase: Math.random() * Math.PI * 2,
        };
    }

    /* ------------------------------------------------------------
       ÉCLATS : la gerbe de paillettes
       ------------------------------------------------------------ */
    const COULEURS_ECLATS = ["#F6E3B4", "#D8B06A", "#FFFFFF", "#F2B7C4", "#FBE3E8"];

    function eclater(x, y, nombre, force) {
        if (MOUVEMENT_REDUIT) {
            nombre = Math.round(nombre / 3);
        }
        const puissance = force || 1;
        for (let i = 0; i < nombre; i++) {
            const angle = Math.random() * Math.PI * 2;
            const vitesse = hasard(120, 420) * puissance;
            eclats.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * vitesse,
                vy: Math.sin(angle) * vitesse - 120 * puissance,
                vie: 0,
                duree: hasard(0.9, 1.8),
                taille: hasard(2, 5.5),
                rotation: Math.random() * Math.PI,
                vitesseRotation: hasard(-8, 8),
                couleur: COULEURS_ECLATS[i % COULEURS_ECLATS.length],
                forme: Math.random() < 0.6 ? "losange" : "rond",
            });
        }
    }

    /* ------------------------------------------------------------
       LA PLUIE D'OURSONS (« pluie": "oursons" sur une case)
       ------------------------------------------------------------
       Un ourson en gélatine = des ronds et des ovales (tête, oreilles,
       ventre, pattes) dessinés une seule fois par couleur dans un petit
       canvas, puis recopiés en tournant pendant qu'ils tombent.
       ------------------------------------------------------------ */
    const COULEURS_OURSONS = [
        [232, 52, 60], [255, 140, 30], [255, 205, 40], [90, 190, 70], [250, 245, 235], [200, 40, 120],
    ];
    const spritesOursons = COULEURS_OURSONS.map(function (c) {
        const s = document.createElement("canvas");
        s.width = 64;
        s.height = 80;
        const p = s.getContext("2d");
        const plein = "rgba(" + c.join(",") + ",0.88)";
        const sombre = "rgba(" + c.map(function (v) { return Math.round(v * 0.72); }).join(",") + ",0.9)";
        function rond(x, y, rx, ry) {
            p.beginPath();
            p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
            p.fill();
        }
        // une ombre plus foncée sur le bord, puis le corps translucide
        [[sombre, 0], [plein, -1.6]].forEach(function (couche) {
            p.fillStyle = couche[0];
            const d = couche[1];
            rond(18, 12, 7 + d, 7 + d);            // oreilles
            rond(46, 12, 7 + d, 7 + d);
            rond(32, 24, 16 + d, 14 + d);          // tête
            rond(32, 52, 17 + d, 19 + d);          // ventre
            rond(14, 44, 7 + d, 9 + d);            // bras
            rond(50, 44, 7 + d, 9 + d);
            rond(20, 70, 9 + d, 8 + d);            // pieds
            rond(44, 70, 9 + d, 8 + d);
        });
        // le reflet de la gélatine
        p.fillStyle = "rgba(255,255,255,0.55)";
        rond(25, 19, 4, 3);
        rond(25, 45, 3.5, 7);
        // le petit museau
        p.fillStyle = "rgba(255,255,255,0.25)";
        rond(32, 29, 6, 4);
        return s;
    });
    const oursons = [];

    function pluieOursons(nombre) {
        if (MOUVEMENT_REDUIT) nombre = Math.round(nombre / 3);
        for (let i = 0; i < nombre; i++) {
            oursons.push({
                x: Math.random() * largeur,
                y: -60 - Math.random() * hauteur * 0.9,      // ils n'arrivent pas tous en même temps
                vx: hasard(-30, 30),
                vy: hasard(60, 160),
                rotation: Math.random() * Math.PI * 2,
                vitesseRotation: hasard(-3, 3),
                taille: hasard(0.45, 0.8),
                sprite: spritesOursons[i % spritesOursons.length],
                rebonds: 0,
                vie: 0,
            });
        }
    }

    function dessinerOursons(dt) {
        for (let i = oursons.length - 1; i >= 0; i--) {
            const o = oursons[i];
            o.vie += dt;
            o.vy += 520 * dt;                      // la gravité
            o.x += o.vx * dt;
            o.y += o.vy * dt;
            o.rotation += o.vitesseRotation * dt;
            // un petit rebond « gélatine » sur le bas de l'écran
            if (o.y > hauteur - 20 && o.vy > 0 && o.rebonds < 2) {
                o.y = hauteur - 20;
                o.vy *= -0.38;
                o.vx *= 0.7;
                o.vitesseRotation *= 0.5;
                o.rebonds++;
            }
            const opacite = o.vie > 4.5 ? Math.max(0, 1 - (o.vie - 4.5) / 0.8) : 1;
            if (opacite <= 0 || o.y > hauteur + 80) {
                oursons.splice(i, 1);
                continue;
            }
            pinceauPaillettes.save();
            pinceauPaillettes.globalAlpha = opacite;
            pinceauPaillettes.translate(o.x, o.y);
            pinceauPaillettes.rotate(o.rotation);
            pinceauPaillettes.scale(o.taille, o.taille);
            pinceauPaillettes.drawImage(o.sprite, -32, -40);
            pinceauPaillettes.restore();
        }
    }


    /* ------------------------------------------------------------
       LA BOUCLE D'ANIMATION
       ------------------------------------------------------------ */
    let derniereImage = 0;

    function boucle(temps) {
        const dt = Math.min((temps - derniereImage) / 1000, 0.05);   // en secondes, plafonné
        derniereImage = temps;

        // --- le fond ---
        if (pinceauFond) dessinerFond(dt);

        dessinerPaillettes(dt);
        requestAnimationFrame(boucle);
    }

    function dessinerFond(dt) {
        pinceauFond.clearRect(0, 0, largeur, hauteur);

        halos.forEach(function (halo) {
            halo.x += halo.vx * dt;
            halo.y += halo.vy * dt;
            halo.phase += dt * 0.5;
            if (halo.x < -halo.rayon) halo.x = largeur + halo.rayon;
            if (halo.x > largeur + halo.rayon) halo.x = -halo.rayon;
            if (halo.y < -halo.rayon) halo.y = hauteur + halo.rayon;
            if (halo.y > hauteur + halo.rayon) halo.y = -halo.rayon;
            pinceauFond.globalAlpha = halo.opacite * (0.75 + 0.25 * Math.sin(halo.phase));
            const d = halo.rayon * 2;
            pinceauFond.drawImage(halo.sprite, halo.x - halo.rayon, halo.y - halo.rayon, d, d);
        });

        pinceauFond.fillStyle = "#FFF6EC";
        flocons.forEach(function (flocon, i) {
            flocon.y += flocon.vitesse * dt;
            flocon.phase += dt;
            const x = flocon.x + Math.sin(flocon.phase) * flocon.balancement;
            if (flocon.y > hauteur + 10) {
                flocons[i] = nouveauFlocon(false);
                return;
            }
            pinceauFond.globalAlpha = flocon.opacite;
            pinceauFond.beginPath();
            pinceauFond.arc(x, flocon.y, flocon.rayon, 0, Math.PI * 2);
            pinceauFond.fill();
        });
        pinceauFond.globalAlpha = 1;
    }

    function dessinerPaillettes(dt) {
        pinceauPaillettes.clearRect(0, 0, largeur, hauteur);
        if (oursons.length) dessinerOursons(dt);
        if (eclats.length) {
            // « lighter » : les couleurs s'additionnent, ce qui fait briller
            pinceauPaillettes.globalCompositeOperation = "lighter";
            for (let i = eclats.length - 1; i >= 0; i--) {
                const e = eclats[i];
                e.vie += dt;
                if (e.vie >= e.duree) {
                    eclats.splice(i, 1);
                    continue;
                }
                e.vx *= 0.96;
                e.vy = e.vy * 0.96 + 260 * dt;      // la gravité
                e.x += e.vx * dt;
                e.y += e.vy * dt;
                e.rotation += e.vitesseRotation * dt;
                const restant = 1 - e.vie / e.duree;
                pinceauPaillettes.globalAlpha = restant;
                pinceauPaillettes.fillStyle = e.couleur;
                pinceauPaillettes.save();
                pinceauPaillettes.translate(e.x, e.y);
                pinceauPaillettes.rotate(e.rotation);
                const t = e.taille * (0.6 + restant * 0.4);
                pinceauPaillettes.beginPath();
                if (e.forme === "losange") {
                    pinceauPaillettes.moveTo(0, -t * 1.4);
                    pinceauPaillettes.lineTo(t * 0.6, 0);
                    pinceauPaillettes.lineTo(0, t * 1.4);
                    pinceauPaillettes.lineTo(-t * 0.6, 0);
                } else {
                    pinceauPaillettes.arc(0, 0, t * 0.55, 0, Math.PI * 2);
                }
                pinceauPaillettes.fill();
                pinceauPaillettes.restore();
            }
            pinceauPaillettes.globalAlpha = 1;
            pinceauPaillettes.globalCompositeOperation = "source-over";
        }
    }

    return {
        demarrer: function () {
            redimensionner();
            peupler();
            window.addEventListener("resize", function () {
                redimensionner();
                peupler();
            });
            requestAnimationFrame(function (temps) {
                derniereImage = temps;
                boucle(temps);
            });
        },

        // Une gerbe de paillettes au point (x, y) de l'écran.
        eclater: eclater,

        // Une pluie d'oursons en gélatine sur tout l'écran.
        pluieOursons: pluieOursons,

        // Une gerbe centrée sur un élément de la page.
        eclaterSur: function (element, nombre, force) {
            const r = element.getBoundingClientRect();
            eclater(r.left + r.width / 2, r.top + r.height / 2, nombre, force);
        },
    };

})();
