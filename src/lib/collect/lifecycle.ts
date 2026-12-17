/**
 * Job lifecycle evaluation for the collector.
 *
 * Collection results and human verification stay separate. A successful fetch
 * never verifies a job, and a failed fetch never expires one.
 */

export type LifecycleState =
  | 'active'
  | 'pending-review'
  | 'pending-closure'
  | 'expired'
  | 'closed'
  | 'reopened'
  | 'source-unavailable';

export interface LifecycleInput {
  fetchOk: boolean;
  /** True only when a complete, parseable source response was received. */
  sourceComplete: boolean;
  presentInSource: boolean;
  deadlinePassed: boolean;
  explicitClosureEvidence: boolean;
  humanApprovedClosure: boolean;
  previousState?: LifecycleState;
  humanApprovedPublication?: boolean;
}

export interface LifecycleDecision {
  state: LifecycleState;
  publicVisible: boolean;
  reason: string;
}

export function evaluateLifecycle(input: LifecycleInput): LifecycleDecision {
  if (input.explicitClosureEvidence) {
    return input.humanApprovedClosure
      ? { state: 'closed', publicVisible: false, reason: 'explicit employer closure, human approved' }
      : { state: 'pending-closure', publicVisible: true, reason: 'explicit closure evidence awaiting human approval' };
  }

  if (!input.fetchOk) {
    return {
      state: 'source-unavailable',
      publicVisible: true,
      reason: 'source fetch failed; existing listing is left untouched',
    };
  }

  if (input.deadlinePassed) {
    return { state: 'expired', publicVisible: false, reason: 'published deadline has passed' };
  }

  if (!input.sourceComplete) {
    return {
      state: 'source-unavailable',
      publicVisible: true,
      reason: 'incomplete source response; absence cannot be treated as closure',
    };
  }

  if (!input.presentInSource) {
    return {
      state: 'pending-closure',
      publicVisible: true,
      reason: 'listing absent from a complete source response; human review required',
    };
  }

  if (
    input.previousState === 'closed' ||
    input.previousState === 'expired' ||
    input.previousState === 'pending-closure'
  ) {
    return input.humanApprovedPublication
      ? { state: 'reopened', publicVisible: true, reason: 'listing republished, human approved' }
      : { state: 'pending-review', publicVisible: false, reason: 'listing republished; approval required before reopening' };
  }

  return { state: 'active', publicVisible: true, reason: 'listing present in complete source response' };
}
