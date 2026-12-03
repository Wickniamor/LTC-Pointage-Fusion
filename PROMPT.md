# Créer « LTC · Pointage Fusion »

Tu es chargé de développer et de livrer une application web de travail en français pour une maison de ventes philatéliques. Romain doit pouvoir prendre une pile de pochettes, les scanner dans l’ordre où elles arrivent, les ranger dans la bonne consignation puis préparer la vente suivante. Le même outil sert à contrôler une consignation dont on connaît déjà la composition.

## Deux références, un nouveau produit

Étudie l’application de terrain https://rottweilert.github.io/LTC-Pointage-Lots/ et le pointage par consignation https://wickniamor.github.io/Pointage-consignations-LTC/. Lis leurs interfaces et leurs parcours. Utilise le premier comme référence pour l’organisation de l’écran et le second pour les règles métier. Crée un dépôt GitHub indépendant, un déploiement à la racine de ce dépôt et une clé de stockage propre. Livre une application statique utilisable sur un poste de travail, avec une mise en page adaptée aussi aux petits écrans. Les données de lots et les noms d’opérateurs sont traités sur l’appareil.

## Dessiner d’abord le poste de scan

Dès l’ouverture, présente le poste de travail, y compris si aucun classeur n’est chargé. Place les commandes de fichier et d’export dans le bandeau. Place le champ de douchette et le résultat de la dernière lecture côte à côte sur ordinateur. Mets les compteurs et la progression immédiatement en dessous. Présente la liste des lots avec ses filtres à côté des prochains lots attendus et des lectures récentes. Affiche la progression de la consignation et une jauge pour chaque format, avec pointés, attendus, restants et pourcentage. Une lecture reconnue affiche un verdict et un grand numéro. En cas d’écart entre le format scanné et le format sélectionné, permets de corriger et pointer, garder le format et pointer, mettre en attente ou annuler. Utilise de gros numéros lisibles, des libellés de résultat explicites et des couleurs associées. Propose un jeu de démonstration entièrement fictif.

## Construire un référentiel commun

Lis les fichiers XLS et XLSX localement. Propose la feuille, la ligne des en-têtes et les associations de colonnes, avec aperçu et correction. Identifie lot, reçu, consignation, statut, vente, expédition et paiement. Permets de reconnaître le format physique et une référence alternative de catalogue. Conserve les colonnes d’origine, notamment estimation et mise à prix. Quand statut et vente sont réunis, propose d’en extraire les parties identifiables, en conservant la donnée brute. Préserve les numéros de lot à six chiffres, y compris les zéros initiaux. Signale les références répétées, absentes ou ambiguës. Une vente vide ne prouve pas une expédition. Applique les règles de présence automatiquement dès l’import.

## Pointer, ranger et traiter les écarts

Accepte le clavier, la douchette avec Entrée, le collage de plusieurs numéros et la saisie manuelle. LOT140227, lot140227 et 140227 désignent le même lot. Résous une référence alternative seulement si elle est univoque. Une case cochée confirme immédiatement la présence physique. Permets aussi la sélection de tous les résultats filtrés et leur validation groupée.

En contrôle ciblé, indique la consignation réelle d’un lot trouvé en trop. En tri automatique d’une pile mixte, oriente chaque lot vers sa consignation et isole les lectures inconnues ou ambiguës. Donne le résultat après chaque lecture. Distingue doublon de scan, numéro inconnu, format invalide, lot non attendu selon son statut, lot en trop, restant et manquant après clôture. Les pointages ciblés et automatiques utilisent les mêmes présences. Offre annulation, historique horodaté, recherche de fiche, clôture et réouverture.

Permets aux opérateurs de se relayer et de retrouver leurs lectures. Rassemble les anomalies dans une file filtrable avec lot, consignations et vente quand elles sont connues. Permets d’enregistrer le traitement, sa note, son auteur et son historique. Un nouveau fait sur un cas traité doit pouvoir le rouvrir. Une décision sur une anomalie garde la trace de l’observation physique. Propose des étiquettes imprimables pour la table de tri et les lots à isoler.

## Préparer la vente suivante

Calcule les baisses par consignation sur le prix d’origine. Propose trois périmètres : tous, attendus, ou seulement pointés et confirmés. Après la baisse, arrondis au multiple de 5 € supérieur ou égal, sans décimales. Ainsi 23 € donne 25 €, 47 € donne 50 € et 50 € reste 50 €. Montre ancien prix, nouveau prix et exclusions avant validation.

Permets de gérer les ventes manuellement. Affecte une destination à des lots pointés et confirmés ou à des lots dont le nouveau prix a été validé. Lors de l’export, propose les affectations du lot, une destination commune ou la vente d’origine. Autorise le changement de vente seul, la baisse seule ou les deux. Exporte les pointés seuls sur demande, avec le choix d’inclure les anomalies. Produis les bilans Excel par consignation, globaux et de tri. Pour Sellof, propose le chargement d’un modèle et la correspondance des colonnes. Distingue le contrôle du classeur généré de son acceptation réelle par Sellof.

## Livrer et vérifier

Conserve le travail au rechargement, indique l’état de sauvegarde et offre une sauvegarde et une restauration JSON. Vérifie le parcours avec deux consignations, un zéro initial, deux formats, une référence alternative, une double lecture, une erreur de rangement et un lot expédié. Vérifie aussi une relève d’opérateur, le traitement d’une anomalie, les cases manuelles, le changement de vente et la valeur effectivement écrite dans l’Excel après arrondi. Livre trois liens vérifiables : l’application publiée, son dépôt séparé et le présent prompt.

