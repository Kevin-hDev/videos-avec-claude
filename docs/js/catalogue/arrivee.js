// La première arrivée des titres de catégorie sous le défilement : chaque titre se lève (tetes.js) quand il atteint
// l'écran, une seule fois. Les cartes, elles, arrivent du mur du portail (passage.js). Tant qu'un titre attend, la
// classe « attend » le tient couché ; le clavier n'attend pas : un titre dont la catégorie reçoit le focus se lève
// aussitôt. Ce module n'est pas appelé quand le visiteur a demandé moins de mouvement.
const ATTEND = 'attend';

export function creerArrivee(zone, glissement, tetes) {
	const titres = new Set(); // en-têtes de catégorie qui attendent

	function lever(tete) {
		if (!titres.delete(tete)) return;
		observateur.unobserve(tete);
		tete.classList.remove(ATTEND);
		tetes.lever(tete, glissement.apresTrappe());
	}

	const observateur = new IntersectionObserver(
		(entrees) => {
			for (const entree of entrees) if (entree.isIntersecting) lever(entree.target);
		},
		// Un titre se lève quand il dépasse un peu du bas de l'écran, pas à son premier pixel.
		{rootMargin: '0px 0px -6% 0px'},
	);

	zone.addEventListener('focusin', (evenement) => {
		const tete = evenement.target.closest?.('.groupe')?.querySelector('.groupe__tete');
		if (tete) lever(tete);
	});

	return {
		// groupes : [{tete}], un par catégorie, déjà préparés dans tetes.js. Ce qui attendait d'une liste précédente est
		// oublié.
		attendre(groupes) {
			observateur.disconnect();
			titres.clear();
			for (const {tete} of groupes) {
				tetes.coucher(tete);
				tete.classList.add(ATTEND);
				titres.add(tete);
				observateur.observe(tete);
			}
		},
		// Vrai tant que le titre ne s'est pas levé : rien d'autre ne doit le déplacer d'ici là.
		attend: (tete) => titres.has(tete),
	};
}
