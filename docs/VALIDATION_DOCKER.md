# Validation Docker du Lab 11

La [reprise complète validée](reprise-lab11/VALIDATION.md) ajoute les collections approfondies, les rapports XML et le runtime Laravel allégé.

## Validation historique

Exécution GitHub Actions du 3 décembre 2026, [numéro 47118947783](https://github.com/medfree2/lab11-api-openapi-docker/actions/runs/47118947783), commit applicatif `359507897299555a3db17d18f90705ecfed4422e`. La deuxième tentative du job d’intégration réussit après un refus temporaire HTTP 429 du registre Maven pendant la première construction.

- 13 tests applicatifs réussis : 4 Spring, 5 Express et 4 Laravel.
- Les 5 conteneurs démarrent et deviennent sains, y compris MySQL et le couple nginx/PHP-FPM.
- 18 requêtes du script HTTP réussies.
- Newman : 9 requêtes et 12 assertions par API, soit 27 requêtes et 36 assertions, sans échec.
- Les rapports HTML et JSON sont conservés dans [integration/newman](integration/newman).

| Image | Occupation disque rapportée par Docker | Taille du contenu |
| --- | --- | --- |
| Spring | 409 Mo | 130 Mo |
| Express | 289 Mo | 69,5 Mo |
| Laravel PHP-FPM | 225 Mo | 52,7 Mo |
| nginx | 102 Mo | 28,8 Mo |

La taille disque et la taille du contenu sont des mesures distinctes. Les images sont construites en plusieurs étapes ; aucune taille cible fictive n’est présentée comme atteinte. Les captures des fichiers et des tests figurent dans le README.
