// Écrit transform et opacity sur un élément, seulement quand la valeur change : une scène peut appeler « poser » à
// chaque image sans faire recalculer un style qui n'a pas bougé.

const memoire = new WeakMap();

export function poser(element, transformation, opacite) {
	let ecrit = memoire.get(element);
	if (!ecrit) {
		ecrit = {transformation: null, opacite: null};
		memoire.set(element, ecrit);
	}
	if (transformation !== undefined && transformation !== ecrit.transformation) {
		ecrit.transformation = transformation;
		element.style.transform = transformation;
	}
	if (opacite !== undefined) {
		const valeur = opacite <= 0.001 ? '0' : opacite >= 0.999 ? '1' : opacite.toFixed(3);
		if (valeur !== ecrit.opacite) {
			ecrit.opacite = valeur;
			element.style.opacity = valeur;
		}
	}
}

// Les nombres d'une transformation, arrondis : des chaînes courtes, et stables quand rien ne bouge.
export const n = (valeur, decimales = 2) => valeur.toFixed(decimales);
