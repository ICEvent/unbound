# Terra Unbound v0.9 — World Unbound
## Purpose
Build a parallel world where existing realities form the initial reference rather than a game progression from zero. The experiment tests money, cooperative value creation and redistribution, and member self-governance. The platform is a common institution, not a centrally managed game economy.

## Reality reference and limits
The frozen 2025 WDI snapshot retrieved 2026-12-17 contains 217 World Bank countries/economies, all with population; 198 have nominal GDP in current US dollars. Global aggregates are read directly from the WDI WLD entries, not the sum of the listed economies (coverage/revisions differ). Missing data is null, not zero. Metadata contains region, capital and coordinates; capital points are not geographic centroids. World geometry is world-atlas v2.0.2 countries-110m (Natural Earth; its boundaries are for geographic reference only). The World Bank's list and Natural Earth geometries need not match exactly. Data via:
- https://api.worldbank.org/v2/country?format=json&per_page=400
- https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?date=2025&format=json&per_page=400
- https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.CD?date=2025&format=json&per_page=400
- World Bank data CC BY 4.0; https://data.worldbank.org/indicator/SP.POP.TOTL and https://data.worldbank.org/indicator/NY.GDP.MKTP.CD

This is a **1:1 reference direction at the geography and economy-statistics layer, not a full digital twin**. Current accounts, people, services, money, votes and wealth are simulated, not claims against real GDP, currencies or individuals. 60 agents are population-weighted systematic samples of economy codes, not political representation of those countries. Some economy codes have no sample. Their starting TU balances, skills and preferences are synthetic and uncalibrated. No personal data is copied. The local browser simulation is not shared across participants. The prior city and valley stay available as separate historical experiments, with their distinct keys; the city still has direct parameters and is not the autonomous constitution.

## Economic separation
- **Real output proxy:** a service unit delivered by a simulated agent at a mutually affordable quoted price. Record delivered units and final nominal private service turnover. Nominal trade is not real GDP or net profit.
- **Common wealth:** actual TU held by the public treasury, sourced by voluntarily contributed member balances and the collectively approved fee on actual service exchanges. Public service output paid from the treasury is reported separately. This is an experimental internal pool, not real reserves.
- **Currency:** TU has fixed initial genesis supply plus approved issuance. Minting does not create real output, income, or external backing. Minting is capped at 5% of outstanding supply per approved proposal; no redemption or real-money exchange.
- **Contribution:** completed service units and gross exchange value are recorded when actual simulation settlement occurs, not when a member declares a contribution. The public project rule pays 5 TU per voluntarily delivered public service unit up to the approved budget; MVP simulated proof of delivery, not real-world proof. Cash gifts are separate from labor contribution scores.
- **Distribution:** equal per member, proportional to cumulative verified-in-simulation service value, or proportional to shortage below an experimental 500 TU threshold. Allocate rounded integer units with largest remainder; no payout may overdraw treasury. Public service procurement is work payment, not dividend.
- **Conservation:** sum of member balances plus treasury equals genesis plus cumulative minting. Treasury = sale fees + gifts + minting − dividends − public spend. The Gini score measures fictional liquid currency balances only, not real wealth. Ledger UI shows the most recent 350 transactions; lifetime totals preserved. This is not a cryptographic immutable ledger.

## Governance
Genesis charter (assumed experiment parameters, not ratified in a real collective): 60 members, one vote/member, 60% participation quorum, strictly more yes than no, 3 simulated days to vote, one open proposal, 0–30% fee range and 5% mint cap. No administrator can directly change fee, issue TU, allocate treasury or edit votes through the UI. Initial fee is zero; a genesis member's 10% proposal starts the experiment and may be rejected. Agent preferences independently determine vote, service offered, purchases, voluntary gift and proposals. A participant may take over one existing seat on their local instance, which is fixed for that instance; no second vote per proposal. Time controls are laboratory controls, not policy powers.
Proposals go open → rejected, executed, or failed on rechecking execution conditions. Execution is at close, exactly once in the local model. A passing proposal cannot overdraw funds; abstention contributes to quorum but is neither a yes nor a no.
Rules implemented: fee changes, distribution (equal / contribution / need), incremental mint, public service procurement. A future distributed constitution must include amendment and membership/exit mechanisms, delegation, audit, appeals, proof/dispute resolution, Sybil-resistance, and protection against coercion/majority abuse. The current bootstrap charter is fixed in code.

## ICEvent transition
Prior city and valley ICStorage integrations preserved. Autonomy uses independent local state and downloadable SHA-256-tagged snapshot; not on-chain, no cloud restore or shared voter principal yet.
- Internet Identity: stable application principal and explicit member admission. One identity is not proof of one human; do not equate principal count with people.
- ICEvent organizations: jurisdiction/group and explicit membership/grants; local and global scopes.
- ICStorage: dedicated binding for snapshots and verifiable contribution artifacts. Owner/authority checks required; do not treat mutable local snapshots as immutable ledger.
- OneBlock: agent memory separate from financial/governance source of truth.
- ICEscrow: delivery/acceptance/disputes, audited public procurement and verified contribution receipts.
- DeFunds: collective treasury/DAO votes and execution, independently validated real authorization before any live value operations. No real token/financial operations performed.
- Monetary ledger: separate dedicated canister/contract with exactly-once execution, versioned proposal state, supply and treasury invariants.

## Verification
`npm test` retains valley and city tests plus governance tests: 365-day conservation/determinism, blocked overspending, failed proposal no policy change, approved issuance, duplicate-vote and seat prevention. Browser-local state/agent votes are not secure multiuser consensus. Do not advertise financial promises or deploy token issuance or a real DAO until the governance and accounting implementation is audited.
