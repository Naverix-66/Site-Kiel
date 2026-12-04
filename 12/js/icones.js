/* ============================================================
   ICÔNES — de petits dessins au trait, en SVG
   ============================================================
   Toutes sur une grille de 24 × 24, tracées avec un simple trait
   (stroke) : elles prennent la couleur du texte autour d'elles
   grâce à currentColor. icone("tasse") renvoie le code SVG.
   ============================================================ */

const ICONES = {
    tasse:
        '<path d="M5 9.5h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/>' +
        '<path d="M16 11h1.4a2.4 2.4 0 0 1 0 4.8H15.6"/>' +
        '<path d="M8.5 3.5c-.9.9.9 1.9 0 3.2M12 3.5c-.9.9.9 1.9 0 3.2"/>',

    film:
        '<rect x="3.5" y="6" width="17" height="12.5" rx="1.5"/>' +
        '<path d="M3.5 9.5h17M7.5 6l-2 3.5M12 6l-2 3.5M16.5 6l-2 3.5"/>' +
        '<path d="M10.5 12.5v4l3.3-2z"/>',

    musique:
        '<path d="M9 17.5V6l10-2v11.5"/>' +
        '<circle cx="6.6" cy="17.5" r="2.4"/><circle cx="16.6" cy="15.5" r="2.4"/>',

    coeur:
        '<path d="M12 19.5s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7a4.1 4.1 0 0 1 7.5 2.3c0 5.6-7.5 10.2-7.5 10.2z"/>',

    telephone:
        '<path d="M7 3.5l3 .6 1 4-2 1.5a11.5 11.5 0 0 0 5.4 5.4l1.5-2 4 1 .6 3a2 2 0 0 1-2 2.2A16 16 0 0 1 4.8 5.5 2 2 0 0 1 7 3.5z"/>',

    botte:
        '<path d="M9 3.5h5.5v8.5l4.6 2.2a2.3 2.3 0 0 1 1.3 2V19.5H6V13.4a2.5 2.5 0 0 1 1.2-2.1L9 10.2z"/>' +
        '<path d="M6 16.5h14.4M9 6.5h5.5"/>',

    etoile:
        '<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.2 5.7L12 16.4l-5.2 2.8L8 13.5l-4.3-4 5.8-.7z"/>',

    enveloppe:
        '<rect x="3.5" y="6" width="17" height="12.5" rx="1.5"/>' +
        '<path d="M4 7l8 6.2L20 7"/>',

    couronne:
        '<path d="M4.5 17.5L3.5 8l5 4 3.5-6.5L15.5 12l5-4-1 9.5z"/>' +
        '<path d="M5 20.5h14"/>',

    bulle:
        '<path d="M6.5 8.5h11l-1.4 12H7.9z"/><path d="M5.5 8.5h13M13 8.5l2.2-5.5"/>' +
        '<circle cx="10" cy="16.5" r=".9"/><circle cx="12.5" cy="17.8" r=".9"/><circle cx="14.2" cy="15.6" r=".9"/>',

    couverts:
        '<path d="M7.5 3.5v17M5 3.5v4.2a2.5 2.5 0 0 0 5 0V3.5"/>' +
        '<path d="M17 20.5v-17c-2.3 1.4-3 4.8-3 7.6 0 1.5.9 2.4 3 2.4"/>',

    sapin:
        '<path d="M12 3l4.8 5.8h-2.7L18 13.5h-2.8l3.3 4.3h-13l3.3-4.3H6L9.9 8.8H7.2z"/>' +
        '<path d="M12 17.8V21"/>',

    cadeau:
        '<rect x="4" y="9.5" width="16" height="3.5" rx=".8"/>' +
        '<path d="M5.5 13v7.5h13V13M12 9.5v11"/>' +
        '<path d="M12 9.5C10.4 6 6.5 5.6 6.5 7.6S10 9.5 12 9.5c2 0 5.5-.1 5.5-1.9S13.6 6 12 9.5z"/>',

    lune:
        '<path d="M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5a6.2 6.2 0 0 0 10.1 10.1z"/>' +
        '<path d="M17 3.5v3M15.5 5h3"/>',

    soleil:
        '<path d="M3.5 18.5h17M7 18.5a5 5 0 0 1 10 0"/>' +
        '<path d="M12 6.5v3M5.6 10.4l2 2M18.4 10.4l-2 2"/>',

    photo:
        '<path d="M4 8h3.5L9 6h6l1.5 2H20v11H4z"/><circle cx="12" cy="13.3" r="3.3"/>',

    flocon:
        '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>' +
        '<path d="M9.8 4.5L12 6.5l2.2-2M9.8 19.5L12 17.5l2.2 2"/>',

    bougie:
        '<rect x="8.5" y="10" width="7" height="10.5" rx="1"/>' +
        '<path d="M12 10V8M12 3.5c1.6 1.6 1.6 3 0 4.3-1.6-1.3-1.6-2.7 0-4.3z"/>',

    fleur:
        '<circle cx="12" cy="8" r="2"/>' +
        '<path d="M12 6c-1-3 3-3 2 0M14 7.4c2.8-1.3 3.6 2.5.6 2.2M13.4 9.9c1.6 2.6-2 3.6-1.9.4M10.6 9.9c-1.6 2.6 2 3.6 1.9.4M10 7.4c-2.8-1.3-3.6 2.5-.6 2.2"/>' +
        '<path d="M12 10.5v10M12 17c-2.5-.5-4-2.2-4.2-4.2 2.4.2 3.9 1.6 4.2 4.2zM12 15.5c2.2-.4 3.6-1.8 3.8-3.6-2.1.1-3.5 1.3-3.8 3.6z"/>',

    verre:
        '<path d="M7 3.5h10l-.6 5.2a4.4 4.4 0 0 1-8.8 0z"/>' +
        '<path d="M7.4 7h9.2M12 13v7M8.5 20.5h7"/>',

    // utilisées par l'interface
    croix:
        '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    cadenas:
        '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
};

function icone(nom, classe) {
    const trace = ICONES[nom] || ICONES.coeur;
    return '<svg class="' + (classe || "icone") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + trace + "</svg>";
}
