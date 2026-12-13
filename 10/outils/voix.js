/* ============================================================
   outils/voix.js — à lancer depuis le dossier 10 :

       node outils/voix.js

   1. Relève toutes les répliques des peluches (sauf Bob, et sauf
      la narration) dans js/*.js, et écrit assets/voix/A_ENREGISTRER.md :
      pour chaque peluche, sa voix à imiter puis ses répliques, chacune
      avec le NOM DE FICHIER à donner à l'enregistrement.
   2. Regarde quels fichiers sont déjà dans assets/voix et écrit
      js/voix_dispo.js, la liste que lit le jeu.

   Relancer après avoir déposé de nouveaux fichiers audio.

   GÉNÉRER (Piper par défaut, voir REGLAGES et EMOTIONS plus bas) :

       node outils/voix.js --echantillon      3 répliques par peluche
       node outils/voix.js --generer          toutes celles qui manquent

   Les indications de jeu (« en chuchotant »…) se mettent dans
   outils/voix_directions.json, champ « jeu ». Le script reprend là
   où il s'est arrêté : un quota atteint n'est pas grave.

   Avec Gemini (10 répliques par jour en gratuit) : --moteur gemini
   et export GEMINI_API_KEY=ta_clé (aistudio.google.com).

   Pour Piper, il faut piper (pip install piper-tts, dans le venv activé) et
   ffmpeg. Les modèles .onnx sont cherchés dans ~/piper-voix, ou
   dans le dossier donné par la variable PIPER_VOIX.
   Pour réécouter une peluche après un réglage : supprimer ses
   fichiers (voir A_ENREGISTRER.md) et relancer.
   ============================================================ */
const fs = require("fs");
const os = require("os");
const { spawnSync } = require("child_process");
const path = require("path");

const RACINE = path.join(__dirname, "..");
const DOSSIER_VOIX = path.join(RACINE, "assets", "voix");
// Bob parle aussi, depuis les voix ElevenLabs (avec Piper, il restait muet).
const MUETS = [];
const EXTENSIONS = [".mp3", ".ogg", ".wav", ".m4a"];

// Ce qu'on décrit à l'outil de synthèse vocale, peluche par peluche.
const PORTRAITS = {
    bob:    "Grand ours brun, le héros, garçon. Voix masculine jeune et chaude, assurée, phrases courtes et franches, jamais ironique. Calme même dans le danger ; bafouille seulement quand il parle de Rosy.",
    bluey:  "Tout petit ourson bleu, garçon. Voix très aiguë d'enfant de 5 ans, surexcitée, parle vite, crie souvent. Débit rapide.",
    fraisy: "Petite lapine, oreilles en fraise. Voix aiguë de petite fille, espiègle, gourmande, rieuse, un peu chaotique.",
    cakey:  "Grande peluche, fille, l'âme de la fête. Voix féminine chaleureuse et enjouée, malicieuse (elle garde des surprises).",
    rosy:   "Lapine blanche avec une rose. Voix féminine douce, tendre, posée, un peu rêveuse.",
    samsam: "Très gros ourson gris en pyjama, garçon. Voix grave, lente, gentille et rassurante, un peu timide.",
    doudou: "Très vieil ourson abîmé, le sage. Voix masculine âgée, grave et un peu éraillée, calme, parle lentement.",
    barty: "Minuscule ourson, le sosie de Cakey en tout petit, garçon. Voix de tout petit enfant (3-4 ans), douce, émerveillée, un peu lente. Jamais criard (c'est Bluey qui crie).",
    bernard: "Petit chien en peluche, garçon. Un peu timide, très tranquille, drôle sans le faire exprès. Petite voix posée et détendue, jamais pressée, pince-sans-rire.",
};

