export interface ProjectStat {
  value: string;
  label: string;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  type: string;
  role: string;
  tech: string[];
  description: string;
  overview: string;
  architecture: string;
  implementation: string;
  stats: ProjectStat[];
  myRole: string[];
  images: string[];
  hoverImage: string;
  github: string;
  liveUrl: string;
}

const projects: Project[] = [
  {
    id: 1,
    slug: 'licensing-netty-grpc',
    title: 'Licensing & Notification Microservices',
    type: 'Rocket Software · High-Throughput Backend',
    role: 'Software Engineering Specialist (Sep 2023 – Present)',
    tech: ['Java 21', 'Java 17', 'Virtual Threads', 'Spring Boot', 'Netty', 'Go (Golang)', 'gRPC', 'OpenAPI 3.0', 'JMeter', 'JUnit 5'],
    description:
      'Designed Licensing and Notification microservices in Java 21/17 with Virtual Threads and Netty (+70% TPS from 70 to 120, p99 lowered from 300ms to 200ms), paired with Go gRPC services handling ~300 req/sec.',
    overview:
      'Core enterprise licensing and notification backend systems at Rocket Software engineered for sustained high concurrency and predictable tail latency. Moving core I/O off Jetty onto non-blocking Netty with Java 21 Virtual Threads and multithreaded worker pools significantly increased throughput while keeping tail latency low.',
    architecture:
      'Backend microservices in Java 21 and 17 leverage Streams, Virtual Threads, and multithreaded worker pools for parallel business-logic execution. Migrating core services from Jetty to Netty eliminated thread-per-request bottlenecks. Complementing the JVM tier, lightweight gRPC services built in Go power the Multivalue Integration Server to handle heavy request traffic (~300 req/sec) against Multivalue DB.',
    implementation:
      'Defined backward-compatible REST API standards using OpenAPI 3.0 and contract testing, and validated latency and throughput gains with JMeter load tests. Led peer code reviews, design discussions, and postmortems across distributed Agile/SAFe pods while raising automated test coverage above 85% with JUnit 5, Mockito, and Cucumber.',
    stats: [
      { value: '+70%', label: 'Throughput (70 to 120 TPS)' },
      { value: '200ms', label: 'p99 latency (down from 300ms)' },
      { value: '~300/s', label: 'Go gRPC request volume' },
    ],
    myRole: [
      'Designed and built backend microservices for Licensing and Notifications in Java 21/17 (Streams, Virtual Threads) and Spring Boot with multithreaded worker pools.',
      'Migrated core services from Jetty to Netty, improving throughput by 70% (70 to 120 TPS) and lowering p99 latency from 300 ms to 200 ms validated via JMeter load tests.',
      'Built lightweight gRPC services in Go for Multivalue Integration Server to handle ~300 req/sec against Multivalue DB.',
      'Defined backward-compatible REST API standards (OpenAPI 3.0, contract testing) and raised automated test coverage above 85% with JUnit 5, Mockito, and Cucumber.',
      'Led peer code reviews, mentoring, and architecture discussions across distributed Agile/SAFe pods and ran postmortems to prevent repeat incidents.',
    ],
    images: [
      '/Projects/systems/licensing-netty-1.webp',
      '/Projects/systems/licensing-netty-2.webp',
    ],
    hoverImage: '/Projects/systems/licensing-netty-1.webp',
    github: '',
    liveUrl: '',
  },
  {
    id: 2,
    slug: 'cloud-k8s-agentic-ai',
    title: 'Multi-Cloud K8s & Agentic AI Platform',
    type: 'Rocket Software · Cloud & AI Workflows',
    role: 'Software Engineering Specialist (Sep 2023 – Present)',
    tech: ['AWS EKS', 'Azure AKS', 'Terraform', 'Kubernetes', 'Docker', 'LangChain', 'MCP', 'RAG', 'Claude Code', 'OAuth 2.0'],
    description:
      'Migrated legacy monoliths to containerized 12-Factor Kubernetes services across AWS EKS, Azure AKS, and Rancher using Terraform and Blue-Green deployments (3x release frequency), and built LangChain/MCP Agentic AI workflows.',
    overview:
      'An end-to-end cloud modernization and engineering productivity initiative at Rocket Software: decomposing legacy monolithic modules into 12-Factor Kubernetes workloads while building internal Agentic AI and RAG integrations that accelerate incident diagnostics.',
    architecture:
      'Monolithic modules were refactored into Linux, Docker, and Kubernetes containers running across AWS EKS, Azure AKS, and Rancher. AWS infrastructure (EKS, EC2, S3, IAM) was codified in Terraform with standardized Blue-Green deployments and automated Maven/Git pipelines via Jenkins Groovy, GitLab CI, Python, and Bash. Security relies on Spring Security, OAuth 2.0 (Microsoft Entra ID), SAML, JWT, AWS IAM, mTLS, PKI cryptography, OWASP checks, SonarQube, and BlackDuck Polaris.',
    implementation:
      'Built internal Agentic AI and RAG workflows using LangChain and Model Context Protocol (MCP) integrations for automated incident context retrieval, alongside standardized team workflows using Claude Code, GitHub Copilot, and custom Skills — cutting issue resolution turnaround by 100%. Paired with OpenTelemetry, Splunk, Prometheus, and Grafana observability.',
    stats: [
      { value: '3x', label: 'Release frequency (zero downtime)' },
      { value: '100%', label: 'Faster incident context turnaround' },
      { value: '12-Factor', label: 'AWS EKS, Azure AKS & Rancher' },
    ],
    myRole: [
      'Migrated legacy monolithic modules to containerized 12-Factor services on Linux, Docker, and Kubernetes across AWS EKS, Azure AKS, and Rancher.',
      'Codified AWS infrastructure definitions in Terraform and standardized Blue-Green deployments, tripling release frequency without downtime.',
      'Built internal Agentic AI and RAG workflows using LangChain and MCP integrations for automated incident context retrieval, cutting turnaround by 100%.',
      'Established team engineering workflows with Claude Code, GitHub Copilot, and custom Skills and conducted sessions for 15+ engineers.',
      'Automated Maven and Git builds with Jenkins Groovy, GitLab CI, Python, and Bash while enforcing OAuth 2.0 (Entra ID), SAML, JWT, mTLS, PKI, OWASP, SonarQube, and BlackDuck Polaris.',
    ],
    images: [
      '/Projects/systems/cloud-agentic-ai-1.webp',
      '/Projects/systems/cloud-agentic-ai-2.webp',
    ],
    hoverImage: '/Projects/systems/cloud-agentic-ai-1.webp',
    github: '',
    liveUrl: '',
  },
  {
    id: 3,
    slug: 'credit-suisse-trade-engine',
    title: 'Real-Time Trade Processing Engine',
    type: 'Credit Suisse (UBS) · Banking Systems',
    role: 'Senior Software Developer (Nov 2021 – Aug 2023)',
    tech: ['Java', 'Spring Boot', 'Spring Batch', 'Drools', 'Apache Kafka', 'RabbitMQ', 'IBM MQ', 'PostgreSQL', 'IBM DB2', 'Redis'],
    description:
      'Owned Java, Spring Boot, and Spring Batch trade processing pipelines handling 300K+ daily financial events (150 burst TPS) with Drools rules, Kafka/RabbitMQ/IBM MQ messaging, and JVM tuning eliminating OOM failures.',
    overview:
      'High-reliability banking trade processing and settlement platform at Credit Suisse (UBS) responsible for real-time validation, limits management, settlement, and exception handling across global financial workflows.',
    architecture:
      'Event-driven messaging pipelines built on Apache Kafka, RabbitMQ, and IBM MQ synchronize trade and settlement updates across globally distributed banking systems. Java, Spring Boot, and Spring Batch services evaluate complex compliance and limits logic using Drools business rules and multithreaded worker pools backed by PostgreSQL, IBM DB2, and Redis.',
    implementation:
      'Cut average database query latency by 40% (80 ms to 50 ms) across PostgreSQL, IBM DB2, and Redis using composite indexing, table partitioning, and query optimization. Performed deep JVM and concurrency tuning via core, heap, and thread dump diagnostics, lock-free concurrency, and Circuit Breakers — eliminating recurring OOM outages, reducing memory footprint by 30%, and lifting throughput by 45%. Resolved 200+ OWASP and code-quality issues to maintain SonarQube A-grade under ITIL governance.',
    stats: [
      { value: '300K+', label: 'Daily events (150 burst TPS)' },
      { value: '-40%', label: 'DB query latency (80ms to 50ms)' },
      { value: '0 OOM', label: '-30% memory, +45% throughput' },
    ],
    myRole: [
      'Built and owned Java, Spring Boot, and Spring Batch services for real-time trade validation, limits management, settlement, and exception handling across 300K+ daily events.',
      'Developed event-driven messaging workflows using Apache Kafka, RabbitMQ, and IBM MQ across globally distributed banking systems.',
      'Cut average database query time by 40% (80 ms to 50 ms) across PostgreSQL, IBM DB2, and Redis via composite indexing and table partitioning.',
      'Eliminated recurring production Out-Of-Memory (OOM) failures, cut memory footprint by 30%, and raised throughput by 45% through JVM dump analysis, lock-free concurrency, and Circuit Breakers.',
      'Owned ITIL Incident, Problem, and Change Management with OpenTelemetry, Splunk, Prometheus, and Grafana; resolved 200+ OWASP issues for SonarQube A-grade.',
    ],
    images: [
      '/Projects/systems/credit-suisse-trade-1.webp',
      '/Projects/systems/credit-suisse-trade-2.webp',
    ],
    hoverImage: '/Projects/systems/credit-suisse-trade-1.webp',
    github: '',
    liveUrl: '',
  },
  {
    id: 4,
    slug: 'factset-market-data',
    title: 'Market Data APIs & Micro-Frontends',
    type: 'FactSet Research Systems · Financial Data',
    role: 'Software Engineer (Full-Stack) (May 2020 – Nov 2021)',
    tech: ['Java', 'Spring Boot', 'Docker', 'Kubernetes', 'Nginx', 'Apache Tomcat', 'Caffeine', 'Redis', 'React', 'TypeScript', 'Redux Toolkit'],
    description:
      'Scaled Java and Spring Boot microservices serving 2M+ daily financial market data events (-50% API memory via JVM profiling and Caffeine/Redis caching) alongside React/TypeScript micro-frontends under 200ms render.',
    overview:
      'Full-stack modernization of high-volume financial market data APIs and client dashboards at FactSet Research Systems, transitioning legacy J2EE and JSP applications to containerized microservices and React/TypeScript micro-frontends.',
    architecture:
      'Java and Spring Boot REST microservices deployed on Linux, Docker, and Kubernetes behind Nginx and Apache Tomcat serve over 2 million daily market data events. A two-tier caching strategy using local Caffeine caches and distributed Redis accelerates read-heavy financial data paths while reducing database pressure.',
    implementation:
      'Executed JVM allocation profiling and code optimizations to shrink API memory footprint by 50%. Replaced legacy J2EE/JSP views with React and TypeScript micro-frontends powered by Redux Toolkit, maintaining UI render times under 200 ms across zero-downtime Maven and Jenkins Groovy CI/CD pipelines validated by JMeter API regression suites.',
    stats: [
      { value: '2M+', label: 'Daily financial market events' },
      { value: '-50%', label: 'API memory footprint reduction' },
      { value: '<200ms', label: 'React/TS micro-frontend render' },
    ],
    myRole: [
      'Built and scaled Java and Spring Boot REST microservices on Linux, Docker, and Kubernetes behind Nginx and Apache Tomcat serving 2M+ daily events.',
      'Reduced API memory footprint by 50% and accelerated read paths via JVM allocation profiling, code optimizations, and multi-tier Caffeine + Redis caching.',
      'Migrated legacy J2EE and JSP financial applications to API-driven microservices and React/TypeScript (Redux Toolkit) micro-frontends under 200ms render times.',
      'Automated delivery using Maven and Jenkins Groovy CI/CD pipelines backed by JMeter and API regression suites.',
    ],
    images: [
      '/Projects/systems/factset-market-data-1.webp',
      '/Projects/systems/factset-market-data-2.webp',
    ],
    hoverImage: '/Projects/systems/factset-market-data-1.webp',
    github: '',
    liveUrl: '',
  },
  {
    id: 5,
    slug: 'epam-transactional-core',
    title: 'Transactional Core Java Backend',
    type: 'EPAM Systems · Enterprise Applications',
    role: 'Junior Software Engineer (Sep 2018 – May 2020)',
    tech: ['Core Java', 'Spring', 'Hibernate', 'JDBC', 'Oracle SQL', 'PL/SQL', 'JUnit', 'Mockito'],
    description:
      'Developed and maintained transactional backend modules in Core Java, Spring, Hibernate, JDBC, and Oracle SQL/PL-SQL for enterprise applications serving 50K+ active users under strict TDD.',
    overview:
      'Core enterprise backend engineering at EPAM Systems focused on transactional reliability, clean relational data access, and disciplined test-driven development for applications serving over 50,000 active users.',
    architecture:
      'Modular Java services built with Spring, Hibernate ORM, and JDBC connected to Oracle databases utilizing optimized SQL and PL/SQL stored procedures for consistent transactional workflows.',
    implementation:
      'Practiced Test-Driven Development (TDD) with JUnit and Mockito unit suites, engaged in regular peer code reviews, and performed root-cause analysis on production incidents to harden stability across releases.',
    stats: [
      { value: '50K+', label: 'Active enterprise users' },
      { value: 'TDD', label: 'JUnit & Mockito test suite' },
      { value: 'PL/SQL', label: 'Oracle transactional core' },
    ],
    myRole: [
      'Developed and maintained transactional backend modules in Core Java, Spring, Hibernate, JDBC, and Oracle SQL/PL-SQL.',
      'Supported enterprise applications serving 50K+ active users with dependable transaction handling.',
      'Maintained TDD unit tests (JUnit, Mockito), peer code reviews, and production root-cause fixes.',
    ],
    images: [
      '/Projects/systems/epam-transactional-core-1.webp',
      '/Projects/systems/epam-transactional-core-2.webp',
    ],
    hoverImage: '/Projects/systems/epam-transactional-core-1.webp',
    github: '',
    liveUrl: '',
  },
];

export function getAllProjects(): Project[] {
  return projects;
}
export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
export function getAdjacentProjects(slug: string): { prev?: Project; next?: Project } {
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) return {};
  return {
    prev: projects[(idx - 1 + projects.length) % projects.length],
    next: projects[(idx + 1) % projects.length],
  };
}
