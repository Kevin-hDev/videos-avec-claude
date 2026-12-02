// Le poste de Metricool, debout sur le bord du fond du semainier : sa carte (nom et logo lus dans les données), et
// Claude Code qui s'y branche par un câble : « Tu relies Claude Code à Metricool » (guide/06-publier.md).
import {borner, onde} from '../../js/moteur/courbes.js';
import {n, poser} from '../../js/moteur/style.js';
import {creerCarteOutil, creerTuileOutil} from '../../js/pieces/cartes.js';
import {el} from '../../js/pieces/element.js';
import {APLOMB, boite, PLATEAU} from './mesures.js';
import {sursaut} from './mouvements.js';

// La carte à gauche, la tuile de Claude à droite, le câble entre les deux : les styles lisent ces largeurs par les
// variables --s6-carte et --s6-tuile, posées sur le poste.
const POSTE = {l: 86, h: 13, pied: 0.4, carte: 31, tuile: 11};
// Le câble, en part de sa longueur : au repos il pend court devant la tuile de Claude ; le défilement l'amène près
// de la prise, et le dernier bout s'enfonce d'un coup.
const CABLE = {l: POSTE.l - POSTE.carte - POSTE.tuile, repos: 0.22, enfonce: 0.1, balance: 2.4};
const RECUL = 0.06; // part de leur taille dont la carte et la tuile sursautent au branchement
const SOUFFLE = 0.14; // part de sa taille dont le témoin respire, une fois Metricool branché

// metricool, claude : les outils de l'étape, ou rien s'ils manquent aux données. Sans Metricool, pas de poste.
export function creerPoste({metricool, claude}) {
	if (!metricool) return null;
	const temoin = el('span');
	const carte = el('span', {classe: 's6-poste__carte'}, [creerCarteOutil(metricool), el('span', {classe: 's6-poste__temoin'}, [temoin])]);
	const cable = claude ? el('span', {classe: 's6-poste__cable'}) : null;
	const fiche = claude ? el('span', {classe: 's6-poste__fiche'}) : null;
	const tuile = claude ? el('span', {classe: 's6-poste__tuile'}, [creerTuileOutil(claude, {nom: false})]) : null;
	const place = boite(-POSTE.l / 2, -PLATEAU.h / 2 - POSTE.h + POSTE.pied, POSTE.l, POSTE.h);
	const element = el('div', {classe: 's6-poste', style: `${place};--s6-carte:${POSTE.carte}em;--s6-tuile:${POSTE.tuile}em`}, [tuile, cable, carte, fiche]);

	return {
		element,
		// avance : le câble tiré par le défilement, de 0 à 1 ; branche : le ressort du branchement ; ecoule : secondes
		// depuis le branchement.
		regler({etat, camera, avance, branche, ecoule}) {
			const coup = sursaut(ecoule);
			poser(element, `translateZ(0.2em) rotateX(${n(APLOMB - camera.angle)}deg)`);
			poser(carte, `scale(${n(1 + RECUL * coup, 3)})`);
			const souffle = etat.fige ? 0 : SOUFFLE * onde(etat.t, 17);
			poser(temoin, `scale(${n(1 + souffle * borner(branche), 3)})`, borner(branche));
			if (!cable) return;
			const tire = CABLE.repos + (1 - CABLE.repos - CABLE.enfonce) * avance + CABLE.enfonce * branche;
			// Tant qu'il n'est pas branché, le câble se balance ; la fiche suit son bout.
			const angle = etat.fige ? 0 : CABLE.balance * onde(etat.t, 13) * (1 - borner(branche));
			const radians = (angle * Math.PI) / 180;
			const longueur = CABLE.l * tire;
			poser(cable, `rotate(${n(angle)}deg) scaleX(${n(tire, 3)})`);
			poser(fiche, `translate3d(${n(CABLE.l - longueur * Math.cos(radians))}em, ${n(-longueur * Math.sin(radians))}em, 0) rotate(${n(angle)}deg)`);
			poser(tuile, `scale(${n(1 - RECUL * coup, 3)})`);
		},
	};
}
