// Les mouvements de la grille du catalogue ; seul module à écrire transform et clip-path sur les cases (<li>) et les
// titres de catégorie. Rien n'y passe par la transparence, et deux textes ne passent jamais l'un sur l'autre :
//   - une case qui reste glisse jusqu'à sa nouvelle place, par un ressort sans dépassement ; si elle s'élargit (sa
//     rangée se vide ou une fiche s'ouvre à côté), son bord droit se déroule jusqu'à sa nouvelle largeur ;
//   - une case qui entre monte de derrière le bord bas de sa place, comme un mot derrière son cache, et s'y pose avec
//     l'élan de la vidéo ;
//   - une case retirée laisse une copie qui bascule et tombe par une trappe ouverte à son bord bas ;
//   - un titre qui bouge ou disparaît s'enfonce de même derrière son bord bas ; à sa nouvelle place, il remonte (le
//     catalogue le relève, par le rappel donné à reagencer).
// Les places sont lues dans le gestionnaire du clic, jamais dans la boucle, qui se rend dès que tout est arrivé.
import {abonner, maintenant} from '../moteur/boucle.js';
import {acceleree, avancee, dureeRessort, ressort} from '../moteur/courbes.js';
import {DUREES, RESSORTS} from '../valeurs.js';
import {copier} from './copie.js';

const ANIMES_MAX = 80; // au-delà, les cases en trop changent de place sans glisser
const SORTANTS_MAX = 24; // copies qui tombent en même temps : ce qu'un écran montre
const MARGE = 300; // pixels autour de l'écran : ce qui est plus loin ne s'anime pas
const CASCADE_MAX = 6; // au-delà, les entrées partent ensemble : la cascade reste courte
const PENTE = 13; // degrés dont bascule une tuile qui tombe
const OMBRE = 48; // pixels laissés à l'ombre d'une case, sur les côtés que le cache ne coupe pas
const DUREE_CHUTE = DUREES.bloc;
// Ce qui entre attend que ce qui sort ait passé la trappe : jamais deux textes au même endroit.
const RETARD_ENTREE = DUREE_CHUTE;
const DUREE_POSE = dureeRessort(RESSORTS.pose);
const DUREE_ELAN = dureeRessort(RESSORTS.elan);

// Le cache d'une case : son bas coupé de « bas » pixels (elle monte), son bord droit de « droite » pixels (elle
// s'élargit) ; le haut et la gauche laissent passer l'ombre.
const cache = (bas, droite) => `inset(${-OMBRE}px ${(droite > 0 ? droite : -OMBRE).toFixed(1)}px ${Math.max(0, bas).toFixed(1)}px ${-OMBRE}px)`;
const bouge = (avant, apres) => Math.abs(avant.left - apres.left) > 0.5 || Math.abs(avant.top - apres.top) > 0.5;

