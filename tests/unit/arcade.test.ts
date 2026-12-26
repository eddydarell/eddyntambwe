import { describe, expect, it } from 'vitest';
import { LIGHT_SEQUENCES, matchLightSequence, PACMAN_MAZE, PACMAN_ROUTE } from '../../src/modules/arcade';

describe('terminal light sequences', () => {
  it('uses a different sequence length for each effect', () => {
    expect(LIGHT_SEQUENCES.map((sequence) => sequence.lights.length)).toEqual([3, 4, 5, 6]);
  });

  it('matches sequences only when the history ends with the full pattern', () => {
    expect(matchLightSequence(['red', 'amber', 'green'])).toBe('cmatrix');
    expect(matchLightSequence(['red', 'red', 'amber', 'green'])).toBe('cmatrix');
    expect(matchLightSequence(['green', 'green', 'amber', 'red'])).toBe('pacman');
    expect(matchLightSequence(['amber', 'green', 'red', 'red', 'amber'])).toBe('warp');
    expect(matchLightSequence(['green', 'amber', 'green', 'green', 'red', 'amber'])).toBe('dvd');
    expect(matchLightSequence(['red', 'amber'])).toBeNull();
    expect(matchLightSequence(['red', 'amber', 'green', 'red'])).toBeNull();
  });
});

describe('Pac-Man maze', () => {
  it('is rectangular and enclosed by walls', () => {
    const width = PACMAN_MAZE[0].length;
    PACMAN_MAZE.forEach((row) => expect(row).toHaveLength(width));
    expect(PACMAN_MAZE[0]).toMatch(/^#+$/);
    expect(PACMAN_MAZE.at(-1)).toMatch(/^#+$/);
    PACMAN_MAZE.forEach((row) => {
      expect(row[0]).toBe('#');
      expect(row.at(-1)).toBe('#');
    });
  });

  it("keeps every segment of Pac-Man's loop on open tiles", () => {
    const open = (column: number, row: number) => ['.', 'o'].includes(PACMAN_MAZE[row]?.[column] ?? '#');
    PACMAN_ROUTE.forEach(([column, row], index) => {
      expect(open(column, row)).toBe(true);
      const [nextColumn, nextRow] = PACMAN_ROUTE[(index + 1) % PACMAN_ROUTE.length];
      expect(column === nextColumn || row === nextRow).toBe(true);
      if (row === nextRow) {
        for (let c = Math.min(column, nextColumn); c <= Math.max(column, nextColumn); c++) expect(open(c, row)).toBe(true);
      } else {
        for (let r = Math.min(row, nextRow); r <= Math.max(row, nextRow); r++) expect(open(column, r)).toBe(true);
      }
    });
  });

  it('contains walls, pellets and power pellets', () => {
    const tiles = PACMAN_MAZE.join('');
    expect(tiles).toContain('#');
    expect(tiles).toContain('.');
    expect(tiles).toContain('o');
  });
});