// Piper, peluche par peluche. À régler À L'OREILLE :
//   modele   le fichier .onnx (sans extension) dans ~/piper-voix
//   locuteur pour les modèles à plusieurs voix (upmc : 0 ou 1)
//   lenteur  --length-scale de Piper : > 1 plus lent, < 1 plus rapide
//   hauteur  1 = naturelle, 1.4 = bien plus aigu, 0.8 = plus grave
const REGLAGES = {
    // Sans changer la hauteur, une voix d'adulte reste une voix d'adulte :
    // les petits (Bluey, Fraisy) prennent donc des voix féminines rapides.
    // Cinq voix pour six peluches : deux paires se partagent une voix et
    // se distinguent par le débit.
    bluey:  { modele: "fr_FR-siwis-medium", lenteur: 0.85, hauteur: 1.12 },   // la seule exception : le plus petit
    fraisy: { modele: "fr_FR-upmc-medium",  locuteur: 0, lenteur: 0.88 },
    cakey:  { modele: "fr_FR-siwis-medium", lenteur: 0.97 },
    rosy:   { modele: "fr_FR-upmc-medium",  locuteur: 0, lenteur: 1.1 },
    samsam: { modele: "fr_FR-upmc-medium",  locuteur: 1, lenteur: 1.08 },
    doudou: { modele: "fr_FR-tom-medium",   lenteur: 1.12 },
};

// L'émotion, pour Piper. Il ne comprend pas « dis-le tristement » : on
// joue sur ce qu'il sait régler.
//   lenteur  le débit (excité = plus vite, triste = plus lent)
//   bruit    --noise-scale, la variation de l'intonation (0.667 par
//            défaut) : plus haut = plus vivant, mais trop haut = bizarre
// On la devine d'après l'indication de jeu (voix_directions.json) si
// elle existe, sinon d'après la ponctuation du texte.
const EMOTIONS = [
    { mots: /cri|hurl|excit|joie|panique|vite|enthousias/i, lenteur: 0.88, bruit: 0.85 },
    { mots: /chuchot|tout bas|murmur/i,                      lenteur: 1.15, bruit: 0.5 },
    { mots: /trist|larme|doux|douce|tendre|ému|las/i,         lenteur: 1.12, bruit: 0.6 },
    { mots: /colère|énerv|sec|ferme/i,                       lenteur: 0.95, bruit: 0.75 },
];
function emotionPiper(texte, jeu) {
    for (const e of EMOTIONS) if (jeu && e.mots.test(jeu)) return e;
    const lettres = texte.replace(/[^\p{L}]/gu, "");
    const majuscules = lettres.length > 3 && lettres === lettres.toUpperCase();
    if (majuscules || /!/.test(texte)) return { lenteur: 0.9, bruit: 0.8 };   // ça crie
    if (/\.\.\.|…/.test(texte))       return { lenteur: 1.08, bruit: 0.6 };   // ça hésite
    return { lenteur: 1, bruit: 0.667 };
}

// Ce que Piper PRONONCE — le texte affiché et l'empreinte, eux, ne
// changent pas. Les points de suspension en tête (« ...Bob. ») et les
// tirets de phrase coupée (« C'est— ») le font bafouiller.
function texteAPrononcer(texte) {
    return texte
        .replace(/^[\s.…—-]+/, "")              // « ...Bob. » -> « Bob. »
        .replace(/\s*[—–]\s*$/, "...")          // « C'est— » -> « C'est... »
        .replace(/\s*[—–]\s*/g, ", ")           // tiret au milieu -> virgule
        .replace(/…/g, "...")
        .replace(/([!?])[!?]+/g, "$1")           // « !!! » -> « ! »
        // Un mot en MAJUSCULES risque d'être épelé comme un sigle.
        .replace(/\p{Lu}{2,}/gu, m => m[0] + m.slice(1).toLowerCase());   // BOB -> Bob
}

// Un mot seul (« Bob. », « Oui. ») ou une onomatopée (« Mmmh. », « Oh ! »)
// sort mal d'une synthèse vocale : trop court pour qu'elle trouve son
// intonation. Ces répliques ne sont pas doublées et gardent le babillage,
// qui les rend d'ailleurs mieux qu'une voix.
const ONOMATOPEES = /^(oh+|ah+|eh+|hé+|hm+|mm+h*|euh+|pff+|oups|ouf|aïe|bah|ben|hein)$/i;
function tropCourt(texte) {
    const mots = texte.split(/\s+/).map(m => m.replace(/[^\p{L}'0-9]/gu, "")).filter(Boolean);
    return mots.length <= 1 || mots.every(m => ONOMATOPEES.test(m));
}

// FNV-1a 32 bits — IDENTIQUE à empreinteVoix() de js/voix.js.
function empreinteVoix(qui, texte) {
    const s = (qui + "|" + texte).normalize("NFC");
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
}

// 1. Relever les répliques ------------------------------------
const MOTIF = /qui:\s*"(\w+)"\s*,\s*texte:\s*"((?:[^"\\]|\\.)*)"/g;
const repliques = {};   // qui -> [{ cle, texte, source }]
const vues = new Set();

