# Tactord Core

<p><img src="https://raw.githubusercontent.com/tactordagents/Tactord/main/public/tactord.svg" width="42" alt="Tactord mark"></p>

[![CI](https://github.com/tactordagents/core/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/tactordagents/core/actions/workflows/test.yml)

[Website](https://tactord.com) · [Ecosystem](https://github.com/tactordagents) · [Changelog](CHANGELOG.md)

Deterministic allocation primitives for Coordinated Resource Execution (CRE).

[Website](https://tactord.com) · [Project](https://github.com/tactordagents/Tactord) · [X](https://x.com/TactordAgents)

## Run

Node.js 22+. No runtime dependencies.

```sh
npm test
```

```js
import { planAllocation } from "./src/index.js";

const plan = planAllocation(100, [
  { id: "a", agent: "Treasury", amount: 80, priority: 1 },
  { id: "b", agent: "Liquidity", amount: 50, allowPartial: true }
]);
console.log(plan.allocated, plan.deferred); // 100, 30
```

## API

- `validateIntent(intent)`: return input validation errors.
- `checkCapacity(capacity, intents)`: requested total and capacity shortfall.
- `planAllocation(capacity, intents)`: deterministic ordered allocation; larger priority wins, ties preserve input order, partial allocation is opt-in per intent.
- `detectConflicts(capacity, intents)`: capacity constraints in the computed plan.

The package exposes JavaScript ESM and TypeScript declarations. It is not published to npm.

## Scope

This is a local, single-resource allocation model using non-negative safe integer units. The engine does not hold funds, authenticate agents, persist reservations, resolve arbitrary dependencies, or submit transactions. Its conflict model concerns capacity only. Robinhood Chain settlement, concurrent resource reservations and policy enforcement are future work. The [website workspace](https://github.com/tactordagents/Tactord) and [MCP server](https://github.com/tactordagents/mcp) use this core through the pinned [SDK](https://github.com/tactordagents/sdk).

## License

MIT.

## Tactord token

Ticker: **$TAC**  
Token contract address (project-supplied): `0x781c51bbd1fa0363bf8502b9a9ca2f1c68603555`

For project information, see the [official profile](https://github.com/tactordagents).
