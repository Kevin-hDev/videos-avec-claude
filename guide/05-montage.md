# Étape 5 : lancer Claude sur le montage

Une fois la voix validée, Claude écrit tout le montage en code avec Remotion : les animations, le texte, la musique, les bruitages. Toi, tu regardes, tu corriges, tu valides.

Remotion décrit chaque image de la vidéo en code (React), puis l'enregistre en fichier vidéo. Il est gratuit pour un particulier, une entreprise de 3 personnes au plus ou une association (licence et prix dans [outils.md](outils.md)).

## Ce qu'il te faut

- Node.js, ffmpeg ([étape 1](01-installer-les-outils.md)) ;
- les skills Remotion ([skills/remotion/](../skills/remotion/README.md)) et `style-video-courte` ;
- ton style écrit dans `style/STYLE.md` ([étape 3](03-decortiquer-les-videos.md)) ;
- ta voix dans `voix/` ([étape 4](04-script-et-voix.md)) ;
- une carte graphique compatible, ou whisper.cpp et son modèle, pour caler l'image sur la voix (partie 2) ;
- Python, mido, FluidSynth, la banque de sons MuseScore General et earshot, si la musique et les bruitages sont écrits en code (partie 4).

Sur macOS, Remotion demande macOS 15 ou plus récent ; sur Linux, glibc 2.35 ou plus récent (documentation de Remotion, lue le 1er décembre 2026).

## 1. Crée le projet Remotion

Commande de la documentation de Remotion, dans ton dossier de projet :

```powershell
npx create-video@latest --yes --blank film
cd film
```

Si les skills Remotion ne sont pas encore installées, la documentation propose ensuite `npx remotion skills add` (ou la copie à la main décrite dans [skills/remotion/](../skills/remotion/README.md)).

Tu peux aussi laisser faire Claude :

> /remotion-best-practices Crée un projet Remotion vierge dans le dossier film, pour une vidéo verticale de 1080 × 1920 à 30 images par seconde.

**Vérifier.** Dans le dossier `film`, `npm run dev` ouvre Remotion Studio dans ton navigateur, où tu vois la vidéo image par image.

Au premier rendu, Remotion télécharge de lui-même un Chrome sans fenêtre (Chrome Headless Shell), qui photographie chaque image de la vidéo. Sur le PC de la chaîne, il occupe 303 Mo.

## 2. Cale l'image sur la voix

Pour accrocher chaque mouvement à un mot, Claude a besoin de l'instant où la voix dit chaque mot. C'est le calage. Les mêmes instants servent aux sous-titres. Tu as deux voies.

### Première voie : celle que recommande la skill Remotion

La skill Remotion transcrit la voix avec le paquet `@remotion/whisper-webgpu`. Il fait tourner Whisper, un modèle de reconnaissance de la parole, sur ta carte graphique, chez toi (fichier `transcribe-captions.md` des skills Remotion, lu le 2 décembre 2026).

Ce qu'elle demande : une carte graphique compatible. La documentation de Remotion ne précise ni le système ni le navigateur ; elle donne une fonction, `canUseWhisperWebGpu()`, qui dit si ta machine convient. La version pour Node.js n'existe pas sur Linux arm64.

> Avec la skill Remotion, vérifie d'abord par canUseWhisperWebGpu() que ma machine peut transcrire avec @remotion/whisper-webgpu. Si oui, transcris public/voix.mp3 en français, avec l'instant de chaque mot.

Cette voie n'a pas servi à la vidéo, et ce guide ne l'a pas essayée.

### Deuxième voie : whisper.cpp, celle qui a servi à la vidéo

whisper.cpp fait tourner Whisper sur le processeur. Il ne demande aucun compte, ne télécharge rien et n'envoie rien en ligne.

Ce qu'il demande :

