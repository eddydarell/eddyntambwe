export interface CareerEntry {
  id: string;
  year: string;
  hash: string;
  org: string;
  branch: string;
  title: string;
  text: string;
  stack: string[];
  /** 0 = main spine, 1+ = feature/side branch lanes */
  lane: number;
  /** index of the main-lane entry this branch grows out of (undefined for lane 0) */
  branchFrom?: number;
  /** index of the main-lane entry this branch merges back into (undefined = still open / HEAD) */
  mergeInto?: number;
}

export const career: CareerEntry[] = [
  {
    id: 'dgda', year: '2013—2014', hash: 'a13f7c', org: 'DGDA / Ministry of Finance', branch: 'main',
    title: 'Software Developer', lane: 0,
    text: 'Designed a pharmacy and healthcare management module for customs agents in C#/VB.NET, backed by SQL Server and IIS.',
    stack: ['git']
  },
  {
    id: 'playipp', year: '2015—2016', hash: '6bd21e', org: 'PLAYipp AB', branch: 'main',
    title: 'Trainee → Software Developer', lane: 0,
    text: 'Vanilla JS and PHP digital signage, social feeds, a color picker and Raspberry Pi office automation.',
    stack: ['git']
  },
  {
    id: 'timer-group', year: '2016—2019', hash: '44c09a', org: 'Timer Group AB', branch: 'main',
    title: 'Trainee → Web Developer → Sys Admin', lane: 0,
    text: 'Punch-clock app, Ionic PWA, cloud migration, payroll PDF automation and full-stack delivery.',
    stack: ['git', 'terraform']
  },
  {
    id: 'timewave', year: '2019—2023', hash: '8e0d12', org: 'TimeWave AB', branch: 'main',
    title: 'Full-stack → UX/UI Developer', lane: 0,
    text: 'Modernised the ERP, drove jQuery replacement with Vue, and built a Laravel back-office for hundreds of organisations.',
    stack: ['vue', 'react', 'postgresql', 'git']
  },
  {
    id: 'jeppesen', year: '2023—2025', hash: 'f91bb4', org: 'Jeppesen / Boeing', branch: 'feature/flight-planning', lane: 1, branchFrom: 3, mergeInto: 6,
    title: 'Lead Frontend & UI/UX Developer',
    text: 'Built and took a flight planning PWA PoC into production, with route plotting and direct customer iteration.',
    stack: ['vue', 'graphql', 'python', 'kubernetes']
  },
  {
    id: 'pim', year: '2024—2025', hash: '2ce42a', org: 'Side project', branch: 'side/pim', lane: 2, branchFrom: 3, mergeInto: 6,
    title: 'Lead Engineer & Architect',
    text: 'A sole-developed PIM platform for a furniture startup, designed around microservices and open-source AI tooling.',
    stack: ['vue', 'postgresql', 'kafka', 'redis', 'prisma']
  },
  {
    id: 'capgemini', year: '2025—2026', hash: '91d5a0', org: 'Capgemini', branch: 'main', lane: 0,
    title: 'Senior Software Engineer',
    text: 'Senior delivery lead within an automotive and cloud-native consultancy environment.',
    stack: ['typescript', 'nestjs', 'azure', 'docker']
  },
  {
    id: 'volvo', year: '2026—now', hash: 'HEAD', org: 'Volvo DTO', branch: 'feature/fleet-and-site', lane: 1, branchFrom: 6,
    title: 'Senior Software Engineer',
    text: 'Geographical and time-based machine fencing, migration work and event-driven microservices for thousands of Volvo CE customers.',
    stack: ['nestjs', 'azure', 'kubernetes', 'postgresql']
  }
];

export interface Project {
  pr: string;
  title: string;
  org: string;
  text: string;
  stack: string[];
  visual: string;
  photo: string;
}

export const projects: Project[] = [
  { pr: '#144 feat(flight)', title: 'Flight planning PWA', org: 'Jeppesen / Boeing', text: 'Turned a Boeing flight engine into a route-optimising, cloud-first planning experience. The PoC became the foundation for full production development.', stack: ['Vue', 'D3.js', 'GeoJSON', 'Flask', 'Kubernetes', 'Helm'], visual: 'flight', photo: '/images/code.jpeg' },
  { pr: '#087 feat(pim)', title: 'PIM for the future', org: 'Solo startup project', text: 'A lightweight, tenant-aware product information platform with semantic search, RAG knowledge bases and channel distribution.', stack: ['Bun', 'Deno', 'Vue', 'Kafka', 'Qdrant', 'Keycloak', 'Vault'], visual: 'pim', photo: '/images/server.jpeg' },
  { pr: '#039 feat(fencing)', title: 'Connected machines, boundaries', org: 'Volvo Construction Equipment', text: 'Designed and shipped geographical and time-based machine fencing for a production fleet serving customers worldwide.', stack: ['NestJS', 'TypeScript', 'GIS', 'Azure', 'PostgreSQL', 'Prisma'], visual: 'fencing', photo: '/images/machinery.jpeg' },
  { pr: '#018 refactor(erp)', title: 'From jQuery to Vue', org: 'TimeWave AB', text: 'Phased out legacy UI patterns in an ERP used for years, while keeping hundreds of organisations running during the migration.', stack: ['Vue', 'React', 'Laravel', 'MySQL', 'Ansible'], visual: 'modernise', photo: '/images/code.jpeg' },
  { pr: '#011 chore(infra)', title: 'One punch, all systems', org: 'Timer Group AB', text: 'Electron time tracking, a hybrid PWA, a multi-server cloud migration and automated payroll document workflows.', stack: ['Electron', 'Ionic', 'PHP', 'Linux', 'PhantomJS'], visual: 'migration', photo: '/images/server.jpeg' },
  { pr: '#003 feat(play)', title: 'A color that responds', org: 'PLAYipp / portfolio easter egg', text: 'A small vanilla-JS color picker grew from the earliest branch and still captures the joy of direct, tactile interaction.', stack: ['JavaScript', 'HTML', 'CSS', 'SVG'], visual: 'colour', photo: '/images/code.jpeg' },
  { pr: '#001 feat(community)', title: 'A playground for ideas', org: 'PlayInnovation.se', text: 'An association for practical learning and community innovation, giving future minds space to create and experiment.', stack: ['Community', 'Education', 'Open source', 'Leadership'], visual: 'community', photo: '/images/machinery.jpeg' }
];

