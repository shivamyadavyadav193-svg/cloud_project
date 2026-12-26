# CloudWise — Cloud Service Model & Cost Advisor

## 1. Project overview
- **Project name:** CloudWise
- **Your name:** [YOUR FULL NAME]
- **Roll number:** [YOUR ROLL NUMBER]
- **Problem chosen:** 2 — CloudWise
- **Summary (15 words or fewer):** Compare cloud architectures, monthly costs and elastic scaling for startup workloads.

## 2. System parameters
All parameters and fictional ABES Cloud prices are centralized in `config/cloud.ts`.
- Target utilisation: 70% per instance
- Minimum instances: 1 at every hour
- Scale-up delay: 1 hour (new capacity serves from the next hour)
- Month: 30 days / 720 hours
- Small VM: ₹4/hour, 100 req/s
- Medium VM: ₹8/hour, 200 req/s
- Large VM: ₹16/hour, 400 req/s
- Reserved IaaS: 40% discount, billed for all 720 hours
- PaaS: ₹6/hour, 150 req/s
- SaaS: ₹150/user/month
- On-premise: ₹2,40,000 over 36 months plus ₹3,000/month upkeep
- Storage: ₹2/GB-month; data transfer out: ₹5/GB

## 3. Technical architecture
See `ARCHITECTURE.md` and `docs/architecture.pdf`.
- **Frontend:** Next.js App Router, React and CSS; deployed on Vercel.
- **Backend:** Next.js route handlers/serverless functions; deployed on Vercel.
- **Database:** Neon PostgreSQL; stores scenario inputs and calculation results as JSONB.
- **Object storage:** Not required by this implementation.
- **Service model of this application:** End users consume the CloudWise advisor as SaaS; Vercel's managed application runtime is PaaS; Neon is managed database service (DBaaS/PaaS).
- **Service model recommended by CloudWise:** The workload recommendation engine independently returns IaaS, PaaS or SaaS based on the workload form.
- **Deployment recommendation:** Private when the workload data must stay on campus; Public otherwise. This is the implemented decision rule, not a universal cloud rule.

## 4. Proof of zero cost
Intended free-tier services: Vercel Hobby and Neon Free. Check current plan eligibility, limits and terms before deployment. The application itself only simulates ABES Cloud prices; it does not provision or charge for compute resources. **Only claim “no card entered/no paid plan” if that is true for your own accounts.**

## 5. Scaling to 800 users
The web tier is stateless and can run as serverless functions. At 800 concurrent students, likely first bottlenecks are database connection/query limits and serverless concurrency or execution quotas, followed by bandwidth. Use indexed queries, bounded payloads, connection pooling and caching. Serverless instances can scale horizontally within platform quotas; monitor database limits and stay within the approved free tier. This is an architecture explanation, not a load-test result.

## 6. Setup and API
**Requirements:** Node.js 18+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `DATABASE_URL` in `.env.local`, then execute `database/schema.sql` in your Neon SQL editor to enable persistent scenario storage.

### Environment variables
- `DATABASE_URL`: Neon PostgreSQL connection string
- `ROLL_NO`: your university roll number returned by the health endpoint
- `GIT_COMMIT`: commit identifier returned by the health endpoint
- `NEXT_PUBLIC_APP_URL`: optional canonical app URL (for reference/configuration)

### API endpoints
- `GET /health` — mandatory health JSON with status, roll number, problem number and commit.
- `GET /api/health` — health endpoint alias.
- `POST /api/estimate` — validates workload JSON and returns recommendation, cost breakdown, elasticity simulation, break-even data and mixed-plan estimate.
- `GET /api/scenarios` — list saved scenarios.
- `POST /api/scenarios` — save workload and estimate to Neon.
- `GET /api/scenarios/:id` — retrieve a saved scenario.
- `GET /scenario/:id` — shareable scenario page.

### Example request for POST /api/estimate
```json
{
  "name": "College ERP",
  "users": 800,
  "traffic": [12,10,8,7,6,8,18,35,55,70,78,82,75,68,72,80,76,60,45,35,28,22,18,14],
  "storageGb": 120,
  "dataOutGb": 80,
  "needsOsControl": false,
  "campusData": true
}
```

## 7. Important links
- Live demo: [ADD DEPLOYED FRONTEND URL]
- Health endpoint: [ADD DEPLOYED URL]/health
- GitHub repository: [ADD YOUR PUBLIC REPOSITORY]
- Demo video (2–3 min): [ADD UNLISTED VIDEO LINK]

## 8. Declaration
This is my individual submission. I will review and understand the code, make my own commits, and declare AI tools used.
- **AI tools used:** ChatGPT — initial project scaffold, code assistance and documentation. Update this statement to accurately describe your actual use.
- **Student declaration:** Confirm the work is your own, was completed within the hackathon window, and that you can explain every part before submitting.
