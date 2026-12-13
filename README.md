# Ranges MTT

Logiciel d'étude des ranges préflop pour les tournois de poker (MTT) : une grille de mains par position et par tapis, pour des tables à 9 ou à 6 joueurs, un mode entraînement qui explique chaque réponse, et un onglet « Cotes et equity » (théorie en 15 chapitres, calculateur, exercices avec de vraies cartes et mode chrono, 29 études de cas reliées aux tableaux de ranges, dont 6 aléatoires) et un onglet « Sources » qui compare les ranges 6 joueurs publiées en ligne (sites, guides, forums).

## Télécharger

Le programme Windows est dans le dossier [`telecharger`](telecharger/). Double-clic pour le lancer, rien à installer. Windows peut afficher un avertissement : « Informations complémentaires », puis « Exécuter quand même ».

## Mises à jour

Le programme vérifie au démarrage s'il existe une nouvelle version dans ce dépôt (`version.json`), et le bouton « Mettre à jour » fait la même vérification à la demande. Sans connexion, il garde la dernière version installée.

## Sources et calculs

- Ouvertures à 100 bb : ranges de solveur 9 joueurs de RangeConverter (cash, sans ante), recoupées avec Preflop Wizard (MTT).
- Ouvertures à 50 et 40 bb : limites de Preflop Wizard, paires et as complétés avec RangeConverter.
- Tapis ou coucher à 20 et 10 bb (le 15 bb a été retiré : trop proche du 10 bb) : équilibre de Nash calculé (9 joueurs, tapis égaux, ante de grosse blinde, chip EV, sans ICM, relances multiples ignorées), comparé à Preflop Wizard et PokerExplore.
- Pourcentages de victoire : simulation, 30 000 donnes par main contre une main au hasard et contre les 10 % meilleures mains ; matrice main contre main à 12 000 donnes par paire.

- Table à 6 joueurs : une place a la même range que la place à 9 joueurs qui a autant de joueurs derrière (UTG à 6 = Lojack à 9). Aucune source gratuite ne publie un solveur MTT 6 joueurs par tapis : tableaux déduits de ceux à 9 joueurs, et comparés dans l'onglet Sources à RangerPro, Preflop Wizard, BeyondGTO, BBZ et aux forums (Poker Académie, Club Poker, 2+2).
- Equity contre la range de tapis adverse (onglet Cotes et equity) : matrice main contre main pondérée par les fréquences de tapis calculées (`calculs/eqr.js`).
- Cotes implicites, SPR, ICM (Malmuth-Harville) : formules standard, calculées dans le programme.

À utiliser pour étudier, hors des tables.
