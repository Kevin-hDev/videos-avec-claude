# Les tics de fond que le détecteur ne voit pas

Ce catalogue sert à la relecture, après le passage de `scripts/detecter_tics.py`. Le programme repère des mots ; ici, tu cherches des phrases et des structures.

**Origine.** Les tics viennent de la page « Wikipedia:Signs of AI writing » de Wikipédia en anglais, et de ses parties Style et Markup, qui décrivent l'anglais (provenance et licence dans [../LICENCE.md](../LICENCE.md)). La transposition au français et les exemples ont été écrits pour cette skill : Wikipédia ne publie pas de liste de tics en français (sa page française, « Aide:Identifier l'usage d'une IA générative », ne donne que des traits généraux). Les sections 15 et 16 sont des ajouts, absents de la page.

**Les exemples sont inventés.** Léa, préparatrice de commandes, et la vidéo sur un phare n'existent pas. Tu ne reprends jamais leurs faits dans un vrai texte.

## Sommaire

1. Importance gonflée
2. Analyse creuse
3. Insistance sur la reconnaissance
4. Liens vagues
5. Attributions floues et généralisations
6. Conclusion toute faite
7. Règle de trois
8. Contrastes inutiles
9. « Est » et « a » évités
10. Vocabulaire fétiche et synonymes forcés
11. Rythme trop régulier
12. Ton de prospectus et langue de bois
13. Précautions et cadrages correctifs
14. Mise en forme d'IA
15. Clichés de lettre de motivation
16. Accroches toutes faites de vidéo courte
17. Ce qui n'est pas un tic

---

## 1. Importance gonflée

L'IA rattache un détail à une « grande tendance », un « héritage » ou un « rôle clé ». Plus le texte gonfle l'importance, moins il dit ce qui s'est passé.

- Avant : « Mon passage en entrepôt a joué un rôle déterminant dans mon parcours et s'inscrit dans une démarche d'amélioration continue. »
- Après : « En entrepôt, j'ai préparé 120 colis par heure, sans erreur d'inventaire en 2025. »

## 2. Analyse creuse

Un commentaire qui interprète au lieu d'informer, souvent accroché en fin de phrase par un participe : « …, renforçant ainsi la cohésion », « …, soulignant mon sens des responsabilités ». Le lecteur n'en apprend rien : il voulait le fait, pas son interprétation.

- Avant : « J'ai formé trois nouveaux arrivants, témoignant de mon esprit d'équipe. »
- Après : « J'ai formé trois nouveaux arrivants à la lecture des bons de préparation. »

## 3. Insistance sur la reconnaissance

L'IA prouve l'importance par la renommée au lieu du contenu : « reconnu par ses pairs », « salué par la presse », « très présent sur les réseaux sociaux », « son profil le présente comme… ». Tu dis ce qui a été fait ou dit, et par qui, ou tu retires la phrase.

## 4. Liens vagues

« Associé à », « en lien avec », « impliqué dans » au lieu du lien réel. Tu écris le verbe exact : « a dirigé », « a travaillé chez », « vend », « répare ».

## 5. Attributions floues et généralisations

« Les experts s'accordent », « de nombreuses études », « il est reconnu que », ou une seule source présentée comme un consensus. Tu nommes la source, ou tu supprimes l'affirmation. Une liste qui se termine par « etc. » ou commence par « comme » alors qu'elle est complète trompe aussi : tu donnes la liste telle qu'elle est.

## 6. Conclusion toute faite

