// Un nombre qui roule et s'arrête sur la vraie valeur : chaque chiffre est une colonne de 0 à 9 qui défile derrière un
// cache. La valeur vient toujours des données ; ce module ne fait que la montrer.
import {DUREES} from '../valeurs.js';
import {abonner, maintenant} from './boucle.js';
import {adoucie, avancee} from './courbes.js';

const CHIFFRES_MAX = 6;
const CASES = 11; // dix chiffres, puis le zéro répété : le rouleau boucle sans trou
const PAS = 100 / CASES; // hauteur d'une case, en part du rouleau
// Secondes entre le départ de deux colonnes : celui qui doit savoir quand le dernier chiffre se pose s'en sert.
export const DECALAGE_COLONNE = 0.07;

// Rend {element, regler(valeur), lancer(t), image(t), poser()}. Le texte lu par un lecteur d'écran est la valeur
// finale, dès regler().
export function creerCompteur() {
	const element = document.createElement('span');
	element.className = 'compteur';
	const lecture = document.createElement('span');
	lecture.className = 'masque';
	const fenetre = document.createElement('span');
	fenetre.className = 'compteur__fenetre';
	fenetre.setAttribute('aria-hidden', 'true');
	element.append(lecture, fenetre);

	let colonnes = [];
	let depart = null;
	let pose = true;

	const ecrire = (t) => {
		colonnes.forEach(({rouleau, chiffre}, k) => {
			// Les unités partent en dernier et tournent le plus : l'œil suit le nombre de gauche à droite.
			const debut = depart === null ? 0 : depart + k * DECALAGE_COLONNE;
			const part = depart === null ? 0 : adoucie(avancee(t, debut, debut + DUREES.compteur));
			const tours = colonnes.length - 1 - k === 0 ? 2 : 1;
			const position = (tours * 10 + chiffre) * part;
			rouleau.style.transform = `translate3d(0, ${-(position % 10) * PAS}%, 0)`;
		});
	};

	return {
		element,
		regler(valeur) {
			if (!Number.isInteger(valeur) || valeur < 0) throw new Error(`Compteur : ${valeur} n'est pas un entier positif.`);
			const texte = String(valeur).slice(-CHIFFRES_MAX);
			lecture.textContent = String(valeur);
			fenetre.replaceChildren();
			colonnes = [...texte].map((caractere) => {
				const colonne = document.createElement('span');
				colonne.className = 'compteur__colonne';
				const rouleau = document.createElement('span');
				rouleau.className = 'compteur__rouleau';
				for (let n = 0; n < CASES; n++) {
					const case_ = document.createElement('span');
					case_.textContent = String(n % 10);
					rouleau.append(case_);
				}
				colonne.append(rouleau);
				fenetre.append(colonne);
				return {rouleau, chiffre: Number(caractere)};
			});
			// Réglé, le compteur montre sa valeur ; armer() le remet à zéro avant de le faire rouler.
			depart = -Infinity;
			pose = false;
			ecrire(0);
		},
		lancer(t) {
			depart = t;
			pose = false;
		},
		// Remet le compteur à zéro, prêt à rouler de nouveau.
		armer() {
			depart = null;
			pose = false;
			ecrire(0);
		},
		poser() {
			depart = -Infinity;
			pose = false;
			this.image(0);
		},
		image(t) {
			if (pose || !colonnes.length) return;
			if (depart === null) return ecrire(0);
			ecrire(t);
			if (t > depart + DUREES.compteur + colonnes.length * DECALAGE_COLONNE) pose = true;
		},
	};
}

// Fait rouler une série de compteurs depuis zéro, l'un après l'autre, puis rend la boucle : rien ne tourne une fois
// les nombres posés.
export function rouler(compteurs) {
	const depart = maintenant();
	compteurs.forEach((compteur, rang) => {
		compteur.armer();
		compteur.lancer(depart + rang * DUREES.cadenceClaque * 2);
	});
	const fin = depart + compteurs.length * DUREES.cadenceClaque * 2 + DUREES.compteur + 0.6;
	const arreter = abonner((t) => {
		for (const compteur of compteurs) compteur.image(t);
		if (t > fin) arreter();
	});
}
