/* ============================================================
   SONS — tous fabriqués à la volée, aucun fichier audio
   ============================================================
   Même idée qu'en novembre : on synthétise avec la Web Audio API.
   - un « bruit blanc » filtré donne le frottement (tiroir, ruban),
   - des sinus qui s'éteignent lentement donnent le carillon.

   ⚠️ Sur iPhone, le son ne peut démarrer qu'après un geste de
   l'utilisatrice (un toucher). On crée donc le contexte audio au
   premier toucher seulement (SONS.reveiller()). Et si l'iPhone est
   en mode silencieux, Safari coupe ces sons : c'est normal.
   ============================================================ */

const SONS = (function () {

    let contexte = null;
    let sortie = null;
    let tamponBruit = null;

    function audio() {
        if (!ETAT.sonActif()) {
            return null;
        }
        if (!contexte) {
            const Contexte = window.AudioContext || window.webkitAudioContext;
            if (!Contexte) {
                return null;
            }
            contexte = new Contexte();
            sortie = contexte.createGain();
            sortie.gain.value = 0.5;
            sortie.connect(contexte.destination);

            // une seconde de bruit blanc, réutilisée par tous les sons
            tamponBruit = contexte.createBuffer(1, contexte.sampleRate, contexte.sampleRate);
            const canal = tamponBruit.getChannelData(0);
            for (let i = 0; i < canal.length; i++) {
                canal[i] = Math.random() * 2 - 1;
            }
        }
        if (contexte.state === "suspended") {
            contexte.resume();
        }
        return contexte;
    }

    // Une enveloppe de volume : monte vite, redescend en douceur.
    function enveloppe(gain, debut, attaque, duree, volume) {
        gain.gain.setValueAtTime(0.0001, debut);
        gain.gain.exponentialRampToValueAtTime(volume, debut + attaque);
        gain.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
    }

    function bruit(ctx, debut, duree, volume, filtre, frequence, frequenceFin) {
        const source = ctx.createBufferSource();
        source.buffer = tamponBruit;
        const passe = ctx.createBiquadFilter();
        passe.type = filtre;
        passe.frequency.setValueAtTime(frequence, debut);
        if (frequenceFin) {
            passe.frequency.exponentialRampToValueAtTime(frequenceFin, debut + duree);
        }
        passe.Q.value = 0.8;
        const gain = ctx.createGain();
        enveloppe(gain, debut, Math.min(0.04, duree / 3), duree, volume);
        source.connect(passe).connect(gain).connect(sortie);
        source.start(debut);
        source.stop(debut + duree + 0.05);
    }

    function note(ctx, debut, frequence, duree, volume, forme, frequenceFin) {
        const osc = ctx.createOscillator();
        osc.type = forme || "sine";
        osc.frequency.setValueAtTime(frequence, debut);
        if (frequenceFin) {
            osc.frequency.exponentialRampToValueAtTime(frequenceFin, debut + duree);
        }
        const gain = ctx.createGain();
        enveloppe(gain, debut, 0.008, duree, volume);
        osc.connect(gain).connect(sortie);
        osc.start(debut);
        osc.stop(debut + duree + 0.05);
    }

    return {
        // À appeler au premier toucher : « débloque » l'audio sur iPhone.
        reveiller: function () {
            audio();
        },

        // Le tiroir qui glisse : un frottement de bois, puis un petit choc.
        tiroir: function () {
            const ctx = audio();
            if (!ctx) return;
            const t = ctx.currentTime;
            bruit(ctx, t, 0.38, 0.22, "bandpass", 500, 1300);
            note(ctx, t + 0.34, 150, 0.12, 0.25, "sine", 90);
        },

        // Le carillon de la révélation : quatre notes qui tintent.
        carillon: function () {
            const ctx = audio();
            if (!ctx) return;
            const t = ctx.currentTime;
            [1318.5, 1661.2, 1975.5, 2637].forEach(function (frequence, i) {
                note(ctx, t + i * 0.075, frequence, 1.6, 0.09);
                note(ctx, t + i * 0.075, frequence * 2.76, 0.5, 0.015);   // l'harmonique « cloche »
            });
        },

        // Petit scintillement (quand une case s'ouvre à minuit, page ouverte).
        scintille: function () {
            const ctx = audio();
            if (!ctx) return;
            const t = ctx.currentTime;
            for (let i = 0; i < 6; i++) {
                note(ctx, t + i * 0.05, 2200 + Math.random() * 1800, 0.35, 0.03);
            }
        },

        // Tiroir verrouillé : toc toc.
        verrou: function () {
            const ctx = audio();
            if (!ctx) return;
            const t = ctx.currentTime;
            [0, 0.12].forEach(function (decalage) {
                note(ctx, t + decalage, 380, 0.07, 0.2, "triangle", 260);
                bruit(ctx, t + decalage, 0.03, 0.08, "highpass", 2500);
            });
        },

        // Le ruban de satin qu'on tire.
        ruban: function () {
            const ctx = audio();
            if (!ctx) return;
            const t = ctx.currentTime;
            bruit(ctx, t, 0.55, 0.16, "highpass", 1800, 5000);
            bruit(ctx, t + 0.12, 0.4, 0.08, "bandpass", 3000, 1200);
        },

        // Les portes qui s'ouvrent : un souffle grave.
        portes: function () {
            const ctx = audio();
            if (!ctx) return;
            const t = ctx.currentTime;
            bruit(ctx, t, 1.1, 0.18, "lowpass", 260, 700);
            note(ctx, t, 82, 0.9, 0.08);
        },

        // Le tampon « utilisé ».
        tampon: function () {
            const ctx = audio();
            if (!ctx) return;
            const t = ctx.currentTime;
            note(ctx, t, 120, 0.18, 0.35, "sine", 55);
            bruit(ctx, t, 0.09, 0.25, "lowpass", 900);
        },

        // Le grattage (appelé souvent : très court et très doux).
        gratte: function () {
            const ctx = audio();
            if (!ctx) return;
            bruit(ctx, ctx.currentTime, 0.05, 0.035, "highpass", 3500);
        },
    };

})();
