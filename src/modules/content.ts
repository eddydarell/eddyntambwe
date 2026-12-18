import { projects, articles } from '../data';

export function renderProjects(): void {
  const projectList = document.querySelector('#project-list');
  if (!projectList) return;
  projects.forEach((project) => {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.innerHTML = `
      <div class="project-meta"><span>${project.pr}</span><h3>${project.title}</h3><p>${project.text}</p><div class="stack">${project.stack.map((s) => `<i>${s}</i>`).join('')}</div></div>
      <div class="project-visual"><img class="project-photo" src="${project.photo}" alt="" loading="lazy"><div class="data-grid"></div>
        ${project.visual === 'flight' ? '<svg class="route-svg" viewBox="0 0 500 300"><path d="M70 220 C170 40 340 40 430 200"/><circle cx="70" cy="220" r="5"/><circle cx="430" cy="200" r="5"/></svg>' : ''}
        <span class="visual-label">${project.org}</span>
      </div>`;
    projectList.appendChild(card);
  });
}

export function renderArticles(): void {
  const grid = document.querySelector('#article-grid');
  if (!grid) return;
  const formatter = new Intl.DateTimeFormat('en-GB', { month: 'short', day: '2-digit', year: 'numeric' });
  articles.forEach((article) => {
    const a = document.createElement('a');
    a.href = article.url;
    a.target = '_blank';
    a.rel = 'noreferrer';
    const date = formatter.format(new Date(article.date));
    a.innerHTML = `<span>${date} / substack</span><h3>${article.title}</h3><p>${article.description}</p><b>↗</b>`;
    grid.appendChild(a);
  });
}