export interface Article {
  title: string;
  description: string;
  date: string;
  url: string;
}

/** Pulled from https://eddyntambwe.substack.com/feed */
export const articles: Article[] = [
  { title: 'Deterministic Schema Fingerprinting', description: 'The surprisingly useful side of cryptography.', date: '2026-08-12', url: 'https://eddyntambwe.substack.com/p/deterministic-schema-fingerprinting' },
  { title: 'Productive Under Pressure', description: 'Lessons from three months of building the plane while flying it.', date: '2026-04-15', url: 'https://eddyntambwe.substack.com/p/productive-under-pressure-how-i-stayed' },
  { title: 'The Year I Finally Stopped Running from Vim', description: "A software engineer's journey from Vim panic to Neovim enlightenment.", date: '2026-02-03', url: 'https://eddyntambwe.substack.com/p/the-year-i-finally-stopped-running' },
  { title: 'The Enduring Value of Hard, Honest Work', description: 'Hard, honest work is never lost.', date: '2025-12-23', url: 'https://eddyntambwe.substack.com/p/the-enduring-value-of-hard-honest' },
  { title: 'Building Resilient Software', description: 'The art of building for now.', date: '2025-12-06', url: 'https://eddyntambwe.substack.com/p/building-resilient-software-df7' },
  { title: 'The Myth of the "10x Engineer"', description: 'Why collaboration outperforms individual heroics.', date: '2025-10-31', url: 'https://eddyntambwe.substack.com/p/the-myth-of-the-10x-engineer' }
];

export interface SkillNode {
  key: string;
  label: string;
  domain: string;
  blurb: string;
}

export const skills: SkillNode[] = [
  { key: 'typescript', label: 'TypeScript', domain: 'Language', blurb: 'Primary language across every production service since 2019.' },
  { key: 'nodejs', label: 'Node.js', domain: 'Runtime', blurb: 'Backbone of API, worker and tooling runtimes.' },
  { key: 'react', label: 'React', domain: 'Frontend', blurb: 'Used for TimeWave, back-office tools and side projects.' },
  { key: 'vue', label: 'Vue.js', domain: 'Frontend', blurb: 'Primary UI framework at Boeing/Jeppesen and the PIM platform.' },
  { key: 'nestjs', label: 'NestJS', domain: 'Backend', blurb: 'Structured service architecture at Capgemini and Volvo DTO.' },
  { key: 'azure', label: 'Microsoft Azure', domain: 'Cloud', blurb: 'AKS, Service Bus and identity across enterprise delivery.' },
  { key: 'kubernetes', label: 'Kubernetes', domain: 'Cloud', blurb: 'Helm-based deployments from Jeppesen to Volvo DTO.' },
  { key: 'docker', label: 'Docker', domain: 'Cloud', blurb: 'Containerised every service shipped since 2020.' },
  { key: 'postgresql', label: 'PostgreSQL', domain: 'Data', blurb: 'Relational core for ERP, PIM and fleet platforms.' },
  { key: 'graphql', label: 'GraphQL', domain: 'Backend', blurb: 'API layer for the flight-planning and modern platforms.' },
  { key: 'python', label: 'Python', domain: 'Backend', blurb: 'Flask services powering the Jeppesen flight engine API.' },
  { key: 'terraform', label: 'Terraform', domain: 'Cloud', blurb: 'Infrastructure as code for repeatable environments.' },
  { key: 'git', label: 'Git', domain: 'Tooling', blurb: 'The medium this entire site is modelled after.' },
  { key: 'redis', label: 'Redis', domain: 'Data', blurb: 'Caching layer for the PIM platform.' },
  { key: 'prisma', label: 'Prisma', domain: 'Data', blurb: 'Type-safe ORM for Volvo DTO and the PIM platform.' },
  { key: 'kafka', label: 'Apache Kafka', domain: 'Data', blurb: 'Task queueing for the sole-architected PIM platform.' }
];
