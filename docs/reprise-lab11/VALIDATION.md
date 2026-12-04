# Validation de la reprise du Lab 11

[Exécution 47354722013](https://github.com/medfree2/lab11-api-openapi-docker/actions/runs/47354722013) du 4 décembre 2026, commit applicatif `269c4b966c96d63b3b0c95b142987ea230e79864`. Les trois suites et le job Docker ont réussi.

| Vérification | Résultat exécuté | Preuve |
| --- | --- | --- |
| Tests Spring, Express et Laravel | 4 + 5 + 4 tests réussis | Artefacts natifs de la même exécution |
| Spécifications OpenAPI | 5 fichiers valides, 6 opérations protégées par fichier | [Rapport](openapi-validation.json) |
| Newman Spring | 19 requêtes, 29 assertions, 0 échec | [XML](spring.xml) |
| Newman Express | 19 requêtes, 29 assertions, 0 échec | [XML](express.xml) |
| Newman Laravel | 19 requêtes, 29 assertions, 0 échec | [XML](laravel.xml) |
| Contrat HTTP réel | 54 contrôles réussis sur Docker et MySQL | [JSON](contrat-http.json), [XML](contrat-http.xml) |

Le [bilan Newman](bilan-newman.json) provient du lanceur et les XML du rapporteur Newman, sans reconstitution des résultats. Les rapports HTML et JSON détaillés restent disponibles dans l’artefact `integration-results` de cette exécution.

## Optimisation mesurée de Laravel

Le runtime PHP-FPM est basé sur Alpine 3.22 avec les paquets PHP 8.4 de la distribution. Le build Composer reste isolé ; les applications ont été testées sur ce nouveau runtime.

| Image | Contenu indiqué par Docker | Occupation disque indiquée par Docker |
| --- | ---: | ---: |
| Laravel PHP-FPM | 22,3 Mo | 134 Mo |
| Laravel nginx | 28,8 Mo | 102 Mo |

L’image PHP-FPM précédente occupait 225 Mo sur disque selon le [rapport historique](../VALIDATION_DOCKER.md#validation-historique). Il s’agit d’une réduction observée sur le même type de runner, et non d’une comparaison du contenu compressé avec une occupation disque. Les deux images Laravel restent distinctes. **La cible de 120 Mo sur disque n’est pas déclarée atteinte.** Le fichier [tailles-laravel.json](tailles-laravel.json) conserve les octets de la valeur `Size` retournée par Docker ; cette valeur ne doit pas être confondue avec la colonne d’occupation disque du moteur utilisé.

## Documentation et reproduction

Le README est disponible à la racine en `README.md` et `README`, avec le même contenu. Chaque API possède aussi son propre README. La procédure complète comprend installation, configuration, build, tests, déploiement, diagnostics, limites et six captures d’applications.

Les captures conservent leur provenance antérieure : les opérations et interfaces qu’elles illustrent n’ont pas changé. Les mesures et nouveaux tests ci-dessus sont associés au commit de cette reprise. Les secrets sont exclus des preuves.
