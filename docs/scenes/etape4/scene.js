// Étape 4, le script et la voix. Claude tape le script sur une feuille ; la feuille bascule par la tranche et, de
// l'autre côté, se relève la piste de la voix, où le texte n'est encore qu'une onde pâle. Les trois façons de faire la
// voix tombent en rang ; chacune à son tour redit le texte : la voix sort d'elle en brins qui se plantent dans la
// piste. À la fin la piste est écoutée d'un bout à l'autre, prend le nom du fichier de la voix, et la coche claque.
// Suit le contrat de js/etapes/registre.js. Ce fichier ne porte que le déroulé ; chaque objet a son module.
// Tout ce qui est affiché vient du guide (04-script-et-voix.md), de la page ou des données : le texte du script, deux
// noms de fichier, « ta voix », « ou », les noms et les tarifs des outils. La scène ne montre ni durée, ni prix.
import {avancee, douce, melanger, onde} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {DUREES} from '../../js/valeurs.js';
import {creerFeuille, LIGNES, TEXTE} from './feuille.js';
import {creerFlux} from './flux.js';
import {creerPiste} from './piste.js';
import {creerPrises} from './prises.js';
import {creerSources} from './sources.js';
import {creerTranche} from './tranche.js';

const BRINS_PAR_LIGNE = 11;
// Le volet d'entrée compte pour AMORCE en part de p : la feuille commence à se taper pendant que le chiffre géant passe,
// et n'est jamais vue vide (« fil » va de -AMORCE, volet fermé, à p).
const AMORCE = 0.08;
// Le défilement de l'étape, en part de p (ou de « fil » pour ce qui commence avant 0).
const ECRIRE = [-0.05, 0.19];
const RANGER = [0.18, 0.215]; // la plume se range dans le coin de la feuille
// La feuille part par la tranche (part), et la piste se relève (releve) avant qu'elle soit vue de profil : seules,
// une feuille de profil et une piste couchée laissaient l'image presque vide.
const BASCULER = {part: [0.21, 0.25], releve: [0.235, 0.29]};
const SOURCES = [0.22, 0.228, 0.236]; // elles tombent pendant que la feuille bascule, posées quand elle est de profil
const PRISES = {de: 0.315, a: 0.8, ecart: 0.02, vol: 0.05, pose: 0.8};
const ECOUTER = [0.82, 0.885];
const NOMMER = 0.875;
const COCHER = 0.9; // après elle, seule la caméra dérive encore : la fin reste posée avant que le plan s'en aille
// Les places, en em de la scène. La feuille descend en basculant ; la piste se relève là où elle a disparu, puis
// descend à sa place sous les sources.
const FEUILLE = {x: 50, y: 50, tranche: {y: 62, echelle: 0.9}, angle: -2};
const PISTE = {x: 50, y: 80, tranche: {y: 66, echelle: 0.84}};
const CLIGNOTEMENT = DUREES.valide * 1.5; // secondes : la barre de saisie est allumée, puis éteinte, pendant ce temps

