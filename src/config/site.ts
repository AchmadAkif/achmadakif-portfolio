export interface SocialLink {
  label: string;
  href: string;
}

export const SITE = {
  name: 'Achmad Akif',
  title: 'Achmad Akif',
  description:
    'Software engineer building minimalist web tools and documenting how they are made.',
  bio: 'Software engineer crafting fast, focused web software and writing notes on how each project is built.',
  url: 'https://achmadakif.dev',
  links: [
    { label: 'GitHub', href: 'https://github.com/AchmadAkif' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/achmadakif' },
    { label: 'Email', href: 'mailto:achmadakif7@gmail.com' },
  ] satisfies SocialLink[],
} as const;