1. **Le programme.** Sur la page des versions, https://github.com/ggml-org/whisper.cpp/releases, les versions numérotées n'ont pas de programme Windows prêt à lancer : il est joint aux versions marquées `b` suivi d'un numéro. Au 2 décembre 2026, la dernière qui en porte est `b5907`, du 20 novembre 2026. Elle a deux fichiers pour le processeur : `whisper-bin-x64.zip` et `whisper-blas-bin-x64.zip`. La chaîne utilise le second, plus rapide. Tu demandes à Claude de comparer l'empreinte du fichier téléchargé à celle qu'affiche GitHub.
2. **Le modèle `large-v3-turbo`**, un fichier de 1,5 Gio, environ 1,6 Go (`ggml-large-v3-turbo.bin`), que tu télécharges toi-même sur https://huggingface.co/ggerganov/whisper.cpp.
3. **La langue.** Tu précises le français : sans cette consigne, whisper attend de l'anglais.

Sous Windows, aucune version pour carte graphique AMD n'est publiée : elle se compile soi-même, et la chaîne ne l'a pas fait.

**Ce que fait la chaîne.** Whisper date chaque mot, mais il se trompe sur le texte. On garde donc ses instants et jamais son texte : Claude pose ton propre texte, mot à mot, sur les instants de whisper. Pour la vidéo, le 1er décembre 2026, la voix d'ElevenLabs était d'un seul tenant : whisper l'a lue en un seul passage, puis Claude a posé le texte sur ses instants. Quelques débuts de phrase sont sortis serrés, jusqu'à quatre mots en 0,05 seconde : ces déclenchements se sont réglés à l'oreille, au montage. Depuis le soir du même jour, quand whisper date des mots en plein milieu d'un silence, la chaîne date de nouveau la reprise qui suit, sur son seul extrait.

**Ce que dit notre essai.** Le 28 novembre 2026, sous Windows, sur le processeur, avec la version `b5907` et le modèle `large-v3-turbo`, sur 31 secondes de voix en 14 phrases dont on connaissait le texte :

| | La voix d'un bloc | Une phrase par passage |
|---|---|---|
| Début de phrase, écart médian et pire écart | 49 ms et 547 ms | 0 ms et 30 ms |
| Mots faux sur 73 | 3 | 7 |
| Temps de calcul | 14,9 s | 111,5 s, le modèle se recharge à chaque phrase |

D'un bloc, un petit mot a glissé jusqu'à 0,55 seconde trop tôt, dans la phrase précédente. Les mots faux sont des homophones ou des accords (« sans faim » devenu « sans fin », « vingt » devenu « 20 ») ; phrase par phrase, whisper invente aussi des mots. C'est pour cela que l'écran affiche ton texte. Si ta voix est rangée en un fichier par phrase, tu fais un passage par phrase. L'alignement fin de whisper (DTW) a placé les débuts de phrase environ 170 ms trop tard : la chaîne ne s'en sert pas.

> Cale l'image sur la voix avec whisper.cpp, version BLAS, modèle large-v3-turbo, en français. Convertis d'abord la voix en WAV 16 kHz mono. Fais dater chaque mot par whisper, puis pose mon propre texte, voix/texte.txt, sur ces instants : l'écran affiche mon texte, jamais celui de whisper. Écris l'instant de chaque mot dans un fichier que le montage relira.

La conversion en WAV à 16 kHz vient de la documentation de Remotion. Remotion a aussi un paquet qui installe whisper.cpp, `@remotion/install-whisper-cpp` : il installe la version 1.5.5 et le modèle `medium.en`, pas ceux de la chaîne.

### Les sous-titres

Le paquet `@remotion/captions` range les mots datés en pages de sous-titres, à la façon de TikTok (fonction `createTikTokStyleCaptions()`). Dans le style de la skill `style-video-courte`, la phrase dite est le titre, en haut, mot à mot : il n'y a pas d'autres sous-titres.

## 3. Lance le montage

Tu recopies ta voix dans `film/public/` (par exemple `film/public/voix.mp3`), puis tu dis à Claude :

