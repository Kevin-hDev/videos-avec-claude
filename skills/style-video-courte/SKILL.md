---
name: style-video-courte
description: "Style visuel déjà défini pour une vidéo courte verticale montée en code (Remotion) : la phrase dite sert de titre, un objet qui a l'air réel remplit la scène, un mouvement part de chaque mot, jamais de diaporama. À charger avant de découper ou de monter l'image d'une vidéo, et pour relire son rendu."
---

# Style de vidéo courte : une publicité d'application, pas un exposé

Tu t'en sers pour qu'une vidéo verticale de 1080 × 1920 ne ressemble pas à toutes les autres : un texte posé dans un cadre, un fond violet, des images qui se suivent comme des diapositives. La skill règle l'image, et le son qui accompagne ses gestes. Le sujet et le texte de la voix viennent d'ailleurs.

Tu fais passer le style que la personne a déjà validé avant les choix de cette skill. *Pourquoi : elle a tranché sur ce qu'elle aime ; tu ne refais pas ce choix à sa place.*

Les valeurs en pixels et en images (30 par seconde) sont des repères relevés sur une vidéo validée, en 1080 × 1920. Tu suis le critère écrit avant chaque repère : si le format change, tu gardes le critère et tu recalcules le repère.

## Avant le code : le découpage

