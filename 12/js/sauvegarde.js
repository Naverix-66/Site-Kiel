/* ============================================================
   SAUVEGARDE — ce dont la page se souvient d'une visite à l'autre
   ============================================================
   Tout tient dans un petit objet, rangé dans le localStorage de
   SON téléphone :
     rubanDenoue   a-t-elle déjà dénoué le ruban ? (la cérémonie
                   du ruban n'a lieu qu'une fois)
     ouvertes      { 3: date, 7: date… } les cases déjà ouvertes
     bons          { 7: date… } les bons déjà utilisés
     revelees      { 1: true… } les cartes à gratter déjà grattées
     son           le son est-il activé ?

   ⚠️ localStorage peut être indisponible (navigation privée,
   données effacées). Chaque lecture/écriture est donc protégée
   par try/catch : au pire, la page oublie, mais elle ne plante pas.
   ============================================================ */

const ETAT = (function () {

    function modeleVide() {
        return { rubanDenoue: false, ouvertes: {}, bons: {}, revelees: {}, son: true };
    }

    let donnees = charger();

    function charger() {
        try {
            const brut = localStorage.getItem(CONFIG.cleSauvegarde);
            if (!brut) {
                return modeleVide();
            }
            // Object.assign : on part du modèle vide et on recopie par-dessus
            // ce qui a été lu. Si on ajoute un champ un jour, les anciennes
            // sauvegardes l'auront quand même (avec sa valeur par défaut).
            return Object.assign(modeleVide(), JSON.parse(brut));
        } catch (erreur) {
            return modeleVide();
        }
    }

    function enregistrer() {
        try {
            localStorage.setItem(CONFIG.cleSauvegarde, JSON.stringify(donnees));
        } catch (erreur) {
            // tant pis : on continue sans mémoire
        }
    }

    return {
        rubanDenoue: function () {
            return donnees.rubanDenoue;
        },
        denouerRuban: function () {
            donnees.rubanDenoue = true;
            enregistrer();
        },

        estOuverte: function (jour) {
            return Boolean(donnees.ouvertes[jour]);
        },
        ouvrir: function (jour) {
            if (!donnees.ouvertes[jour]) {
                donnees.ouvertes[jour] = new Date().toISOString();
                enregistrer();
            }
        },
        nombreOuvertes: function () {
            return Object.keys(donnees.ouvertes).length;
        },

        bonUtilise: function (jour) {
            return donnees.bons[jour] || null;
        },
        utiliserBon: function (jour) {
            donnees.bons[jour] = new Date().toISOString();
            enregistrer();
        },

        estRevelee: function (jour) {
            return Boolean(donnees.revelees[jour]);
        },
        reveler: function (jour) {
            donnees.revelees[jour] = true;
            enregistrer();
        },

        sonActif: function () {
            return donnees.son;
        },
        basculerSon: function () {
            donnees.son = !donnees.son;
            enregistrer();
            return donnees.son;
        },

        effacer: function () {
            donnees = modeleVide();
            enregistrer();
        },
    };

})();
