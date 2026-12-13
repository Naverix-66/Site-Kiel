/* ============================================================
   LE MATIN — la fin du chapitre 3
   ============================================================
   On n'incarne plus une peluche : on est Klara. Les neuf sont
   assises sous le sapin et ne bougent plus, comme tous les matins.
   Au pied, neuf enveloppes. On les ouvre dans l'ordre qu'on veut,
   et chacun lit la sienne avec sa voix.

   ⚠️ LE MOT D'EVAN. Si MOT_DE_NOEL n'est pas vide, une dixième
   enveloppe, dorée, apparaît quand les neuf autres sont ouvertes.
   Elle n'a pas de voix. Laissée vide, rien ne s'affiche.
   ============================================================ */

const MOT_DE_NOEL = "";


/* « qui » puis « texte » sur la même ligne : c'est ce que relève
   outils/voix.js pour fabriquer les voix. */
const LETTRES_DE_NOEL = [
    { qui: "bluey", texte: "Merci maman d'avoir toujours joué avec moi ! Même quand t'étais fatiguée ! J'AI ÉCRIT TOUT SEUL !!" },
    { qui: "rosy", texte: "Merci de nous asseoir l'un à côté de l'autre, Bob et moi, quand tu fais ton lit. Tu crois qu'on ne le remarque pas. On le remarque." },
    { qui: "fraisy", texte: "Merci pour les miettes ! Je t'avais mis un biscuit avec la lettre. C'était un très bon biscuit." },
    { qui: "doudou", texte: "Je suis tout usé parce que tu m'as beaucoup serré. Je n'échangerais pas une seule couture. Merci, ma grande." },
    { qui: "cakey", texte: "Merci de rendre les petits jours importants. Mon gâteau, je ne le partage avec personne. Mais je t'ai gardé une bougie." },
    { qui: "samsam", texte: "Je prends beaucoup de place dans ton lit. Tu ne m'as jamais demandé de me pousser. Merci." },
    { qui: "barty", texte: "C'était mon premier Noël. J'ai tout aimé. Le sapin, la neige, et toi. Si tu me cherches, je suis à côté de Cakey." },
    { qui: "bernard", texte: "Salut, c'est Bernard. C'était mon premier Noël à moi aussi. Les autres m'ont dit que je pouvais rester, j'espère que ça te va. Merci pour la lumière." },
    { qui: "bob", texte: "Bonjour Klara. La nuit, je monte la garde. Tu peux dormir tranquille. Merci de m'avoir emmené. Joyeux Noël." },
];


const matin = { ouverte: -1, depuis: 0, t0: 0, finDemandee: false, zones: [] };


function lettresLues() {
    if (!Array.isArray(memoire.drapeaux.c3_lues)) memoire.drapeaux.c3_lues = [];
    return memoire.drapeaux.c3_lues;
}

function toutEstLu() {
    return LETTRES_DE_NOEL.every(function (l, i) { return lettresLues().indexOf(i) >= 0; });
}


scene("matin_noel", function () {

    oublierLeDialogue();
    charger();
    preparerLesSons();
    son.fenetreFermee = true;

    matin.ouverte = -1;
    matin.t0 = time();
    matin.finDemandee = false;

    onUpdate(function () {
        setCamScale(1);
        setCamPos(width() / 2, height() / 2);
        musiqueDeNoel("noel_matin");
        if (son.ctx) prechargerVoix(LETTRES_DE_NOEL);
    });

    let dernier = 0;
    const toucher = function (p) {
        // Un doigt peut aussi déclencher un clic : on n'en garde qu'un.
        if (!p || time() - dernier < 0.25 || time() - matin.t0 < 1 || jeuEnCours()) return;
        dernier = time();
        toucherLeMatin(p);
    };
    onMousePress(function () { toucher(mousePos()); });
    onTouchStart(toucher);
    const auClavier = function () {
        if (time() - dernier < 0.25 || jeuEnCours()) return;
        dernier = time();
        if (matin.ouverte >= 0) { fermerLaLettre(); return; }
        const suivante = LETTRES_DE_NOEL.findIndex(function (l, i) { return lettresLues().indexOf(i) < 0; });
        if (suivante >= 0) ouvrirLaLettre(suivante);
        else finirLeChapitre3();
    };
    onKeyPress("space", auClavier);
    onKeyPress("enter", auClavier);
    onKeyPress("e", auClavier);

    onDraw(dessinerLeMatin);
});


