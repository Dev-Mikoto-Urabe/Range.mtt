# Ranges MTT

Logiciel d'étude des ranges préflop pour les tournois de poker (MTT) : une grille de mains par position et par tapis, pour des tables à 9 ou à 6 joueurs. Cinq onglets : **Théorie** (16 chapitres en 6 parties), **Range** (tableau des ranges ; **Face à une relance** : 192 situations de défense de la grosse blinde, 3-bet, payer, face à un 3-bet ou un 4-bet, squeeze, relance et paiement de tapis à 20 et 10 bb, avec leur entraînement ; entraînement préflop, avec mode chrono 10 / 6 / 4 / 2 s), **Exercices et études de cas** (exercices de calcul avec de vraies cartes et chrono, 41 études de cas rangées par thème et par niveau, dont 6 aléatoires), **Cotes et equity** (calculateur, fiches de référence, equity des 169 mains à 2, 6 et 9 joueurs) et **Sources** (en bref, chiffres par tapis, listes de mains, forums) qui compare les ranges 6 joueurs publiées en ligne (sites, guides, forums).

## Télécharger

Le programme Windows est dans le dossier [`telecharger`](telecharger/). Double-clic pour le lancer, rien à installer. Windows peut afficher un avertissement : « Informations complémentaires », puis « Exécuter quand même ».

**Comment ça marche** : le programme `Ranges MTT.exe` est un petit lanceur (code dans `lanceur/`) qui démarre un serveur local et ouvre le logiciel dans une fenêtre Microsoft Edge dédiée, sans barre d'adresse (Edge est présent sur Windows 10 et 11 ; sinon Chrome, Brave, ou le navigateur par défaut). Tes scores et réglages sont gardés dans un profil à part (`%LOCALAPPDATA%\RangesMTT`). Le programme s'arrête quand tu fermes la fenêtre. **Si la fenêtre ne s'ouvre pas**, un message d'erreur s'affiche, et le fichier `journal.txt` du dossier `%LOCALAPPDATA%\RangesMTT` dit pourquoi. Dans tous les cas, `Ranges MTT.html` du même dossier s'ouvre d'un double-clic dans ton navigateur et fonctionne pareil (hors ligne, avec le bouton « Mettre à jour »).

## Mises à jour

Le programme vérifie au démarrage s'il existe une nouvelle version dans ce dépôt (`version.json`), et le bouton « Mettre à jour » fait la même vérification à la demande. Sans connexion, il garde la dernière version installée.

## Sources et calculs

- Ouvertures à 100 bb : ranges de solveur 9 joueurs de RangeConverter (cash, sans ante), recoupées avec Preflop Wizard (MTT).
- Ouvertures à 50 et 40 bb : limites de Preflop Wizard, paires et as complétés avec RangeConverter.
- Tapis ou coucher à 20 et 10 bb (le 15 bb a été retiré : trop proche du 10 bb) : équilibre de Nash calculé (9 joueurs, tapis égaux, ante de grosse blinde, chip EV, sans ICM, relances multiples ignorées), comparé à Preflop Wizard et PokerExplore.
- Pourcentages de victoire : simulation, 30 000 donnes par main contre une main au hasard et contre les 10 % meilleures mains ; matrice main contre main à 12 000 donnes par paire.

- Table à 6 joueurs : une place a la même range que la place à 9 joueurs qui a autant de joueurs derrière (UTG à 6 = Lojack à 9). Aucune source gratuite ne publie un solveur MTT 6 joueurs par tapis : tableaux déduits de ceux à 9 joueurs, puis élargis (v2.4.0) à 20 / 24 / 30 / 46 % à 100 bb et 24 / 29 / 36,5 / 51 % à 50 et 40 bb (début de table, hijack, cutoff, bouton) pour rejoindre les sources de tournoi ; les mains ajoutées sont choisies par force contre plusieurs adversaires (`calculs/eqn.js`, `calculs/eqn.json`) et marquées d'un point jaune. À 20 et 10 bb (équilibre tapis ou coucher), rien n'est élargi. La couleur « Force des mains » dépend de la table : équité contre 5 (6 joueurs) ou 8 (9 joueurs) mains au hasard. Les ranges sont comparées dans l'onglet Sources à RangerPro, Preflop Wizard, BeyondGTO, BBZ et aux forums (Poker Académie, Club Poker, 2+2).
- Equity contre la range de tapis adverse (onglet Cotes et equity) : matrice main contre main pondérée par les fréquences de tapis calculées (`calculs/eqr.js`).
- Cotes implicites, SPR, ICM (Malmuth-Harville) : formules standard, calculées dans le programme.

À utiliser pour étudier, hors des tables.


## Ranges face à une relance (v2.7)

À 100 et 40 bb, les ranges sont construites à partir des fréquences publiées (artgto, VIP-Grinders, Preflop Wizard) : l'ordre des mains pour atteindre ces fréquences est un choix, ce n'est pas une sortie de solveur. À 20 bb (relance tapis et paiement d'un tapis) et à 10 bb (payer un tapis), elles sont calculées (`calculs/relances/`, équilibre simplifié contre une seule range adverse, sans ICM). Les payes de la grosse blinde à 20 bb sont une estimation.
