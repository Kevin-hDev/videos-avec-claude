// La vidéo vue comme une pile de couches, en volume : le cadre 9:16 des pièces communes au fond, puis une feuille
// transparente par couche, écartées en profondeur. Le cadre porte overflow: hidden, donc rien de ce qu'on y poserait
// ne sortirait de son plan : les feuilles sont ses sœurs dans le pivot, pas ses enfants. Le pivot ne reçoit jamais
// d'opacité, qui aplatirait la pile ; seules les feuilles s'estompent.
// Au fond du cadre, l'image floue de la vidéo finie : le téléphone n'est jamais un cadre vide. Elle se précise à
// mesure que les couches se posent, parce que chaque couche posée apporte sa part nette par-dessus le flou.
import {creerCompteur} from '../../js/moteur/compteur.js';
import {adoucie, borner, melanger} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';
import {creerVideo} from '../../js/pieces/video.js';
import {DUREES, SCENE} from '../../js/valeurs.js';

// Le format de la vidéo, celui que le guide demande au chapitre 5.
const FORMAT = [1080, 1920];
const PETITE = 0.16; // taille d'une feuille quand elle quitte sa ligne de code
const VERRE = 0.9; // opacité d'une feuille écartée
// Les onglets pendent sous leur feuille, chacun à sa place le long du bord et un peu tourné : en éventail, ils ne se
// recouvrent jamais (1,45 em de large, 1,6 em entre deux débuts). En em du plan.
const ONGLET = {depart: 0.6, pas: 1.6, tour: 5};
// En dessous de cette part de face (cosinus de l'angle de la pile), la pile est vue de dos ou par la tranche : ses
// textes s'éteignent, sinon ils se liraient à l'envers (« 0291 × 0801 »).
const FACE = 0.2;
const RADIANS = Math.PI / 180;

// L'image floue : les formes des cinq couches à leur place (couches.js), sans un seul mot, sous un flou fixe.
function creerFlou() {
	const formes = ['aplat', 'astre', 'titre', 'titre-accent', 'logos', 'soustitres', 'egaliseur'];
	return el('span', {classe: 's5-flou', 'aria-hidden': 'true'}, formes.map((forme) => el('span', {classe: `s5-flou__${forme}`})));
}

// depart : d'où part chaque feuille, en em dans le repère de la pile : {x, y} pour la première, {dx, dy} d'une
// feuille à la suivante.
export function creerPile(couches, depart) {
	const compteurs = FORMAT.map((valeur) => {
		const compteur = creerCompteur();
		compteur.regler(valeur);
		return compteur;
	});
	const format = el('span', {classe: 's5-format'}, [compteurs[0].element, el('span', {texte: '×'}), compteurs[1].element]);
	const flou = creerFlou();
	const socle = el('div', {classe: 's5-couche'}, [el('div', {classe: 's5-plan'}, [creerVideo({vide: true}).element, flou, format])]);
	const feuilles = couches.map((couche, k) => {
		const papier = el('span', {classe: 's5-papier'});
		const verre = el('span', {classe: 's5-verre'});
		const onglet = el('span', {classe: 's5-onglet', style: `left:${ONGLET.depart + k * ONGLET.pas}em`}, [el('span', {texte: String(k + 1)})]);
		const tour = (k - (couches.length - 1) / 2) * ONGLET.tour;
		return {papier, verre, onglet, tour, contenu: couche.contenu, element: el('div', {classe: 's5-couche s5-couche--feuille'}, [el('div', {classe: 's5-plan'}, [papier, verre, onglet, couche.contenu])])};
	});
	const pivot = el('div', {classe: 's5-pivot'}, [socle, ...feuilles.map((feuille) => feuille.element)]);
	const ombre = el('div', {classe: 's5-ombre'});
	let roule = false;

	return {
		elements: [ombre, el('div', {classe: 's5-espace'}, [pivot])],
		// x, y : le centre de la pile, en em de la scène. bascule, tour : degrés. ecart : em entre deux feuilles.
		// presence : 0 pas encore là, 1 posée. Par feuille : naissances, de 0 à 1 pendant qu'elle germe au bout de sa
		// ligne ; arrivees, 0 encore sur sa ligne, 1 rangée dans la pile. serre : 0 pile écartée, 1 image finie.
		// muette : vrai quand la pile est entrée dans le terminal, derrière lui : ses textes s'éteignent.
		regler({x, y, bascule, tour, echelle, ecart, presence, naissances, arrivees, serre, muette}) {
			poser(pivot, `translate3d(${n(x - SCENE.largeur / 2)}em, ${n(y - SCENE.hauteur / 2)}em, 0) rotateX(${n(bascule)}deg) rotateY(${n(tour)}deg) scale(${n(echelle, 3)})`);
			const lisible = !muette && Math.cos(tour * RADIANS) * Math.cos(bascule * RADIANS) > FACE;
			poser(format, undefined, lisible ? 1 : 0);
			// Chaque couche posée retire au flou sa part : quand les cinq sont là, l'image est nette. Quand la pile n'est
			// pas lisible (vue de dos pendant sa vrille hors du terminal), ses couches s'éteignent et le flou revient :
			// sans lui, elle tournait en rectangle blanc.
			const posees = arrivees.reduce((somme, arrivee) => somme + borner(arrivee), 0) / arrivees.length;
			poser(flou, undefined, lisible ? 1 - adoucie(posees) : 1);
			feuilles.forEach((feuille, k) => {
				const arrivee = arrivees[k];
				const reste = 1 - arrivee;
				// Elle germe au bout de sa ligne, petite et face à nous, puis se range en volant dans l'axe de la pile.
				const germe = adoucie(naissances[k]);
				poser(
					feuille.element,
					`translate3d(${n(reste * (depart.x + k * depart.dx))}em, ${n(reste * (depart.y + k * depart.dy))}em, ${n((k + 1) * ecart)}em) rotateY(${n(-reste * tour)}deg) scale(${n(Math.max(0, melanger(PETITE * germe, 1, arrivee)), 3)})`,
					germe > 0 ? 1 : 0,
				);
				// Une carte de papier tant qu'elle est sur sa ligne ; elle devient transparente en rejoignant la pile.
				poser(feuille.papier, undefined, borner(reste));
				poser(feuille.verre, undefined, VERRE * (1 - serre));
				poser(feuille.onglet, `rotate(${n(feuille.tour * borner(arrivee))}deg) scale(${n(borner(arrivee) * (1 - serre), 3)})`);
				// Sur sa ligne, la feuille fait face à nous ; dans la pile, elle suit la pile.
				poser(feuille.contenu, undefined, reste > 0.5 || lisible ? 1 : 0);
			});
			poser(ombre, `translate3d(${n(x)}em, ${n(y)}em, 0) scale(${n(echelle * borner(presence) * (1 - serre), 3)})`);
		},
		// Le format roule quand le cadre arrive (vu passe à vrai), puis s'arrête sur les nombres du guide.
		compter({t, fige, vu}) {
			if (fige) return compteurs.forEach((compteur) => compteur.poser());
			if (vu && !roule) {
				compteurs.forEach((compteur, k) => {
					compteur.armer();
					compteur.lancer(t + k * 2 * DUREES.cadenceClaque);
				});
			}
			roule = vu;
			compteurs.forEach((compteur) => compteur.image(t));
		},
	};
}
