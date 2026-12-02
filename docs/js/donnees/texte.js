// Comment un texte libre de outils.json s'écrit sur la page. Le fichier de données reste tel quel : c'est ici, et
// seulement ici, qu'un passage entre accents graves devient du code et qu'une espace où la ligne ne doit pas se
// couper devient insécable. Rien n'est interprété comme du HTML : des textes et des éléments <code>.
import {el} from '../pieces/element.js';

const CODE = /`([^`]+)`/g;
export const INSECABLE = ' ';
// Où la ligne ne se coupe pas : entre les tranches d'un nombre (« 3 000 »), entre un nombre et ce qu'il compte
// (« 20 $ », « 58 fois »), autour du signe de multiplication entre deux nombres, et aux espaces de la ponctuation
// haute du français. Sans regard en arrière dans les motifs : d'anciens Safari ne le lisent pas, et le module
// entier y serait refusé.
const SOUDURES = [
	[/(\d) (?=\d{3}(?!\d))/g, `$1${INSECABLE}`],
	[/(\d) (?=[\p{L}$€%×])/gu, `$1${INSECABLE}`],
	[/× (?=\d)/g, `×${INSECABLE}`],
	[/ (?=[:;?!»])/g, INSECABLE],
	[/« /g, `«${INSECABLE}`],
];

const souder = (texte) => SOUDURES.reduce((ecrit, [motif, remplacement]) => ecrit.replace(motif, remplacement), texte);

// Rend ce qu'il faut poser dans un élément : el('p', {}, ecrireTexte(outil.detail)).
export function ecrireTexte(texte) {
	const morceaux = [];
	let fin = 0;
	for (const passage of texte.matchAll(CODE)) {
		if (passage.index > fin) morceaux.push(souder(texte.slice(fin, passage.index)));
		morceaux.push(el('code', {texte: passage[1]}));
		fin = passage.index + passage[0].length;
	}
	if (fin < texte.length) morceaux.push(souder(texte.slice(fin)));
	return morceaux;
}
