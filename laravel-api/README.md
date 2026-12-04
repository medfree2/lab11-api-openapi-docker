# Lab 11 — API Laravel

Ce sous-projet expose le CRUD produit et le PATCH du prix. Il utilise MySQL et protège les routes produit par une clé Bearer.

## Démarrer

Depuis la racine du dépôt, lancer `python scripts/setup.py`, puis `docker compose up -d --build --wait --wait-timeout 240`. Le fichier local `.env` configure SQL et `API_KEY` ; ne pas le versionner. L’API répond sur le port 8000, avec `/api/products` et `/api/health`.

## Tester

Avec les dépendances du runtime installées, depuis la racine :

```text
composer install --working-dir=laravel-api
cd laravel-api
php artisan test
```

La procédure Newman, les environnements Postman et les six captures sont dans le [README principal](../README.md). Le [rapport](../RAPPORT.md) documente les choix et limites. Les validations sont exécutées dans le workflow commun avant le démarrage Docker.
