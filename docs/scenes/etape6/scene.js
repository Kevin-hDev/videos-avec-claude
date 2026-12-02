// Étape 6, la publication programmée : la vidéo finie reçoit son adresse publique, Claude se branche sur Metricool,
// la caméra monte au-dessus d'un semainier, l'heure roule jusqu'à celle de l'exemple du guide, la vidéo plonge dans
// la case de demain, une copie part vers chacun des deux réseaux, et « programmée » claque. Suit le contrat de
// js/etapes/registre.js. Tout ce qui s'affiche vient de guide/06-publier.md et des données ; le semainier est un
// décor générique, pas l'écran de Metricool.
//
// Ce fichier tient le déroulé : les seuils, la caméra, et ce que chaque objet reçoit à chaque image. Les objets sont
// dans les modules voisins ; leurs places communes sont dans mesures.js.
import {chargerLogos} from '../../js/donnees/logos.js';
import {avancee, douce, melanger, onde} from '../../js/moteur/courbes.js';
import {creerDeclencheur} from '../../js/moteur/declencheur.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {DUREES, RESSORTS} from '../../js/valeurs.js';
import {creerColis} from './colis.js';
import {creerDestinations, RESEAUX} from './destinations.js';
import {creerDrapeau} from './drapeau.js';
import {sursaut} from './mouvements.js';
import {creerPlateau} from './plateau.js';
import {creerPoste} from './poste.js';
import {creerTampon} from './tampon.js';

// Le volet d'entrée du plan, en part de « entree » : la scène finit de se mettre en place pendant qu'il la découvre.
// Elle part déjà grande et proche : derrière le chiffre géant, l'écran n'est jamais vide.
const VENIR = [0, 0.75];
// Le défilement de l'étape, en part de p. Les trajets suivent le défilement ; ce qui claque part d'un seuil.
const ADRESSE = 0.02; // l'étiquette de l'adresse publique se colle sur la vidéo
const CABLER = [0.05, 0.18]; // le câble de Claude avance vers Metricool, et s'y branche au bout
const MONTER = [0.2, 0.46]; // la caméra monte au-dessus du semainier
const ROULER = [0.2, 0.27]; // l'étiquette se roule jusqu'à son disque, qui reste sur le coin de la vidéo
const CHOISIR = [0.22, 0.32]; // l'anneau glisse jusqu'à la case de demain
const HEURE = 0.33; // le drapeau s'y plante, l'heure roule
const VOL = [0.42, 0.6]; // la vidéo plonge, et se pose au bout ; de là à la fin, la caméra s'approche
const CABLES = [0.62, 0.71]; // le câble des deux réseaux sort de la case
const PLAQUES = [0.63, 0.66];
const COPIES = [[0.68, 0.79], [0.7, 0.81]]; // une copie de la vidéo glisse vers chaque réseau
const VALIDES = [0.8, 0.83];
const TAMPON = 0.86;

