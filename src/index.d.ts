export interface Intent { id: string; agent: string; amount: number; priority?: number; allowPartial?: boolean }
export interface CapacitySummary { capacity: number; requested: number; shortfall: number; fits: boolean }
export interface Allocation { id: string; agent: string; requested: number; allocated: number; deferred: number; status: "allocated" | "partial" | "deferred" }
export interface AllocationPlan extends CapacitySummary { allocated: number; deferred: number; remaining: number; allocations: Allocation[] }
export interface ConflictSummary { overRequested: boolean; shortfall: number; constrainedIntents: { id: string; deferred: number }[] }
export function validateIntent(intent: unknown): string[];
export function checkCapacity(capacity: number, intents: readonly Intent[]): CapacitySummary;
export function planAllocation(capacity: number, intents: readonly Intent[]): AllocationPlan;
export function detectConflicts(capacity: number, intents: readonly Intent[]): ConflictSummary;
