// Les fenêtres : le terminal sombre et la fenêtre d'application claire. Décors génériques, qui ne copient l'écran
// d'aucun produit.
import {el} from './element.js';

export const creerFeux = () => el('span', {classe: 'feux', 'aria-hidden': 'true'}, [el('span'), el('span'), el('span')]);

// Rend {element, corps}. Les lignes s'ajoutent par creerLigneTerminal.
export function creerTerminal(titre = '') {
	const corps = el('div', {classe: 'terminal__corps'});
	const element = el('div', {classe: 'terminal'}, [
		el('div', {classe: 'terminal__barre'}, [creerFeux(), titre && el('span', {classe: 'terminal__titre', texte: titre})]),
		corps,
	]);
	return {element, corps};
}

// Une ligne de commande : l'invite, le texte (à remplir lettre par lettre par la scène) et la barre de saisie.
export function creerLigneTerminal(invite = '$') {
	const texte = el('span');
	const barre = el('span', {classe: 'terminal__curseur'});
	const element = el('div', {classe: 'terminal__ligne'}, [el('span', {classe: 'terminal__invite', texte: invite}), texte, barre]);
	return {element, texte, barre};
}

// onglets : des libellés ; actif : le rang de l'onglet allumé. Rend {element, corps}.
export function creerFenetre(onglets = [], actif = 0) {
	const corps = el('div', {classe: 'fenetre__corps'});
	const element = el('div', {classe: 'fenetre'}, [
		el('div', {classe: 'fenetre__barre'}, [
			creerFeux(),
			onglets.length > 0 &&
				el(
					'span',
					{classe: 'fenetre__onglets'},
					onglets.map((texte, rang) => el('span', {classe: rang === actif ? 'fenetre__onglet--actif' : null, texte})),
				),
		]),
		corps,
	]);
	return {element, corps};
}
