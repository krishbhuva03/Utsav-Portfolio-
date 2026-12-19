export interface ExperienceMetric {
  value: string;
  label: string;
}

export interface ExperienceEntry {
  id: string;
  category: 'Work Experience' | 'Leadership & Recognition' | 'Education';
  yearBadge: string;
  period: string;
  role: string;
  company: string;
  location: string;
  coreSummary: string;
  coreHighlights: string[];
  metrics: ExperienceMetric[];
  bullets: string[];
  tech: string[];
  caseStudies?: Array<{ slug: string; title: string }>;
}

export const WORK_EXPERIENCE: ExperienceEntry[] = [
  {
    id: 'rocket-software',
    category: 'Work Experience',
    yearBadge: '2023–NOW',
    period: 'September 2023 – Present',
    role: 'Software Engineering Specialist',
    company: 'Rocket Software',
    location: 'Pune, India',
    coreSummary:
      'Architecting Java 21/17 (Virtual Threads, Netty) and Go gRPC microservices, 12-Factor Kubernetes platforms across AWS EKS & Azure AKS with Terraform Blue-Green deployments, and LangChain/MCP Agentic AI workflows.',
    coreHighlights: ['+70% TPS (70→120)', '200ms p99', '~300 req/s Go gRPC', '3x Releases', '100% Faster Triage'],
    metrics: [
      { value: '+70% TPS', label: '70 to 120 TPS via Netty' },
      { value: '200ms p99', label: 'Down from 300ms (JMeter)' },
      { value: '~300 req/s', label: 'Go gRPC Multivalue Server' },
      { value: '3x Releases', label: 'Blue-Green without downtime' },
      { value: '100%', label: 'Faster turnaround via RAG/MCP' },
      { value: '85%+', label: 'Automated test coverage' },
    ],
    bullets: [
      'Designed and built backend microservices for Licensing and Notifications in Java 21/17 (Streams, Virtual Threads) and Spring Boot using multithreaded worker pools for parallel business-logic execution; migrated core services from Jetty to Netty, improving throughput by 70% from 70 to 120 TPS and lowering p99 latency from 300 ms to 200 ms validated via JMeter load tests.',
      'Built lightweight gRPC services in Go for Multivalue Integration Server to connect with Multivalue DB which support heavy request volume (~300 req/sec) to complement core Java backend services.',
      'Migrated legacy monolithic modules to containerized 12-Factor services on Linux, Docker, and Kubernetes across AWS EKS, Azure AKS, and Rancher; codified AWS infrastructure definitions in Terraform and standardized Blue-Green deployments, tripling release frequency without downtime.',
      'Built internal Agentic AI and RAG workflows using LangChain and MCP integrations for automated incident context retrieval, and set up team workflows with Claude Code, GitHub Copilot, and custom Skills, cutting issue resolution turnaround by 100%.',
      'Defined backward-compatible REST API standards (OpenAPI 3.0, contract testing), automated Maven and Git builds via Jenkins Groovy pipeline scripts, GitLab CI, Python, and Bash, and enforced service security using Spring Security, OAuth 2.0 (Microsoft Entra ID), SAML, JWT, AWS IAM, mTLS, PKI cryptography, OWASP compliance checks, SonarQube, and BlackDuck Polaris.',
      'Led peer code reviews, mentoring, and design discussions across distributed Agile/SAFe pods to uphold code quality, raised automated test coverage above 85% (JUnit 5, Mockito, Cucumber), and ran postmortems to prevent repeat production incidents.',
    ],
    tech: [
      'Java 21',
      'Java 17',
      'Virtual Threads',
      'Spring Boot',
      'Spring Security',
      'Netty',
      'Go (Golang)',
      'gRPC',
      'AWS EKS',
      'Azure AKS',
      'Rancher',
      'Terraform',
      'Docker',
      'Kubernetes',
      'LangChain',
      'MCP',
      'RAG',
      'Claude Code',
      'GitHub Copilot',
      'OpenAPI 3.0',
      'Jenkins',
      'GitLab CI',
      'OAuth 2.0 (Entra ID)',
      'SAML',
      'JWT',
      'mTLS',
      'PKI',
      'SonarQube',
      'BlackDuck Polaris',
      'JUnit 5',
      'Mockito',
      'Cucumber',
      'JMeter',
    ],
    caseStudies: [
      { slug: 'licensing-netty-grpc', title: 'Licensing & Notification Microservices' },
      { slug: 'cloud-k8s-agentic-ai', title: 'Multi-Cloud K8s & Agentic AI Platform' },
    ],
  },
  {
    id: 'credit-suisse',
    category: 'Work Experience',
    yearBadge: '2021–23',
    period: 'November 2021 – August 2023',
    role: 'Senior Software Developer',
    company: 'Credit Suisse (UBS)',
    location: 'Pune, India',
    coreSummary:
      'Built and owned Java, Spring Boot, and Spring Batch trade processing pipelines across 300K+ daily financial events (150 burst TPS) with Drools, Kafka/RabbitMQ/IBM MQ messaging, DB tuning, and JVM OOM elimination.',
    coreHighlights: ['300K+ events/day', '-40% DB latency', '0 OOM failures', '+45% throughput', '200+ OWASP fixes'],
    metrics: [
      { value: '300K+ / day', label: 'Financial events (150 burst TPS)' },
      { value: '-40% DB', label: 'Query latency 80ms to 50ms' },
      { value: '0 OOM', label: 'Eliminated recurring failures' },
      { value: '-30% RAM', label: 'JVM memory footprint reduction' },
      { value: '+45% TPS', label: 'Throughput gain via tuning' },
      { value: '200+', label: 'OWASP fixes (SonarQube A-grade)' },
    ],
    bullets: [
      'Built and owned Java, Spring Boot, and Spring Batch services for trade processing workflows covering real-time validation, limits management, settlement, and exception handling across 300K+ daily financial events with peak burst TPS of 150, using Drools business rules and multithreaded worker execution.',
      'Developed event-driven messaging workflows using Apache Kafka, RabbitMQ, and IBM MQ to process trade and settlement updates across globally distributed banking systems.',
      'Cut average database query time by 40% from 80 ms to 50 ms across PostgreSQL, IBM DB2 and Redis using composite indexing, table partitioning, and query optimization.',
      'Performed JVM and code performance tuning through core, heap, and thread dump analysis, lock-free concurrency, and Circuit Breaker patterns, eliminating recurring production Out-Of-Memory (OOM) failures, cutting memory footprint by 30%, and raising throughput by 45%.',
      'Owned production support across ITIL Incident, Problem, and Change Management, driving root-cause problem solving and observability in OpenTelemetry, Splunk, Prometheus, and Grafana; resolved 200+ OWASP security and code-quality issues to keep SonarQube at A-grade.',
    ],
    tech: [
      'Java',
      'Spring Boot',
      'Spring Batch',
      'Drools',
      'Apache Kafka',
      'RabbitMQ',
      'IBM MQ',
      'PostgreSQL',
      'IBM DB2',
      'Redis',
      'Circuit Breaker',
      'OpenTelemetry',
      'Splunk',
      'Prometheus',
      'Grafana',
      'OWASP',
      'SonarQube',
    ],
    caseStudies: [{ slug: 'credit-suisse-trade-engine', title: 'Real-Time Trade Processing Engine' }],
  },
  {
    id: 'factset',
    category: 'Work Experience',
    yearBadge: '2020–21',
    period: 'May 2020 – November 2021',
    role: 'Software Engineer (Full-Stack)',
    company: 'FactSet Research Systems',
    location: 'Hyderabad, India',
    coreSummary:
      'Scaled Java & Spring Boot REST microservices on Docker/Kubernetes behind Nginx and Tomcat serving 2M+ daily market data events, cut API memory by 50%, and modernized J2EE/JSP apps to React/TypeScript micro-frontends.',
    coreHighlights: ['2M+ events/day', '-50% API memory', 'Caffeine + Redis', '<200ms UI render'],
    metrics: [
      { value: '2M+ / day', label: 'Financial market data events' },
      { value: '-50% RAM', label: 'API memory footprint cut' },
      { value: '<200ms', label: 'React/TS micro-frontend render' },
    ],
    bullets: [
      'Built and scaled Java and Spring Boot REST microservices on Linux, Docker, and Kubernetes behind Nginx and Apache Tomcat, serving 2M+ daily financial market data events with automated Maven and Jenkins Groovy CI/CD pipelines and JMeter/API regression suites.',
      'Reduced API memory footprint by 50% and sped up financial data read paths via JVM allocation profiling, code optimizations, and multi-tier caching with Caffeine and Redis.',
      'Migrated legacy J2EE and JSP financial applications to API-driven microservices and React/TypeScript (Redux Toolkit) micro-frontends, keeping UI render times under 200ms with zero-downtime releases.',
    ],
    tech: [
      'Java',
      'Spring Boot',
      'Linux',
      'Docker',
      'Kubernetes',
      'Nginx',
      'Apache Tomcat',
      'Caffeine',
      'Redis',
      'React',
      'TypeScript',
      'Redux Toolkit',
      'Maven',
      'Jenkins (Groovy)',
      'JMeter',
    ],
    caseStudies: [{ slug: 'factset-market-data', title: 'Market Data APIs & Micro-Frontends' }],
  },
  {
    id: 'epam',
    category: 'Work Experience',
    yearBadge: '2018–20',
    period: 'September 2018 – May 2020',
    role: 'Junior Software Engineer',
    company: 'EPAM Systems',
    location: 'Hyderabad, India',
    coreSummary:
      'Developed and maintained transactional Core Java, Spring, Hibernate, JDBC, and Oracle SQL/PL-SQL backend modules for enterprise applications serving 50K+ active users under TDD practices.',
    coreHighlights: ['50K+ active users', 'Oracle SQL / PL-SQL', 'TDD (JUnit & Mockito)'],
    metrics: [
      { value: '50K+', label: 'Active enterprise users' },
      { value: 'TDD', label: 'JUnit & Mockito test discipline' },
      { value: 'PL/SQL', label: 'Oracle transactional backend' },
    ],
    bullets: [
      'Developed and maintained transactional backend modules in Core Java, Spring, Hibernate, JDBC, and Oracle SQL/PL-SQL for applications serving 50K+ active users, maintaining TDD unit tests (JUnit, Mockito), peer code reviews, and production root-cause fixes.',
    ],
    tech: ['Core Java', 'Spring', 'Hibernate', 'JDBC', 'Oracle SQL', 'PL/SQL', 'JUnit', 'Mockito'],
    caseStudies: [{ slug: 'epam-transactional-core', title: 'Transactional Core Java Backend' }],
  },
];