export function creerScene({racine, outils, donnees}) {
	const feuille = creerFeuille(outils.find((outil) => outil.id === 'claude-code'));
	const sources = creerSources({outils, tarifs: donnees.tarifs, seuils: SOURCES});
	const nombre = LIGNES * BRINS_PAR_LIGNE;
	// La tête de la piste passe sur le brin k à cette part de la lecture : les barres se dressent de gauche à droite.
	const instants = Array.from({length: nombre}, (_, k) => (k + 0.5) / nombre);
	const prises = creerPrises({...PRISES, nombre: sources.nombre, instants});
	const piste = creerPiste({prises, texte: TEXTE, parLigne: BRINS_PAR_LIGNE, seuils: {nommer: NOMMER, cocher: COCHER}});
	const flux = creerFlux(nombre);
	const tranche = creerTranche(nombre);
	// L'ordre des couches : la piste sous tout ; les brins, qui naissent derrière les sources ; les sources, qui tombent
	// derrière la feuille encore debout (devant, leurs pastilles barraient le script) ; la feuille et l'onde de sa
	// tranche ; le nom du fichier et la coche, sous lesquels passent les brins.
	const monde = el('div', {classe: 's4-monde'}, [piste.element, ...flux.elements, ...sources.elements, feuille.element, ...tranche.elements, piste.dessus]);
	racine.append(monde);

	let suivi = null; // le défilement lissé ; null : à reprendre tel quel à la prochaine image

	return {
		image(etat) {
			const {p, t, dt, entree, sortie, fige} = etat;
			// Le défilement d'un téléphone avance par à-coups : la scène suit le fil avec un court retard, sans jamais sauter.
			const fil = fige ? p : p + AMORCE * (entree - 1);
			suivi = fige || suivi === null ? fil : suivi + (fil - suivi) * (1 - Math.exp(-dt / DUREES.mot));
			const q = suivi;
			// Les déclencheurs (sources, nom, coche) suivent ce même défilement lissé : avec p, un défilement rapide ferait
			// claquer la coche sur une onde à moitié dite.
			const suivie = {p: q, t, fige};
			const vie = fige ? 0 : 1;
			const arrivee = fige ? 1 : douce(entree);

			// La caméra : tout le plateau dérive et tourne à peine au fil de l'étape, et recule quand le plan s'en va.
			poser(
				monde,
				`translate3d(${n(vie * 0.5 * onde(t, 7))}em, ${n(melanger(1.2, -0.8, q) + vie * 0.4 * onde(t, 5))}em, 0) rotate(${n(melanger(-0.7, 0.6, q) + vie * 0.25 * onde(t, 9))}deg) scale(${n(melanger(0.92, 1, arrivee) - 0.04 * sortie, 4)})`,
			);

			const part = douce(avancee(q, ...BASCULER.part));
			const releve = douce(avancee(q, ...BASCULER.releve));
			feuille.regler({
				x: FEUILLE.x + vie * 0.45 * onde(t, 12),
				y: melanger(FEUILLE.y, FEUILLE.tranche.y, part) + (1 - arrivee) * 9 + vie * 0.8 * onde(t, 1) * (1 - part),
				echelle: melanger(1, FEUILLE.tranche.echelle, part),
				angle: FEUILLE.angle * (1 - part) - (1 - arrivee) * 5 + vie * 0.6 * onde(t, 3),
				penche: (1 - part) * (5 + vie * 2.5 * onde(t, 4)) + (1 - arrivee) * 22,
				relief: 1 - part,
				ecrit: avancee(q, ...ECRIRE) * LIGNES,
				rangee: avancee(q, ...RANGER),
				bascule: part,
				battement: fige || Math.floor(t / CLIGNOTEMENT) % 2 === 0,
			});

			const range = douce(avancee(q, ECOUTER[0], COCHER));
			const activites = Array.from({length: prises.nombre}, (_, i) => prises.activite(i, q));
			sources.regler(suivie, {activites, range, t, vie});

			const ecoute = avancee(q, ...ECOUTER);
			piste.regler(suivie, {
				x: PISTE.x + vie * 0.35 * onde(t, 41),
				y: melanger(PISTE.tranche.y, PISTE.y, releve) + vie * 0.5 * onde(t, 40) * releve,
				echelle: melanger(PISTE.tranche.echelle, 1, releve),
				releve,
				vie,
				curseur: Math.max(prises.tete(q), ecoute),
				ecoute: Math.sin(Math.PI * ecoute),
				parle: Math.max(0, ...activites),
			});
			tranche.regler({part, releve, fente: piste.fente, muette: piste.muette, t, vie});

			const m = prises.courante(q);
			flux.regler({
				vol: (k) => prises.vol(m, k, q),
				bouche: m < 0 ? null : sources.bouche(m),
				fente: (k) => piste.fente(k),
				barre: (k) => piste.barre(m, k),
				ecart: (k) => vie * 0.45 * onde(t, k),
			});
		},
		sortir() {
			suivi = null;
		},
	};
}
