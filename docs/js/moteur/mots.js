// Les mots qui montent derrière un cache, vite et sans rebond (règle de la vidéo), et les blocs de texte courant qui
// se découvrent de haut en bas juste après.
import {COURSE_MOT, DUREES} from '../valeurs.js';
import {adoucie, avancee} from './courbes.js';

// Enveloppe chaque mot d'un élément dans un cache (.mot) et son encre (.mot__encre), sans toucher au texte lu par un
// lecteur d'écran. Rend les encres, dans l'ordre de lecture.
export function decouperEnMots(element) {
	const encres = [];
	const textes = [];
	const parcours = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
	while (parcours.nextNode()) textes.push(parcours.currentNode);
	for (const texte of textes) {
		const morceaux = texte.data.split(/([ \n\t]+)/);
		const fragment = document.createDocumentFragment();
		for (const morceau of morceaux) {
			if (morceau === '') continue;
			if (/^[ \n\t]+$/.test(morceau)) {
				fragment.append(' ');
				continue;
			}
			const cache = document.createElement('span');
			cache.className = 'mot';
			const encre = document.createElement('span');
			encre.className = 'mot__encre';
			encre.textContent = morceau;
			cache.append(encre);
			fragment.append(cache);
			encres.push(encre);
		}
		texte.replaceWith(fragment);
	}
	return encres;
}

// Une montée : les mots d'un titre, puis ses blocs. « lever(t) » la lance à l'instant t, « coucher() » la remet sous
// ses caches, « image(t) » pose les transformations. Tant qu'elle n'est pas lancée, tout est caché.
export function creerMontee(titre, blocs = []) {
	const encres = titre ? decouperEnMots(titre) : [];
	const finMots = encres.length ? (encres.length - 1) * DUREES.ecartMots + DUREES.mot : 0;
	let depart = null;
	let pose = false;

	const ecrire = (t) => {
		encres.forEach((encre, k) => {
			const part = depart === null ? 0 : adoucie(avancee(t, depart + k * DUREES.ecartMots, depart + k * DUREES.ecartMots + DUREES.mot));
			encre.style.transform = part >= 1 ? '' : `translate3d(0, ${(1 - part) * COURSE_MOT}%, 0)`;
		});
		blocs.forEach((bloc, k) => {
			const debut = depart === null ? 0 : depart + finMots * 0.6 + k * DUREES.ecartMots * 2;
			const part = depart === null ? 0 : adoucie(avancee(t, debut, debut + DUREES.bloc));
			if (part >= 1) {
				bloc.style.clipPath = '';
				bloc.style.transform = '';
			} else {
				// Le bas reste ouvert de 12 px quand le bloc est presque entier : l'ombre d'un bouton n'est pas rognée.
				bloc.style.clipPath = `inset(-12px -12px ${(1 - part) * 100}% -12px)`;
				bloc.style.transform = `translate3d(0, ${(1 - part) * 14}px, 0)`;
			}
		});
	};

	return {
		duree: finMots * 0.6 + blocs.length * DUREES.ecartMots * 2 + DUREES.bloc,
		levee: () => depart !== null,
		lever(t) {
			depart = t;
			pose = false;
		},
		coucher() {
			depart = null;
			pose = false;
			ecrire(0);
		},
		// Montre tout, sans mouvement : « moins de mouvement », ou une arrivée au milieu du plan.
		poser() {
			depart = -Infinity;
			pose = false;
			this.image(0);
		},
		image(t) {
			if (pose) return;
			ecrire(t);
			if (depart !== null && t > depart + this.duree) pose = true;
		},
	};
}
