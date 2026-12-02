// Ce que contient le dépôt : une liste de lignes cochées, comme celles de la carte « le lien ». Chaque ligne monte
// derrière son cache quand elle entre à l'écran, sa coche verte claque juste après ; deux lignes qui entrent ensemble
// montent l'une après l'autre. Sans JavaScript, une puce carrée (styles/fin-finale.css).
import {abonner, maintenant} from '../moteur/boucle.js';
import {dureeRessort, ressort} from '../moteur/courbes.js';
import {creerMontee} from '../moteur/mots.js';
import {n} from '../moteur/style.js';
import {creerCoche} from '../pieces/badge.js';
import {el} from '../pieces/element.js';
import {DUREES, RESSORTS} from '../valeurs.js';

const ECART = DUREES.ecartMots * 2; // secondes entre deux lignes qui entrent ensemble
const COCHE = DUREES.bloc * 0.3; // secondes : la coche claque quand son texte est presque monté
const FIN = COCHE + dureeRessort(RESSORTS.claque);

// La coche devant, le texte dans un bloc, pour qu'il reste d'un seul tenant à côté d'elle, mots en code compris. Le
// cache est posé sur le texte, pas sur la ligne : une ligne rognée par son propre cache ne compterait jamais comme à
// l'écran.
function habiller(li) {
	const coche = creerCoche();
	const texte = el('span', {classe: 'fin__ligne-texte'});
	texte.append(...li.childNodes);
	li.classList.add('fin__ligne');
	li.append(coche, texte);
	return {element: li, coche, montee: creerMontee(null, [texte]), depart: null};
}

// liste : [data-contenu]. anime : faux quand le visiteur a demandé moins de mouvement (tout est posé d'emblée).
export function brancherContenu(liste, {anime}) {
	const lignes = [...liste.querySelectorAll('li')].map(habiller);
	if (!anime) return;
	let precedent = -Infinity;
	let rendre = null;

	function image(t) {
		let actif = false;
		for (const ligne of lignes) {
			if (ligne.depart === null) continue;
			ligne.montee.image(t);
			const d = t - ligne.depart - COCHE;
			ligne.coche.style.transform = d > FIN ? '' : `scale(${n(Math.max(0, ressort(d, RESSORTS.claque)), 3)})`;
			actif ||= t - ligne.depart <= DUREES.bloc + FIN;
		}
		if (!actif) {
			rendre();
			rendre = null;
		}
	}

	for (const ligne of lignes) {
		ligne.montee.coucher();
		ligne.coche.style.transform = 'scale(0)';
	}
	const observateur = new IntersectionObserver(
		(entrees) => {
			const t = maintenant();
			for (const entree of entrees) {
				if (!entree.isIntersecting) continue;
				observateur.unobserve(entree.target);
				const ligne = lignes.find((l) => l.element === entree.target);
				ligne.depart = Math.max(t, precedent + ECART);
				precedent = ligne.depart;
				ligne.montee.lever(ligne.depart);
			}
			rendre ??= abonner(image);
		},
		{threshold: 0.4},
	);
	for (const ligne of lignes) observateur.observe(ligne.element);
}
