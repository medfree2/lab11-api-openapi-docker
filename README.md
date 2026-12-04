# LAB 11 — Documentation, tests et conteneurisation des API REST

Ce dépôt contient trois API de produits fonctionnelles : **Spring Boot, Express.js et Laravel**, une base MySQL, les descriptions OpenAPI, les collections Postman, les tests Newman et les images Docker construites par plusieurs étapes.

## 1. Prérequis et installation

Installer **Git, Python 3, Docker Desktop avec Compose et Node.js 22**. Docker doit être démarré et la virtualisation activée. Les ports 8080, 3000 et 8000 doivent être libres. Les runtimes Java et PHP ne sont pas nécessaires sur le poste si les applications sont lancées dans Docker.

Depuis PowerShell :

```powershell
git clone https://github.com/medfree2/lab11-api-openapi-docker.git
cd lab11-api-openapi-docker
python scripts/setup.py
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 240
docker compose ps
```

Le script de préparation crée le fichier **`.env`** et génère les paramètres MySQL, `API_KEY` et `APP_KEY`. Il conserve un fichier existant. Ne jamais publier ce fichier ni copier sa clé dans une capture.

## 2. Configuration et accès aux services

| Service | Adresse | Configuration et données |
| --- | --- | --- |
| Spring Boot / Java 21 | http://localhost:8080/api/products | JPA, Hikari, MySQL |
| Express / Node.js 22 | http://localhost:3000/api/products | mysql2 et requêtes paramétrées |
| Laravel / PHP 8.4 | http://localhost:8000/api/products | Eloquent, PHP-FPM et nginx |
| MySQL 8.4 | Réseau interne Compose, port 3306 | Base `products_db`, volume `mysql-data` |

Les applications reçoivent `DB_HOST=mysql`, `DB_DATABASE=products_db`, `DB_USERNAME=lab_user`, `DB_PASSWORD` et `API_KEY` depuis Compose. Spring utilise aussi `DB_URL`. Laravel reçoit `APP_KEY`, `APP_ENV=production` et `APP_DEBUG=false`.

Chaque API dispose de `GET /api/health` qui vérifie SQL. Les services attendent la santé MySQL avant leur démarrage. Seules les interfaces locales 127.0.0.1 sont exposées ; MySQL reste privé.

## 3. Documentation OpenAPI et Swagger UI

| Backend | Spécification livrée | Interface interactive |
| --- | --- | --- |
| Spring Boot | [spring-openapi.yaml](openapi/spring-openapi.yaml) | http://localhost:8080/swagger-ui/index.html |
| Express.js | [openapi.yaml](express-api/docs/openapi.yaml) | http://localhost:3000/api-docs |
| Laravel | [laravel-openapi.yaml](openapi/laravel-openapi.yaml) | http://localhost:8000/api/documentation |

Springdoc génère également `/v3/api-docs`. Express expose `/openapi.json` avec swagger-jsdoc et swagger-ui-express. L5-Swagger génère la description Laravel depuis les attributs PHP ; son [export réel](openapi/laravel-generated.json) est versionné. Le [contrat commun](openapi/openapi.yaml) facilite la comparaison. Les fichiers YAML utilisent la syntaxe JSON, valide en YAML 1.2.

Valider les cinq descriptions et les six opérations protégées dans chacune :

```powershell
npm ci
node scripts/validate-openapi.cjs
```

Le rapport est écrit dans `results/openapi-validation.json`. La validation vérifie les références, le mécanisme Bearer, les paramètres de chemin, les corps JSON et la réponse de suppression.

## 4. Contrat HTTP et exemples

Toutes les routes produit exigent `Authorization: Bearer <API_KEY>`. La santé et Swagger restent accessibles pour la démonstration. Dans Swagger, utiliser **Authorize** avec la clé locale.

| Méthode | Route | Réponse de succès |
| --- | --- | --- |
| GET | `/api/products` | 200 et tableau trié par identifiant |
| POST | `/api/products` | 201 et produit créé |
| GET | `/api/products/{id}` | 200 et produit |
| PUT | `/api/products/{id}` | 200, nom et prix remplacés |
| PATCH | `/api/products/{id}/price` | 200, prix modifié et nom conservé |
| DELETE | `/api/products/{id}` | 204, aucun corps |

Exemple de création :

```json
{"name":"Clavier mécanique","price":79.99}
```

Exemple de modification partielle du prix :

```json
{"price":99.99}
```

Le nom est obligatoire et limité à 255 caractères. Le prix doit être positif ou nul, inférieur ou égal à 99999999.99, avec au plus deux décimales. Les écritures invalides répondent **400 sous Spring/Express et 422 sous Laravel**. Une clé absente ou invalide répond 401 et un produit absent répond 404.

Les exercices du support sont couverts par le PATCH du prix, les essais Postman correspondants, le Bearer documenté et l’isolation des étapes Docker. La clé API est une protection pédagogique ; elle ne remplace pas une authentification utilisateur.

## 5. Postman et Newman : procédure complète

Importer les collections et l’environnement correspondant :

| Backend | Collection exportée | Environnement |
| --- | --- | --- |
| Spring | [Collection](postman/spring.postman_collection.json) | [Environnement](postman/spring.postman_environment.json) |
| Express | [Collection](postman/express.postman_collection.json) | [Environnement](postman/express.postman_environment.json) |
| Laravel | [Collection](postman/laravel.postman_collection.json) | [Environnement](postman/laravel.postman_environment.json) |

Renseigner localement `API_KEY` et sélectionner l’environnement. `baseUrl` désigne le port de l’API. La création mémorise `productId`, utilisé pour PUT, PATCH et DELETE. Exécuter la collection dans l’ordre sur la base dédiée au lab.

