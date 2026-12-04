# Lab 11 — Documentation, tests et conteneurisation des API REST

## Lancement, configuration et test de l’API

Depuis la racine du dépôt, avec Docker Compose, Python 3 et Node.js 22 disponibles :

```powershell
python scripts/setup.py
docker compose up -d --build --wait --wait-timeout 240
docker compose ps
npm ci
$ligne = Get-Content .env | Where-Object { $_ -like "API_KEY=*" }
$env:API_KEY = $ligne.Substring(8)
npm run test:api
python verification/contrat_http.py
Remove-Item Env:API_KEY
```

Le script de préparation génère le fichier local `.env` sans afficher ses secrets. Spring écoute sur 8080, Express sur 3000 et Laravel sur 8000. Les commandes par technologie, les routes, les erreurs attendues et les captures figurent plus bas. [Rapport du laboratoire](RAPPORT.md).

## Rapport et vérification du contrat

Le [rapport complet de ce laboratoire](RAPPORT.md) explique les choix, les preuves d’exécution et les limites. La [suite HTTP complémentaire](verification/contrat_http.py) vérifie **54 contrôles** sur les trois API démarrées avec MySQL : accès refusés, validation, prix zéro, précision, relecture, PATCH, PUT et suppression. Les rapports JSON/XML sont conservés dans les artefacts de validation, sous `results/contracts/`. **Résultat exécuté : 54 contrôles réussis, aucun échec.** [Rapport JSON](docs/verification-http/resultats.json) · [Rapport XML](docs/verification-http/contrat-http.xml) · [Provenance](docs/verification-http/EXECUTION.md).

## Guide de lecture et livrables

Ce README est le document principal du laboratoire. Il présente le lancement des trois API, leur contrat HTTP, les tests exécutés et les captures des applications.

