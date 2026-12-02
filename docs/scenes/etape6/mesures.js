// Les mesures du semainier, en em de la scène, dans son propre repère : origine au milieu de sa face, x vers la
// droite, y vers le bas, z vers celui qui regarde. Seule autorité sur ces nombres : tout ce qui se pose sur le
// semainier, ou qui vient s'y ranger, les lit ici.
// Six tranches : vu de biais, le semainier montre une épaisseur franche, comme un objet posé et non une bande.
export const PLATEAU = {l: 90, h: 36, tranches: 6, pas: 0.8};
export const CASE = {l: 11, h: 24, ecart: 1.4, haut: -9.6};
export const JOUR = {h: 6}; // la bande des lettres des jours, au-dessus des cases
// Les jours s'écrivent sans date : la scène ne montre aucun vrai calendrier.
export const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
export const DEMAIN = 3; // la case visée, au milieu : les deux réseaux partent d'elle de part et d'autre
export const PAS_CASE = CASE.l + CASE.ecart;
// Degrés dont un panneau planté dans le semainier penche en arrière, quelle que soit la bascule du semainier.
export const APLOMB = 8;
// L'habit de la vidéo finie (js/pieces/video.js), le même pour elle et pour les deux copies qui partent vers les réseaux.
export const VIDEO = {image: 'plein', marque: 'coeur'};

export const centreCase = (rang) => ({x: (rang - (JOURS.length - 1) / 2) * PAS_CASE, y: CASE.haut + CASE.h / 2});

export const boite = (x, y, l, h) => `left:${x}em;top:${y}em;width:${l}em;height:${h}em`;

// Où tombe, dans le repère de la scène, un point du semainier vu par la caméra {angle en degrés, y en em}. Sert à ce
// qui n'est pas encore posé dessus : la vidéo, tant qu'elle vole vers sa case.
export function versScene({angle, y}, point) {
	const a = (angle * Math.PI) / 180;
	const z = point.z ?? 0;
	return {x: point.x, y: y + point.y * Math.cos(a) - z * Math.sin(a), z: point.y * Math.sin(a) + z * Math.cos(a)};
}
