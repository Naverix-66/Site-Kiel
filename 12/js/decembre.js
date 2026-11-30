/* ============================================================
   DÉCEMBRE — le lancement, et tout ce qui entoure le coffret
   ============================================================
   - le collier de perles (la progression) ;
   - le message et le compte à rebours du bas ;
   - la bulle quand un tiroir est encore fermé ;
   - le bouton du son ;
   - le panneau de développement (?dev).
   ============================================================ */

const perles = document.getElementById("perles");
const message = document.getElementById("message");
const decompte = document.getElementById("decompte");
const bulle = document.getElementById("bulle");
const boutonSon = document.getElementById("bouton-son");

// Le dernier jour ouvrable connu : sert à détecter « minuit vient de passer ».
let dernierConnu = dernierJourOuvrable();


/* ============================================================
   LES PERLES
   ============================================================ */
function dessinerPerles() {
    if (!perles.children.length) {
        for (let jour = 1; jour <= 24; jour++) {
            perles.appendChild(document.createElement("li"));
        }
    }
    Array.from(perles.children).forEach(function (perle, i) {
        const jour = i + 1;
        perle.className = "perle";
        if (ETAT.estOuverte(jour)) {
            perle.classList.add("perle--ouverte");
        } else if (estOuvrable(jour)) {
            perle.classList.add("perle--dispo");
        }
    });
    perles.setAttribute("aria-label", ETAT.nombreOuvertes() + " cases ouvertes sur 24");
}


/* ============================================================
   LE COMPTE À REBOURS
   ============================================================ */
function deuxChiffres(nombre) {
    return String(nombre).padStart(2, "0");
}

// "dans 3 jours", "dans 07:42:13"
function tempsRestant(date) {
    const ms = Math.max(0, date - maintenant());
    const totalSecondes = Math.floor(ms / 1000);
    const jours = Math.floor(totalSecondes / 86400);
    if (jours >= 2) {
        return "dans " + jours + " jours";
    }
    const heures = Math.floor(totalSecondes / 3600);
    const minutes = Math.floor((totalSecondes % 3600) / 60);
    const secondes = totalSecondes % 60;
    return "dans " + deuxChiffres(heures) + ":" + deuxChiffres(minutes) + ":" + deuxChiffres(secondes);
}


/* ============================================================
   LE MESSAGE DU BAS
   ============================================================
   Il dit toujours la prochaine chose à faire. C'est lui qui
   guide : pas de mode d'emploi, juste une phrase au bon moment.
   ============================================================ */
function mettreAJourMessage() {
    const dernier = dernierJourOuvrable();
    let texte;

    if (!COFFRET.portesOuvertes()) {
        if (dernier === 0) {
            texte = "Le coffret s'ouvre le 1er décembre";
        } else if (!ETAT.rubanDenoue()) {
            texte = "Tire sur le ruban";
        } else {
            texte = "Touche le coffret pour l'ouvrir";
        }
    } else {
        const enAttente = [];
        for (let jour = 1; jour <= dernier; jour++) {
            if (!ETAT.estOuverte(jour)) enAttente.push(jour);
        }
        if (enAttente.indexOf(dernier) !== -1) {
            texte = dernier === 24 ? "La dernière case t'attend, dans la couronne" : "La case " + dernier + " t'attend, cherche-la";
        } else if (enAttente.length === 1) {
            texte = "Tu as oublié la case " + enAttente[0];
        } else if (enAttente.length > 1) {
            texte = "Il te reste " + enAttente.length + " cases à ouvrir";
        } else if (dernier >= 24) {
            texte = "Joyeux Noël, " + CONFIG.prenom + " ♡";
        } else {
            texte = "À demain ✦";
        }
    }

    if (message.textContent !== texte) {
        message.textContent = texte;
        message.classList.remove("apparait");
        void message.offsetWidth;
        message.classList.add("apparait");
    }
}

