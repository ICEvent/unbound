# Terra Unbound v0.8 — Pacific City
## Design pivot
Start within an already-functioning modern society instead of rebuilding civilization from scratch. The user may observe or take over an existing person; takeover preserves the person's household, job, cash, debt and goal. The original valley scenario remains at /valley.html and keeps its existing save key.

## Synthetic scenario (not a reconstruction of real Vancouver)
- 100 people, 48 households, 60 homes (12 vacant), 12 businesses in 6 sectors; five named urban districts.
- Existing population includes children, adults, students and retirees, with varied skills, goals, savings, employment and family/household associations.
- Homes have initial value, rental rate, renter/owner and mortgage debt; households track food coverage, arrears and a heuristic wellbeing score.
- Firms have initial cash, job slots, prices and paid-worker capacity. Government, bank and landlord have cash accounts.
- The initial seed is deterministic. Currency is fictional TU$, not actual CAD. No private resident data or real-time census is used.

## Daily model and accounting
1. Apply automation limits to payroll; remove jobs that cannot be supported by available cash. Unemployed working-age non-students seek open jobs.
2. Workers receive gross wages, pay wage tax; pensions, unemployment support and optional basic income come from the government balance.
3. Households buy finite food units, then pay mortgage interest/principal or rent, then optional final goods/services. Scarce household shopping priority rotates each day.
4. Prices adapt in bounded steps to unsold capacity and sold-out supply; wellbeing responds to food coverage and arrears. Some indebted renters seek cheaper vacant homes.
5. Record events and bounded daily history. No account is allowed a negative cash balance; every cash movement is a transfer. The cash stock is conserved.

Jobs, production & purchases are matched via deterministic rules plus seeded randomness; these are **rule-based agents**, not autonomous LLM workers. The system has no inter-city trade, monetary creation, detailed intermediate supply chain, wage bidding, dynamic home sales, investment market or demographic life-cycle changes yet. Rent, interest and repayments flow to landlord/bank without their own detailed reinvestment budgets, producing potential concentration over long runs. Home values remain fixed. Capacity/market prices are stylized, not calibrated. Daily final consumption is explicitly a GDP proxy, not a complete national-accounting measure. Initial wealth includes owned homes and household liabilities, not corporate ownership.

## Interaction
Pause, advance single day, run at 1x/3x/12x; district and resident filters; take over an existing resident, change household consumption pattern, seek work or look for a lower-rent home. Controls for automation, wage tax and adult daily basic income change actual subsequent simulation flows. Reset returns identical seed; make side-by-side experiments by exporting baseline and scenario. Simulation progresses only while open and running.

## Persistence and ICEvent
Separate local key `terra-unbound-city-v1` and validated snapshot format `terra-city` v1. Existing valley saves are not migrated, overwritten or deleted. Both use the existing integrity-checked world envelope; city snapshots have their own file name, MIME type and dedicated General instance `Terra Unbound Cities`. The Internet Identity + ICStorage implementation is reused, but deployment configuration and live owner admission are still required. No mainnet write or shared identity was tested in this release.

## Toward the real-world initial state
Keep the synthetic scenario as an explicit baseline; future import pipeline should version and attribute aggregate official statistics (age/household distribution, employment sectors, rents and home values, education, and income/wealth distributions). Generate fictional residents from those distributions instead of cloning real people. Calibrate accounting with national-accounting identities, add business input/output and external trade, and compare synthetic and real-world-derived scenarios. Integrate OneBlock memory, ICEvent organizations, ICEscrow agreements and DeFunds governance only after stable domain interfaces and permission tests.

## Tests
`npm test` verifies legacy valley, deterministic modern initialization, 365-day conservation and balances, policy interventions, resident takeover actions, relocation, snapshot restoration and tamper rejection.