// Les cris pendant la descente (acte III) et le combat (acte IV) :
//   crierDEnHaut("cakey", "Doucement, Bob !")
//   crierDeLaFenetre("bluey", ["ELLE ARRIVE !!", "ATTENTION !!", ...][n % 4])
// Ils ne passent pas par une boîte de dialogue : le jeu les précharge
// au début de la scène grâce à VOIX_CRIS (voir js/voix_dispo.js).
const MOTIF_CRI = /crier(?:DEnHaut|DeLaFenetre)\(\s*"(\w+)"\s*,\s*("(?:[^"\\]|\\.)*"|\[[^\]]*\])/g;
const CHAINE = /"((?:[^"\\]|\\.)*)"/g;
const cris = {};        // fichier -> [[qui, texte]]

// Avec ElevenLabs, même « Bon. » ou « Mmmh. » sonne bien : tout est
// doublé (Evan : « absolument toutes les répliques »). Seuls les
// silences (« ... », sans une lettre) restent sans voix.
function relever(qui, brut, f, estCri) {
    if (MUETS.includes(qui)) return;
    const texte = JSON.parse('"' + brut.replace(/\\'/g, "'") + '"');
    if (!/\p{L}/u.test(texte)) return;   // « ... » : un silence, rien à dire
    const cle = empreinteVoix(qui, texte);
    if (estCri) (cris[f] = cris[f] || []).push([qui, texte]);
    if (vues.has(cle)) return;
    vues.add(cle);
    (repliques[qui] = repliques[qui] || []).push({ cle, texte, source: f });
}

fs.readdirSync(path.join(RACINE, "js")).filter(f => f.endsWith(".js")).sort().forEach(function (f) {
    const code = fs.readFileSync(path.join(RACINE, "js", f), "utf8");
    let m;
    while ((m = MOTIF.exec(code))) relever(m[1], m[2], f, false);
    while ((m = MOTIF_CRI.exec(code))) {
        let c;
        while ((c = CHAINE.exec(m[2]))) relever(m[1], c[1], f, true);
    }
});
// Les répliques de REACTIONS (acte III) sont criées aussi.
(repliques ? Object.keys(repliques) : []).forEach(function (qui) {
    repliques[qui].filter(x => x.source === "acte3.js").forEach(function (x) {
        (cris["acte3.js"] = cris["acte3.js"] || []).push([qui, x.texte]);
    });
});

fs.mkdirSync(DOSSIER_VOIX, { recursive: true });
const presents = {};
fs.readdirSync(DOSSIER_VOIX).forEach(function (f) {
    const ext = path.extname(f).toLowerCase();
    if (EXTENSIONS.includes(ext)) presents[path.basename(f, ext)] = f;
});

// 2. Les indications de jeu, réplique par réplique ---------------
// outils/voix_directions.json : [{ cle, qui, texte, jeu }], par peluche.
// Le script tient qui/texte à jour ; « jeu » est à remplir (à la main
// ou par une IA) : « en chuchotant, au bord des larmes »… Vide = rien.
// Ces indications vivent ICI et pas dans le texte du jeu : sinon elles
// s'afficheraient à l'écran, et changeraient l'empreinte de la réplique.
const FICHIER_DIRECTIONS = path.join(__dirname, "voix_directions.json");
const anciennes = {};
if (fs.existsSync(FICHIER_DIRECTIONS)) {
    JSON.parse(fs.readFileSync(FICHIER_DIRECTIONS, "utf8")).forEach(d => { anciennes[d.cle] = d.jeu; });
}
const directions = {};   // empreinte -> indication
const tableau = [];
Object.keys(repliques).sort().forEach(function (qui) {
    repliques[qui].forEach(function (x) {
        directions[x.cle] = anciennes[x.cle] || "";
        tableau.push({ cle: x.cle, qui: qui, texte: x.texte, jeu: directions[x.cle] });
    });
});
// Une réplique par ligne : lisible, et facile à faire remplir par une IA.
fs.writeFileSync(FICHIER_DIRECTIONS, "[\n" + tableau.map(d => " " + JSON.stringify(d)).join(",\n") + "\n]\n");

// 3. Générer (seulement avec --generer / --echantillon) ----------
const ECHANTILLON = process.argv.includes("--echantillon");
const i_moteur = process.argv.indexOf("--moteur");
const MOTEUR = i_moteur > 0 ? process.argv[i_moteur + 1] : "piper";
const attendre = ms => new Promise(r => setTimeout(r, ms));

function verifierFfmpeg() {
    const f = spawnSync("ffmpeg", ["-hide_banner", "-filters"], { encoding: "utf8" });
    if (f.error) { console.error("ffmpeg introuvable."); process.exit(1); }
    // rubberband change la hauteur sans changer la vitesse. Sans lui,
    // on accélère le son (effet « chipmunk ») : moins propre, mais ça marche.
    return /rubberband/.test(f.stdout);
}

// Du son brut (entree, avec ses options d'entrée ffmpeg) à un .mp3 à la bonne hauteur.
function versMp3(optionsEntree, entree, frequence, hauteur, sortie, rubberband) {
    const args = ["-y", "-loglevel", "error"].concat(optionsEntree, ["-i", entree]);
    if (hauteur && hauteur !== 1) {
        args.push("-af", rubberband
            ? "rubberband=pitch=" + hauteur
            : "asetrate=" + frequence + "*" + hauteur + ",aresample=" + frequence);
    }
    args.push("-ac", "1", "-codec:a", "libmp3lame", "-q:a", "6", sortie);
    const f = spawnSync("ffmpeg", args, { encoding: "utf8" });
    if (f.status !== 0) { console.error("\nffmpeg a échoué :\n" + f.stderr); process.exit(1); }
}

function aGenerer(qui) {
    let liste = repliques[qui].filter(x => !presents[x.cle]);
    return ECHANTILLON ? liste.slice(0, 3) : liste;
}

async function genererPiper() {
    const dossierModeles = process.env.PIPER_VOIX || path.join(os.homedir(), "piper-voix");
    const rubberband = verifierFfmpeg();
    const tmp = path.join(os.tmpdir(), "voix_peluche.wav");

    Object.keys(repliques).sort().forEach(function (qui) {
        const r = REGLAGES[qui];
        if (!r) { console.warn("Pas de réglage pour " + qui + ", ignoré."); return; }
        const modele = path.join(dossierModeles, r.modele + ".onnx");
        if (!fs.existsSync(modele)) { console.error("Modèle introuvable : " + modele); process.exit(1); }

        // La fréquence d'échantillonnage du modèle (16 000 pour « low », 22 050 sinon).
        const frequence = JSON.parse(fs.readFileSync(modele + ".json", "utf8")).audio.sample_rate;
        const liste = aGenerer(qui);
        liste.forEach(function (x, i) {
            process.stdout.write("\r" + qui + " " + (i + 1) + "/" + liste.length + "   ");
            const emo = emotionPiper(x.texte, directions[x.cle]);
            const args = ["-m", "piper", "-m", modele, "-f", tmp,
                "--length-scale", String(+(r.lenteur * emo.lenteur).toFixed(2)),
                "--noise-scale", String(emo.bruit)];
            if (r.locuteur !== undefined) args.push("--speaker", String(r.locuteur));
            // Le texte passe par l'entrée standard : marche avec toutes les versions de Piper.
            const p = spawnSync(process.env.PIPER_PYTHON || "python3", args, { input: texteAPrononcer(x.texte), encoding: "utf8" });
            if (p.status !== 0) { console.error("\nPiper a échoué :\n" + p.stderr); process.exit(1); }
            versMp3([], tmp, frequence, r.hauteur || 1, path.join(DOSSIER_VOIX, x.cle + ".mp3"), rubberband);
            presents[x.cle] = x.cle + ".mp3";
        });
        if (liste.length) console.log("");
    });
}

// Gemini : une voix de base par peluche (voir la liste des voix dans
// la doc « Gemini speech generation »), son portrait comme consigne,
// et l'indication de jeu de la réplique (voix_directions.json).
const GEMINI = {
    bluey:  { voix: "Fenrir",     hauteur: 1.15 },
    fraisy: { voix: "Leda",       hauteur: 1.1 },
    cakey:  { voix: "Laomedeia",  hauteur: 1 },
    rosy:   { voix: "Achernar",   hauteur: 1 },
    samsam: { voix: "Umbriel",    hauteur: 0.95 },
    doudou: { voix: "Algenib",    hauteur: 1 },
};

function consigneGemini(qui, x) {
    const jeu = directions[x.cle];
    return "Tu doubles " + qui + ", une peluche dans un jeu vidéo. Sa voix : " + PORTRAITS[qui] +
        (jeu ? " Pour cette réplique, joue-la " + jeu + "." : "") +
        " Dis en français, exactement et uniquement, la réplique suivante :\n" + x.texte;
}

async function appelGemini(cle, modele, voix, consigne) {
    for (let essai = 1; essai <= 4; essai++) {
        const rep = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + modele + ":generateContent", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": cle },
            body: JSON.stringify({
                contents: [{ parts: [{ text: consigne }] }],
                generationConfig: {
                    responseModalities: ["AUDIO"],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voix } } },
                },
            }),
        });
        if (rep.ok) {
            const json = await rep.json();
            const part = json.candidates && json.candidates[0].content.parts.find(p => p.inlineData);
            if (part) return Buffer.from(part.inlineData.data, "base64");
            console.warn("\nRéponse sans audio, nouvel essai.");
        } else if (rep.status === 429 || rep.status >= 500) {
            const detail = await rep.text();
            // « limit: 0 » : ce modèle n'est pas du tout dans l'offre gratuite.
            // « PerDay » : le quota du jour est épuisé. Attendre ne sert à rien.
            if (/limit: 0\b/.test(detail) || /PerDay/i.test(detail)) {
                console.error("\nGemini refuse (quota) :\n" + detail.slice(0, 800));
                return null;
            }
            // Sinon, trop de requêtes à la minute ou serveur occupé : on souffle.
            console.warn("\nGemini " + rep.status + ", pause d'une minute (essai " + essai + "/4)…");
            await attendre(60000);
        } else {
            throw new Error("Gemini " + rep.status + " : " + await rep.text());
        }
    }
    return null;   // quota du jour sans doute épuisé
}

