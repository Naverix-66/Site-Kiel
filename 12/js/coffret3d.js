/* ============================================================
   COFFRET 3D — la maison de l'Avent, en vraie 3D (Three.js)
   ============================================================
   Three.js dessine avec WebGL : la carte graphique calcule de
   vrais volumes, éclairés par de vraies lumières, avec des ombres
   et des reflets. C'est ce qui donne le rendu « photo produit ».

   Le principe de Three.js tient en quatre mots :
     scène    tout ce qui existe (objets, lumières)
     caméra   d'où on regarde
     maillage un objet = une FORME (géométrie) + une MATIÈRE
     rendu    à chaque image, la caméra photographie la scène

   Ce fichier est un « module » (type="module") : c'est la seule
   façon propre de charger Three.js depuis un CDN. Il peut quand
   même utiliser tout ce que les fichiers classiques ont défini
   avant lui (CONFIG, ETAT, SONS, CARTE, DECOR…).

   Plan du fichier :
     1. Réglages et dimensions
     2. Le moteur : rendu, scène, caméra, lumières, halo
     3. Les matières
     4. Petits outils de construction
     5. La maison : socle, corps, toit, glaçage, couronne, étoile
     6. Les portes, le ruban, le fermoir
     7. Les tiroirs (et leur étiquette dessinée)
     8. La neige
     9. Les animations
    10. Les gestes (toucher, tourner)
    11. L'API utilisée par decembre.js
   ============================================================ */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";


/* ============================================================
   1. RÉGLAGES ET DIMENSIONS (en « mètres » imaginaires)
   ============================================================ */
const LARGEUR = 4.0;               // le corps de la maison, de gauche à droite (x)
const PROFONDEUR = 3.0;            // d'avant en arrière (z)
const HAUTEUR = 4.2;               // du socle au toit (y)
const SOCLE = 0.35;                // l'épaisseur du socle
const Y_BAS = SOCLE;               // le bas du corps
const Y_HAUT = SOCLE + HAUTEUR;    // le haut du corps (= le bas du toit)
const Y_MILIEU = Y_BAS + HAUTEUR / 2;
const TOIT = 2.0;                  // la hauteur du toit
const DEBORD = 0.28;               // le toit dépasse un peu sur les côtés
const PROF_TOIT = PROFONDEUR + 0.4;
const Z_PIGNON = PROF_TOIT / 2 + 0.05;   // la façade triangulaire du toit

const MARGE = 0.3;                 // marge entre les tiroirs et le bord d'une façade
const ECART = 0.08;                // l'espace entre deux tiroirs
const SORTIE_TIROIR = 0.62;        // de combien un tiroir sort quand on l'ouvre
const SORTIE_DEJA = 0.1;           // un tiroir déjà ouvert reste un peu sorti

const ANGLE_PORTES = 1.95;         // ≈ 112° : les portes s'ouvrent comme une armoire

const COULEURS_TIROIRS = {
    rose: "#F9DCE3",
    ivoire: "#FBF0E3",
    bleu: "#DFEAF4",
};

const TEINTES = {
    1: "rose", 2: "ivoire", 3: "bleu", 4: "ivoire", 5: "ivoire", 6: "rose",
    7: "bleu", 8: "bleu", 9: "rose", 10: "ivoire", 11: "rose", 12: "ivoire",
    13: "rose", 14: "ivoire", 15: "bleu", 16: "rose", 17: "bleu", 18: "rose",
    19: "bleu", 20: "ivoire", 21: "bleu", 22: "ivoire", 23: "rose", 24: "ivoire",
};

/* La disposition des tiroirs, façade par façade.
   Chaque façade est une grille (colonnes × lignes) ; chaque case :
   [colonne, ligne, largeur en colonnes, hauteur en lignes, jour].
   Les numéros sont mélangés exprès : il faut faire tourner le coffret
   pour trouver la case du jour, comme on cherche dans un vrai calendrier. */
const FACADES = {
    avant: {   // derrière les portes
        colonnes: 2, lignes: 4,
        cases: [[0, 0, 1, 1, 1], [1, 0, 1, 1, 8], [0, 1, 1, 1, 13], [1, 1, 1, 1, 4],
            [0, 2, 1, 1, 19], [1, 2, 1, 1, 10], [0, 3, 1, 1, 22], [1, 3, 1, 1, 15]],
    },
    arriere: {
        colonnes: 3, lignes: 3,
        cases: [[0, 0, 2, 1, 6], [2, 0, 1, 1, 14], [0, 1, 1, 1, 2], [1, 1, 1, 1, 17],
            [2, 1, 1, 1, 9], [0, 2, 1, 1, 12], [1, 2, 2, 1, 20]],
    },
    gauche: {
        colonnes: 2, lignes: 3,
        cases: [[0, 0, 1, 2, 3], [1, 0, 1, 1, 18], [1, 1, 1, 1, 7], [0, 2, 2, 1, 16]],
    },
    droite: {
        colonnes: 2, lignes: 3,
        cases: [[0, 0, 2, 1, 21], [0, 1, 1, 1, 11], [1, 1, 1, 1, 23], [0, 2, 2, 1, 5]],
    },
};

/* Le repère de chaque façade : son centre, sa direction « droite » (u),
   « haut » (v) et la direction vers l'extérieur (n, la normale). */
const REPERES = {
    avant: { centre: new THREE.Vector3(0, Y_MILIEU, PROFONDEUR / 2), u: new THREE.Vector3(1, 0, 0), n: new THREE.Vector3(0, 0, 1), largeur: LARGEUR },
    arriere: { centre: new THREE.Vector3(0, Y_MILIEU, -PROFONDEUR / 2), u: new THREE.Vector3(-1, 0, 0), n: new THREE.Vector3(0, 0, -1), largeur: LARGEUR },
    gauche: { centre: new THREE.Vector3(-LARGEUR / 2, Y_MILIEU, 0), u: new THREE.Vector3(0, 0, 1), n: new THREE.Vector3(-1, 0, 0), largeur: PROFONDEUR },
    droite: { centre: new THREE.Vector3(LARGEUR / 2, Y_MILIEU, 0), u: new THREE.Vector3(0, 0, -1), n: new THREE.Vector3(1, 0, 0), largeur: PROFONDEUR },
};
const HAUT = new THREE.Vector3(0, 1, 0);


/* ============================================================
   2. LE MOTEUR
   ============================================================ */
const toile = document.getElementById("rendu");
let rendu;
try {
    rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: "high-performance" });
} catch (erreur) {
    // le test de secours.js est passé, mais la création échoue quand même :
    // on bascule en 2D et on arrête ce module ici
    window.lancerSecours();
    throw erreur;
}
rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
// « Tone mapping » : la façon dont les lumières très fortes sont ramenées
// à l'écran. ACES imite la pellicule de cinéma : des couleurs riches,
// des blancs qui ne « brûlent » pas.
rendu.toneMapping = THREE.ACESFilmicToneMapping;
rendu.toneMappingExposure = 0.9;
rendu.shadowMap.enabled = true;
rendu.shadowMap.type = THREE.PCFSoftShadowMap;    // des ombres aux bords doux

const scene = new THREE.Scene();
scene.background = fondVelours();

// L'environnement : une pièce virtuelle qui se REFLÈTE dans les
// matières brillantes. Sans lui, l'or aurait l'air de plastique jaune.
const pmrem = new THREE.PMREMGenerator(rendu);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);