function toucherLeMatin(p) {
    if (matin.ouverte >= 0) {
        if (time() - matin.depuis > 0.5) fermerLaLettre();
        return;
    }
    const zone = matin.zones.find(function (r) { return dansLeRectangle(r, p); });
    if (!zone) return;
    if (zone.fin) finirLeChapitre3();
    else ouvrirLaLettre(zone.i);
}


function ouvrirLaLettre(i) {
    matin.ouverte = i;
    matin.depuis = time();
    jouerSon("pop");
    const l = LETTRES_DE_NOEL[i];
    if (!l) return;                  // le mot d'Evan : en silence
    if (!jouerVoix(l)) attendreLaVoix(l, function () { if (matin.ouverte === i) jouerVoix(l); });
    if (lettresLues().indexOf(i) < 0) { lettresLues().push(i); sauvegarder(); }
}


function fermerLaLettre() {
    matin.ouverte = -1;
    if (son.ctx) arreterVoix();
    jouerSon("clic");
}


function finirLeChapitre3() {
    if (matin.finDemandee) return;
    matin.finDemandee = true;
    noter("c3_fini");
    afficherCarton("Joyeux Noël, Klara", "De la part de toute la bande.", function () {
        taireLaBoiteAMusique();
        go("accueil");
    });
}


/* ============================================================
   LE DESSIN
   ============================================================ */
function dessinerLeMatin() {

    const L = width(), H = height(), t = echelleInterface();
    const E = mesurerLesEnveloppes(L, H, t);
    const P = cadrerLeSalon(SALON.sapin, 196, 182, E.bande - 6);

    dessinerLeSalon(P, { jour: 1, chaud: 1 });

    // Les grands derrière, les petits devant. Personne ne bouge.
    dessinerPelucheEn(P, "samsam", 0, 170, SALON.pieds - 6);
    dessinerPelucheEn(P, "cakey", 0, 300, SALON.pieds - 6);
    dessinerLeSapin(P, SALON.sapin, SALON.pieds - 2, { seau: true, decos: memoire.drapeaux.c3_decos || [], fil: true, etoile: true });
    dessinerLesLumieresDuSapin(P, SALON.sapin, SALON.pieds - 2, 0.85, true);
    dessinerPelucheEn(P, "bernard", 0, 148, SALON.pieds + 3);
    dessinerPelucheEn(P, "doudou", 0, 191, SALON.pieds + 4);
    dessinerPelucheEn(P, "bob", 0, 255, SALON.pieds + 4);
    dessinerPelucheEn(P, "rosy", 0, 273, SALON.pieds + 6);
    dessinerPelucheEn(P, "fraisy", 0, 291, SALON.pieds + 9);
    dessinerPelucheEn(P, "barty", 0, 319, SALON.pieds + 5);       // collé à Cakey
    dessinerPelucheEn(P, "bluey", 0, 212, SALON.pieds + 8);

    // ---- la phrase du haut ----
    const lues = lettresLues().length;
    const fini = toutEstLu();
    const texte = fini ? "Ils n'ont pas bougé. Mais Bluey a encore de l'encre sur le nez."
        : (lues === 0 ? "Il y a un sapin. Hier soir, il n'y avait pas de sapin."
            : "Encore " + (LETTRES_DE_NOEL.length - lues) + (LETTRES_DE_NOEL.length - lues > 1 ? " lettres." : " lettre."));
    const l = Math.min(L - 24, t * 30);
    const m = formatText({ text: texte, size: t, width: l - 28, align: "center" });
    drawRect({ pos: vec2((L - l) / 2, 14), width: l, height: m.height + 20, radius: 12, color: rgb(...COULEUR_NUIT), opacity: 0.66 });
    drawText({ text: texte, size: t, width: l - 28, align: "center", pos: vec2((L - l) / 2 + 14, 24), color: rgb(...COULEUR_CREME) });

    dessinerLesEnveloppes(L, H, t, fini, E);
    if (matin.ouverte >= 0) dessinerLaLettreOuverte(L, H, t);
}


