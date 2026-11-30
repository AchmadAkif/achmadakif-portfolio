export interface SocialLink {
  label: string;
  href: string;
}

export const SITE = {
  name: 'Achmad Akif',
  title: 'Achmad Akif',
  description:
    'Software engineer building minimalist web tools and documenting how they are made.',
  bio: 'Fullstack engineer based in Indonesia. I work mostly in the JavaScript ecosystem, turning complex requirements into structured, maintainable web apps-from modular UI systems to the APIs behind them.',
  url: 'https://achmadakif.dev',
  links: [
    { label: 'GitHub', href: 'https://github.com/AchmadAkif' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/achmadakif' },
    { label: 'Email', href: 'mailto:achmadakif7@gmail.com' },
  ] satisfies SocialLink[],
} as const;