// La lumière : comme un studio photo.
scene.add(new THREE.HemisphereLight(0xffeedd, 0x3a2028, 0.3));

const lumiereCle = new THREE.DirectionalLight(0xffe1c2, 2.0);     // la principale, chaude
lumiereCle.position.set(5, 10, 7);
lumiereCle.castShadow = true;
lumiereCle.shadow.mapSize.set(2048, 2048);
lumiereCle.shadow.camera.left = -6;
lumiereCle.shadow.camera.right = 6;
lumiereCle.shadow.camera.top = 9;
lumiereCle.shadow.camera.bottom = -3;
lumiereCle.shadow.camera.near = 1;
lumiereCle.shadow.camera.far = 30;
lumiereCle.shadow.bias = -0.0004;
lumiereCle.shadow.normalBias = 0.02;
scene.add(lumiereCle);

const lumiereContre = new THREE.DirectionalLight(0xf3a6bd, 0.9);  // le contre-jour rose
lumiereContre.position.set(-6, 5, -7);
scene.add(lumiereContre);

const lumiereDos = new THREE.DirectionalLight(0xffe6cc, 0.45);     // pour que le dos ne soit pas noir
lumiereDos.position.set(4, 3, -8);
scene.add(lumiereDos);

// La lumière qui jaillit de l'intérieur quand les portes s'ouvrent
const lumiereInterieure = new THREE.PointLight(0xffc98a, 0, 6, 1.6);
lumiereInterieure.position.set(0, Y_MILIEU, PROFONDEUR / 2 + 0.7);
scene.add(lumiereInterieure);

// Le halo (« bloom ») : tout ce qui est très lumineux bave un peu de
// lumière autour de lui, comme dans un objectif photo. C'est lui qui
// fait briller les cases à ouvrir et l'étoile.
// ⚠️ Passer par un compositeur (pour le halo) fait perdre l'anticrénelage
// du canvas : les bords deviennent « en escalier ». On lui fournit donc
// une image de travail multi-échantillonnée (samples: 4 = MSAA × 4) et
// en demi-flottants (HalfFloat), pour des dégradés propres.
const imageDeTravail = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
const composition = new EffectComposer(rendu, imageDeTravail);
composition.addPass(new RenderPass(scene, camera));
const halo = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.4, 0.45, 1.5);
composition.addPass(halo);
composition.addPass(new OutputPass());

function fondVelours() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 1024;
    const p = c.getContext("2d");
    const d = p.createRadialGradient(256, 420, 30, 256, 480, 720);
    d.addColorStop(0, "#6A4249");
    d.addColorStop(0.4, "#3E242B");
    d.addColorStop(1, "#160B0F");
    p.fillStyle = d;
    p.fillRect(0, 0, 512, 1024);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}


/* ============================================================
   3. LES MATIÈRES
   ============================================================
   MeshPhysicalMaterial = une matière « physique » : on lui dit
   à quel point elle est rugueuse (roughness), métallique
   (metalness), vernie (clearcoat), satinée (sheen)… et le
   moteur calcule comment la lumière s'y comporte.
   ============================================================ */
const MATIERES = {
    laque: new THREE.MeshPhysicalMaterial({ color: 0x6B3D2B, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.12 }),
    laqueFoncee: new THREE.MeshPhysicalMaterial({ color: 0x4A281C, roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.15 }),
    creme: new THREE.MeshPhysicalMaterial({ color: 0xFFF0E0, roughness: 0.5, sheen: 0.4, sheenColor: 0xffffff }),
    or: new THREE.MeshPhysicalMaterial({ color: 0xE9BF78, metalness: 1, roughness: 0.2, envMapIntensity: 1.4 }),
    orBrillant: new THREE.MeshPhysicalMaterial({ color: 0xF2CD8A, metalness: 1, roughness: 0.15, emissive: 0xFFC86E, emissiveIntensity: 0.4 }),
    satin: new THREE.MeshPhysicalMaterial({ color: 0xEFA3B6, roughness: 0.3, sheen: 1, sheenRoughness: 0.25, sheenColor: 0xFFD9E3, clearcoat: 0.35 }),
    rosePale: new THREE.MeshPhysicalMaterial({ color: 0xF6CAD4, roughness: 0.5, clearcoat: 0.4 }),
    velours: new THREE.MeshPhysicalMaterial({ color: 0x4E2230, roughness: 0.95, sheen: 1, sheenRoughness: 0.45, sheenColor: 0xD99AAE }),
    creux: new THREE.MeshStandardMaterial({ color: 0x2A120C, emissive: 0xFFB561, emissiveIntensity: 0.35, roughness: 1 }),
    interieur: new THREE.MeshStandardMaterial({ color: 0xF6E2D2, roughness: 0.8 }),
    baieRose: new THREE.MeshPhysicalMaterial({ color: 0xE88AA2, roughness: 0.25, clearcoat: 1 }),
};
// le ruban a sa propre matière : il devient transparent en tombant,
// sans rendre transparent le petit nœud de la couronne
MATIERES.satinRuban = MATIERES.satin.clone();
MATIERES.satinRuban.transparent = true;

const VERTS = [0x5E8559, 0x7BA174, 0x4C7048, 0x8FB386].map(function (couleur) {
    return new THREE.MeshPhysicalMaterial({ color: couleur, roughness: 0.55, sheen: 0.5, sheenColor: 0xcfe8c4 });
});


/* ============================================================
   4. PETITS OUTILS DE CONSTRUCTION
   ============================================================ */
const maison = new THREE.Group();
scene.add(maison);

function maille(geometrie, matiere, parent) {
    const objet = new THREE.Mesh(geometrie, matiere);
    objet.castShadow = true;
    objet.receiveShadow = true;
    (parent || maison).add(objet);
    return objet;
}

// Un « tube » droit entre deux points (pour le glaçage des arêtes).
function tube(a, b, rayon, matiere, parent) {
    const direction = new THREE.Vector3().subVectors(b, a);
    const longueur = direction.length();
    const objet = maille(new THREE.CylinderGeometry(rayon, rayon, longueur, 14, 1), matiere, parent);
    objet.position.copy(a).addScaledVector(direction, 0.5);
    objet.quaternion.setFromUnitVectors(HAUT, direction.normalize());
    return objet;
}

// Des centaines de petites perles identiques : au lieu de 600 objets,
// UN « InstancedMesh » qui dessine la même forme à 600 endroits en une
// seule fois. Énorme différence de vitesse sur un téléphone.
function collection(geometrie, matiere) {
    const matrices = [];
    return {
        ajouter: function (position, normale, echelle) {
            const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normale || new THREE.Vector3(0, 0, 1));
            matrices.push(new THREE.Matrix4().compose(position, rotation, echelle || new THREE.Vector3(1, 1, 1)));
        },
        // une rangée régulière entre a et b
        rangee: function (a, b, pas, decalage, normale, echelle) {
            const direction = new THREE.Vector3().subVectors(b, a);
            const longueur = direction.length();
            direction.normalize();
            const nombre = Math.max(1, Math.round(longueur / pas));
            for (let i = 0; i <= nombre; i++) {
                const p = a.clone().addScaledVector(direction, (i / nombre) * longueur);
                if (decalage) p.add(decalage);
                this.ajouter(p, normale, echelle);
            }
        },
        poser: function (parent) {
            const objet = new THREE.InstancedMesh(geometrie, matiere, matrices.length);
            matrices.forEach(function (m, i) {
                objet.setMatrixAt(i, m);
            });
            objet.castShadow = true;
            objet.receiveShadow = true;
            (parent || maison).add(objet);
            return objet;
        },
    };
}