async function genererGemini() {
    const cle = process.env.GEMINI_API_KEY;
    if (!cle) { console.error("Il manque la clé : export GEMINI_API_KEY=..."); process.exit(1); }
    const modele = process.env.GEMINI_MODELE || "gemini-2.5-flash-preview-tts";
    const pause = Number(process.env.GEMINI_PAUSE || 7000);   // ~8 requêtes / minute
    const rubberband = verifierFfmpeg();
    const tmp = path.join(os.tmpdir(), "voix_peluche.pcm");

    for (const qui of Object.keys(repliques).sort()) {
        const g = GEMINI[qui];
        if (!g) { console.warn("Pas de voix Gemini pour " + qui + ", ignoré."); continue; }
        const liste = aGenerer(qui);
        for (let i = 0; i < liste.length; i++) {
            const x = liste[i];
            process.stdout.write("\r" + qui + " " + (i + 1) + "/" + liste.length + "   ");
            const pcm = await appelGemini(cle, modele, g.voix, consigneGemini(qui, x));
            if (!pcm) {
                console.log("\nGemini refuse toujours : quota atteint ? Ce qui est fait est gardé, relance plus tard.");
                return;
            }
            fs.writeFileSync(tmp, pcm);
            // Gemini renvoie du PCM brut : 16 bits, 24 kHz, mono.
            versMp3(["-f", "s16le", "-ar", "24000", "-ac", "1"], tmp, 24000, g.hauteur,
                path.join(DOSSIER_VOIX, x.cle + ".mp3"), rubberband);
            presents[x.cle] = x.cle + ".mp3";
            await attendre(pause);
        }
        if (liste.length) console.log("");
    }
}

