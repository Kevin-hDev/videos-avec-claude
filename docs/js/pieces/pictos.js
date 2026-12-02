// Les pictogrammes des outils sans logo publié : un objet générique de leur catégorie (loupe, micro, clap, notes…),
// jamais l'imitation d'une marque, aux seules couleurs de la page. Ils se dessinent sur la grille de 24 des logos, en
// volume : chaque forme est posée deux fois, décalée vers le bas dans un ton sombre (sa tranche), puis à sa place (sa
// face), avec un reflet et une ombre au sol. Aucun dégradé par url(#id) : le catalogue clone les tuiles en ôtant leurs
// identifiants, et le clone perdrait ses couleurs.
import {svg} from './element.js';

const TRANCHE = 1.3; // unités de la grille
// La face et la tranche de chaque ton : des variables de styles/valeurs.css.
const TONS = {
	orange: ['--accent', '--accent-sombre'],
	clair: ['--accent-clair', '--accent'],
	encre: ['--encre-douce', '--encre'],
	papier: ['--blanc', '--trait'],
};
const CONTOUR = ';stroke:var(--trait);stroke-width:0.5'; // une face blanche se perdrait sur une tuile blanche

const volume = (d, ton, transform, tranche = TRANCHE) => ({d, ton, transform, tranche});
const plat = (d, variable, transform) => ({d, variable, transform});
const reflet = (d, transform) => ({d, variable: '--blanc', transform, opacite: 0.6});