// Un arc (rectangle surmonté d'un demi-cercle), pour les panneaux des portes.
function formeArche(largeur, hauteur) {
    const forme = new THREE.Shape();
    const r = largeur / 2;
    forme.moveTo(-r, -hauteur / 2);
    forme.lineTo(r, -hauteur / 2);
    forme.lineTo(r, hauteur / 2 - r);
    forme.absarc(0, hauteur / 2 - r, r, 0, Math.PI, false);
    forme.lineTo(-r, -hauteur / 2);
    return forme;
}

function formeCoeur() {
    const f = new THREE.Shape();
    f.moveTo(0, -0.5);
    f.bezierCurveTo(-0.15, -0.35, -0.55, -0.1, -0.55, 0.18);
    f.bezierCurveTo(-0.55, 0.47, -0.22, 0.58, 0, 0.32);
    f.bezierCurveTo(0.22, 0.58, 0.55, 0.47, 0.55, 0.18);
    f.bezierCurveTo(0.55, -0.1, 0.15, -0.35, 0, -0.5);
    return f;
}

function formeEtoile(rayon) {
    const f = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
        const angle = Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? rayon : rayon * 0.42;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) f.moveTo(x, y);
        else f.lineTo(x, y);
    }
    f.closePath();
    return f;
}

function extrusion(forme, epaisseur, biseau) {
    const g = new THREE.ExtrudeGeometry(forme, {
        depth: epaisseur,
        bevelEnabled: true,
        bevelThickness: biseau,
        bevelSize: biseau,
        bevelSegments: 3,
        curveSegments: 24,
    });
    g.translate(0, 0, -epaisseur / 2);
    return g;
}

// Le nœud de satin : deux boucles (des anneaux aplatis), un nœud, deux pans.
function creerNoeud(echelle, matiere) {
    matiere = matiere || MATIERES.satin;
    const noeud = new THREE.Group();
    const boucle = new THREE.TorusGeometry(0.3, 0.085, 16, 48);
    [-1, 1].forEach(function (cote) {
        const b = maille(boucle, matiere, noeud);
        b.position.set(cote * 0.33, 0.05, 0);
        b.scale.set(1.2, 0.68, 0.5);
        b.rotation.z = cote * 0.32;
        b.name = "boucle";
        const pan = maille(new RoundedBoxGeometry(0.17, 0.85, 0.035, 2, 0.015), matiere, noeud);
        pan.position.set(cote * 0.2, -0.42, -0.02);
        pan.rotation.z = cote * 0.38;
        pan.name = "pan";
    });
    const centre = maille(new RoundedBoxGeometry(0.27, 0.25, 0.17, 3, 0.07), matiere, noeud);
    centre.position.z = 0.03;
    noeud.scale.setScalar(echelle);
    return noeud;
}


/* ============================================================
   5. LA MAISON
   ============================================================ */

// --- le podium de velours, avec son jonc doré ---
const podium = maille(new THREE.CylinderGeometry(3.25, 3.35, 0.32, 96), MATIERES.velours);
podium.position.y = -0.16;
const jonc = maille(new THREE.TorusGeometry(3.27, 0.03, 10, 160), MATIERES.or);
jonc.rotation.x = Math.PI / 2;

// --- le socle ---
const socle = maille(new RoundedBoxGeometry(LARGEUR + 0.5, SOCLE, PROFONDEUR + 0.5, 4, 0.05), MATIERES.laqueFoncee);
socle.position.y = SOCLE / 2;

// --- le corps ---
const corps = maille(new RoundedBoxGeometry(LARGEUR, HAUTEUR, PROFONDEUR, 5, 0.06), MATIERES.laque);
corps.position.y = Y_MILIEU;

// --- le toit : un triangle « extrudé » sur toute la profondeur ---
const formeToit = new THREE.Shape();
formeToit.moveTo(-LARGEUR / 2 - DEBORD, 0);
formeToit.lineTo(LARGEUR / 2 + DEBORD, 0);
formeToit.lineTo(0, TOIT);
formeToit.closePath();
const geometrieToit = new THREE.ExtrudeGeometry(formeToit, { depth: PROF_TOIT, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 });
geometrieToit.translate(0, 0, -PROF_TOIT / 2);
const toit = maille(geometrieToit, MATIERES.laque);
toit.position.y = Y_HAUT;

// --- le glaçage : des boudins crème sur les arêtes, et des festons ---
(function glacage() {
    const gauche = new THREE.Vector3(-LARGEUR / 2 - DEBORD, Y_HAUT, 0);
    const sommet = new THREE.Vector3(0, Y_HAUT + TOIT, 0);
    const droite = new THREE.Vector3(LARGEUR / 2 + DEBORD, Y_HAUT, 0);
    const feston = collection(new THREE.SphereGeometry(0.085, 14, 10), MATIERES.creme);
    const aplati = new THREE.Vector3(1, 1, 0.55);

    // les deux pignons (avant et arrière)
    [Z_PIGNON, -Z_PIGNON].forEach(function (z) {
        const normale = new THREE.Vector3(0, 0, Math.sign(z));
        const g = gauche.clone().setZ(z);
        const s = sommet.clone().setZ(z);
        const d = droite.clone().setZ(z);
        tube(g, s, 0.075, MATIERES.creme);
        tube(s, d, 0.075, MATIERES.creme);
        tube(g, d, 0.06, MATIERES.creme);
        maille(new THREE.SphereGeometry(0.09, 16, 12), MATIERES.creme).position.copy(s);
        // festons sous les pentes (décalés vers l'intérieur du triangle)
        const pente = new THREE.Vector3().subVectors(s, g).normalize();
        feston.rangee(g, s, 0.16, new THREE.Vector3(pente.y, -pente.x, 0).multiplyScalar(0.075), normale, aplati);
        const pente2 = new THREE.Vector3().subVectors(d, s).normalize();
        feston.rangee(s, d, 0.16, new THREE.Vector3(pente2.y, -pente2.x, 0).multiplyScalar(0.075), normale, aplati);
        // festons qui pendent sous l'avant-toit
        feston.rangee(g, d, 0.16, new THREE.Vector3(0, -0.06, 0), normale, aplati);
    });

    // les avant-toits des côtés, et le faîte
    [-1, 1].forEach(function (cote) {
        const x = cote * (LARGEUR / 2 + DEBORD);
        const a = new THREE.Vector3(x, Y_HAUT, -Z_PIGNON);
        const b = new THREE.Vector3(x, Y_HAUT, Z_PIGNON);
        tube(a, b, 0.06, MATIERES.creme);
        feston.rangee(a, b, 0.16, new THREE.Vector3(0, -0.06, 0), new THREE.Vector3(cote, 0, 0), aplati);
    });
    tube(new THREE.Vector3(0, Y_HAUT + TOIT, -Z_PIGNON), new THREE.Vector3(0, Y_HAUT + TOIT, Z_PIGNON), 0.065, MATIERES.creme);

    // des perles de glaçage le long des 4 arêtes verticales du corps
    const perle = collection(new THREE.SphereGeometry(0.05, 12, 8), MATIERES.creme);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (coin) {
        const x = coin[0] * (LARGEUR / 2 + 0.01);
        const z = coin[1] * (PROFONDEUR / 2 + 0.01);
        perle.rangee(new THREE.Vector3(x, Y_BAS + 0.1, z), new THREE.Vector3(x, Y_HAUT - 0.1, z), 0.13);
    });
    // et le long du bord du socle
    [-1, 1].forEach(function (cote) {
        const z = cote * (PROFONDEUR / 2 + 0.25);
        perle.rangee(new THREE.Vector3(-LARGEUR / 2 - 0.2, SOCLE, z), new THREE.Vector3(LARGEUR / 2 + 0.2, SOCLE, z), 0.13);
        const x = cote * (LARGEUR / 2 + 0.25);
        perle.rangee(new THREE.Vector3(x, SOCLE, -PROFONDEUR / 2 - 0.2), new THREE.Vector3(x, SOCLE, PROFONDEUR / 2 + 0.2), 0.13);
    });

    feston.poser();
    perle.poser();
})();

