// La phrase à donner à Claude Code, dans la seule fenêtre sombre de la fin, un terminal : elle s'y tape lettre à
// lettre quand elle entre à l'écran, et un bouton la copie.
import {el} from '../pieces/element.js';
import {creerFeux} from '../pieces/fenetres.js';
import {DUREES} from '../valeurs.js';
import {jouerJusqua, quandVisible} from './visible.js';

const LETTRES_PAR_FRAPPE = 3; // une phrase d'une centaine de lettres se tape en moins d'une seconde et demie

function brancherCopie(cadre, texte) {
	if (!navigator.clipboard?.writeText) return;
	const bouton = el('button', {classe: 'bouton bouton--papier', type: 'button', texte: 'Copier la phrase'});
	const retour = el('p', {classe: 'fin__retour', role: 'status'});
	bouton.addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText(texte);
			retour.textContent = 'Copié. Colle-la dans Claude Code.';
		} catch {
			// Attendu dans certains navigateurs intégrés, qui refusent le presse-papiers : le visiteur copie à la main.
			retour.textContent = 'La copie est bloquée ici : sélectionne la phrase et copie-la à la main.';
		}
	});
	cadre.append(bouton, retour);
}

// cadre : [data-invite]. anime : faux quand le visiteur a demandé moins de mouvement (la phrase est là d'emblée).
export function brancherInvite(cadre, {anime}) {
	const phrase = cadre.querySelector('[data-phrase]');
	const texte = phrase.textContent;
	// Les trois feux d'une fenêtre : la même pièce que les terminaux des scènes.
	cadre.prepend(creerFeux());
	brancherCopie(cadre, texte);
	if (!anime) return;

	// La phrase entière reste lue par un lecteur d'écran ; à l'œil, ce qui n'est pas encore tapé garde sa place, caché,
	// pour que le terminal ne grandisse pas pendant la frappe.
	const tape = el('span');
	const reste = el('span', {classe: 'fin__reste'});
	phrase.replaceChildren(
		el('span', {classe: 'masque', texte}),
		el('span', {'aria-hidden': 'true'}, [tape, el('span', {classe: 'terminal__curseur fin__curseur'}), reste]),
	);
	let tapees = -1;
	const ecrire = (nombre) => {
		if (nombre === tapees) return;
		tapees = nombre;
		// Tapée en entier, la phrase redevient un seul texte : une copie à la main ne la donne pas deux fois.
		if (nombre >= texte.length) {
			phrase.replaceChildren(texte, el('span', {classe: 'terminal__curseur fin__curseur', 'aria-hidden': 'true'}));
			return;
		}
		tape.textContent = texte.slice(0, nombre);
		reste.textContent = texte.slice(nombre);
	};
	ecrire(0);
	quandVisible(phrase, 0.6, (t0) => {
		const frappes = Math.ceil(texte.length / LETTRES_PAR_FRAPPE);
		jouerJusqua(t0 + frappes * DUREES.frappe, (t) => ecrire(Math.min(texte.length, Math.floor((t - t0) / DUREES.frappe) * LETTRES_PAR_FRAPPE)));
	});
}
