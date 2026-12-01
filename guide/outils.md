# Tous les outils

Chaque lien a été ouvert, chaque prix lu sur la page officielle et chaque licence lue dans le fichier de licence de la source, le **1er décembre 2026**. Les prix changent : la page officielle fait foi. Les prix en dollars sont ceux affichés par la page ; selon ton pays, ils peuvent s'afficher autrement.

## Les outils de la chaîne

| Outil | À quoi il sert ici | Lien officiel | Gratuit ou payant (au 1er décembre 2026) | Licence |
|---|---|---|---|---|
| Claude Code | Il fait tout : recherche, analyse, script, montage, publication | https://code.claude.com/docs/en/setup | **Payant.** Il faut un abonnement Pro, Max, Ultra, Team, Enterprise ou un compte Console ; l'offre gratuite ne le comprend pas. Pro : 20 $ par mois, ou 17 $ par mois payé à l'année (200 $). Max : 100 $ par mois. Ultra : 200 $ par mois (https://claude.com/pricing) | Logiciel d'Anthropic, conditions commerciales d'Anthropic (pas une licence libre) |
| Git pour Windows | Donne à Claude Code l'outil Git Bash sous Windows | https://git-scm.com/downloads/win | Gratuit | GPL-2.0 (fichier `COPYING` de Git) |
| Node.js | Fait tourner Remotion | https://nodejs.org/en/download | Gratuit | Licence de Node.js, de type MIT (fichier `LICENSE`) |
| Python 3.13 | Fait tourner Treg et le détecteur anti-slop | https://www.python.org/downloads/ | Gratuit | PSF License (fichier `LICENSE` de CPython) |
| ffmpeg | Découpe, mesure et convertit vidéos et sons | https://ffmpeg.org/download.html (Windows : https://www.gyan.dev/ffmpeg/builds/) | Gratuit | LGPL 2.1 ou plus récente pour FFmpeg ; les compilations de gyan.dev sont sous GPLv3 |
| yt-dlp | Télécharge les vidéos à étudier | https://github.com/yt-dlp/yt-dlp | Gratuit | Unlicense (domaine public) |
| Treg | Lit les vidéos et les chiffres des comptes TikTok et Instagram ; héberge un fichier à une adresse publique | https://treg.to | **Paiement à l'appel.** Compte gratuit, 1 $ offert une seule fois aux nouveaux comptes vérifiés, puis chaque appel se paie sur un solde prépayé, quelques fractions de centime l'appel, sans abonnement ; le prix s'affiche avant l'appel. `treg host` est gratuit (documentation de Treg) | Apache-2.0 avec des conditions en plus : interdit d'en faire un service hébergé pour d'autres sans accord écrit (fichier `LICENSE`, https://github.com/superdesigndev/treg) |
| Skills `outliers`, `steal`, `studio-script` | Trouver les vidéos qui marchent, mesurer un montage, écrire un script | https://github.com/Melvynx/video-agent-skills | Gratuit (les lectures Treg qu'elles lancent sont payantes) | MIT |
| ElevenLabs | Voix off de synthèse, clonage de ta voix | https://elevenlabs.io/pricing | **Gratuit limité, puis payant.** Free : 10 000 crédits par mois, sans licence commerciale ni clonage dans sa liste. Starter : 6 $ par mois (licence commerciale, clonage instantané). Creator : 22 $ par mois, 121 000 crédits (clonage professionnel). Pro : 99 $ par mois | Service en ligne, conditions d'ElevenLabs |
| VoiceStudio | Voix off gratuite, calculée sur ton ordinateur, clonage de ta voix | https://github.com/debpalash/VoiceStudio | **Gratuit**, sans compte ; offres Pro et Cloud en option | AGPL-3.0 pour le programme. Chaque modèle de voix a sa propre licence : OmniVoice (par défaut) non commercial selon le README ; VoxCPM2 Apache-2.0 (fiche Hugging Face) |
| Remotion | Écrit le montage en code et le rend en vidéo | https://www.remotion.dev | **Gratuit** pour un particulier, une entreprise de 3 personnes au plus ou une association. Sinon licence d'entreprise : 25 $ par mois et par poste (« Remotion for Creators ») ou 0,01 $ par rendu avec 100 $ par mois minimum (« Remotion for Automators ») (https://www.remotion.dev/docs/license/pricing) | Licence Remotion : le code source est lisible, mais ce n'est pas une licence libre (fichier `LICENSE.md` de https://github.com/remotion-dev/remotion) |
| Skills Remotion | Les bonnes pratiques de Remotion pour Claude | https://github.com/remotion-dev/skills | Gratuit | Aucun fichier de licence dans le dépôt : pas recopiées ici, voir [../skills/remotion/](../skills/remotion/README.md) |
| Metricool | Programme les publications Instagram et TikTok, branché sur Claude Code | https://metricool.com/pricing/ | **Gratuit limité.** Offre gratuite : 1 marque, 20 publications programmées par mois, réseaux sauf LinkedIn et Twitter, « Metricool MCP » compris. Starter : dès 16 € par mois hors taxes à l'année, 20 € au mois | Service en ligne, conditions de Metricool |
| Lemo-Opuscar | 99 styles vidéo déjà définis, avec une galerie | https://github.com/lemomo-ai/lemo-opuscar (galerie : https://lemomo-ai.github.io/lemo-opuscar/) | Gratuit | Fiches de style et guides : CC BY-NC 4.0 ; code : MIT ; films de démonstration : CC BY 4.0, sauf éléments de tiers (fichier `LICENSE`) |

## Pour aller plus loin : la musique et les bruitages

| Outil | À quoi il sert ici | Lien officiel | Gratuit ou payant (au 1er décembre 2026) | Licence |
|---|---|---|---|---|
| FluidSynth | Joue une musique écrite en code avec une banque de sons | https://github.com/FluidSynth/fluidsynth | Gratuit | LGPL-2.1 |
| MuseScore General | La banque de sons (instruments) que joue FluidSynth | https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/ | Gratuit | MIT, d'après son fichier `MuseScore_General_License.md`, avec les mentions d'auteurs à garder |
| earshot | Fabrique des bruitages à partir d'une phrase en anglais | https://github.com/Leonxlnx/earshot | Gratuit ; les sons fabriqués sont libres de tout usage, commercial compris, sans mention, d'après son README | MIT pour le code |

## Ce que tu peux faire sans payer

Seul Claude Code demande un abonnement. Tout le reste a une voie gratuite : ta propre voix ou VoiceStudio au lieu d'ElevenLabs, l'offre gratuite de Metricool, Remotion pour un particulier. Treg demande un petit solde dès que le dollar offert est dépensé.
