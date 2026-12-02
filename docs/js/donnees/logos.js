// Les tracés des logos, lus dans docs/logos/<nom>.svg (un seul tracé sans couleur, grille de 24). Seul module à lire
// ces fichiers. Un logo absent ou illisible vaut null : l'outil s'affiche alors par son pictogramme.

const NOM = /^[a-z0-9-]{1,40}$/;
const TRACE = /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s-]{1,40000}$/;
const LOGOS_MAX = 120;
const DELAI = 8000; // millisecondes ; au-delà, le logo est tenu pour absent

const traces = new Map(); // nom -> tracé ou null ; bornée par LOGOS_MAX

async function lire(nom) {
	const arret = new AbortController();
	const minuterie = setTimeout(() => arret.abort(), DELAI);
	try {
		const reponse = await fetch(new URL(`../../logos/${nom}.svg`, import.meta.url), {signal: arret.signal});
		if (!reponse.ok) return null;
		const trouve = /<path[^>]*\sd="([^"]+)"/.exec(await reponse.text());
		return trouve && TRACE.test(trouve[1]) ? trouve[1] : null;
	} catch (erreur) {
		// Attendue : fichier pas encore ajouté, réseau coupé. Le pictogramme prend le relais, la trace reste.
		console.warn(`Logo « ${nom} » illisible, pictogramme affiché à la place :`, erreur.message);
		return null;
	} finally {
		clearTimeout(minuterie);
	}
}

// Charge les logos demandés (noms déjà validés par donnees/outils.js, revalidés ici parce qu'ils deviennent un chemin).
export async function chargerLogos(noms) {
	const aLire = [...new Set(noms)].filter((nom) => NOM.test(nom) && !traces.has(nom)).slice(0, LOGOS_MAX - traces.size);
	await Promise.all(
		aLire.map(async (nom) => {
			traces.set(nom, await lire(nom));
		}),
	);
}

export const traceLogo = (nom) => (nom ? (traces.get(nom) ?? null) : null);
