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
    stack: ['git', 'C#', 'VB.NET', 'SQL Server', 'IIS']
  },
  {
    id: 'playipp', year: '2015—2016', hash: '6bd21e', org: 'PLAYipp AB', branch: 'main',
    title: 'Trainee → Software Developer', lane: 0,
    text: 'Vanilla JS and PHP digital signage, social feeds, a color picker and Raspberry Pi office automation.',
    stack: ['git', 'Vanilla JavaScript', 'PHP', 'Facebook', 'X (Twitter)', 'Instagram']
  },
  {
    id: 'timer-group', year: '2016—2019', hash: '44c09a', org: 'Timer Group AB', branch: 'main',
    title: 'Trainee → Web Developer → Sys Admin', lane: 0,
    text: 'Punch-clock app, Ionic PWA, cloud migration, payroll PDF automation and full-stack delivery.',
    stack: ['git', 'terraform', 'PHP', 'MySQL', 'JavaScript', 'jQuery', 'PhantomJS', 'Ionic', 'CSS', 'Bootstrap', 'Linux', 'CentOS', 'Windows', 'OP5live', 'Acronis Backup']
  },
  {
    id: 'timewave', year: '2019—2023', hash: '8e0d12', org: 'TimeWave AB', branch: 'main',
    title: 'Full-stack → UX/UI Developer', lane: 0,
    text: 'Modernised the ERP, drove jQuery replacement with Vue/React, and built a Laravel back-office for hundreds of organisations.',
    stack: ['vue', 'react', 'postgresql', 'git', 'jQuery', 'ERP', 'Back office', 'Ansible']
  },
  {
    id: 'annevo', year: '2023—2024', hash: '3f9a21', org: 'Annevo', branch: 'main',
    title: 'Full-stack Developer', lane: 0,
    text: 'First consultancy tenure at Annevo, assigned to the Jeppesen/Boeing flight-planning advisory system while studying for and earning Microsoft Azure certification.',
    stack: ['typescript', 'vue', 'azure']
  },
  {
    id: 'jeppesen', year: '2023—2025', hash: 'f91bb4', org: 'Jeppesen / Boeing', branch: 'feature/flight-planning', lane: 1, branchFrom: 4, mergeInto: 8,
    title: 'Lead Frontend Developer / Lead UI/UX Designer',
    text: 'Assignment through Annevo and SolidX: delivered a cloud-first flight-planning advisory system for Jeppesen, a Boeing company, with D3.js route plotting, Flask REST integration, direct customer iteration and Kubernetes/Helm delivery.',
    stack: ['vue', 'typescript', 'python', 'kubernetes', 'D3.js', 'GeoJSON', 'Flask', 'REST', 'Podman', 'Helm', 'Atmosphere Design System']
  },
  {
    id: 'solidx', year: '2024—2025', hash: '7b4c02', org: 'SolidX AB', branch: 'main',
    title: 'Senior Frontend Developer', lane: 0,
    text: 'Continued the Jeppesen/Boeing assignment as a senior consultant at SolidX AB, focusing on frontend architecture, UX/UI design and API integration for the flight-planning advisory system.',
    stack: ['vue', 'typescript', 'kubernetes', 'D3.js', 'GeoJSON', 'Flask', 'REST', 'Podman', 'Helm', 'Atmosphere Design System']
  },
  {
    id: 'heypim', year: '2024—now', hash: '2ce42a', org: 'HeyPIM', branch: 'side/heypim', lane: 2, branchFrom: 6,
    title: 'Lead Engineer & Architect',
    text: 'Sole architect and developer of HeyPIM, a multi-tenant product information management platform for makers and wholesalers — ingesting, enriching, searching and distributing product data across channels with open-source microservices and AI/RAG tooling.',
    stack: ['bun', 'deno', 'vue', 'postgresql', 'redis', 'nats']
  },
  {
    id: 'capgemini', year: '2025—2026', hash: '91d5a0', org: 'Capgemini', branch: 'main', lane: 0,
    title: 'Senior Software Engineer',
    text: 'Senior delivery lead within an automotive and cloud-native consultancy environment, later assigned to Volvo DTO.',
    stack: ['typescript', 'nestjs', 'azure', 'docker']
  },
  {
    id: 'volvo', year: '2026—now', hash: 'HEAD', org: 'Volvo DTO', branch: 'feature/fleet-and-site', lane: 1, branchFrom: 8,
    title: 'Senior Software Solutions Engineer',
    text: 'Geographical and time-based machine fencing, migration work and event-driven microservices serving thousands of Volvo CE customers.',
    stack: ['nestjs', 'azure', 'kubernetes', 'postgresql', 'Event-driven microservices', 'Microservice migration', 'Machine fencing']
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
  { pr: '#144 feat(flight)', title: 'Flight planning advisory system', org: 'Jeppesen / Boeing', text: 'Turned a Boeing flight engine into a route-optimising, cloud-first planning experience. The PoC became the foundation for full production development.', stack: ['Vue', 'D3.js', 'GeoJSON', 'Flask', 'Kubernetes', 'Helm'], visual: 'flight', photo: '/images/code.jpeg' },
  { pr: '#087 feat(heypim)', title: 'HeyPIM — PIM for the future', org: 'HeyPIM · solo startup project', text: 'A multi-tenant product information management platform for makers and wholesalers — centralising, enriching, searching and distributing product data across channels without enterprise complexity. Sole architect and developer of an open-source microservices platform with AI and RAG capabilities.', stack: ['Vue 3', 'Bun', 'Elysia', 'Deno', 'TypeScript', 'PostgreSQL', 'Redis', 'MinIO', 'Keycloak', 'Vault', 'NATS', 'Meilisearch', 'Traefik', 'Prometheus', 'Grafana', 'LangChain', 'RAG'], visual: 'pim', photo: '/images/server.jpeg' },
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

/** Generated at build time from https://eddyntambwe.substack.com/feed by scripts/fetch-substack.mjs */
import substackArticles from './substack-articles.json';

export const articles: Article[] = substackArticles;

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
  { key: 'kafka', label: 'Apache Kafka', domain: 'Data', blurb: 'Task queueing for the sole-architected PIM platform.' },
  { key: 'bun', label: 'Bun', domain: 'Runtime', blurb: 'API runtime and package manager for the HeyPIM platform.' },
  { key: 'deno', label: 'Deno', domain: 'Runtime', blurb: 'Typed ingestion, dispatch and image-processing workers for HeyPIM.' },
  { key: 'keycloak', label: 'Keycloak', domain: 'Identity', blurb: 'SSO, OIDC and role-based access control across HeyPIM tenants.' },
  { key: 'vault', label: 'HashiCorp Vault', domain: 'Security', blurb: 'Secret management protecting HeyPIM credentials and tenant configuration.' },
  { key: 'minio', label: 'MinIO', domain: 'Storage', blurb: 'S3-compatible object storage for HeyPIM media, imports and backups.' },
  { key: 'nats', label: 'NATS', domain: 'Messaging', blurb: 'Event-driven messaging between the HeyPIM API, ingesters and workers.' },
  { key: 'meilisearch', label: 'Meilisearch', domain: 'Search', blurb: 'Fast, typo-tolerant product indexing and search for HeyPIM catalogues.' },
  { key: 'traefik', label: 'Traefik', domain: 'Infrastructure', blurb: 'Reverse proxy and ingress routing for the HeyPIM service mesh.' },
  { key: 'elysia', label: 'Elysia', domain: 'Backend', blurb: 'Type-safe Bun web framework powering the HeyPIM REST API.' },
  { key: 'prometheus', label: 'Prometheus', domain: 'Observability', blurb: 'Metrics collection and alerting across the HeyPIM microservices.' },
  { key: 'grafana', label: 'Grafana', domain: 'Observability', blurb: 'Real-time dashboards for HeyPIM platform metrics and service health.' }
];
