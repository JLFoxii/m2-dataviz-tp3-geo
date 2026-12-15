# TP3 - Déchets électroniques en France

[Voir la carte interactive](https://jlfoxii.github.io/m2-dataviz-tp3-geo/)

Data Visualization — M2 Data Science — groupe 19

Le but du TP est de visualiser l'évolution du tonnage des DEEE collectés en déchèterie entre 2009 et 2021, par département métropolitain.

## Lancer le projet

Dans le dossier du TP :

```bash
python3 -m http.server 8773 --bind 127.0.0.1
```

Ouvrir http://127.0.0.1:8773/ dans le navigateur. Les données et D3 sont locales : pas de dépendance à une API au moment de la visualisation.

## Fonctionnement

- On récupère les départements en GeoJSON et les données du CSV.
- On filtre les DEEE et on associe les valeurs à chaque département avec le code C_DEPT.
- La virgule décimale du CSV est remplacée par un point avant parseFloat.
- On stocke les valeurs par année dans les propriétés du GeoJSON.
- Le slider appelle drawMap(annee) sans recharger les données.
- La couleur est calculée avec une échelle quantifiée à cinq classes. Par défaut, on garde les mêmes bornes pour comparer les années. On peut aussi choisir les bornes min/max de l'année.
- Le survol affiche le tonnage et le panneau à droite donne aussi l'évolution par rapport à 2009.

Un tonnage nul est une vraie valeur, pas une donnée absente. La carte ne représente que la métropole et des tonnages bruts, pas des quantités par habitant.

## Fichiers

- index.html : structure de la page
- style.css : mise en forme
- script.js : données, projection, carte et interactions
- data/ : CSV original et GeoJSON simplifié
- lib/ : D3.js 7.9.0 et sa licence
- verification.py : contrôles reproductibles sur les données
- AUDIT.md : vérifications réalisées avant la relecture

## Sources

- [Énoncé TP3 de Tabard](http://pluraldataviz.pages.univ-lyon1.fr/2026/tp3.html)
- [CM Visualiser l'espace](https://docs.google.com/presentation/d/1k7rtlpoeZLklOzmGcI-b1Eg5bH36OB5PGcKnRTc5tDQ/edit), diapositives 15, 63–68, 70.
- [ADEME — SINOE, tonnage en déchèterie](https://www.data.gouv.fr/fr/datasets/sinoe-r-tonnage-decheteries-par-type-de-dechet-et-departement/) (Licence Ouverte). [CSV original](https://data.ademe.fr/data-fair/api/v1/datasets/tonnage-decheterie-par-type-dechet-par-dept/data-files/SINOE14_TonnageDecheterieParTypeDechet.csv).
- [Métadonnées ADEME](https://data.ademe.fr/data-fair/api/v1/datasets/tonnage-decheterie-par-type-dechet-par-dept/schema?mimeType=application%2Fschema%2Bjson).
- [France GeoJSON](https://github.com/gregoiredavid/france-geojson), données INSEE et IGN Admin Express COG, édition 2018, Licence Ouverte selon le README du projet.

Projet préparé avec l'aide de ChatGPT, à revoir en binôme avant rendu.
