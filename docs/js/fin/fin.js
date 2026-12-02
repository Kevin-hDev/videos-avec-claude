// La fin de page, qui conclut comme la vidéo : ce qui est gratuit et ce qui se paie en murs de logos (murs.js), la
// date de la dernière vérification des prix, ce que contient le dépôt (contenu.js), la phrase à donner à Claude Code
// (invite.js), puis la dernière image de la vidéo autour du lien du dépôt (finale.js).
import {ecrireDate} from '../donnees/dates.js';
import {creerMontee} from '../moteur/mots.js';
import {brancherContenu} from './contenu.js';
import {creerFinale} from './finale.js';
import {brancherInvite} from './invite.js';
import {creerMurs} from './murs.js';
import {jouerJusqua, quandVisible} from './visible.js';

let finale = null;

// Les deux titres de la fin montent derrière leur cache quand ils entrent à l'écran, comme ceux des plans.
function animerTitres() {
	for (const titre of document.querySelectorAll('.fin [data-mots]')) {
		const montee = creerMontee(titre);
		montee.coucher();
		quandVisible(titre, 0.5, (depart) => {
			montee.lever(depart);
			jouerJusqua(depart + montee.duree + 0.1, (t) => montee.image(t));
		});
	}
}

// Ce qui ne dépend pas des données. anime : faux quand le visiteur a demandé moins de mouvement.
export function brancherFin({anime}) {
	brancherContenu(document.querySelector('[data-contenu]'), {anime});
	brancherInvite(document.querySelector('[data-invite]'), {anime});
	finale = creerFinale(document.querySelector('[data-finale]'), {anime});
	if (anime) animerTitres();
}

// voirTarif(id) : montre dans le catalogue les outils d'un prix.
export function garnirFin(donnees, {anime, voirTarif}) {
	creerMurs(document.querySelector('[data-tarifs]'), donnees, {anime, voirTarif});
	if (donnees.verifieLe) document.querySelector('[data-verifie]').textContent = `Dernière vérification : ${ecrireDate(donnees.verifieLe)}. `;
	finale?.poserOutils(donnees.outils);
}
