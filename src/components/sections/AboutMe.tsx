'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import ScrollWordReveal from '@/components/ui/ScrollWordReveal';
import AnimatedHeading from '@/components/ui/AnimateHeading';
import SectionWatermark from '@/components/ui/SectionWatermark';
import ImpactMetrics from '@/components/sections/ImpactMetrics';
import WorkExperience from '@/components/sections/WorkExperience';
import { withBasePath } from '@/lib/site';

const About = () => {
  const headingWords = [
    { t: "Who's" },
    { t: 'behind', serif: true },
    { t: 'the' },
    { t: 'code' },
  ];
  const descriptionText =
    'A backend software engineer in Pune with 8+ years of experience building resilient financial and enterprise systems.';
  const aboutMeText = `Hello, I am Utsav. I am a Software Engineering Specialist based in Pune, India, with over 8 years of experience designing, optimizing, and scaling Java microservices, trade processing pipelines, and market-data systems across banking and enterprise software.\n\nAfter completing my Bachelor of Engineering in Computer Science in Surat, I started building transactional Core Java and Oracle systems at EPAM, scaled market-data microservices and React micro-frontends for 2M+ daily events at FactSet, and owned low-latency Kafka and Drools trade settlement pipelines at Credit Suisse (UBS).\n\nCurrently at Rocket Software, I work across Java 21/17 (Virtual Threads, Netty), Go gRPC services, Kubernetes on AWS EKS and Azure AKS, Terraform infrastructure, and Agentic AI/RAG workflows with LangChain and MCP, helping distributed pods ship faster with zero downtime.`;

  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.about-image-wrapper',
          { x: -60, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 1.2,
            ease: 'power3.out',
            force3D: true,
            scrollTrigger: {
              trigger: '.about-image-wrapper',
              start: 'top 85%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <div className="bg-cream">
      <section
        ref={sectionRef}
        id="about"
        className="min-h-screen bg-ink text-light pt-24 pb-20 md:pt-32 md:pb-28 rounded-t-4xl overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8 md:px-12 lg:px-16">
          <div className="relative mb-10 md:mb-20">
            <SectionWatermark index="01" word="about" />
            <div className="relative z-10">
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
          </div>

          <div className="grid grid-cols-12 gap-6 md:gap-8 pb-16 md:pb-24 items-center">
            <div className="col-span-12 md:col-span-5 lg:col-span-5 flex items-center justify-center">
              <div className="about-image-wrapper relative group w-full max-w-[350px] md:max-w-[360px] aspect-[2/3] bg-elevated-dark rounded-2xl overflow-hidden border border-border-subtler shadow-2xl">
                <Image
                  src={withBasePath('/intro-photo.jpg')}
                  alt="Portrait of Utsav Mori"
                  width={1333}
                  height={2000}
                  sizes="(max-width: 768px) 350px, 360px"
                  loading="lazy"
                  className="block h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="col-span-12 md:col-span-7 lg:col-span-6 md:col-start-6 lg:col-start-7 flex flex-col justify-center space-y-8">
              <div className="space-y-6">
                {aboutMeText.split('\n\n').map((p, i) => (
                  <ScrollWordReveal
                    key={i}
                    text={p}
                    offset={['start 0.92', 'end 0.65']}
                    className="text-base sm:text-lg md:text-lg leading-relaxed font-sans"
                  />
                ))}
              </div>
            </div>
          </div>

          <ImpactMetrics />

          <WorkExperience />
        </div>
      </section>
    </div>
  );
};

export default About;
