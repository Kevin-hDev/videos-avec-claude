// La partition du montage : à quel moment de la lecture (de 0 à 1 le long de la ligne de temps) la voix dit chaque
// mot. Les mêmes instants placent les salves de l'onde, les bruitages de la table et les mouvements de l'image : une
// seule liste, pour que tout reste calé.
import {borner} from '../../js/moteur/courbes.js';
import {DUREES} from '../../js/valeurs.js';

export const MOTS = [0.06, 0.17, 0.3, 0.4]; // les quatre mots du titre
export const LOGOS = [0.56, 0.68, 0.8];
export const INSTANTS = [...MOTS, ...LOGOS];
// Les trois mots du sous-titre : de quand à quand chacun est dit.
export const SOUS_TITRES = [[0.06, 0.28], [0.3, 0.5], [0.56, 0.92]];

// La tête de lecture suit le défilement, pas l'horloge : ce nombre dit combien de secondes vaudrait la lecture
// entière, pour qu'un ressort déclenché par la tête garde son rebond quelle que soit la vitesse du doigt.
export const DUREE = 6;
// Part de la lecture pendant laquelle un mot monte derrière son cache.
export const MONTEE = 0.045;

// La barre de saisie bat au même rythme dans la fenêtre de code et dans le terminal.
export const barreAllumee = (t) => Math.floor(t / (2 * DUREES.bloc)) % 2 === 0;

const SALVE = 0.1; // ce que dure un mot dit
const SILENCE = 0.1; // hauteur de l'onde entre deux mots

// La hauteur de chaque barre de l'onde de la voix, de 0 à 1 : une salve part à chaque instant de la partition.
export function ondeDeLaVoix(barres) {
	return Array.from({length: barres}, (_, rang) => {
		const x = (rang + 0.5) / barres;
		const salve = Math.max(...INSTANTS.map((instant) => Math.sin(Math.PI * borner((x - instant) / SALVE)) ** 0.7));
		return SILENCE + (1 - SILENCE) * salve * (0.55 + 0.45 * Math.abs(Math.sin(rang * 1.9)));
	});
}

// Les notes de la musique, comme sur le rouleau d'un fichier MIDI : {debut, duree, hauteur}, de 0 à 1.
export function notesDeLaMusique(combien = 22) {
	return Array.from({length: combien}, (_, rang) => ({
		debut: (rang + 0.15) / combien,
		duree: (0.5 + 0.35 * (rang % 3)) / combien,
		hauteur: 0.5 + 0.38 * Math.sin(rang * 1.3) * Math.cos(rang * 0.4),
	}));
}
