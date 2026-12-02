// La position du défilement, lue dans l'écouteur (passif) et jamais dans la boucle d'animation. Le défilement reste
// celui du navigateur : ce module l'écoute, il ne le modifie pas.

let position = window.scrollY;

window.addEventListener(
	'scroll',
	() => {
		position = window.scrollY;
	},
	{passive: true},
);

export const positionDefilement = () => position;

// Les sauts demandés par un clic ou par le clavier. « doux » laisse faire le défilement doux du navigateur.
export function allerA(haut, doux = true) {
	window.scrollTo({top: Math.max(0, Math.round(haut)), behavior: doux ? 'smooth' : 'instant'});
}

// Le même saut, compté depuis la place actuelle de la page. Elle est relue à l'instant : quand la mise en page vient
// de changer (un filtre raccourcit la liste), le navigateur a déjà déplacé la page pour garder à l'écran ce qu'on y
// voyait, et l'écouteur ci-dessus ne le sait pas encore. À n'appeler que depuis un clic ou une touche, jamais depuis
// la boucle.
export function decaler(ecart, doux = true) {
	allerA(window.scrollY + ecart, doux);
}