function mettreAJourDecompte() {
    const prochain = dernierJourOuvrable() + 1;
    if (prochain > 24) {
        decompte.textContent = ETAT.nombreOuvertes() === 24 ? "24 surprises ouvertes" : " ";
        return;
    }
    const quand = prochain === 1 ? "Ouverture " : "Case " + prochain + " · ";
    decompte.textContent = quand + tempsRestant(dateOuverture(prochain));
}


/* ============================================================
   LA BULLE (tiroir encore fermé)
   ============================================================ */
let minuteurBulle = null;

function montrerBulle(texte, indice) {
    bulle.innerHTML = "";
    bulle.appendChild(document.createTextNode(texte));
    if (indice) {
        const ligne = document.createElement("span");
        ligne.className = "bulle__indice";
        ligne.textContent = "Indice : " + indice;
        bulle.appendChild(ligne);
    }
    bulle.classList.add("bulle--visible");
    clearTimeout(minuteurBulle);
    minuteurBulle = setTimeout(function () {
        bulle.classList.remove("bulle--visible");
    }, indice ? 4200 : 2600);
}

function refuser(jour) {
    const restant = dateOuverture(jour) - maintenant();
    let texte;
    if (jour === 1 && !COFFRET.portesOuvertes()) {
        texte = "Patience… le coffret s'ouvre " + tempsRestant(dateOuverture(1));
    } else if (restant < 86400000) {
        texte = "La case " + jour + " s'ouvre " + tempsRestant(dateOuverture(jour));
    } else {
        const jours = Math.ceil(restant / 86400000);
        texte = "Encore " + jours + " dodo" + (jours > 1 ? "s" : "") + " avant la case " + jour;
    }
    // L'indice n'est donné que pour la PROCHAINE case : de quoi attendre demain.
    const contenu = contenuDuJour(jour);
    const indice = contenu && contenu.indice && jour === dernierJourOuvrable() + 1 ? contenu.indice : null;
    montrerBulle(texte, indice);
}


/* ============================================================
   LE SON
   ============================================================ */
function afficherSon() {
    const actif = ETAT.sonActif();
    boutonSon.classList.toggle("bouton-son--coupe", !actif);
    boutonSon.setAttribute("aria-label", actif ? "Couper le son" : "Remettre le son");
}

boutonSon.addEventListener("click", function () {
    ETAT.basculerSon();
    afficherSon();
    SONS.reveiller();
});


/* ============================================================
   LE TIC-TAC : une fois par seconde
   ============================================================
   On vérifie si une nouvelle case vient de s'ouvrir (minuit est
   passé pendant qu'elle regardait). Si oui : on célèbre.
   ============================================================ */
function tictac() {
    const dernier = dernierJourOuvrable();
    if (dernier !== dernierConnu) {
        for (let jour = dernierConnu + 1; jour <= dernier; jour++) {
            COFFRET.rafraichir();
            COFFRET.celebrer(jour);
        }
        if (dernierConnu === 0 && dernier > 0) {
            montrerBulle("Le coffret est prêt ✦");
        } else if (COFFRET.portesOuvertes()) {
            montrerBulle("La case " + dernier + " vient de s'ouvrir ✦");
        }
        dernierConnu = dernier;
        dessinerPerles();
    }
    mettreAJourMessage();
    mettreAJourDecompte();
}

// Un téléphone garde une page ouverte des jours entiers : quand elle
// revient sur l'onglet, on remet tout à jour tout de suite.
document.addEventListener("visibilitychange", function () {
    if (!document.hidden) tictac();
});


/* ============================================================
   LE PANNEAU DE DÉVELOPPEMENT (?dev)
   ============================================================ */
