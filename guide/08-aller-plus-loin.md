# Aller plus loin : les autres outils de la boîte

La vidéo n'a servi qu'une partie des outils essayés pour cette chaîne. Cette page présente ceux qui restent dans la boîte pour d'autres vidéos, puis ceux qu'on a essayés et pas gardés.

Chaque mesure vient d'un essai daté, fait sous Windows sur le PC de la chaîne, qui a une carte graphique AMD. Sur ta machine, les temps changeront. Les liens, les prix et les licences sont dans [outils.md](outils.md).

## Dans la boîte à outils

### D3 : les graphiques de données animés

D3 calcule un graphique (échelles, graduations, positions), et la vidéo le dessine dans une composition Remotion. Le mouvement est écrit dans le code de la vidéo, image par image.

**Notre essai**, le 27 novembre 2026, avec D3 7.9.2 : une course de 8 barres de 10 secondes en 1080 × 1920, rendue en 13,8 secondes. Quand une barre en dépasse une autre, elle glisse, au plus 74 pixels d'une image à l'autre.

**Les pièges.** Quand trois barres se croisent, leurs noms se superposent et restent illisibles pendant 2 à 3 images. Deux barres exactement à égalité permutaient d'un coup, à cause d'un arrondi dans notre code, pas dans D3.

### p5.js : les fonds animés et l'art génératif

p5.js dessine des fonds animés et des images générées par du code.

**Notre essai**, le 28 novembre 2026, avec p5.js 2.4.0, dans un clip de 18 secondes monté dans Remotion : la même image rendue deux fois donne le même fichier. Un rendu se refait donc à l'identique.

**Les pièges.** p5.js 2.x dessine en différé : Remotion doit attendre la fin de chaque dessin, sinon il photographie une image à moitié faite (fonctions `delayRender` et `continueRender` de Remotion). p5.js contacte aussi Internet dès son chargement, pour les traductions de ses messages d'aide ; on l'en empêche en lui fournissant une traduction vide avant son chargement.

### three.js : la 3D légère dans Remotion

three.js ajoute de la 3D dans une composition Remotion, sans sortir du montage. C'est aussi le moteur du style « Blob Simulation » de Lemo-Opuscar.

**Notre essai**, le 30 novembre 2026 : environ 0,1 seconde par image en 1080 × 1920, avec un suréchantillonnage double et 8 personnages ; 0,07 seconde de plus avec 4 096 personnages, 0,27 seconde de plus avec 16 384. Le rendu a été lancé avec l'option `--gl=angle` de Remotion. Aucun piège relevé à cet essai.

### Manim Community : les animations explicatives et les schémas

Manim trace des schémas au fil de l'animation et transforme une forme en une autre. Parmi les outils d'animation explicative comparés pour la chaîne, c'est le seul qui documente une sortie 1080p ou 4K à 60 images par seconde, sur fond transparent, rendue sans fenêtre : le clip se pose ensuite par-dessus une composition Remotion.

**Notre essai**, le 28 novembre 2026, avec Manim 0.22.1 dans un Python 3.12 à part (377 Mo, sans LaTeX, le logiciel qui compose les formules de maths) : 16 secondes de schéma rendues en 37 secondes, fond transparent reconnu, et deux rendus identiques au pixel près.

**Le piège.** Manim prend les polices installées dans Windows, pas celles de ton projet : à l'essai, Inter n'y était pas, Montserrat oui.

### Blender : la 3D complète

Blender fait la 3D de bout en bout : objets, matières, lumières, caméra. Une scène se construit entièrement par un script Python, que Claude peut écrire.

**Notre essai**, le 28 novembre 2026, avec Blender 5.3.0 : un plan de 3 secondes en 1080 × 1920 à 30 images par seconde, avec un fond de studio, un titre en relief, une sphère, un cube doré, un anneau de verre et un travelling. Les deux moteurs de rendu ont rendu les 90 images sans erreur sur la carte AMD, sans fenêtre.

