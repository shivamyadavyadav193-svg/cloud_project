# Manual test checklist

- [ ] Load dashboard and select each traffic template.
- [ ] Submit 24 hourly traffic values; verify a 23-value array is rejected.
- [ ] Verify negative users, traffic, storage and data-out are rejected.
- [ ] Verify instance count uses ceiling(req/s ÷ capacity × 70% utilisation).
- [ ] Verify at least one instance is counted every hour.
- [ ] Verify scale-up capacity serves only from the next hour and breach hours are shown.
- [ ] Verify all five cost categories include separate compute/storage/transfer where applicable.
- [ ] Verify reserved IaaS uses 40% discount and 720 charged hours.
- [ ] Verify SaaS is users × ₹150.
- [ ] Verify `/api/health` returns JSON.
- [ ] Configure Neon and run schema; save, list and open a scenario URL.
- [ ] Compare two saved scenarios manually using their scenario pages and dashboard results.
- [ ] Test on mobile width and check form validation/error messages.

- [ ] Verify root `GET /health` returns status, roll number, problem number and commit.
- [ ] Check break-even chart cumulative cash-flow assumptions and no-break-even case.
- [ ] Confirm mixed plan uses reserved base plus on-demand hourly peaks.
- [ ] Verify generated PDF opens and contains recommendation, cost breakdown and scaling results.
- [ ] Verify shared `/scenario/:id` page works on deployed host with DATABASE_URL configured.

## Calculation assumptions to explain in viva
- Reserved VM capacity is sized to the peak requirement and billed for all 720 hours at a 40% discount.
- The cost comparison adds storage and data-transfer charges to SaaS as well as infrastructure-based options.
- The break-even chart is cumulative cash flow (one-time on-premise purchase plus monthly upkeep versus monthly on-demand IaaS). The monthly comparison table separately uses the specified 36-month amortisation.
- The mixed-plan optimiser searches Medium VM reserved base counts and adds on-demand peak instances for each hour in the repeating daily traffic profile.
