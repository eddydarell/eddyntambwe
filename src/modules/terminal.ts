import { career, skills, projects } from '../data';
import { applyTheme } from './theme';
import { createArcade, matchLightSequence, type ArcadeEffect, LIGHT_SEQUENCES } from './arcade';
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
  splitPath,
  type FsDir
} from './terminal-core';

const fs = buildFs(career, skills, projects);
const HISTORY_KEY = 'eddy-terminal-history';

function loadHistory(): string[] {
  try {
    const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter((entry): entry is string => typeof entry === 'string').slice(-100) : [];
  } catch {
    return [];
  }
}

function saveHistory(history: string[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-100)));
  } catch {
    // Storage may be unavailable in private mode; history still works in-memory.
  }
}

export function initTerminal(): void {
  const terminal = document.querySelector('#terminal-panel') as HTMLElement;
  const input = document.querySelector('#terminal-input') as HTMLInputElement;
  const output = document.querySelector('#terminal-output') as HTMLElement;
  if (!terminal || !input || !output) return;

  let cwd: string[] = [];
  const history = loadHistory();
  let historyIndex = history.length;
  let closeArcade: (() => void) | null = null;

  function launchArcade(effect: ArcadeEffect) {
    closeArcade?.();
    closeArcade = createArcade(effect, () => { closeArcade = null; });
  }

  function promptPath(): string {
    return `~${cwd.length ? '/' + cwd.join('/') : ''}`;
  }

  const triggers = document.querySelectorAll<HTMLElement>('#terminal-trigger, #hero-terminal');
  let opener: HTMLElement | null = null;
  let focusTimer: number | undefined;
  triggers.forEach((trigger) => {
    trigger.setAttribute('aria-controls', terminal.id);
    trigger.setAttribute('aria-expanded', 'false');
  });

  function openTerminal() {
    if (!terminal.classList.contains('open')) opener = document.activeElement as HTMLElement | null;
    terminal.inert = false;
    terminal.classList.add('open');
    terminal.setAttribute('aria-hidden', 'false');
    triggers.forEach((trigger) => trigger.setAttribute('aria-expanded', 'true'));
    if (focusTimer !== undefined) window.clearTimeout(focusTimer);
    focusTimer = window.setTimeout(() => {
      if (terminal.classList.contains('open') && !document.querySelector('#terminal-arcade')) input.focus();
    }, 80);
  }
  function closeTerminal() {
    if (focusTimer !== undefined) {
      window.clearTimeout(focusTimer);
      focusTimer = undefined;
    }
    const restoreFocus = terminal.contains(document.activeElement);
    terminal.classList.remove('open');
    if (restoreFocus && opener?.isConnected && !opener.closest('[inert]')) opener.focus({ preventScroll: true });
    terminal.setAttribute('aria-hidden', 'true');
    terminal.inert = true;
    triggers.forEach((trigger) => trigger.setAttribute('aria-expanded', 'false'));
  }

  document.querySelector('#terminal-trigger')?.addEventListener('click', openTerminal);
  document.querySelector('#hero-terminal')?.addEventListener('click', openTerminal);
  document.querySelector('#terminal-close')?.addEventListener('click', closeTerminal);
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      terminal.classList.contains('open') ? closeTerminal() : openTerminal();
    }
    if (e.key === 'Escape' && terminal.classList.contains('open')) closeTerminal();
  });

  const lightHistory: string[] = [];
  const longestLightSequence = Math.max(...LIGHT_SEQUENCES.map((sequence) => sequence.lights.length));
  terminal.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const light = event.target.closest<HTMLElement>('.terminal-light[data-light]');
    if (!light) return;
    const color = light.dataset.light;
    if (!color) return;
    lightHistory.push(color);
    if (lightHistory.length > longestLightSequence) lightHistory.shift();
    const matchedEffect = matchLightSequence(lightHistory);
    if (matchedEffect) {
      lightHistory.length = 0;
      launchArcade(matchedEffect);
    }
  });

  function print(html: string, cls = '') {
    const line = document.createElement('p');
    if (cls) line.className = cls;
    line.innerHTML = html;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  }

  function printTable(rows: Array<{ perm: string; size: string; date: string; name: string; isDir: boolean }>) {
    const table = document.createElement('table');
    rows.forEach((row) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td class="dim">${row.perm}</td><td>${row.size}</td><td class="dim">${row.date}</td><td class="${row.isDir ? 'name dir' : 'name'}">${escapeHtml(row.name)}${row.isDir ? '/' : ''}</td>`;
      table.appendChild(tr);
    });
    output.appendChild(table);
    output.scrollTop = output.scrollHeight;
  }

  function neofetch() {
    const art = [
      '    ███████╗███╗   ██╗',
      '    ██╔════╝████╗  ██║',
      '    █████╗  ██╔██╗ ██║',
      '    ██╔══╝  ██║╚██╗██║',
      '    ███████╗██║ ╚████║',
      '    ╚══════╝╚═╝  ╚═══╝'
    ].join('\n');
    print(
      `<pre style="margin:0;color:var(--lime)">${art}</pre>` +
      `<b>eddy</b>@<b>portfolio</b><br>` +
      `------------------<br>` +
      `OS: eddyOS (git-based)<br>` +
      `Shell: faux-zsh 1.0<br>` +
      `Uptime: 12+ years<br>` +
      `Languages: EN, FR, SV, SW, LN<br>` +
      `Stack: ${skills.slice(0, 6).map((s) => s.label).join(', ')}…`
    );
  }

  function humanReadableSize(size: number): string {
    const units = ['B', 'K', 'M', 'G', 'T'];
    let value = size;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
      value /= 1024;
      unit++;
    }
    return `${unit === 0 ? value : value.toFixed(value < 10 ? 1 : 0)}${units[unit]}`;
  }

  function listDir(options: ReturnType<typeof parseLsArgs>) {
    const dir: FsDir | null = resolveDir(fs, cwd, options.target || '.');
    if (!dir) { print(`ls: ${escapeHtml(options.target)}: No such file or directory`, 'err'); return; }
    const entries = listDirEntries(dir, options.all);
    if (!entries.length) { print('<span class="dim">(empty)</span>'); return; }
    if (!options.long) {
      print(entries.map(([name, node]) => (node.type === 'dir' ? `<b>${escapeHtml(name)}/</b>` : escapeHtml(name))).join('&nbsp;&nbsp;&nbsp;'));
      return;
    }
    printTable(entries.map(([name, node], i) => ({
      perm: node.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--',
      size: node.type === 'dir' ? '--' : options.humanReadable ? humanReadableSize(node.size) : `${node.size}b`,
      date: `2026-${String((i % 12) + 1).padStart(2, '0')}-14`,
      name,
      isDir: node.type === 'dir'
    })));
  }

  function catFile(target: string) {
    if (!target) { print('usage: cat &lt;file&gt;', 'err'); return; }
    const node = resolvePath(fs, cwd, target);
    if (!node) { print(`cat: ${escapeHtml(target)}: No such file or directory`, 'err'); return; }
    if (node.type === 'dir') { print(`cat: ${escapeHtml(target)}: Is a directory`, 'err'); return; }
    print(escapeHtml(node.content).replace(/\n/g, '<br>'));
  }

  function changeDir(target: string) {
    if (!target || target === '~') { cwd = []; return; }
    const node = resolvePath(fs, cwd, target);
    if (!node || node.type !== 'dir') { print(`cd: ${escapeHtml(target)}: No such directory`, 'err'); return; }
    cwd = splitPath(cwd, target);
  }

  const commands: Record<string, (args: string[]) => void> = {
    help: () => print(
      '<b>help</b>  ls  ls -l  ls -lh  ls -lah  cd &lt;dir&gt;  cat &lt;file&gt;  pwd  whoami  echo  date  history  neofetch<br>' +
      '<b>git log</b>  open &lt;section&gt;  theme light|dark  lang &lt;code&gt;  accent &lt;hex&gt;  sudo contact-me  clear  exit<br>' +
      '<b>cmatrix</b>  pacman  warp  dvd  cowsay &lt;message&gt;  fortune  man &lt;command&gt;<br>' +
      'Tab completes commands and paths. ↑/↓ recalls history.'
    ),
    whoami: () => print('eddy ntambwe / Senior Software Solutions Engineer / gothenburg, sweden'),
    pwd: () => print(promptPath()),
    ls: (args) => {
      listDir(parseLsArgs(args));
    },
    cat: (args) => catFile(args[0] ?? ''),
    cd: (args) => changeDir(args[0] ?? ''),
    echo: (args) => print(escapeHtml(args.join(' '))),
    date: () => print(new Date().toString()),
    history: () => print(history.map((entry, i) => `${i + 1}  ${escapeHtml(entry)}`).join('<br>') || '<span class="dim">(empty)</span>'),
    neofetch,
    git: (args) => {
      if (args[0] === 'log') print(career.map((entry) => `<b>${entry.hash}</b> ${entry.org} — ${entry.title}`).join('<br>'));
      else if (args[0] === 'push' && args.includes('--force')) print('remote: rejected — this career only moves forward.', 'err');
      else print('usage: git log', 'err');
    },
    open: (args) => {
      const section = args[0] ? document.getElementById(args[0]) : null;
      if (!section) { print(`open: unknown section '${escapeHtml(args[0] ?? '')}'. Try: hero, career, skills, projects, writing, contact`, 'err'); return; }
      section.scrollIntoView({ behavior: 'smooth' });
    },
    theme: (args) => {
      if (args[0] === 'light' || args[0] === 'dark') applyTheme(args[0]);
      else print('usage: theme light | dark', 'err');
    },
    lang: (args) => print(`locale easter egg: ${escapeHtml(args[0] || 'en')}`),
    accent: (args) => {
      if (args[0] && CSS.supports('color', args[0])) document.documentElement.style.setProperty('--lime', args[0]);
      else print('usage: accent &lt;css-color&gt;', 'err');
    },
    sudo: (args) => {
      const command = args.join(' ');
      if (command === 'contact-me') document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      else if (command.startsWith('rm -rf')) print('nice try — the only deletions here are legacy code.', 'err');
      else print('Permission granted. But this terminal has no root.', 'err');
    },
    cmatrix: () => launchArcade('cmatrix'),
    pacman: () => launchArcade('pacman'),
    warp: () => launchArcade('warp'),
    dvd: () => launchArcade('dvd'),
    cowsay: (args) => print(renderCowsay(args.join(' '))),
    fortune: () => print(`<span class="dim">fortune:</span> ${escapeHtml(FORTUNES[Math.floor(Math.random() * FORTUNES.length)])}`),
    man: (args) => print(args[0] ? `No manual entry for ${escapeHtml(args[0])}. This isn't a real shell.` : 'usage: man &lt;command&gt;'),
    clear: () => { output.innerHTML = ''; },
    exit: () => closeTerminal()
  };

  print("Welcome to eddy/main. Type <b>help</b> to list commands, or <b>neofetch</b> for the stats.");

  const form = document.querySelector('#terminal-form') as HTMLFormElement | null;
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const parsed = parseCommand(input.value);
    if (!parsed) return;
    history.push(parsed.raw);
    if (history.length > 100) history.splice(0, history.length - 100);
    saveHistory(history);
    historyIndex = history.length;
    print(`<span>${promptPath()} $</span> ${escapeHtml(parsed.raw)}`);
    const handler = commands[parsed.command];
    if (handler) handler(parsed.args);
    else print(`command not found: ${escapeHtml(parsed.raw)}. Try <b>help</b>.`, 'err');
    input.value = '';
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex > 0) { historyIndex--; input.value = history[historyIndex] ?? ''; }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < history.length - 1) { historyIndex++; input.value = history[historyIndex] ?? ''; }
      else { historyIndex = history.length; input.value = ''; }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const completion = completeInput(input.value, fs, cwd, Object.keys(commands));
      input.value = completion.value;
      if (completion.candidates.length > 1) {
        print(`<span class="dim">${completion.candidates.map(escapeHtml).join('&nbsp;&nbsp;')}</span>`);
      }
    }
  });
}
