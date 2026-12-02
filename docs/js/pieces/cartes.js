// Les deux façons de montrer un outil dans une scène, comme dans la vidéo : la tuile d'application (logo, nom dessous)
// et la carte (logo, nom, badge).
import {el} from './element.js';
import {creerLogo} from './logo.js';

// Côté de la tuile : la propriété CSS --cote, posée par la scène. nom : false pour une tuile au logo seul.
export function creerTuileOutil(outil, {nom = true} = {}) {
	return el('div', {classe: nom ? 'tuile-outil' : 'tuile-outil tuile-outil--nue'}, [
		creerLogo(outil),
		nom && el('span', {classe: 'tuile-outil__nom', texte: outil.nom}),
	]);
}

// badge : un élément rendu par pieces/badge.js, ou rien. Taille de la carte : sa taille de police.
export function creerCarteOutil(outil, badge = null) {
	return el('div', {classe: 'carte-outil'}, [creerLogo(outil), el('span', {texte: outil.nom}), badge]);
}
