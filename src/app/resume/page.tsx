import { Link } from 'next-transition-router';
import type { Metadata } from 'next';
import { site, socials } from '@/lib/site';
import BrandMark from '@/components/ui/BrandMark';
import PrintResumeButton from '@/components/resume/PrintResumeButton';

export const metadata: Metadata = {
  title: 'Resume',
  description: `Curriculum Vitae of ${site.name} — Software Engineering Specialist | Java, Spring Boot, Kafka, Cloud (AWS/Azure) & Distributed Systems.`,
};

const SKILL_GROUPS = [
  {
    label: 'Languages & OS',
    value: 'Java 21, Java 17, Go (Golang), SQL, PL/SQL, Groovy, Python, Linux, Bash',
  },
  {
    label: 'Backend, APIs & UI',
    value:
      'Spring Boot, Spring Security, Spring Batch, Hibernate/JPA, JDBC, Netty, Node.js, Drools (Business Rules), REST APIs (OpenAPI 3.0), gRPC, Multithreading & Concurrency, React, Redux',
  },
  {
    label: 'Messaging & Data',
    value: 'Apache Kafka, RabbitMQ, IBM MQ, PostgreSQL, Oracle, IBM DB2, MySQL, MongoDB, Redis, Caffeine',
  },
  {
    label: 'Cloud, Build & CI/CD',
    value: 'AWS (EKS, EC2, S3, IAM), Azure (AKS, Entra ID), Terraform, Kubernetes (K8s), Docker, Git, Maven, Jenkins (Groovy Pipelines), GitLab CI, Nexus',
  },
  {
    label: 'AI & Developer Workflows',
    value: 'Agentic AI, RAG, LangChain, MCP, Claude Code, GitHub Copilot, Custom Skills',
  },
  {
    label: 'Testing, Security & Quality',
    value:
      'JUnit 5, Mockito, Cucumber, JMeter, SonarQube, BlackDuck Polaris, OWASP, OAuth 2.0 (Entra ID), SAML, JWT, mTLS, PKI Cryptography, IAM, OpenTelemetry, Splunk, Prometheus, Grafana',
  },
  {
    label: 'Engineering Practices',
    value: 'Data Structures and Algorithms, JVM & Code Performance Tuning, Peer Code Reviews, Mentoring, Problem Solving',
  },
];

const EXPERIENCE = [
  {
    role: 'Software Engineering Specialist',
    company: 'Rocket Software | Pune, India',
    period: 'September 2023 – Present',
    bullets: [
      'Designed and built backend microservices for Licensing and Notifications in Java 21/17 (Streams, Virtual Threads) and Spring Boot using multithreaded worker pools for parallel business-logic execution; migrated core services from Jetty to Netty, improving throughput by 70% from 70 to 120 TPS and lowering p99 latency from 300 ms to 200 ms validated via JMeter load tests.',
      'Built lightweight gRPC services in Go for Multivalue Integration Server to connect with Multivalue DB which support heavy request volume (~300 req/sec) to complement core Java backend services.',
      'Migrated legacy monolithic modules to containerized 12-Factor services on Linux, Docker, and Kubernetes across AWS EKS, Azure AKS, and Rancher; codified AWS infrastructure definitions in Terraform and standardized Blue-Green deployments, tripling release frequency without downtime.',
      'Built internal Agentic AI and RAG workflows using LangChain and MCP integrations for automated incident context retrieval, and set up team workflows with Claude Code, GitHub Copilot, and custom Skills, cutting issue resolution turnaround by 100%.',
      'Defined backward-compatible REST API standards (OpenAPI 3.0, contract testing), automated Maven and Git builds via Jenkins Groovy pipeline scripts, GitLab CI, Python, and Bash, and enforced service security using Spring Security, OAuth 2.0 (Microsoft Entra ID), SAML, JWT, AWS IAM, mTLS, PKI cryptography, OWASP compliance checks, SonarQube, and BlackDuck Polaris.',
      'Led peer code reviews, mentoring, and design discussions across distributed Agile/SAFe pods to uphold code quality, raised automated test coverage above 85% (JUnit 5, Mockito, Cucumber), and ran postmortems to prevent repeat production incidents.',
    ],
  },
  {
    role: 'Senior Software Developer',
    company: 'Credit Suisse (UBS) | Pune, India',
    period: 'November 2021 – August 2023',
    bullets: [
      'Built and owned Java, Spring Boot, and Spring Batch services for trade processing workflows covering real-time validation, limits management, settlement, and exception handling across 300K+ daily financial events with peak burst TPS of 150, using Drools business rules and multithreaded worker execution.',
      'Developed event-driven messaging workflows using Apache Kafka, RabbitMQ, and IBM MQ to process trade and settlement updates across globally distributed banking systems.',
      'Cut average database query time by 40% from 80 ms to 50 ms across PostgreSQL, IBM DB2 and Redis using composite indexing, table partitioning, and query optimization.',
      'Performed JVM and code performance tuning through core, heap, and thread dump analysis, lock-free concurrency, and Circuit Breaker patterns, eliminating recurring production Out-Of-Memory (OOM) failures, cutting memory footprint by 30%, and raising throughput by 45%.',
      'Owned production support across ITIL Incident, Problem, and Change Management, driving root-cause problem solving and observability in OpenTelemetry, Splunk, Prometheus, and Grafana; resolved 200+ OWASP security and code-quality issues to keep SonarQube at A-grade.',
    ],
  },
  {
    role: 'Software Engineer (Full-Stack)',
    company: 'FactSet Research Systems | Hyderabad, India',
    period: 'May 2020 – November 2021',
    bullets: [
      'Built and scaled Java and Spring Boot REST microservices on Linux, Docker, and Kubernetes behind Nginx and Apache Tomcat, serving 2M+ daily financial market data events with automated Maven and Jenkins Groovy CI/CD pipelines and JMeter/API regression suites.',
      'Reduced API memory footprint by 50% and sped up financial data read paths via JVM allocation profiling, code optimizations, and multi-tier caching with Caffeine and Redis.',
      'Migrated legacy J2EE and JSP financial applications to API-driven microservices and React/TypeScript (Redux Toolkit) micro-frontends, keeping UI render times under 200ms with zero-downtime releases.',
    ],
  },
  {
    role: 'Junior Software Engineer',
    company: 'EPAM Systems | Hyderabad, India',
    period: 'September 2018 – May 2020',
    bullets: [
      'Developed and maintained transactional backend modules in Core Java, Spring, Hibernate, JDBC, and Oracle SQL/PL-SQL for applications serving 50K+ active users, maintaining TDD unit tests (JUnit, Mockito), peer code reviews, and production root-cause fixes.',
    ],
  },
];

