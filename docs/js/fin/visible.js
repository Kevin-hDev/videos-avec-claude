// Ce qui se joue une fois, quand un élément de la fin de page entre à l'écran : le titre qui monte, les murs qui se
// remplissent, la scène finale, la phrase qui se tape. Puis une boucle qui se rend d'elle-même une fois tout posé.
import {abonner, maintenant} from '../moteur/boucle.js';

// seuil : la part de l'élément qui doit être à l'écran. jouer(depart) est appelé une fois.
export function quandVisible(element, seuil, jouer) {
	const observateur = new IntersectionObserver(
		(entrees) => {
			if (!entrees.some((entree) => entree.isIntersecting)) return;
			observateur.disconnect();
			jouer(maintenant());
		},
		{threshold: seuil},
	);
	observateur.observe(element);
}

// Appelle image(t) à chaque image jusqu'à « fin » (secondes, temps de la page), puis une dernière fois à fin.
export function jouerJusqua(fin, image) {
	const rendre = abonner((t) => {
		image(Math.min(t, fin));
		if (t >= fin) rendre();
	});
}