- **Cycles**, le moteur réaliste, à 16 échantillons : 1 min 34 s pour les 3 secondes, soit environ 31 secondes de calcul par seconde de vidéo. À l'œil, rien ne le distinguait de 128 échantillons, qui demandaient 8 minutes (ressemblance de 99,6 %, mesurée par ffmpeg). Sur cette scène seulement : une scène plus lourde pourrait demander davantage.
- **EEVEE**, plus rapide : 1 min 3 s, mais des taches grises dans l'anneau de verre.

**Les pièges.** Dans EEVEE, un verre sort opaque et gris tant que son matériau n'a pas le réglage `use_raytrace_refraction`. Un script de rendu qui choisit OptiX, réservé aux cartes NVIDIA, échoue sur une carte AMD.

Cinq plans Blender étaient prévus dans la vidéo. Ils ont tous été faits avec Remotion, et la vidéo a été validée sans eux.

### Playwright : filmer une démo d'écran

Playwright pilote un navigateur : un script y clique, tape et fait défiler, pendant que son enregistreur filme la page, avec un curseur animé. La chaîne s'en sert aussi pour filmer la page de ce dépôt et la contrôler.

**Notre essai**, le 28 novembre 2026, avec Playwright 1.65.1, sur une fausse application de recettes écrite pour l'essai : 60 images par seconde régulières (485 images sur 486 au bon rythme). Avec la page agrandie, le petit texte ressemble à 0,998 sur 1 à une photo sans perte du même écran.

**Les pièges.**

- L'enregistreur filme la page à sa taille pour le navigateur et ignore la densité de pixels : une page de téléphone à densité 2 (deux pixels d'écran par pixel de page) sort en 540 × 960.
- Pour une vidéo nette en 1080 × 1920, on agrandit la fenêtre à 1080 pixels et on zoome le contenu par deux. Cela marche sur une page que tu écris toi-même. Un vrai site, lui, se croirait sur un écran large et afficherait sa mise en page d'ordinateur.
- Posé sur `html`, ce zoom décale le curseur, qui apparaît à deux fois la bonne distance. Tu le poses donc sur `body`.
- À l'arrêt, Playwright prolonge la dernière image d'une seconde, qui se coupe au montage. La vidéo sort au format WebM.

### Pinokio : générer des vidéos avec une IA sur ton ordinateur

Pinokio installe et lance en un clic, sur ton ordinateur, des applications d'IA qui génèrent des vidéos, des images ou des voix. Il ne génère rien lui-même : le 2 décembre 2026, son catalogue compte 42 applications de génération de vidéo, dont Wan2GP, qui fait tourner Wan, Hunyuan Video et LTX Video. Il livre une skill pour Claude Code, qui pilote ces applications par la commande `pterm` : chercher une application, la lancer, attendre qu'elle soit prête, appeler son interface. Version 8.4.1 du 24 novembre 2026. Sa page officielle ne parle ni de prix, ni de Claude Code.

**Où on en est.** Pinokio n'a encore servi dans aucune vidéo de la chaîne.

**Les pièges.** Le 27 novembre 2026, l'application a publié d'elle-même sa skill dans `~/.claude/skills/`, le dossier des skills communs à tous tes projets. La skill range ses notes dans un dossier `pinokio_agent/skills/`, créé à la racine du dossier où tu travailles. Elle sait télécharger des applications du catalogue : tu demandes à Claude d'attendre ton accord avant chaque téléchargement.

## Ce qu'on a essayé et pas gardé

### HyperFrames : on utilise Remotion

**Notre essai**, le 27 novembre 2026, avec HyperFrames 0.9.104, sur le même clip de 10 secondes que Remotion (fond animé, titre, phrase mot à mot, compteur, son) :

- rendu sans erreur, petit texte net et couleurs à l'étiquette standard dès le départ ;
- il vérifie seul les zones cachées par TikTok et Instagram, et la taille minimale lisible sur téléphone ;
- rendu en 17,6 à 21,4 secondes, contre 13,4 à 13,8 secondes pour Remotion ;
- pour une vidéo MP4, il photographie chaque image en JPEG ; sans perte, seulement en suite d'images PNG ou en couleurs 4:4:4 ;
- il envoie des statistiques d'usage par défaut, et il a rangé un Chrome de 292 Mo hors du dossier du projet.

