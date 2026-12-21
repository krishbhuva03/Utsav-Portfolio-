'use client';

import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import AnimatedHeading from '@/components/ui/AnimateHeading';
import SectionWatermark from '@/components/ui/SectionWatermark';
import ScrollWordReveal from '@/components/ui/ScrollWordReveal';

function ServiceDiagram({ id }: { id: string }) {
  if (id === '01') {
    return (
      <svg viewBox="0 0 280 92" fill="none" aria-hidden="true" className="w-full max-w-[280px] text-cream/40">
        <path d="M28 46H74M106 46L144 22M106 46L144 46M106 46L144 70M176 22L218 46M176 46H218M176 70L218 46" stroke="currentColor" strokeWidth="1" />
        <rect x="6" y="34" width="22" height="24" rx="5" stroke="currentColor" strokeWidth="1" />
        <circle cx="90" cy="46" r="16" stroke="#FF4D2E" strokeWidth="1.25" fill="rgba(255,77,46,0.08)" />
        <circle cx="90" cy="46" r="3" fill="#FF4D2E" />
        <rect x="144" y="12" width="32" height="20" rx="5" stroke="currentColor" strokeWidth="1" />
        <rect x="144" y="36" width="32" height="20" rx="5" stroke="#FF4D2E" strokeOpacity="0.65" strokeWidth="1" />
        <rect x="144" y="60" width="32" height="20" rx="5" stroke="currentColor" strokeWidth="1" />
        <rect x="218" y="30" width="46" height="32" rx="6" stroke="currentColor" strokeWidth="1" />
        <path d="M218 40H264M218 52H264" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.6" />
        <circle cx="241" cy="35" r="1.6" fill="#FF4D2E" />
        <text x="90" y="79" textAnchor="middle" fill="#A59D90" fontSize="8" fontFamily="monospace" letterSpacing="1.4">NETTY / GRPC</text>
      </svg>
    );
  }
  if (id === '02') {
    return (
      <svg viewBox="0 0 280 92" fill="none" aria-hidden="true" className="w-full max-w-[280px] text-cream/40">
        <rect x="10" y="10" width="260" height="72" rx="14" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
        <rect x="34" y="28" width="52" height="36" rx="8" stroke="currentColor" strokeWidth="1" />
        <circle cx="60" cy="46" r="3" fill="currentColor" />
        <rect x="114" y="28" width="52" height="36" rx="8" stroke="#FF4D2E" strokeWidth="1.25" fill="rgba(255,77,46,0.08)" />
        <circle cx="140" cy="46" r="3.5" fill="#FF4D2E" />
        <path d="M86 46H114" stroke="#FF4D2E" strokeWidth="1.1" strokeDasharray="3 3" />
        <path d="M166 46H198" stroke="currentColor" strokeWidth="1" />
        <path d="M224 26L244 34V47C244 57 235 64 224 68C213 64 204 57 204 47V34L224 26Z" stroke="#FF4D2E" strokeOpacity="0.85" strokeWidth="1.2" fill="rgba(255,77,46,0.06)" />
        <path d="M217 47L222 52L232 42" stroke="#FF4D2E" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        <text x="60" y="75" textAnchor="middle" fill="#A59D90" fontSize="7.5" fontFamily="monospace" letterSpacing="1.2">BLUE</text>
        <text x="140" y="75" textAnchor="middle" fill="#FF7A5C" fontSize="7.5" fontFamily="monospace" letterSpacing="1.2">GREEN</text>
        <text x="224" y="78" textAnchor="middle" fill="#A59D90" fontSize="7" fontFamily="monospace" letterSpacing="1.1">MTLS</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 280 92" fill="none" aria-hidden="true" className="w-full max-w-[280px] text-cream/40">
      <path d="M10 68H126" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.5" />
      <path d="M10 22L28 48L44 26L62 56L80 42L98 54L124 58" stroke="#FF4D2E" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="124" cy="58" r="3" fill="#FF4D2E" />
      <path d="M127 58H164" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="196" cy="46" r="18" stroke="#FF4D2E" strokeWidth="1.25" fill="rgba(255,77,46,0.08)" />
      <circle cx="196" cy="46" r="3.5" fill="#FF4D2E" />
      <path d="M214 38L244 24M214 46H252M214 54L244 68" stroke="currentColor" strokeWidth="1" />
      <circle cx="249" cy="22" r="5" stroke="currentColor" strokeWidth="1" />
      <circle cx="257" cy="46" r="5" stroke="currentColor" strokeWidth="1" />
      <circle cx="249" cy="70" r="5" stroke="currentColor" strokeWidth="1" />
      <text x="64" y="81" textAnchor="middle" fill="#A59D90" fontSize="7.5" fontFamily="monospace" letterSpacing="1.2">JVM PROFILE</text>
      <text x="196" y="79" textAnchor="middle" fill="#FF7A5C" fontSize="7.5" fontFamily="monospace" letterSpacing="1.2">MCP / RAG</text>
    </svg>
  );
}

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
      const lastIndex = allSections.length - 1;
      const lastSection = allSections[lastIndex];
      const endTop = pinOffset + lastIndex * stepOffset;

      allSections.slice(0, -1).forEach((section, index) => {
        ScrollTrigger.create({
          trigger: section,
          start: `top ${pinOffset + index * stepOffset}px`,
          endTrigger: lastSection,
          end: `top ${endTop}px`,
          pin: true,
          pinSpacing: false,
        });

        const inner = section.querySelector<HTMLElement>('.service-card-inner');
        const dim = section.querySelector<HTMLElement>('.service-card-dim');
        const nextSection = allSections[index + 1];
        const depth = lastIndex - index;

        if (inner) {
          gsap.fromTo(
            inner,
            { scale: 1, y: 0 },
            {
              scale: 1 - depth * 0.038,
              y: -depth * 6,
              ease: 'none',
              transformOrigin: 'top center',
              scrollTrigger: {
                trigger: nextSection,
                start: 'top 92%',
                endTrigger: lastSection,
                end: `top ${endTop}px`,
                scrub: 0.35,
              },
            },
          );
        }

        if (dim) {
          gsap.fromTo(
            dim,
            { opacity: 0 },
            {
              opacity: Math.min(0.85, depth * 0.38),
              ease: 'none',
              scrollTrigger: {
                trigger: nextSection,
                start: 'top 92%',
                endTrigger: lastSection,
                end: `top ${endTop}px`,
                scrub: 0.35,
              },
            },
          );
        }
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
        <div className="relative mb-10 md:mb-20">
          <SectionWatermark index="03" word="craft" />
          <div className="relative z-10">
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
        </div>

        <div data-spotlight-group className="relative pb-0 md:pb-24">
          {services.map((service, index) => (
            <div
              key={service.id}
              ref={(el) => {
                servicesRef.current[index] = el;
              }}
              className="relative mb-6 md:mb-24"
              style={{ zIndex: index + 1 }}
            >
              <div className="service-card-inner spotlight-card relative overflow-hidden rounded-[2rem] md:rounded-[2.5rem] bg-surface-card border border-surface-border p-6 sm:p-8 md:px-12 md:pt-8 md:pb-12 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_30px_80px_-30px_rgba(0,0,0,0.7)] md:will-change-transform">
                <div
                  aria-hidden="true"
                  className="service-card-dim pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(13, 12, 11, 0.22) 0%, rgba(13, 12, 11, 0.72) 100%)',
                  }}
                />

                <div className="relative z-10 flex items-start justify-between gap-4 pb-4 md:pb-0 md:items-center md:h-14">
                  <h3 className="font-display text-light font-semibold tracking-[-0.035em] text-2xl md:text-4xl lg:text-5xl leading-none">
                    {service.title}
                  </h3>
                  <span className="shrink-0 font-mono text-xs sm:text-[13px] tracking-[0.22em] text-warm-light tabular-nums pt-1 md:pt-0">
                    <span className="text-accent">{service.id}</span>
                    <span className="mx-1 text-white/25">/</span>
                    <span>{String(services.length).padStart(2, '0')}</span>
                  </span>
                </div>

                <div className="relative z-10 grid md:grid-cols-12 gap-4 md:gap-8 pt-4 md:pt-10">
                  <div className="hidden md:flex md:col-span-4 flex-col justify-between gap-8 pr-6">
                    <p aria-hidden="true" className="serif-accent text-accent text-3xl lg:text-[2.6rem] leading-[1.1]">
                      {service.aside}
                    </p>
                    <div className="pt-2 border-t border-white/[0.06]">
                      <ServiceDiagram id={service.id} />
                    </div>
                  </div>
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
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none hidden md:block absolute -bottom-5 right-8 z-0 font-display font-semibold tabular-nums leading-none tracking-[-0.06em] text-[clamp(4.5rem,9vw,7.5rem)]"
                  style={{
                    color: 'transparent',
                    WebkitTextStroke: '1px rgba(243, 238, 229, 0.065)',
                  }}
                >
                  {service.id}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
