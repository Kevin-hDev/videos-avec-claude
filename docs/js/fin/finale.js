// La dernière image de la page reprend la dernière image de la vidéo. La pastille « GIVE ME MORE » bascule par la
// tranche puis s'enfonce comme un bouton qu'on presse ; la carte « le lien » (js/pieces/carteLien.js) arrive par son
// en-tête seul, son cadenas s'ouvre en vert, son corps se déplie avec ses lignes cochées et le bouton du dépôt ; les
// tuiles d'outils se déploient de derrière elle. Le même rythme qu'à l'ouverture (js/entete/ouverture.js).
//
// La place de chaque objet est en CSS (styles/fin-finale.css) ; ce module pose le mouvement. La carte se déplie dans
// une place réservée à sa hauteur dépliée : le pied de page ne bouge pas pendant qu'elle s'ouvre.
import {abonner, maintenant} from '../moteur/boucle.js';
import {adoucie, avancee, bosse, dureeRessort, ressort} from '../moteur/courbes.js';
import {n, poser} from '../moteur/style.js';
import {creerTuileOutil} from '../pieces/cartes.js';
import {choisirEntourage, creerCarteLien, ENTOURAGE} from '../pieces/carteLien.js';
import {el} from '../pieces/element.js';
import {DUREES, RESSORTS} from '../valeurs.js';
import {quandVisible} from './visible.js';

const ANGLE_BASCULE = -88; // degrés : la pastille part couchée sur sa tranche, comme à l'ouverture
const PERSPECTIVE = 900; // px
const MONTEE_CARTE = 0.6; // l'en-tête de la carte monte de tant de sa hauteur en arrivant
const OUTIL_TOURNE = 16; // degrés : un outil sort de derrière la carte en se redressant
const ECRASE = 0.07; // la carte se pose : écrasement, en part de sa hauteur
// Secondes depuis le départ.
const APPUI = DUREES.bloc * 1.4;
const CARTE = APPUI + 0.12;
const CARTE_VOL = 0.3;
const CADENAS = CARTE + CARTE_VOL;
const DEPLIE = CADENAS + 0.2;
const DUREE_DEPLIE = 0.5;
const OUTILS = DEPLIE + 0.3;
const POSE_OUTIL = dureeRessort(RESSORTS.elan);
const FIN = OUTILS + ENTOURAGE * DUREES.cadenceClaque + POSE_OUTIL;

