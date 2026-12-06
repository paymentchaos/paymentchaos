/**
 * `@paymentchaos/core` public surface: the frozen contracts (M0) plus the M1 engine
 * built behind them. Export narrowly; internals stay internal.
 */

export {
  type CommandAssertionOptions,
  type CommandAssertionOutcome,
  commandAssertionResults,
  DEFAULT_COMMAND_TIMEOUT_MS,
  parseCommandOutput,
  runCommandAssertion,
} from "./assert/command.ts";
export {
  buildCommandEnv,
  COMMAND_ENV_ALLOWLIST,
  type CommandEnvOptions,
  type RunMetadata,
} from "./assert/env.ts";
export { runShellCommand, type ShellOptions, type ShellResult } from "./assert/shell.ts";
export * from "./contracts/index.ts";
export {
  DEFAULT_REQUEST_TIMEOUT_MS,
  type DeliveryOutcome,
  type ExecuteOptions,
  type ExecutionResult,
  executePlan,
} from "./executor/execute.ts";
export { messages } from "./messages.ts";
export type {
  ChaosOperatorDefinition,
  OperatorName,
  OperatorParams,
} from "./operators/definition.ts";
export { MAX_PLAN_DELIVERIES, requirePlanSize } from "./operators/definition.ts";
export {
  applyChaos,
  defaultOperatorRegistry,
  type OperatorRegistry,
  operatorName,
} from "./operators/registry.ts";
export {
  type CompiledPlan,
  type CompileOptions,
  compilePlan,
  DEFAULT_CURRENCY,
} from "./plan/compile.ts";
export { createDraft, normalizeDraft, type PlanDraft } from "./plan/draft.ts";
export { hashPlan, PLAN_FORMAT_VERSION, type PlanHashInput } from "./plan/hash.ts";
export {
  deliveriesAcceptedCheck,
  generateSeed,
  type RepeatOutcome,
  type RunEvent,
  type RunOutcome,
  type RunScenarioOptions,
  runScenario,
} from "./run/run-scenario.ts";
export { createLogicalClock, LOGICAL_EPOCH } from "./runtime/clock.ts";
export {
  createIdFactory,
  createRunNonce,
  type IdFactoryOptions,
  type IssuedId,
  type RecordingIdFactory,
  RUN_NONCE_LENGTH,
} from "./runtime/ids.ts";
export { createRng, PRNG_VERSION } from "./runtime/rng.ts";
export {
  type Env,
  REDACTED,
  redactSecrets,
  resolveSecret,
  secretValues,
} from "./safety/secrets.ts";
export {
  assertTargetAllowed,
  isLocalHost,
  type TargetGuardOptions,
} from "./safety/target-guard.ts";