// zone : l'élément où vivent les cases ; les copies qui tombent y sont posées, à leur ancienne place.
export function creerGlissement(zone) {
	const actifs = new Map(); // case -> {glisse, entree, elargit}, chacun {depart, …} ou null
	let sortants = [];
	let rendre = null;
	// Jusqu'à quand des copies tombent encore : ce qui arrive d'ici là (une catégorie amenée à l'écran par un filtre,
	// arrivee.js) attend son tour.
	let trappe = 0;
	const apresTrappe = () => Math.max(maintenant(), trappe);

	function image(t) {
		for (const [element, mouvement] of actifs) {
			let x = 0;
			let y = 0;
			let bas = 0;
			let droite = 0;
			if (mouvement.glisse) {
				const ecoule = t - mouvement.glisse.depart;
				if (ecoule >= DUREE_POSE) mouvement.glisse = null;
				else {
					const reste = 1 - ressort(ecoule, RESSORTS.pose);
					x = mouvement.glisse.dx * reste;
					y = mouvement.glisse.dy * reste;
				}
			}
			if (mouvement.entree) {
				const ecoule = t - mouvement.entree.depart;
				if (ecoule >= DUREE_ELAN) mouvement.entree = null;
				else {
					bas = mouvement.entree.hauteur * (1 - ressort(ecoule, RESSORTS.elan));
					y += bas;
				}
			}
			if (mouvement.elargit) {
				const ecoule = t - mouvement.elargit.depart;
				if (ecoule >= DUREE_POSE) mouvement.elargit = null;
				else droite = mouvement.elargit.ecart * (1 - ressort(ecoule, RESSORTS.pose));
			}
			if (!mouvement.glisse && !mouvement.entree && !mouvement.elargit) {
				element.style.transform = '';
				element.style.clipPath = '';
				actifs.delete(element);
				continue;
			}
			element.style.transform = x || y ? `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)` : '';
			element.style.clipPath = bas > 0 || droite > 0 ? cache(bas, droite) : '';
		}
		sortants = sortants.filter(({boite, encre, depart, chute, pente}) => {
			const part = acceleree(avancee(t, depart, depart + DUREE_CHUTE));
			if (part >= 1) {
				boite.remove();
				return false;
			}
			encre.style.transform = `translate3d(0, ${(chute * part).toFixed(1)}px, 0) rotate(${(pente * part).toFixed(2)}deg)`;
			return true;
		});
		if (actifs.size === 0 && sortants.length === 0 && rendre) {
			rendre();
			rendre = null;
		}
	}

	function animer(depart) {
		if (actifs.size === 0 && sortants.length === 0) return;
		image(depart);
		if (!rendre) rendre = abonner(image);
	}

	const proche = (rect) => rect && rect.bottom > -MARGE && rect.top < window.innerHeight + MARGE;
	const aLEcran = (rect) => rect.bottom > 0 && rect.top < window.innerHeight;
	const mouvementDe = (element) => actifs.get(element) ?? {glisse: null, entree: null, elargit: null};
	const cascade = (rang) => Math.min(rang, CASCADE_MAX) * DUREES.cadenceClaque;

	// La copie d'un élément qui vient d'être retiré ou déplacé, à son ancienne place, qui passe par sa trappe.
	function faireTomber(element, ancien, origine, depart, pente) {
		if (!aLEcran(ancien) || sortants.length >= SORTANTS_MAX) return;
		const titre = element.classList.contains('groupe__tete');
		const {boite, encre} = copier(zone, element, {rect: ancien, origine, classe: 'sortant'});
		// Une tuile a de la masse : elle bascule et file ; un titre s'enfonce droit, sans rebond.
		sortants.push({boite, encre, depart, pente: titre ? 0 : pente, chute: ancien.height * (titre ? 1.15 : 1.5)});
	}

	return {
		// Les places actuelles des éléments affichés, et celle de la zone. À appeler juste avant de changer la mise en page.
		photographier(elements) {
			const places = new Map();
			for (const element of elements) {
				if (element.offsetParent !== null) places.set(element, element.getBoundingClientRect());
			}
			return {places, origine: zone.getBoundingClientRect()};
		},
		// À appeler juste après le changement. cases : les cartes (et le panneau « aucun outil ») ; titres : les en-têtes
		// de catégorie ; relever(titre, depart) : fait remonter un titre à sa place, à l'instant donné. Rend, pour chaque
		// case restée ou entrée, l'instant où elle sera posée (Map case -> secondes).
		reagencer({places, origine}, {cases, titres, relever}) {
			const depart = maintenant();
			const poses = new Map();
			trappe = depart + RETARD_ENTREE;
			let entrants = 0;
			let tombes = 0;
			for (const element of cases) {
				// Un élément déjà en mouvement repart de sa place de mise en page, pas de sa place animée.
				element.style.transform = '';
				element.style.clipPath = '';
				const ancien = places.get(element);
				if (element.offsetParent === null) {
					actifs.delete(element);
					if (ancien) faireTomber(element, ancien, origine, depart, (tombes++ % 2 ? -1 : 1) * PENTE);
					continue;
				}
				const nouveau = element.getBoundingClientRect();
				if (!proche(ancien) && !proche(nouveau)) continue;
				if (actifs.size >= ANIMES_MAX && !actifs.has(element)) continue;
				const mouvement = mouvementDe(element);
				if (!ancien) {
					const debut = depart + RETARD_ENTREE + cascade(aLEcran(nouveau) ? entrants++ : 0);
					mouvement.entree = {depart: debut, hauteur: nouveau.height};
					mouvement.glisse = null;
					mouvement.elargit = null;
					actifs.set(element, mouvement);
					poses.set(element, debut + DUREE_ELAN);
					continue;
				}
				mouvement.entree = null;
				const dx = ancien.left - nouveau.left;
				const dy = ancien.top - nouveau.top;
				mouvement.glisse = dx !== 0 || dy !== 0 ? {depart, dx, dy} : null;
				const ecart = nouveau.width - ancien.width;
				mouvement.elargit = ecart > 1 ? {depart, ecart} : null;
				if (mouvement.glisse || mouvement.elargit) {
					actifs.set(element, mouvement);
					poses.set(element, depart + DUREE_POSE);
				} else actifs.delete(element);
			}
			for (const titre of titres) {
				const ancien = places.get(titre);
				const visible = titre.offsetParent !== null;
				const nouveau = visible ? titre.getBoundingClientRect() : null;
				if (ancien && (!visible || bouge(ancien, nouveau))) faireTomber(titre, ancien, origine, depart, 0);
				if (visible && (!ancien || bouge(ancien, nouveau))) relever(titre, depart + RETARD_ENTREE);
			}
			animer(depart);
			return poses;
		},
		// L'instant où une arrivée peut commencer : tout de suite, ou quand les copies ont passé la trappe.
		apresTrappe,
	};
}
