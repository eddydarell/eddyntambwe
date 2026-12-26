import { describe, expect, it } from 'vitest';
import { career, projects, skills } from '../../src/data';
import {
  buildFs,
  completeInput,
  escapeHtml,
  FORTUNES,
  listDirEntries,
  parseLsArgs,
  parseCommand,
  renderCowsay,
  resolveDir,
  resolvePath,
  splitPath
} from '../../src/modules/terminal-core';

const fs = buildFs(career, skills, projects);
const commands = ['help', 'ls', 'cd', 'cat', 'pwd', 'whoami', 'echo', 'date', 'history', 'neofetch', 'git', 'open', 'theme', 'lang', 'accent', 'sudo', 'cmatrix', 'pacman', 'warp', 'dvd', 'cowsay', 'fortune', 'man', 'clear', 'exit'];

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

  it('renders cowsay messages with escaping and a default moo', () => {
    expect(renderCowsay('<b>hello</b>')).toContain('&lt; &lt;b&gt;hello&lt;/b&gt; &gt;');
    expect(renderCowsay('')).toContain('moo. now ship it.');
    expect(FORTUNES.length).toBeGreaterThan(0);
  });
});

describe('virtual filesystem', () => {
  it('builds expected files and project notes', () => {
    expect(fs.children['README.md']?.type).toBe('file');
    const projectsDir = resolveDir(fs, [], 'projects');
    expect(projectsDir).not.toBeNull();
    expect(Object.keys(projectsDir!.children).length).toBe(projects.length);
  });

  it('keeps a readable hidden profile and lists it only when requested', () => {
    const profile = resolvePath(fs, [], '.profile');
    expect(profile?.type).toBe('file');
    if (profile?.type === 'file') expect(profile.content).toContain('shell=faux-zsh');

    const readme = resolvePath(fs, [], 'README.md');
    const careerLog = resolvePath(fs, [], 'career.log');
    expect(readme?.type === 'file' && readme.content).toContain('Senior Software Solutions Engineer');
    expect(careerLog?.type === 'file' && careerLog.content).toContain('Senior Software Engineer');
    expect(careerLog?.type === 'file' && careerLog.content).toContain('Volvo DTO — Senior Software Solutions Engineer');

    const root = resolveDir(fs, [], '.')!;
    expect(listDirEntries(root, false).some(([name]) => name === '.profile')).toBe(false);
    expect(listDirEntries(root, true).some(([name]) => name === '.profile')).toBe(true);
  });

  it('normalises relative, home and parent paths', () => {
    expect(splitPath([], '~')).toEqual([]);
    expect(splitPath(['projects'], '..')).toEqual([]);
    expect(splitPath([], '~/projects/./')).toEqual(['projects']);
    expect(splitPath(['projects'], 'flight-planning-advisory-system.md')).toEqual(['projects', 'flight-planning-advisory-system.md']);
  });

  it('resolves files and rejects missing paths', () => {
    const node = resolvePath(fs, [], 'projects/flight-planning-advisory-system.md');
    expect(node?.type).toBe('file');
    expect(resolvePath(fs, [], 'nope')).toBeNull();
    expect(resolveDir(fs, [], 'README.md')).toBeNull();
  });
});

describe('ls options', () => {
  it('defaults to plain, non-hidden output', () => {
    expect(parseLsArgs([])).toEqual({ long: false, all: false, humanReadable: false, target: '' });
    expect(parseLsArgs(['projects'])).toEqual({ long: false, all: false, humanReadable: false, target: 'projects' });
  });

  it('matches the common long, human-readable and hidden flag combinations', () => {
    expect(parseLsArgs(['-l'])).toEqual({ long: true, all: false, humanReadable: false, target: '' });
    expect(parseLsArgs(['-lh'])).toEqual({ long: true, all: false, humanReadable: true, target: '' });
    expect(parseLsArgs(['-lah'])).toEqual({ long: true, all: true, humanReadable: true, target: '' });
    expect(parseLsArgs(['-lha', 'projects'])).toEqual({ long: true, all: true, humanReadable: true, target: 'projects' });
    expect(parseLsArgs(['-l', '-a', 'projects'])).toEqual({ long: true, all: true, humanReadable: false, target: 'projects' });
  });
});

describe('tab completion', () => {
  it('completes the first token to a unique command with trailing space', () => {
    expect(completeInput('neo', fs, [], commands)).toEqual({ value: 'neofetch ', candidates: ['neofetch'] });
  });

  it('suggests all commands sharing a prefix', () => {
    const result = completeInput('c', fs, [], commands);
    expect(result.candidates).toEqual(['cat', 'cd', 'clear', 'cmatrix', 'cowsay']);
    expect(result.value).toBe('c');
  });

  it('completes directory arguments for cd', () => {
    expect(completeInput('cd pro', fs, [], commands).value).toBe('cd projects/');
    expect(completeInput('cd ', fs, [], commands).candidates).toEqual(['projects/']);
    expect(completeInput('cat projects/flight-planning', fs, [], commands).value).toBe('cat projects/flight-planning-advisory-system.md');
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