// --- un cadre crème autour de chaque zone de tiroirs ---
Object.keys(REPERES).forEach(function (nom) {
    const r = REPERES[nom];
    const v = HAUT;
    const demiL = r.largeur / 2 - MARGE + 0.06;
    const demiH = HAUTEUR / 2 - MARGE + 0.06;
    const devant = r.centre.clone().addScaledVector(r.n, 0.02);
    const coins = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (c) {
        return devant.clone().addScaledVector(r.u, c[0] * demiL).addScaledVector(v, c[1] * demiH);
    });
    for (let i = 0; i < 4; i++) {
        tube(coins[i], coins[(i + 1) % 4], 0.045, MATIERES.creme);
        maille(new THREE.SphereGeometry(0.06, 12, 8), MATIERES.or).position.copy(coins[i]);
    }
    // un fond rose derrière les tiroirs : on le voit entre deux tiroirs
    const fond = maille(new THREE.PlaneGeometry(demiL * 2, demiH * 2), MATIERES.rosePale);
    fond.position.copy(r.centre).addScaledVector(r.n, 0.004);
    fond.lookAt(fond.position.clone().add(r.n));
});

// --- la couronne du pignon avant (autour de la case 24) ---
const CENTRE_COURONNE = new THREE.Vector3(0, Y_HAUT + 0.82, Z_PIGNON + 0.01);
(function couronne() {
    const anneau = maille(new THREE.TorusGeometry(0.56, 0.09, 12, 48), VERTS[2]);
    anneau.position.copy(CENTRE_COURONNE);
    // un hasard « reproductible » : la couronne est la même à chaque visite
    let graine = 11;
    function hasard() {
        graine = (graine * 9301 + 49297) % 233280;
        return graine / 233280;
    }
    const feuille = new THREE.SphereGeometry(1, 10, 6);
    VERTS.forEach(function (matiere, indice) {
        const feuilles = collection(feuille, matiere);
        for (let i = 0; i < 22; i++) {
            const angle = hasard() * Math.PI * 2;
            const rayon = 0.56 + (hasard() - 0.5) * 0.16;
            const p = CENTRE_COURONNE.clone().add(new THREE.Vector3(Math.cos(angle) * rayon, Math.sin(angle) * rayon, 0.05 + hasard() * 0.06));
            const normale = new THREE.Vector3(hasard() - 0.5, hasard() - 0.5, 1).normalize();
            feuilles.ajouter(p, normale, new THREE.Vector3(0.12, 0.05, 0.035).multiplyScalar(0.9 + indice * 0.05));
        }
        feuilles.poser();
    });
    const baies = collection(new THREE.SphereGeometry(0.035, 10, 8), MATIERES.baieRose);
    for (let i = 0; i < 14; i++) {
        const angle = (i / 14) * Math.PI * 2 + 0.2;
        baies.ajouter(CENTRE_COURONNE.clone().add(new THREE.Vector3(Math.cos(angle) * 0.62, Math.sin(angle) * 0.62, 0.12)));
    }
    baies.poser();
    const petitNoeud = creerNoeud(0.38);
    petitNoeud.position.copy(CENTRE_COURONNE).add(new THREE.Vector3(0, -0.6, 0.15));
    maison.add(petitNoeud);
})();

// --- l'étoile du sommet (elle s'illumine le 24) ---
const etoile = maille(extrusion(formeEtoile(0.3), 0.06, 0.03), MATIERES.orBrillant);
etoile.position.set(0, Y_HAUT + TOIT + 0.22, Z_PIGNON - 0.1);

// --- la plaque « pour Klara » sur le socle ---
(function plaque() {
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 320;
    const p = c.getContext("2d");
    p.scale(2, 2);   // on dessine comme avant, mais en deux fois plus fin
    const fond = p.createLinearGradient(0, 0, 0, 160);
    fond.addColorStop(0, "#FFFAF3");
    fond.addColorStop(1, "#F3E2CF");
    p.fillStyle = fond;
    p.beginPath();
    p.roundRect(8, 8, 1008, 144, 72);
    p.fill();
    p.strokeStyle = "#C9A060";
    p.lineWidth = 6;
    p.stroke();
    p.lineWidth = 2;
    p.beginPath();
    p.roundRect(22, 22, 980, 116, 58);
    p.stroke();
    p.fillStyle = "#7A4A3B";
    p.font = '96px "Pinyon Script", cursive';
    p.textAlign = "center";
    p.textBaseline = "middle";
    p.fillText("pour " + CONFIG.prenom, 512, 86);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = rendu.capabilities.getMaxAnisotropy();
    const objet = maille(new THREE.PlaneGeometry(1.8, 0.28), new THREE.MeshPhysicalMaterial({ map: texture, roughness: 0.35, clearcoat: 0.6, transparent: true }));
    objet.position.set(0, SOCLE / 2, PROFONDEUR / 2 + 0.255);
    objet.castShadow = false;
})();


/* ============================================================
   6. LES PORTES, LE RUBAN, LE FERMOIR
   ============================================================
   Chaque porte est accrochée à un « pivot » (un groupe vide placé
   sur la charnière). Tourner le pivot fait tourner la porte autour
   de sa charnière, exactement comme une vraie porte.
   ============================================================ */
const DEMI_ZONE = LARGEUR / 2 - MARGE + 0.02;          // 1,72
const HAUTEUR_PORTE = HAUTEUR - 2 * MARGE + 0.04;
const Z_PORTES = PROFONDEUR / 2 + 0.2;
const touchesPortes = [];                               // ce qui ouvre les portes quand on le touche

