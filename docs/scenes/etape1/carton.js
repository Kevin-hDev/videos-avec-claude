// Le carton de l'étape 1, en volume : des faces planes placées en 3D par CSS. Il est coupé en deux groupes au même
// point de vue, le fond (ce qu'on voit par l'ouverture) et le devant (ce qui cache), pour que les tuiles d'outils
// passent entre les deux : elles tombent devant la paroi du fond et disparaissent derrière celle de devant.
// Le pivot reste toujours du même côté, pour que le flanc droit soit toujours « devant ».
import {n, poser} from '../../js/moteur/style.js';
import {el} from '../../js/pieces/element.js';

// En em de la scène : largeur, hauteur, profondeur du carton, longueur d'un rabat.
export const CARTON = {l: 46, h: 24, p: 30, rabat: 15, bande: 5.2};
const BASCULE = -24; // degrés : on regarde le carton d'un peu au-dessus
const ECHELLE = 1.1; // agrandi depuis son pied : le carton remplit mieux la scène sur un téléphone
const FERME = 90; // angle d'un rabat à plat sur le carton
const OUVERT = {long: -40, cote: -52}; // angle d'un rabat ouvert, au-delà de la verticale

const {l, h, p, rabat, bande} = CARTON;
const boite = (largeur, hauteur) => `width:${largeur}em;height:${hauteur}em;left:${-largeur / 2}em;top:${-hauteur / 2}em`;

function face(classe, largeur, hauteur, transformation, enfants = []) {
	return el('div', {classe: `s1-face ${classe}`, style: `${boite(largeur, hauteur)};transform:${transformation}`}, enfants);
}

// Un rabat tourne autour de son arête basse, posée sur le haut d'une paroi. « tour » oriente cette paroi.
function creerRabat(largeur, tour, x, z) {
	const dessus = el('span', {classe: 's1-rabat__dessus'});
	const element = el('div', {classe: 's1-face s1-rabat', style: boite(largeur, rabat)}, [dessus]);
	const base = `translate3d(${x}em, ${-(h + rabat) / 2}em, ${z}em) rotateY(${tour}deg)`;
	return {
		element,
		// ouverture : 1 grand ouvert, 0 fermé à plat.
		regler(ouverture, angleOuvert) {
			poser(element, `${base} rotateX(${n(FERME + (angleOuvert - FERME) * ouverture, 1)}deg)`);
			poser(dessus, undefined, 1 - Math.min(1, Math.max(0, (ouverture - 0.25) / 0.3)));
		},
	};
}

function creerGroupe(classe, faces) {
	const pivot = el('div', {classe: 's1-pivot'}, faces);
	return {element: el('div', {classe: `s1-espace ${classe}`}, [pivot]), pivot};
}

export function creerCarton() {
	const rabats = {
		avant: creerRabat(l, 0, 0, p / 2),
		arriere: creerRabat(l, 180, 0, -p / 2),
		gauche: creerRabat(p, -90, -l / 2, 0),
		droite: creerRabat(p, 90, l / 2, 0),
	};
	const tampon = el('span', {classe: 's1-tampon__compte'});
	const bandeDessus = el('span', {classe: 's1-bande'});
	const bandeFlanc = el('span', {classe: 's1-bande'});
	const fond = creerGroupe('s1-espace--fond', [
		face('s1-face--sol', l, p, `rotateX(-90deg) translateZ(${h / 2}em)`),
		face('s1-face--dos', l, h, `translateZ(${-p / 2}em)`),
		face('s1-face--dedans', p, h, `rotateY(-90deg) translateZ(${l / 2}em)`),
		rabats.gauche.element,
		rabats.arriere.element,
	]);
	const devant = creerGroupe('s1-espace--devant', [
		face('s1-face--flanc', p, h, `rotateY(90deg) translateZ(${l / 2}em)`),
		face('s1-face--avant', l, h, `translateZ(${p / 2}em)`, [
			el('span', {classe: 's1-tampon'}, [tampon, el('span', {classe: 's1-tampon__unite', texte: 'outils'})]),
		]),
		rabats.droite.element,
		rabats.avant.element,
		face('s1-face--bande', l, bande, `translate3d(0, ${-h / 2 - 0.15}em, 0) rotateX(90deg)`, [bandeDessus]),
		face('s1-face--bande', bande, 9, `translate3d(${l / 2 + 0.15}em, ${-h / 2 + 4.5}em, 0) rotateY(90deg)`, [bandeFlanc]),
	]);

	return {
		fond: fond.element,
		devant: devant.element,
		// Le texte tamponné sur la face avant : « 3 / 7 ».
		tamponner(texte) {
			if (tampon.textContent !== texte) tampon.textContent = texte;
		},
		// pivot en degrés (négatif) ; rabats : {long, cotes} de 0 (fermé) à 1 (ouvert) ; ruban de 0 à 1 ;
		// ecrasement : part de hauteur perdue quand une tuile tombe dedans ; x, y : flottement en em.
		regler({pivot, rabats: ouverture, ruban, ecrasement, x, y}) {
			const vue = `translate3d(${n(x)}em, ${n(y)}em, 0) scale(${ECHELLE}) scaleY(${n(1 - ecrasement, 4)}) rotateX(${BASCULE}deg) rotateY(${n(pivot, 2)}deg)`;
			poser(fond.pivot, vue);
			poser(devant.pivot, vue);
			rabats.avant.regler(ouverture.long, OUVERT.long);
			rabats.arriere.regler(ouverture.long, OUVERT.long);
			rabats.gauche.regler(ouverture.cotes, OUVERT.cote);
			rabats.droite.regler(ouverture.cotes, OUVERT.cote);
			poser(bandeDessus, `scaleX(${n(Math.min(1, ruban * 1.25), 3)})`);
			poser(bandeFlanc, `scaleY(${n(Math.max(0, ruban * 5 - 4), 3)})`);
		},
	};
}
