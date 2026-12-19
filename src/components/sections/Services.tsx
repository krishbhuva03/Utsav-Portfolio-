'use client';

import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import AnimatedHeading from '@/components/ui/AnimateHeading';
import ScrollWordReveal from '@/components/ui/ScrollWordReveal';

const Services = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const servicesRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const allSections = servicesRef.current.filter(Boolean) as HTMLDivElement[];
      if (allSections.length < 2) return;
      const pinOffset = 50;
      const stepOffset = 120;
      const lastSection = allSections[allSections.length - 1];
      const endTop = pinOffset + (allSections.length - 1) * stepOffset;

      allSections.slice(0, -1).forEach((section, index) => {
        ScrollTrigger.create({
          trigger: section,
          start: `top ${pinOffset + index * stepOffset}px`,
          endTrigger: lastSection,
          end: `top ${endTop}px`,
          pin: true,
          pinSpacing: false,
        });
      });
    }, sectionRef);
    return () => mm.revert();
  }, []);

  const headingWords = [
    { t: 'How' },
    { t: 'I' },
    { t: 'work', serif: true },
  ];
  const descriptionText =
    'I architect, tune, and operate distributed backend systems across regulated banking and enterprise cloud platforms, from high-throughput Java and Go services to automated AI workflows.';

  const services = [
    {
      id: '01',
      title: 'Distributed Backend & Microservices',
      aside: 'Built for throughput, concurrency & scale.',
      description:
        'I build low-latency microservices in Java 21/17 (Virtual Threads, Streams, Spring Boot, Netty) and lightweight Go gRPC backends, backed by event-driven messaging and tuned relational and in-memory stores.',
      items: [
        'Java 21/17, Spring Boot, Spring Batch, Netty & Go gRPC services',
        'Apache Kafka, RabbitMQ, IBM MQ & Drools business rule engines',
        'PostgreSQL, Oracle, IBM DB2, Redis & Caffeine multi-tier caching',
      ],
    },
    {
      id: '02',
      title: 'Cloud, DevOps & Security',
      aside: 'Zero-downtime releases, hardened by default.',
      description:
        'I containerize legacy monoliths into 12-Factor services across AWS EKS, Azure AKS, and Rancher, codify infrastructure in Terraform, and enforce enterprise security and observability across CI/CD pipelines.',
      items: [
        'AWS (EKS, EC2, S3, IAM), Azure (AKS, Entra ID), Docker & Terraform',
        'OAuth 2.0, SAML, JWT, mTLS, PKI, OWASP, SonarQube & BlackDuck',
        'Blue-Green deployments with Jenkins Groovy, GitLab CI & OpenTelemetry',
      ],
    },
    {
      id: '03',
      title: 'JVM Tuning & Agentic AI Workflows',
      aside: 'Faster runtimes and smarter engineering pods.',
      description:
        'I diagnose heap, thread, and lock contention bottlenecks to eliminate OOM outages, while building internal RAG and MCP integrations alongside Claude Code and GitHub Copilot team workflows.',
      items: [
        'Core, heap & thread dump profiling, lock-free concurrency & Circuit Breakers',
        'Agentic AI, RAG, LangChain, MCP, Claude Code & custom Copilot Skills',
        'OpenAPI 3.0 contracts, JUnit 5, Mockito, Cucumber & JMeter load testing',
      ],
    },
  ];

  return (
    <section
      id="services"
      ref={sectionRef}
      className="min-h-screen bg-ink text-light pt-20 pb-10 md:pt-32 md:pb-20 px-6 sm:px-8 md:px-12 lg:px-16 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 md:mb-20">
          <AnimatedHeading
            words={headingWords}
            className="text-[clamp(2.5rem,7vw,6.5rem)] mb-4"
          />

          <div className="grid md:grid-cols-12 gap-4 md:gap-8">
            <div className="md:col-start-6 md:col-span-7 flex flex-col md:flex-row gap-3 md:gap-10">

              <ScrollWordReveal
                text={descriptionText}
                offset={['start 0.95', 'end 0.65']}
                className="max-w-2xl text-base sm:text-lg md:text-xl text-gray-soft font-sans leading-relaxed"
              />
            </div>
          </div>
        </div>

        <div className="relative pb-0 md:pb-24">
          {services.map((service, index) => (
            <div
              key={service.id}
              ref={(el) => {
                servicesRef.current[index] = el;
              }}
              className="relative mb-6 md:mb-24 rounded-[2rem] md:rounded-[2.5rem] bg-surface-card border border-surface-border p-6 sm:p-8 md:px-12 md:pt-8 md:pb-12 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)]"
              style={{ zIndex: index + 1 }}
            >
              <div className="grid md:grid-cols-12 gap-4 items-center pb-4 md:pb-0 md:h-14">
                <h3
                  className="font-display md:col-span-10 text-light font-semibold tracking-[-0.035em] text-2xl md:text-4xl lg:text-5xl leading-none"
                  
                >
                  {service.title}
                </h3>
              </div>

              <div className="grid md:grid-cols-12 gap-4 md:gap-8 pt-4 md:pt-10">
                <p aria-hidden="true" className="hidden md:block md:col-span-4 serif-accent text-accent text-3xl lg:text-[2.6rem] leading-[1.1] pr-6">
                  {service.aside}
                </p>
                <div className="md:col-span-7 md:col-start-6 space-y-4 md:space-y-6">
                  <ScrollWordReveal
                    text={service.description}
                    offset={['start 0.95', 'end 0.7']}
                    className="text-gray-soft text-base sm:text-base md:text-lg leading-relaxed font-sans"
                  />

                  <div className="divide-y divide-border-subtle">
                    {service.items.map((item, i) => (
                      <div key={i} className="py-3 flex items-center gap-3 md:gap-4">
                        <span aria-hidden="true" className="text-accent text-[9px] shrink-0">
                          ◆
                        </span>
                        <span className="text-base md:text-lg font-medium font-sans text-light">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