// scene : [data-finale]. anime : faux quand le visiteur a demandé moins de mouvement (tout est posé d'emblée).
export function creerFinale(scene, {anime}) {
	const pastille = scene.querySelector('.fin__pastille');
	const corps = scene.querySelector('.fin__pastille-corps');
	const place = scene.querySelector('[data-carte]');
	const zone = scene.querySelector('[data-finale-outils]');
	// Le lien du dépôt est dans index.html, lisible sans JavaScript ; il passe dans le corps de la carte.
	const lien = creerCarteLien({pied: place.querySelector('.fin__ouvrir')});
	place.replaceChildren(lien.element);
	const outils = [];
	let t0 = null;
	let rendre = null;
	let pose = !anime;

	// Lit la mise en page, hors de la boucle : la hauteur réservée à la carte, d'où partent les outils.
	function mesurer() {
		lien.mesurer();
		scene.style.setProperty('--fin-carte-hauteur', `${lien.hauteurPleine()}px`);
		const centre = {x: place.offsetLeft + place.offsetWidth / 2, y: place.offsetTop + lien.hauteurPleine() / 2};
		for (const outil of outils) {
			outil.depuis = {x: centre.x - (outil.element.offsetLeft + outil.element.offsetWidth / 2), y: centre.y - (outil.element.offsetTop + outil.element.offsetHeight / 2)};
		}
	}

	// outil.depart : l'instant où il sort de derrière la carte (Infinity tant que la scène n'est pas partie). Rend vrai
	// tant qu'il bouge.
	function poserOutil(outil, t) {
		const d = t - outil.depart;
		const p = Math.max(0, ressort(d, RESSORTS.elan));
		const tour = (1 - p) * (outil.rang % 2 ? OUTIL_TOURNE : -OUTIL_TOURNE);
		poser(outil.element, d > POSE_OUTIL ? '' : `translate3d(${n((1 - p) * outil.depuis.x)}px, ${n((1 - p) * outil.depuis.y)}px, 0) rotate(${n(tour)}deg) scale(${n(p, 3)})`, p > 0.03 ? 1 : 0);
		return d <= POSE_OUTIL;
	}

	// Rend vrai tant que quelque chose bouge.
	function image(t) {
		const e = t - t0;
		let finie = e > FIN;
		pastille.style.visibility = e > 0 ? '' : 'hidden';
		poser(pastille, finie ? '' : `perspective(${PERSPECTIVE}px) rotateX(${n(ANGLE_BASCULE * (1 - ressort(e, RESSORTS.elan)))}deg)`);
		corps.style.setProperty('--appui', finie ? '0' : n(bosse(e - APPUI, DUREES.cadenceClaque, RESSORTS.claque), 3));

		const vole = adoucie(avancee(e - CARTE, 0, CARTE_VOL));
		const claque = bosse(e - CADENAS + 0.05, 0.05, RESSORTS.claque);
		lien.poser({deplie: adoucie(avancee(e, DEPLIE, DEPLIE + DUREE_DEPLIE)), ouverture: Math.max(0, ressort(e - CADENAS, RESSORTS.claque))});
		poser(lien.element, finie ? '' : `translate3d(0, ${n((1 - vole) * MONTEE_CARTE * 100)}%, 0) scale(${n(1 + claque * ECRASE * 0.7, 4)}, ${n(1 - claque * ECRASE, 4)})`, e >= CARTE ? 1 : 0);
		for (const outil of outils) if (poserOutil(outil, t)) finie = false;
		return !finie;
	}

	function relancer() {
		if (rendre || t0 === null || pose) return;
		rendre = abonner((t) => {
			if (image(t)) return;
			rendre();
			rendre = null;
		});
	}

	// Tout à sa place finale, d'un coup : moins de mouvement, ou le clavier qui entre dans la carte avant son tour.
	function toutPoser() {
		pose = true;
		rendre?.();
		rendre = null;
		for (const element of [pastille, lien.element, ...outils.map((outil) => outil.element)]) {
			poser(element, '', 1);
			element.style.visibility = '';
		}
		corps.style.removeProperty('--appui');
		lien.poser({deplie: 1, ouverture: 1});
	}

	window.addEventListener('resize', mesurer);
	document.fonts?.addEventListener('loadingdone', mesurer);
	mesurer();
	if (!anime) {
		toutPoser();
	} else {
		pastille.style.visibility = 'hidden';
		lien.poser({deplie: 0, ouverture: 0});
		poser(lien.element, undefined, 0);
		scene.addEventListener('focusin', toutPoser, {once: true});
		// Le départ : quand la pastille est à l'écran, ou quand la carte l'est, pour un visiteur arrivé tout en bas d'un
		// coup.
		const demarrer = (depart) => {
			if (t0 !== null) return;
			t0 = depart;
			for (const outil of outils) outil.depart = t0 + OUTILS + outil.rang * DUREES.cadenceClaque;
			mesurer();
			relancer();
		};
		quandVisible(pastille, 0.8, demarrer);
		quandVisible(place, 0.2, demarrer);
	}

	return {
		// Les tuiles arrivent avec les données : les mêmes qu'autour de la carte de l'ouverture (carteLien.js). Arrivées
		// après le départ de la scène, elles sortent dès leur arrivée.
		poserOutils(liste) {
			const nouveaux = choisirEntourage(liste).slice(outils.length);
			nouveaux.forEach((donnee, k) => {
				const element = el('span', {classe: 'fin__outil'}, [creerTuileOutil(donnee, {nom: false})]);
				zone.append(element);
				const rang = outils.length;
				const heure = t0 === null ? Infinity : Math.max(t0 + OUTILS + rang * DUREES.cadenceClaque, maintenant() + k * DUREES.cadenceClaque);
				outils.push({element, rang, depuis: {x: 0, y: 0}, depart: heure});
			});
			mesurer();
			if (pose) return toutPoser();
			for (const outil of outils) poserOutil(outil, maintenant());
			relancer();
		},
	};
}
