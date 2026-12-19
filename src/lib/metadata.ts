import { Metadata } from 'next';
import { site } from './site';

export const siteMetadata: Metadata = {
  title: {
    default: `${site.name} | Software Engineering Specialist`,
    template: `%s | ${site.name}`,
  },
  description:
    'Utsav Mori is a Backend Software Engineer in Pune, India with 8+ years of experience building Java microservices, trade processing pipelines, cloud platforms (AWS/Azure), and Agentic AI workflows.',
  keywords: [
    'Utsav Mori',
    'Software Engineering Specialist',
    'Backend Software Engineer',
    'Java 21',
    'Spring Boot',
    'Apache Kafka',
    'Distributed Systems',
    'Go',
    'gRPC',
    'Kubernetes',
    'AWS EKS',
    'Azure AKS',
    'Terraform',
    'Agentic AI',
    'Portfolio',
  ],
  authors: [
    {
      name: site.name,
    },
  ],
  creator: site.name,
  metadataBase: new URL(site.url),
  alternates: {
    canonical: './',
  },
  openGraph: {
    title: `${site.name} | Software Engineering Specialist`,
    description:
      'Backend Software Engineer in Pune with 8+ years building Java microservices, Kafka event pipelines, cloud-native Kubernetes infrastructure, and Agentic AI workflows.',
    url: site.url,
    siteName: `${site.name} Portfolio`,
    images: [
      {
        url: `${site.url}/og-image.png`,
        width: 1200,
        height: 630,
        alt: `${site.name} | Software Engineering Specialist`,
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} | Software Engineering Specialist`,
    description:
      'Backend Software Engineer in Pune with 8+ years building Java microservices, Kafka event pipelines, cloud-native Kubernetes infrastructure, and Agentic AI workflows.',
    images: [`${site.url}/og-image.png`],
  },
  robots: {
    index: true,
    follow: true,
  },
};

