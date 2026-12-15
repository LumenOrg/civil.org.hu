type Counts = { loads: number; renders: number };

declare global {
  var __civilIsrProbe: Record<string, Counts> | undefined;
}

export function recordPageWork(entityId: string, kind: keyof Counts): void {
  if (typeof window !== 'undefined' || !process.env.ISR_PROBE_TOKEN) return;
  const counts = (globalThis.__civilIsrProbe ??= {});
  const entry = (counts[entityId] ??= { loads: 0, renders: 0 });
  entry[kind] += 1;
}

export function pageWorkCounts(entityId: string): Counts {
  return globalThis.__civilIsrProbe?.[entityId] ?? { loads: 0, renders: 0 };
}

export function resetPageWorkCounts(entityId: string): void {
  (globalThis.__civilIsrProbe ??= {})[entityId] = { loads: 0, renders: 0 };
}