/* ============================================================
   ELEVENLABS
   ============================================================
   Les voix sont créées par Evan dans ElevenLabs (Voice Design). Le
   script les retrouve tout seul par leur NOM : une voix dont le nom
   contient « bluey » sert à Bluey, etc. (Cakey : « cakey » ou
   « cackey »). Les peluches sans voix ElevenLabs gardent Piper.

   La clé ne s'écrit jamais dans un fichier. Dans PowerShell :
       $env:ELEVENLABS_API_KEY = "sa_clé"

   ESSAYER (ne touche pas au jeu) :
       node outils/voix.js --echantillon --moteur elevenlabs
     -> 3 répliques par peluche dans outils/essais_voix/, et la page
        outils/essais_voix/ecouter.html pour comparer avec Piper.

   TOUT GÉNÉRER (remplace les voix Piper dans le jeu) :
       node outils/voix.js --generer --moteur elevenlabs
     Reprend où il s'est arrêté si le quota est atteint
     (assets/voix/elevenlabs.json garde la liste de ce qui est fait).

   Le modèle : ELEVEN_MODELE (défaut eleven_multilingual_v2).
   ============================================================ */
const DOSSIER_ESSAIS = path.join(RACINE, "outils", "essais_voix");
const FAITS_ELEVEN = path.join(DOSSIER_VOIX, "elevenlabs.json");

