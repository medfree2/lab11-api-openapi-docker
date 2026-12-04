# Rapport du Lab 11 — Documentation, tests et Docker

## Problème traité et résultat

Une API doit être décrite, testable et reproductible sans réinstaller Java, Node.js et PHP sur le poste. Trois implémentations du même contrat produit sont livrées avec documentation OpenAPI, collections Postman et conteneurs reliés à MySQL.

## Architecture et responsabilités

```mermaid
flowchart TD
 C["Client HTTP : Swagger ou Postman"] --> S["Spring Boot : contrôleur et JPA"]
 C --> E["Express : routes et mysql2"]
 C --> L["Laravel : contrôleur et Eloquent"]
 S --> D["MySQL : produits persistants"]
 E --> D
 L --> D
```

Les contrôleurs traduisent les requêtes en opérations métier et réponses HTTP. La validation précède les écritures. Les requêtes Express sont paramétrées ; JPA et Eloquent assurent la persistance des autres API. Le contrat commun définit les données échangées, sans imposer le même mécanisme interne aux trois technologies.

## Contrat et choix expliqués

| Opération | Effet attendu | Erreur ou vérification |
| --- | --- | --- |
| GET collection | Liste ordonnée par identifiant | 401 sans clé |
| POST | Produit créé, 201 | 400 Spring/Express, 422 Laravel si données invalides |
| GET identifiant | Relecture du produit, 200 | 404 si absent |
| PUT | Remplacement du nom et du prix | 404 si absent |
| PATCH prix | Modification du prix ; nom conservé | Prix négatif ou trop précis refusé |
| DELETE | Suppression, 204 sans corps | 404 après suppression |

Le prix zéro est accepté. Le maximum est 99999999.99 et la précision maximale est deux décimales. Les différences 400/422 sont documentées et vérifiées explicitement. La clé Bearer de démonstration est générée localement ; il ne s’agit pas d’un système d’authentification utilisateur JWT.

## Documentation livrée

- [README principal](README.md) : installation, ports, routes, commandes et captures.
- [Contrat OpenAPI commun](openapi/openapi.yaml) et descriptions propres aux trois technologies.
- [Collections et environnements Postman](postman/) : identifiant mémorisé après création.
- [Validation Docker et rapports Newman](docs/VALIDATION_DOCKER.md).
- [Captures réelles intégrées](README.md#captures-après-exécution).

## Tests et preuves

La validation historique documentée a réussi : 4 tests Spring, 5 Express, 4 Laravel, 18 requêtes HTTP et 36 assertions Newman. Les rapports correspondants restent conservés dans le dépôt et sont identifiés par leur exécution source.

La suite supplémentaire [contrat HTTP](verification/contrat_http.py) effectue **18 contrôles par API, soit 54**, après démarrage réel avec MySQL. Elle vérifie aussi les corps JSON et les changements relus : un statut 200 seul ne suffit pas. Elle produit un rapport JSON et un XML de tests dans `results/contracts/`. Son résultat courant doit être lu dans l’exécution CI du commit concerné ; l’ajout du script n’est pas présenté comme une réussite de test.

## Reproduction et diagnostic

Suivre le démarrage du README, puis charger la clé du fichier local dans l’environnement et lancer `python verification/contrat_http.py`. Le test utilise exclusivement les ports locaux du laboratoire ; il crée un produit au nom unique et nettoie son identifiant dans un bloc de finalisation.

En cas d’échec : vérifier `docker compose ps`, la santé MySQL, puis les journaux du service concerné. Un refus 401 peut révéler une clé différente ; il ne faut pas supprimer le contrôle d’accès pour faire passer les tests. Les rapports ne stockent aucun en-tête d’autorisation.

## Bilan et limites

Le Compose isole les services et conserve les données dans un volume. Les Dockerfiles à plusieurs étapes limitent les fichiers livrés. Les tailles réellement mesurées figurent dans le rapport Docker ; aucune taille cible non atteinte n’est annoncée. Le lancement est local, sans prétention d’hébergement permanent. Une utilisation en production demanderait notamment HTTPS, gestion dédiée des secrets, sauvegardes et politique d’accès adaptée.
