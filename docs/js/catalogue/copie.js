// La copie inerte d'un élément du catalogue, posée dans la zone à la place qu'il occupait : ce qui joue la sortie d'une
// carte retirée par un filtre, ou la face qui se retourne quand une fiche s'ouvre ou se ferme. Sans identifiant, hors
// du clavier et des lecteurs d'écran.
import {el} from '../pieces/element.js';

// Les classes d'état, qui cachent une partie de l'élément : la copie montre ce qu'on voyait, pas ce qui attendait.
const ETATS = new Set(['attend', 'passage-attend']);

// rect : la place de l'élément à l'écran, origine : celle de la zone ; classe : celle de la boîte (son rôle) ; habit :
// les classes qui donnent à l'encre l'apparence de l'élément (par défaut les siennes, sans ses états). Rend
// {boite, encre} : la boîte est posée à la place, l'encre porte le contenu, et chacune bouge sans l'autre (une boîte
// qui rogne, une encre qui tombe).
export function copier(zone, element, {rect, origine, classe, habit = null}) {
	const clone = element.cloneNode(true);
	for (const marque of clone.querySelectorAll('[id], [aria-controls], [aria-labelledby]')) {
		for (const attribut of ['id', 'aria-controls', 'aria-labelledby']) marque.removeAttribute(attribut);
	}
	const classes = habit ?? [...element.classList].filter((nom) => !ETATS.has(nom)).join(' ');
	const encre = el('div', {classe: `copie__encre ${classes}`}, [...clone.childNodes]);
	const boite = el('div', {classe: `copie ${classe}`, 'aria-hidden': 'true', inert: true}, [encre]);
	boite.style.cssText = `left: ${(rect.left - origine.left).toFixed(1)}px; top: ${(rect.top - origine.top).toFixed(1)}px; width: ${rect.width.toFixed(1)}px; height: ${rect.height.toFixed(1)}px;`;
	zone.append(boite);
	return {boite, encre};
}
