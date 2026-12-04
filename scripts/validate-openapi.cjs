const assert = require('node:assert/strict');
const fs = require('node:fs');
const parser = require('@apidevtools/swagger-parser');

const fichiers = [
  'openapi/openapi.yaml',
  'openapi/spring-openapi.yaml',
  'express-api/docs/openapi.yaml',
  'openapi/laravel-openapi.yaml',
  'openapi/laravel-generated.json'
];
const operations = [
  ['/api/products', 'get'], ['/api/products', 'post'],
  ['/api/products/{id}', 'get'], ['/api/products/{id}', 'put'],
  ['/api/products/{id}', 'delete'], ['/api/products/{id}/price', 'patch']
];

(async () => {
  const bilan = [];
  for (const fichier of fichiers) {
    // Validation complète des références et des types par Swagger Parser.
    const spec = await parser.validate(fichier);
    assert.equal(spec.components.securitySchemes.apiKey.scheme, 'bearer');
    for (const [chemin, methode] of operations) {
      const operation = spec.paths[chemin]?.[methode];
      assert.ok(operation, fichier + ' : opération manquante ' + methode + ' ' + chemin);
      assert.ok(operation.security?.some(s => Object.hasOwn(s, 'apiKey')),
        fichier + ' : mécanisme Bearer manquant');
      if (chemin.includes('{id}')) {
        const params = [...(spec.paths[chemin].parameters || []), ...(operation.parameters || [])];
        assert.ok(params.some(p => p.name === 'id' && p.in === 'path' && p.required));
      }
      if (['post', 'put', 'patch'].includes(methode)) {
        assert.ok(operation.requestBody?.content?.['application/json']?.schema);
      }
    }
    assert.ok(spec.paths['/api/products/{id}'].delete.responses['204']);
    bilan.push({fichier, operations: operations.length, valide: true});
    console.log(fichier + ' : valide, 6 opérations sécurisées');
  }
  fs.mkdirSync('results', {recursive: true});
  fs.writeFileSync('results/openapi-validation.json', JSON.stringify(bilan, null, 2));
})().catch(erreur => {
  console.error(erreur.message);
  process.exitCode = 1;
});
