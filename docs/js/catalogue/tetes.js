// Les titres de catégorie du catalogue quand la page est vivante : le nom monte derrière ses caches, puis le compte
// (qui roule) et le résumé se découvrent. Un titre se couche quand il attend, et se lève à sa première arrivée sous le
// défilement (arrivee.js) ou à sa nouvelle place après un filtre (catalogue.js). Ce module n'est pas appelé quand le
// visiteur a demandé moins de mouvement.
import {abonner} from '../moteur/boucle.js';
import {DECALAGE_COLONNE} from '../moteur/compteur.js';
import {creerMontee} from '../moteur/mots.js';
import {DUREES} from '../valeurs.js';

// L'instant où lancer un compte de « chiffres » colonnes pour que la dernière s'arrête à « fin ».
const departPour = (fin, chiffres) => fin - DUREES.compteur - (chiffres - 1) * DECALAGE_COLONNE;

export function creerTetes() {
	const enCours = new Map(); // titre en mouvement -> instant où tout est posé
	const montees = new Map(); // élément du titre -> {montee, compteur}
	let rendre = null;

	function image(t) {
		for (const [titre, fin] of enCours) {
			const {montee, compteur} = montees.get(titre);
			montee.image(t);
			compteur.image(t);
			if (t > fin) enCours.delete(titre);
		}
		if (enCours.size === 0 && rendre) {
			rendre();
			rendre = null;
		}
	}

	function jouer(titre, fin) {
		enCours.set(titre, Math.max(fin, enCours.get(titre) ?? 0));
		if (!rendre) rendre = abonner(image);
	}

	return {
		// Une catégorie : {tete, titre, compte, resume, compteur}. Son nom est découpé en mots une seule fois.
		preparer({tete, titre, compte, resume, compteur}) {
			montees.set(tete, {montee: creerMontee(titre, [compte, resume].filter(Boolean)), compteur});
		},
		coucher(tete) {
			const {montee, compteur} = montees.get(tete);
			enCours.delete(tete);
			montee.coucher();
			compteur.armer();
		},
		// Lève le titre à l'instant « depart » (il reste couché jusque-là), et fait rouler son compte. accord
		// {fin, chiffres}, après un filtre : le compte s'arrête à « fin », quand la dernière carte se pose ; s'il n'a
		// pas le temps d'un tour entier avant, il se découvre déjà lancé, comme dans rouler().
		lever(tete, depart, accord = null) {
			const {montee, compteur} = montees.get(tete);
			const roule = accord ? departPour(accord.fin, accord.chiffres) : depart;
			montee.coucher();
			montee.lever(depart);
			compteur.armer();
			compteur.lancer(roule);
			jouer(tete, Math.max(depart + montee.duree, roule + DUREES.compteur) + 0.4);
		},
		// Le compte seul roule de nouveau, le titre restant à sa place : un filtre a changé son nombre. Il s'arrête à
		// l'instant « fin », celui où la dernière carte de la catégorie se pose ; s'il n'a pas le temps d'un tour entier,
		// il part déjà lancé. chiffres : le nombre de chiffres du compte (chaque colonne part un peu après la précédente).
		rouler(tete, fin, chiffres) {
			const {compteur} = montees.get(tete);
			compteur.armer();
			compteur.lancer(departPour(fin, chiffres));
			jouer(tete, fin + 0.4);
		},
	};
}
