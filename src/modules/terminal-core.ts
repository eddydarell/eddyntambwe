import type { CareerEntry, Project, SkillNode } from '../data';

export type FsFile = { type: 'file'; content: string; size: number };
export type FsDir = { type: 'dir'; children: Record<string, FsNode> };
export type FsNode = FsFile | FsDir;

export interface ParsedCommand {
  command: string;
  args: string[];
  raw: string;
}

export interface CompletionResult {
  value: string;
  candidates: string[];
}

export interface LsOptions {
  long: boolean;
  all: boolean;
  humanReadable: boolean;
  target: string;
}

export const TERMINAL_SECTIONS = ['hero', 'career', 'skills', 'projects', 'writing', 'contact'];

export const FORTUNES = [
  'Ship it. Then write the test.',
  "There is no cloud — it is just someone else's computer.",
  'A clean git history is a gift to your future self.',
  'Delete more code. It is the cheapest performance win.',
  'It works on my machine. Therefore, we will ship your machine.',
  'The best error message is the one you never have to write.'
];

export function renderCowsay(message: string): string {
  const text = message.trim() || 'moo. now ship it.';
  const border = '_'.repeat(text.length + 2);
  return `<pre style="margin:0;color:var(--terminal-value)"> ${border}\n&lt; ${escapeHtml(text)} &gt;\n ${'-'.repeat(text.length + 2)}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )/\\\n                ||----w |\n                ||     ||</pre>`;
}

function file(content: string): FsFile {
  return { type: 'file', content, size: content.length };
}

function dir(children: Record<string, FsNode>): FsDir {
  return { type: 'dir', children };
}

export function buildFs(career: CareerEntry[], skills: SkillNode[], projects: Project[]): FsDir {
  const projectFiles: Record<string, FsNode> = {};
  projects.forEach((project) => {
    const name = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    projectFiles[name] = file(`# ${project.title}\n${project.org}\n\n${project.text}\n\nstack: ${project.stack.join(', ')}`);
  });

  return dir({
    'README.md': file(
      "Eddy Ntambwe — Senior Software Solutions Engineer.\n\nRun 'cat career.log', 'ls projects', or 'neofetch' to explore.\nType 'help' for the full command list."
    ),
    'career.log': file(career.map((entry) => `${entry.hash}  ${entry.year.padEnd(10)}  ${entry.org} — ${entry.title}`).join('\n')),
    'skills.json': file(JSON.stringify(skills.map((skill) => skill.label))),
    'resume.pdf': file('[binary file — try: sudo contact-me]'),
    '.profile': file('user=eddy\nshell=faux-zsh\n'),
    'secrets.txt': file(
      "you found it.\n\nhints:\n- konami code: ↑ ↑ ↓ ↓ ← → ← → b a\n- try 'theme light'\n- click the terminal lights: red → amber → green\n- longer light sequences unlock more: try 4, 5 or 6 clicks\n- try 'cmatrix', 'pacman', 'warp' or 'dvd' in the terminal\n- try 'cowsay hello', 'fortune', or 'git push --force'\n- click the footer moon to toggle the theme"
    ),
    projects: dir(projectFiles)
  });
}

export function parseLsArgs(args: string[]): LsOptions {
  const optionArgs = args.filter((arg) => arg.startsWith('-'));
  const flags = optionArgs.map((arg) => arg.slice(1)).join('');
  return {
    long: flags.includes('l'),
    all: flags.includes('a'),
    humanReadable: flags.includes('h'),
    target: args.find((arg) => !arg.startsWith('-')) ?? ''
  };
}