// Ce qu'ElevenLabs prononce : il comprend les MAJUSCULES (il appuie),
// on enlève seulement ce qui le fait bafouiller.
function texteEleven(texte) {
    return texte
        .replace(/^[\s.…—-]+/, "")
        .replace(/\s*[—–]\s*$/, "...")
        // « Je— elle— ah. » : un tiret collé au mot, c'est qu'il bafouille.
        // Les points de suspension le font hésiter, la virgule non.
        .replace(/(\S)[—–]\s*/g, "$1... ")
        .replace(/\s+[—–]\s+/g, ", ")
        .replace(/([!?])[!?]+/g, "$1");
}

async function voixEleven(cle) {
    const rep = await fetch("https://api.elevenlabs.io/v1/voices", { headers: { "xi-api-key": cle } });
    if (!rep.ok) { console.error("ElevenLabs refuse la clé (" + rep.status + ") : " + await rep.text()); process.exit(1); }
    const toutes = (await rep.json()).voices || [];
    const trouvees = {};
    Object.keys(repliques).forEach(function (qui) {
        const motif = qui === "cakey" ? /cac?key/i : new RegExp(qui, "i");
        const v = toutes.find(v => motif.test(v.name));
        if (v) trouvees[qui] = v.voice_id;
    });
    return trouvees;
}

async function appelEleven(cle, voix, modele, texte) {
    const corps = { text: texte, model_id: modele };
    if (/_v2_5$/.test(modele)) corps.language_code = "fr";
    const rep = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + voix + "?output_format=mp3_44100_128", {
        method: "POST",
        headers: { "xi-api-key": cle, "Content-Type": "application/json" },
        body: JSON.stringify(corps),
    });
    if (rep.ok) return Buffer.from(await rep.arrayBuffer());
    const detail = await rep.text();
    if (/quota|credits/i.test(detail) || rep.status === 401 || rep.status === 429) {
        console.error("\nElevenLabs refuse (quota ?) : " + detail.slice(0, 400));
        return null;
    }
    throw new Error("ElevenLabs " + rep.status + " : " + detail);
}