export const MILESTONES: ExperienceEntry[] = [
  {
    id: 'leadership-recognition',
    category: 'Leadership & Recognition',
    yearBadge: 'AWARDS',
    period: 'Engineering Leadership & Honors',
    role: 'Leadership, Mentoring & Recognition',
    company: 'Cross-Pod Mentorship · TestAutoThon · Hiring & Audits',
    location: 'India',
    coreSummary:
      'National STEP-In TestAutoThon Runner-Up (30+ teams), technical trainer for 15+ engineers on JVM/K8s/AI workflows, senior Java interviewer, and audit representative.',
    coreHighlights: ['15+ engineers trained', '30+ teams outperformed', 'Security & compliance audits'],
    metrics: [
      { value: '15+ Engineers', label: 'JVM, K8s & AI sessions' },
      { value: 'Runner-Up', label: 'STEP-In TestAutoThon (30+ teams)' },
      { value: 'Senior Drives', label: 'Technical interviewer & audits' },
    ],
    bullets: [
      'Conducted technical sessions for 15+ engineers on JVM performance tuning (heap/GC diagnostics), Kubernetes deployment patterns, and practical Claude Code / GitHub Copilot workflows.',
      'Runner-up at National STEP-In TestAutoThon: built an automated end-to-end testing framework under tight deadlines, outperforming 30+ engineering teams.',
      'Technical interviewer for senior Java and microservices hiring drives; represented engineering pods during enterprise security and regulatory compliance audits.',
    ],
    tech: ['JVM Diagnostics', 'Kubernetes', 'Claude Code', 'GitHub Copilot', 'E2E Test Automation', 'Security Audits'],
  },
  {
    id: 'education-be',
    category: 'Education',
    yearBadge: '2018',
    period: 'May 2018',
    role: 'Bachelor of Engineering in Computer Science',
    company: 'Sarvajanik College of Engineering and Technology',
    location: 'Surat, India',
    coreSummary:
      'Completed undergraduate degree in Computer Science with a 8.16 / 10.0 GPA, focusing on Data Structures, Algorithms, Operating Systems, Databases, and Distributed Computing.',
    coreHighlights: ['GPA: 8.16 / 10.0', 'Computer Science', 'Surat, India'],
    metrics: [
      { value: '8.16 / 10.0', label: 'Cumulative GPA' },
      { value: 'May 2018', label: 'Graduated' },
    ],
    bullets: [
      'Bachelor of Engineering in Computer Science — Sarvajanik College of Engineering and Technology, Surat, India (May 2018), GPA: 8.16 / 10.0.',
    ],
    tech: ['Data Structures', 'Algorithms', 'Java', 'SQL', 'Operating Systems', 'Computer Networks'],
  },
];
