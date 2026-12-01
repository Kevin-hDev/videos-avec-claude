# Licences et provenance

## La licence de ce dépôt

| Partie | Licence |
|---|---|
| Ce qui a été écrit pour ce dépôt : le `README.md`, le dossier `guide/`, la page du dossier `docs/` (hors police), la skill `skills/style-video-courte/` et les fiches `README.md` du dossier `skills/` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr) : tu peux copier, modifier et redistribuer, y compris pour un usage commercial, en citant ce dépôt comme source |
| La skill `skills/anti-slop/` | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr), imposée par sa source (voir plus bas) : même chose, et toute version modifiée reste sous cette licence |
| Les skills `skills/melvynx/` | MIT, celle de leur auteur : [skills/melvynx/LICENSE](skills/melvynx/LICENSE) |
| La police `docs/polices/` | SIL Open Font License 1.1 : [docs/polices/OFL-InstrumentSerif.txt](docs/polices/OFL-InstrumentSerif.txt) |

## Les éléments repris d'ailleurs

Une ligne par élément tiers recopié, adapté ou cité dans ce dépôt. Chaque licence a été lue dans le fichier de licence de la source le **1er décembre 2026** ; pour un service en ligne sans fichier de licence, la colonne le dit.

### Éléments recopiés ou adaptés

