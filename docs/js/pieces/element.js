// Fabrique d'éléments du DOM. Tout texte passe par textContent et tout attribut par setAttribute : aucune donnée
// n'est jamais interprétée comme du HTML.

const ESPACE_SVG = 'http://www.w3.org/2000/svg';

function garnir(element, attributs, enfants) {
	for (const [nom, valeur] of Object.entries(attributs)) {
		if (valeur === null || valeur === undefined || valeur === false) continue;
		if (nom === 'classe') element.setAttribute('class', valeur);
		else if (nom === 'texte') element.textContent = valeur;
		else element.setAttribute(nom, valeur === true ? '' : String(valeur));
	}
	element.append(...enfants.filter((enfant) => enfant !== null && enfant !== undefined && enfant !== false));
	return element;
}

export const el = (nom, attributs = {}, enfants = []) => garnir(document.createElement(nom), attributs, enfants);

export const svg = (nom, attributs = {}, enfants = []) => garnir(document.createElementNS(ESPACE_SVG, nom), attributs, enfants);

// Une icône d'un seul tracé, sur une grille de 24, décorative. Son trait est dessiné par .icone (styles/pieces.css).
export const icone = (trace, classe) =>
	svg('svg', {classe: `icone ${classe}`, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, [svg('path', {d: trace})]);
