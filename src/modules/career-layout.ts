import type { CareerEntry } from '../data';

export const LANE_FRACTIONS = [0.3, 0.56, 0.82] as const;

export function laneX(width: number, lane: number): number {
  return width * (LANE_FRACTIONS[lane] ?? LANE_FRACTIONS[LANE_FRACTIONS.length - 1]);
}

export function compactBranchLabel(branch: string): string {
  const leaf = branch.includes('/') ? branch.split('/').pop() ?? branch : branch;
  return leaf.split('-')[0] || leaf;
}

/** Validate career graph references so branch geometry cannot point at missing lanes. */
export function validateCareerGraph(career: CareerEntry[]): string[] {
  const issues: string[] = [];
  const maxLane = LANE_FRACTIONS.length - 1;
  career.forEach((entry, index) => {
    if (entry.lane === 0) {
      if (entry.branchFrom !== undefined) issues.push(`${entry.id}: main entry has branchFrom`);
      return;
    }
    if (entry.lane > maxLane) issues.push(`${entry.id}: lane ${entry.lane} exceeds ${maxLane}`);
    if (entry.branchFrom === undefined) issues.push(`${entry.id}: branch missing branchFrom`);
    else if (entry.branchFrom < 0 || entry.branchFrom >= career.length) issues.push(`${entry.id}: branchFrom out of range`);
    else if (career[entry.branchFrom].lane !== 0) issues.push(`${entry.id}: branchFrom must reference main lane`);
    if (entry.mergeInto !== undefined) {
      if (entry.mergeInto < 0 || entry.mergeInto >= career.length) issues.push(`${entry.id}: mergeInto out of range`);
      else if (entry.mergeInto <= index) issues.push(`${entry.id}: mergeInto must be a later entry`);
      else if (career[entry.mergeInto].lane !== 0) issues.push(`${entry.id}: mergeInto must reference main lane`);
    }
    if (!compactBranchLabel(entry.branch)) issues.push(`${entry.id}: empty branch label`);
  });
  return issues;
}
