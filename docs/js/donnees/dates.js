// Les dates de vérification des outils, écrites comme on les lit en français.
import {INSECABLE} from './texte.js';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// « 2026-12-01 » -> « 1er décembre 2026 ». Le format est déjà validé par donnees/outils.js. Le jour, le mois et
// l'année tiennent ensemble : une date coupée en fin de ligne laisse son jour seul au bout.
export function ecrireDate(iso) {
	const [annee, mois, jour] = iso.split('-').map(Number);
	return [jour === 1 ? '1er' : jour, MOIS[mois - 1], annee].join(INSECABLE);
}
