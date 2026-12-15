# Audit du TP3 — 15 décembre 2026

Contrôles effectués sur la version locale. Le TP est prêt à être relu, pas rendu.

| Consigne | Résultat |
|---|---|
| 1. GeoJSON et projection | 96 chemins SVG valides, geoConicConformal, centre demandé et scale(2800), contours dans le viewBox |
| 2. CSV et jointure | 5 299 lignes, 704 DEEE dont 672 métropolitaines. Démarrage en 2011. C_DEPT correspond à properties.code. |
| 3. Types | Codes texte, parseFloat après remplacement de la virgule, distinction zéro/null |
| 4. Échelle | scaleQuantize, cinq couleurs séquentielles, extent des valeurs. Domaine commun ou annuel. Légende synchronisée. |
| 5. Tooltip | Survol réel du Rhône en 2011 : 8 456,55 t, position à 12 px du curseur. Masquage au départ du curseur testé. |
| 6. Multi-années | 7 années réellement présentes, 96 valeurs par année, aucun doublon de clé et aucune donnée manquante. |
| 7. drawMap | Réutilisation des 96 mêmes éléments SVG, transition de 400 ms. |
| 8. Slider | Sept positions, étiquette actualisée, valeurs et couleurs vérifiées en parcourant toutes les années. |

## Contrôles supplémentaires

- 14 combinaisons année/échelle vérifiées dans Chrome : 0 erreur sur les 1 344 correspondances valeurs/couleurs.
- Exemples 2011 : Ain (01) 4 182,63 t ; Corse-du-Sud (2A) 470 t ; Haute-Corse (2B) 1 407,70 t.
- Totaux : 210 222,27 t en 2009 ; 262 172,69 t en 2011 ; 425 845,07 t en 2021.
- Les données sont chargées depuis des fichiers locaux. Le serveur HTTP fonctionne.
- Les seuils de la légende respectent la précision au centième des données.
- Le cadrage conserve la Corse et les départements du continent. Pas de débordement horizontal constaté sur le viewport Chrome 1470 × 695. Défilement vertical nécessaire pour voir le bas de la page.

## Choix

L'échelle commune facilite la comparaison temporelle ; l'échelle annuelle fait mieux ressortir les différences spatiales. Les deux sont calculées depuis les données et le mode est indiqué.
Le total annuel et le détail d'évolution depuis 2009 complètent la carte, sans changer l'objectif du TP.
Le support ne demande pas de normalisation par population : les tonnages restent bruts.

## Avant rendu

Relire le code en binôme. Vérifier la lisibilité sur d'autres tailles d'écran. Après accord, créer le dépôt distant, activer un hébergement statique, vérifier le lien public et déposer les deux liens Tomuss.

Aucun dépôt distant, aucune soumission Tomuss et aucun contact avec Merieme.
