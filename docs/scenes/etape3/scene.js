// Étape 3, décortiquer 1 ou 2 vidéos : une vidéo devient un paquet d'images, la commande du guide l'étale en planche
// de 24 vignettes, un viseur y relève les coupes, les mesures du guide s'y accrochent comme des cotes, puis la feuille
// se replie en fichier, celui où le guide fait écrire le style validé, et chaque mesure y devient une ligne. Suit le
// contrat de js/etapes/registre.js. Tout
// ce qui s'affiche vient de guide/03-decortiquer-les-videos.md ; ce fichier-ci ne porte que le déroulé.
import {adoucie, avancee, bosse, douce, dureeRessort, melanger, onde, ressort} from '../../js/moteur/courbes.js';
import {creerDeclencheur} from '../../js/moteur/declencheur.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {DUREES, RESSORTS} from '../../js/valeurs.js';
import {creerCommande} from './commande.js';
import {BASCULE_MOT, creerCotes} from './cotes.js';
import {COUVERTURE, creerFichier, placeLigne} from './fichier.js';
import {cadre, CADRE_ZOOM, chemin, COUPES, VIGNETTES} from './geometrie.js';
import {creerPlanche} from './planche.js';
import {creerReleve} from './releve.js';
import {creerVideos} from './videos.js';

// Le défilement de l'étape, en parts de p : [début, fin] d'un mouvement, ou le seuil d'un déclencheur.
const EVENTAIL = [0.01, 0.12]; // la deuxième vidéo sort de derrière la première
const EPAISSIR = [0.04, 0.15]; // la vidéo se montre comme un paquet d'images
const JOUER = [0.16, 0.21]; // la vidéo du dessus s'arrête
const BASCULE = [0.165, 0.235]; // le terminal se retourne
const DEPLOIE = [0.18, 0.25]; // la feuille sort de sous le paquet
const OUVRE = [0.19, 0.26]; // le paquet va se poser sur la première case
const PENCHE = {monte: [0.17, 0.24], descend: [0.31, 0.47], angle: 22, recul: 0.07, perspective: 260};
const ETALE = [0.26, 0.455];
const RELEVE = [0.46, 0.59]; // le viseur passe sur les 24 vignettes
const VISER_ZOOM = [0.59, 0.625]; // puis il encadre le plan zoomé
const ZOOMER = [0.6, 0.76];
const COTES = [0.475, 0.615, 0.64, 0.665, 0.69, 0.715]; // dans l'ordre de cotes.js
const RETRAIT = [0.765, 0.795]; // traits, coupes et viseur se retirent
const RANGE = [0.775, 0.815]; // la moitié gauche glisse sur la droite
const ALIGNER = {debut: 0.77, ecart: 0.008, duree: 0.03}; // les étiquettes se rangent en colonne, ligne par ligne
const PLIER = [0.81, 0.85];
const LIGNES = [0, 1, 3, 2, 4, 5]; // la ligne du fichier où se range chaque cote (fichier.js)
const VOL = {debut: 0.855, ecart: 0.013, duree: 0.025}; // puis chacune glisse sur sa ligne, de haut en bas
const CADRER = [0.83, 0.91]; // la vue se recentre sur le fichier
const RESSORTIR = [0.93, 0.975]; // les deux vidéos reviennent, derrière le fichier
const VALIDE = 0.95;

const FIN = {x: 59, echelle: 1.18, y: 45}; // la vue de la fin : ce point de la scène au milieu, grossi, à cette hauteur
const POUSSEE = 0.02; // ce que la vue avance pendant le relevé, puis à la fin
const FLOTTE = {x: 0.5, y: 1, tour: 0.7}; // em, em, degrés
const ECART = 0.35; // em : ce qu'une coupe écarte ses deux vignettes

// Un ressort joué par le défilement : la part parcourue tient lieu de temps.
const ressortSur = (part, config) => (part >= 1 ? 1 : ressort(part * dureeRessort(config), config));