Remotion a été préféré au regard des deux vidéos côte à côte. Cette comparaison opposait Remotion en capture sans perte (PNG) à HyperFrames en JPEG, son seul mode pour une vidéo MP4. Depuis l'essai, HyperFrames a publié la version 0.10.6, le 1er décembre 2026.

### Apache ECharts : on utilise D3

**Notre essai**, le 27 novembre 2026, avec ECharts 6.1.0, sur la même course de barres que D3, jouée dans Remotion : rendu en 15,2 secondes. Les barres sautent d'une ligne entière (120 pixels) d'une image à l'autre, 58 fois sur la vidéo. Ses animations suivent sa propre horloge, que Remotion ne peut pas suivre ; une fois coupées, il ne reste que le tri instantané. Chaque image reste lisible, et la netteté et la mise en page sont égales à celles de D3.

ECharts reste utile pour un graphique où l'ordre ne change pas : ses axes et ses étiquettes sont prêts à l'emploi.

### webreel : on utilise Playwright

**Notre essai**, le 28 novembre 2026, avec webreel 0.1.4 : la commande `webreel record` déroule toutes les étapes, puis s'arrête sur une erreur de fichier introuvable, sans avoir capturé une seule image.

- webreel lance Chrome avec le réglage `--enable-begin-frame-control`, et avec ce réglage la capture d'image ne répond jamais. Sans lui, elle répond tout de suite : la cause a été vérifiée.
- Le ticket n° 8 de son dépôt décrit cette panne depuis le 3 mars 2026, sous Linux, et un commentaire du 18 mars la signale sous Windows. Le correctif proposé en juin a été refermé sans être intégré, et aucune version n'est sortie depuis le 2 mars 2026.
- Sa relecture a montré trois autres points. Les images sont capturées en JPEG de qualité 60, puis réencodées deux fois. Chrome est lancé sans la protection qui isole les pages (`--no-sandbox`). Chrome et ffmpeg se téléchargent sans contrôle d'empreinte.

### DawDreamer et Surge XT : on utilise FluidSynth

**Notre essai**, le 27 novembre 2026, avec DawDreamer 0.9.0 qui pilote le synthétiseur Surge XT 1.3.4, sur le même morceau de 23 secondes que FluidSynth : rendu sans erreur après trois contournements.

- DawDreamer refusait de charger un son de Surge. On l'a contourné en fabriquant à la main l'état du synthétiseur.
- Après un chargement, Surge avalait les notes de la première demi-seconde. Tout a donc été joué une seconde plus tôt, puis recoupé.
- Sans consigne, DawDreamer annonçait au synthétiseur un tempo de 120, et il a fallu lui donner celui du morceau.

Les six sons ont été choisis sans être entendus, parmi environ 3 000, sur leur nom et des mesures. À l'écoute, l'arpège « FM Pluck » sonnait nasillard. La licence des sons fournis avec Surge XT n'a pas été trouvée.

FluidSynth et la banque MuseScore General ont été préférés à l'écoute, et leurs instruments se choisissent par leur nom. DawDreamer et Surge XT restent en second, pour un son électronique précis choisi à l'oreille.

### jsfxr : on utilise earshot

**Notre essai**, le 27 novembre 2026, avec jsfxr 1.4.1, sur trois bruitages (un souffle, un pop, un impact) : jsfxr se règle par une vingtaine de curseurs chiffrés, et ses modèles tout faits sont tirés au hasard, sans aucun souffle. Ses sons sonnent synthétiques, à la façon d'un jeu vidéo rétro. Pour le souffle et l'impact, les modèles d'écoute d'earshot ont jugé ses sons plus loin de ce qui était demandé que les siens ; aucun des deux pops n'a été reconnu comme un pop. earshot jugeait là ses propres sons, donc ce jugement ne prouve rien seul.

Les bruitages d'earshot ont été préférés à l'écoute. jsfxr reste pour un son rétro de jeu vidéo.

Retour au [sommaire](../README.md).
