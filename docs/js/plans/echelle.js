// L'échelle des scènes. Une scène se dessine en em, dans un carré de SCENE.largeur em de côté ; ce module donne à
// chacune la taille de son em (--u, en pixels) d'après la place que son plan lui laisse. Lu par un ResizeObserver,
// jamais dans la boucle d'animation.
import {SCENE} from '../valeurs.js';

export function suivreEchelles(scenes, quandChange = () => {}) {
	const regler = (cadre, scene) => {
		const {width, height} = cadre.getBoundingClientRect();
		// À plat, le cadre n'a pas de hauteur propre (c'est la scène qui la lui donne) : seule la largeur compte.
		const epingle = getComputedStyle(cadre.closest('.plan__plateau')).position === 'sticky';
		const u = Math.min(width / SCENE.largeur, epingle ? height / SCENE.hauteur : Infinity, SCENE.uMax);
		if (u > 0) scene.style.setProperty('--u', `${u.toFixed(3)}px`);
	};
	const cadres = new Map(scenes.map((scene) => [scene.parentElement, scene]));
	const observateur = new ResizeObserver((entrees) => {
		for (const entree of entrees) regler(entree.target, cadres.get(entree.target));
		quandChange();
	});
	for (const [cadre, scene] of cadres) {
		regler(cadre, scene);
		observateur.observe(cadre);
	}
}