| Élément | Source et version lue | Licence lue | Ce qui en a été fait |
|---|---|---|---|
| Liste des tics de la skill `anti-slop` (`skills/anti-slop/references/tics.md`, `scripts/motifs.toml`) | Page « Wikipedia:Signs of AI writing », https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing, révision 1388199657 du 27 novembre 2026, contributeurs de Wikipédia | CC BY-SA 4.0 (licence du texte de Wikipédia) | **Adapté** : transposé en français, exemples inventés, ajouts. Toute la skill est distribuée sous CC BY-SA 4.0 ; attribution et changements dans [skills/anti-slop/LICENCE.md](skills/anti-slop/LICENCE.md) |
| Police Instrument Serif, `docs/polices/InstrumentSerif-Regular.ttf` et `InstrumentSerif-Italic.ttf` | Dépôt https://github.com/google/fonts, dossier `ofl/instrumentserif` (dernier changement : commit `0b58fb3` du 3 mars 2026) ; fichiers identiques octet pour octet à ceux du dépôt ; projet d'origine https://github.com/Instrument/instrument-serif | SIL Open Font License 1.1 (fichier `OFL.txt` du dossier) | **Recopié** tel quel, avec sa licence à côté : [docs/polices/OFL-InstrumentSerif.txt](docs/polices/OFL-InstrumentSerif.txt) |
| Skills `outliers`, `steal`, `studio-script` | https://github.com/Melvynx/video-agent-skills, commit `a14ea2d` du 30 novembre 2026 (relecture complète faite sur `cb1d8d7` du 28 novembre 2026 ; aucun fichier de ces trois skills n'a changé entre les deux) | MIT (fichier `LICENSE`, Melvyn Malherbe) | **Recopiées telles quelles**, avec leur licence : [skills/melvynx/](skills/melvynx/README.md). La commande de planche de l'étape 3 s'inspire de celle de `steal` |
| Logos des cartes d'outils de la page (`docs/index.html`) | Claude, FFmpeg, ElevenLabs : collection Simple Icons 16.38.1 (https://simpleicons.org) ; Remotion : `logo.svg` du dépôt https://github.com/remotion-dev/brand ; Treg : `favicon.svg` de https://treg.to ; VoiceStudio : `docs/logo.svg` du dépôt https://github.com/debpalash/VoiceStudio ; Metricool : icône du site https://metricool.com | Simple Icons : dessins sous CC0 ; les autres : logos de marques, sans licence sur le dessin | **Adaptés** : remis en un seul tracé d'une couleur (Metricool redessiné d'après son icône), utilisés seulement pour désigner chaque outil. Les marques restent à leurs propriétaires |

### Éléments cités, sans copie

| Élément | Source et version lue | Licence lue | Ce qui en a été fait |
|---|---|---|---|
| Skills Remotion | https://github.com/remotion-dev/skills, commit `10b5cd0` du 30 novembre 2026 (skills 4.0.548) | Aucun fichier de licence dans ce dépôt ; la licence de Remotion (`LICENSE.md` de https://github.com/remotion-dev/remotion) permet d'utiliser et de modifier, pas de redistribuer | **Lien seul**, avec la marche à suivre pour les installer : [skills/remotion/](skills/remotion/README.md) |
| Les autres skills de `video-agent-skills` (`insta-audit`, `short-editing`…) | https://github.com/Melvynx/video-agent-skills, commit `a14ea2d` du 30 novembre 2026 | MIT (fichier `LICENSE`, Melvyn Malherbe) | Lien seul |
| Lemo-Opuscar et ses 99 styles | https://github.com/lemomo-ai/lemo-opuscar, commit `439b98a` du 26 novembre 2026 | Fiches de style et guides : CC BY-NC 4.0 ; code : MIT ; films de démonstration : CC BY 4.0 (fichier `LICENSE` et dossier `LICENSES/`) | **Lien seul**, avec la marche à suivre : [skills/lemo-opuscar/](skills/lemo-opuscar/README.md) |
| Claude Code | https://code.claude.com/docs/en/setup ; dépôt https://github.com/anthropics/claude-code | « © Anthropic PBC. All rights reserved », conditions commerciales d'Anthropic (fichier `LICENSE.md`) | Lien seul |
| Git | https://git-scm.com/downloads/win ; dépôt https://github.com/git/git | GPL-2.0 (fichier `COPYING`) | Lien seul |
| Node.js | https://nodejs.org/en/download, version LTS v26.14.0 | Licence de Node.js, texte MIT (fichier `LICENSE` de https://github.com/nodejs/node) | Lien seul |
| Python | https://www.python.org/downloads/, Python 3.13.17 pour Windows | PSF License (fichier `LICENSE` de https://github.com/python/cpython) | Lien seul |
| ffmpeg | https://ffmpeg.org/download.html, version 9.1 ; compilations Windows https://www.gyan.dev/ffmpeg/builds/ | LGPL 2.1 ou plus récente, GPL si compilé avec ses parties GPL (fichier `LICENSE.md` de https://github.com/FFmpeg/FFmpeg) ; compilations de gyan.dev sous GPLv3 (leur page) | Lien seul |
| yt-dlp | https://github.com/yt-dlp/yt-dlp, version 2026.11.23 | Unlicense (fichier `LICENSE`) | Lien seul |
| Treg (`tools-registry`) | https://treg.to ; https://github.com/superdesigndev/treg ; version 0.33.0 sur PyPI | Apache-2.0 avec conditions additionnelles (fichier `LICENSE`) | Lien seul ; le guide cite sa documentation (`USAGE.md`) |
| ElevenLabs | https://elevenlabs.io/pricing ; https://elevenlabs.io/mcp | Service en ligne, sans fichier de licence ; conditions du service | Lien seul |
| VoiceStudio | https://github.com/debpalash/VoiceStudio, version 0.5.8 | AGPL-3.0 (fichier `LICENSE`) ; modèles sous leur propre licence | Lien seul ; le guide cite son README et `docs/mcp.md` |
| VoxCPM2 (modèle de voix) | https://huggingface.co/openbmb/VoxCPM2 | Apache-2.0 (fiche du modèle) | Cité |
| Remotion | https://www.remotion.dev ; https://github.com/remotion-dev/remotion | Licence Remotion (fichier `LICENSE.md`) | Lien seul ; le guide cite sa documentation |
| Metricool | https://metricool.com/pricing/ ; https://help.metricool.com/how-to-connect-metricools-mcp-with-claude-0l84v | Service en ligne, sans fichier de licence ; conditions du service | Lien seul |
| FluidSynth | https://github.com/FluidSynth/fluidsynth, version 2.6.3 | LGPL-2.1 (fichier `LICENSE`) | Lien seul |
| MuseScore General | https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/, version 0.2 | MIT (fichier `MuseScore_General_License.md`) | Lien seul |
| earshot | https://github.com/Leonxlnx/earshot, version 1.0.0 | MIT pour le code ; sons fabriqués libres de tout usage selon le README | Lien seul |

## Ce que ce dépôt a écrit lui-même

Le guide (`guide/`), la page web (`docs/index.html`, `docs/style.css`) et la skill `style-video-courte` ont été écrits pour ce dépôt, avec Claude Code. Leur licence est celle du tableau du début : CC BY 4.0.

## Marques

Les noms Claude, Claude Code, Anthropic, Remotion, ElevenLabs, Metricool, TikTok, Instagram et les autres restent la propriété de leurs détenteurs. Ce dépôt n'est affilié à aucun d'eux. Les logos de la page ne servent qu'à désigner chaque outil.
