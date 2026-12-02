// La planche de vignettes : la feuille en deux moitiés (elle se repliera) et les 24 images de la vidéo. Au départ les
// images sont un paquet de cartes vidéo, en grand. Le paquet va se poser sur la première case, puis s'étale de case
// en case en laissant une carte à chacune. Chaque carte est la pièce commune js/pieces/video.js.
import {avancee, borner, douce, melanger} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el, svg} from '../../js/pieces/element.js';
import {creerVideo} from '../../js/pieces/video.js';
import {centre, chemin, colonneDe, COLONNES, debutPlan, FEUILLE, PAS, planDe, PLANS, SPECTRE, VIGNETTE, VIGNETTES} from './geometrie.js';

// Où attend le paquet ; corps : la taille de police d'une carte (9 × 16 em), assez grande pour que le paquet et le
// terminal remplissent le carré quand l'image est posée, sur un téléphone.
export const PAQUET = {x: 40, y: 31, corps: 3.3};
const REDUITE = VIGNETTE.largeur / (9 * PAQUET.corps); // l'échelle d'une carte posée dans sa case
const PILE = {x: 0.95, y: -0.75, tour: 1.4, vues: 3}; // d'une carte du paquet à celle du dessous
const REPLIEE = 0.24; // l'échelle de la feuille tant qu'elle attend derrière le paquet
const ZOOM = 0.24; // ce que l'aplat gagne d'une vignette à la suivante, dans le plan zoomé
const BARRES = 0.72; // em entre deux barres du spectre
const CREUX = 0.3; // ce qu'une case a de moins que sa vignette, de chaque côté
const DEMI = COLONNES / 2;
const BERCE = {tour: 1.8, y: 0.9}; // degrés, em : le paquet en grand ne tient pas tout à fait en place

const place = (gauche, haut, largeur, hauteur) => `left:${n(gauche)}em;top:${n(haut)}em;width:${n(largeur)}em;height:${n(hauteur)}em`;

// Le spectre du son sous une demi-rangée, à partir de la vignette « premiere » : des barres de hauteurs inégales,
// toujours les mêmes. origine : le bord gauche de la moitié de feuille qui le porte.
function creerSpectre(premiere, origine) {
	const largeur = PAS.x * (DEMI - 1) + VIGNETTE.largeur;
	const gauche = centre(premiere).x - VIGNETTE.largeur / 2 - origine;
	const haut = centre(premiere).y + VIGNETTE.hauteur / 2 + SPECTRE.ecart - FEUILLE.y;
	let trace = '';
	for (let i = 0; i * BARRES <= largeur; i++) {
		const demi = (SPECTRE.hauteur * (0.2 + 0.8 * Math.abs(Math.sin(i * 1.31 + premiere) * Math.cos(i * 0.43 + premiere / COLONNES)))) / 2;
		trace += `M${n(i * BARRES)} ${n(SPECTRE.hauteur / 2 - demi)}V${n(SPECTRE.hauteur / 2 + demi)}`;
	}
	return svg('svg', {classe: 's3-spectre', viewBox: `0 0 ${n(largeur)} ${SPECTRE.hauteur}`, style: place(gauche, haut, largeur, SPECTRE.hauteur)}, [svg('path', {d: trace})]);
}

// La case qui attend la vignette k, un peu plus petite qu'elle.
function creerCase(k, origine) {
	const {x, y} = centre(k);
	const largeur = VIGNETTE.largeur - 2 * CREUX;
	const hauteur = VIGNETTE.hauteur - 2 * CREUX;
	return el('span', {classe: 's3-case', style: place(x - largeur / 2 - origine, y - hauteur / 2 - FEUILLE.y, largeur, hauteur)});
}

// Une moitié de la feuille, avec ses douze cases et ses trois bandes de spectre. cote : 'gauche' ou 'droite'.
export function creerFeuille(cote) {
	const colonne = cote === 'gauche' ? 0 : DEMI;
	const origine = FEUILLE.x + (colonne * FEUILLE.largeur) / COLONNES;
	const contenu = [];
	for (let premiere = colonne; premiere < VIGNETTES; premiere += COLONNES) {
		for (let k = premiere; k < premiere + DEMI; k++) contenu.push(creerCase(k, origine));
		contenu.push(creerSpectre(premiere, origine));
	}
	return el('div', {classe: `s3-feuille s3-feuille--${cote}`}, contenu);
}

// Une carte vidéo placée par son centre, dans son habit (les options de js/pieces/video.js). Sert aux 24 images comme
// aux deux vidéos de la scène. Sa taille passe par une variable et non par la police de l'enveloppe : celle-ci se
// déplace en em de la scène.
export function creerCarte(habit) {
	const video = creerVideo(habit);
	return {video, element: el('div', {classe: 's3-pose s3-carte', style: `--corps:${PAQUET.corps}`}, [video.element])};
}