const LEADERSHIP = [
  'Conducted technical sessions for 15+ engineers on JVM performance tuning (heap/GC diagnostics), Kubernetes deployment patterns, and practical Claude Code / GitHub Copilot workflows.',
  'Runner-up at National STEP-In TestAutoThon: built an automated end-to-end testing framework under tight deadlines, outperforming 30+ engineering teams.',
  'Technical interviewer for senior Java and microservices hiring drives; represented engineering pods during enterprise security and regulatory compliance audits.',
];

export default function ResumePage() {
  return (
    <div className="min-h-screen bg-cream text-ink print:min-h-0 print:bg-white print:text-black px-4 sm:px-8 md:px-12 lg:px-16 py-8 sm:py-12 md:py-16 print:p-0">
      <div className="max-w-4xl mx-auto print:max-w-none">
        <div className="print:hidden mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 py-2 text-warm hover:text-ink transition-colors group no-underline"
          >
            <span className="text-base transform group-hover:-translate-x-1 transition-transform duration-200">←</span>
            <span className="font-mono text-xs uppercase tracking-widest">Back to Portfolio</span>
          </Link>
          <PrintResumeButton />
        </div>

        <article className="resume-print-sheet rounded-3xl bg-white/80 print:bg-white print:rounded-none print:border-0 print:shadow-none print:p-0 border border-border p-6 sm:p-10 md:p-14 shadow-sm">
          <header className="border-b border-border pb-6 mb-8 print:pb-3 print:mb-4 print:border-[#1E4B8F]/30">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-display font-semibold tracking-[-0.04em] text-4xl sm:text-5xl print:text-[24pt] print:leading-tight text-ink print:text-[#0F2C59]">
                  {site.name}
                </h1>
                <p className="mt-2 print:mt-1 font-sans text-base sm:text-lg print:text-[10.5pt] font-medium text-accent-deep print:text-black">
                  Software Engineering Specialist | Java, Spring Boot, Kafka, Cloud (AWS/Azure) &amp; Distributed Systems
                </p>
              </div>
              <BrandMark variant="dark" size={44} className="mt-1 print:hidden" />
            </div>
            <div className="mt-4 print:mt-1.5 flex flex-wrap items-center gap-x-4 print:gap-x-2 gap-y-1.5 font-mono text-xs print:text-[8.5pt] text-warm print:text-black/80">
              <span>{site.location}</span>
              <span aria-hidden="true">·</span>
              <a href={`tel:${site.phone.replace(/\s+/g, '')}`} className="hover:text-ink transition-colors">
                {site.phone}
              </a>
              <span aria-hidden="true">·</span>
              <a href={`mailto:${site.email}`} className="hover:text-ink transition-colors">
                {site.email}
              </a>
              <span aria-hidden="true">·</span>
              <a href={socials.linkedin.href} target="_blank" rel="noopener noreferrer" className="hover:text-ink transition-colors underline underline-offset-4">
                linkedin.com/in/utsav-mori
              </a>
              <span aria-hidden="true">·</span>
              <a href={socials.github.href} target="_blank" rel="noopener noreferrer" className="hover:text-ink transition-colors underline underline-offset-4">
                github.com/utsavmori
              </a>
            </div>
          </header>

          <section className="mb-8 print:mb-4">
            <h2 className="font-mono text-xs print:text-[9pt] uppercase tracking-[0.22em] print:tracking-[0.14em] text-accent-deep print:text-[#0F2C59] print:border-b print:border-[#0F2C59]/25 print:pb-0.5 font-semibold mb-3 print:mb-1.5">
              Summary
            </h2>
            <p className="font-sans text-sm sm:text-base print:text-[9.5pt] leading-relaxed print:leading-snug text-charcoal print:text-black">
              Backend Software Engineer with 8+ years of experience building and maintaining Java microservices, trade processing pipelines, and market-data systems across banking and enterprise software (Credit Suisse, FactSet, Rocket Software, EPAM). Hands-on with Java 21/17, Spring Boot, Spring Security, Netty, Drools, Apache Kafka, PostgreSQL, Oracle, IBM DB2, AWS (EKS, Terraform), Azure (AKS, Entra ID), and Agentic AI workflows. Experienced in JVM and code performance tuning, multithreaded processing, and root-cause problem solving in regulated environments.
            </p>
          </section>

          <section className="mb-8 print:mb-4">
            <h2 className="font-mono text-xs print:text-[9pt] uppercase tracking-[0.22em] print:tracking-[0.14em] text-accent-deep print:text-[#0F2C59] print:border-b print:border-[#0F2C59]/25 print:pb-0.5 font-semibold mb-3 print:mb-1.5">
              Technical Skills
            </h2>
            <dl className="space-y-2 print:space-y-1 text-sm print:text-[9.2pt] leading-relaxed print:leading-snug">
              {SKILL_GROUPS.map((group) => (
                <div key={group.label}>
                  <dt className="inline font-semibold text-ink">{group.label}: </dt>
                  <dd className="inline text-charcoal">{group.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mb-8 print:mb-4">
            <h2 className="font-mono text-xs print:text-[9pt] uppercase tracking-[0.22em] print:tracking-[0.14em] text-accent-deep print:text-[#0F2C59] print:border-b print:border-[#0F2C59]/25 print:pb-0.5 font-semibold mb-4 print:mb-2">
              Professional Experience
            </h2>
            <div className="space-y-7 print:space-y-3.5">
              {EXPERIENCE.map((job) => (
                <div key={`${job.company}-${job.period}`} className="print:break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display font-semibold text-lg sm:text-xl print:text-[10.5pt] text-ink print:text-black">
                      {job.role}
                    </h3>
                    <span className="font-mono text-xs print:text-[8.8pt] text-warm print:text-black">{job.period}</span>
                  </div>
                  <p className="font-sans text-sm print:text-[9.2pt] italic text-warm print:text-black/80 mb-2.5 print:mb-1">{job.company}</p>
                  <ul className="space-y-1.5 print:space-y-0.5 list-disc pl-5 print:pl-4 text-sm print:text-[9.2pt] leading-relaxed print:leading-snug text-charcoal print:text-black">
                    {job.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-8 print:mb-4 print:break-inside-avoid">
            <h2 className="font-mono text-xs print:text-[9pt] uppercase tracking-[0.22em] print:tracking-[0.14em] text-accent-deep print:text-[#0F2C59] print:border-b print:border-[#0F2C59]/25 print:pb-0.5 font-semibold mb-3 print:mb-1.5">
              Education
            </h2>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display font-semibold text-base sm:text-lg print:text-[10pt] text-ink print:text-black">
                Bachelor of Engineering in Computer Science
              </h3>
              <span className="font-mono text-xs print:text-[8.8pt] text-warm print:text-black">May 2018</span>
            </div>
            <p className="text-sm print:text-[9.2pt] text-charcoal print:text-black mt-1 print:mt-0.5">
              Sarvajanik College of Engineering and Technology, Surat, India | GPA: 8.16 / 10.0
            </p>
          </section>

          <section className="print:break-inside-avoid">
            <h2 className="font-mono text-xs print:text-[9pt] uppercase tracking-[0.22em] print:tracking-[0.14em] text-accent-deep print:text-[#0F2C59] print:border-b print:border-[#0F2C59]/25 print:pb-0.5 font-semibold mb-3 print:mb-1.5">
              Leadership &amp; Recognition
            </h2>
            <ul className="space-y-1.5 print:space-y-0.5 list-disc pl-5 print:pl-4 text-sm print:text-[9.2pt] leading-relaxed print:leading-snug text-charcoal print:text-black">
              {LEADERSHIP.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    </div>
  );
}