> Lis style/STYLE.md et la skill style-video-courte. Monte dans film une vidéo verticale 1080 × 1920 sur la voix public/voix.mp3. Cale chaque mouvement de l'image sur l'instant d'un mot, lu dans le fichier du calage. Ajoute une musique et des bruitages. Avant le rendu final, montre-moi une planche d'une image par seconde.

## 4. La musique et les bruitages

Tu as trois possibilités, à dire à Claude :

- **Une musique dont tu as les droits** : achetée, ou sous une licence qui permet l'usage sur les réseaux sociaux. Tu la ranges dans `film/public/`.
- **Une musique écrite en code**, comme celle de la vidéo. mido, une bibliothèque Python, écrit les notes dans un fichier MIDI (une partition que l'ordinateur sait lire). FluidSynth joue ce fichier avec une banque de sons, MuseScore General, dont la licence MIT demande de garder les mentions d'auteurs.
- **Des bruitages fabriqués** par earshot (https://github.com/Leonxlnx/earshot) : sa commande `make` crée un son en quelques secondes à partir d'une phrase en anglais, sans modèle d'intelligence artificielle, à partir d'enregistrements du domaine public. D'après son README, ce qu'il fabrique est libre de tout usage, commercial compris, sans mention d'auteur. Il s'installe depuis GitHub : le paquet `earshot` de PyPI est un autre projet.

*Pourquoi FluidSynth et MuseScore General : le nom d'un instrument de cette banque dit son son (« Finger Bass » est une basse jouée aux doigts), donc Claude peut le choisir sans l'entendre. À notre essai du 27 novembre 2026, FluidSynth 2.6.3 a marché du premier coup.*

**Ce qu'earshot demande.** À notre essai du 27 novembre 2026, sous Windows, il a pris 1,4 Go avec son Python 3.12, sans carte graphique, et a marché du premier coup, alors que son auteur ne le teste que sous Linux. Sa commande `listen` fait entendre un son à Claude, qui n'a pas d'oreille : deux modèles d'écoute installés sur ton ordinateur (1,1 Go) rendent des étiquettes, des mesures et une image du spectre. C'est un indice pour comparer et trier des sons avant ton écoute, pas un juge : au même essai, il a entendu une sirène de police dans un piano.

**Où poser chaque bruitage.** Dans une vidéo écrite en code, Claude connaît à l'image près l'instant de chaque geste (un texte qui apparaît, un clic, une transition). Il pose donc chaque bruitage sur l'image du mot qui déclenche le geste, au lieu de le chercher dans la vidéo finie.

**Le mixage** se fait avec ffmpeg : la voix, la musique baissée sous chaque phrase, les bruitages posés à leur instant, puis un niveau final de −14 LUFS avec un limiteur, l'outil qui écrête les pointes. *Pourquoi le limiteur : à notre essai du 27 novembre 2026, la batterie empêchait sans lui d'atteindre −14 LUFS sans dépasser une crête de −1 dB.* Repère de la vidéo, mixée le 1er décembre 2026 : la musique à −24 LUFS, baissée de 6 dB sous chaque phrase.

> Écris une musique pour cette vidéo : les notes en Python avec mido, jouées par FluidSynth avec la banque MuseScore General, à la durée exacte de la voix. Fabrique les bruitages avec earshot, un par geste visible, posés sur l'image du mot qui déclenche le geste. Mixe avec ffmpeg : la musique baissée sous chaque phrase, le niveau final à −14 LUFS avec un limiteur. Dis-moi ce que tu dois installer et attends mon accord avant de l'installer.

Seule ton oreille valide un son : les mesures disent où tombe un son et à quel niveau, pas s'il est beau. Les liens de ces outils sont dans [outils.md](outils.md).

## 5. Les polices et les logos

**Les polices.** La vidéo en utilise trois, toutes sous licence SIL Open Font License 1.1 (OFL) : elle permet de les utiliser, de les modifier et de les redistribuer librement, tant qu'on ne les vend pas seules.

| Police | Ce qu'elle porte dans la vidéo | Où la prendre |
|---|---|---|
| Instrument Serif, droite et italique | Les mots posés du titre, en capitales ; en italique, dans la couleur d'accent, le mot fort | https://github.com/google/fonts/tree/main/ofl/instrumentserif |
| Anton | Les mots qui cognent et les chiffres d'étape, en capitales | https://github.com/google/fonts/tree/main/ofl/anton |
| JetBrains Mono | Les détails : compteurs, commandes, mentions | https://github.com/JetBrains/JetBrainsMono |

Tu ranges les fichiers des polices dans `film/public/`, avec le fichier de licence de chacune (`OFL.txt`). *Pourquoi : une police chargée depuis Internet au moment du rendu peut manquer, ou changer d'une version à l'autre.* Instrument Serif et Anton n'existent qu'en graisse normale : tu ne demandes pas de gras, le navigateur le simulerait.

**Les logos.** Un outil se montre avec son vrai logo quand il en a un. *Pourquoi : un vrai logo se reconnaît d'un coup d'œil, un nom écrit se lit.* Claude les prend dans cet ordre :

1. **Simple Icons** (https://simpleicons.org), une collection de logos de marques dont les dessins sont sous licence CC0. Son avertissement précise que tous ses logos ne sont pas forcément sous CC0, et demande à chacun d'obtenir les autorisations utiles et de suivre la charte de chaque marque.
2. **Lobe Icons** (https://github.com/lobehub/lobe-icons, licence MIT), pour des marques d'intelligence artificielle absentes de Simple Icons. Ses dessins sont refaits par la collection, pas fournis par les marques.
3. **Le site ou le dépôt officiel de l'outil**, quand il n'est dans aucune collection.

Un outil qui n'a aucun logo s'affiche par son nom. Tu fais noter à Claude d'où vient chaque logo. La licence d'un dessin ne donne aucun droit sur la marque elle-même, qui reste à son propriétaire. Exemple : les logos de la page de ce dépôt viennent de Simple Icons 16.38.1, et ceux de Remotion, Treg, VoiceStudio et Metricool de leur site ou de leur dépôt officiel ([LICENCES.md](../LICENCES.md)).

## 6. Regarde avant le rendu final

Claude te montre une planche, tu la regardes, tu demandes les corrections (« le mot clé doit être plus gros », « l'objet reste immobile trop longtemps à 12 secondes »). Pour fabriquer la planche toi-même depuis une vidéo rendue :

```bash
ffmpeg -v error -i film/out/video.mp4 -vf "fps=1,scale=270:480,tile=6x4" planche-%02d.jpg
```

## 7. Le rendu

Depuis le dossier `film`, en remplaçant `<Composition>` par le nom de ta composition (Claude te le donne) :

```powershell
npx remotion render src/index.ts <Composition> out/video.mp4 --image-format=png --color-space=bt709
```

*Pourquoi ces deux options : par défaut, Remotion photographie chaque image en JPEG et marque les couleurs d'une étiquette ancienne que certains lecteurs interprètent mal ; ces deux réglages règlent les deux points.*

Sous Windows, tu demandes aussi à Claude de poser `willChange: 'transform'` sur le conteneur principal de chaque composition. *Pourquoi : sans lui, le petit texte immobile a pris des liserés orange et violets autour des lettres sur le PC de la chaîne, à cause du lissage de texte de Windows (ClearType).*

## 8. Vérifie

- Tu regardes la vidéo entière, avec le son, sur ton téléphone si tu peux : c'est là qu'elle sera vue.
- Tu contrôles le niveau du son. La chaîne vise −14 LUFS, une valeur courante pour les réseaux sociaux. Pour le mesurer :

  ```bash
  ffmpeg -hide_banner -i film/out/video.mp4 -af loudnorm=print_format=summary -f null -
  ```

  La ligne `Input Integrated` donne le niveau mesuré.
- Les mots du titre arrivent avec la voix, ni avant ni après.
- Rien d'important ne se trouve dans le bas de l'image ni contre le bord droit, où TikTok et Instagram posent leurs boutons.

Étape suivante : [programmer la publication](06-publier.md).
