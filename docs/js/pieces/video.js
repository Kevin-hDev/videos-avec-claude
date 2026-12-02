// La vidéo verticale, dessinée une seule fois pour toutes les scènes : une carte 9:16 au contenu abstrait (un aplat
// pour l'image, des traits pour les sous-titres). On n'y met jamais de photo, de visage ni de nom de compte : la page
// ne montre la vidéo de personne.
import {el, svg} from './element.js';

const COMPOSITIONS = ['haut', 'milieu', 'bas'];
const FONDS = ['clair', 'sombre', 'orange', 'rose'];
const IMAGES = ['carre', 'rond', 'plein'];
const TRAITS_MAX = 3;

const MARQUES = {
	coeur: () =>
		svg('svg', {classe: 'video__marque', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, [
			svg('path', {d: 'M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.6 6.6 4.6c2.2 0 3.7 1.3 5.4 3.2 1.7-1.9 3.2-3.2 5.4-3.2 3.6 0 5.7 3.6 4.2 7.1C19.5 16.4 12 21 12 21Z'}),
		]),
	lecture: () =>
		svg('svg', {classe: 'video__marque video__marque--lecture', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, [
			svg('circle', {cx: '12', cy: '12', r: '12'}),
			svg('path', {d: 'M9.6 7.4v9.2l7.4-4.6Z'}),
		]),
};

// composition : un indice, pour que des vidéos voisines ne soient pas des copies. vide : le cadre seul, quand la
// scène compose elle-même ce qu'il contient. Les autres options habillent la carte, et leurs valeurs par défaut
// donnent la carte d'origine : fond ('clair', 'sombre', 'orange', 'rose'), image ('carre', 'rond', 'plein'),
// soustitres (de 1 à 3 traits), centres (traits centrés), marque ('coeur', 'lecture' ou null), fois (un nombre :
// la pastille « × N » d'une vidéo qui fait N fois la médiane de son compte, ou null).
// Rend {element, aplat, traits, voile, marque, pastille} ; ce qui n'est pas demandé vaut null, et aplat et traits
// manquent quand vide est vrai. La scène anime ces éléments par transform et opacity ; le voile, à l'opacité 0 au
// départ, recouvre toute la carte de la couleur du papier : le monter fait reculer une vidéo qu'on ne retient pas.
export function creerVideo({composition = 0, vide = false, fond = 'clair', image = 'carre', soustitres = TRAITS_MAX, centres = false, marque = null, fois = null} = {}) {
	const nombre = Math.min(TRAITS_MAX, Math.max(1, Math.trunc(soustitres) || TRAITS_MAX));
	const aplat = vide ? null : el('span', {classe: 'video__aplat'});
	const traits = vide ? null : el('span', {classe: 'video__traits'}, Array.from({length: nombre}, () => el('span')));
	const signe = vide || !MARQUES[marque] ? null : MARQUES[marque]();
	const pastille = vide || !Number.isFinite(fois) ? null : el('span', {classe: 'video__fois'}, [el('span', {classe: 'video__fois-signe', texte: '×'}), el('span', {texte: String(fois)})]);
	const voile = el('span', {classe: 'video__voile'});
	const classes = [
		'video',
		`video--${COMPOSITIONS[Math.abs(Math.trunc(composition)) % COMPOSITIONS.length]}`,
		fond !== 'clair' && FONDS.includes(fond) ? `video--${fond}` : null,
		image !== 'carre' && IMAGES.includes(image) ? `video--image-${image}` : null,
		centres ? 'video--centres' : null,
	];
	const element = el('span', {classe: classes.filter(Boolean).join(' '), 'aria-hidden': 'true'}, [aplat, traits, signe, pastille, voile]);
	return {element, aplat, traits, voile, marque: signe, pastille};
}
