// L'horloge de l'ouverture. Le champ du commentaire, sa frappe et sa bascule en pastille sont des animations CSS
// (styles/entete-champ.css), lancées dès l'arrivée des polices, sans attendre le moteur. Le moteur prend le relais à la
// fin de la bascule du champ, qu'il lit sur l'animation elle-même, pas dans une durée recopiée : l'en-tête de la carte
// « le lien » arrive seul, son cadenas s'ouvre, son corps se déplie avec ses lignes cochées, les outils se déploient
// (entete.js, aux instants d'OUVERTURE). Si le visiteur défile avant la fin, ce qui reste se joue en accéléré,
// animations CSS comprises. Quand le geste suivant commence (la pastille qui bascule, entete.js) avant la fin, ou
// d'emblée (page rechargée plus bas), tout est posé d'un coup : ce geste part de l'image finale de l'ouverture, jamais
// d'un champ encore en train de s'écrire.

const BASCULE = 'ent-bascule'; // le nom de l'animation CSS du champ
const SAUT = 0.02; // part du plan au-delà de laquelle le visiteur défile : l'ouverture accélère
const ACCELERE = 6; // fois plus vite, quand on défile pendant l'ouverture
const POSEE = 1e6; // secondes : « jouée depuis toujours », mais un nombre fini, pour les outils qui arrivent après

// Secondes depuis le relais.
// Comme dans la vidéo (reference/suite-fin.jpg) : le cadenas est déjà vert quand l'en-tête se pose, le corps se
// déplie ensuite.
export const OUVERTURE = Object.freeze({carte: 0.05, cadenas: 0.2, deplie: 0.42, outils: 0.8, fin: 2});

export function creerOuverture({section, champ}) {
	let ecoule = -Infinity; // -Infinity : le champ n'a pas encore fini de basculer
	let vitesse = 1;
	let terminee = false;

	const bascule = () => champ.getAnimations().find((animation) => animation.animationName === BASCULE) ?? null;

	// Plus rien ne reste à jouer en CSS : le champ a basculé, la pastille et le titre sont posés.
	const terminer = () => {
		terminee = true;
		section.classList.add('ent--jouee');
	};

	function accelerer() {
		vitesse = ACCELERE;
		for (const animation of section.getAnimations({subtree: true})) {
			if (animation.playState !== 'finished') animation.updatePlaybackRate(ACCELERE);
		}
		// Les animations CSS ne sont pas encore parties (polices en retard) : on ne les attend pas.
		if (ecoule === -Infinity && !bascule()) {
			terminer();
			ecoule = 0;
		}
	}

	return {
		// Rend les secondes écoulées depuis le relais : -Infinity avant lui. suivant : le geste qui suit l'ouverture a
		// commencé.
		image({dt, p, fige, suivant}) {
			if (fige) return POSEE;
			if (suivant && ecoule < OUVERTURE.fin) {
				terminer();
				ecoule = POSEE;
			}
			if (ecoule === -Infinity) {
				if (bascule()?.playState === 'finished') ecoule = 0;
			} else {
				ecoule += dt * vitesse;
			}
			if (p > SAUT && vitesse === 1 && ecoule < OUVERTURE.fin) accelerer();
			if (!terminee && ecoule > OUVERTURE.fin) terminer();
			return ecoule;
		},
	};
}
