// La fiche ouverte du catalogue : une seule à la fois. La carte retournée prend toute la largeur de la liste, dans le
// flux : les cartes du dessous descendent pour lui faire place (aucune n'est recouverte), celles de sa rangée
// s'élargissent pour la remplir. Elle se referme par sa tête, par « Refermer la fiche », par Échap (le focus revient à
// la tête) ou par un toucher hors d'elle. Ce module tient l'état ouvert ou fermé ; le retournement est dans
// retournement.js, le glissement des autres cartes dans glissement.js (par « mouvement »).
import {decaler} from '../moteur/defilement.js';

// retournement : null quand le visiteur a demandé moins de mouvement. mouvement(changer, exclus) : change la mise en
// page en faisant glisser les cartes, sauf celles d'« exclus » ; liberer(case) : pose tout de suite une carte encore
// en route (passage.js) ; libre() : où commence l'écran sous le rail et les filtres.
export function creerCartes({zone, retournement, mouvement, liberer, libre}) {
	let ouverte = null;

	// La place d'une case dans la mise en page, sans le mouvement qu'elle joue peut-être (glissement.js).
	function placeDe(element) {
		const enCours = element.style.transform;
		element.style.transform = '';
		const place = element.getBoundingClientRect();
		element.style.transform = enCours;
		return place;
	}

	function poser(tuile, ouvre) {
		tuile.fiche.hidden = !ouvre;
		tuile.tete.setAttribute('aria-expanded', String(ouvre));
		tuile.article.classList.toggle('tuile--carte', ouvre);
		tuile.element.classList.toggle('grille__case--ouverte', ouvre);
	}

	// Amène la carte sous le rail et la barre de filtres si elle dépasse de l'écran.
	function cadrer(tuile) {
		const place = placeDe(tuile.element);
		if (place.top < libre() || place.bottom > window.innerHeight) decaler(place.top - libre(), Boolean(retournement));
	}

	// cadre : faux quand l'appelant place lui-même la page (arrivée par une adresse).
	function basculer(tuile, {cadre = true} = {}) {
		const ouvre = ouverte !== tuile;
		const precedente = ouverte;
		liberer(tuile.element);
		const touchees = [precedente, ouvre ? tuile : null].filter(Boolean);
		const saisies = retournement ? touchees.map((t) => [t, retournement.saisir(t.article)]) : [];
		mouvement(() => {
			if (precedente) poser(precedente, false);
			ouverte = null;
			if (ouvre) {
				poser(tuile, true);
				ouverte = tuile;
			}
		}, touchees.map((t) => t.element));
		for (const [t, saisie] of saisies) retournement.jouer(saisie, t.article);
		if (ouvre && cadre) cadrer(tuile);
	}

	// Referme la carte ouverte quand la grille va changer (un filtre). À appeler dans le « changer » du mouvement :
	// seule la face part en se retournant, la carte reprend sa taille et bouge avec les autres.
	function fermer() {
		if (!ouverte) return;
		const tuile = ouverte;
		const saisie = retournement?.saisir(tuile.article);
		poser(tuile, false);
		ouverte = null;
		if (saisie) retournement.jouer(saisie, null);
	}

	function refermerVers(tuile) {
		if (ouverte !== tuile) return;
		basculer(tuile);
		tuile.tete.focus({preventScroll: true});
	}

	zone.addEventListener('keydown', (evenement) => {
		if (evenement.key === 'Escape' && ouverte && ouverte.article.contains(document.activeElement)) refermerVers(ouverte);
	});
	// Un toucher qui fait défiler la page ne donne pas de clic : seul un vrai toucher hors de la carte la referme.
	document.addEventListener('click', (evenement) => {
		if (!ouverte || ouverte.article.contains(evenement.target) || evenement.target.closest?.('[data-filtres], [data-couche]')) return;
		basculer(ouverte);
	});

	return {
		basculer,
		fermer,
		refermerVers,
		placeDe,
		ouverte: () => ouverte,
	};
}
