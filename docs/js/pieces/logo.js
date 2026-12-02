// Le logo d'un outil : son vrai tracé (docs/logos), dans la couleur de sa marque. Sur une carte sombre, une marque
// noire passe en clair pour rester visible, et inversement. Sans logo publié, l'outil garde une image à lui, jamais un
// faux logo : une police s'écrit dans son initiale, dans cette police même ; une skill porte le dessin de ce qu'elle
// fait, et tout autre outil le pictogramme de sa catégorie (pictos.js).
import {traceLogo} from '../donnees/logos.js';
import {COULEURS} from '../valeurs.js';
import {el, svg} from './element.js';
import {creerPicto} from './pictos.js';

const SOMBRE = 0.12;
const CLAIR = 0.82;
// outils.json ne dit pas qu'un outil est une police : ces trois-là sont celles de la page, chargées par elle. sorte
// nomme la variable de styles/valeurs.css (--police-cogne…) que pose la classe logo--police-<sorte> ; chaque police
// s'écrit dans son initiale, pour que deux tuiles de police côte à côte ne portent pas le même « Aa ».
const POLICES = {anton: {sorte: 'cogne', lettre: 'A'}, 'instrument-serif': {sorte: 'pose', lettre: 'I'}, 'jetbrains-mono': {sorte: 'detail', lettre: 'J'}};
const SKILL = /^skills?-/;

function luminance(hex) {
	const canal = (i) => {
		const c = parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * canal(0) + 0.7152 * canal(1) + 0.0722 * canal(2);
}

function couleurLisible(couleur, surSombre) {
	if (!couleur) return surSombre ? COULEURS.texteCarte : COULEURS.encre;
	const l = luminance(couleur);
	if (surSombre && l < SOMBRE) return COULEURS.texteCarte;
	if (!surSombre && l > CLAIR) return COULEURS.encre;
	return couleur;
}

// Un appel qui ne donne que {nom, logo, couleur} reçoit le pictogramme neutre : ce module ne lève jamais d'erreur,
// une exception remplacerait toute une scène par la scène par défaut.
function sansLogo(outil, classe) {
	const id = typeof outil.id === 'string' ? outil.id : '';
	const police = Object.hasOwn(POLICES, id) ? POLICES[id] : null;
	if (police) return el('span', {classe: `${classe} logo--police logo--police-${police.sorte}`, 'aria-hidden': 'true'}, [el('span', {texte: police.lettre})]);
	return creerPicto(SKILL.test(id) ? 'skill' : outil.categorie, id || outil.nom || '', classe);
}

// outil : {id, nom, categorie, logo, couleur}. La taille du logo est celle de sa police (font-size).
export function creerLogo(outil, {surSombre = false} = {}) {
	const trace = traceLogo(outil.logo);
	const classe = surSombre ? 'logo logo--sur-sombre' : 'logo';
	if (!trace) return sansLogo(outil, classe);
	return svg('svg', {classe, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, [
		svg('path', {d: trace, fill: couleurLisible(outil.couleur, surSombre)}),
	]);
}