/* Le bandeau du bas : les enveloppes, et sous elles la consigne, que
   le bouton de fin remplace. La pièce est cadrée AU-DESSUS : sinon
   les enveloppes cachent les peluches. */
function mesurerLesEnveloppes(L, H, t) {
    const colonnes = L < 760 ? 5 : 9;
    const rangs = Math.ceil(LETTRES_DE_NOEL.length / colonnes);
    const pas = Math.min((L - 24) / colonnes, 132);
    const e = pas - 12, h = e * 0.64, hRang = h + t * 1.3;
    const bande = rangs * hRang + t * 2.6 + 30;
    return {
        colonnes: colonnes, pas: pas, e: e, h: h, hRang: hRang, bande: bande,
        x0: (L - pas * colonnes) / 2 + 6, y0: H - bande + 18,
    };
}


function dessinerLesEnveloppes(L, H, t, fini, E) {

    const colonnes = E.colonnes, pas = E.pas, e = E.e, h = E.h, hRang = E.hRang, x0 = E.x0, y0 = E.y0;
    matin.zones = [];
    drawRect({ pos: vec2(0, H - E.bande), width: L, height: E.bande, color: rgb(74, 40, 40) });
    drawRect({ pos: vec2(0, H - E.bande), width: L, height: 3, color: rgb(...COULEUR_OR) });

    LETTRES_DE_NOEL.forEach(function (l, i) {
        const x = x0 + (i % colonnes) * pas;
        const lue = lettresLues().indexOf(i) >= 0;
        const y = y0 + Math.floor(i / colonnes) * hRang + (lue ? 0 : Math.sin(time() * 2.4 + i * 0.9) * 3);
        const c = PERSONNAGES[l.qui].couleurPlaceholder;

        drawRect({ pos: vec2(x + 3, y + 5), width: e, height: h, radius: 4, color: rgb(60, 34, 30), opacity: 0.28 });
        drawRect({ pos: vec2(x, y), width: e, height: h, radius: 4, color: lue ? rgb(232, 222, 206) : rgb(255, 250, 238), outline: { width: 2, color: rgb(132, 96, 82) } });
        if (lue) {
            // ouverte : le rabat levé, la lettre qui dépasse
            drawTriangle({ p1: vec2(x + 2, y), p2: vec2(x + e - 2, y), p3: vec2(x + e / 2, y - h * 0.4), color: rgb(214, 200, 182) });
            drawRect({ pos: vec2(x + e * 0.14, y - h * 0.16), width: e * 0.72, height: h * 0.5, color: rgb(255, 252, 246) });
            drawRect({ pos: vec2(x + 2, y + h * 0.3), width: e - 4, height: h * 0.7 - 2, color: rgb(232, 222, 206) });
        } else {
            drawLine({ p1: vec2(x + 2, y + 2), p2: vec2(x + e / 2, y + h * 0.56), width: 2, color: rgb(196, 168, 148) });
            drawLine({ p1: vec2(x + e - 2, y + 2), p2: vec2(x + e / 2, y + h * 0.56), width: 2, color: rgb(196, 168, 148) });
        }
        // le cachet, à la couleur de chacun
        drawCircle({ pos: vec2(x + e / 2, y + h * 0.56), radius: h * 0.2, color: rgb(...assombrir(c, 0.35)) });
        drawCircle({ pos: vec2(x + e / 2, y + h * 0.56), radius: h * 0.15, color: rgb(...c) });

        const nom = PERSONNAGES[l.qui].nom;
        const tn = Math.max(10, Math.min(t * 0.8, e * 0.2));
        drawText({ text: nom, size: tn, anchor: "center", pos: vec2(x + e / 2 + 1, y + h + tn * 0.8 + 1), color: rgb(...COULEUR_NUIT), opacity: 0.8 });
        drawText({ text: nom, size: tn, anchor: "center", pos: vec2(x + e / 2, y + h + tn * 0.8), color: rgb(...COULEUR_CREME) });
        matin.zones.push({ x: x - 4, y: y - 6, l: e + 8, h: h + t * 1.2, i: i });
    });

    if (!fini) {
        drawText({ text: "Touche une enveloppe pour l'ouvrir.", size: Math.min(t, L / 23), anchor: "center", pos: vec2(L / 2, H - t * 1.5), color: rgb(...COULEUR_CREME), opacity: 0.85 });
        return;
    }

    const lb = Math.min(L - 40, t * 15), hb = t * 2.4;
    const boutons = [{ texte: "Joyeux Noël !", fin: true }];
    if (MOT_DE_NOEL) boutons.unshift({ texte: "Une dernière enveloppe", i: LETTRES_DE_NOEL.length });
    const lu = (lb - (boutons.length - 1) * 10) / boutons.length;
    boutons.forEach(function (b, i) {
        const x = (L - lb) / 2 + i * (lu + 10), y = H - hb - 12;
        drawRect({ pos: vec2(x, y), width: lu, height: hb, radius: 12, color: rgb(...COULEUR_OR), outline: { width: 2, color: rgb(...COULEUR_ENCRE) } });
        const taille = Math.min(t * 1.1, lu / (b.texte.length * 0.62));
        drawText({ text: b.texte, size: taille, anchor: "center", pos: vec2(x + lu / 2, y + hb / 2), color: rgb(...COULEUR_ENCRE) });
        matin.zones.push({ x: x, y: y, l: lu, h: hb, fin: b.fin, i: b.i });
    });
}