const DESSINS = {
	loupe: [
		plat('M4.7 8.8a5.3 5.3 0 1 0 10.6 0a5.3 5.3 0 1 0 -10.6 0Z', '--blanc'),
		plat('M6.4 8.4a3.6 3.6 0 0 1 2.9-3.4l.2 1a2.6 2.6 0 0 0-2.1 2.4Z', '--accent-clair'),
		volume('M13.73 15.17L16.27 12.63L21.07 17.43A1.8 1.8 0 0 1 18.53 19.97Z', 'encre'),
		volume('M2.9 8.8a7.1 7.1 0 1 0 14.2 0a7.1 7.1 0 1 0 -14.2 0ZM4.7 8.8a5.3 5.3 0 1 1 10.6 0a5.3 5.3 0 1 1 -10.6 0Z', 'orange'),
	],
	// La barre qui dépasse les autres : ce que l'étape « trouver ce qui marche » cherche.
	barres: [
		volume('M4.3 12.6h2.4a.8.8 0 0 1 .8.8v6.8H3.5v-6.8a.8.8 0 0 1 .8-.8Z', 'encre'),
		volume('M10.3 9.4h2.4a.8.8 0 0 1 .8.8v10H9.5v-10a.8.8 0 0 1 .8-.8Z', 'encre'),
		volume('M16.3 4.6h2.4a.8.8 0 0 1 .8.8v14.8h-4V5.4a.8.8 0 0 1 .8-.8Z', 'orange'),
		reflet('M16.4 5.8h.8v9h-.8Z'),
	],
	micro: [
		volume('M12 2a4.1 4.1 0 0 1 4.1 4.1v4.4a4.1 4.1 0 0 1 -8.2 0V6.1A4.1 4.1 0 0 1 12 2Z', 'orange'),
		plat('M9.6 6.2h4.8v1.1H9.6ZM9.6 8.6h4.8v1.1H9.6Z', '--accent-sombre'),
		reflet('M9.3 5.2a2.9 2.9 0 0 1 1.5-1.6l.4 1a1.8 1.8 0 0 0-.9 1Z'),
		volume('M5.4 10.3h1.6a5 5 0 0 0 10 0h1.6a6.6 6.6 0 0 1 -13.2 0Z', 'encre'),
		volume('M11.2 16.4h1.6v2.4h-1.6Z', 'encre'),
		volume('M8 18.2h8a1.05 1.05 0 0 1 0 2.1H8a1.05 1.05 0 0 1 0 -2.1Z', 'encre'),
	],
	clap: [
		volume('M4.2 10.4h15.6a1.7 1.7 0 0 1 1.7 1.7v6.4a1.7 1.7 0 0 1 -1.7 1.7H4.2a1.7 1.7 0 0 1 -1.7 -1.7v-6.4a1.7 1.7 0 0 1 1.7 -1.7Z', 'orange'),
		plat('M5.4 14.1h8.6v1.3H5.4ZM5.4 16.8h5.4v1.3H5.4Z', '--blanc'),
		volume('M3.5 5.7h17.2a.9.9 0 0 1 .9.9v1.8a.9.9 0 0 1 -.9.9H3.5a.9.9 0 0 1 -.9 -.9V6.6a.9.9 0 0 1 .9 -.9Z', 'encre', 'rotate(-16 3 9.2)'),
		plat('M6.4 5.7h2.3l-1.9 3.6H4.5ZM11.4 5.7h2.3l-1.9 3.6H9.5ZM16.4 5.7h2.3l-1.9 3.6h-2.3Z', '--blanc', 'rotate(-16 3 9.2)'),
		plat('M2.1 9.8a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0Z', '--encre'),
	],
	pellicule: [
		volume('M4 6.6h16a1.6 1.6 0 0 1 1.6 1.6v7.6a1.6 1.6 0 0 1 -1.6 1.6H4a1.6 1.6 0 0 1 -1.6 -1.6V8.2A1.6 1.6 0 0 1 4 6.6Z', 'encre', 'rotate(-10 12 12)'),
		plat(
			'M4.6 7.5h1.4v1.2H4.6ZM8.2 7.5h1.4v1.2H8.2ZM11.8 7.5h1.4v1.2h-1.4ZM15.4 7.5h1.4v1.2h-1.4ZM19 7.5h1.4v1.2H19ZM4.6 15.3h1.4v1.2H4.6ZM8.2 15.3h1.4v1.2H8.2ZM11.8 15.3h1.4v1.2h-1.4ZM15.4 15.3h1.4v1.2h-1.4ZM19 15.3h1.4v1.2H19Z',
			'--blanc',
			'rotate(-10 12 12)',
		),
		plat('M4.4 9.7h7v4.6h-7Z', '--accent', 'rotate(-10 12 12)'),
		plat('M12.6 9.7h7v4.6h-7Z', '--accent-clair', 'rotate(-10 12 12)'),
	],
	// Les pistes d'un montage et la tête de lecture qui les traverse.
	pistes: [
		volume('M4.6 3.6h8.8a1.6 1.6 0 0 1 0 3.2H4.6a1.6 1.6 0 0 1 0 -3.2Z', 'orange'),
		volume('M8.6 9.2h10.8a1.6 1.6 0 0 1 0 3.2H8.6a1.6 1.6 0 0 1 0 -3.2Z', 'encre'),
		volume('M4.6 14.8h6.8a1.6 1.6 0 0 1 0 3.2H4.6a1.6 1.6 0 0 1 0 -3.2Z', 'clair'),
		plat('M15.3 2.6h1.4v17.6h-1.4ZM13.8 1.2h4.4v2.2L16 5.2l-2.2-1.8Z', '--accent-sombre'),
	],
	notes: [
		volume('M9.2 16.6V6.6L20 4.2V14.6h-1.3V7.3L10.5 9.1V16.6Z', 'orange'),
		reflet('M10.7 7.5l7.6-1.7v.8l-7.6 1.7Z'),
		volume('M4.2 17.3a3.2 2.4 0 1 0 6.4 0a3.2 2.4 0 1 0 -6.4 0Z', 'orange', 'rotate(-22 7.4 17.3)'),
		volume('M13.7 15.1a3.2 2.4 0 1 0 6.4 0a3.2 2.4 0 1 0 -6.4 0Z', 'orange', 'rotate(-22 16.9 15.1)'),
	],
	enceinte: [
		volume('M7 2.4h10a2.2 2.2 0 0 1 2.2 2.2v13.6a2.2 2.2 0 0 1 -2.2 2.2H7a2.2 2.2 0 0 1 -2.2 -2.2V4.6A2.2 2.2 0 0 1 7 2.4Z', 'encre'),
		reflet('M6.4 5.2a1.6 1.6 0 0 1 1.5-1.7h2.3v1H7.9a.6.6 0 0 0-.5.7Z'),
		plat('M10 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z', '--blanc'),
		plat('M11.1 7a.9.9 0 1 0 1.8 0a.9.9 0 1 0 -1.8 0Z', '--accent'),
		plat('M7.4 14.3a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z', '--accent'),
		plat('M9.6 14.3a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0Z', '--accent-sombre'),
		plat('M11.1 14.3a.9.9 0 1 0 1.8 0a.9.9 0 1 0 -1.8 0Z', '--accent-clair'),
	],
	// Les curseurs d'une table de mixage.
	curseurs: [
		volume('M5.2 3h13.6a2.2 2.2 0 0 1 2.2 2.2v12.6a2.2 2.2 0 0 1 -2.2 2.2H5.2A2.2 2.2 0 0 1 3 17.8V5.2A2.2 2.2 0 0 1 5.2 3Z', 'encre'),
		plat('M7.6 5.6h.9v11.8h-.9ZM11.55 5.6h.9v11.8h-.9ZM15.5 5.6h.9v11.8h-.9Z', '--encre'),
		volume('M6.95 12.5h2.2a.6.6 0 0 1 .6.6v1a.6.6 0 0 1-.6.6h-2.2a.6.6 0 0 1-.6-.6v-1a.6.6 0 0 1 .6-.6Z', 'orange', undefined, 0.7),
		volume('M10.9 6.7h2.2a.6.6 0 0 1 .6.6v1a.6.6 0 0 1-.6.6h-2.2a.6.6 0 0 1-.6-.6v-1a.6.6 0 0 1 .6-.6Z', 'orange', undefined, 0.7),
		volume('M14.85 9.9h2.2a.6.6 0 0 1 .6.6v1a.6.6 0 0 1-.6.6h-2.2a.6.6 0 0 1-.6-.6v-1a.6.6 0 0 1 .6-.6Z', 'orange', undefined, 0.7),
	],
	bulle: [
		volume('M6.5 3.4h11a4 4 0 0 1 4 4v5.8a4 4 0 0 1 -4 4H11.4l-4.3 3.3c-.6.4-1.3 0-1.2-.7l.4-2.7A4 4 0 0 1 2.5 13.2V7.4a4 4 0 0 1 4 -4Z', 'orange'),
		reflet('M5 6.6a2.6 2.6 0 0 1 2-1.8l.3.9a1.7 1.7 0 0 0-1.3 1.2Z'),
		plat('M6.6 10.3a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0ZM10.6 10.3a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0ZM14.6 10.3a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z', '--blanc'),
	],
	calendrier: [
		volume('M5 4.2h14a2 2 0 0 1 2 2v12.4a2 2 0 0 1 -2 2H5a2 2 0 0 1 -2 -2V6.2a2 2 0 0 1 2 -2Z', 'papier'),
		plat('M3 6.2a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3H3Z', '--accent'),
		plat('M7.1 2.4a.8.8 0 0 1 1.6 0v3.4a.8.8 0 0 1-1.6 0ZM15.3 2.4a.8.8 0 0 1 1.6 0v3.4a.8.8 0 0 1-1.6 0Z', '--encre'),
		plat('M5.6 11.2h2.4v2.4H5.6ZM10.8 11.2h2.4v2.4h-2.4ZM5.6 15.4h2.4v2.4H5.6ZM10.8 15.4h2.4v2.4h-2.4ZM16 15.4h2.4v2.4H16Z', '--trait'),
		plat('M16 11.2h2.4v2.4H16Z', '--accent'),
	],
	// Le carton de la scène 1 : ce qui s'installe avant tout le reste.
	carton: [
		plat('M12 3.4l8.6 4.3-8.6 4.3-8.6-4.3Z', '--carton-rabat-dessus'),
		plat('M3.4 7.7l8.6 4.3v9l-8.6-4.3Z', '--carton-face'),
		plat('M20.6 7.7v9l-8.6 4.3v-9Z', '--carton-flanc'),
		plat('M6.85 5.97L8.55 5.13L17.15 9.43L15.45 10.27ZM15.45 10.27L17.15 9.43V13L15.45 13.85Z', '--papier'),
	],
	formes: [
		volume('M2.8 8.4a5.2 5.2 0 1 0 10.4 0a5.2 5.2 0 1 0 -10.4 0Z', 'orange'),
		reflet('M5 6.3a3.6 3.6 0 0 1 2.2-1.6l.3.9a2.6 2.6 0 0 0-1.6 1.2Z'),
		volume('M15 3.4h5a1.7 1.7 0 0 1 1.7 1.7v5a1.7 1.7 0 0 1 -1.7 1.7h-5a1.7 1.7 0 0 1 -1.7 -1.7v-5a1.7 1.7 0 0 1 1.7 -1.7Z', 'encre'),
		volume('M12.9 11.9l6.1 8.3H6.8Z', 'clair'),
	],
	// Les skills, chacune par ce qu'elle fait. outliers : la vidéo qui décolle loin au-dessus des autres.
	fusee: [
		volume('M7.3 11.4l-3.4 3.8v3.6l3.4-2ZM16.7 11.4l3.4 3.8v3.6l-3.4-2Z', 'encre', 'translate(0 -1) rotate(32 12 12)'),
		volume('M12 1.6c3.1 2 4.7 5.6 4.7 9.8v5H7.3v-5c0-4.2 1.6-7.8 4.7-9.8Z', 'orange', 'translate(0 -1) rotate(32 12 12)'),
		plat('M9.7 8.4a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0Z', '--blanc', 'translate(0 -1) rotate(32 12 12)'),
		plat('M10.7 8.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z', '--encre', 'translate(0 -1) rotate(32 12 12)'),
		reflet('M8.9 11c.1-2.3.8-4.3 2-5.8l.7.6c-1 1.3-1.6 3-1.7 5.2Z', 'translate(0 -1) rotate(32 12 12)'),
		plat('M9.4 16.4h5.2l-1 2.8L12 22.4l-1.6-3.2Z', '--accent-clair', 'translate(0 -1) rotate(32 12 12)'),
	],
	// steal : la pipette, qui prélève le style d'une autre vidéo.
	pipette: [
		volume('M9.4 9.4h5.2v7.4L12 21l-2.6-4.2Z', 'papier', 'rotate(42 12 12)'),
		plat('M10.3 12.4h3.4v4.1L12 19.2l-1.7-2.7Z', '--accent', 'rotate(42 12 12)'),
		volume('M9.8 1.8h4.4a1.8 1.8 0 0 1 1.8 1.8v3.8H8V3.6a1.8 1.8 0 0 1 1.8 -1.8Z', 'encre', 'rotate(42 12 12)'),
		volume('M7.2 7.2h9.6a1.1 1.1 0 0 1 0 2.2H7.2a1.1 1.1 0 0 1 0 -2.2Z', 'orange', 'rotate(42 12 12)', 0.8),
		plat('M4.6 19.4c.6.9 1 1.5 1 2a1 1 0 0 1 -2 0c0-.5.4-1.1 1-2Z', '--accent'),
	],
	// studio-script : la feuille du script, et le crayon qui l'écrit.
	script: [
		volume('M5 2.6h9.8l4 4v13.8a1.2 1.2 0 0 1 -1.2 1.2H5a1.2 1.2 0 0 1 -1.2 -1.2V3.8A1.2 1.2 0 0 1 5 2.6Z', 'papier'),
		plat('M14.8 2.6v4h4Z', '--trait'),
		plat('M6.6 8.4h6.6v1.3H6.6ZM6.6 11.4h9.4v1.3H6.6ZM6.6 14.4h4.6v1.3H6.6Z', '--trait'),
		volume('M11.4 15.4h8.4a1.1 1.1 0 0 1 1.1 1.1v.9a1.1 1.1 0 0 1 -1.1 1.1h-8.4Z', 'orange', 'rotate(-38 12.4 16.9)', 0.9),
		plat('M11.4 15.4v3.1l-3.1-1.55Z', '--accent-clair', 'rotate(-38 12.4 16.9)'),
		plat('M9.3 16.4l-1 .55 1 .55Z', '--encre', 'rotate(-38 12.4 16.9)'),
		plat('M18.8 15.4h1a1.1 1.1 0 0 1 1.1 1.1v.9a1.1 1.1 0 0 1 -1.1 1.1h-1Z', '--encre-douce', 'rotate(-38 12.4 16.9)'),
	],
	// anti-slop : la gomme, qui efface les tics d'écriture.
	gomme: [
		plat('M3 20.2h6.4v1.4H3Z', '--encre-douce'),
		plat('M11.2 20.6a.7.7 0 1 0 1.4 0a.7.7 0 1 0 -1.4 0ZM13.6 21.2a.5.5 0 1 0 1 0a.5.5 0 1 0 -1 0ZM10.4 21.6a.45.45 0 1 0 .9 0a.45.45 0 1 0 -.9 0Z', '--accent-clair'),
		volume('M5.6 9.4h12.8a1.8 1.8 0 0 1 1.8 1.8v4.6a1.8 1.8 0 0 1 -1.8 1.8H5.6a1.8 1.8 0 0 1 -1.8 -1.8v-4.6a1.8 1.8 0 0 1 1.8 -1.8Z', 'clair', 'rotate(-28 12 13.5)'),
		volume('M12.6 9.4h5.8a1.8 1.8 0 0 1 1.8 1.8v4.6a1.8 1.8 0 0 1 -1.8 1.8h-5.8Z', 'encre', 'rotate(-28 12 13.5)', 0),
		reflet('M5.4 11.3a.9.9 0 0 1 .9 -.9h4.6v.9H6.3Z', 'rotate(-28 12 13.5)'),
	],
	// style-video-courte : la palette d'une direction visuelle.
	palette: [
		volume('M12 3c5.2 0 9.2 3.4 9.2 7.7 0 2.6-2 3.9-4 3.9h-1.9c-1.1 0-1.8 1-1.4 2l.3.8c.6 1.6-.5 3.3-2.2 3.3C6.6 20.7 2.8 16.6 2.8 11.8 2.8 6.9 6.9 3 12 3Z', 'papier'),
		plat('M5.6 9.4a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z', '--accent'),
		plat('M9.8 6.4a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z', '--encre'),
		plat('M14.6 7.6a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z', '--accent-clair'),
		plat('M5.4 14.2a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z', '--accent-sombre'),
	],
	// L'emblème commun aux skills sans dessin à elles : la touche « / », celle qui les appelle dans Claude Code.
	touche: [
		plat('M7 3.6h10a4 4 0 0 1 4 4v9.6a4 4 0 0 1 -4 4H7a4 4 0 0 1 -4 -4V7.6a4 4 0 0 1 4 -4Z', '--accent-sombre'),
		plat('M7.6 2.4h8.8a3.2 3.2 0 0 1 3.2 3.2v8.6a3.2 3.2 0 0 1 -3.2 3.2H7.6a3.2 3.2 0 0 1 -3.2 -3.2V5.6a3.2 3.2 0 0 1 3.2 -3.2Z', '--accent'),
		plat('M7.6 3.5h8.8a2.2 2.2 0 0 1 2.1 1.6H5.5a2.2 2.2 0 0 1 2.1 -1.6Z', '--accent-clair'),
		plat('M13.3 5.2h2.6l-5.2 9.4H8.1Z', '--papier'),
	],
};

