# Terra Unbound · 未知之境

**An open-world social and economic sandbox.** Explore, create, exchange, and observe how an economy emerges from the choices of independent inhabitants.

《未知之境》是一个开放世界生存、探索、建造和社会经济模拟实验。核心问题：没有预设职业、中央管理者和强制货币时，独立个体能否通过自由选择、交换和协作形成一个可持续的社区？

## 试玩 / Run locally

- [Online prototype](https://terra-unbound-mvp.resilientmalt.chatgpt.site) (online prototype; access follows the Site sharing settings).
- No dependencies or build step. Node.js 18+ is recommended for tests; Python 3 is optional for the local server.

```sh
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080. Alternatively open `dist/index.html` directly in a browser; browser storage support for file URLs varies.

## Gameplay

- Explore a 36 × 24 valley of forests, rivers, lakes, mountains, and grassland.
- Click the map or use WASD / arrow keys. Gather **Q**, fish **F**, craft **C**, build **B**, trade **T**, eat **E**, market **M**, cooperation **G**.
- Exchange goods with nearby residents inside two tiles; market quotes provide navigation to sellers. A quote is indicative, not a binding order.
- Ten rule-driven residents gather, learn skills, make goods, trade, build shelters and remember social events. Observe their behavior at 1×, 2×, or 5× simulation speed.
- World state persists in the browser; “新世界” resets it after confirmation.

## Current version: v0.6

| Version | Scope |
| --- | --- |
| v0.1 | Exploration, gathering, fishing, shelter, barter, local saves |
| v0.2 | Resident traits, needs, experience, memory, trust, renewable resources |
| v0.3 | Planks, stone tools, meals, production and evolving labor tendencies |
| v0.4 | Supply/demand, dynamic relative valuation, local quotes, trade history |
| v0.5 | Commodity-medium preference, indirect exchange, food spoilage, evidence dashboard |
| v0.6 | Voluntary community projects, contribution escrow, shared production and harvests |

**No currency is pre-issued.** The model observes actual exchange acceptance and allows residents to hold goods to trade them later. It is an experimental rule model, not proof of spontaneous monetary emergence.

## Source & documentation

- `dist/index.html` — game interface and dialogs
- `dist/style.css` — UI styles and responsive layout
- `dist/game.js` — map, simulation, inventory, trade, crafting, save and rendering
- `tests/simulation.test.cjs` — deterministic simulation smoke test
- [Game design](docs/GAME_DESIGN.md)
- [Architecture and data model](docs/ARCHITECTURE.md)
- [Economic model](docs/ECONOMY.md)
- [Voluntary cooperation](docs/COOPERATION.md)
- [Roadmap and limitations](docs/ROADMAP.md)

```sh
node --check dist/game.js
node tests/simulation.test.cjs
```

The current prototype uses browser-local state and deterministic rules, not LLM agents, multiplayer servers, NFTs, wallets or blockchain transactions. There is no real money or real asset exchange.

The repository does not yet declare a software license; public visibility alone is not a grant of reuse permissions.

## v0.7 — ICEvent ecosystem integration foundation

World saves now have portable backup files, Internet Identity login and an
owner-scoped ICStorage General V1 integration. The production provider and
shared identity origin are intentionally not preconfigured pending verification.
See [ICEvent integration and deployment gates](docs/ICEVENT_INTEGRATION.md).
Build: `npm ci && npm run build`; verify: `npm test`.

## v0.8 — Parallel modern civilization

Pacific City is now the default world: 100 fictional people already living in 48
households with income, wealth, property, debt and 12 operating firms. The user can
observe or take over a resident and change policy experiments. Valley remains
available at `/valley.html` with original storage. See
[Modern World model, limits and roadmap](docs/MODERN_WORLD.md).

## v0.9 — World Unbound
The default world now opens a real-world atlas reference and a separate simulated
autonomous currency and common-wealth experiment. 217 economies, population and
GDP data (2025 WDI; missing values retained), 60 synthetic member agents, fee,
issuance, distribution and public service proposals all subject to vote.
[Constitution, accounting, sources and ICEvent roadmap](docs/AUTONOMY.md).
Legacy city (`city.html`) and valley (`valley.html`) remain separate scenarios.