function installerPanneauDev() {
    const panneau = document.createElement("div");
    panneau.className = "dev";

    let options = '<option value="0">30 novembre (veille)</option>';
    for (let jour = 1; jour <= 25; jour++) {
        options += '<option value="' + jour + '">' + jour + " décembre</option>";
    }

    let lignes = "";
    CONTENUS.slice().sort(function (a, b) { return a.jour - b.jour; }).forEach(function (c) {
        const alertes = [];
        if (c.bouton && !c.bouton.sms && !c.bouton.lien) alertes.push("lien vide");
        if (c.bouton && c.bouton.sms && !CONFIG.telephone) alertes.push("pas de numéro dans config.js");
        if (c.pourEvan && /réécrire/i.test(c.pourEvan)) alertes.push("texte à personnaliser");
        lignes += "<tr><td>" + c.jour + "</td><td>" + c.type + "</td><td>" + (c.titre || "") +
            (c.pourEvan ? '<span class="dev__pense-bete">→ ' + c.pourEvan + "</span>" : "") +
            (alertes.length ? '<span class="dev__alerte">⚠ ' + alertes.join(" · ") + "</span>" : "") +
            "</td></tr>";
    });
    const manquants = [];
    for (let jour = 1; jour <= 24; jour++) {
        if (!contenuDuJour(jour)) manquants.push(jour);
    }

    panneau.innerHTML =
        '<button class="dev__ouvrir" type="button">dev</button>' +
        '<div class="dev__contenu" hidden>' +
        "<p><strong>Mode développement</strong></p>" +
        '<label>Faire comme si on était le <select class="dev__jour">' + options + "</select></label>" +
        '<label><input type="checkbox" class="dev__tout"> toutes les cases ouvrables</label>' +
        '<p><button type="button" class="dev__effacer">Effacer la progression</button></p>' +
        (manquants.length ? '<p class="dev__alerte">⚠ Cases sans contenu : ' + manquants.join(", ") + "</p>" : "") +
        "<p><strong>Ton planning</strong></p>" +
        '<table class="dev__planning">' + lignes + "</table>" +
        "</div>";
    document.body.appendChild(panneau);

    const choixJour = panneau.querySelector(".dev__jour");
    const choixTout = panneau.querySelector(".dev__tout");
    choixJour.value = PARAMETRES.has("jour") ? PARAMETRES.get("jour") : String(Math.min(25, Math.max(0, new Date().getMonth() === 11 ? new Date().getDate() : 0)));
    choixTout.checked = DEV_TOUT;

    function recharger() {
        let adresse = "?dev&jour=" + choixJour.value;
        if (choixTout.checked) adresse += "&tout";
        window.location.search = adresse;
    }
    choixJour.addEventListener("change", recharger);
    choixTout.addEventListener("change", recharger);
    panneau.querySelector(".dev__effacer").addEventListener("click", function () {
        ETAT.effacer();
        window.location.reload();
    });
    panneau.querySelector(".dev__ouvrir").addEventListener("click", function () {
        const contenu = panneau.querySelector(".dev__contenu");
        contenu.hidden = !contenu.hidden;
    });

    console.log("%c[Décembre] mode dev", "color:#D8B06A", "— jour simulé :", maintenant().toLocaleString("fr-FR"));
}


/* ============================================================
   LANCEMENT
   ============================================================ */
// Mode « écran d'accueil » (plein écran iOS) : un peu plus d'air en haut.
if (window.navigator.standalone) {
    document.body.classList.add("autonome");
}

// Le coffret 3D (js/coffret3d.js) est un module : il se charge APRÈS
// ce fichier, et appelle lancerDecembre() quand la scène est prête.
function lancerDecembre() {
    DECOR.demarrer();
    COFFRET.construire({
        refus: refuser,
        portesOuvertes: function () {
            mettreAJourMessage();
            // la première fois : on lui apprend qu'il y a des cases partout
            if (!ETAT.estOuverte(1) && ETAT.nombreOuvertes() === 0) {
                setTimeout(function () {
                    montrerBulle("Fais tourner le coffret du doigt : il y a des cases tout autour ✦");
                }, 600);
            }
        },
        carteFermee: function () {
            dessinerPerles();
            mettreAJourMessage();
            mettreAJourDecompte();
        },
    });
    dessinerPerles();
    afficherSon();
    tictac();
    setInterval(tictac, 1000);

    if (DEV) {
        installerPanneauDev();
    }
}