function papierRaye() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const p = c.getContext("2d");
    for (let i = 0; i < 8; i++) {
        p.fillStyle = i % 2 ? "#FFF3EE" : "#F6CBD5";
        p.fillRect(i * 32, 0, 32, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(3, 1);
    return t;
}
const matiereDoublure = new THREE.MeshPhysicalMaterial({ map: papierRaye(), roughness: 0.6 });

const portes = [-1, 1].map(function (cote) {
    const pivot = new THREE.Group();
    pivot.position.set(cote * DEMI_ZONE, Y_MILIEU, Z_PORTES);
    maison.add(pivot);

    const largeur = DEMI_ZONE;
    const milieu = -cote * largeur / 2;    // la porte part de la charnière vers le centre

    const panneau = maille(new RoundedBoxGeometry(largeur - 0.01, HAUTEUR_PORTE, 0.08, 3, 0.03), MATIERES.laque, pivot);
    panneau.position.x = milieu;
    touchesPortes.push(panneau);

    const doublure = maille(new THREE.PlaneGeometry(largeur - 0.12, HAUTEUR_PORTE - 0.12), matiereDoublure, pivot);
    doublure.position.set(milieu, 0, -0.042);
    doublure.rotation.y = Math.PI;

    // deux arches crème bordées de rose, l'une au-dessus de l'autre
    [0.92, -0.92].forEach(function (y) {
        const arche = maille(extrusion(formeArche(1.26, 1.5), 0.02, 0.012), MATIERES.creme, pivot);
        arche.position.set(milieu, y, 0.055);
        const interieur = maille(extrusion(formeArche(1.04, 1.28), 0.02, 0.01), MATIERES.rosePale, pivot);
        interieur.position.set(milieu, y - 0.02, 0.08);
        touchesPortes.push(arche, interieur);
    });

    const poignee = maille(new THREE.SphereGeometry(0.075, 24, 16), MATIERES.or, pivot);
    poignee.position.set(-cote * (largeur - 0.18), 0, 0.09);

    return pivot;
});

// --- le ruban : une bande de satin + un gros nœud ---
const ruban = new THREE.Group();
maison.add(ruban);
const bande = maille(new THREE.BoxGeometry(0.3, HAUTEUR_PORTE + 0.02, 0.02), MATIERES.satinRuban, ruban);
bande.position.set(0, Y_MILIEU, Z_PORTES + 0.1);
const grosNoeud = creerNoeud(1, MATIERES.satinRuban);
grosNoeud.position.set(0, Y_HAUT - 0.95, Z_PORTES + 0.18);
ruban.add(grosNoeud);
touchesPortes.push(bande);
grosNoeud.traverse(function (o) {
    if (o.isMesh) touchesPortes.push(o);
});

// --- le fermoir : un médaillon en cœur doré (les visites suivantes) ---
const fermoir = maille(extrusion(formeCoeur(), 0.08, 0.03), MATIERES.or);
fermoir.scale.setScalar(0.42);
fermoir.position.set(0, Y_MILIEU, Z_PORTES + 0.1);
const perleFermoir = maille(new THREE.SphereGeometry(0.06, 20, 14), MATIERES.creme);
perleFermoir.position.set(0, Y_MILIEU + 0.01, Z_PORTES + 0.16);
touchesPortes.push(fermoir, perleFermoir);


/* ============================================================
   7. LES TIROIRS
   ============================================================
   Un tiroir = un groupe orienté selon sa façade, qui contient :
   - le « creux » : un rectangle sombre et doré, collé au mur, que
     l'on ne voit que quand le tiroir sort (il est éclairé de l'intérieur) ;
   - la boîte qui sort : la façade laquée, l'étiquette (le numéro,
     dessiné dans un canvas), la perle-bouton, et quatre côtés qui,
     au repos, sont cachés DANS le corps de la maison.
   ============================================================ */
const tiroirs = {};          // jour → { groupe, boite, etiquette, … }
const touchesTiroirs = [];   // les objets qu'un toucher peut atteindre

const ICONE_PAR_TYPE = { surprise: "cadeau", bon: "etoile", mot: "enveloppe", photo: "photo", lien: "musique" };
const imagesIcones = {};

// Les icônes de icones.js sont en SVG : on les transforme en images
// pour pouvoir les dessiner dans le canvas d'une étiquette.
function imageIcone(nom) {
    if (!imagesIcones[nom]) {
        const svg = icone(nom).replace("currentColor", "#C26F84").replace('stroke-width="1.5"', 'stroke-width="1.7"')
            .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ');
        const image = new Image();
        image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        imagesIcones[nom] = image;
    }
    return imagesIcones[nom];
}

function dessinerEtiquette(t) {
    const c = t.canvas;
    const p = c.getContext("2d");
    const w = c.width;
    const h = c.height;
    const rond = t.forme === "rond";
    // k : les traits sont pensés pour 240 px par unité ; on les agrandit d'autant
    const k = w / (t.largeur * 240);
    p.clearRect(0, 0, w, h);

    // le fond pastel, avec un reflet en haut à gauche
    p.save();
    p.beginPath();
    if (rond) p.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
    else p.roundRect(0, 0, w, h, 18 * k);
    p.clip();
    p.fillStyle = COULEURS_TIROIRS[TEINTES[t.jour]];
    p.fillRect(0, 0, w, h);
    const reflet = p.createLinearGradient(0, 0, w * 0.7, h);
    reflet.addColorStop(0, "rgba(255,255,255,0.55)");
    reflet.addColorStop(0.5, "rgba(255,255,255,0)");
    p.fillStyle = reflet;
    p.fillRect(0, 0, w, h);
    p.restore();

    // le double filet doré
    const or = p.createLinearGradient(0, 0, w, h);
    or.addColorStop(0, "#D9B26F");
    or.addColorStop(0.5, "#A9813F");
    or.addColorStop(1, "#E3C489");
    p.strokeStyle = or;
    p.lineWidth = 4 * k;
    p.beginPath();
    if (rond) p.arc(w / 2, h / 2, w / 2 - 22 * k, 0, Math.PI * 2);
    else p.roundRect(16 * k, 16 * k, w - 32 * k, h - 32 * k, 8 * k);
    p.stroke();
    p.lineWidth = 1.5 * k;
    p.beginPath();
    if (rond) p.arc(w / 2, h / 2, w / 2 - 30 * k, 0, Math.PI * 2);
    else p.roundRect(24 * k, 24 * k, w - 48 * k, h - 48 * k, 6 * k);
    p.stroke();

    // le numéro, doré à chaud (ou rose quand la case est ouverte)
    const taille = Math.min(w, h) * (rond ? 0.42 : 0.46);
    const encre = p.createLinearGradient(0, h / 2 - taille / 2, 0, h / 2 + taille / 2);
    if (t.deja) {
        encre.addColorStop(0, "#E39AAE");
        encre.addColorStop(1, "#B05F75");
    } else {
        encre.addColorStop(0, "#CFA55E");
        encre.addColorStop(0.5, "#8F6526");
        encre.addColorStop(1, "#C29650");
    }
    p.fillStyle = encre;
    p.font = "600 " + Math.round(taille) + 'px "Cormorant Garamond", Georgia, serif';
    p.textAlign = "center";
    p.textBaseline = "middle";
    const decalage = t.deja ? -taille * 0.22 : 0;
    p.fillText(String(t.jour), w / 2, h / 2 + decalage);

    // une case ouverte garde le souvenir de ce qu'elle contenait
    if (t.deja) {
        const contenu = contenuDuJour(t.jour) || {};
        const image = imageIcone(contenu.icone || ICONE_PAR_TYPE[contenu.type] || "coeur");
        const cote = taille * 0.42;
        const dessiner = function () {
            p.drawImage(image, w / 2 - cote / 2, h / 2 + taille * 0.28, cote, cote);
            t.texture.needsUpdate = true;
        };
        if (image.complete) dessiner();
        else image.onload = dessiner;
    }
    t.texture.needsUpdate = true;
}

function creerTiroir(jour, largeur, hauteur, position, normale, droite, forme) {
    const groupe = new THREE.Group();
    groupe.position.copy(position);
    // orienter le groupe : x = droite, y = haut, z = vers l'extérieur
    groupe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(droite, HAUT, normale));
    maison.add(groupe);

    const rond = forme === "rond";
    const creux = maille(rond ? new THREE.CircleGeometry(largeur / 2, 40) : new THREE.PlaneGeometry(largeur - 0.02, hauteur - 0.02), MATIERES.creux, groupe);
    creux.position.z = 0.006;
    creux.castShadow = false;

    // la boîte qui bouge (pour la case ronde : la petite porte, sur charnière à gauche)
    const charniere = new THREE.Group();
    groupe.add(charniere);
    const boite = new THREE.Group();
    charniere.add(boite);
    if (rond) {
        charniere.position.x = -largeur / 2;
        boite.position.x = largeur / 2;
    }

    const matiereFace = new THREE.MeshPhysicalMaterial({ color: COULEURS_TIROIRS[TEINTES[jour]], roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15 });
    const face = maille(rond ? new THREE.CylinderGeometry(largeur / 2, largeur / 2, 0.09, 48) : new RoundedBoxGeometry(largeur, hauteur, 0.09, 3, 0.025), matiereFace, boite);
    if (rond) face.rotation.x = Math.PI / 2;
    face.position.z = 0.045;

    // l'étiquette : un canvas devient une texture, posée sur la façade
    const canvas = document.createElement("canvas");
    const resolution = 480;   // pixels par unité : assez pour rester net de près
    canvas.width = Math.round(largeur * resolution);
    canvas.height = Math.round(hauteur * resolution);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = rendu.capabilities.getMaxAnisotropy();
    const matiereEtiquette = new THREE.MeshPhysicalMaterial({
        map: texture,
        transparent: true,
        roughness: 0.3,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
        emissive: 0xFFD08A,
        emissiveMap: texture,      // la lueur suit le dessin
        emissiveIntensity: 0,
    });
    const etiquette = maille(rond ? new THREE.CircleGeometry(largeur / 2 - 0.02, 48) : new THREE.PlaneGeometry(largeur - 0.04, hauteur - 0.04), matiereEtiquette, boite);
    etiquette.position.z = 0.092;
    etiquette.castShadow = false;

    const bouton = maille(new THREE.SphereGeometry(0.045, 16, 12), MATIERES.or, boite);
    bouton.position.set(0, rond ? -largeur * 0.3 : -hauteur / 2 + Math.min(0.16, hauteur * 0.16), 0.11);
    if (rond) bouton.visible = false;

    // les côtés de la boîte : cachés dans le mur au repos
    if (!rond) {
        const profondeur = 0.75;
        const epaisseur = 0.03;
        [[0, hauteur / 2 - epaisseur / 2, largeur - 0.06, epaisseur], [0, -hauteur / 2 + epaisseur / 2, largeur - 0.06, epaisseur],
            [-largeur / 2 + 0.03 + epaisseur / 2, 0, epaisseur, hauteur - 0.06], [largeur / 2 - 0.03 - epaisseur / 2, 0, epaisseur, hauteur - 0.06]]
            .forEach(function (c) {
                const cote = maille(new THREE.BoxGeometry(c[2], c[3], profondeur), MATIERES.interieur, boite);
                cote.position.set(c[0], c[1], -profondeur / 2);
            });
    }

    [face, etiquette, bouton].forEach(function (o) {
        o.userData.jour = jour;
        touchesTiroirs.push(o);
    });

    const t = {
        jour: jour, forme: forme, groupe: groupe, charniere: charniere, boite: boite,
        etiquette: etiquette, canvas: canvas, texture: texture,
        normale: normale.clone(), largeur: largeur, hauteur: hauteur,
        sortie: 0, sortieCible: 0, lueur: 0, deja: null, secousse: 0, rebond: 0,
    };
    tiroirs[jour] = t;
    return t;
}

