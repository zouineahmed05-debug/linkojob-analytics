# LinkoJob Analytics — Back-End

API Node.js / Express / MongoDB (Mongoose) pour l'application LinkoJob Analytics — analyse du marché de l'emploi au Maroc à partir de vraies données d'offres et d'entreprises.

## Installation

```bash
cd backend
npm install
cp .env.example .env
# édite .env : renseigne MONGO_URI avec tes identifiants MongoDB (Atlas ou serveur dédié)
npm run dev
```

Le serveur démarre sur `http://localhost:5000`.

- API : `http://localhost:5000/api`
- Documentation Swagger : `http://localhost:5000/api-docs`
- Healthcheck : `http://localhost:5000/health`

## Architecture

```
src/
  config/       → connexion MongoDB, config Swagger
  models/       → schémas Mongoose (Job, Company)
  services/     → logique métier / requêtes Mongo (aggregation, filtres...)
  controllers/  → reçoivent req/res, appellent les services
  routes/       → définition des endpoints + doc Swagger
  validators/   → règles express-validator
  middleware/   → gestion des erreurs, 404, validation
  utils/        → filtres combinés (période/domaine/contrat/ville),
                  normalisation des secteurs/contrats/villes, ApiError,
                  ApiResponse, pagination, asyncHandler
```

## Filtres combinés

La plupart des endpoints de lecture acceptent, en query string, une combinaison de :

| Paramètre | Exemple | Description |
|---|---|---|
| `startDate` / `endDate` | `2026-01-01` | Période (format `YYYY-MM-DD`) |
| `domain` | `Informatique & Tech` | Domaine, tel que renvoyé par `GET /domains` |
| `contract` | `CDI` | Type de contrat, tel que renvoyé par `GET /dashboard/contracts` |
| `city` | `Casablanca` | Ville, tel que renvoyé par `GET /cities` |

Voir `src/utils/statsFilters.js` — la classification par domaine/contrat reproduit exactement la même logique de priorité que celle utilisée pour l'affichage (`sectorMapping.js` / `contractMapping.js`), afin que les chiffres restent cohérents partout sur le site.

## Endpoints principaux

- `GET /api/dashboard/stats|sectors|cities|contracts|remote|experience|education|top-companies|top-skills|date-range`
- `GET/POST /api/jobs`, `GET/PUT/DELETE /api/jobs/:id`
- `GET/POST /api/companies`, `GET/PUT/DELETE /api/companies/:id`, `GET /api/companies/:id/jobs`
- `GET /api/domains`, `GET /api/domains/:name`, `GET /api/domains/:name/jobs`
- `GET /api/cities`, `GET /api/cities/:name`, `GET /api/cities/:name/jobs`
- `GET /api/trends/monthly|growing-sectors|top-skills`

Détail complet des paramètres (filtres, pagination, tri) : voir Swagger (`/api-docs`) ou la collection Postman fournie dans `/postman`.

## Sécurité

`helmet`, CORS restreint à `CLIENT_URL`, `express-mongo-sanitize` (anti-injection Mongo), limite de requêtes par IP (`express-rate-limit`), validation des entrées (`express-validator`).
