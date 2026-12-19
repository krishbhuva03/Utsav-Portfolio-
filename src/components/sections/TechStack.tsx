'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { withBasePath } from '@/lib/site';
import AnimatedHeading from '@/components/ui/AnimateHeading';
import ScrollWordReveal from '@/components/ui/ScrollWordReveal';

export interface TechItem {
  name: string;
  category:
    | 'languages-os'
    | 'backend-apis-ui'
    | 'messaging-data'
    | 'cloud-cicd'
    | 'ai-workflows'
    | 'testing-security'
    | 'engineering-practices';
  icon: string;
  level?: string;
  description?: string;
}

export interface StackCategory {
  id: string;
  title: string;
  label?: string;
  description?: string;
  technologies: TechItem[];
}

export const STACK_SECTIONS: StackCategory[] = [
  {
    id: 'languages-os',
    title: 'Languages & OS',
    technologies: [
      { name: 'Java 21', category: 'languages-os', icon: '/Services/java.svg' },
      { name: 'Java 17', category: 'languages-os', icon: '/Services/java.svg' },
      { name: 'Go (Golang)', category: 'languages-os', icon: '/Services/go.svg' },
      { name: 'SQL', category: 'languages-os', icon: '/Services/sql.svg' },
      { name: 'PL/SQL', category: 'languages-os', icon: '/Services/oracle.svg' },
      { name: 'Groovy', category: 'languages-os', icon: '/Services/groovy.svg' },
      { name: 'Python', category: 'languages-os', icon: '/Services/python.svg' },
      { name: 'Linux', category: 'languages-os', icon: '/Services/linux.svg' },
      { name: 'Bash', category: 'languages-os', icon: '/Services/bash.svg' },
    ],
  },
  {
    id: 'backend-apis-ui',
    title: 'Backend, APIs & UI',
    technologies: [
      { name: 'Spring Boot', category: 'backend-apis-ui', icon: '/Services/spring.svg' },
      { name: 'Spring Security', category: 'backend-apis-ui', icon: '/Services/spring-security.svg' },
      { name: 'Spring Batch', category: 'backend-apis-ui', icon: '/Services/spring.svg' },
      { name: 'Hibernate/JPA', category: 'backend-apis-ui', icon: '/Services/hibernate.svg' },
      { name: 'JDBC', category: 'backend-apis-ui', icon: '/Services/jdbc.svg' },
      { name: 'Netty', category: 'backend-apis-ui', icon: '/Services/netty.svg' },
      { name: 'Node.js', category: 'backend-apis-ui', icon: '/Services/node.png' },
      { name: 'Drools (Business Rules)', category: 'backend-apis-ui', icon: '/Services/drools.svg' },
      { name: 'REST APIs (OpenAPI 3.0)', category: 'backend-apis-ui', icon: '/Services/openapi.svg' },
      { name: 'gRPC', category: 'backend-apis-ui', icon: '/Services/grpc.svg' },
      { name: 'Multithreading & Concurrency', category: 'backend-apis-ui', icon: '/Services/concurrency.svg' },
      { name: 'React', category: 'backend-apis-ui', icon: '/Services/react.png' },
      { name: 'Redux', category: 'backend-apis-ui', icon: '/Services/redux.svg' },
      { name: 'Redux Toolkit', category: 'backend-apis-ui', icon: '/Services/reduxtoolkit.svg' },
      { name: 'TypeScript', category: 'backend-apis-ui', icon: '/Services/typescript.svg' },
    ],
  },
  {
    id: 'messaging-data',
    title: 'Messaging & Data',
    technologies: [
      { name: 'Apache Kafka', category: 'messaging-data', icon: '/Services/kafka.svg' },
      { name: 'RabbitMQ', category: 'messaging-data', icon: '/Services/rabbitmq.svg' },
      { name: 'IBM MQ', category: 'messaging-data', icon: '/Services/ibmmq.svg' },
      { name: 'PostgreSQL', category: 'messaging-data', icon: '/Services/postgresql.svg' },
      { name: 'Oracle', category: 'messaging-data', icon: '/Services/oracle.svg' },
      { name: 'IBM DB2', category: 'messaging-data', icon: '/Services/db2.svg' },
      { name: 'MySQL', category: 'messaging-data', icon: '/Services/mysql.svg' },
      { name: 'MongoDB', category: 'messaging-data', icon: '/Services/mongodb.svg' },
      { name: 'Redis', category: 'messaging-data', icon: '/Services/redis.svg' },
      { name: 'Caffeine', category: 'messaging-data', icon: '/Services/caffeine.svg' },
    ],
  },
  {
    id: 'cloud-cicd',
    title: 'Cloud, Build & CI/CD',
    technologies: [
      { name: 'AWS (EKS, EC2, S3, IAM)', category: 'cloud-cicd', icon: '/Services/aws.webp' },
      { name: 'Azure (AKS, Entra ID)', category: 'cloud-cicd', icon: '/Services/azure.svg' },
      { name: 'Terraform', category: 'cloud-cicd', icon: '/Services/terraform.svg' },
      { name: 'Kubernetes (K8s)', category: 'cloud-cicd', icon: '/Services/kubernetes.svg' },
      { name: 'Docker', category: 'cloud-cicd', icon: '/Services/docker.svg' },
      { name: 'Git', category: 'cloud-cicd', icon: '/Services/git.png' },
      { name: 'Maven', category: 'cloud-cicd', icon: '/Services/maven.svg' },
      { name: 'Jenkins (Groovy Pipelines)', category: 'cloud-cicd', icon: '/Services/jenkins.svg' },
      { name: 'GitLab CI', category: 'cloud-cicd', icon: '/Services/gitlab.svg' },
      { name: 'Nexus', category: 'cloud-cicd', icon: '/Services/nexus.svg' },
      { name: 'Rancher', category: 'cloud-cicd', icon: '/Services/rancher.svg' },
      { name: 'Nginx', category: 'cloud-cicd', icon: '/Services/nginx.svg' },
      { name: 'Apache Tomcat', category: 'cloud-cicd', icon: '/Services/tomcat.svg' },
    ],
  },
  {
    id: 'ai-workflows',
    title: 'AI & Developer Workflows',
    technologies: [
      { name: 'Agentic AI', category: 'ai-workflows', icon: '/Services/agentic-ai.svg' },
      { name: 'RAG', category: 'ai-workflows', icon: '/Services/rag.svg' },
      { name: 'LangChain', category: 'ai-workflows', icon: '/Services/langchain.svg' },
      { name: 'MCP', category: 'ai-workflows', icon: '/Services/mcp.svg' },
      { name: 'Claude Code', category: 'ai-workflows', icon: '/Services/claude.svg' },
      { name: 'GitHub Copilot', category: 'ai-workflows', icon: '/Services/copilot.svg' },
      { name: 'Custom Skills', category: 'ai-workflows', icon: '/Services/custom-skills.svg' },
    ],
  },
  {
    id: 'testing-security',
    title: 'Testing, Security & Quality',
    technologies: [
      { name: 'JUnit 5', category: 'testing-security', icon: '/Services/junit.svg' },
      { name: 'Mockito', category: 'testing-security', icon: '/Services/mockito.svg' },
      { name: 'Cucumber', category: 'testing-security', icon: '/Services/cucumber.svg' },
      { name: 'JMeter', category: 'testing-security', icon: '/Services/jmeter.svg' },
      { name: 'SonarQube', category: 'testing-security', icon: '/Services/sonarqube.svg' },
      { name: 'BlackDuck Polaris', category: 'testing-security', icon: '/Services/blackduck.svg' },
      { name: 'OWASP', category: 'testing-security', icon: '/Services/security.svg' },
      { name: 'OAuth 2.0 (Entra ID)', category: 'testing-security', icon: '/Services/oauth.svg' },
      { name: 'SAML', category: 'testing-security', icon: '/Services/saml.svg' },
      { name: 'JWT', category: 'testing-security', icon: '/Services/jwt.svg' },
      { name: 'mTLS', category: 'testing-security', icon: '/Services/mtls.svg' },
      { name: 'PKI Cryptography', category: 'testing-security', icon: '/Services/pki.svg' },
      { name: 'IAM', category: 'testing-security', icon: '/Services/iam.svg' },
      { name: 'OpenTelemetry', category: 'testing-security', icon: '/Services/opentelemetry.svg' },
      { name: 'Splunk', category: 'testing-security', icon: '/Services/splunk.svg' },
      { name: 'Prometheus', category: 'testing-security', icon: '/Services/prometheus.svg' },
      { name: 'Grafana', category: 'testing-security', icon: '/Services/grafana.svg' },
    ],
  },
  {
    id: 'engineering-practices',
    title: 'Engineering Practices',
    technologies: [
      { name: 'Data Structures and Algorithms', category: 'engineering-practices', icon: '/Services/dsa.svg' },
      { name: 'JVM & Code Performance Tuning', category: 'engineering-practices', icon: '/Services/jvm-tuning.svg' },
      { name: 'Peer Code Reviews', category: 'engineering-practices', icon: '/Services/code-review.svg' },
      { name: 'Mentoring', category: 'engineering-practices', icon: '/Services/mentoring.svg' },
      { name: 'Problem Solving', category: 'engineering-practices', icon: '/Services/problem-solving.svg' },
    ],
  },
];