Chaque collection comprend **19 requêtes et 29 assertions** : santé, accès refusés, validation du nom et du prix, CRUD, relecture, conservation du nom après PATCH, corps 204 vide et 404 après suppression. Les prix négatifs, trop précis et hors limites sont explicitement testés.

Pour exécuter les trois collections dans PowerShell sans afficher la clé :

```powershell
npm ci
$ligne = Get-Content .env | Where-Object { $_ -like "API_KEY=*" }
$env:API_KEY = $ligne.Substring(8)
npm run test:api
python verification/contrat_http.py
Remove-Item Env:API_KEY
```

Newman génère **HTML, JSON et XML** par API et un `bilan.json` dans `results/newman/`. La clé est masquée avant conservation des rapports. Les échecs d’assertion rendent la commande non réussie. La suite HTTP indépendante effectue 54 contrôles sur les API et MySQL réellement démarrés.

## 6. Tests propres aux trois technologies

Les commandes suivantes sont exécutées par la CI avant le job Docker :

| Technologie | Commandes depuis la racine | Couverture |
| --- | --- | --- |
| Spring | `mvn -B -f spring-api/pom.xml verify` | JUnit et MockMvc, CRUD, accès, validation, OpenAPI et santé |
| Express | `npm ci --prefix express-api`, `npm run lint --prefix express-api`, `npm test --prefix express-api` | node:test, Supertest, CRUD, précision et erreurs SQL sans fuite |
| Laravel | `composer install --working-dir=laravel-api`, puis dans ce dossier `php artisan test` | PHPUnit, authentification, CRUD, validation, documentation |

Pour lancer Laravel hors Docker, préparer son `.env` à partir du fichier d’exemple et exécuter `php artisan key:generate`. Les dépendances PHP requises sont indiquées dans son `composer.json`.

Les [54 contrôles HTTP déjà exécutés](docs/verification-http/EXECUTION.md) et la [validation Docker historique](docs/VALIDATION_DOCKER.md) conservent leurs révisions sources. La [nouvelle validation complète](docs/reprise-lab11/VALIDATION.md) a réussi : **13 tests applicatifs, 57 requêtes Newman, 87 assertions et 54 contrôles HTTP**, sans échec. Les rapports XML des trois collections, le bilan JSON et les mesures Docker sont conservés avec la révision testée.

## 7. Construction, optimisation et déploiement Docker

Les [Dockerfiles Spring](spring-api/Dockerfile), [Express](express-api/Dockerfile), [Laravel](laravel-api/Dockerfile) et le [Compose](docker-compose.yml) sont commentés.

| Image | Construction | Image exécutée |
| --- | --- | --- |
| Spring | Maven et JDK compilent le JAR | JRE Alpine, utilisateur dédié |
| Express | `npm ci --omit=dev` dans une étape isolée | Node Alpine, utilisateur node |
| Laravel PHP | Composer sans dépendances de développement et génération Swagger | PHP-FPM Alpine 3.22, utilisateur lab, sans Composer |
| Laravel nginx | Ressources publiques issues du build | Serveur HTTP séparé |

Les `.dockerignore` excluent les secrets, dépendances locales et fichiers de tests du contexte. MySQL initialise le schéma et les données au premier démarrage du volume ; la migration ne dépend pas d’une base disponible pendant le build.

```powershell
docker compose build
docker compose up -d --wait --wait-timeout 240
docker compose logs --tail 50 spring-api express-api laravel-php laravel-api
docker image ls
docker compose down
```

Le volume persiste après `down`. `down -v` efface volontairement les données du laboratoire. Les builds et déploiements sont vérifiés dans GitHub Actions avec Docker et MySQL. Il s’agit d’un environnement local reproductible, pas d’un site public permanent.

L’optimisation Laravel utilise un runtime Alpine 3.22 avec les paquets officiels PHP 8.4 et les seules dépendances de production. Aucun compilateur ni Composer ne reste dans cette image. Le contrôle `python verification/tailles_images.py` enregistre la valeur `Size` retournée par Docker pour chaque image. Sur le runner utilisé, PHP-FPM représente **22,3 Mo de contenu et 134 Mo d’occupation disque** ; nginx représente 28,8 Mo de contenu et 102 Mo sur disque. PHP-FPM occupait auparavant 225 Mo sur disque dans le même type d’environnement. Le garde-fou sur la valeur `Size` ne prouve pas une occupation disque inférieure à 120 Mo : **cette cible disque reste non atteinte**. Le [rapport détaillé](docs/VALIDATION_DOCKER.md) distingue les mesures et leurs sources.

## 8. Correspondance avec la grille du support

| Critère du support | Points | Livrables vérifiables |
| --- | ---: | --- |
| OpenAPI | 5 | Trois descriptions, Swagger UI et validation des spécifications |
| Postman et Newman | 4 | Trois collections, trois environnements, assertions et rapports |
| Tests unitaires | 3 | Suites Java, Node et PHP dans chaque dossier `test` ou `tests` |
| Dockerfiles et optimisation | 4 | Builds par étapes, production et mesures réelles |
| Compose et santé | 2 | MySQL, trois API et contrôles SQL/HTTP |
| README et livrables | 2 | Installation, configuration, commandes, résultats et six captures |

Le [rapport du laboratoire](RAPPORT.md) explique l’architecture, les choix et les limites. La [provenance](docs/PROVENANCE.md) décrit la réutilisation des projets précédents. Le workflow [Validation complète](.github/workflows/verify.yml) exige le succès des trois suites avant de construire et tester les conteneurs.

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