// Les dessins de chaque catégorie de outils.json, et des skills. Plusieurs dessins par catégorie : sept outils de son
// sans logo ne font pas une rangée de copies.
const PAR_SORTE = {
	base: ['carton'],
	reperage: ['loupe', 'barres'],
	voix: ['micro'],
	montage: ['clap', 'pellicule', 'pistes'],
	son: ['notes', 'enceinte', 'curseurs'],
	publication: ['bulle', 'calendrier'],
	habillage: ['formes'],
	skill: ['touche'],
};

// Une skill porte le dessin de ce qu'elle fait, pas un emblème commun : huit tuiles pareilles côte à côte se lisaient
// comme des images restées sans chargement (critique du 02/12). Une skill absente d'ici garde la touche.
const PAR_SKILL = {
	'skill-outliers': 'fusee',
	'skill-steal': 'pipette',
	'skill-studio-script': 'script',
	'skill-anti-slop': 'gomme',
	'skill-style-video-courte': 'palette',
};

// Le dessin d'un outil lui est donné à sa première apparition, puis gardé : partout dans la page, un outil a le même.
// Les outils d'une même sorte prennent les dessins à tour de rôle ; la page les montre dans l'ordre de outils.json,
// donc deux voisins ne sont pas des copies (un tirage au hasard en donnait trois pareils sur cinq).
const ATTRIBUES = new Map(); // « sorte:clé » -> nom du dessin ; bornée par ATTRIBUES_MAX
const ATTRIBUES_MAX = 200; // le plafond d'outils de js/donnees/outils.js
const tours = new Map(); // sorte -> dessins déjà donnés