const BENTO_SPAN: Record<string, string> = {
  'languages-os': 'md:col-span-12 lg:col-span-5',
  'backend-apis-ui': 'md:col-span-12 lg:col-span-7',
  'messaging-data': 'md:col-span-6 lg:col-span-5',
  'cloud-cicd': 'md:col-span-6 lg:col-span-7',
  'ai-workflows': 'md:col-span-12',
  'testing-security': 'md:col-span-12',
  'engineering-practices': 'md:col-span-12',
};

const TechStack = () => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const reduced = useReducedMotion();

  const headingWords = [
    { t: 'What' },
    { t: 'I' },
    { t: 'reach', serif: true },
    { t: 'for' },
  ];
  const descriptionText =
    'Technologies and platforms I use across distributed banking and enterprise systems.';

  const filterOptions = [
    { id: 'all', label: 'All Categories' },
    { id: 'languages-os', label: 'Languages & OS' },
    { id: 'backend-apis-ui', label: 'Backend, APIs & UI' },
    { id: 'messaging-data', label: 'Messaging & Data' },
    { id: 'cloud-cicd', label: 'Cloud, Build & CI/CD' },
    { id: 'ai-workflows', label: 'AI & Developer Workflows' },
    { id: 'testing-security', label: 'Testing, Security & Quality' },
    { id: 'engineering-practices', label: 'Engineering Practices' },
  ];

  const visibleSections =
    activeFilter === 'all'
      ? STACK_SECTIONS
      : STACK_SECTIONS.filter((sec) => sec.id === activeFilter);

  useGSAP(
    () => {
      if (reduced) return;
      sectionRefs.current.forEach((section, index) => {
        if (!section) return;
        const items = section.querySelectorAll('.tech-item');
        const title = titleRefs.current[index];

        if (title) {
          gsap.fromTo(
            title,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 90%',
                end: 'top 70%',
                scrub: 0.5,
              },
            },
          );
        }

        if (items.length > 0) {
          gsap.fromTo(
            items,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.05,
              duration: 0.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 90%',
                end: 'top 70%',
                scrub: 0.5,
              },
            },
          );
        }
      });
    },
    { scope: containerRef, dependencies: [activeFilter, reduced] },
  );

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [activeFilter]);

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        !window.matchMedia('(hover: hover)').matches)
    ) {
      return;
    }
    const img = e.currentTarget.querySelector('img');
    if (!img) return;
    gsap.to(img, { y: -3, scale: 1.12, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        !window.matchMedia('(hover: hover)').matches)
    ) {
      return;
    }
    const img = e.currentTarget.querySelector('img');
    if (!img) return;
    gsap.to(img, { y: 0, scale: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
  };

  return (
    <section
      ref={containerRef}
      id="tech-stack"
      className="bg-ink text-light pt-12 pb-16 md:pt-32 md:pb-20 rounded-b-4xl overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 md:px-12 lg:px-16">
        <div className="mb-10 md:mb-14">
          <AnimatedHeading
            words={headingWords}
            className="text-[clamp(2.5rem,7vw,6.5rem)] mb-4"
          />
          <ScrollWordReveal
            text={descriptionText}
            offset={['start 0.95', 'end 0.7']}
            className="text-base sm:text-lg md:text-xl text-gray-soft font-sans leading-relaxed"
          />
        </div>

        <div role="group" aria-label="Filter technologies by category" className="mb-12 flex flex-wrap gap-2 sm:gap-3 items-center">
          {filterOptions.map((option) => {
            const isActive = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(option.id)}
                className={`text-xs sm:text-sm font-mono tracking-wider px-3.5 py-2.5 sm:py-2 rounded-full border transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-cream text-ink border-cream font-semibold shadow-md'
                    : 'bg-elevated-dark/60 text-gray-soft border-white/10 hover:border-accent/40 hover:text-cream'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5">
          {visibleSections.map((stack, index) => (
            <div
              key={stack.id}
              ref={(el) => {
                sectionRefs.current[index] = el;
              }}
              className={`relative overflow-hidden rounded-[1.75rem] md:rounded-[2rem] border border-surface-border bg-surface-card p-4 min-[400px]:p-5 sm:p-7 md:p-8 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)] ${
                activeFilter === 'all' ? BENTO_SPAN[stack.id] ?? 'md:col-span-6' : 'md:col-span-12'
              }`}
            >
              <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
              <div className="relative mb-6 flex items-end justify-between gap-4">
                <h3
                  ref={(el) => {
                    titleRefs.current[index] = el;
                  }}
                  className="text-2xl sm:text-3xl font-semibold text-cream tracking-[-0.035em] font-display leading-none"
                >
                  {stack.title}
                </h3>
                <span className="font-mono text-[11px] text-warm-light tracking-widest whitespace-nowrap">
                  {String(stack.technologies.length).padStart(2, '0')} skills
                </span>
              </div>

              <div
                className={`relative grid grid-cols-2 gap-2.5 ${
                  activeFilter === 'all'
                    ? stack.id === 'languages-os' || stack.id === 'messaging-data'
                      ? 'min-[540px]:grid-cols-3 lg:grid-cols-2'
                      : stack.id === 'backend-apis-ui' || stack.id === 'cloud-cicd'
                        ? 'min-[540px]:grid-cols-3'
                        : stack.id === 'engineering-practices'
                          ? 'min-[540px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
                          : 'min-[540px]:grid-cols-3 xl:grid-cols-4'
                    : 'min-[540px]:grid-cols-3 xl:grid-cols-4'
                }`}
              >
                {stack.technologies.map((tech, i) => (
                  <div
                    key={i}
                    className="tech-item group flex items-center gap-2.5 p-2.5 sm:p-3 rounded-2xl transition-all duration-300 hover:bg-surface-float border border-white/[0.05] hover:border-accent/40 bg-surface/60"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    <div className="w-9 h-9 flex items-center justify-center relative flex-shrink-0">
                      <Image
                        src={withBasePath(tech.icon)}
                        alt=""
                        width={40}
                        height={40}
                        className="w-full h-full object-contain grayscale-[0.55] opacity-90 group-hover:grayscale-0 group-hover:opacity-100 transition duration-300"
                      />
                    </div>
                    <p className="text-[13px] font-medium text-cream break-words leading-tight">
                      {tech.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStack;
