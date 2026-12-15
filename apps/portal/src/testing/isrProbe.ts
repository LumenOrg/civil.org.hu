type Counts = { loads: number; renders: number };

declare global {
  var __civilIsrProbe: Record<string, Counts> | undefined;
}

export function recordOrganizationWork(organizationId: string, kind: keyof Counts): void {
  if (typeof window !== 'undefined' || !process.env.ISR_PROBE_TOKEN) return;
  const counts = (globalThis.__civilIsrProbe ??= {});
  const entry = (counts[organizationId] ??= { loads: 0, renders: 0 });
  entry[kind] += 1;
}

export function organizationWorkCounts(organizationId: string): Counts {
  return globalThis.__civilIsrProbe?.[organizationId] ?? { loads: 0, renders: 0 };
}

export function resetOrganizationWorkCounts(organizationId: string): void {
  (globalThis.__civilIsrProbe ??= {})[organizationId] = { loads: 0, renders: 0 };
}
