# Ranges MTT

Logiciel d'étude des ranges préflop pour les tournois de poker (MTT) : une grille de mains par position et par tapis (100, 40 et 20 grosses blindes), un mode entraînement qui explique chaque réponse, et un onglet « Cotes et equity » (théorie en 10 chapitres, calculateur, exercices avec de vraies cartes, 12 études de cas reliées aux tableaux de ranges).

## Télécharger

Le programme Windows est dans le dossier [`telecharger`](telecharger/). Double-clic pour le lancer, rien à installer. Windows peut afficher un avertissement : « Informations complémentaires », puis « Exécuter quand même ».

## Mises à jour

Le programme vérifie au démarrage s'il existe une nouvelle version dans ce dépôt (`version.json`), et le bouton « Mettre à jour » fait la même vérification à la demande. Sans connexion, il garde la dernière version installée.

## Sources et calculs

- Ouvertures à 100 bb : ranges de solveur 9 joueurs de RangeConverter (cash, sans ante), recoupées avec Preflop Wizard (MTT).
- Ouvertures à 50 et 40 bb : limites de Preflop Wizard, paires et as complétés avec RangeConverter.
- Tapis ou coucher à 20, 15 et 10 bb : équilibre de Nash calculé (9 joueurs, tapis égaux, ante de grosse blinde, chip EV, sans ICM, relances multiples ignorées), comparé à Preflop Wizard et PokerExplore.
- Pourcentages de victoire : simulation, 30 000 donnes par main contre une main au hasard et contre les 10 % meilleures mains ; matrice main contre main à 12 000 donnes par paire.

- Equity contre la range de tapis adverse (onglet Cotes et equity) : matrice main contre main pondérée par les fréquences de tapis calculées (`calculs/eqr.js`).
- Cotes implicites, SPR, ICM (Malmuth-Harville) : formules standard, calculées dans le programme.

À utiliser pour étudier, hors des tables.