function construireTiroirs() {
    Object.keys(FACADES).forEach(function (nom) {
        const facade = FACADES[nom];
        const repere = REPERES[nom];
        const zoneL = repere.largeur - 2 * MARGE;
        const zoneH = HAUTEUR - 2 * MARGE;
        const colonne = zoneL / facade.colonnes;
        const ligne = zoneH / facade.lignes;
        facade.cases.forEach(function (c) {
            const largeur = c[2] * colonne - ECART;
            const hauteur = c[3] * ligne - ECART;
            const u = -zoneL / 2 + (c[0] + c[2] / 2) * colonne;
            const v = zoneH / 2 - (c[1] + c[3] / 2) * ligne;
            const position = repere.centre.clone().addScaledVector(repere.u, u).addScaledVector(HAUT, v);
            const forme = c[2] > 1 ? "large" : c[3] > 1 ? "haut" : null;
            creerTiroir(c[4], largeur, hauteur, position, repere.n, repere.u, forme);
        });
    });
    // la case 24 : la fenêtre ronde au cœur de la couronne
    creerTiroir(24, 0.74, 0.74, CENTRE_COURONNE.clone().add(new THREE.Vector3(0, 0, 0.02)), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), "rond");
}


/* ============================================================
   8. LA NEIGE
   ============================================================ */
const neige = (function () {
    const nombre = MOUVEMENT_REDUIT ? 150 : 520;
    const positions = new Float32Array(nombre * 3);
    const vitesses = new Float32Array(nombre);
    for (let i = 0; i < nombre; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 22;
        positions[i * 3 + 1] = Math.random() * 14 - 1;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 22;
        vitesses[i] = 0.25 + Math.random() * 0.55;
    }
    const geometrie = new THREE.BufferGeometry();
    geometrie.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    // un flocon flou dessiné dans un petit canvas
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const p = c.getContext("2d");
    const d = p.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, "rgba(255,248,240,1)");
    d.addColorStop(0.4, "rgba(255,248,240,0.6)");
    d.addColorStop(1, "rgba(255,248,240,0)");
    p.fillStyle = d;
    p.fillRect(0, 0, 64, 64);
    const texture = new THREE.CanvasTexture(c);

    const points = new THREE.Points(geometrie, new THREE.PointsMaterial({
        size: 0.09, map: texture, transparent: true, depthWrite: false, opacity: 0.85,
    }));
    scene.add(points);

    return function animer(dt, temps) {
        for (let i = 0; i < nombre; i++) {
            positions[i * 3 + 1] -= vitesses[i] * dt;
            positions[i * 3] += Math.sin(temps * 0.6 + i) * 0.12 * dt;
            if (positions[i * 3 + 1] < -1) positions[i * 3 + 1] = 13;
        }
        geometrie.attributes.position.needsUpdate = true;
    };
})();


/* ============================================================
   9. LES ANIMATIONS
   ============================================================
   animer(durée, fonction) appelle fonction(t) à chaque image, avec
   t qui va de 0 à 1, et renvoie une promesse : on peut donc écrire
   « await animer(800, …) » pour enchaîner les étapes.
   ============================================================ */
const animations = new Set();
const douceur = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const sortieDouce = function (t) { return 1 - Math.pow(1 - t, 3); };

