# Architecture — 技术架构

## Runtime
Zero-dependency static HTML/CSS/JavaScript. Canvas 2D renders an original procedurally described fixed tile map and actors. DOM interfaces expose inventory, actions, progress, resident details and market metrics. No API key, account secret or server process is required.

## State
`localStorage` key: `terra-unbound-world-v1`. State is serialized automatically after actions and simulation ticks. Existing saved worlds are extended lazily by initialization; new fields receive defaults. Reload restores positions, inventory, houses, time, skills, events, natural-resource stocks, relationships and market statistics. Reset is destructive and requires a browser confirmation.

| State field | Purpose |
|---|---|
| p / people | Player, residents, position, inventory, hunger, experience, traits, task, tool durability |
| houses | Position and owner of shelters |
| stocks | Resource quantity per tile |
| minute / turn | Simulated clock and update index |
| production / craftedTrades | Output and processed-goods exchange |
| relations / events | Relationship strength, event ledger |
| market | Price index, rolling trade tape (80), rolling samples (120), counts |
| medium | Medium-use counts, completed routes, loss count and last observed leader |
| exchangePrefs / intent | Resident's experience with goods and an optional pending indirect exchange plan |
| projects / coop | Project status, requirements, escrow, individual contributions, benefit ledger, refunds and events |

## Main modules (currently functions in game.js)
- Map and pathfinding: fixed terrain generator, four-neighbor BFS, nearby-resource query and movement.
- Inventory and crafting: stock-limited extraction, skill XP, recipes, hunger, tool durability, shelter.
- Simulation: deterministic periodic tick; food spoilage, market update, resource regeneration, cooperative project update, autonomous decisions.
- Resident behavior: urgent hunger, direct exchange, indirect exchange plan, aid, shelter, crafting, gathering/rest.
- Market: indicative prices, supply/demand, subjective valuation, offer and settlement, bounded historical samples.
- Cooperation: proposals, site selection, funded status, contribution escrow, withdrawal/cancellation, workshop bonuses and garden harvest apportionment.
- Currency experiment: observed acceptances, liquidity candidate score, personal experience, indirect trade and completion.
- Presentation and persistence: canvas render, DOM updates, local storage.

## Tick timing
The normal timer fires every 1.7 seconds and advances the world 5 simulated minutes. Speed controls execute 1, 2 or 5 steps per timer callback. Movement animation uses a separate 140 ms timer. Craft/trade/cooperation dialogs pause simulation to keep inventories consistent during interaction. The open market continues updating. The simulation does not continue when the browser is closed.

## Verification
```sh
node --check dist/game.js
node tests/simulation.test.cjs
```
The smoke test runs the game source in a Node VM with mock DOM/canvas storage, advances 520 simulation ticks, validates non-negative inventory/resource balances, production and trades, commodity usage, cooperative funding, output allocation, rollback, state round-trip, tool durability and price normalization. A separate no-cooperation control run validates the earlier monetary route. It is not a comprehensive UI, performance or economic correctness test; manual browser checks are also necessary.

## Deployment
The static `dist/` directory works with any static web host. The existing ChatGPT Site is a separate deployment from a private publication repository. No deployment credentials or host-specific private metadata are included here.

## Planned modularization
Separate simulation engine from rendering, use explicit versioned state schemas and migration tests, implement seeded scenarios and invariant/property tests, then consider a durable authoritative server if the product needs shared worlds.