function dessinerLaLettreOuverte(L, H, t) {

    const lettre = LETTRES_DE_NOEL[matin.ouverte];
    const texte = lettre ? lettre.texte : MOT_DE_NOEL;
    const k = Math.min(1, (time() - matin.depuis) / 0.35);
    const e = 1 - Math.pow(1 - k, 3);

    drawRect({ pos: vec2(0, 0), width: L, height: H, color: rgb(30, 18, 30), opacity: 0.55 * e });

    const taille = Math.round(t * 1.15);
    const l = Math.min(L - 32, taille * 24);
    const m = formatText({ text: texte, size: taille, width: l - 56, lineSpacing: 8 });
    const cote = lettre ? taille * 4.2 : 0;
    const h = 30 + m.height + 24 + Math.max(cote, taille * 2) + 22;
    const x = (L - l) / 2, y = (H - h) / 2 + (1 - e) * 60;

    // la feuille, et ses lignes
    drawRect({ pos: vec2(x + 5, y + 8), width: l, height: h, radius: 6, color: rgb(20, 10, 16), opacity: 0.35 * e });
    drawRect({ pos: vec2(x, y), width: l, height: h, radius: 6, color: rgb(255, 251, 240), opacity: e, outline: { width: 2, color: rgb(190, 160, 140) } });
    drawRect({ pos: vec2(x + 14, y + 10), width: 2, height: h - 20, color: rgb(232, 150, 146), opacity: 0.6 * e });
    drawText({ text: texte, size: taille, width: l - 56, lineSpacing: 8, pos: vec2(x + 30, y + 30), color: rgb(...COULEUR_ENCRE), opacity: e });

    const bas = y + 30 + m.height + 24;
    if (lettre) {
        drawSprite({
            sprite: "portrait_" + apparenceDe(lettre.qui), anchor: "topright",
            pos: vec2(x + l - 22, bas), width: cote, height: cote, opacity: e,
        });
        drawText({
            text: PERSONNAGES[lettre.qui].nom, size: taille * 1.2, anchor: "right",
            pos: vec2(x + l - 34 - cote, bas + cote / 2), color: rgb(...COULEUR_ACCENT_FONCE), opacity: e,
        });
    }
}
