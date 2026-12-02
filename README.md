# Créer ses vidéos courtes avec Claude Code, de A à Z

Ce dépôt explique comment faire fabriquer une vidéo verticale (Instagram, TikTok) par Claude Code : trouver ce qui marche dans ta niche, définir ton style, écrire le script, faire la voix, monter en code avec Remotion, programmer la publication, puis envoyer le lien à ceux qui commentent. Tu y trouves le guide pas à pas, les liens de tous les outils et des skills prêtes à installer.

**Pour qui :** toute personne qui veut publier des vidéos courtes sans monter elle-même, même sans savoir programmer. Il faut savoir ouvrir un terminal et copier une commande ; le guide explique le reste. Il est écrit pour Windows : les commandes macOS et Linux ne sont données que là où la documentation officielle de l'outil les écrit.

**La page de présentation**, plus courte, avec tous les outils en un coup d'œil : https://kevin-hdev.github.io/videos-avec-claude/

**Pour ton agent :** si tu utilises Claude Code, tu peux lui donner ce dépôt et lui dire « Lis le README et le dossier guide de ce dépôt, puis aide-moi à suivre l'étape 1 ».

## Les 6 étapes de la vidéo

| Étape | Ce que tu fais | Le guide |
|---|---|---|
| 1 | Installer Claude Code, Git, Node.js, Python, ffmpeg, yt-dlp, Treg et les skills | [guide/01-installer-les-outils.md](guide/01-installer-les-outils.md) |
| 2 | Trouver les vidéos qui marchent le mieux dans ta niche avec la skill `outliers` et Treg, après avoir relié, si tu veux, ton compte TikTok ou Instagram en lecture seule | [guide/02-trouver-son-style.md](guide/02-trouver-son-style.md) |
| 3 | En choisir 1 ou 2, les faire décortiquer par Claude avec ffmpeg, puis valider ton style avec lui | [guide/03-decortiquer-les-videos.md](guide/03-decortiquer-les-videos.md) |
| 4 | Écrire le script avec Claude, puis faire la voix : la tienne, ElevenLabs ou VoiceStudio | [guide/04-script-et-voix.md](guide/04-script-et-voix.md) |
| 5 | Lancer Claude sur le montage en code avec Remotion : calage sur la voix avec whisper.cpp, animations, musique, bruitages, polices et logos | [guide/05-montage.md](guide/05-montage.md) |
| 6 | Relier Claude Code à Metricool et programmer les publications Instagram et TikTok | [guide/06-publier.md](guide/06-publier.md) |

## Deux pages de plus

| Page | Ce que tu y trouves |
|---|---|
| [guide/07-envoyer-le-lien.md](guide/07-envoyer-le-lien.md) | Envoyer le lien en message privé à ceux qui commentent un mot-clé : les règles de Meta, ManyChat et Fewchat comparés, la construction de l'envoi |
| [guide/08-aller-plus-loin.md](guide/08-aller-plus-loin.md) | Les outils de la boîte qui n'ont pas servi dans la vidéo (Blender, Manim, D3, p5.js, three.js, Playwright, Pinokio), et ceux qu'on a essayés sans les garder |

Tous les outils, leurs liens, leurs prix et leurs licences : [guide/outils.md](guide/outils.md).

## Ce qu'il y a dans ce dépôt

| Dossier ou fichier | Contenu |
|---|---|
| [guide/](guide/) | Le guide pas à pas, une page par étape, les deux pages de plus, et le tableau des outils, `outils.md` |
| [skills/](skills/README.md) | Les skills pour Claude Code : `anti-slop` (chasse aux tics d'écriture d'IA), `style-video-courte` (un style visuel déjà défini, pour que Claude ne sorte pas une vidéo banale), les skills `outliers`, `steal` et `studio-script` de Melvynx (recopiées avec leur licence), et la marche à suivre pour installer les skills Remotion et Lemo-Opuscar depuis leur source |
| [docs/outils.json](docs/outils.json) | La liste de tous les outils, avec leur lien, leur prix et leur licence. C'est la seule source : la page et `guide/outils.md` en sont tirées |
| [catalogue/](catalogue/) | Le programme qui fabrique `guide/outils.md` à partir de `docs/outils.json` |
| [docs/](docs/index.html) | La page de présentation, servie par GitHub Pages |
| [LICENCES.md](LICENCES.md) | La licence de ce dépôt (CC BY 4.0 pour le guide et la page), d'où vient chaque élément repris d'un tiers, et sous quelle licence |

## Ce qui est gratuit, ce qui est payant

Seul Claude Code demande un abonnement payant : l'offre gratuite de Claude ne le comprend pas. Treg se paie à la lecture, sur un solde que tu recharges, et Fewchat demande la formule payante de son hébergeur. Tout le reste a une voie gratuite : ta propre voix ou VoiceStudio, les offres gratuites de Metricool et de ManyChat, Remotion pour un particulier.

Les prix, datés et reliés à leur page officielle, sont dans [guide/outils.md](guide/outils.md).

## Ce que ce dépôt n'est pas

Ce dépôt n'est affilié à aucun des outils cités (Anthropic, Remotion, ElevenLabs, Metricool, Treg, ManyChat, Fewchat ni les autres). Les noms et marques restent à leurs propriétaires.