async function genererElevenLabs() {
    const cle = process.env.ELEVENLABS_API_KEY;
    if (!cle) { console.error('Il manque la clé. Dans PowerShell : $env:ELEVENLABS_API_KEY = "ta_clé"'); process.exit(1); }
    const modele = process.env.ELEVEN_MODELE || "eleven_multilingual_v2";
    const voix = await voixEleven(cle);
    if (!Object.keys(voix).length) { console.error("Aucune voix nommée bluey, fraisy, cakey… dans ton compte ElevenLabs."); process.exit(1); }
    console.log("Voix trouvées : " + Object.keys(voix).join(", ") + "   (modèle " + modele + ")");

    const faits = fs.existsSync(FAITS_ELEVEN) ? JSON.parse(fs.readFileSync(FAITS_ELEVEN, "utf8")) : {};
    if (ECHANTILLON) fs.mkdirSync(path.join(DOSSIER_ESSAIS, modele), { recursive: true });
    const essais = [];
    let caracteres = 0;

    for (const qui of Object.keys(voix).sort()) {
        // Tout est doublé, même « Bon. » (seuls les silences sont exclus, au relevé).
        let liste = repliques[qui].slice();
        liste = ECHANTILLON ? liste.slice(0, 3) : liste.filter(x => !faits[x.cle]);
        for (let i = 0; i < liste.length; i++) {
            const x = liste[i];
            process.stdout.write("\r" + qui + " " + (i + 1) + "/" + liste.length + "   ");
            const texte = texteEleven(x.texte);
            const mp3 = await appelEleven(cle, voix[qui], modele, texte);
            if (!mp3) {
                console.log("Ce qui est fait est gardé : relance quand le quota sera revenu.");
                fs.writeFileSync(FAITS_ELEVEN, JSON.stringify(faits, null, 1));
                return;
            }
            caracteres += texte.length;
            if (ECHANTILLON) {
                fs.writeFileSync(path.join(DOSSIER_ESSAIS, modele, x.cle + ".mp3"), mp3);
                essais.push({ qui: qui, cle: x.cle, texte: x.texte });
            } else {
                fs.writeFileSync(path.join(DOSSIER_VOIX, x.cle + ".mp3"), mp3);
                presents[x.cle] = x.cle + ".mp3";
                faits[x.cle] = true;
                fs.writeFileSync(FAITS_ELEVEN, JSON.stringify(faits, null, 1));
            }
        }
        if (liste.length) console.log("");
    }
    console.log(caracteres + " caractères envoyés.");

    if (ECHANTILLON) {
        const lignes = essais.map(e =>
            "<tr><td><b>" + e.qui + "</b></td><td>" + e.texte.replace(/</g, "&lt;") + "</td>" +
            "<td>ElevenLabs<br><audio controls src=\"" + e.cle + ".mp3\"></audio></td>" +
            "<td>Piper (avant)<br><audio controls src=\"../../../assets/voix/" + e.cle + ".mp3\"></audio></td></tr>").join("\n");
        fs.writeFileSync(path.join(DOSSIER_ESSAIS, modele, "ecouter.html"),
            "<!doctype html><meta charset=utf-8><title>Essais de voix</title>" +
            "<style>body{font-family:sans-serif;background:#1d1b26;color:#eee;padding:20px}td{padding:8px;border-bottom:1px solid #444;vertical-align:middle}</style>" +
            "<h1>Essais ElevenLabs</h1><table>" + lignes + "</table>");
        console.log("Écoute : outils/essais_voix/" + modele + "/ecouter.html");
    }
}


async function principal() {
        if (ECHANTILLON || process.argv.includes("--generer")) {
            if (MOTEUR === "piper") await genererPiper();
            else if (MOTEUR === "gemini") await genererGemini();
            else if (MOTEUR === "elevenlabs") await genererElevenLabs();
            else { console.error("Moteur inconnu : " + MOTEUR); process.exit(1); }
        }

    let md = "# Répliques à enregistrer\n\n" +
        "Généré par `node outils/voix.js` — ne pas modifier à la main.\n\n" +
        "Chaque réplique s'enregistre dans **assets/voix/** sous le nom indiqué " +
        "(`.mp3` conseillé ; `.ogg`, `.wav`, `.m4a` acceptés), puis on relance le script.\n" +
        "✅ = fichier déjà présent.\n";
    let total = 0, faits = 0;
    Object.keys(repliques).sort().forEach(function (qui) {
        const liste = repliques[qui];
        md += "\n## " + qui + " (" + liste.length + " répliques)\n\n";
        md += "**Voix :** " + (PORTRAITS[qui] || "à décrire") + "\n\n";
        liste.forEach(function (r) {
            const fait = presents[r.cle];
            total++; if (fait) faits++;
            md += "- " + (fait ? "✅ " : "") + "`" + r.cle + "` — " + r.texte + "\n";
        });
    });
    md = md.replace("✅ = fichier", faits + " / " + total + " faites. ✅ = fichier");
    fs.writeFileSync(path.join(DOSSIER_VOIX, "A_ENREGISTRER.md"), md);

    // 4. La liste des voix disponibles, pour le jeu ----------------
    const dispo = {};
    vues.forEach(function (cle) { if (presents[cle]) dispo[cle] = presents[cle]; });
    fs.writeFileSync(path.join(RACINE, "js", "voix_dispo.js"),
        "// Écrit par outils/voix.js — ne pas modifier à la main.\n" +
        "const VOIX_DISPO = " + JSON.stringify(dispo, null, 1) + ";\n" +
        "\n// Les cris des actes III et IV, préchargés au début de la scène.\n" +
        "const VOIX_CRIS = " + JSON.stringify(cris) + ";\n");

    console.log(total + " répliques, " + faits + " déjà enregistrées.");
}

principal();
