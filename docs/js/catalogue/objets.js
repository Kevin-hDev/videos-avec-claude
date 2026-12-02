// Les objets des états de la zone du catalogue, dans le style des scènes : des aplats aux couleurs de la page, une
// tranche plus sombre sous chaque pièce, aucun dégradé. Le carton vide dit que la liste est vide (ou qu'aucun outil ne
// passe les filtres), le câble débranché que le fichier n'a pas pu venir, la feuille déchirée qu'il est arrivé abîmé.
// Chaque objet fait une seule entrée en mouvement quand on l'appelle (jouer), puis la boucle est rendue ; sans elle,
// ou quand le visiteur a demandé moins de mouvement, il est posé dans son état final.
import {abonner, maintenant} from '../moteur/boucle.js';
import {dureeRessort, ressort} from '../moteur/courbes.js';
import {svg} from '../pieces/element.js';
import {RESSORTS} from '../valeurs.js';

const forme = (points, couleur, extra = '') => svg('polygon', {points, style: `fill:var(${couleur})${extra}`});
const BORD = ';stroke:var(--papier-bord);stroke-width:1;stroke-linejoin:round';
const ligne = (x, y, largeur) => svg('rect', {x, y, width: largeur, height: '3.2', rx: '1.6', style: 'fill:var(--trait)'});
const sol = (cx, cy, rx) => svg('ellipse', {cx, cy, rx, ry: '5', style: 'fill:var(--voile-encre-fort)'});
// Une pièce en volume : sa tranche, décalée vers le bas, puis sa face.
const piece = (points, face, tranche, extra = '') => [forme(points, tranche, ';transform:translateY(2.5px)'), forme(points, face, extra)];

function carton() {
	const ombre = sol('60', '98', '44');
	const boite = svg('g', {}, [
		forme('22,43 60,24 50,8 12,27', '--carton-rabat-dedans'),
		forme('60,24 98,43 108,27 70,8', '--carton-dedans'),
		forme('22,43 60,24 98,43 60,62', '--carton-fond'),
		forme('22,43 60,24 60,50 22,69', '--carton-dedans'),
		forme('60,24 98,43 98,69 60,50', '--carton-rabat-dedans'),
		forme('60,50 98,69 60,88 22,69', '--carton-fond'),
		forme('22,43 60,62 60,96 22,77', '--carton-face'),
		forme('60,62 98,43 98,77 60,96', '--carton-flanc'),
		forme('22,43 60,62 50,71 12,52', '--carton-rabat-dessus'),
		forme('60,62 98,43 108,52 70,71', '--carton-rabat-dessus'),
		svg('polygon', {points: '72,79 89,70.5 89,77 72,85.5', style: 'fill:none;stroke:var(--carton-tampon);stroke-width:1.4'}),
	]);
	const duree = dureeRessort(RESSORTS.claque);
	return {
		vue: '0 0 120 104',
		enfants: [ombre, boite],
		duree,
		// Le carton tombe et se pose en claquant ; son ombre s'élargit à mesure qu'il approche du sol.
		image(ecoule) {
			const part = ressort(ecoule, RESSORTS.claque);
			boite.setAttribute('transform', `translate(0 ${(-46 * (1 - part)).toFixed(2)})`);
			ombre.setAttribute('rx', (44 * (0.55 + 0.45 * Math.min(1, part))).toFixed(2));
		},
	};
}

