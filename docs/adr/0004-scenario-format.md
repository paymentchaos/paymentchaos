# ADR 0004: Scenario and project config format

Status: Accepted · 2026-10-21

## Context

Developers need to express scenarios ergonomically and check them into their repository, while programmatic users want types. Settings split into two kinds: what a scenario *is* (provider, flow, chaos) and what is *local to a project* (target URLs, secret env var names, reset hooks, assertion commands). Mixing them makes built-in scenarios impossible to ship.

## Decision

Two files, one validated model.

**Scenario** — `paymentchaos/scenarios/<name>.yaml`, or a built-in. YAML for humans plus a typed `defineScenario()` API; both compile to the same zod-validated model. Every file declares `version: 1`. A published JSON Schema (`schemas/scenario.v1.json`) is generated from the zod definitions for editor autocomplete.

**Project config** — `paymentchaos.config.yaml` at the repo root: per-provider `target.url` and `target.secret` (as `${ENV_VAR}`), `hooks.beforeEach`, and the default `assert`. Scenario files may override any of these.

`paymentchaos run <name|file>` resolves a name as: project scenario directory first, then built-ins. Built-in scenarios (for example `stripe-subscription-renewal`) carry provider + flow + chaos but read target and secrets from project config, so the quickstart is `paymentchaos run stripe-subscription-renewal`. An unknown name exits `2` and suggests the closest matches.

YAML is parsed with a library that preserves source positions, so validation errors point at `file:line`.

## Consequences

- Built-in scenarios ship with the CLI and need no project edits beyond config.
- The scenario schema is versioned (`version: 1`); additive fields are minor, removals/renames are breaking and need an ADR.
- `chaos` is an ordered list of operators applied in sequence; order is significant and preserved.
- Secrets never appear in scenario or config files, only env var references (see ADR 0006).

## Amendment 2026-12-06: plan size limit

Status: Accepted · 2026-12-06

A compiled plan holds at most **10,000 deliveries**. The schema bounds `duplicate.times` and `concurrent.deliveries` only from below, and a 2026-12-04 sandbox audit showed that `times: 50000000` or `deliveries: 9007199254740991` exhausts memory during planning, before any request is sent.

- The limit applies to the whole plan, so operators that are each reasonable can't add up past it.
- The built-in operators check the size their expansion would reach arithmetically, before allocating it, and fail with `CONFIG_INVALID` (exit `2`) naming the operator, event, projected size and limit.
- Extension code is checked at the engine's boundaries: the events a provider adapter generates (before they are encoded), a draft passed to `applyChaos`, and each operator's result. Exceeding the limit there is a bug in the extension and fails with `INTERNAL`. A custom operator must call `requirePlanSize` before building a larger plan; the engine can only reject its result after it has been allocated.
- **This is a behavior change.** The schema is unchanged, but version 1 scenarios that planned more than 10,000 deliveries now fail; for example, a single-event flow with `duplicate.times: 10000` built 10,001 deliveries before this amendment. No version of `@paymentchaos/core` has been published (it is at `0.0.0`), so no released user is affected. Under the 0.x convention the changeset is a minor bump, not a patch.
- 10,000 is far above any documented provider retry count and leaves room for heavy concurrency tests. Raising it is a minor change; lowering it needs a new amendment.