function choisir(sorte, cle, choix) {
	const memoire = `${sorte}:${cle}`;
	if (ATTRIBUES.has(memoire)) return ATTRIBUES.get(memoire);
	const tour = tours.get(sorte) ?? 0;
	const dessin = choix[tour % choix.length];
	if (ATTRIBUES.size < ATTRIBUES_MAX) {
		ATTRIBUES.set(memoire, dessin);
		tours.set(sorte, tour + 1);
	}
	return dessin;
}

function tracer({d, ton, variable, transform, tranche, opacite}) {
	if (variable) return [svg('path', {d, transform, 'fill-rule': 'evenodd', style: `fill:var(${variable})${opacite ? `;opacity:${opacite}` : ''}`})];
	const [face, sombre] = TONS[ton];
	return [
		svg('path', {d, transform: `translate(0 ${tranche})${transform ? ` ${transform}` : ''}`, 'fill-rule': 'evenodd', style: `fill:var(${sombre})`}),
		svg('path', {d, transform, 'fill-rule': 'evenodd', style: `fill:var(${face})${ton === 'papier' ? CONTOUR : ''}`}),
	];
}

// sorte : une catégorie de outils.json, ou 'skill' ; une sorte inconnue prend le dessin neutre des formes. cle : ce
// sous quoi le dessin donné est retenu (l'identifiant de l'outil). classe : celle du logo qu'il remplace.
export function creerPicto(sorte, cle = '', classe = 'logo') {
	const connue = Object.hasOwn(PAR_SORTE, sorte) ? sorte : 'habillage';
	const propre = connue === 'skill' && Object.hasOwn(PAR_SKILL, cle) ? PAR_SKILL[cle] : null;
	const dessin = DESSINS[propre ?? choisir(connue, String(cle), PAR_SORTE[connue])];
	const ombre = svg('ellipse', {cx: '12', cy: '22.7', rx: '7.6', ry: '1.05', style: 'fill:var(--voile-encre-fort)'});
	return svg('svg', {classe: `${classe} logo--picto`, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, [ombre, ...dessin.flatMap(tracer)]);
}
