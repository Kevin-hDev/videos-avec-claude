# Tous les outils

> Fichier fabriqué par `catalogue/generer_guide.py` à partir de `docs/outils.json`. Pour le changer, tu modifies `docs/outils.json`, puis tu lances `python catalogue/generer_guide.py` : une retouche faite ici serait effacée au lancement suivant.

46 outils, rangés en 7 familles ; dans chaque famille, du plus central au plus accessoire. Les liens et les licences ont été lus à la source officielle à la date de la colonne « Vérifié le », et les prix aussi quand la page en affiche un ; un logiciel libre sans page de prix est dit gratuit d'après sa licence. Les prix changent : la page officielle fait foi. Les prix en dollars sont ceux qu'affiche la page ; selon ton pays, ils peuvent s'afficher autrement.

Le statut dit la place de chaque outil :

- **Dans la vidéo.** Nommé ou montré dans la vidéo.
- **Dans la chaîne.** A servi à fabriquer la vidéo, sans y être nommé.
- **Pour aller plus loin.** Dans la boîte à outils, pour d'autres vidéos.
- **Autre voie.** Essayé pour de vrai, et pourquoi on se sert d'autre chose.

## La base

Ce qui s'installe avant tout le reste.

| Outil | Statut | À quoi il sert | Lien officiel | Prix | Licence | Vérifié le |
|---|---|---|---|---|---|---|
| Claude Code | Dans la vidéo | Il fait tout : recherche, analyse, script, montage, publication. | [code.claude.com/docs/en/setup](https://code.claude.com/docs/en/setup) · [Prix](https://claude.com/pricing) | Pro : 20 $ par mois, ou 17 $ par mois payé à l'année. Max : 100 $ par mois. Ultra : 200 $ par mois. | Logiciel d'Anthropic, sous ses conditions commerciales (pas une licence libre). | 1er décembre 2026 |
| ffmpeg | Dans la vidéo | Découpe, mesure et convertit les vidéos et les sons. | [ffmpeg.org/download.html](https://ffmpeg.org/download.html) · [Compilations pour Windows](https://www.gyan.dev/ffmpeg/builds/) | Gratuit. | LGPL 2.1 ou plus récente pour FFmpeg ; les compilations de gyan.dev sont sous GPLv3. | 1er décembre 2026 |
| Node.js | Dans la chaîne | Fait tourner Remotion. | [nodejs.org/en/download](https://nodejs.org/en/download) | Gratuit. | Licence de Node.js, de type MIT (fichier `LICENSE`). | 1er décembre 2026 |
| Python 3.13 | Dans la chaîne | Fait tourner Treg et le détecteur de la skill anti-slop. | [www.python.org/downloads](https://www.python.org/downloads/) | Gratuit. | PSF License (fichier `LICENSE` de CPython). | 1er décembre 2026 |
| Git pour Windows | Dans la chaîne | Donne à Claude Code l'outil Git Bash sous Windows. | [git-scm.com/downloads/win](https://git-scm.com/downloads/win) | Gratuit. | GPL-2.0 (fichier `COPYING` de Git). | 1er décembre 2026 |

### Bon à savoir

- **Claude Code.** Il lui faut un abonnement Pro, Max, Ultra, Team, Enterprise ou un compte Console : l'offre gratuite de Claude ne le comprend pas. Page du guide : [01-installer-les-outils.md](01-installer-les-outils.md).
- **ffmpeg.** Claude s'en sert pour décortiquer les vidéos de référence, mesurer le volume du son et préparer la vidéo finale. Sous Windows, `winget install ffmpeg` installe la compilation complète de gyan.dev, sous licence GPLv3. Page du guide : [01-installer-les-outils.md](01-installer-les-outils.md).
- **Node.js.** Tu prends la version LTS, v26.14.0 au 1er décembre 2026. Remotion demande au moins Node 16 et Fewchat Node 22 ; la chaîne a tourné avec Node 24. Page du guide : [01-installer-les-outils.md](01-installer-les-outils.md).
- **Python 3.13.** Treg n'accepte que Python 3.12 ou 3.13, alors que python.org propose d'abord Python 3.15 au 1er décembre 2026 : tu installes la 3.13. Page du guide : [01-installer-les-outils.md](01-installer-les-outils.md).
- **Git pour Windows.** La documentation de Claude Code le recommande sous Windows ; sans lui, Claude passe par PowerShell. Sur macOS et Linux, il ne sert à rien. Page du guide : [01-installer-les-outils.md](01-installer-les-outils.md).

## Trouver ce qui marche

Repérer les vidéos qui percent et mesurer comment elles sont montées.

| Outil | Statut | À quoi il sert | Lien officiel | Prix | Licence | Vérifié le |
|---|---|---|---|---|---|---|
| Treg | Dans la vidéo | Lit les vidéos et les chiffres des comptes TikTok et Instagram. | [treg.to](https://treg.to) · [Code source](https://github.com/superdesigndev/treg) · [Documentation](https://treg.to/docs) | Quelques fractions de centime par lecture, sur un solde prépayé. | Apache-2.0 avec une condition en plus : interdit d'en faire un service hébergé pour d'autres sans accord écrit. | 1er décembre 2026 |
| Skill outliers | Dans la vidéo | Trouve les vidéos qui font au moins 3 fois la médiane des vues de leur propre compte. | [github.com/Melvynx/video-agent-skills](https://github.com/Melvynx/video-agent-skills) · [Copie dans ce dépôt](https://github.com/Kevin-hDev/videos-avec-claude/tree/main/skills/melvynx) | Gratuit. Les lectures Treg qu'elle lance sont payantes. | MIT. | 1er décembre 2026 |
| Skill steal | Dans la chaîne | Mesure le montage d'une vidéo : coupes par seconde, sous-titres, musique, bruitages, zooms. | [github.com/Melvynx/video-agent-skills](https://github.com/Melvynx/video-agent-skills) · [Copie dans ce dépôt](https://github.com/Kevin-hDev/videos-avec-claude/tree/main/skills/melvynx) | Gratuit. Les lectures Treg qu'elle lance sont payantes. | MIT. | 1er décembre 2026 |
| yt-dlp | Dans la chaîne | Télécharge les vidéos TikTok, Instagram ou YouTube à étudier. | [github.com/yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp) | Gratuit. | Unlicense (domaine public). | 1er décembre 2026 |
| Lemo-Opuscar | Dans la chaîne | Donne 99 styles vidéo déjà définis, avec une galerie pour les voir. | [github.com/lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) · [Galerie](https://lemomo-ai.github.io/lemo-opuscar/) · [Marche à suivre dans ce dépôt](https://github.com/Kevin-hDev/videos-avec-claude/tree/main/skills/lemo-opuscar) | Gratuit. | Fiches de style et guides : CC BY-NC 4.0 ; code : MIT ; films de démonstration : CC BY 4.0, sauf éléments de tiers (fichier `LICENSE`). | 1er décembre 2026 |

### Bon à savoir

- **Treg.** Compte gratuit, 1 $ offert une seule fois aux nouveaux comptes vérifiés, puis chaque lecture se paie sur un solde prépayé, sans abonnement, et son prix s'affiche avant l'appel. Pour relier ton compte TikTok ou Instagram, tu ajoutes `--capability read` à `treg connections connect` : sans lui, la version 0.33.0 demande le droit de publier sur TikTok et de gérer le compte Instagram. Il sait aussi déposer un fichier à une adresse publique, gratuitement. Page du guide : [02-trouver-son-style.md](02-trouver-son-style.md).
- **Skill outliers.** Elle lit les comptes par Treg, payé à la lecture, et n'annonce le prix qu'au-delà de 10 comptes : écris ta règle de dépense dans ton `CLAUDE.md`. Elle appelle `treg` par son nom seul ; si Claude ne le trouve pas, il risque de vouloir l'installer à sa façon. Elle est écrite en anglais. Page du guide : [02-trouver-son-style.md](02-trouver-son-style.md).
- **Skill steal.** Elle écrit d'habitude un style pour le moteur de `short-editing`, une autre chaîne que celle de ce guide : demande-lui les mesures seules. Elle lance une lecture Treg dès qu'elle en a lu le prix, sans attendre ton accord. Elle est écrite en anglais. Page du guide : [03-decortiquer-les-videos.md](03-decortiquer-les-videos.md).
- **yt-dlp.** Tu télécharges `yt-dlp.exe` avec le fichier `SHA2-256SUMS`, qui permet de contrôler qu'il n'a pas été modifié en route (version 2026.11.23 au 1er décembre 2026). S'il réclame un moteur JavaScript pour YouTube, la ligne `--js-runtimes node` dans un fichier `yt-dlp.conf` posé à côté de lui a suffi sur la chaîne d'origine. Page du guide : [03-decortiquer-les-videos.md](03-decortiquer-les-videos.md).
- **Lemo-Opuscar.** Ses fiches de style et ses guides sont sous licence CC BY-NC 4.0, qui interdit l'usage commercial de ces textes ; son code est sous MIT. Ce dépôt ne le recopie pas : il donne la marche à suivre pour l'installer. Page du guide : [03-decortiquer-les-videos.md](03-decortiquer-les-videos.md).

## Script et voix

Écrire le texte et fabriquer la voix off.

| Outil | Statut | À quoi il sert | Lien officiel | Prix | Licence | Vérifié le |
|---|---|---|---|---|---|---|
| ElevenLabs | Dans la vidéo | Fabrique la voix off de synthèse et clone ta voix. | [elevenlabs.io/pricing](https://elevenlabs.io/pricing) · [Serveur MCP](https://elevenlabs.io/mcp) | Free : 10 000 crédits par mois. Starter : 6 $ par mois (licence commerciale, clonage instantané). Creator : 22 $ par mois, 121 000 crédits (clonage professionnel). Pro : 99 $ par mois. | Service en ligne, conditions d'ElevenLabs. | 1er décembre 2026 |
| VoiceStudio | Dans la vidéo | Fabrique la voix off sur ton ordinateur et clone ta voix, gratuitement. | [github.com/debpalash/VoiceStudio](https://github.com/debpalash/VoiceStudio) · [Modèle VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) | Gratuit, sans compte. Offres Pro et Cloud en option. | AGPL-3.0 pour le programme ; chaque modèle de voix sous sa propre licence. | 1er décembre 2026 |
| Skill studio-script | Dans la chaîne | Écrit le script de la voix off sur des idées déjà éprouvées par les vidéos qui marchent. | [github.com/Melvynx/video-agent-skills](https://github.com/Melvynx/video-agent-skills) · [Copie dans ce dépôt](https://github.com/Kevin-hDev/videos-avec-claude/tree/main/skills/melvynx) | Gratuit. Les lectures Treg qu'elle lance sont payantes. | MIT. | 1er décembre 2026 |
| Skill anti-slop | Dans la chaîne | Repère les tics d'écriture d'IA dans un texte en français, voix off ou légende, avec un détecteur. | [github.com/Kevin-hDev/videos-avec-claude/tree/main/skills/anti-slop](https://github.com/Kevin-hDev/videos-avec-claude/tree/main/skills/anti-slop) · [Provenance et licence](https://github.com/Kevin-hDev/videos-avec-claude/blob/main/skills/anti-slop/LICENCE.md) | Gratuit. | CC BY-SA 4.0, imposée par sa source : une version modifiée reste sous cette licence. | 2 décembre 2026 |

### Bon à savoir

- **ElevenLabs.** L'offre gratuite n'a ni licence commerciale ni clonage dans sa liste : il faut au moins l'offre Starter pour les deux. Chaque génération se paie en crédits ; demande à Claude d'en annoncer le prix avant de lancer. Page du guide : [04-script-et-voix.md](04-script-et-voix.md).
- **VoiceStudio.** Chaque modèle de voix a sa propre licence : OmniVoice, celui par défaut, est non commercial selon le README ; VoxCPM2 est sous Apache-2.0. Le calcul se fait sur ton ordinateur, sans compte. Page du guide : [04-script-et-voix.md](04-script-et-voix.md).
- **Skill studio-script.** Elle propose des accroches notées, tirées de 22 formules. Elle est écrite en anglais, et sa passe `humanize` recoupe la skill anti-slop : la chaîne garde anti-slop pour chasser les tics d'écriture. Page du guide : [04-script-et-voix.md](04-script-et-voix.md).
- **Skill anti-slop.** Son détecteur demande Python 3.11 ou plus récent, et ses 34 tests se lancent depuis le dossier de la skill. Sa liste de tics est adaptée de la page « Wikipedia:Signs of AI writing », d'où sa licence. Page du guide : [04-script-et-voix.md](04-script-et-voix.md).

## Montage et image

Écrire la vidéo en code, la caler sur la voix et la rendre.

| Outil | Statut | À quoi il sert | Lien officiel | Prix | Licence | Vérifié le |
|---|---|---|---|---|---|---|
| Remotion | Dans la vidéo | Écrit le montage en code et le rend en vidéo. | [www.remotion.dev](https://www.remotion.dev) · [Prix](https://www.remotion.dev/docs/license/pricing) | Gratuit pour un particulier. Entreprise : 25 $ par mois et par poste, ou 0,01 $ par rendu avec 100 $ par mois au minimum. | Licence Remotion : le code source est lisible, mais ce n'est pas une licence libre. | 1er décembre 2026 |
| Skills Remotion | Dans la chaîne | Apprennent à Claude les bonnes pratiques de Remotion, écrites par l'éditeur. | [github.com/remotion-dev/skills](https://github.com/remotion-dev/skills) · [Marche à suivre dans ce dépôt](https://github.com/Kevin-hDev/videos-avec-claude/tree/main/skills/remotion) | Gratuit. | Aucun fichier de licence dans leur dépôt. | 1er décembre 2026 |
| Skill style-video-courte | Dans la chaîne | Donne à Claude une direction visuelle pour une vidéo courte verticale : la phrase dite sert de titre, un objet au centre, du mouvement à chaque mot. | [github.com/Kevin-hDev/videos-avec-claude/tree/main/skills/style-video-courte](https://github.com/Kevin-hDev/videos-avec-claude/tree/main/skills/style-video-courte) | Gratuit. | CC BY 4.0, comme tout ce qui a été écrit pour ce dépôt. | 2 décembre 2026 |
| whisper.cpp | Dans la chaîne | Transcrit la voix sur ton ordinateur, pour caler chaque mot des sous-titres sur son instant. | [github.com/ggml-org/whisper.cpp](https://github.com/ggml-org/whisper.cpp) · [Modèles](https://huggingface.co/ggerganov/whisper.cpp) · [Paquet @remotion/captions](https://www.remotion.dev/docs/captions/api) | Gratuit : logiciel libre sous MIT. | MIT ; modèle large-v3-turbo sous MIT. | 2 décembre 2026 |
| Chrome sans fenêtre | Dans la chaîne | Le navigateur sans fenêtre dans lequel Remotion photographie chaque image de la vidéo. | [googlechromelabs.github.io/chrome-for-testing](https://googlechromelabs.github.io/chrome-for-testing/) | Aucun prix sur la page de Google, qui donne les liens de téléchargement. | Aucune licence sur la page de Google ; la licence Apache-2.0 de son dépôt couvre l'outil de publication des versions, pas le navigateur. | 2 décembre 2026 |
| D3 | Pour aller plus loin | Calcule les graphiques de données animés, joués dans Remotion. | [d3js.org](https://d3js.org) · [Code source](https://github.com/d3/d3) | Gratuit : logiciel libre sous licence ISC. | ISC. | 2 décembre 2026 |
| Manim Community | Pour aller plus loin | Fabrique les animations explicatives et les schémas animés. | [www.manim.community](https://www.manim.community) · [Code source](https://github.com/ManimCommunity/manim) | Gratuit : logiciel libre sous MIT. | MIT. | 2 décembre 2026 |
| p5.js | Pour aller plus loin | Dessine les fonds animés et l'art génératif, image par image. | [p5js.org](https://p5js.org) · [Code source](https://github.com/processing/p5.js) | Gratuit : logiciel libre sous LGPL-2.1. | LGPL-2.1. | 2 décembre 2026 |
| three.js | Pour aller plus loin | Ajoute une 3D légère dans une composition Remotion. | [threejs.org](https://threejs.org) · [Code source](https://github.com/mrdoob/three.js) | Gratuit : logiciel libre sous MIT. | MIT. | 2 décembre 2026 |
| Blender | Pour aller plus loin | Fabrique la 3D réaliste et les effets : c'est le seul outil 3D complet de la liste. | [www.blender.org/download](https://www.blender.org/download/) · [Code source](https://github.com/blender/blender) | Gratuit : logiciel libre sous GNU GPL. | GNU GPL (fichier `COPYING` du dépôt, qui renvoie au texte de la version 2). | 2 décembre 2026 |
| Playwright | Pour aller plus loin | Filme une page web pour une démo d'écran ; sert aussi à contrôler la page de ce dépôt. | [playwright.dev](https://playwright.dev) · [Code source](https://github.com/microsoft/playwright) | Gratuit : logiciel libre sous Apache-2.0. | Apache-2.0. | 2 décembre 2026 |
| Pinokio | Pour aller plus loin | Installe en un clic des IA qui génèrent vidéos, images et voix sur ton ordinateur, comme Wan ou LTX. | [pinokio.co](https://pinokio.co/) · [Code source](https://github.com/pinokiocomputer/pinokio) | Gratuit : logiciel libre sous MIT. La page officielle n'affiche aucun tarif. | MIT. | 2 décembre 2026 |
| HyperFrames | Autre voie | Écrit toute une vidéo en code et la rend, comme Remotion. | [hyperframes.heygen.com](https://hyperframes.heygen.com) · [Code source](https://github.com/heygen-com/hyperframes) | Gratuit : le moteur, l'outil en ligne de commande et l'éditeur web. HyperFrames Studio : offre gratuite jusqu'à 20 000 crédits à l'inscription, Pro à 25 $ par mois. | Apache-2.0. | 2 décembre 2026 |
| Apache ECharts | Autre voie | Dessine des graphiques de données, avec des axes et des étiquettes prêts à l'emploi. | [echarts.apache.org](https://echarts.apache.org) · [Code source](https://github.com/apache/echarts) | Gratuit : logiciel libre sous Apache-2.0. | Apache-2.0. | 2 décembre 2026 |
| webreel | Autre voie | Filme une démo d'écran à partir d'un scénario de clics et de frappes. | [webreel.dev](https://webreel.dev) · [Code source](https://github.com/vercel-labs/webreel) | Gratuit : logiciel libre sous Apache-2.0. | Apache-2.0. | 2 décembre 2026 |

### Bon à savoir

- **Remotion.** Gratuit pour un particulier, une entreprise de 3 personnes au plus ou une association. Au-delà, il faut une licence d'entreprise. Page du guide : [05-montage.md](05-montage.md).
- **Skills Remotion.** Leur dépôt n'a aucun fichier de licence : ce dépôt-ci ne les recopie pas et donne la marche à suivre pour les installer. Elles transcrivent la voix avec `@remotion/whisper-webgpu`, qui demande une carte graphique compatible. Page du guide : [05-montage.md](05-montage.md).
- **Skill style-video-courte.** Écrite d'après le style de la vidéo qui mène à ce dépôt ; elle n'a pas été essayée telle quelle sur d'autres projets. Le style que tu valides à l'étape 3 passe avant ses choix par défaut. Page du guide : [05-montage.md](05-montage.md).
- **whisper.cpp.** Les exécutables pour Windows ne sont publiés qu'avec les étiquettes « bNNNN » (b5907 le 20 novembre 2026), et le modèle large-v3-turbo (1,5 Gio) se télécharge à part. Comme il se trompe sur quelques mots, la chaîne affiche son propre texte posé sur ses instants, découpé en pages par le paquet `@remotion/captions`, sous MIT. Page du guide : [05-montage.md](05-montage.md).
- **Chrome sans fenêtre.** Remotion le télécharge seul au premier rendu : tu n'as rien à installer. Google publie ses versions dans la liste Chrome for Testing, en version Stable 158.0.8127.91 le 2 décembre 2026. Page du guide : [05-montage.md](05-montage.md).
- **D3.** Il ne fait que le calcul : le mouvement s'écrit dans ton code, image par image. À notre essai du 27 novembre 2026, les barres d'une course de barres ont glissé d'une place à l'autre, mais quand trois barres se croisaient, leurs noms se superposaient pendant 2 à 3 images. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **Manim Community.** Il rend sans fenêtre, en 1080p ou en 4K à 60 images par seconde, avec un fond transparent. À notre essai du 28 novembre 2026, 16 s de schéma se sont rendues en 37 s, identiques au pixel près d'un rendu à l'autre ; sous Windows, il a pris les polices installées dans le système. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **p5.js.** La version 2 dessine en différé : Remotion doit attendre la fin de chaque dessin (`delayRender`, puis `continueRender`), sinon il photographie une image à moitié faite. Elle contacte Internet à son chargement pour traduire ses messages d'aide. À notre essai du 28 novembre 2026, la même image rendue deux fois a donné le même fichier. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **three.js.** Le style 99 de Lemo-Opuscar, « Blob Simulation », est écrit pour lui. À notre essai du 30 novembre 2026, il a rendu une image 1080 × 1920 en 0,1 s environ, avec l'option `--gl=angle` au rendu. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **Blender.** À notre essai du 28 novembre 2026 sous Windows, une scène de 3 secondes en 1080 × 1920 s'est rendue avec le moteur Cycles en 1 s par image à 16 échantillons, sans différence visible avec 128. Le moteur EEVEE va plus vite, mais un verre y sort opaque tant que son matériau n'a pas l'option `use_raytrace_refraction`. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **Playwright.** Il filme la page à sa taille en pixels CSS : une vidéo 1080 × 1920 demande une fenêtre de 1080 px et un zoom sur le contenu, ce qui marche sur une page que tu écris, pas sur un vrai site. À notre essai du 28 novembre 2026 sous Windows, la version 1.65.1 a filmé à 60 images par seconde régulières, avec un curseur animé, en WebM. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **Pinokio.** Pinokio ne génère rien lui-même : il installe et lance les applications de son catalogue, dont 42 de génération de vidéo le 2 décembre 2026. Sa skill les pilote par la commande `pterm`. Il n'a encore servi dans aucune vidéo de cette chaîne. À notre installation, le 27 novembre 2026, l'application a copié sa skill dans `~/.claude/skills/`, où Claude Code la charge dans tous les projets. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **HyperFrames.** Son outil en ligne de commande demande Node.js 22.19 ou plus récent, et FFmpeg. La version 0.9.104, essayée le 27 novembre 2026, envoyait des statistiques d'usage par défaut à HeyGen, son éditeur. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **Apache ECharts.** Il reste utilisable pour un graphique dont l'ordre ne change pas. Sa page officielle invite à citer un article quand il sert dans un projet, un produit ou une publication. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **webreel.** Il télécharge Chrome et ffmpeg dans `~/.webreel` à sa première utilisation, sauf si tu lui donnes leurs chemins. Aucune version n'est sortie depuis la 0.1.4, du 2 mars 2026. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).

### Les autres voies, et pourquoi on se sert d'autre chose

- **HyperFrames.** À notre essai du 27 novembre 2026 sous Windows, la version 0.9.104 a rendu le même clip de 10 secondes que Remotion en 17,6 à 21,4 s, contre 13,4 à 13,8 s, et ne capture qu'en JPEG pour une vidéo MP4. Elle vérifie seule les zones cachées par TikTok et Instagram, ce que Remotion ne fait pas. On monte avec Remotion.
- **Apache ECharts.** À notre essai du 27 novembre 2026 sous Windows, la version 6.1.0 jouée dans Remotion a fait sauter les barres d'une course de barres d'une ligne entière d'une image à l'autre, 58 fois en 10 secondes : ses animations suivent sa propre horloge, que Remotion ne suit pas. On dessine ces graphiques avec D3.
- **webreel.** À notre essai du 28 novembre 2026 sous Windows, la version 0.1.4 n'a enregistré aucune image avec Chrome 158 : un réglage qu'il impose au navigateur bloque la capture (ticket 8 de son dépôt, ouvert depuis mars 2026). On filme avec Playwright.

## Musique et bruitages

Composer la musique et fabriquer les bruitages par code.

| Outil | Statut | À quoi il sert | Lien officiel | Prix | Licence | Vérifié le |
|---|---|---|---|---|---|---|
| mido | Dans la chaîne | Écrit en Python les notes de la musique, que FluidSynth joue ensuite. | [github.com/mido/mido](https://github.com/mido/mido) · [Paquet PyPI](https://pypi.org/project/mido/) | Gratuit : logiciel libre sous MIT. | MIT. | 2 décembre 2026 |
| FluidSynth | Dans la chaîne | Joue une musique écrite en code avec une banque de sons. | [github.com/FluidSynth/fluidsynth](https://github.com/FluidSynth/fluidsynth) | Gratuit. | LGPL-2.1. | 1er décembre 2026 |
| MuseScore General | Dans la chaîne | La banque de sons (les instruments) que joue FluidSynth. | [ftp.osuosl.org/pub/musescore/soundfont/MuseScore\_General](https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/) | Gratuit. | MIT, d'après son fichier `MuseScore_General_License.md`, avec les mentions d'auteurs à garder. | 1er décembre 2026 |
| earshot | Dans la chaîne | Fabrique des bruitages à partir d'une phrase en anglais, et décrit un son pour Claude. | [github.com/Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) | Gratuit. Les sons fabriqués sont libres de tout usage, commercial compris, sans mention, d'après son README. | MIT pour le code. | 1er décembre 2026 |
| DawDreamer | Autre voie | Pilote depuis Python un synthétiseur comme Surge XT, pour rendre une musique. | [github.com/DBraun/DawDreamer](https://github.com/DBraun/DawDreamer) · [Paquet PyPI](https://pypi.org/project/dawdreamer/) | Gratuit : logiciel libre sous GPL-3.0. | GPL-3.0. | 2 décembre 2026 |
| Surge XT | Autre voie | Synthétiseur libre aux quelque 3 000 sons, modifiables par code. | [surge-synthesizer.github.io](https://surge-synthesizer.github.io/) · [Code source](https://github.com/surge-synthesizer/surge) · [Versions](https://github.com/surge-synthesizer/releases-xt/releases) | Gratuit : logiciel libre sous GPL-3.0. | GPL-3.0 pour le synthé ; licence des sons fournis non trouvée. | 2 décembre 2026 |
| jsfxr | Autre voie | Fabrique des bruitages rétro de jeu vidéo, réglés par curseurs. | [github.com/chr15m/jsfxr](https://github.com/chr15m/jsfxr) · [Paquet npm](https://www.npmjs.com/package/jsfxr) | Gratuit : domaine public. | Unlicense (domaine public). | 2 décembre 2026 |

### Bon à savoir

- **mido.** Claude choisit les instruments par leur nom General MIDI, qui dit leur son : il n'a pas besoin de les entendre. Dernière version : 1.3.3, du 25 octobre 2024. Page du guide : [05-montage.md](05-montage.md).
- **FluidSynth.** À notre essai du 27 novembre 2026, il a marché du premier coup, mais ses pistes sortaient faibles, de −54 à −36 LUFS (l'unité du volume perçu) : chaque piste se remonte. Pour atteindre −14 LUFS sans saturer, il faut ensuite un limiteur, qui écrête les pointes. Page du guide : [05-montage.md](05-montage.md).
- **MuseScore General.** Ses instruments suivent la liste General MIDI : « Finger Bass » est une basse jouée aux doigts. Sa licence demande de garder les mentions d'auteurs. Page du guide : [05-montage.md](05-montage.md).
- **earshot.** Il s'installe depuis GitHub : le paquet `earshot` de PyPI est un autre projet. Sa commande `listen` fait tourner deux modèles d'écoute (1,1 Go) ; à notre essai du 27 novembre 2026, elle a servi à trier des sons avant l'écoute, pas à les juger. Page du guide : [05-montage.md](05-montage.md).
- **DawDreamer.** Il reste en second choix pour un son électronique précis, choisi à l'écoute dans une liste de sons de Surge XT. Dernière version : 0.9.0, du 12 août 2026. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **Surge XT.** Son dépôt précise que ses versions au format VST2, un format de module pour logiciels de musique, ne peuvent pas être redistribuées. La licence des sons fournis n'est écrite ni dans leurs fichiers ni sur les pages officielles lues. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).
- **jsfxr.** Il se règle par une vingtaine de curseurs chiffrés, et ses modèles tout faits sont tirés au hasard. Page du guide : [08-aller-plus-loin.md](08-aller-plus-loin.md).

### Les autres voies, et pourquoi on se sert d'autre chose

- **DawDreamer.** À notre essai du 27 novembre 2026 sous Windows, la version 0.9.0 a refusé de charger un son de Surge XT par sa commande prévue, et annonçait au synthé un tempo de 120 tant qu'on ne lui en donnait pas d'autre : avec Surge XT, il a fallu trois contournements. On compose avec mido et FluidSynth.
- **Surge XT.** À notre essai du 27 novembre 2026 sous Windows, la version 1.3.4, pilotée par DawDreamer, avalait les notes de la première demi-seconde après un chargement, et ses six sons ont été choisis sur leur nom, sans les entendre ; à l'écoute, la version jouée par FluidSynth a été gardée. On compose avec mido et FluidSynth.
- **jsfxr.** À notre essai du 27 novembre 2026 sous Windows, la version 1.4.1 a fabriqué un souffle, un pop et un impact réglés à la main ; à l'écoute, ceux d'earshot ont été gardés. On fabrique les bruitages avec earshot.

## Publier et envoyer le lien

Programmer la vidéo, puis envoyer le lien à ceux qui commentent.

| Outil | Statut | À quoi il sert | Lien officiel | Prix | Licence | Vérifié le |
|---|---|---|---|---|---|---|
| Metricool | Dans la vidéo | Programme les publications Instagram et TikTok, branché sur Claude Code. | [metricool.com/pricing](https://metricool.com/pricing/) · [Brancher Metricool sur Claude](https://help.metricool.com/how-to-connect-metricools-mcp-with-claude-0l84v) | Offre gratuite : 1 marque, 20 publications programmées par mois, tous les réseaux sauf LinkedIn et Twitter, « Metricool MCP » compris. Starter : dès 16 € par mois hors taxes à l'année, 20 € au mois. | Service en ligne, conditions de Metricool. | 1er décembre 2026 |
| Fewchat | Dans la chaîne | Envoie un lien en message privé Instagram à chaque personne qui commente un mot-clé. | [github.com/jasonc00person/fewchat](https://github.com/jasonc00person/fewchat) · [Règles de Meta sur les réponses privées](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/messaging-api/private-replies) · [Prix de Cloudflare Workers](https://www.cloudflare.com/plans/developer-platform/) | Le logiciel est gratuit ; le faire tourner coûte 5 $ par mois, la formule Workers Paid de Cloudflare. Réponses par IA en option : quelques centimes par conversation, payés à Anthropic. | MIT. | 2 décembre 2026 |
| Cloudflare Workers | Dans la chaîne | Héberge Fewchat : le programme tourne sur les serveurs de Cloudflare, pas sur ton ordinateur. | [www.cloudflare.com/plans/developer-platform](https://www.cloudflare.com/plans/developer-platform/) · [Documentation des prix](https://developers.cloudflare.com/workers/platform/pricing/) | Workers Free : 100 000 requêtes par jour, 10 ms de calcul par requête. Workers Paid : à partir de 5 $ par mois, 10 millions de requêtes par mois comprises, puis 0,30 $ par million. | Service en ligne, conditions de Cloudflare. | 2 décembre 2026 |
| GitHub Pages | Dans la chaîne | Met en ligne une page web tirée d'un dépôt GitHub : c'est lui qui sert la page de ce dépôt. | [docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages) · [Offres de GitHub](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) | Compris dans le compte gratuit pour un dépôt public. Dans un dépôt privé, il faut GitHub Pro ou Team, dont le prix n'a pas été relevé. | Service en ligne, conditions de GitHub. | 2 décembre 2026 |
| ManyChat | Autre voie | Envoie un lien en message privé à qui commente un mot-clé, depuis un service en ligne. | [manychat.com/pricing](https://manychat.com/pricing) · [Automatisation TikTok (blog)](https://manychat.com/blog/tiktok-automation-its-here-and-its-about-to-change-everything/) | Free : 25 contacts actifs par mois, 2 canaux, 4 déclencheurs actifs. À l'année : Essential 14 $ par mois (168 $), Pro 29 $ (348 $), Business 69 $ (828 $), Advanced 139 $ (1 668 $) ; la page affiche aussi un prix barré plus élevé pour chacun. | Service en ligne, conditions de ManyChat. | 2 décembre 2026 |

### Bon à savoir

- **Metricool.** Il prend la vidéo par une adresse web publique, pas par un fichier de ton ordinateur. Sur la chaîne d'origine, Metricool a refusé la publication TikTok tant qu'elle n'avait pas de titre. Page du guide : [06-publier.md](06-publier.md).
- **Fewchat.** Il tourne sur ton propre compte Cloudflare, avec une application que tu enregistres toi-même chez Meta, et demande un compte Instagram professionnel relié à une Page Facebook. Il ne couvre pas TikTok, et son dépôt, créé le 24 novembre 2026, n'a qu'un auteur. Meta n'autorise qu'un message par personne qui commente, envoyé dans les 7 jours. Page du guide : [07-envoyer-le-lien.md](07-envoyer-le-lien.md).
- **Cloudflare Workers.** Fewchat demande la formule payante : la formule gratuite arrête chaque exécution après 10 millisecondes de calcul, d'après le README de Fewchat. Les limites gratuites repartent à zéro chaque jour à 0 h UTC. Page du guide : [07-envoyer-le-lien.md](07-envoyer-le-lien.md).
- **GitHub Pages.** Avec le compte gratuit, il publie depuis un dépôt public. Pour une page privée, il faut un compte d'organisation sous GitHub Enterprise Cloud ; chaque dépôt a droit à un site de projet. Page du guide : [07-envoyer-le-lien.md](07-envoyer-le-lien.md).
- **ManyChat.** Un contact actif est une personne avec qui tu échanges dans le mois, et le forfait gratuit ne demande pas de carte bancaire. L'automatisation TikTok n'est pas proposée dans l'Union européenne, au Royaume-Uni ni en Suisse, d'après le blog de ManyChat (octobre 2026). Page du guide : [07-envoyer-le-lien.md](07-envoyer-le-lien.md).

### Les autres voies, et pourquoi on se sert d'autre chose

- **ManyChat.** Mis en service le 1er décembre 2026 pour envoyer le lien d'une vidéo : c'est la voie la plus simple à mettre en route, limitée à 25 contacts actifs par mois en gratuit. On l'a remplacé le soir même par Fewchat, sans plafond de personnes, pour 5 $ par mois chez Cloudflare.

## Polices et logos

Les polices et les collections de logos de la vidéo et de cette page.

| Outil | Statut | À quoi il sert | Lien officiel | Prix | Licence | Vérifié le |
|---|---|---|---|---|---|---|
| Anton | Dans la chaîne | Police des mots qui cognent et des chiffres d'étape de la vidéo, en capitales. | [github.com/google/fonts/tree/main/ofl/anton](https://github.com/google/fonts/tree/main/ofl/anton) · [Licence](https://raw.githubusercontent.com/google/fonts/main/ofl/anton/OFL.txt) | Gratuit : la licence OFL permet de l'utiliser, de la modifier et de la redistribuer, pas de la vendre seule. | SIL Open Font License 1.1. | 2 décembre 2026 |
| Instrument Serif | Dans la chaîne | Police des mots posés du titre, en capitales, et du mot fort, en italique. | [github.com/Instrument/instrument-serif](https://github.com/Instrument/instrument-serif) · [Licence](https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentserif/OFL.txt) | Gratuit (licence OFL). | SIL Open Font License 1.1. | 2 décembre 2026 |
| JetBrains Mono | Dans la chaîne | Police des détails : compteurs, commandes, mentions. | [github.com/JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono) · [Licence](https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/OFL.txt) | Gratuit (licence OFL). | SIL Open Font License 1.1. | 2 décembre 2026 |
| Simple Icons | Dans la chaîne | La collection de logos de marques de la vidéo et de la page de ce dépôt. | [github.com/simple-icons/simple-icons](https://github.com/simple-icons/simple-icons) · [Site](https://simpleicons.org) | Gratuit (licence CC0). | CC0 1.0 pour le projet ; les marques des logos ne sont pas couvertes d'office. | 2 décembre 2026 |
| Lobe Icons | Pour aller plus loin | Une seconde collection de logos, pour une marque absente de Simple Icons. | [github.com/lobehub/lobe-icons](https://github.com/lobehub/lobe-icons) | Gratuit : logiciel libre sous MIT. | MIT. | 2 décembre 2026 |

### Bon à savoir

- **Anton.** Elle n'existe qu'en graisse normale : ne lui demande pas de gras, le navigateur le simulerait. Page du guide : [05-montage.md](05-montage.md).
- **Instrument Serif.** Elle n'existe qu'en graisse normale, en romain et en italique. Ses deux fichiers sont recopiés dans le dossier `docs/polices/` de ce dépôt, avec leur licence. Page du guide : [05-montage.md](05-montage.md).
- **JetBrains Mono.** C'est la seule des trois polices de la vidéo à exister en plusieurs graisses. Page du guide : [05-montage.md](05-montage.md).
- **Simple Icons.** Le projet est sous CC0, mais son avertissement précise que toutes les icônes ne le sont pas forcément, et demande d'obtenir les autorisations et de suivre la charte graphique de chaque marque. Les logos de ce dépôt viennent de sa version 16.38.1. Page du guide : [05-montage.md](05-montage.md).
- **Lobe Icons.** La chaîne y a pris le logo de Codex (version 1.107.0), un dessin refait par la collection et non fourni par OpenAI. Page du guide : [05-montage.md](05-montage.md).

## Ce que tu peux faire sans payer

Sur les 46 outils de cette page :

- **Gratuit** : 38 outils.
- **Gratuit limité** : 5 outils, ElevenLabs, Remotion, Metricool, Cloudflare Workers et ManyChat.
- **À l'usage** : 1 outil, Treg.
- **Payant** : 2 outils, Claude Code et Fewchat.

Pour refaire la vidéo, avec les outils de statut « Dans la vidéo » et « Dans la chaîne » (31 outils), 3 outils se paient :

- **Claude Code** (Payant). Pro : 20 $ par mois, ou 17 $ par mois payé à l'année. Max : 100 $ par mois. Ultra : 200 $ par mois.
- **Treg** (À l'usage). Quelques fractions de centime par lecture, sur un solde prépayé.
- **Fewchat** (Payant). Le logiciel est gratuit ; le faire tourner coûte 5 $ par mois, la formule Workers Paid de Cloudflare. Réponses par IA en option : quelques centimes par conversation, payés à Anthropic.

Les 28 autres ont une voie gratuite. Dans cette chaîne, 4 outils sont au tarif « Gratuit limité » : ElevenLabs, Remotion, Metricool et Cloudflare Workers. Leur colonne « Prix » dit où s'arrête l'offre gratuite.
