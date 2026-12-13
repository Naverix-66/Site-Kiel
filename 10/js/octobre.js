/* ============================================================
   OCTOBRE — point d'entrée
   ============================================================
   Le tout dernier fichier chargé. Il ne fait qu'une chose :
   dire par où le jeu commence.

   Depuis qu'il y a DEUX chapitres (chapitres.js), on n'arrive
   plus directement dans l'appartement : on arrive sur l'écran
   d'accueil, et c'est lui qui lance le chapitre choisi.

   ⚠️ SAUF si l'adresse demande un raccourci. Evan teste avec
   ?acte4, ?corde, ?fin… : ceux-là doivent tomber directement
   dans le chapitre 1, sans passer par l'accueil, sinon il ne
   peut plus rien vérifier en deux secondes.

   Il faut aussi lire la sauvegarde AVANT de choisir la scène :
   une partie rangée à l'acte III ne recommence pas dans
   l'appartement. charger() est appelé une deuxième fois par
   installerStudio(), ce qui ne coûte rien et garde les scènes
   indépendantes.

   ------------------------------------------------------------
   TOUS LES RACCOURCIS, DANS L'ORDRE DE L'HISTOIRE

       ?accueil    l'écran d'accueil (c'est déjà le défaut)

       — chapitre 1, la nuit de Bob —
       ?neuf       une partie neuve
       ?acte2      l'appartement, l'équipement prêt
       ?acte3      la façade, en haut de la corde
       ?acte4      la cour, début du combat
       ?phare      la cour, phase 2 (la veilleuse en l'air)
       ?ausol      la cour, phase 3 (elle est à terre)
       ?nid        le nid, tout en haut de l'arbre
       ?corde      le retour, et la corde à attraper
       ?epilogue   l'appartement à l'aube
       ?fin        le mot de la fin

       — chapitre 2, la nuit de Rosy —
       ?c2         le chapitre 2 depuis le tout début (efface la
                   partie du chapitre 2, pas celle du chapitre 1)
       ?crepe      directement le feu, la poêle et la pâte
       ?envol      la crêpe faite, droit à la mouette

       — chapitre 3, le Noël des doudous (chacun efface la partie
         du chapitre 3, et elle seule) —
       ?c3         depuis le tout début
       ?neige      la cour sous la neige
       ?butte      la montée vers le sapin
       ?luge       la descente sur le sapin
       ?voisin     la remontée, et Bernard
       ?samsam     la deuxième moitié, avec Samsam
       ?sapin      toutes les décorations en poche : décorer
       ?etoile     le sapin décoré : juste avant la pyramide
       ?pyramide   la pyramide toute seule, tout de suite
       ?lettres    le sapin allumé, Bernard arrivé : les lettres
       ?matin      la fin : Klara ouvre les enveloppes
   ============================================================ */


const RACCOURCIS_DU_CHAPITRE_1 =
    /[?&](neuf|acte2|acte3|acte4|phare|ausol|nid|corde|epilogue|fin)\b/;

const RACCOURCIS_DU_CHAPITRE_2 = /[?&](c2|crepe|envol)\b/;


const RACCOURCIS_DU_CHAPITRE_3 = /[?&](c3|neige|butte|luge|voisin|samsam|sapin|etoile|pyramide|lettres|matin)\b/;


function adresseDemande(motif) {
    return typeof location !== "undefined" && motif.test(location.search);
}


function sceneDeDepart() {

    if (adresseDemande(/[?&](neuf|acte2)\b/)) {
        return "appartement";
    }

    // Le mot de la fin : il n'y a plus de jeu derrière.
    if (memoire.acte >= 6) return "fin";

    // L'épilogue se joue dans l'appartement (voir installerStudio).
    if (memoire.acte >= 5) return "appartement";

    // En pleine bagarre : la cour, ou le nid si elle l'a emporté.
    if (memoire.acte >= 4) {
        return memoire.drapeaux.combat_phase === 4 ? "nid" : "cour";
    }

    if (memoire.acte >= 3) return "facade";
    return "appartement";
}


/* ------------------------------------------------------------
   LE DÉMARRAGE
   ------------------------------------------------------------ */
(function demarrer() {

    // ---- Le chapitre 2, en direct ----
    if (adresseDemande(RACCOURCIS_DU_CHAPITRE_2)) {
        choisirChapitre(2);
        // Les raccourcis du chapitre 2 repartent toujours d'une nuit
        // vierge : un reste de test (c2_fini, une crêpe en poche…) ne
        // doit rien fausser. La clé est celle du chapitre 2 seulement.
        try { localStorage.removeItem(cleDeSauvegarde()); } catch (e) { /* tant pis */ }
        charger();
        go("appartement", "studio");
        return;
    }

    // ---- Le chapitre 3, en direct ----
    if (adresseDemande(RACCOURCIS_DU_CHAPITRE_3)) {
        choisirChapitre(3);
        try { localStorage.removeItem(cleDeSauvegarde()); } catch (e) { /* tant pis */ }
        charger();
        const etape = location.search.match(RACCOURCIS_DU_CHAPITRE_3)[1];
        preparerLeRaccourciC3(etape === "pyramide" ? "etoile" : etape);
        if (etape === "luge") { go("luge_seule"); return; }
        if (etape === "pyramide") { go("pyramide_seule"); return; }
        const ou = sceneDuChapitre3();
        if (ou === "appartement") go("appartement", "studio");
        else go(ou);
        return;
    }

    // ---- Le chapitre 1, en direct ----
    if (adresseDemande(RACCOURCIS_DU_CHAPITRE_1)) {

        choisirChapitre(1);

        if (typeof raccourciEpilogue === "function" && raccourciEpilogue()) {
            // rien : le raccourci a déjà tout préparé
        } else if (typeof raccourciActeIV === "function" && raccourciActeIV()) {
            // rien
        } else if (typeof raccourciActeIII !== "function" || !raccourciActeIII()) {
            charger();
        }

        const depart = sceneDeDepart();
        if (depart === "appartement") go("appartement", "studio");
        else go(depart);
        return;
    }

    // ---- Le cas normal : on choisit son chapitre ----
    go("accueil");
})();
