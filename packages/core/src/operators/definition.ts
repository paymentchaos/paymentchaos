import { type ChaosOperator, PaymentChaosError, type Rng } from "../contracts/index.ts";
import { messages } from "../messages.ts";
import type { PlanDraft } from "../plan/draft.ts";

/** Operator names in the frozen scenario schema, e.g. `"duplicate"`. */
export type OperatorName = ChaosOperator extends infer O
  ? O extends unknown
    ? keyof O
    : never
  : never;

/** The params object a scenario gives operator `K`. */
export type OperatorParams<K extends OperatorName> = Extract<ChaosOperator, Record<K, unknown>>[K];

/**
 * A chaos operator: a pure `(plan, rng, params) => plan` transform. Operators must not
 * read the wall clock or the platform RNG, and must not mutate their input. An operator
 * that adds deliveries must call {@link requirePlanSize} before building them: the
 * registry rejects an oversized result, but only after the operator has allocated it.
 */
export interface ChaosOperatorDefinition<P> {
  readonly name: string;
  /** The real-world failure this operator models, with its documentation source. */
  readonly models: string;
  apply(plan: PlanDraft, rng: Rng, params: P): PlanDraft;
}

/**
 * Most deliveries one plan may hold (ADR 0004). The schema bounds counts only from below,
 * so without this a single `times` or `deliveries` value could allocate millions of
 * deliveries and exhaust memory before anything is sent.
 */
export const MAX_PLAN_DELIVERIES = 10_000;

/**
 * Throw a CONFIG_INVALID error if adding `added` deliveries would exceed
 * {@link MAX_PLAN_DELIVERIES}. Operators call this before allocating them.
 */
export function requirePlanSize(
  plan: PlanDraft,
  operator: string,
  eventType: string,
  added: number,
): void {
  const total = plan.deliveries.length + added;
  if (total <= MAX_PLAN_DELIVERIES) return;
  throw new PaymentChaosError(
    "CONFIG_INVALID",
    messages.chaosPlanTooLarge(operator, eventType, total, MAX_PLAN_DELIVERIES),
    { details: { operator, eventType, deliveries: total, limit: MAX_PLAN_DELIVERIES } },
  );
}

/**
 * Throw an INTERNAL error if extension code (a provider adapter or a custom operator)
 * handed the engine more than {@link MAX_PLAN_DELIVERIES} deliveries. Scenario values
 * can't cause this; the built-in operators reject those earlier with CONFIG_INVALID.
 */
export function requireDeliveryLimit(
  count: number,
  message: (count: number, limit: number) => string,
  details: Record<string, unknown>,
): void {
  if (count <= MAX_PLAN_DELIVERIES) return;
  throw new PaymentChaosError("INTERNAL", message(count, MAX_PLAN_DELIVERIES), {
    details: { ...details, deliveries: count, limit: MAX_PLAN_DELIVERIES },
  });
}

/** Throw a CONFIG_INVALID error unless the plan delivers at least one `eventType`. */
export function requireEventType(plan: PlanDraft, operator: string, eventType: string): void {
  if (plan.deliveries.some((d) => d.event.type === eventType)) return;
  const available = [...new Set(plan.deliveries.map((d) => d.event.type))];
  throw new PaymentChaosError(
    "CONFIG_INVALID",
    messages.chaosEventMissing(operator, eventType, plan.flow, available),
    { details: { operator, eventType, flow: plan.flow } },
  );
}
