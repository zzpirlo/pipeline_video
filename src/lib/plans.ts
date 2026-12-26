import { PLANS, plansOfActe, acteDuration, acteStartAbs } from '../generated/plans-data';

export type { Plan } from '../generated/plans-data';

export { plansOfActe, acteDuration, acteStartAbs };

// Re-exporter pour compatibilité avec le code existant
export const plans = PLANS;
