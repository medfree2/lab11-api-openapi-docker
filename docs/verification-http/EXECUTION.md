# Validation HTTP complémentaire

Exécution du 4 décembre 2026 : [workflow 47348415877](https://github.com/medfree2/lab11-api-openapi-docker/actions/runs/47348415877), commit applicatif `5dd2572f40a5c8033038e7964dd859afee577c4b`.

**54 contrôles réussis, 0 échec : 18 pour Spring Boot, 18 pour Express et 18 pour Laravel.** Les API ont été démarrées réellement dans Docker avec MySQL. Les suites propres aux trois langages ont également réussi dans cette exécution.

Les [résultats JSON](resultats.json) précisent les statuts attendus et obtenus pour chaque requête. Le [rapport XML](contrat-http.xml) conserve les noms des contrôles et leurs durées. Ces fichiers sont issus de l’artefact du workflow, sans résultats inventés.

Scénarios : santé SQL ; lecture sans clé ; écriture avec clé invalide ; nom vide ; prix négatif ; précision excessive ; dépassement du montant ; nom trop long ; création au prix zéro ; lecture ; PATCH conservant le nom ; PUT ; liste ordonnée ; modification relue ; suppression avec corps vide ; GET, PUT et DELETE après suppression.

Les tests créent puis nettoient leurs propres identifiants. Les preuves ne conservent ni clé API ni en-tête d’authentification. Les captures déjà intégrées au README restent associées à leur exécution source distincte.
