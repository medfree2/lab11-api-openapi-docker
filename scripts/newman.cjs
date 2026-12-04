// Exécuter les trois collections sur les seules API du laboratoire.
const fs = require('node:fs');
const path = require('node:path');
const newman = require('newman');

if (!process.env.API_KEY) {
  console.error("Définir API_KEY dans l’environnement avant les tests.");
  process.exit(1);
}
const dossier = 'results/newman';
fs.mkdirSync(dossier, {recursive: true});

async function executer(nom) {
  return new Promise(resolve => {
    newman.run({
      collection: require('../postman/' + nom + '.postman_collection.json'),
      environment: require('../postman/' + nom + '.postman_environment.json'),
      envVar: [{key: 'API_KEY', value: process.env.API_KEY}],
      timeoutRequest: 20000,
      reporters: ['cli', 'json', 'junit', 'htmlextra'],
      reporter: {
        json: {export: path.join(dossier, nom + '.json')},
        junit: {export: path.join(dossier, nom + '.xml')},
        htmlextra: {
          export: path.join(dossier, nom + '.html'),
          skipSensitiveData: true, omitHeaders: true,
          omitRequestBodies: true, omitResponseBodies: true
        }
      }
    }, (erreur, resume) => {
      // Retirer la clé des rapports écrits avant leur conservation comme preuves.
      for (const extension of ['json', 'xml', 'html']) {
        const fichier = path.join(dossier, nom + '.' + extension);
        if (fs.existsSync(fichier)) {
          const contenu = fs.readFileSync(fichier, 'utf8');
          fs.writeFileSync(fichier, contenu.split(process.env.API_KEY).join('[MASQUÉ]'));
        }
      }
      const statistiques = resume?.run?.stats;
      const echecs = resume?.run?.failures?.length ?? 1;
      resolve({
        api: nom,
        requetes: statistiques?.requests?.total ?? 0,
        assertions: statistiques?.assertions?.total ?? 0,
        assertionsEchouees: statistiques?.assertions?.failed ?? 0,
        reussi: !erreur && echecs === 0
      });
    });
  });
}

(async () => {
  const bilan = [];
  for (const nom of ['spring', 'express', 'laravel']) {
    bilan.push(await executer(nom));
  }
  fs.writeFileSync(path.join(dossier, 'bilan.json'), JSON.stringify(bilan, null, 2));
  if (bilan.some(r => !r.reussi)) process.exitCode = 1;
})().catch(() => {
  console.error("Impossible de terminer l’exécution Newman ; consulter les rapports.");
  process.exitCode = 1;
});
