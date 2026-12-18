import { career, skills, projects } from '../data';

type FsFile = { type: 'file'; content: string; size: number };
type FsDir = { type: 'dir'; children: Record<string, FsNode> };
type FsNode = FsFile | FsDir;

function file(content: string): FsFile {
  return { type: 'file', content, size: content.length };
}

function dir(children: Record<string, FsNode>): FsDir {
  return { type: 'dir', children };
}

function buildFs(): FsDir {
  const projectFiles: Record<string, FsNode> = {};
  projects.forEach((p) => {
    const name = `${p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    projectFiles[name] = file(`# ${p.title}\n${p.org}\n\n${p.text}\n\nstack: ${p.stack.join(', ')}`);
  });

  return dir({
    'README.md': file(
      "Eddy Ntambwe — senior software engineer.\n\nRun 'cat career.log', 'ls projects', or 'neofetch' to explore.\nType 'help' for the full command list."
    ),
    'career.log': file(career.map((c) => `${c.hash}  ${c.year.padEnd(10)}  ${c.org} — ${c.title}`).join('\n')),
    'skills.json': file(JSON.stringify(skills.map((s) => s.label))),
    'resume.pdf': file('[binary file — try: sudo hire-me]'),
    'secrets.txt': file(
      "you found it.\n\nhints:\n- try the konami code: ↑ ↑ ↓ ↓ ← → ← → b a\n- try 'theme light'\n- click the footer moon three times"
    ),
    projects: dir(projectFiles)
  });
}

const fs = buildFs();

export function initTerminal(): void {
  const terminal = document.querySelector('#terminal-panel') as HTMLElement;
  const input = document.querySelector('#terminal-input') as HTMLInputElement;
  const output = document.querySelector('#terminal-output') as HTMLElement;
  if (!terminal || !input || !output) return;

  let cwd: string[] = [];
  const history: string[] = [];
  let historyIndex = -1;

  function resolveDir(path: string[]): FsDir {
    let node: FsNode = fs;
    for (const part of path) {
      if (node.type === 'dir' && node.children[part] && node.children[part].type === 'dir') {
        node = node.children[part];
      }
    }
    return node as FsDir;
  }

  function promptPath(): string {
    return `~${cwd.length ? '/' + cwd.join('/') : ''}`;
  }

  const triggers = document.querySelectorAll<HTMLElement>('#terminal-trigger, #hero-terminal');
  let opener: HTMLElement | null = null;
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
    setTimeout(() => { if (terminal.classList.contains('open')) input.focus(); }, 80);
  }
  function closeTerminal() {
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

  function print(html: string, cls = '') {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    p.innerHTML = html;
    output.appendChild(p);
    output.scrollTop = output.scrollHeight;
  }

  function printTable(rows: Array<{ perm: string; size: string; date: string; name: string; isDir: boolean }>) {
    const table = document.createElement('table');
    rows.forEach((row) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td class="dim">${row.perm}</td><td>${row.size}</td><td class="dim">${row.date}</td><td class="${row.isDir ? 'name dir' : 'name'}">${row.name}${row.isDir ? '/' : ''}</td>`;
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

  function ls(args: string[]) {
    const long = args.includes('-la') || args.includes('-l') || args.includes('-a');
    const target = resolveDir(cwd);
    const entries = Object.entries(target.children);
    if (!entries.length) { print('<span class="dim">(empty)</span>'); return; }
    if (!long) {
      print(entries.map(([name, node]) => (node.type === 'dir' ? `<b>${name}/</b>` : name)).join('&nbsp;&nbsp;&nbsp;'));
      return;
    }
    printTable(entries.map(([name, node], i) => ({
      perm: node.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--',
      size: node.type === 'dir' ? '--' : `${node.size}b`,
      date: `2026-${String((i % 12) + 1).padStart(2, '0')}-14`,
      name,
      isDir: node.type === 'dir'
    })));
  }

  function cat(args: string[]) {
    if (!args[0]) { print('usage: cat &lt;file&gt;', 'err'); return; }
    const target = resolveDir(cwd);
    const node = target.children[args[0]];
    if (!node) { print(`cat: ${args[0]}: No such file or directory`, 'err'); return; }
    if (node.type === 'dir') { print(`cat: ${args[0]}: Is a directory`, 'err'); return; }
    print(node.content.replace(/\n/g, '<br>'));
  }

  function cd(args: string[]) {
    const target = args[0];
    if (!target || target === '~') { cwd = []; return; }
    if (target === '..') { cwd.pop(); return; }
    const dirNode = resolveDir(cwd);
    const next = dirNode.children[target];
    if (!next || next.type !== 'dir') { print(`cd: ${target}: No such directory`, 'err'); return; }
    cwd.push(target);
  }

  const root = document.documentElement;
  function setTheme(mode: 'light' | 'dark') {
    root.dataset.theme = mode;
    localStorage.setItem('eddy-theme', mode);
  }

  const commands: Record<string, (args: string[]) => void> = {
    help: () => print(
      '<b>help</b>  ls [-la]  cd &lt;dir&gt;  cat &lt;file&gt;  pwd  whoami  echo  date  history  neofetch<br>' +
      '<b>git log</b>  open &lt;section&gt;  theme light|dark  lang &lt;code&gt;  accent &lt;hex&gt;  sudo hire-me  clear  exit'
    ),
    whoami: () => print('eddy ntambwe / senior software engineer / gothenburg, sweden'),
    pwd: () => print(promptPath()),
    ls,
    cat,
    cd,
    echo: (args) => print(args.join(' ')),
    date: () => print(new Date().toString()),
    history: () => print(history.map((h, i) => `${i + 1}  ${h}`).join('<br>') || '<span class="dim">(empty)</span>'),
    neofetch,
    git: (args) => {
      if (args[0] === 'log') print(career.map((c) => `<b>${c.hash}</b> ${c.org} — ${c.title}`).join('<br>'));
      else print('usage: git log', 'err');
    },
    open: (args) => { document.querySelector(`#${args[0]}`)?.scrollIntoView({ behavior: 'smooth' }); },
    theme: (args) => {
      if (args[0] === 'light' || args[0] === 'dark') setTheme(args[0]);
      else print('usage: theme light | dark', 'err');
    },
    lang: (args) => print(`locale easter egg: ${args[0] || 'en'}`),
    accent: (args) => { if (args[0]) root.style.setProperty('--lime', args[0]); },
    sudo: (args) => {
      if (args.join(' ') === 'hire-me') document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
      else print('Permission granted. But this terminal has no root.', 'err');
    },
    man: (args) => print(args[0] ? `No manual entry for ${args[0]}. This isn't a real shell.` : 'usage: man &lt;command&gt;'),
    clear: () => { output.innerHTML = ''; },
    exit: () => closeTerminal()
  };

  print("Welcome to eddy/main. Type <b>help</b> to list commands, or <b>neofetch</b> for the stats.");

  const form = document.querySelector('#terminal-form') as HTMLFormElement;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = input.value.trim();
    if (!raw) return;
    history.push(raw);
    historyIndex = history.length;
    print(`<span>${promptPath()} $</span> ${raw}`);
    const [command, ...args] = raw.split(/\s+/);
    const handler = commands[command.toLowerCase()];
    if (handler) handler(args);
    else print(`command not found: ${raw}. Try <b>help</b>.`, 'err');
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
    }
  });
}
