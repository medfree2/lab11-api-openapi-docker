# Lab 11 — Six captures Windows après exécution

Lancer les commandes de démarrage du README depuis le dossier du projet. Exécuter un seul lab à la fois pour libérer les ports. Dans Swagger, autoriser localement la clé API, puis fermer la fenêtre d’autorisation avant de capturer. Le fichier `.env`, les mots de passe et les clés ne doivent pas apparaître.

| Fichier | Écran |
| --- | --- |
| `lab11-01.png` | **Services Docker** : PowerShell : docker compose ps après démarrage |
| `lab11-02.png` | **Swagger Spring** : localhost:8080/swagger-ui/index.html : GET /api/products exécuté, réponse 200 visible |
| `lab11-03.png` | **Swagger Express** : localhost:3000/api-docs : POST /api/products exécuté, réponse 201 visible |
| `lab11-04.png` | **Swagger Laravel** : localhost:8000/api/documentation : GET du produit créé, réponse 200 visible |
| `lab11-05.png` | **Suppression** : Postman ou Swagger : DELETE exécuté, réponse 204 puis GET du même ID, réponse 404 |
| `lab11-06.png` | **Tests Newman** : Terminal après npm run test:api, totaux de requêtes et assertions réussies |

Utiliser `Windows + Maj + S` et enregistrer les images en PNG. Envoyer les six fichiers dans le chat pour les intégrer dans `docs/captures/` et les afficher directement dans le README. Les captures de code ou de pages GitHub ne remplacent pas ces écrans d’exécution.

Dans Swagger, le bloc cURL généré peut contenir la clé Bearer même lorsque la fenêtre d’autorisation est fermée. Cadrer uniquement le code HTTP et le corps de réponse ; exclure le bloc cURL et les en-têtes d’authentification.