export function listDirEntries(dir: FsDir, includeHidden: boolean): Array<[string, FsNode]> {
  return Object.entries(dir.children).filter(([name]) => includeHidden || !name.startsWith('.'));
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function parseCommand(rawValue: string): ParsedCommand | null {
  const raw = rawValue.trim();
  if (!raw) return null;
  const [command, ...args] = raw.split(/\s+/);
  return { command: command.toLowerCase(), args, raw };
}

export function splitPath(cwd: string[], target: string): string[] {
  if (!target || target === '~') return [];
  let rest = target;
  let base: string[] = [];
  if (rest.startsWith('/')) {
    rest = rest.replace(/^\/+/, '');
  } else if (rest.startsWith('~/')) {
    rest = rest.slice(2);
  } else {
    base = [...cwd];
  }
  for (const segment of rest.split('/')) {
    if (!segment || segment === '.') continue;
    if (segment === '..') base.pop();
    else base.push(segment);
  }
  return base;
}

export function resolvePath(fs: FsDir, cwd: string[], target: string): FsNode | null {
  let node: FsNode = fs;
  for (const part of splitPath(cwd, target)) {
    if (node.type !== 'dir' || !node.children[part]) return null;
    node = node.children[part];
  }
  return node;
}

export function resolveDir(fs: FsDir, cwd: string[], target = ''): FsDir | null {
  const node = resolvePath(fs, cwd, target);
  return node && node.type === 'dir' ? node : null;
}

function commonPrefix(values: string[]): string {
  if (!values.length) return '';
  let prefix = values[0];
  for (const value of values.slice(1)) {
    while (prefix && !value.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

export function completeInput(
  inputValue: string,
  fs: FsDir,
  cwd: string[],
  commandNames: string[],
  sections: string[] = TERMINAL_SECTIONS
): CompletionResult {
  if (!inputValue.trim()) return { value: inputValue, candidates: [] };
  const endsWithSpace = /\s$/.test(inputValue);
  const parts = inputValue.trimStart().split(/\s+/);
  const completingFirst = parts.length === 1 && !endsWithSpace;

  if (completingFirst) {
    const prefix = parts[0];
    const candidates = [...commandNames].filter((name) => name.startsWith(prefix)).sort();
    if (!candidates.length) return { value: inputValue, candidates: [] };
    if (candidates.length === 1) return { value: `${candidates[0]} `, candidates };
    const common = commonPrefix(candidates);
    return { value: common.length > prefix.length ? common : inputValue, candidates };
  }

  const command = parts[0].toLowerCase();
  const current = endsWithSpace ? '' : parts[parts.length - 1];
  const before = endsWithSpace ? parts.slice(1) : parts.slice(1, -1);
  const prefixBefore = [parts[0], ...before].join(' ') + (before.length ? ' ' : ' ');

  if (command === 'open') {
    const candidates = sections.filter((section) => section.startsWith(current)).sort();
    if (!candidates.length) return { value: inputValue, candidates: [] };
    if (candidates.length === 1) return { value: `open ${candidates[0]}`, candidates };
    return { value: inputValue, candidates };
  }

  if (command === 'theme') {
    const candidates = ['light', 'dark'].filter((mode) => mode.startsWith(current)).sort();
    if (!candidates.length) return { value: inputValue, candidates: [] };
    if (candidates.length === 1) return { value: `theme ${candidates[0]}`, candidates };
    return { value: inputValue, candidates };
  }

  if (!['ls', 'cat', 'cd'].includes(command)) return { value: inputValue, candidates: [] };

  const slash = current.lastIndexOf('/');
  const dirPart = slash >= 0 ? current.slice(0, slash + 1) : '';
  const namePrefix = slash >= 0 ? current.slice(slash + 1) : current;
  const dirNode = resolveDir(fs, cwd, dirPart || '.') ?? (command === 'ls' ? fs : null);
  if (!dirNode) return { value: inputValue, candidates: [] };
  const candidates = Object.entries(dirNode.children)
    .filter(([name, node]) => name.startsWith(namePrefix) && (command !== 'cd' || node.type === 'dir'))
    .map(([name, node]) => `${dirPart}${name}${node.type === 'dir' ? '/' : ''}`)
    .sort();
  if (!candidates.length) return { value: inputValue, candidates: [] };
  if (candidates.length === 1) {
    return { value: `${prefixBefore}${candidates[0]}`, candidates };
  }
  const common = commonPrefix(candidates);
  return {
    value: common.length > current.length ? `${prefixBefore}${common}` : inputValue,
    candidates
  };
}
