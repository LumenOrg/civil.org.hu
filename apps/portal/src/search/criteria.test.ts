import { describe, expect, it } from 'vitest';
import { parseSearchCriteria, serializeSearchCriteria } from './criteria';

describe('shareable search criteria', () => {
  it('uses safe defaults and omits them when serializing', () => {
    expect(parseSearchCriteria('')).toEqual({ criteria: { type: 'organizations', topic: '', place: 'anywhere' }, corrected: false });
    expect(serializeSearchCriteria({ type: 'organizations', topic: '', place: 'anywhere' })).toBe('');
  });
  it('round-trips encoded trimmed text and known criteria without coordinates', () => {
    const query = serializeSearchCriteria({ type: 'events', topic: '  Környezet & természet  ', place: 'hu-cs-kistelek' });
    expect(query).toContain('topic=K%C3%B6rnyezet+%26+term%C3%A9szet');
    expect(parseSearchCriteria(query).criteria).toEqual({ type: 'events', topic: 'Környezet & természet', place: 'hu-cs-kistelek' });
    expect(serializeSearchCriteria({ type: 'events', topic: '', place: 'near' })).toBe('type=events&place=near');
    expect(query).not.toMatch(/latitude|longitude|coords/);
  });
  it('corrects unknown type and place', () => {
    expect(parseSearchCriteria('?type=bad&place=moon&topic=%20hello%20')).toEqual({ criteria: { type: 'organizations', topic: 'hello', place: 'anywhere' }, corrected: true });
  });
});