function animer(duree, fonction, courbe) {
    return new Promise(function (resoudre) {
        if (MOUVEMENT_REDUIT) duree = Math.min(duree, 60);
        animations.add({ debut: performance.now(), duree: duree, fonction: fonction, courbe: courbe || douceur, resoudre: resoudre });
    });
}

let ouverturePortes = 0;
let portesOuvertes = false;
let occupe = false;
let rappels = {};
const controles = new OrbitControls(camera, toile);

function poserPortes() {
    portes[0].rotation.y = -ANGLE_PORTES * ouverturePortes;
    portes[1].rotation.y = ANGLE_PORTES * ouverturePortes;
}

function mettreAJourFermoir() {
    const visible = ETAT.rubanDenoue() && !portesOuvertes;
    fermoir.visible = visible;
    perleFermoir.visible = visible;
    ruban.visible = !ETAT.rubanDenoue();
}

// La caméra : on garde en mémoire où elle était avant de s'approcher d'un tiroir.
let cameraAvant = null;

function deplacerCamera(position, cible, duree) {
    const p0 = camera.position.clone();
    const c0 = controles.target.clone();
    return animer(duree, function (t) {
        camera.position.lerpVectors(p0, position, t);
        controles.target.lerpVectors(c0, cible, t);
    });
}

function approcher(t) {
    cameraAvant = { position: camera.position.clone(), cible: controles.target.clone() };
    const centre = new THREE.Vector3();
    t.etiquette.getWorldPosition(centre);
    // on reste du même côté que la caméra, mais bien plus près, face au tiroir
    const distance = Math.max(4.5, distanceIdeale * 0.42);
    const position = centre.clone().addScaledVector(t.normale, distance).add(new THREE.Vector3(0, 0.6, 0));
    return deplacerCamera(position, centre, 850);
}

function reculer() {
    if (!cameraAvant) return Promise.resolve();
    const retour = cameraAvant;
    cameraAvant = null;
    return deplacerCamera(retour.position, retour.cible, 800);
}

// Où se trouve un tiroir à l'écran ? (pour que la carte sorte de LUI)
// carte.js appelle getBoundingClientRect() : on lui fournit un objet qui
// projette les quatre coins de l'étiquette sur l'écran.
function rectangleEcran(t) {
    return {
        getBoundingClientRect: function () {
            const cadre = toile.getBoundingClientRect();
            let gauche = Infinity, haut = Infinity, droite = -Infinity, bas = -Infinity;
            [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) {
                const p = new THREE.Vector3(c[0] * t.largeur / 2, c[1] * t.hauteur / 2, 0);
                t.etiquette.localToWorld(p);
                p.project(camera);
                const x = cadre.left + (p.x + 1) / 2 * cadre.width;
                const y = cadre.top + (1 - p.y) / 2 * cadre.height;
                gauche = Math.min(gauche, x);
                droite = Math.max(droite, x);
                haut = Math.min(haut, y);
                bas = Math.max(bas, y);
            });
            return { left: gauche, top: haut, width: droite - gauche, height: bas - haut, right: droite, bottom: bas };
        },
    };
}


/* ============================================================
   10. LES GESTES
   ============================================================
   OrbitControls fait tourner la caméra AUTOUR du coffret quand on
   glisse le doigt (et zoome au pincement). Pour distinguer « je
   tourne » de « je touche un tiroir », on regarde si le doigt a
   bougé entre l'appui et le relâchement.
   ============================================================ */
controles.enablePan = false;
controles.enableDamping = true;       // l'inertie : le coffret continue un peu sur sa lancée
controles.dampingFactor = 0.07;
controles.rotateSpeed = 0.75;
controles.minPolarAngle = 0.6;        // on ne passe ni au-dessus…
controles.maxPolarAngle = 1.62;       // … ni en dessous
controles.autoRotateSpeed = 0.6;

let distanceIdeale = 14;

function cadrer() {
    const largeur = window.innerWidth;
    const hauteur = window.innerHeight;
    rendu.setSize(largeur, hauteur, false);
    composition.setSize(largeur, hauteur);
    halo.resolution.set(largeur / 2, hauteur / 2);
    camera.aspect = largeur / hauteur;
    camera.updateProjectionMatrix();

    // La distance pour que tout le coffret tienne à l'écran,
    // dans la largeur comme dans la hauteur (+ place pour l'en-tête).
    const demiVertical = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const demiHorizontal = demiVertical * camera.aspect;
    distanceIdeale = Math.max(4.6 / demiVertical, 2.9 / demiHorizontal);
    controles.minDistance = distanceIdeale * 0.55;
    controles.maxDistance = distanceIdeale * 1.35;
}

const rayon = new THREE.Raycaster();

// Ce qui ARRÊTE un toucher : sans ça, toucher la façade ouvrirait le
// tiroir du dos, juste derrière (le rayon traverserait la maison).
const bloqueurs = [corps, toit, socle, podium];
portes.forEach(function (pivot) {
    pivot.traverse(function (o) {
        if (o.isMesh) bloqueurs.push(o);
    });
});

// Un objet est-il vraiment visible ? (lui ET tous ses parents)
function visible(objet) {
    for (let o = objet; o; o = o.parent) {
        if (!o.visible) return false;
    }
    return true;
}
let appui = null;

toile.addEventListener("pointerdown", function (e) {
    appui = { x: e.clientX, y: e.clientY, temps: performance.now() };
    controles.autoRotate = false;
    SONS.reveiller();
});

toile.addEventListener("pointerup", function (e) {
    if (!appui) return;
    const bouge = Math.hypot(e.clientX - appui.x, e.clientY - appui.y);
    const duree = performance.now() - appui.temps;
    appui = null;
    if (bouge > 8 || duree > 600 || occupe) return;

    const cadre = toile.getBoundingClientRect();
    const souris = new THREE.Vector2(
        ((e.clientX - cadre.left) / cadre.width) * 2 - 1,
        -((e.clientY - cadre.top) / cadre.height) * 2 + 1
    );
    rayon.setFromCamera(souris, camera);
    const actifs = portesOuvertes ? [] : touchesPortes.filter(visible);
    const cibles = touchesTiroirs.concat(actifs, bloqueurs.filter(function (o) { return actifs.indexOf(o) === -1; }));
    const touche = rayon.intersectObjects(cibles, false)[0];
    if (!touche) return;
    if (bloqueurs.indexOf(touche.object) !== -1 && actifs.indexOf(touche.object) === -1) return;

    if (touche.object.userData.jour) {
        ouvrirCase(touche.object.userData.jour);
    } else {
        ouvrirPortes();
    }
});


