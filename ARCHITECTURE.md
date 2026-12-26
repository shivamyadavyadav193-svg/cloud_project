# CloudWise architecture

```mermaid
flowchart TD
  U[Student / Startup user] --> FE[Next.js frontend on Vercel]
  FE --> API[Next.js serverless API routes]
  API --> ENG[CloudWise estimation engine]
  ENG --> CFG[config/cloud.ts\nABES rate card + system parameters]
  API --> DB[(Neon PostgreSQL\nSaved scenarios)]
  API --> H[/GET api health/]
  FE --> CH[Charts: Recharts]
```

## Main request flow
1. User enters workload parameters and 24 hourly request rates.
2. Frontend sends JSON to `POST /api/estimate`.
3. The server validates input and runs recommendation, cost and scaling calculations.
4. Results are returned as JSON and rendered in the dashboard.
5. Save action persists scenario JSON in Neon; `/scenario/:id` is shareable.