// La caméra, en degrés et en em : le semainier est d'abord vu presque par la tranche, posé en bas (et plus bas
// encore tant que le plan n'est pas découvert) ; elle monte au-dessus de lui, lui fait de la place plus haut quand
// les deux réseaux sortent dessous, puis s'approche et se redresse jusqu'au bout de l'étape, à vitesse constante
// pour que le défilement se voie encore après le tampon, où elle plonge un peu plus. Toute la
// scène tourne aussi un peu sur elle-même au fil du défilement, et dérive avec le temps : rien n'est jamais arrêté.
// Le lacet et l'approche sont bornés par la largeur du cadre : au plus près, le semainier et les deux plaques
// tiennent encore dans les 100 em.
const VUE = {
	avant: {angle: 5, y: 4},
	depart: {angle: 62, y: 28},
	dessus: {angle: 17, y: 4},
	arrivee: {y: -4.6},
	redresse: 5,
	plonge: 4,
	approche: 19,
	lacet: {depart: -6, tampon: 0, fin: 4},
	derive: {lacet: 1.5, tangage: 1.1},
	choc: {angle: 1.6, y: 0.9, tampon: 2}, // tampon : le coup du tampon secoue deux fois plus que la vidéo posée
};
export function creerScene({racine, outils}) {
	const outil = (id) => outils.find((candidat) => candidat.id === id) ?? null;
	const plateau = creerPlateau();
	const poste = creerPoste({metricool: outil('metricool'), claude: outil('claude-code')});
	const drapeau = creerDrapeau();
	const destinations = creerDestinations();
	const colis = creerColis({treg: outil('treg')});
	const tampon = creerTampon();
	if (poste) plateau.element.append(poste.element);
	plateau.element.append(drapeau.element, ...destinations.elements, tampon.element);
	// Les logos des deux réseaux arrivent après la fabrication : jusque-là, et s'ils manquent, leur nom reste écrit.
	chargerLogos(RESEAUX.map((reseau) => reseau.logo))
		.then(destinations.poserLogos)
		.catch((erreur) => console.error("Étape 6 : logos des réseaux non posés, leurs noms restent écrits :", erreur));
	const monde = el('div', {classe: 's6-monde'}, [plateau.element, colis.element]);
	racine.append(el('div', {classe: 's6-espace'}, [monde]));

	const colle = creerDeclencheur(ADRESSE, RESSORTS.claque);
	const branche = creerDeclencheur(CABLER[1], RESSORTS.claque);
	const plante = creerDeclencheur(HEURE, RESSORTS.elan);
	const atterrit = creerDeclencheur(VOL[1], RESSORTS.pose);
	const sorties = PLAQUES.map((seuil) => creerDeclencheur(seuil, RESSORTS.elan));
	const valides = VALIDES.map((seuil) => creerDeclencheur(seuil, RESSORTS.claque));
	const frappe = creerDeclencheur(TAMPON, RESSORTS.claque);

	return {
		image(etat) {
			const {p, t, fige} = etat;
			const pose = sursaut(atterrit.ecoule(etat));
			const coup = pose + VUE.choc.tampon * sursaut(frappe.ecoule(etat));
			const venue = douce(avancee(etat.entree, ...VENIR));
			const montee = douce(avancee(p, ...MONTER));
			const fin = avancee(p, VOL[1], 1);
			const camera = {
				angle:
					melanger(VUE.depart.angle, VUE.dessus.angle, montee) + VUE.avant.angle * (1 - venue) - VUE.redresse * fin - VUE.plonge * avancee(p, TAMPON, 1) + VUE.choc.angle * coup,
				y: melanger(melanger(VUE.depart.y, VUE.dessus.y, montee), VUE.arrivee.y, douce(avancee(p, VOL[1], CABLES[1]))) + VUE.avant.y * (1 - venue) + VUE.choc.y * coup,
			};
			const tourne = melanger(VUE.lacet.depart, VUE.lacet.tampon, avancee(p, 0, TAMPON)) + VUE.lacet.fin * avancee(p, TAMPON, 1);
			const lacet = tourne + (fige ? 0 : VUE.derive.lacet * onde(t, 3));
			const tangage = fige ? 0 : VUE.derive.tangage * onde(t, 7);
			poser(monde, `translateZ(${n(VUE.approche * fin)}em) rotateY(${n(lacet)}deg) rotateX(${n(tangage)}deg)`);

			const vol = douce(avancee(p, ...VOL));
			const eveil = branche.ecoule(etat);
			const marque = frappe.valeur(etat);
			const planteValeur = plante.valeur(etat);
			plateau.regler({etat, camera, choix: douce(avancee(p, ...CHOISIR)), eveil, portee: avancee(vol, 0.7, 1), remplie: marque, plante: planteValeur});
			poste?.regler({etat, camera, avance: douce(avancee(p, ...CABLER)), branche: branche.valeur(etat), ecoule: eveil});
			drapeau.regler({etat, camera, plante: planteValeur, ecoule: plante.ecoule(etat)});
			colis.regler({
				etat,
				camera,
				venue,
				descente: douce(avancee(p, MONTER[0], VOL[0])),
				vol,
				envol: atterrit.valeur(etat, DUREES.bloc),
				coup: pose,
				colle: colle.valeur(etat),
				ecoule: colle.ecoule(etat),
				roule: avancee(p, ...ROULER),
			});
			destinations.regler({
				cable: avancee(p, ...CABLES),
				reseaux: sorties.map((sortie, k) => ({
					sort: sortie.valeur(etat),
					ecoule: sortie.ecoule(etat),
					glisse: douce(avancee(p, ...COPIES[k])),
					valide: valides[k].valeur(etat),
				})),
			});

			tampon.regler({marque, ecoule: frappe.ecoule(etat), fige});
		},
	};
}