function cable() {
	const fil = svg('path', {style: 'fill:none;stroke:var(--encre-douce);stroke-width:6;stroke-linecap:round'});
	const prise = svg('g', {}, [
		svg('rect', {x: '104', y: '25', width: '44', height: '56', rx: '10', style: 'fill:var(--trait)'}),
		svg('rect', {x: '104', y: '22', width: '44', height: '56', rx: '10', style: `fill:var(--papier)${BORD}`}),
		svg('rect', {x: '112', y: '34', width: '28', height: '32', rx: '6', style: 'fill:var(--fond);stroke:var(--trait);stroke-width:1'}),
		svg('rect', {x: '119', y: '44', width: '4', height: '12', rx: '2', style: 'fill:var(--encre)'}),
		svg('rect', {x: '129', y: '44', width: '4', height: '12', rx: '2', style: 'fill:var(--encre)'}),
	]);
	const fiche = svg('g', {}, [
		svg('rect', {x: '90', y: '43', width: '11', height: '4', rx: '1.5', style: 'fill:var(--acier)'}),
		svg('rect', {x: '90', y: '53', width: '11', height: '4', rx: '1.5', style: 'fill:var(--acier)'}),
		svg('rect', {x: '90', y: '43', width: '11', height: '1.4', style: 'fill:var(--acier-clair)'}),
		svg('rect', {x: '90', y: '53', width: '11', height: '1.4', style: 'fill:var(--acier-clair)'}),
		svg('rect', {x: '66', y: '40', width: '22', height: '24', rx: '5', style: 'fill:var(--encre)'}),
		svg('rect', {x: '66', y: '37', width: '22', height: '24', rx: '5', style: 'fill:var(--encre-douce)'}),
		svg('rect', {x: '86', y: '40', width: '4', height: '18', rx: '1', style: 'fill:var(--encre)'}),
	]);
	const etincelles = svg('g', {style: 'fill:none;stroke:var(--accent);stroke-width:2.2;stroke-linecap:round'}, [
		svg('path', {d: 'M104 38l4-5M106 50h5M104 62l4 5'}),
	]);
	// Le fil part du bas à gauche et finit dans la fiche : il suit la fiche quand elle bouge.
	const tracer = (dx) => fil.setAttribute('d', `M-4 88C28 90 38 52 ${(68 + dx).toFixed(2)} 50`);
	const duree = dureeRessort(RESSORTS.claque) + 0.3;
	tracer(0);
	return {
		vue: '0 0 160 100',
		enfants: [sol('126', '88', '26'), prise, fil, fiche, etincelles],
		duree,
		// La fiche s'avance vers la prise, s'arrête juste avant, et recule en claquant : le branchement ne se fait pas.
		image(ecoule) {
			const avance = Math.min(1, ecoule / 0.3);
			const recul = ressort(ecoule - 0.3, RESSORTS.claque);
			const dx = ecoule < 0.3 ? -16 + 22 * avance * (2 - avance) : 6 * (1 - recul);
			fiche.setAttribute('transform', `translate(${dx.toFixed(2)} 0)`);
			tracer(dx);
			etincelles.setAttribute('transform', ecoule < 0.3 ? 'scale(0)' : '');
		},
	};
}

function fichier() {
	const dechirure = '90,48 84,45 77,52 69,47 61,55 53,50 45,57 38,52 30,58';
	const bas = svg('g', {}, [...piece(`30,58 38,52 45,57 53,50 61,55 69,47 77,52 84,45 90,48 90,92 30,92`, '--papier', '--trait', BORD), ligne(38, 66, 40), ligne(38, 74, 30), ligne(38, 82, 36)]);
	const haut = svg('g', {}, [
		...piece(`30,8 78,8 90,20 ${dechirure}`, '--papier', '--trait', BORD),
		forme('78,8 78,20 90,20', '--papier-bord'),
		ligne(38, 26, 30),
		ligne(38, 34, 40),
		ligne(38, 42, 22),
	]);
	const pose = (part) => bas.setAttribute('transform', `translate(${(5 * part).toFixed(2)} ${(9 * part).toFixed(2)}) rotate(${(8 * part).toFixed(2)} 60 70)`);
	const duree = dureeRessort(RESSORTS.claque) + 0.25;
	pose(1);
	return {
		vue: '0 0 120 104',
		enfants: [sol('62', '98', '36'), bas, haut],
		duree,
		// La feuille est entière un instant, puis son bas se détache et retombe de travers.
		image(ecoule) {
			pose(ressort(ecoule - 0.25, RESSORTS.claque));
		},
	};
}

const DESSINS = {vide: carton, reseau: cable, format: fichier};

// sorte : 'vide', 'reseau' ou 'format'. Rend {element, jouer()}.
export function creerObjet(sorte, {anime}) {
	const dessin = DESSINS[sorte]();
	const element = svg('svg', {classe: `etat-objet etat-objet--${sorte}`, viewBox: dessin.vue, 'aria-hidden': 'true', focusable: 'false'}, dessin.enfants);
	let rendre = null;
	return {
		element,
		jouer() {
			if (!anime) return;
			rendre?.();
			const depart = maintenant();
			dessin.image(0);
			rendre = abonner((t) => {
				const ecoule = t - depart;
				dessin.image(Math.min(ecoule, dessin.duree));
				if (ecoule >= dessin.duree) {
					rendre();
					rendre = null;
				}
			});
		},
	};
}
