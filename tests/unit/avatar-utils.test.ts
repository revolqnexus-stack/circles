import { describe, expect, it } from 'vitest';
import { initialsFor, pastelFor, pastels, ringPositions } from '@/components/circles/avatar-utils';

describe('pastelFor', () => {
  it('is stable for the same id and always a known pastel', () => {
    expect(pastelFor('member-1')).toBe(pastelFor('member-1'));
    for (let i = 0; i < 50; i++) expect(pastels).toContain(pastelFor(`id-${i}`));
  });

  it('spreads ids across all four pastels', () => {
    const used = new Set(Array.from({ length: 40 }, (_, i) => pastelFor(`m${i}`)));
    expect(used.size).toBe(4);
  });
});

describe('initialsFor', () => {
  it('uses first and last word', () => {
    expect(initialsFor('Anu')).toBe('A');
    expect(initialsFor('anu mary joseph')).toBe('AJ');
  });

  it('handles Malayalam and empty names', () => {
    expect(initialsFor('അനു')).toBe('അ');
    expect(initialsFor('   ')).toBe('?');
  });
});

describe('ringPositions', () => {
  it('places n points on the radius, first at 12 o’clock', () => {
    const pts = ringPositions(6, 100);
    expect(pts).toHaveLength(6);
    expect(pts[0]).toEqual({ x: 0, y: -100 });
    for (const p of pts) expect(Math.hypot(p.x, p.y)).toBeCloseTo(100, 1);
  });
});
