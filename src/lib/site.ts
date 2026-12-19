export const site = {
  name: 'Utsav Mori',
  firstName: 'Utsav',
  lastName: 'Mori',
  handle: 'utsavmori',
  brand: 'utsavmori.dev',
  email: 'utsav_mori@yahoo.in',
  phone: '+91 8734029650',
  location: 'Pune, India',
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://utsavmori.vercel.app',
  tagline:
    'Backend software engineer with 8+ years of experience building high-throughput Java microservices, cloud infrastructure, and distributed systems.',
  roles: [
    'Software Engineering Specialist',
    'Java, Spring Boot & Kafka',
    'AWS, Azure & Kubernetes',
    'Distributed Systems & Agentic AI',
  ],
} as const;

export type SocialKey = 'github' | 'linkedin';

export const socials: Record<SocialKey, { label: string; href: string }> = {
  github: { label: 'GitHub', href: 'https://github.com/utsavmori' },
  linkedin: { label: 'LinkedIn', href: 'https://linkedin.com/in/utsav-mori' },
};

export const socialList: Array<{ label: string; href: string }> = [
  socials.linkedin,
  socials.github,
];

export const navLinks = [
  { name: 'Home', href: '/#top', menuOnly: true },
  { name: 'About', href: '/#about' },
  { name: 'Work', href: '/#experience' },
  { name: 'Expertise', href: '/#services' },
  { name: 'Resume', href: '/resume' },
  { name: 'Contact', href: '/#contact' },
] as const;
