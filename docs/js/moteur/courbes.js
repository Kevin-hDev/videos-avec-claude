// Les courbes de mouvement, mêmes formules que celles de la vidéo.
import {FLOTTEMENT} from '../valeurs.js';

export const borner = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));

// Part écoulée entre « de » et « a », bornée entre 0 et 1.
export const avancee = (x, de, a) => (a <= de ? (x >= de ? 1 : 0) : borner((x - de) / (a - de)));

export const melanger = (de, vers, part) => de + (vers - de) * part;

// Arrive vite, se pose lentement : les mots du titre.
export const adoucie = (p) => 1 - (1 - p) ** 3;
// Part lentement et file : ce qui quitte l'écran.
export const acceleree = (p) => p ** 3;
// Part et arrive en douceur : un trajet d'un point à un autre.
export const douce = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

// Position d'un ressort parti de 0 vers 1, « t » secondes après son départ. Avec RESSORTS.elan il dépasse 1 avant de
// s'y poser. Réservé aux objets : les mots n'ont jamais d'élan.
export function ressort(t, {amortissement, raideur, masse}) {
	if (t <= 0) return 0;
	// « Joué depuis toujours » (état figé, seuil déjà franchi à l'arrivée) : posé. Le calcul, lui, donnerait 0 × cos(∞).
	if (t === Infinity) return 1;
	const pulsation = Math.sqrt(raideur / masse);
	const taux = amortissement / (2 * Math.sqrt(raideur * masse));
	if (taux >= 1) return 1 - Math.exp(-pulsation * t) * (1 + pulsation * t);
	const amortie = pulsation * Math.sqrt(1 - taux * taux);
	return 1 - Math.exp(-taux * pulsation * t) * (Math.cos(amortie * t) + ((taux * pulsation) / amortie) * Math.sin(amortie * t));
}

// Secondes au bout desquelles un ressort ne bouge plus à l'œil.
export const dureeRessort = ({amortissement, raideur, masse}) => {
	const taux = Math.min(1, amortissement / (2 * Math.sqrt(raideur * masse)));
	return Math.log(500) / (taux * Math.sqrt(raideur / masse));
};

// Bosse : monte en « montee » secondes, puis revient à 0 par un ressort. Pour un appui, un écrasement, un sursaut.
export const bosse = (t, montee, config) => adoucie(avancee(t, 0, montee)) * (1 - ressort(t - montee, config));

// Oscillation lente sans répétition visible, de -1 à 1 : deux sinus de périodes premières entre elles. La graine
// décale les phases, pour que deux objets ne flottent jamais ensemble.
export const onde = (t, graine = 0, periodes = FLOTTEMENT.periodes) =>
	0.6 * Math.sin((2 * Math.PI * t) / periodes[0] + graine * 1.7) + 0.4 * Math.sin((2 * Math.PI * t) / periodes[1] + graine * 3.1);

// Le flottement d'un objet posé, en pixels : rien n'est jamais immobile.
export const flottement = (t, graine = 0, amplitude = FLOTTEMENT.amplitude) => ({
	x: onde(t, graine + 11) * amplitude * 0.45,
	y: onde(t, graine) * amplitude,
});
