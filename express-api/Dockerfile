# Étape de dépendances : npm ci utilise le verrou et exclut le développement.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
# Image finale : uniquement les dépendances de production et le code HTTP.
FROM node:22-alpine
WORKDIR /app
COPY --from=deps --chown=node:node /app/node_modules node_modules
COPY --chown=node:node src src
COPY --chown=node:node docs docs
# L’application ne s’exécute pas en root.
USER node
EXPOSE 3000
# La santé vérifie aussi la connexion SQL via le contrôleur.
HEALTHCHECK --interval=10s CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
CMD ["node","src/server.js"]
