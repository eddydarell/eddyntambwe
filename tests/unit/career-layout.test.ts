import { describe, expect, it } from 'vitest';
import { career } from '../../src/data';
import { LANE_FRACTIONS, compactBranchLabel, laneX, validateCareerGraph } from '../../src/modules/career-layout';

describe('career branch layout', () => {
  it('places lanes in ascending order within the canvas', () => {
    const width = 170;
    const positions = LANE_FRACTIONS.map((_, lane) => laneX(width, lane));
    expect(positions).toEqual([51, 95.2, 139.4]);
    expect(positions.every((x, i) => x > 0 && x < width && (i === 0 || x > positions[i - 1]))).toBe(true);
  });

  it('falls back to the last lane for out-of-range lanes', () => {
    expect(laneX(100, 9)).toBe(laneX(100, 2));
  });

  it('produces short labels for mobile branch annotations', () => {
    expect(compactBranchLabel('feature/flight-planning')).toBe('flight');
    expect(compactBranchLabel('side/pim')).toBe('pim');
    expect(compactBranchLabel('feature/fleet-and-site')).toBe('fleet');
    expect(compactBranchLabel('main')).toBe('main');
  });

  it('career data references valid lanes, branch origins and merges', () => {
    expect(validateCareerGraph(career)).toEqual([]);
    expect(career.some((entry) => entry.lane === 1)).toBe(true);
    expect(career.some((entry) => entry.lane === 2)).toBe(true);
  });

  it('models Annevo and SolidX as main tenure with Jeppesen/Boeing as a feature branch', () => {
    const index = (id: string) => career.findIndex((entry) => entry.id === id);
    const annevo = career[index('annevo')];
    const solidx = career[index('solidx')];
    const jeppesen = career[index('jeppesen')];
    const heypim = career[index('heypim')];
    const capgemini = career[index('capgemini')];
    expect(annevo.branch).toBe('main');
    expect(annevo.lane).toBe(0);
    expect(solidx.branch).toBe('main');
    expect(solidx.lane).toBe(0);
    expect(jeppesen.branch).toBe('feature/flight-planning');
    expect(jeppesen.branchFrom).toBe(index('annevo'));
    expect(jeppesen.mergeInto).toBe(index('capgemini'));
    expect(index('solidx')).toBeGreaterThan(index('annevo'));
    expect(index('capgemini')).toBeGreaterThan(index('solidx'));
    expect(heypim.org).toBe('HeyPIM');
    expect(heypim.branchFrom).toBe(index('solidx'));
    expect(heypim.mergeInto).toBeUndefined();
    expect(heypim.year).toContain('now');
    expect(capgemini.lane).toBe(0);
  });

  it('flags invalid graph references', () => {
    const broken = [
      { ...career[0], branchFrom: 0 },
      { ...career[4], lane: 5, branchFrom: 99, mergeInto: 0 }
    ];
    const issues = validateCareerGraph(broken);
    expect(issues.some((issue) => issue.includes('main entry has branchFrom'))).toBe(true);
    expect(issues.some((issue) => issue.includes('exceeds 2'))).toBe(true);
    expect(issues.some((issue) => issue.includes('branchFrom out of range'))).toBe(true);
    expect(issues.some((issue) => issue.includes('mergeInto must be a later entry'))).toBe(true);
  });
});