1. **Tu écris le découpage avant la première ligne de code** : un tableau par section, une ligne par phrase de la voix, avec ce qu'on voit et les mots qui déclenchent chaque mouvement. *Pourquoi : c'est lui qui donne un mouvement à presque chaque mot ; sans lui, on monte une image par phrase, et la vidéo devient un diaporama.*
2. **Tu accroches chaque mouvement à un mot dit.** Son instant vient du calage de la voix (le fichier qui donne l'instant de chaque mot), jamais d'une durée posée à la main. Un décalage voulu par rapport au mot porte un nom et sa raison dans les réglages de la section. *Pourquoi : un mouvement en avance ou en retard d'une demi-seconde sur le mot se voit tout de suite, et une durée posée à la main se décale dès que la voix change.*
3. **Tu découpes la vidéo en sections** (l'ouverture, une par étape, l'aparté, la fin), chacune avec ses scènes, ses pièces et ses réglages dans ses propres fichiers. *Pourquoi : plusieurs agents peuvent alors monter des sections en même temps sans écrire dans les mêmes fichiers.*
4. **Tu montes d'abord l'ouverture, et tu la montres avant le reste.** *Pourquoi : un défaut de style vu sur 15 secondes se corrige une fois ; vu à la fin, il se corrige dans chaque section.*
5. **Tu regardes la meilleure vidéo du moment sur un sujet proche**, si la personne en a une, et tu vises mieux avec les moyens du projet (3D, vraies captures, bruitages). *Pourquoi : le spectateur compare ta vidéo à la dernière qu'il a vue, pas à une moyenne.*

## La page

- **Tu poses un fond clair** : blanc cassé chaud (vers `#F2F0EA`), à texture légère, comme un quadrillage fin. Les objets sont sombres ou blancs, avec du volume : dégradés, ombres douces, halos. *Pourquoi : un aplat sans ombre se lit comme une diapositive.*
- **Tu prends une seule couleur d'accent, celle de l'outil ou de la marque dont parle la vidéo**, d'après sa couleur officielle. Tu y ajoutes le vert pour ce qui est validé, gagné ou gratuit, en aplat seulement. *Pourquoi : la couleur de la marque relie l'image au sujet d'un coup d'œil ; un vert écrit en texte sur un fond clair se lit mal.*
- **Tu évites un arrière-plan entier bleu ou violet saturé**, et les étiquettes à gros contours et à ombres dures. Les touches de couleur vive restent permises. *Pourquoi : c'est l'image par défaut de beaucoup de vidéos faites avec une IA, et le spectateur la reconnaît.*
- **Tu passes au plus une fois sur fond sombre**, pour un aparté par exemple, puis tu reviens au clair ; le titre vire alors à l'encre claire. *Pourquoi : l'inversion marque une rupture ; répétée, elle ne marque plus rien.*
- **Tu ranges l'écran en trois zones, de haut en bas** : l'habillage (repère : le filet d'avancement vers 272 px), le titre (de 352 à 690 px), la scène (de 710 à 1490 px). Tu ne fais pas monter la scène dans la zone du titre. *Pourquoi : un objet qui passe sous le titre cache des mots que la voix est en train de dire.*
- **Tu gardes tout ce qui doit être vu dans la zone que TikTok et Instagram laissent libre.** Repère : de 70 à 900 px en largeur, de 230 à 1490 px en hauteur. Son centre est donc à 485 px, pas à 540 : tu centres les objets sur lui. Seuls en sortent les passages voulus (un objet qui file hors du cadre, un volet, un flou de mouvement). *Pourquoi : hors de cette zone, la légende et les boutons de l'application cachent l'image.*

## Les polices

Tu prends ces quatre rôles, avec ces polices ou des équivalentes sous licence libre :

| Rôle | Police par défaut |
|---|---|
| Les mots posés du titre, en capitales | une serif haute et étroite (Instrument Serif) |
| Les mots qui cognent et les chiffres d'étape, en capitales | une sans-serif très grasse et serrée (Anton) |
| Le mot fort de chaque groupe, plus grand, dans la couleur d'accent | une serif italique (Instrument Serif Italic) |
| Les détails : compteurs, commandes, mentions | une police à chasse fixe (JetBrains Mono) |

- **Tu ranges les fichiers des polices dans le projet**, avec leur licence (OFL pour ces quatre). *Pourquoi : une police chargée depuis Internet au moment du rendu peut manquer, ou changer d'une version à l'autre.*
- **Tu ne demandes pas de gras à une police qui n'en a pas** : Instrument Serif et Anton n'existent qu'en graisse normale. *Pourquoi : le navigateur simulerait le gras en épaississant les lettres, et le dessin de la police se perd.*

## Le titre

- **Tu fais de la phrase dite le titre** : en haut, en gros, par groupes de 1 à 7 mots. Tu n'ajoutes aucun autre sous-titre, aucune carte de sous-titres. *Pourquoi : deux textes à lire se disputent le regard, et le spectateur n'en lit aucun.*
- **Tu passes le mot fort de chaque groupe en italique d'accent, plus grand.** *Pourquoi : l'œil qui survole le titre accroche ce mot et comprend la phrase.*
- **Tu fais monter chaque mot derrière un cache, sans rebond** (repère : 4 images). *Pourquoi : un rebond sur chaque mot fatigue l'œil ; l'élan reste pour les objets.*
- **Tu ne fais entrer un groupe qu'une fois le précédent sorti par le haut** (repère : 3 images pour la sortie). *Pourquoi : deux groupes qui se croisent se lisent comme une seule phrase illisible.*
- **Tu affiches chaque mot quand la voix le dit** ; au-delà de 5 images de retard, tu corriges. *Pourquoi : le spectateur lit ce qu'il entend, et un mot en retard se voit comme une faute de synchronisation.*
- **Tu recoupes en deux un groupe trop long pour sa zone** ; tu ne le réduis pas sous 62 % de sa taille environ. *Pourquoi : plus petit, le titre ne se lit plus sur un téléphone.*

## La scène

- **Tu fais remplir la scène par l'objet principal** : à peu près toute la largeur utile (830 px) ou toute la hauteur de la scène. En dessous des deux tiers de la largeur, tu vérifies. *Pourquoi : au premier jet d'une vidéo validée, les objets de toutes les sections étaient trop petits, et il a fallu les reprendre partout.*
- **Tu mesures une taille sur une image en taille réelle, jamais sur une planche réduite.** Un texte que le spectateur doit lire se lit sur un téléphone tenu à la main ; une mention de détail descend au plus bas vers 20 px, en dessous ce n'est qu'une texture. *Pourquoi : sur une planche réduite, des tuiles de 104 px ont été jugées à 30 ou 40 px.*
- **Tu donnes à chaque phrase un objet qui a l'air réel** : fenêtre d'application, table de montage, téléphone, carte d'outil avec son vrai logo et un badge, câble qui se branche, calendrier, barre de rendu, tampon. Pas de texte dans un cadre, pas d'écran vide. Critère : son coupé, l'objet seul dit encore de quoi parle la phrase. *Pourquoi : un texte dans un cadre redit la voix au lieu de montrer.*
- **Tu ne laisses rien immobile** : un objet posé flotte de quelques pixels, un objet arrive avec de l'élan ou en claquant. Quand un objet reste figé plus d'une seconde, tu vérifies qu'il a une raison de l'être. *Pourquoi : un objet qui attend immobile laisse l'œil sans rien à suivre.*
- **Tu montres le sujet dès la première image**, jamais un écran vide ni un logo seul. *Pourquoi : le spectateur décide en une seconde s'il reste.*
- **Tu montres l'outil dont parle la vidéo par son interface redessinée en code à l'identique**, jamais par une capture d'écran. Tu ne redessines que ce que tout le monde voit dans le produit (accueil, onglets, champ de saisie), et tu n'y écris rien de privé. *Pourquoi : redessinée, la caméra peut y entrer, et le texte reste net à tout niveau de zoom.*
- **Tu gardes générique une application qui ne sert que de décor** : elle ne copie l'écran d'aucun produit et ne montre aucun compte réel. *Pourquoi : copier un produit qui n'est pas le sujet emprunte sa marque, et un compte réel montre quelqu'un qui n'a rien demandé.*
- **Tu montres une commande ou sa sortie en gros**, sur une carte sombre en police à chasse fixe, le temps de la phrase qui en parle. Tu affiches seule une commande à recopier, assez longtemps pour une capture d'écran. Critère : elle se lit sur un téléphone, vidéo en pause. *Pourquoi : une fenêtre de terminal au petit texte est illisible sur un téléphone.*
- **Tu ne reprends pas la mascotte d'une marque sans son accord.** *Pourquoi : elle appartient à la marque, et une bibliothèque de styles sous licence libre ne donne aucun droit sur elle.*

## La caméra et les passages

- **Tu fais bouger la caméra** : poussée lente, travelling, changement de cadrage. *Pourquoi : un cadre figé sur un fond fixe se lit comme une diapositive, même si les objets bougent.*
- **Tu passes d'un plan à l'autre par l'une de ces cinq formes, jamais par un fondu simple.** *Pourquoi : le fondu est ce qui donne l'air d'un diaporama.*
  1. **Le chiffre d'étape** : le chiffre, en géant, traverse l'écran et sert de volet ; la scène suivante est derrière lui. Tu places la couture au milieu du chiffre, à l'instant où la voix le dit.
  2. **La transformation** : un objet bascule et devient celui de la phrase suivante ; tu changes d'objet quand il est vu par la tranche.
  3. **Le flou de mouvement** : 2 ou 3 images floues dans le sens du déplacement, pour changer de lieu.
  4. **Le trait vertical** qui balaie l'image, pour comparer deux états, par exemple une image et son code.
  5. **La traversée d'écran** : l'image entière entre dans l'écran d'un appareil, ou en sort.

## Les formes fixes

- **Tu limites l'habillage à un nom en haut et à un filet d'avancement.** *Pourquoi : chaque élément fixe prend de la place au titre et à l'objet.*
- **Dans une vidéo à étapes, tu fais du filet un rail** : il se découpe en segments numérotés quand la voix annonce leur nombre, le segment en cours se remplit, un segment fini passe au vert avec une coche. Au bout du rail, tu poses un cadenas qui figure ce que la vidéo promet de donner : il brille quand la voix le promet, il s'ouvre quand elle le donne. *Pourquoi : le spectateur voit combien d'étapes il reste, et ce qu'il gagne à rester.*
- **Pour un aparté**, si le texte en a un (une phrase hors du fil), tu arrêtes l'image net sur un signe pause et tu fais reculer la vidéo dans l'écran d'un téléphone, sur fond sombre ; puis tu rentres dans l'écran, et le fond redevient clair. *Pourquoi : la rupture se voit, et le retour dit que le fil reprend.*
- **Tu finis sur ce que le spectateur doit faire.** Quand la vidéo a quelque chose à envoyer, le mot à commenter se tape lettre par lettre dans un champ de commentaire et s'envoie ; la réponse arrive sous forme de carte, entourée des outils de la vidéo, et le cadenas s'ouvre. Tu laisses la dernière image lisible assez longtemps pour une capture d'écran (repère : 1,6 s). *Pourquoi : le spectateur qui veut agir a besoin de lire le mot jusqu'au bout.*

## Le son, si tu le fais aussi

- **Tu fais suivre à la musique la construction de la vidéo** : écrite pour elle et calée sur la voix, elle s'étoffe d'étape en étape (un instrument de plus à la fois), place un accent sur chaque chiffre d'étape (un coup sourd et une note qui monte d'un degré par étape), et freine net sur l'aparté avant de repartir. *Pourquoi : l'oreille entend les étapes avancer, même quand l'œil quitte l'écran.*
- **Tu poses un bruitage par geste visible** (frappe, clic, branchement, tampon, claquement), sur l'image du mot qui déclenche le geste. *Pourquoi : dans une vidéo écrite en code, l'instant de chaque geste est connu à l'image près ; le chercher dans la vidéo finie serait moins précis.*
- **Tu gardes la voix devant la musique** : tu baisses la musique sous chaque phrase, et la voix garde au moins 8 dB d'avance à chaque étape. Repères : musique à −24 LUFS avant une baisse de 6 dB, mixage final à −14 LUFS. *Pourquoi : une phrase couverte par la musique est perdue, et le spectateur ne la réécoute pas.*
- **Tu fais valider chaque son par l'écoute de la personne.** *Pourquoi : les mesures disent où tombe un son et à quel niveau, pas s'il est beau.*

## Ce qui doit rester vrai

- **Tu n'affiches comme sortie de commande qu'une vraie capture**, faite dans un projet d'essai neutre et rangée avec le script qui la refait. *Pourquoi : une sortie tirée d'un vrai projet porte des noms de fichiers et des chemins privés.*
- **Tu fais calculer par le code, depuis sa source, tout nombre affiché comme une mesure**, jamais recopié à la main ; un compteur roule jusqu'à cette vraie valeur au lieu d'apparaître d'un coup. Quand la mesure ne donne pas le nombre espéré, tu montres ce qui a été mesuré. *Pourquoi : une détection de coupes qui n'en trouvait aucune a ainsi été montrée par sa frise de scores, plutôt que par un nombre inventé.*
- **Quand la vidéo parle d'elle-même, tu montres ses vrais éléments** : un vrai extrait de son code, son vrai nombre d'images. *Pourquoi : le spectateur qui vérifie doit retrouver ce qu'il a vu.*
- **Tu vérifies tout chiffre dit par la voix avant de fabriquer la voix.** *Pourquoi : une voix payée se refait en payant de nouveau.*
- **Tu montres un outil ou une marque avec son vrai logo** quand il en a un. Tu le prends dans une collection libre (Simple Icons, ou Lobe Icons pour des marques d'IA qui n'y sont pas) ou sur le site officiel de l'outil, et tu notes d'où il vient. Un outil sans logo s'affiche par son nom. La licence du dessin ne donne aucun droit sur la marque, qui reste à son propriétaire. *Pourquoi : un vrai logo se reconnaît d'un coup d'œil, un nom écrit se lit.*

## Variante sobre, pour une nouvelle ou un sujet grave

Tu gardes la construction et tu changes l'habillage : un objet fort par phrase plutôt qu'une image chargée, un fond qui suit le ton (presque noir pour une mauvaise nouvelle, blanc neutre pour une bonne), et une fin qui revient sur l'ouverture au lieu de demander une action. *Pourquoi : une image chargée sur fond clair irait contre le ton d'une mauvaise nouvelle.*

## Avant de montrer le rendu

1. **Tu mesures ce qui se mesure** : le retard des mots du titre, ce qui sort de la zone libre (sur un rendu de contrôle à fond uni, sans ombre ni halo, pour mesurer au pixel), et pour le son, chaque bruitage sur son image, l'avance de la voix et le niveau final.
2. **Tu regardes des planches tirées de la vidéo rendue elle-même**, section par section, avant d'annoncer quoi que ce soit, puis en gros plan sur le texte :

   ```bash
   ffmpeg -v error -i rendu.mp4 -vf "fps=1,scale=270:480,tile=6x4" planche-%02d.jpg
   ```

   *Pourquoi : les mesures disent qu'un mot est à l'heure et dans la zone ; aucune ne dit qu'un objet est trop petit, qu'un écran est vide ou que deux éléments se chevauchent.*
3. **Tu montres les planches à la personne avant de continuer.** *Pourquoi : seul son regard valide le style.*
