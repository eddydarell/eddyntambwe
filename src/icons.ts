import {
  siTypescript,
  siNodedotjs,
  siReact,
  siVuedotjs,
  siNestjs,
  siKubernetes,
  siDocker,
  siPostgresql,
  siGraphql,
  siPython,
  siTerraform,
  siGit,
  siRedis,
  siPrisma,
  siApachekafka,
  siGithubactions
} from 'simple-icons';

export interface IconDef {
  title: string;
  path: string;
}

/** Hand-drawn glyph for Azure — simple-icons omits trademarked Microsoft brand marks. */
const azure: IconDef = {
  title: 'Microsoft Azure',
  path: 'M10.2 2.4 2.6 15.8h5.1l5.4-9.5 2 7.2H9.6l-1 2.3h9.6l-2.4-8.6L18.6 21H24L13.6 2.4h-3.4Z M7.3 17.6 2 21h9.3l-1.6-3.4H7.3Z'
};

export const icons: Record<string, IconDef> = {
  typescript: siTypescript,
  nodejs: siNodedotjs,
  react: siReact,
  vue: siVuedotjs,
  nestjs: siNestjs,
  azure,
  kubernetes: siKubernetes,
  docker: siDocker,
  postgresql: siPostgresql,
  graphql: siGraphql,
  python: siPython,
  terraform: siTerraform,
  git: siGit,
  redis: siRedis,
  prisma: siPrisma,
  kafka: siApachekafka,
  githubactions: siGithubactions
};

export function iconMarkup(key: string, size = 22): string {
  const icon = icons[key];
  if (!icon) return '';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="${icon.title}"><title>${icon.title}</title><path fill="currentColor" d="${icon.path}"/></svg>`;
}
