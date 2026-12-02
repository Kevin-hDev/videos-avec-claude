// Ce avec quoi le visiteur agit dans une scène : le champ de saisie et son bouton d'envoi, le curseur, le téléphone.
// L'application qu'on montre dans le téléphone reste un décor générique.
import {el, svg} from './element.js';

// Rend {element, texte, barre, envoi}. La scène écrit dans « texte » par textContent, lettre par lettre.
export function creerChamp(invite = '') {
	const texte = el('span', {classe: 'champ__texte', 'data-invite': invite});
	const barre = el('span', {classe: 'champ__barre'});
	const envoi = el('span', {classe: 'champ__envoi'}, [
		svg('svg', {viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, [svg('path', {d: 'M12 19V6M6.5 11.5L12 6l5.5 5.5'})]),
	]);
	const element = el('div', {classe: 'champ'}, [texte, barre, envoi]);
	return {element, texte, barre, envoi};
}

export const creerCurseur = () =>
	svg('svg', {classe: 'curseur', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, [
		svg('path', {d: 'M5 3l14 9.2-6.4 1.3 3.7 7-2.7 1.4-3.6-7L5 19.6z'}),
	]);

// Rend {element, ecran} : la scène pose ce qu'elle veut dans l'écran.
export function creerTelephone() {
	const ecran = el('div', {classe: 'telephone__ecran'});
	const element = el('div', {classe: 'telephone'}, [el('span', {classe: 'telephone__encoche', 'aria-hidden': 'true'}), ecran]);
	return {element, ecran};
}