/* --- ouvrir les portes (avec le ruban la première fois) --- */
async function ouvrirPortes() {
    if (portesOuvertes || occupe) return;

    if (dernierJourOuvrable() === 0) {
        SONS.verrou();
        const cible = ETAT.rubanDenoue() ? fermoir : grosNoeud;
        animer(450, function (t) {
            cible.rotation.z = Math.sin(t * Math.PI * 4) * 0.12 * (1 - t);
        });
        if (rappels.refus) rappels.refus(1);
        return;
    }

    occupe = true;
    if (!ETAT.rubanDenoue()) {
        // le nœud se défait, le ruban tombe
        SONS.ruban();
        const boucles = grosNoeud.children.filter(function (o) { return o.name === "boucle"; });
        await animer(950, function (t) {
            const a = sortieDouce(Math.min(1, t * 1.6));
            boucles.forEach(function (b, i) {
                const cote = i === 0 ? -1 : 1;
                b.scale.set(1.2 * (1 - a), 0.68 * (1 - a * 0.6), 0.5);
                b.position.x = cote * 0.33 * (1 - a * 0.7);
            });
            grosNoeud.scale.setScalar(1 - t * t);
            grosNoeud.rotation.z = t * 0.6;
            bande.scale.y = 1 - t * 0.7;
            bande.position.y = Y_MILIEU - t * t * 1.8;
            MATIERES.satinRuban.opacity = 1 - t * t;
        }, function (t) { return t; });
        ETAT.denouerRuban();
        mettreAJourFermoir();
        MATIERES.satinRuban.opacity = 1;
    } else {
        // le fermoir saute
        await animer(320, function (t) {
            fermoir.position.z = Z_PORTES + 0.1 + t * 0.5;
            fermoir.position.y = Y_MILIEU + t * 0.3;
            fermoir.rotation.z = -t * 0.5;
            perleFermoir.position.copy(fermoir.position).add(new THREE.Vector3(0, 0.01, 0.06));
        }, sortieDouce);
    }

    SONS.portes();
    portesOuvertes = true;
    mettreAJourFermoir();
    await animer(1500, function (t) {
        ouverturePortes = t;
        poserPortes();
        lumiereInterieure.intensity = Math.sin(Math.min(1, t * 1.3) * Math.PI) * 9 + t * 1.5;
    });
    occupe = false;
    if (rappels.portesOuvertes) rappels.portesOuvertes();
}


/* --- ouvrir un tiroir --- */
async function ouvrirCase(jour) {
    if (occupe) return;
    const t = tiroirs[jour];
    if (!t) return;

    if (!estOuvrable(jour)) {
        SONS.verrou();
        t.secousse = 1;
        if (rappels.refus) rappels.refus(jour);
        return;
    }

    occupe = true;
    controles.enabled = false;
    const premiereFois = !ETAT.estOuverte(jour);

    SONS.tiroir();
    await Promise.all([approcher(t), attendre(250).then(function () { t.sortieCible = 1; })]);
    ETAT.ouvrir(jour);

    await CARTE.montrer(jour, rectangleEcran(t), premiereFois);

    t.sortieCible = 0;
    rafraichir();
    await reculer();
    controles.enabled = true;
    occupe = false;
    if (rappels.carteFermee) rappels.carteFermee(jour, premiereFois);
}


/* --- l'état de chaque tiroir --- */
function rafraichir() {
    const dernier = dernierJourOuvrable();
    for (let jour = 1; jour <= 24; jour++) {
        const t = tiroirs[jour];
        const ouvrable = estOuvrable(jour);
        const deja = ETAT.estOuverte(jour);
        // la lueur : forte pour la case du jour, douce pour une case oubliée
        t.lueur = ouvrable && !deja ? (jour === dernier ? 1 : 0.5) : 0;
        if (t.deja !== deja) {
            t.deja = deja;
            dessinerEtiquette(t);
        }
    }
    const noel = ETAT.estOuverte(24);
    MATIERES.orBrillant.emissiveIntensity = noel ? 4 : 0.9;
}

function celebrer(jour) {
    const t = tiroirs[jour];
    if (!t) return;
    t.rebond = 1;
    const r = rectangleEcran(t).getBoundingClientRect();
    DECOR.eclater(r.left + r.width / 2, r.top + r.height / 2, 40, 0.6);
    SONS.scintille();
}


/* ============================================================
   LA BOUCLE : 60 fois par seconde
   ============================================================ */
let precedent = performance.now();

function boucle(maintenantMs) {
    const dt = Math.min((maintenantMs - precedent) / 1000, 0.05);
    precedent = maintenantMs;
    const temps = maintenantMs / 1000;

    animations.forEach(function (a) {
        const t = Math.min(1, (maintenantMs - a.debut) / a.duree);
        a.fonction(a.courbe(t));
        if (t >= 1) {
            animations.delete(a);
            a.resoudre();
        }
    });

    for (let jour = 1; jour <= 24; jour++) {
        const t = tiroirs[jour];
        // glisser en douceur vers la position voulue
        const entrouvert = t.forme === "rond" ? 0.25 : SORTIE_DEJA / SORTIE_TIROIR;
        const cible = t.sortieCible === 1 ? 1 : (t.deja ? entrouvert : 0);
        t.sortie += (cible - t.sortie) * Math.min(1, dt * 7);
        if (t.forme === "rond") {
            // charnière à gauche : un angle négatif ouvre la petite porte vers nous
            t.charniere.rotation.y = -t.sortie * 2.0;
        } else {
            t.boite.position.z = t.sortie * SORTIE_TIROIR;
        }
        // la secousse « pas encore »
        if (t.secousse > 0) {
            t.secousse = Math.max(0, t.secousse - dt * 2.4);
            t.boite.rotation.z = Math.sin(t.secousse * 30) * 0.07 * t.secousse;
        }
        // le petit bond d'une case qui vient de s'ouvrir
        if (t.rebond > 0) {
            t.rebond = Math.max(0, t.rebond - dt * 1.2);
            t.boite.scale.setScalar(1 + Math.sin(t.rebond * Math.PI) * 0.12);
        }
        // la lueur qui respire
        t.etiquette.material.emissiveIntensity = t.lueur ? t.lueur * (1.5 + 1.0 * Math.sin(temps * (t.lueur === 1 ? 3.2 : 2))) : 0;
    }

    // l'étoile tourne doucement sur elle-même
    etoile.rotation.y = temps * (ETAT.estOuverte(24) ? 1.2 : 0.35);

    neige(dt, temps);
    controles.update();
    composition.render();
    requestAnimationFrame(boucle);
}


/* ============================================================
   11. LANCEMENT, ET L'API POUR decembre.js
   ============================================================ */
async function demarrer() {
    // On attend les polices avant de dessiner les étiquettes : sinon
    // les numéros seraient dessinés dans une police de secours.
    try {
        await Promise.race([
            Promise.all([
                document.fonts.load('600 64px "Cormorant Garamond"'),
                document.fonts.load('64px "Pinyon Script"'),
            ]),
            attendre(2500),
        ]);
    } catch (erreur) {
        // tant pis, police de secours
    }

    construireTiroirs();

    // Les reflets de l'environnement : discrets sur la laque, le satin,
    // le glaçage… et francs sur l'or (c'est eux qui le font briller).
    scene.traverse(function (o) {
        if (!o.isMesh || !o.material || o.material.metalness === 1) return;
        o.material.envMapIntensity = 0.35;
    });

    mettreAJourFermoir();
    poserPortes();
    cadrer();
    window.addEventListener("resize", cadrer);

    // la caméra de départ : face au coffret, un peu au-dessus
    controles.target.set(0, 3.15, 0);
    camera.position.set(0, 4.6, distanceIdeale);

    window.COFFRET = {
        construire: function (fonctions) {
            rappels = fonctions || {};
            rafraichir();
        },
        rafraichir: rafraichir,
        celebrer: celebrer,
        portesOuvertes: function () {
            return portesOuvertes;
        },
    };

    requestAnimationFrame(function (t) {
        precedent = t;
        boucle(t);
        document.body.classList.add("pret");
    });

    window.lancerDecembre();
}

demarrer();
