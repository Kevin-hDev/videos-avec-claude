// L'attente du catalogue, tant que outils.json n'est pas arrivé : une rangée de tuiles d'application posées sur leur
// dos se retournent une à une et montrent chacune un objet d'outil, puis se retournent de nouveau, et ainsi de suite.
// Chaque tuile claque en fin de tour. Rien n'y passe par la transparence : la face cachée l'est par son dos. Quand le
// visiteur a demandé moins de mouvement, les tuiles sont posées, faces visibles.
import {abonner, maintenant} from '../moteur/boucle.js';
import {dureeRessort, ressort} from '../moteur/courbes.js';
import {el} from '../pieces/element.js';
import {creerPicto} from '../pieces/pictos.js';
import {DUREES, RESSORTS} from '../valeurs.js';

// Des dessins qui ne dépendent d'aucun outil : une sorte à dessin unique, ou une skill qui a le sien. Une sorte à
// plusieurs dessins prendrait son tour à un vrai outil (js/pieces/pictos.js les donne à tour de rôle).
const FACES = [['voix', ''], ['skill', 'skill-outliers'], ['base', ''], ['skill', 'skill-steal'], ['habillage', ''], ['skill', 'skill-studio-script']];
const CADENCE = DUREES.cadenceClaque * 2.4; // secondes entre deux tuiles qui se retournent
const TENUE = DUREES.compteur * 0.7; // la rangée reste un moment d'un côté avant de repartir
const PERSPECTIVE = 320; // pixels : la profondeur du retournement

// Rend {elements, arreter()} : les éléments à poser dans la zone, et ce qui arrête le mouvement quand ils partent.
export function creerAttente({anime}) {
	const tuiles = FACES.map(([sorte, cle]) =>
		el('span', {classe: 'attente__tuile'}, [
			el('span', {classe: 'attente__dos'}, [el('span', {classe: 'attente__creux'})]),
			el('span', {classe: 'attente__face'}, [creerPicto(sorte, cle)]),
		]),
	);
	const rangee = el('div', {classe: 'attente__rangee', 'aria-hidden': 'true'}, tuiles);
	const elements = [el('div', {classe: 'catalogue__panneau catalogue__panneau--attente'}, [rangee, el('p', {classe: 'catalogue__message', role: 'status', texte: 'Chargement des outils…'})])];
	const tourner = (tuile, degres) => (tuile.style.transform = `perspective(${PERSPECTIVE}px) rotateY(${degres.toFixed(1)}deg)`);
	if (!anime) {
		tuiles.forEach((tuile) => tourner(tuile, 180));
		return {elements, arreter() {}};
	}

	const tour = (tuiles.length - 1) * CADENCE + dureeRessort(RESSORTS.claque) * 0.7;
	const demi = tour + TENUE;
	const depart = maintenant();
	const rendre = abonner((t) => {
		const dans = (t - depart) % (2 * demi);
		const retour = dans >= demi;
		const ecoule = retour ? dans - demi : dans;
		tuiles.forEach((tuile, rang) => tourner(tuile, (retour ? 180 : 0) + 180 * ressort(ecoule - rang * CADENCE, RESSORTS.claque)));
	});
	return {elements, arreter: rendre};
}
