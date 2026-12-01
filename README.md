# Créer ses vidéos courtes avec Claude Code, de A à Z

Ce dépôt explique comment faire fabriquer une vidéo verticale (Instagram, TikTok) par Claude Code : trouver ce qui marche dans ta niche, définir ton style, écrire le script, faire la voix, monter en code avec Remotion et programmer la publication. Tu y trouves le guide pas à pas, les liens de tous les outils et des skills prêtes à installer.

**Pour qui :** toute personne qui veut publier des vidéos courtes sans monter elle-même, même sans savoir programmer. Il faut savoir ouvrir un terminal et copier une commande ; le guide explique le reste. Il est écrit pour Windows : les commandes macOS et Linux ne sont données que là où la documentation officielle de l'outil les écrit.

**La page de présentation**, plus courte, avec tous les outils en un coup d'œil : https://kevin-hdev.github.io/videos-avec-claude/

**Pour ton agent :** si tu utilises Claude Code, tu peux lui donner ce dépôt et lui dire « Lis le README et le dossier guide de ce dépôt, puis aide-moi à suivre l'étape 1 ».

## Les 6 étapes

| Étape | Ce que tu fais | Le guide |
|---|---|---|
| 1 | Installer Claude Code, Git, Node.js, Python, ffmpeg, yt-dlp, Treg et les skills | [guide/01-installer-les-outils.md](guide/01-installer-les-outils.md) |
| 2 | Trouver les vidéos qui marchent le mieux dans ta niche, avec la skill `outliers` et Treg | [guide/02-trouver-son-style.md](guide/02-trouver-son-style.md) |
| 3 | En choisir 1 ou 2, les faire décortiquer par Claude avec ffmpeg, puis valider ton style avec lui | [guide/03-decortiquer-les-videos.md](guide/03-decortiquer-les-videos.md) |
| 4 | Écrire le script avec Claude, puis faire la voix : la tienne, ElevenLabs ou VoiceStudio | [guide/04-script-et-voix.md](guide/04-script-et-voix.md) |
| 5 | Lancer Claude sur le montage : animations, musique, bruitages, écrits en code avec Remotion | [guide/05-montage.md](guide/05-montage.md) |
| 6 | Relier Claude Code à Metricool et programmer les publications Instagram et TikTok | [guide/06-publier.md](guide/06-publier.md) |

Tous les outils, leurs liens, leurs prix et leurs licences : [guide/outils.md](guide/outils.md).

## Ce qu'il y a dans ce dépôt

| Dossier | Contenu |
|---|---|
| [guide/](guide/) | Le guide pas à pas, une page par étape, et le tableau des outils |
| [skills/](skills/README.md) | Les skills pour Claude Code : `anti-slop` (chasse aux tics d'écriture d'IA), `style-video-courte` (une direction visuelle déjà définie, en brouillon), les skills `outliers`, `steal` et `studio-script` de Melvynx (recopiées avec leur licence), et la marche à suivre pour installer les skills Remotion et Lemo-Opuscar depuis leur source |
| [docs/](docs/index.html) | La page de présentation, servie par GitHub Pages |
| [LICENCES.md](LICENCES.md) | La licence de ce dépôt (CC BY 4.0 pour le guide et la page), d'où vient chaque élément repris d'un tiers, et sous quelle licence |

## Ce qui est gratuit, ce qui est payant

Au 1er décembre 2026, d'après les pages officielles :

- **Payant, obligatoire :** Claude Code demande un abonnement Claude (Pro à partir de 17 $ par mois payé à l'année, ou 20 $ au mois). L'offre gratuite de Claude ne le comprend pas.
- **Payant à l'appel :** Treg, pour lire les comptes des autres. 1 $ est offert une fois, puis quelques fractions de centime par appel.
- **Gratuit ou payant, au choix :** la voix. Ta propre voix et VoiceStudio sont gratuits ; ElevenLabs a une offre gratuite limitée, puis des offres à partir de 6 $ par mois.
- **Gratuit, avec des conditions :** Remotion (gratuit pour un particulier, une entreprise de 3 personnes au plus ou une association), Metricool (offre gratuite : 1 marque, 20 publications programmées par mois).
- **Gratuit :** Git, Node.js, Python, ffmpeg, yt-dlp, les skills de ce dépôt.

Le détail, avec les liens vers les pages de prix : [guide/outils.md](guide/outils.md).

## Ce que ce dépôt n'est pas

Ce dépôt n'est affilié à aucun des outils cités (Anthropic, Remotion, ElevenLabs, Metricool, Treg ni les autres). Les noms et marques restent à leurs propriétaires.