function creerVignette(k) {
	const rang = planDe(k);
	const plan = PLANS[rang];
	const dans = k - debutPlan(rang);
	const carte = creerCarte(plan.habit);
	// Deux images d'un même plan se ressemblent sans être des copies : l'aplat glisse un peu de l'une à l'autre.
	const glisse = plan.zoom ? 0 : ((dans % 3) - 1) * 0.22;
	poser(carte.video.aplat, `translate3d(${n(glisse)}em, 0, 0)`);
	return {...carte, k, glisse, zoom: plan.zoom ? dans * ZOOM : 0, penche: (((k * 5) % 7) - 3) * 0.3, cible: centre(k)};
}

export function creerPlanche() {
	const gauche = creerFeuille('gauche');
	const origine = `${n(PAQUET.x - FEUILLE.x)}em ${n(PAQUET.y - FEUILLE.y)}em`;
	const cadre = `left:${FEUILLE.x}em;top:${FEUILLE.y}em;width:${FEUILLE.largeur}em;height:${FEUILLE.hauteur}em;transform-origin:${origine}`;
	const feuilles = el('div', {classe: 's3-feuilles', style: cadre}, [gauche, creerFeuille('droite')]);
	const socle = el('div', {classe: 's3-pose s3-socle'});
	const cartes = Array.from({length: VIGNETTES}, (_, k) => creerVignette(k));
	const zoomees = cartes.filter((carte) => carte.zoom > 0);

	return {
		// La première carte se peint en dernier : elle est sur le dessus du paquet.
		elements: [feuilles, socle, ...[...cartes].reverse().map((carte) => carte.element)],
		// ouverture : de 0 (le paquet en grand) à 1 (posé sur la première case). deploie : la feuille, de 0 à 1.
		// etale : le nombre de cartes laissées derrière le paquet, à virgule. ecarts : ce que chaque coupe pousse sa
		// vignette de côté, en em. rangement : de 0 à 1, la moitié gauche glisse sur la droite avant le pli.
		// zoom : de 0 à 1. joue : de 0 à 1, la vidéo du dessus vit tant qu'elle n'est pas découpée.
		regler({ouverture, deploie, etale, ecarts, rangement, zoom, joue, epais, nue, vague}) {
			const tete = chemin(etale);
			poser(feuilles, `scale(${n(melanger(REPLIEE, 1, deploie), 3)})`, deploie > 0.001 ? 1 : 0);
			poser(gauche, undefined, nue ? 0 : 1);
			const echelle = melanger(1, REDUITE, ouverture);
			const berce = BERCE.y * vague(8) * (1 - ouverture);
			const tangue = BERCE.tour * vague(12) * (1 - ouverture);
			const sous = {x: melanger(PAQUET.x, tete.x, ouverture), y: melanger(PAQUET.y, tete.y, ouverture) + berce};
			poser(socle, `translate3d(${n(sous.x)}em, ${n(sous.y + 8.2 * PAQUET.corps * echelle)}em, 0) scale(${n(echelle, 3)})`, avancee(echelle, REDUITE, 0.8));

			for (const carte of cartes) {
				const reste = carte.k - etale; // le nombre de cartes à poser avant elle ; négatif une fois posée
				if (reste > 0) {
					const fond = Math.min(reste, PILE.vues) * epais;
					poser(
						carte.element,
						`translate3d(${n(sous.x + PILE.x * fond * echelle)}em, ${n(sous.y + PILE.y * fond * echelle)}em, 0) rotate(${n(PILE.tour * fond + tangue)}deg) scale(${n(echelle, 4)})`,
						reste < PILE.vues + 0.5 ? 1 : 0,
					);
					continue;
				}
				const posee = borner(-reste / 1.4);
				// Avant le pli, la colonne la plus proche de la pliure part la première.
				const attente = (DEMI - 1 - colonneDe(carte.k)) * 0.13;
				const range = colonneDe(carte.k) < DEMI ? douce(avancee(rangement, attente, attente + 0.6)) : 0;
				const x = melanger(PAQUET.x, carte.cible.x + ecarts[carte.k] + range * DEMI * PAS.x, ouverture);
				const y = melanger(PAQUET.y, carte.cible.y, ouverture) + berce;
				// Une carte qui vient d'être laissée gonfle un instant, puis se pose.
				const gonfle = 1 + 0.14 * Math.sin(Math.PI * posee) * ouverture;
				poser(carte.element, `translate3d(${n(x)}em, ${n(y)}em, 0) rotate(${n(carte.penche * posee + tangue)}deg) scale(${n(echelle * gonfle, 4)})`, 1);
			}

			const dessus = cartes[0].video;
			poser(dessus.aplat, `translate3d(${n(cartes[0].glisse + 0.3 * joue * vague(2))}em, ${n(0.25 * joue * vague(9))}em, 0) scale(${n(1 + 0.05 * joue * (1 + vague(4)), 3)})`);
			poser(dessus.traits, `scale(${n(1 + 0.05 * joue * Math.max(0, vague(6, 2.3)), 3)})`);
			for (const carte of zoomees) poser(carte.video.aplat, `scale(${n(1 + carte.zoom * zoom * (1 + 0.05 * vague(carte.k)), 3)})`);
		},
	};
}
