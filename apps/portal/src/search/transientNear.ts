import type { Position } from './distance';

const journeyToken = crypto.randomUUID();

export function carryNearPosition(position: Position | null): object | undefined {
  return position ? { journeyToken, position } : undefined;
}

export function restoredNearPosition(state: unknown): Position | null {
  if (!state || typeof state !== 'object') return null;
  if (!('journeyToken' in state) || state.journeyToken !== journeyToken || !('position' in state)) return null;
  const value = state.position;
  if (!value || typeof value !== 'object' || !('latitude' in value) || !('longitude' in value)) return null;
  return typeof value.latitude === 'number' && typeof value.longitude === 'number'
    && Number.isFinite(value.latitude) && Number.isFinite(value.longitude)
    ? { latitude: value.latitude, longitude: value.longitude } : null;
}