| Livrable | Fichiers et preuves |
| --- | --- |
| API Spring Boot, Express et Laravel | [Spring](spring-api/), [Express](express-api/), [Laravel](laravel-api/) |
| Documentation et essais interactifs | [Contrat OpenAPI](openapi/openapi.yaml), interfaces Swagger décrites ci-dessous |
| Tests Postman automatisés | [Collections et environnements](postman/), [rapports Newman réels](docs/integration/newman/) |
| Conteneurisation | [Configuration Docker Compose](docker-compose.yml), Dockerfiles dans chaque API |
| Résultats exécutés | [Validation Docker et tests](docs/VALIDATION_DOCKER.md) : 13 tests applicatifs, 18 requêtes HTTP et 36 assertions Newman réussis |
| Captures après exécution | [Six captures intégrées ci-dessous](#captures-après-exécution), [provenance](docs/preuves-captures/execution.json) |

## Bilan du laboratoire

Les trois API exposent le même CRUD et démarrent avec MySQL dans Docker. Les essais couvrent les succès, la validation, le refus sans clé et la ressource absente après suppression. Les tailles d’images réellement mesurées et les limites sont détaillées dans le rapport de validation ; les commandes de reproduction figurent dans les sections suivantes.

## Objectif

Trois API produit fonctionnellement comparables : Java 21 / Spring Boot 3.5 / JPA, Node.js 22 / Express 5 / mysql2, PHP 8.4 / Laravel 12 / Eloquent. Les trois utilisent MySQL 8.4, la même table et les mêmes données. L’historique des projets précédents est expliqué dans [PROVENANCE.md](docs/PROVENANCE.md).

## Démarrage sous Windows

Installer Docker Desktop avec Docker Compose, Git et Python 3. La virtualisation matérielle doit être active pour Docker Desktop. Les trois runtimes n’ont pas besoin d’être installés sur Windows lorsqu’on utilise les conteneurs.

Dans PowerShell :

```powershell
git clone https://github.com/medfree2/lab11-api-openapi-docker.git
cd lab11-api-openapi-docker
python scripts/setup.py
docker compose up -d --build --wait --wait-timeout 240
docker compose ps
```

Le script crée `.env` avec des valeurs aléatoires pour la base, la clé API et APP_KEY. Il refuse d’écraser un fichier existant et n’affiche pas les secrets. MySQL n’est pas exposé sur un port hôte. Les API écoutent uniquement sur l’interface locale.

| API | Produits | Documentation interactive | Description exportée |
| --- | --- | --- | --- |
| Spring Boot | http://localhost:8080/api/products | http://localhost:8080/swagger-ui/index.html | /v3/api-docs |
| Express | http://localhost:3000/api/products | http://localhost:3000/api-docs | /openapi.json |
| Laravel | http://localhost:8000/api/products | http://localhost:8000/api/documentation | /docs/api-docs.json |

## Contrat HTTP et sécurité

| Méthode | Route | Réponse |
| --- | --- | --- |
| GET | `/api/health` | 200 si la connexion SQL répond |
| GET | `/api/products` | 200, tableau trié par ID |
| POST | `/api/products` | 201, produit créé |
| GET | `/api/products/{id}` | 200 / 404 |
| PUT | `/api/products/{id}` | 200, nom et prix remplacés |
| PATCH | `/api/products/{id}/price` | 200, seul le prix change |
| DELETE | `/api/products/{id}` | 204, corps vide |

Toutes les routes produit demandent `Authorization: Bearer <API_KEY>`. La santé et les interfaces de documentation restent consultables sans clé. Saisir la clé locale dans le bouton d’autorisation Swagger ou dans l’environnement Postman, jamais dans un fichier partagé. Ce mécanisme simple répond à l’exercice du Lab 11 ; il ne remplace pas les rôles et tokens Sanctum du Lab 10.

Corps de création / remplacement :

```json
{"name":"Clavier mécanique","price":79.99}
```

Le nom est obligatoire, limité à 255 caractères, et le prix est positif ou nul avec au maximum deux décimales et 99999999.99. Les erreurs de validation renvoient 400 sous Spring/Express et 422 sous Laravel. Un identifiant absent renvoie 404 ; une clé absente ou invalide renvoie 401. Les requêtes SQL sont paramétrées et les messages d’erreur ne révèlent pas la connexion SQL.

## Documentation OpenAPI

`openapi/openapi.yaml` décrit les six opérations produit, leurs corps, schémas, codes de réponse et le mécanisme Bearer. Le contenu JSON des fichiers `.yaml` est du YAML 1.2 valide. Springdoc génère aussi sa description depuis les annotations Java. Express intègre swagger-jsdoc et swagger-ui-express. Laravel utilise L5-Swagger et les attributs OpenAPI des contrôleurs ; le fichier généré est conservé dans `openapi/laravel-generated.json`.

```powershell
npm ci
node scripts/validate-openapi.cjs
```

Les fichiers peuvent être importés dans Postman avec « Importer ». Les collections prêtes à l’emploi figurent dans `postman/` avec un environnement par backend. Renseigner localement `API_KEY` à partir du `.env`. La création enregistre automatiquement l’identifiant réutilisé par les requêtes suivantes.

## Tests

Java : `mvn -B -f spring-api/pom.xml verify`.  
Express : `npm ci --prefix express-api`, puis `npm run lint --prefix express-api` et `npm test --prefix express-api`.  
Laravel : `composer install --working-dir=laravel-api`, copier son `.env.example` vers `.env`, puis depuis `laravel-api`, `php artisan key:generate` et `php artisan test`.

Pour Newman, Node.js 22 est requis sur le poste de lancement. Les API doivent déjà tourner. Sous PowerShell :

```powershell
npm ci
$ligne = Get-Content .env | Where-Object { $_ -like "API_KEY=*" }
$env:API_KEY = $ligne.Substring(8)
npm run test:api
Remove-Item Env:API_KEY
```

Newman vérifie santé, refus sans clé, création, liste, consultation, remplacement, modification de prix, suppression et 404 après suppression. Il produit des rapports HTML et JSON dans `results/newman`. La clé est masquée dans les rapports sauvegardés. Le script `scripts/smoke.py` ajoute 18 requêtes HTTP réelles et conserve les réponses sans en-têtes sensibles.

## Docker et diagnostics

Les Dockerfiles utilisent plusieurs étapes, ne copient pas `.env`, les dépendances de développement ni les caches locaux. Spring et Express tournent sans utilisateur root. Laravel sépare FPM et nginx dans deux conteneurs ; la limite mémoire cumulée est de 512 MiB. Les trois API ont des contrôles de santé qui interrogent la base. Les données initiales sont créées par MySQL, pas pendant le build d’image.

```powershell
docker compose logs spring-api
docker compose logs laravel-php laravel-api
docker image ls
docker compose down
```

Les volumes sont conservés par `down`. La suppression volontaire du volume de test avec `down -v` remet le laboratoire à zéro. Ne pas connecter les scripts de mesure ou les tests à une base personnelle. La taille réelle des images est à lire dans `results/images.txt` ; la livraison ne prétend pas atteindre arbitrairement 100 ou 120 Mo.

## Vérification automatique et preuves

Le workflow **Validation complète** exécute les tests des trois langages, puis construit et démarre le Compose réel. Il vérifie les endpoints, lance Newman et conserve les rapports, journaux Docker et tailles des images comme artefacts GitHub Actions. La suite Laravel est rejouée sur un service MySQL de test distinct.

Les preuves d’exécution et les captures sont incluses dans `docs/` et accessibles par les liens de ce README. Les exécutions reproductibles sont également disponibles dans l’onglet Actions.

## Références

- [Consignes du Lab 11](https://mliaedu.toubkalit.com/student/courses/53/labs/512)
- [Springdoc](https://springdoc.org/)
- [L5-Swagger](https://github.com/DarkaOnLine/L5-Swagger)
- [Démarrage et santé Docker Compose](https://docs.docker.com/compose/how-tos/startup-order/)
- [Newman](https://github.com/postmanlabs/newman)

## Résultats vérifiés

La [validation Docker et Newman](docs/VALIDATION_DOCKER.md) a réussi : 13 tests applicatifs, 18 requêtes HTTP et 36 assertions Newman sans échec. Les rapports réels sont inclus.

## Captures après exécution

Les 6 captures ci-dessous proviennent des applications ou des rapports réellement exécutés, dans Docker sur un runner Linux avec Chromium.

[Exécution source](https://github.com/medfree2/lab11-api-openapi-docker/actions/runs/47202355392) · commit `8aa6f5303e32fe086dffb734193eed9ba151b342` · [provenance et empreintes](docs/preuves-captures/execution.json).

### Spring Boot : consultation réelle, HTTP 200

![Spring Boot : consultation réelle, HTTP 200](docs/captures/lab11-01.jpg)

### Spring Boot : création réelle, HTTP 201

![Spring Boot : création réelle, HTTP 201](docs/captures/lab11-02.jpg)

### Express : consultation réelle, HTTP 200

![Express : consultation réelle, HTTP 200](docs/captures/lab11-03.jpg)

### Express : création réelle, HTTP 201

![Express : création réelle, HTTP 201](docs/captures/lab11-04.jpg)

### Laravel : consultation réelle, HTTP 200

![Laravel : consultation réelle, HTTP 200](docs/captures/lab11-05.jpg)

### Laravel : création réelle, HTTP 201

![Laravel : création réelle, HTTP 201](docs/captures/lab11-06.jpg)

