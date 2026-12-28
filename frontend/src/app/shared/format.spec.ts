import { formatDistance, formatTimeAgo, formatWalkingTime } from './format';

describe('formatDistance', () => {
  it('rounds to 10 m, then writes kilometres in French', () => {
    expect(formatDistance(307)).toBe('310\u00a0m');
    expect(formatDistance(994)).toBe('990\u00a0m');
    expect(formatDistance(996)).toBe('1,0\u00a0km');
    expect(formatDistance(3_912)).toBe('3,9\u00a0km');
  });
});

describe('formatWalkingTime', () => {
  it('counts 1.3 times the straight line, at 5 km/h', () => {
    // 1000 m in a straight line, 1300 m in the streets, 15.6 minutes.
    expect(formatWalkingTime(1_000)).toBe('env. 16\u00a0min à pied');
  });

  it('never says zero minutes', () => {
    expect(formatWalkingTime(5)).toBe('env. 1\u00a0min à pied');
  });

  it('writes the hours of a long walk', () => {
    expect(formatWalkingTime(4_000)).toBe('env. 1\u00a0h\u00a002 à pied');
  });
});

describe('formatTimeAgo', () => {
  const now = Date.parse('2026-12-28T12:00:00Z');

  it('uses the largest unit', () => {
    expect(formatTimeAgo('2026-12-28T10:00:00Z', now)).toBe('il y a 2 heures');
    expect(formatTimeAgo('2026-12-27T11:00:00Z', now)).toBe('hier');
    expect(formatTimeAgo('2026-12-28T11:59:50Z', now)).toBe('maintenant');
  });

  it('accepts a server clock that is a little ahead', () => {
    expect(formatTimeAgo('2026-12-28T12:00:05Z', now)).toBe('maintenant');
  });
});
