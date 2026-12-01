# Étape 5 : lancer Claude sur le montage

Une fois la voix validée, Claude écrit tout le montage en code avec Remotion : les animations, le texte, la musique, les bruitages. Toi, tu regardes, tu corriges, tu valides.

Remotion décrit chaque image de la vidéo en code (React), puis l'enregistre en fichier vidéo. Il est gratuit pour un particulier, une entreprise de 3 personnes au plus ou une association (licence et prix dans [outils.md](outils.md)).

## Ce qu'il te faut

- Node.js, ffmpeg ([étape 1](01-installer-les-outils.md)) ;
- les skills Remotion ([skills/remotion/](../skills/remotion/README.md)) et `style-video-courte` ;
- ton style écrit dans `style/STYLE.md` ([étape 3](03-decortiquer-les-videos.md)) ;
- ta voix dans `voix/` ([étape 4](04-script-et-voix.md)).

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

## 2. Lance le montage

Tu recopies ta voix dans `film/public/` (par exemple `film/public/voix.mp3`), puis tu dis à Claude :

> Lis style/STYLE.md et la skill style-video-courte. Monte dans film une vidéo verticale 1080 × 1920 sur la voix public/voix.mp3. Transcris d'abord la voix pour avoir l'instant de chaque mot, et cale chaque mouvement de l'image sur un mot. Ajoute une musique et des bruitages. Avant le rendu final, montre-moi une planche d'une image par seconde.

Pour les sous-titres, la skill Remotion transcrit la voix avec le paquet `@remotion/whisper-webgpu`, qui demande une carte graphique compatible ; sans elle, tu demandes à Claude une autre transcription locale (whisper.cpp, par exemple).

## 3. La musique et les bruitages

Tu as trois possibilités, à dire à Claude :

- **Une musique dont tu as les droits** : achetée, ou sous une licence qui permet l'usage sur les réseaux sociaux. Tu la ranges dans `film/public/`.
- **Une musique écrite en code** : Claude écrit les notes en Python et les fait jouer par FluidSynth avec une banque de sons comme MuseScore General (licence MIT). C'est ce qu'a fait la chaîne d'origine.
- **Des bruitages fabriqués** par earshot (https://github.com/Leonxlnx/earshot), qui crée un son à partir d'une phrase en anglais. D'après son README, ce qu'il fabrique est libre de tout usage, commercial compris, sans mention d'auteur. Attention : il s'installe depuis GitHub, le paquet `earshot` de PyPI est un autre projet.

Les liens de ces outils sont dans [outils.md](outils.md), partie « Pour aller plus loin ».

## 4. Regarde avant le rendu final

Claude te montre une planche, tu la regardes, tu demandes les corrections (« le mot clé doit être plus gros », « l'objet reste immobile trop longtemps à 12 secondes »). Pour fabriquer la planche toi-même depuis une vidéo rendue :

```bash
ffmpeg -v error -i film/out/video.mp4 -vf "fps=1,scale=270:480,tile=6x4" planche-%02d.jpg
```

## 5. Le rendu

Depuis le dossier `film`, en remplaçant `<Composition>` par le nom de ta composition (Claude te le donne) :

```powershell
npx remotion render src/index.ts <Composition> out/video.mp4 --image-format=png --color-space=bt709
```

*Pourquoi ces deux options : par défaut, Remotion photographie chaque image en JPEG et marque les couleurs d'une étiquette ancienne que certains lecteurs interprètent mal ; ces deux réglages règlent les deux points.*

Sous Windows, tu demandes aussi à Claude de poser `willChange: 'transform'` sur le conteneur principal de chaque composition. *Pourquoi : sans lui, le petit texte immobile a pris des liserés orange et violets autour des lettres sur le PC de la chaîne, à cause du lissage de texte de Windows (ClearType).*

## 6. Vérifie

- Tu regardes la vidéo entière, avec le son, sur ton téléphone si tu peux : c'est là qu'elle sera vue.
- Tu contrôles le niveau du son. La chaîne vise −14 LUFS, une valeur courante pour les réseaux sociaux. Pour le mesurer :

  ```bash
  ffmpeg -hide_banner -i film/out/video.mp4 -af loudnorm=print_format=summary -f null -
  ```

  La ligne `Input Integrated` donne le niveau mesuré.
- Rien d'important ne se trouve dans le bas de l'image ni contre le bord droit, où TikTok et Instagram posent leurs boutons.

Étape suivante : [programmer la publication](06-publier.md).
