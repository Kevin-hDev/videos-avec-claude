// Les prises de voix : une par source, l'une après l'autre, jamais deux à la fois. Chaque prise relit tout le script :
// la tête de lecture parcourt les lignes, chaque brin quitte la feuille quand elle passe sur lui, traverse la source
// et arrive dans la piste, où il remplace la barre de la prise d'avant. Ce module est le seul à dire quand : la
// feuille, le flux, les sources et la piste le lui demandent.
import {avancee, borner, douce} from '../../js/moteur/courbes.js';
import {FLOTTEMENT} from '../../js/valeurs.js';

// Le battement d'une voix qui parle, pour onde() : sept fois plus vite qu'un objet ne flotte. La jauge de la source
// et les barres de la piste battent à ce même rythme.
export const PAROLE = FLOTTEMENT.periodes.map((periode) => periode / 7);

// de, a : la plage du défilement (p) réservée aux prises. ecart : le temps mort entre deux prises, où la piste pâlit
// et la tête revient. vol : ce que dure le trajet d'un brin. pose : la part de ce trajet à partir de laquelle sa barre
// se dresse dans la piste. instants : pour chaque brin, à quelle part de la lecture (0 à 1) la tête passe sur lui.
export function creerPrises({nombre, de, a, ecart, vol, pose, instants}) {
	const duree = (a - de - ecart * (nombre - 1)) / nombre;
	const lecture = duree - vol;
	const debut = (m) => de + m * (duree + ecart);
	const fin = (m) => debut(m) + duree;
	const courante = (q) => Math.max(-1, Math.min(nombre - 1, Math.floor((q - de + ecart) / (duree + ecart))));
	const voler = (m, n, q) => borner((q - debut(m) - instants[n] * lecture) / vol);
	const retour = (m, q) => douce(avancee(q, fin(m), fin(m) + ecart));

	// Part de la piste où les barres de la prise m se dressent déjà. Les brins ne partent pas à intervalles égaux (la
	// voix retombe entre deux lignes) : on cherche donc entre quels brins on se trouve.
	function dressee(m, q) {
		const instant = (q - debut(m) - pose * vol) / lecture;
		const suivant = instants.findIndex((passage) => passage > instant);
		if (suivant <= 0) return suivant < 0 ? 1 : 0;
		const avant = instants[suivant - 1];
		return (suivant - 1 + (instant - avant) / (instants[suivant] - avant)) / (instants.length - 1);
	}

	return {
		nombre,
		// La prise en cours, ou la dernière commencée ; -1 avant la première. Une prise commence dès que la piste de la
		// précédente pâlit.
		courante,
		// Part du script déjà lue par la prise m.
		lue: (m, q) => avancee(q, debut(m), debut(m) + lecture),
		// Où en est le brin n de la prise m : 0 sur la feuille, 1 dans la piste.
		vol: voler,
		// De 0 à 1 : la barre du brin n se dresse à la fin de son vol.
		posee: (m, n, q) => avancee(voler(m, n, q), pose, 1),
		// La tête de la piste, de 0 à 1 : elle ouvre la route aux barres qui se dressent, puis revient au début entre
		// deux prises et après la dernière.
		tete(q) {
			const m = courante(q);
			if (m < 0) return 0;
			return Math.max(dressee(m, q) * (1 - retour(m, q)), m > 0 ? 1 - retour(m - 1, q) : 0);
		},
		// La piste de la prise d'avant pâlit juste avant que m commence.
		efface: (m, q) => (m > 0 ? avancee(q, debut(m) - ecart, debut(m)) : 0),
		// De 0 à 1 : la source m est celle qui parle.
		activite: (m, q) => douce(avancee(q, debut(m) - ecart * 0.8, debut(m))) * (1 - douce(avancee(q, fin(m), fin(m) + ecart * 0.8))),
	};
}
