// Un texte de la scène derrière son cache : il monte vite et sans rebond, comme les mots du titre. Jamais par un
// ressort : l'élan est réservé aux objets.
import {adoucie, avancee} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {COURSE_MOT, DUREES} from '../../js/valeurs.js';

// contenu : le texte, ou les éléments d'une ligne qui monte d'un bloc (un logo et son texte).
export function creerMot(contenu, classe) {
	const encre = typeof contenu === 'string' ? el('span', {classe: 's6-mot__encre', texte: contenu}) : el('span', {classe: 's6-mot__encre'}, contenu);
	return {element: el('span', {classe: `s6-mot ${classe}`}, [encre]), encre};
}

// part : 0 sous le cache, 1 monté. Rangé sous son cache, le texte est éteint : quand son support se roule ou
// s'écrase, il ne doit pas rester allumé, trop petit, derrière.
export const leverMot = (mot, part) => poser(mot.encre, `translate3d(0, ${n((1 - part) * COURSE_MOT, 1)}%, 0)`, part > 0.001 ? 1 : 0);

// ecoule : secondes depuis le départ de la montée (Infinity : monté depuis longtemps).
const partMontee = (ecoule) => adoucie(avancee(ecoule, 0, DUREES.mot));

// Le texte d'un support sorti par un déclencheur : il monte « retard » secondes après lui. Quand le visiteur
// remonte la page, « ecoule » retombe à 0 d'un coup alors que le support met un instant à rentrer : le texte reste
// monté tant que le support (« sorti », de 0 à 1) se voit encore.
export const partTexte = (ecoule, retard, sorti) => (ecoule > 0 ? partMontee(ecoule - retard) : sorti > 0.02 ? 1 : 0);