export function creerScene({racine, outils, donnees}) {
	const ffmpeg = outils.find((outil) => outil.id === 'ffmpeg') ?? donnees?.outils?.find((outil) => outil.id === 'ffmpeg');
	const planche = creerPlanche();
	const releve = creerReleve();
	const fichier = creerFichier();
	const cotes = creerCotes({cibles: LIGNES.map(placeLigne), seuils: COTES});
	const commande = creerCommande(ffmpeg);
	const videos = creerVideos();
	const plateau = el('div', {classe: 's3-plateau'}, [...videos.elements, ...planche.elements, ...releve.elements, fichier.pli, ...cotes.elements, ...fichier.tampons]);
	racine.append(plateau, commande.element);

	const pasCoupe = (RELEVE[1] - RELEVE[0]) / (VIGNETTES - 1);
	const tombent = COUPES.map((apres) => creerDeclencheur(RELEVE[0] + (apres + 0.6) * pasCoupe, RESSORTS.claque));
	const vise = creerDeclencheur(RELEVE[0], RESSORTS.elan);
	const bruite = creerDeclencheur(COTES[COTES.length - 1], RESSORTS.claque);
	const debutVol = (k) => VOL.debut + LIGNES[k] * VOL.ecart;
	const debutRang = (k) => ALIGNER.debut + LIGNES[k] * ALIGNER.ecart;
	// Une étiquette posée sur sa ligne bascule, puis le mot monte et la puce claque : dans le temps, pour qu'un arrêt
	// du défilement ne laisse jamais une étiquette à moitié retournée sur son mot.
	const posees = LIGNES.map((_, k) => creerDeclencheur(debutVol(k) + VOL.duree, RESSORTS.claque));
	const valide = creerDeclencheur(VALIDE, RESSORTS.claque);
	const signe = creerDeclencheur(VALIDE, RESSORTS.elan);
	const ecarts = new Array(VIGNETTES);
	const ecrites = LIGNES.map(() => ({puce: 0, mot: 0}));
	const vignette = cadre(0);

	return {
		image(etat) {
			const {p, t, fige, entree = 1} = etat;
			const part = ([de, a]) => avancee(p, de, a);
			const vague = fige ? () => 0 : (graine, cadence = 1) => onde(t * cadence, graine);

			// La vue : elle penche pendant que les images s'étalent, avance un peu, puis se recentre sur le fichier.
			const penche = douce(part(PENCHE.monte)) * (1 - douce(part(PENCHE.descend)));
			const cadree = douce(part(CADRER));
			const large = 1 - PENCHE.recul * penche + POUSSEE * part([RELEVE[0], RETRAIT[0]]);
			const echelle = melanger(large, FIN.echelle + POUSSEE * part([CADRER[1], 1]), cadree);
			const x = cadree * (50 - FIN.x) * echelle + FLOTTE.x * vague(1);
			const y = cadree * (FIN.y - 50 - (COUVERTURE.y - 50) * echelle) + FLOTTE.y * vague(5);
			const bascule = penche > 0.001 ? ` perspective(${PENCHE.perspective}em) rotateX(${n(PENCHE.angle * penche)}deg)` : '';
			poser(plateau, `translate3d(${n(x)}em, ${n(y)}em, 0)${bascule} rotate(${n(FLOTTE.tour * vague(3))}deg) scale(${n(echelle, 4)})`);

			videos.regler({sortie: ressortSur(part(EVENTAIL), RESSORTS.elan), rentree: douce(part(DEPLOIE)), retour: ressortSur(part(RESSORTIR), RESSORTS.elan), vague});

			// Le relevé : chaque coupe tombe quand le viseur passe entre ses deux vignettes, et les écarte.
			const garde = 1 - douce(part(RETRAIT));
			const tombees = tombent.map((tombe) => Math.max(0, tombe.valeur(etat)) * garde);
			ecarts.fill(0);
			COUPES.forEach((apres, rang) => {
				const ecart = ECART * Math.min(1, tombees[rang]);
				ecarts[apres] -= ecart;
				ecarts[apres + 1] += ecart;
			});
			const vers = douce(part(VISER_ZOOM));
			const passe = chemin((VIGNETTES - 1) * part(RELEVE));
			releve.regler({
				tombees,
				sursauts: tombent.map((_, rang) => 0.8 * bosse(bruite.ecoule(etat) - rang * DUREES.cadenceClaque, 0.06, RESSORTS.claque)),
				vague,
				viseur: {
					x: melanger(passe.x, CADRE_ZOOM.x, vers),
					y: melanger(passe.y, CADRE_ZOOM.y, vers),
					largeur: melanger(vignette.largeur, CADRE_ZOOM.largeur, vers) + 0.5 * vague(13, 1.7),
					hauteur: vignette.hauteur + 0.5 * vague(13, 1.7),
					force: Math.max(0, vise.valeur(etat)) * garde,
				},
			});

			planche.regler({
				ouverture: douce(part(OUVRE)),
				deploie: ressortSur(part(DEPLOIE), RESSORTS.pose),
				etale: (VIGNETTES - 1) * part(ETALE),
				ecarts,
				rangement: part(RANGE),
				zoom: douce(part(ZOOMER)),
				joue: 1 - part(JOUER),
				epais: douce(part(EPAISSIR)),
				nue: p >= PLIER[0],
				vague,
			});

			cotes.regler(etat, {
				garde,
				alignes: COTES.map((_, k) => avancee(p, debutRang(k), debutRang(k) + ALIGNER.duree)),
				vols: COTES.map((_, k) => avancee(p, debutVol(k), debutVol(k) + VOL.duree)),
				posees: posees.map((posee) => posee.ecoule(etat)),
				vague,
			});

			// Le fichier : la moitié vide se replie, chaque ligne s'écrit quand son étiquette bascule, puis la coche.
			posees.forEach((posee, k) => {
				const ligne = ecrites[LIGNES[k]];
				const depuis = posee.ecoule(etat) - 0.6 * BASCULE_MOT;
				ligne.puce = depuis > 0 ? posee.valeur(etat, 0.6 * BASCULE_MOT) : 0;
				ligne.mot = adoucie(avancee(depuis, 0, DUREES.mot));
			});
			fichier.regler({leve: p >= PLIER[0], angle: 180 * douce(part(PLIER)), ecrites, valide: valide.valeur(etat), signe: signe.valeur(etat, 0.22), balance: vague(41)});

			commande.regler({
				ecrit: 0.5 * avancee(entree, 0.4, 1) + 0.5 * avancee(p, 0, 0.06),
				bascule: part(BASCULE),
				compte: p >= (BASCULE[0] + BASCULE[1]) / 2,
				flotte: 0.5 * FLOTTE.y * vague(7),
				penche: FLOTTE.tour * vague(17),
				t,
				fige,
			});
		},
	};
}
