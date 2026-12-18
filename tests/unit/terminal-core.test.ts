import { describe, expect, it } from 'vitest';
import { career, projects, skills } from '../../src/data';
import {
  buildFs,
  completeInput,
  escapeHtml,
  parseCommand,
  resolveDir,
  resolvePath,
  splitPath
} from '../../src/modules/terminal-core';

const fs = buildFs(career, skills, projects);
const commands = ['help', 'ls', 'cd', 'cat', 'pwd', 'whoami', 'echo', 'date', 'history', 'neofetch', 'git', 'open', 'theme', 'lang', 'accent', 'sudo', 'man', 'clear', 'exit'];

describe('terminal parser', () => {
  it('parses commands, args and lowercases the command', () => {
    expect(parseCommand('  LS   -la  projects  ')).toEqual({ command: 'ls', args: ['-la', 'projects'], raw: 'LS   -la  projects' });
  });

  it('returns null for empty or whitespace input', () => {
    expect(parseCommand('')).toBeNull();
    expect(parseCommand('   ')).toBeNull();
  });

  it('escapes HTML in user-controlled values', () => {
    expect(escapeHtml('<img src=x onerror="x">')).toBe('&lt;img src=x onerror=&quot;x&quot;&gt;');
  });
});

describe('virtual filesystem', () => {
  it('builds expected files and project notes', () => {
    expect(fs.children['README.md']?.type).toBe('file');
    const projectsDir = resolveDir(fs, [], 'projects');
    expect(projectsDir).not.toBeNull();
    expect(Object.keys(projectsDir!.children).length).toBe(projects.length);
  });

  it('normalises relative, home and parent paths', () => {
    expect(splitPath([], '~')).toEqual([]);
    expect(splitPath(['projects'], '..')).toEqual([]);
    expect(splitPath([], '~/projects/./')).toEqual(['projects']);
    expect(splitPath(['projects'], 'flight-planning-pwa.md')).toEqual(['projects', 'flight-planning-pwa.md']);
  });

  it('resolves files and rejects missing paths', () => {
    const node = resolvePath(fs, [], 'projects/flight-planning-pwa.md');
    expect(node?.type).toBe('file');
    expect(resolvePath(fs, [], 'nope')).toBeNull();
    expect(resolveDir(fs, [], 'README.md')).toBeNull();
  });
});

describe('tab completion', () => {
  it('completes the first token to a unique command with trailing space', () => {
    expect(completeInput('neo', fs, [], commands)).toEqual({ value: 'neofetch ', candidates: ['neofetch'] });
  });

  it('suggests all commands sharing a prefix', () => {
    const result = completeInput('c', fs, [], commands);
    expect(result.candidates).toEqual(['cat', 'cd', 'clear']);
    expect(result.value).toBe('c');
  });

  it('completes directory arguments for cd', () => {
    expect(completeInput('cd pro', fs, [], commands).value).toBe('cd projects/');
    expect(completeInput('cd ', fs, [], commands).candidates).toEqual(['projects/']);
    expect(completeInput('cat projects/flight', fs, [], commands).value).toBe('cat projects/flight-planning-pwa.md');
  });

  it('completes file arguments for cat inside the current directory', () => {
    expect(completeInput('cat READ', fs, [], commands)).toEqual({ value: 'cat README.md', candidates: ['README.md'] });
  });

  it('completes sections for open and modes for theme', () => {
    expect(completeInput('open con', fs, [], commands).value).toBe('open contact');
    expect(completeInput('theme d', fs, [], commands).value).toBe('theme dark');
    expect(completeInput('theme ', fs, [], commands).candidates).toEqual(['dark', 'light']);
  });

  it('returns no changes for unknown prefixes', () => {
    expect(completeInput('zzz', fs, [], commands)).toEqual({ value: 'zzz', candidates: [] });
    expect(completeInput('cat nope', fs, [], commands)).toEqual({ value: 'cat nope', candidates: [] });
  });
});
