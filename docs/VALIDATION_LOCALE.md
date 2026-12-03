# Validation locale du code

Exécution du 03/12/2026 :

- Spring Boot : 4 tests JUnit / MockMvc, aucun échec, compilation Java 21 et JAR généré.
- Express : 5 tests node:test / Supertest, aucun échec ; ESLint valide.
- Laravel : 4 tests PHPUnit, 14 assertions, aucun échec ; L5-Swagger génère la description.
- Contrats OpenAPI commun et Express : validation Swagger Parser réussie.

Ces tests locaux sont complétés par les workflows GitHub Actions : MySQL de test, Docker Compose, requêtes HTTP et Newman. Les journaux locaux se trouvent dans `local-tests/`.
