// Les plans épinglés : où en est chacun selon le défilement, ce qui en est visible, et la couture qui les sépare
// pendant un volet. Ce module est le seul à poser clip-path et les classes plan--hors / plan--proche sur un plan.
//
// Géométrie (styles/plans.css) : le conteneur du plan i commence en haut[i]. Son volet d'entrée occupe la première
// « course » de défilement, sa partie active va de debut[i] à fin[i] (p de 0 à 1), puis vient le volet d'entrée du plan
// suivant, pendant lequel les deux plateaux sont épinglés l'un sur l'autre.
import {abonner} from '../moteur/boucle.js';
import {borner} from '../moteur/courbes.js';
import {allerA, positionDefilement} from '../moteur/defilement.js';
import {VOLET} from '../valeurs.js';
import {creerVolets} from './volet.js';

export function creerPlans() {
	const plans = [...document.querySelectorAll('[data-plan]')].map((section, rang) => ({
		rang,
		section,
		plateau: section.querySelector('.plan__plateau'),
		type: section.dataset.plan,
		etape: Number(section.dataset.etape) || null,
		acteurs: [],
		haut: 0,
		debut: 0,
		fin: 0,
		repos: 0,
		rognage: null,
		hors: null,
		// L'état passé aux acteurs du plan à chaque image.
		etat: {p: 0, t: 0, dt: 0, entree: 0, sortie: 0, vitesse: 0, fige: false},
	}));
	const dernier = plans[plans.length - 1];
	const suiveurs = [];
	const mesureurs = [];
	const volets = creerVolets(plans);
	const mesure = {hauteur: 0, largeur: 0, course: 0, bas: 0};
	let precedent = positionDefilement();
	let vu = null;

	// Lit la mise en page. Appelé au démarrage et quand la largeur ou la hauteur épinglée change, jamais dans la boucle.
	function mesurer() {
		const defile = window.scrollY;
		mesure.largeur = window.innerWidth;
		mesure.hauteur = plans[0].plateau.offsetHeight;
		mesure.course = VOLET.course * mesure.hauteur;
		// La largeur du plateau, barre de défilement exclue : celle où se découpent les plans.
		volets.mesurer(document.documentElement.clientWidth, mesure.hauteur);
		for (const plan of plans) {
			plan.haut = plan.section.getBoundingClientRect().top + defile;
			// La marge d'ancre (styles/plans.css) est négative : elle pousse l'arrivée jusqu'au plan posé.
			plan.repos = plan.haut - parseFloat(getComputedStyle(plan.section).scrollMarginTop);
		}
		plans.forEach((plan, i) => {
			plan.debut = plan.haut + (i > 0 ? mesure.course : 0);
			plan.fin = i < plans.length - 1 ? plans[i + 1].haut : plan.haut + plan.section.offsetHeight - mesure.hauteur;
		});
		mesure.bas = dernier.haut + dernier.section.offsetHeight;
		for (const mesureur of mesureurs) mesureur();
	}

	// Où en est le visiteur : dans quel plan et à quelle part de sa longueur, ou à quelle distance sous le dernier.
	function place(y) {
		if (y >= mesure.bas) return {plan: null, part: 0, sous: y - mesure.bas};
		let plan = plans[0];
		for (const candidat of plans) if (candidat.haut <= y) plan = candidat;
		return {plan, part: (y - plan.haut) / longueur(plan), sous: 0};
	}
	const longueur = (plan) => (plans[plan.rang + 1]?.haut ?? mesure.bas) - plan.haut;

	// Les barres du navigateur d'Instagram changent la hauteur de la fenêtre sans changer la hauteur épinglée (svh) :
	// dans ce cas rien n'est remesuré, et rien ne saute. Quand la fenêtre change vraiment (téléphone tourné, fenêtre
	// redimensionnée), les plans changent de longueur : le visiteur est ramené là où il en était, pas trois étapes
	// plus loin. « vu » est la dernière position passée dans la boucle, donc celle d'avant le changement.
	window.addEventListener('resize', () => {
		if (window.innerWidth === mesure.largeur && plans[0].plateau.offsetHeight === mesure.hauteur) return;
		const avant = vu === null ? null : place(vu);
		mesurer();
		if (!avant) return;
		const retour = avant.plan ? avant.plan.haut + avant.part * longueur(avant.plan) : mesure.bas + avant.sous;
		if (Math.abs(retour - window.scrollY) > 1) allerA(retour, false);
	});

	function rogner(plan, rognage) {
		if (rognage === plan.rognage) return;
		plan.rognage = rognage;
		plan.plateau.style.clipPath = rognage;
	}

	function image(t, dt) {
		const y = positionDefilement();
		const vitesse = y - precedent;
		precedent = y;
		vu = y;
		const {course} = mesure;

		for (const plan of plans) {
			const {etat} = plan;
			const suivant = plans[plan.rang + 1];
			etat.entree = plan.rang === 0 ? 1 : borner((y - plan.haut) / course);
			etat.sortie = suivant ? borner((y - suivant.haut) / course) : 0;
			etat.p = borner((y - plan.debut) / (plan.fin - plan.debut));
			etat.t = t;
			etat.dt = dt;
			etat.vitesse = vitesse;
			plan.visible = (plan.rang === 0 || etat.entree > 0) && (suivant ? etat.sortie < 1 : y < mesure.bas);
		}

		volets.image(plans, t, dt);
		for (const plan of plans) {
			const suivant = plans[plan.rang + 1];
			const hors = !plan.visible;
			if (hors !== plan.hors) {
				plan.hors = hors;
				plan.section.classList.toggle('plan--hors', hors);
				plan.rognage = null;
				if (hors) {
					plan.plateau.style.clipPath = '';
					for (const acteur of plan.acteurs) acteur.sortir?.();
				}
			}
			const proche = plan.visible && ((plan.etat.entree > 0 && plan.etat.entree < 1) || plan.etat.sortie > 0);
			if (proche !== plan.proche) {
				plan.proche = proche;
				plan.section.classList.toggle('plan--proche', proche);
			}
			if (hors) continue;
			const arrive = plan.rang > 0 && plan.etat.entree < 1 ? volets.decoupe(plan.rang, 'arrivee') : '';
			const part = suivant && plan.etat.sortie > 0 ? volets.decoupe(suivant.rang, 'depart') : '';
			rogner(plan, arrive || part);
		}

		for (const suiveur of suiveurs) suiveur(plans, t, dt, y);
		for (const plan of plans) {
			if (!plan.visible) continue;
			for (const acteur of plan.acteurs) acteur.image(plan.etat);
		}
	}

	return {
		plans,
		mesure,
		mesurer,
		// Un acteur vit dans un plan : son image(etat) n'est appelée que tant que ce plan est à l'écran, et son sortir(),
		// s'il en a un, une fois quand le plan le quitte.
		jouer(plan, acteur) {
			plan.acteurs.push(acteur);
		},
		retirer(plan, acteur) {
			plan.acteurs = plan.acteurs.filter((a) => a !== acteur);
		},
		// Un suiveur reçoit l'état de tous les plans à chaque image (le rail).
		suivre(suiveur) {
			suiveurs.push(suiveur);
		},
		// Appelé après chaque mesure de la page : pour qui garde des positions en mémoire (le rail, l'en-tête).
		apresMesure(mesureur) {
			mesureurs.push(mesureur);
		},
		// La position de défilement où un plan est entièrement posé : là qu'arrivent le rail, les liens et le clavier.
		repos: (plan) => plan.repos,
		demarrer() {
			mesurer();
			return abonner(image);
		},
	};
}
