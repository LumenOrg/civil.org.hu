import { describe, expect, it } from 'vitest';
import { distanceKm } from './distance';

describe('nearby representative-location distance', () => {
  it('returns zero for the same point', () => {
    expect(distanceKm({ latitude: 46.472, longitude: 19.979 }, { latitude: 46.472, longitude: 19.979 })).toBe(0);
  });

  it('keeps close locations within the displayed 25 km and distant ones out', () => {
    const origin = { latitude: 46.472, longitude: 19.979 };
    expect(distanceKm(origin, { latitude: 46.543, longitude: 20.1 })).toBeLessThan(25);
    expect(distanceKm(origin, { latitude: 47.475, longitude: 19.04 })).toBeGreaterThan(25);
  });
});