« En somme », « Malgré ces défis… », « L'avenir s'annonce prometteur », une section « Défis et perspectives » plaquée à la fin. Une lettre finit sur la demande concrète (l'entretien, la disponibilité) ; une voix off, sur la dernière image ou l'appel à l'action.

## 7. Règle de trois

Trois adjectifs, trois bouts de phrase, trois exemples, pour donner l'air d'une analyse complète : « rigoureux, motivé et polyvalent », « une expérience riche, variée et formatrice ». Tu gardes le nombre d'éléments que les faits justifient, souvent un seul, prouvé.

- Avant : « Je suis ponctuelle, rigoureuse et dynamique. »
- Après : « Je n'ai eu aucun retard en quatre ans de prises de poste à 22 h. »

## 8. Contrastes inutiles

« Ce n'est pas seulement un métier, c'est une passion », « Non seulement…, mais aussi… », « Mon rôle ne se limite pas à… », et la forme récente « Y plutôt que X ». La phrase corrige une idée que personne n'a eue. Tu écris Y directement. « Plutôt que » n'est pas repéré par le programme, car il est trop courant en français : tu le juges ici.

## 9. « Est » et « a » évités

« Se positionne comme », « fait office de », « se distingue par », « dispose de », « bénéficie de » à la place de « est » et « a ». Tu essaies le verbe simple : s'il dit la même chose, tu le gardes.

## 10. Vocabulaire fétiche et synonymes forcés

Les IA surutilisent certains mots, et ces mots changent selon l'époque des modèles. En anglais, Wikipédia relève *delve, tapestry, testament, pivotal* (2023-2024), puis *enhance, fostering, showcasing* (2024-2025), puis *leverage, multifaceted, quietly, steady* (depuis mi-2026). Leurs équivalents français repérés par le programme sont dans `scripts/motifs.toml`. Un mot isolé peut passer ; c'est leur accumulation qui signe le texte.

Le défaut inverse existe aussi : changer de mot à chaque phrase pour ne jamais se répéter (« l'entrepôt », puis « la plateforme », puis « le site logistique », puis « la structure »). Répéter le mot juste est plus clair et plus humain.

## 11. Rythme trop régulier

Des phrases toutes de 8 à 20 mots, beaucoup de points, peu d'autres ponctuations : c'est le signe des modèles de 2026, qui suppriment les tirets. Tu varies : une phrase longue qui raconte, une courte qui frappe. À l'oral, une voix off qui enchaîne des phrases de même longueur sonne comme une lecture.

## 12. Ton de prospectus et langue de bois

« Niché au cœur de », « une expérience unique », « un cadre idyllique », « une équipe dynamique », « des valeurs fortes ». Tu remplaces chaque qualificatif par un fait vérifiable, ou tu le coupes.

- Avant (voix off) : « Niché au cœur d'un paysage à couper le souffle, ce phare incarne l'histoire de la côte. »
- Après : « Ce phare s'allume chaque soir depuis 1882. Personne n'y vit depuis 1990. »

## 13. Précautions et cadrages correctifs

« Il est important de noter que », « selon les informations disponibles », « peu documenté », « cela ne permet pas à lui seul de conclure », « à ne pas confondre avec ». La précaution annonce au lieu de dire. Tu donnes l'information, ou, si tu ne la connais pas, tu le dis à la personne pour qui tu écris au lieu de l'écrire dans le texte.

## 14. Mise en forme d'IA

Le programme repère l'essentiel : gras, Markdown, listes à mini-titre, émojis en puces, tiret long, guillemets anglais. Il reste à juger :

- les titres de section avec une majuscule à chaque mot ;
- les petits tableaux de deux colonnes là où une phrase suffit ;
- un texte découpé en sections titrées alors qu'il tient en trois paragraphes, comme une lettre.

## 15. Clichés de lettre de motivation

Les formules que les recruteurs lisent à longueur de journée et que les IA produisent par défaut : « C'est avec un vif intérêt… », « Fort de mon expérience… », « rejoindre votre dynamique équipe », « mettre mes compétences au service de », « convaincu que mon profil saura répondre à vos attentes ». Le programme en repère une partie.

Ce qui les remplace, c'est la correspondance entre un fait de l'offre et un fait de la personne. Pour Léa : l'offre demande le travail de nuit, elle prend son poste à 22 h depuis quatre ans ; l'offre parle de cadence, elle prépare 120 colis par heure. Une lettre qui fait ce lien en trois paragraphes n'a besoin d'aucune formule. Les faits de la personne viennent de son CV ou d'elle-même, jamais de toi.

## 16. Accroches toutes faites de vidéo courte

« Et si je vous disais… », « Vous n'allez jamais le croire », « Restez jusqu'à la fin », « Le saviez-vous ? ». Le spectateur les a entendues mille fois et passe à la vidéo suivante. Tu ouvres sur ce que l'image montre ou sur le fait le plus étonnant.

- Avant : « Le saviez-vous ? Ce phare cache un secret incroyable. »
- Après : « Ce phare n'a plus de gardien depuis 1990. Il s'allume quand même chaque soir. »

## 17. Ce qui n'est pas un tic

Wikipédia met en garde contre ces fausses pistes. Tu ne les « corriges » pas, et tu n'ajoutes pas de fautes pour avoir l'air humain :

- une grammaire parfaite ;
- un mélange de registres familier et soutenu ;
- un style soigné ou recherché, en dehors des mots fétiches précis ;
- un mot de liaison isolé (« de plus », « ainsi ») ;
- les formules de politesse attendues dans une lettre ;
- une question posée au spectateur, y compris « Est-ce que tu savais que tu pouvais… » au milieu d'une voix off, quand elle porte un fait précis. *Pourquoi : une question relance l'attention ; éviter les tics ne veut pas dire s'interdire ce qui fonctionne.* Ce qui trahit l'IA, c'est la même tournure d'un texte à l'autre : avant d'en reprendre une, tu relis les derniers textes du projet, et tu varies l'endroit et la forme des questions. La section 16 vise l'accroche toute faite en première phrase, pas toute question.
