'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Link } from 'next-transition-router';
import { ArrowUpRight, Award, GraduationCap, X } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { ExperienceEntry, MILESTONES, WORK_EXPERIENCE } from '@/lib/experience';
import { withBasePath } from '@/lib/site';
import SectionWatermark from '@/components/ui/SectionWatermark';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface ThreadGeometry {
  height: number;
  nodeYs: number[];
  pathD: string;
}

/**
 * Builds a C1-continuous organic S-curve SVG path connecting each experience node center.
 */
function buildThreadPath(nodeYs: number[], centerX = 20, amplitude = 5.5): string {
  if (nodeYs.length < 2) return '';
  const segments = [`M ${centerX} ${nodeYs[0]}`];
  for (let i = 0; i < nodeYs.length - 1; i++) {
    const y0 = nodeYs[i];
    const y1 = nodeYs[i + 1];
    const dy = y1 - y0;
    segments.push(
      `C ${centerX - amplitude} ${y0 + dy * 0.34}, ${centerX + amplitude} ${y0 + dy * 0.66}, ${centerX} ${y1}`,
    );
  }
  return segments.join(' ');
}

/**
 * Approximates the arc length of one S-curve segment between two node centers without DOM calls.
 */
function bezierSegmentLength(y0: number, y1: number, amplitude = 5.5, steps = 24): number {
  const dy = y1 - y0;
  if (dy <= 0) return 0;
  const cx1 = -amplitude;
  const cy1 = y0 + dy * 0.34;
  const cx2 = amplitude;
  const cy2 = y0 + dy * 0.66;

  let length = 0;
  let prevX = 0;
  let prevY = y0;

  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const u = 1 - t;
    const x = 3 * u * u * t * cx1 + 3 * u * t * t * cx2;
    const y = u * u * u * y0 + 3 * u * u * t * cy1 + 3 * u * t * t * cy2 + t * t * t * y1;
    length += Math.hypot(x - prevX, y - prevY);
    prevX = x;
    prevY = y;
  }
  return length;
}

function getSafePathLength(path: SVGPathElement | null, fallback: number): number {
  if (!path) return fallback;
  try {
    const len = path.getTotalLength();
    return Number.isFinite(len) && len > 0 ? len : fallback;
  } catch {
    return fallback;
  }
}

function getSafePointAtLength(path: SVGPathElement, length: number): { x: number; y: number } | null {
  try {
    const pt = path.getPointAtLength(length);
    return Number.isFinite(pt.x) && Number.isFinite(pt.y) ? { x: pt.x, y: pt.y } : null;
  } catch {
    return null;
  }
}

function MilestoneIcon({ category }: { category: ExperienceEntry['category'] }) {
  const Icon = category === 'Education' ? GraduationCap : Award;
  return (
    <div
      aria-hidden="true"
      className="relative shrink-0 grid place-items-center w-10 h-10 rounded-xl border border-white/[0.12] bg-surface text-cream/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 group-hover:border-accent/60 group-hover:bg-accent/10 group-hover:text-accent"
    >
      <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
    </div>
  );
}

function CompanyWordmark({ entry }: { entry: ExperienceEntry }) {
  if (!entry.logo) return null;
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <Image
        src={withBasePath(entry.logo.src)}
        alt={entry.logo.wordmarkText ? '' : entry.logo.alt}
        width={entry.logo.width}
        height={entry.logo.height}
        decoding="async"
        className={`${entry.logo.className} object-contain object-left opacity-95 transition-opacity duration-300 group-hover:opacity-100`}
      />
      {entry.logo.wordmarkText && (
        <span className="font-display font-semibold tracking-[-0.03em] text-lg sm:text-[21px] leading-none text-cream/95 transition-colors duration-300 group-hover:text-cream">
          {entry.logo.wordmarkText}
        </span>
      )}
    </div>
  );
}

export default function WorkExperience() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const basePathRef = useRef<SVGPathElement>(null);
  const glowAuraPathRef = useRef<SVGPathElement>(null);
  const glowPathRef = useRef<SVGPathElement>(null);
  const sparkGroupRef = useRef<SVGGElement>(null);
  const mobileGlowRef = useRef<HTMLDivElement>(null);
  const mobileSparkRef = useRef<HTMLSpanElement>(null);
  const bulbAnchorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hasDrawnBaseRef = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<ExperienceEntry | null>(null);
  const [geometry, setGeometry] = useState<ThreadGeometry | null>(null);
  const rawGradientId = useId();
  const safeIdSuffix = rawGradientId.replace(/[^a-zA-Z0-9_-]/g, '');
  const threadGradientId = `work-thread-${safeIdSuffix}`;
  const sparkGradientId = `work-spark-${safeIdSuffix}`;

  useIsomorphicLayoutEffect(() => {
    const container = timelineRef.current;
    if (!container) return;

    const measure = () => {
      const containerRect = container.getBoundingClientRect();
      const ys: number[] = [];

      for (let i = 0; i < WORK_EXPERIENCE.length; i++) {
        const anchor = bulbAnchorRefs.current[i];
        if (!anchor) continue;
        const rect = anchor.getBoundingClientRect();
        const centerY = Math.round((rect.top - containerRect.top + rect.height / 2) * 10) / 10;
        ys.push(centerY);
      }

      if (ys.length < 2) return;
      const height = Math.max(Math.ceil(container.offsetHeight), Math.ceil(ys[ys.length - 1] + 24));
      const pathD = buildThreadPath(ys);

      setGeometry((prev) => {
        if (
          prev &&
          prev.height === height &&
          prev.nodeYs.length === ys.length &&
          prev.nodeYs.every((v, idx) => Math.abs(v - ys[idx]) < 0.5)
        ) {
          return prev;
        }
        return { height, nodeYs: ys, pathD };
      });
    };

    let active = true;
    let measureRaf = 0;
    const scheduleMeasure = () => {
      if (!active || measureRaf) return;
      measureRaf = requestAnimationFrame(() => {
        measureRaf = 0;
        if (active) measure();
      });
    };

    measure();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleMeasure) : null;
    ro?.observe(container);
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    document.fonts?.ready.then(() => {
      if (active) scheduleMeasure();
    });

    return () => {
      active = false;
      if (measureRaf) cancelAnimationFrame(measureRaf);
      ro?.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const rows = gsap.utils.toArray<HTMLElement>('.cred-row');
        rows.forEach((row, i) => {
          const dot = row.querySelector('.timeline-dot');
          const connector = row.querySelector('.timeline-connector');
          const content = row.querySelector('.timeline-content');
          gsap.fromTo(
            row,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.65,
              ease: 'power3.out',
              delay: i * 0.07,
              scrollTrigger: {
                trigger: row,
                start: 'top 95%',
                once: true,
              },
            },
          );
          if (content) {
            gsap.fromTo(
              content,
              { x: 28, y: 16 },
              {
                x: 0,
                y: 0,
                duration: 0.75,
                ease: 'power4.out',
                scrollTrigger: {
                  trigger: row,
                  start: 'top 94%',
                  once: true,
                },
              },
            );
          }
          if (dot) {
            gsap.fromTo(
              dot,
              { scale: 0 },
              {
                scale: 1,
                duration: 0.45,
                ease: 'back.out(2.5)',
                delay: 0.18,
                scrollTrigger: {
                  trigger: row,
                  start: 'top 94%',
                  once: true,
                },
              },
            );
          }
          if (connector) {
            gsap.fromTo(
              connector,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 0.55,
                delay: 0.1,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: row,
                  start: 'top 94%',
                  once: true,
                },
              },
            );
          }
        });

        const experienceWords = gsap.utils.toArray<HTMLElement>('.experience-word > span');
        if (experienceWords.length) {
          gsap.fromTo(
            experienceWords,
            { yPercent: 120, rotate: 3 },
            {
              yPercent: 0,
              rotate: 0,
              duration: 1,
              stagger: 0.12,
              ease: 'power4.out',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 82%',
                once: true,
              },
            },
          );
        }
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      if (!geometry || geometry.nodeYs.length < 2) return;
      const anchors = bulbAnchorRefs.current.filter(Boolean) as HTMLDivElement[];
      if (anchors.length < 2) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const svgEl = svgRef.current;
        const svgVisible = Boolean(svgEl && window.getComputedStyle(svgEl).display !== 'none');
        const nodeCount = geometry.nodeYs.length;
        const totalSpanY = geometry.nodeYs[nodeCount - 1] - geometry.nodeYs[0];

        const cumulativeLens: number[] = [0];
        let runningLen = 0;
        for (let i = 0; i < nodeCount - 1; i++) {
          runningLen += bezierSegmentLength(geometry.nodeYs[i], geometry.nodeYs[i + 1]);
          cumulativeLens.push(runningLen);
        }

        const basePath = basePathRef.current;
        if (basePath && svgVisible) {
          const totalLen = getSafePathLength(basePath, runningLen);
          if (hasDrawnBaseRef.current) {
            gsap.set(basePath, { strokeDasharray: 'none', strokeDashoffset: 0 });
          } else {
            gsap.set(basePath, { strokeDasharray: totalLen, strokeDashoffset: totalLen });
            gsap.to(basePath, {
              strokeDashoffset: 0,
              duration: 1.8,
              ease: 'power2.inOut',
              onComplete: () => {
                hasDrawnBaseRef.current = true;
                gsap.set(basePath, { strokeDasharray: 'none', strokeDashoffset: 0 });
              },
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 75%',
                once: true,
              },
            });
          }
        }

        const glowPaths = [glowAuraPathRef.current, glowPathRef.current].filter(
          Boolean,
        ) as SVGPathElement[];

        if (svgVisible && glowPaths.length > 0 && totalSpanY > 0) {
          const primaryGlowPath = glowPathRef.current ?? glowPaths[0];
          const sparkGroup = sparkGroupRef.current;
          const totalLen = getSafePathLength(primaryGlowPath, runningLen);
          const scaleFactor = runningLen > 0 ? totalLen / runningLen : 1;
          gsap.set(glowPaths, {
            strokeDasharray: totalLen,
            strokeDashoffset: totalLen,
            opacity: 1,
          });
          if (sparkGroup) {
            sparkGroup.style.opacity = '0';
          }

          const updateSpark = (progress: number) => {
            if (!sparkGroup) return;
            const rawOffset = Number(gsap.getProperty(primaryGlowPath, 'strokeDashoffset'));
            const currentOffset = Number.isFinite(rawOffset)
              ? rawOffset
              : totalLen * (1 - progress);
            const drawnLen = Math.max(0, Math.min(totalLen, totalLen - currentOffset));
            const pt = getSafePointAtLength(primaryGlowPath, drawnLen);
            if (!pt) {
              sparkGroup.style.opacity = '0';
              return;
            }
            sparkGroup.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
            const fade =
              progress <= 0.002 || progress >= 0.998
                ? 0
                : Math.min(1, progress / 0.04, (1 - progress) / 0.04);
            sparkGroup.style.opacity = fade.toFixed(3);
          };

          const threadTl = gsap.timeline({
            scrollTrigger: {
              trigger: anchors[0],
              start: 'center 65%',
              endTrigger: anchors[anchors.length - 1],
              end: 'center 65%',
              scrub: 0.15,
              onUpdate: (self) => updateSpark(self.progress),
              onRefresh: (self) => updateSpark(self.progress),
            },
          });

          for (let i = 0; i < nodeCount - 1; i++) {
            const weight = (geometry.nodeYs[i + 1] - geometry.nodeYs[i]) / totalSpanY;
            const targetOffset = Math.max(0, totalLen - cumulativeLens[i + 1] * scaleFactor);
            threadTl.to(glowPaths, {
              strokeDashoffset: targetOffset,
              duration: weight,
              ease: 'none',
            });
          }
          threadTl.eventCallback('onUpdate', () => {
            const p = threadTl.progress();
            updateSpark(p);
          });
        }

        if (mobileGlowRef.current) {
          const mobileGlowEl = mobileGlowRef.current;
          const mobileSpark = mobileSparkRef.current;
          const mobileSpanY = Math.max(0, totalSpanY);
          const updateMobileSpark = () => {
            if (!mobileSpark) return;
            const rawScale = Number(gsap.getProperty(mobileGlowEl, 'scaleY'));
            const progress = Number.isFinite(rawScale) ? Math.max(0, Math.min(1, rawScale)) : 0;
            mobileSpark.style.transform = `translate(-50%, ${(progress * mobileSpanY).toFixed(1)}px)`;
            const fade =
              progress <= 0.002 || progress >= 0.998
                ? 0
                : Math.min(1, progress / 0.04, (1 - progress) / 0.04);
            mobileSpark.style.opacity = fade.toFixed(3);
          };
          gsap.fromTo(
            mobileGlowEl,
            { scaleY: 0, opacity: 1 },
            {
              scaleY: 1,
              opacity: 1,
              ease: 'none',
              onUpdate: updateMobileSpark,
              scrollTrigger: {
                trigger: anchors[0],
                start: 'center 65%',
                endTrigger: anchors[anchors.length - 1],
                end: 'center 65%',
                scrub: 0.15,
                onRefresh: updateMobileSpark,
              },
            },
          );
        }

        anchors.forEach((anchor) => {
          const core = anchor.querySelector<HTMLElement>('.timeline-bulb-core');
          const connectorGlow = anchor.querySelector<HTMLElement>('.timeline-connector-glow');
          if (!core) return;

          gsap.set(core, { opacity: 0, scale: 0.45 });
          if (connectorGlow) gsap.set(connectorGlow, { opacity: 0, scaleX: 0 });

          const bulbTl = gsap.timeline({
            scrollTrigger: {
              trigger: anchor,
              start: 'center 84%',
              end: 'center 16%',
              scrub: 0.15,
            },
          });

          // Ignite right as the scrolled thread reaches center 65%
          bulbTl.to(core, { opacity: 1, scale: 1, duration: 0.28, ease: 'power2.out' }, 0);
          if (connectorGlow) {
            bulbTl.to(connectorGlow, { opacity: 0.9, scaleX: 1, duration: 0.28, ease: 'power2.out' }, 0);
          }

          // Hold peak brightness through the center focal zone (65% -> 48%)
          bulbTl.to(core, { opacity: 1, scale: 1.08, duration: 0.25, ease: 'sine.inOut' }, 0.28);

          // Settle into a warm energized node after scrolling past (48% -> 16%)
          bulbTl.to(core, { opacity: 0.88, scale: 0.96, duration: 0.47, ease: 'power1.out' }, 0.53);
          if (connectorGlow) {
            bulbTl.to(connectorGlow, { opacity: 0.42, duration: 0.47, ease: 'power1.out' }, 0.53);
          }
        });
      });

      const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        cancelAnimationFrame(rafId);
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [geometry] },
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    document.body.classList.toggle('modal-open', Boolean(selected));

    if (selected) {
      if (!dialog.open) {
        window.__lenis?.stop();
        dialog.showModal();
      }
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTop = 0;
      }
      const bars = scrollBodyRef.current?.querySelectorAll<HTMLElement>('[data-bar-target]');
      if (bars?.length) {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
          bars.forEach((bar) => {
            bar.style.width = `${bar.dataset.barTarget}%`;
          });
        } else {
          gsap.fromTo(
            bars,
            { width: '0%' },
            {
              width: (_i, el: HTMLElement) => `${el.dataset.barTarget ?? 0}%`,
              duration: 0.75,
              ease: 'power3.out',
              stagger: 0.06,
              delay: 0.08,
            },
          );
        }
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selected]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      document.body.classList.remove('modal-open');
      setSelected(null);
      window.__lenis?.start();
    };
    dialog.addEventListener('close', handleClose);

    // Progressive fallback for browsers without native dialog closedby="any" (e.g. Safari)
    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback?.();
      document.body.classList.remove('modal-open');
      window.__lenis?.start();
    };
  }, []);

  const closeDialog = () => {
    dialogRef.current?.close();
  };

  return (
    <div ref={sectionRef} id="experience" className="pt-12 md:pt-20 border-t border-white/10">
      <div className="relative mb-12 md:mb-16">
        <SectionWatermark index="02" word="career" />
        <div className="relative z-10">
          <h3 className="font-display text-[clamp(2.5rem,7vw,6.5rem)] font-semibold tracking-[-0.045em] leading-[0.95] text-light">
            <span className="experience-word inline-block overflow-hidden align-top">
              <span className="block">Work</span>
            </span>{' '}
            <span className="experience-word inline-block overflow-hidden align-top">
              <span className="serif-accent block normal-case tracking-[-0.05em] text-accent">experience.</span>
            </span>
          </h3>
          <p className="mt-4 max-w-2xl font-sans text-sm sm:text-base text-gray-soft">
            8+ years across banking and enterprise platforms. Click any role to inspect full responsibilities, metrics, and architecture.
          </p>
        </div>
      </div>

      <div ref={timelineRef} className="relative mx-auto max-w-6xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[11.5px] sm:left-[13.5px] w-px bg-white/15 md:hidden"
          style={
            geometry
              ? {
                  top: `${geometry.nodeYs[0]}px`,
                  height: `${Math.max(0, geometry.nodeYs[geometry.nodeYs.length - 1] - geometry.nodeYs[0])}px`,
                }
              : { top: '36px', bottom: '32px' }
          }
        />
        {geometry && (
          <>
            <div
              ref={mobileGlowRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-[11px] sm:left-[13px] w-[2px] origin-top rounded-full md:hidden"
              style={{
                top: `${geometry.nodeYs[0]}px`,
                height: `${Math.max(0, geometry.nodeYs[geometry.nodeYs.length - 1] - geometry.nodeYs[0])}px`,
                background: 'linear-gradient(180deg, #FFE0B2 0%, #FF4D2E 50%, #FF7A5C 100%)',
                boxShadow: '0 0 10px rgba(255, 77, 46, 0.55)',
              }}
            />
            <span
              ref={mobileSparkRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-[12px] sm:left-[14px] -mt-[4px] h-2 w-2 rounded-full opacity-0 md:hidden will-change-transform"
              style={{
                top: `${geometry.nodeYs[0]}px`,
                background: 'radial-gradient(circle, #FFFDF7 0%, #FFD9A0 42%, #FF4D2E 100%)',
                boxShadow: '0 0 12px 2px rgba(255, 77, 46, 0.85)',
              }}
            />
          </>
        )}
        {geometry && (
          <svg
            ref={svgRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-[88px] top-0 hidden w-[40px] overflow-visible md:block"
            style={{ height: `${geometry.height}px` }}
            viewBox={`0 0 40 ${geometry.height}`}
          >
            <defs>
              <linearGradient
                id={threadGradientId}
                gradientUnits="userSpaceOnUse"
                x1="20"
                y1={geometry.nodeYs[0]}
                x2="20"
                y2={geometry.nodeYs[geometry.nodeYs.length - 1]}
              >
                <stop offset="0%" stopColor="#FFE0B2" />
                <stop offset="45%" stopColor="#FF4D2E" />
                <stop offset="100%" stopColor="#FF8A65" />
              </linearGradient>
              <radialGradient id={sparkGradientId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF7" stopOpacity="1" />
                <stop offset="28%" stopColor="#FFD9A0" stopOpacity="0.88" />
                <stop offset="60%" stopColor="#FF4D2E" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FF4D2E" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              ref={basePathRef}
              d={geometry.pathD}
              fill="none"
              stroke="rgba(243, 238, 229, 0.24)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              ref={glowAuraPathRef}
              d={geometry.pathD}
              fill="none"
              stroke="rgba(255, 77, 46, 0.28)"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              ref={glowPathRef}
              d={geometry.pathD}
              fill="none"
              stroke={`url(#${threadGradientId})`}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <g ref={sparkGroupRef} style={{ opacity: 0 }}>
              <circle r="11" fill={`url(#${sparkGradientId})`} />
              <circle r="4.5" fill="#FF7A5C" opacity="0.65" />
              <circle r="2.2" fill="#FFFDF7" />
            </g>
          </svg>
        )}

        <div data-spotlight-group className="flex flex-col gap-7 md:gap-10">
          {WORK_EXPERIENCE.map((item, idx) => {
            const num = String(idx + 1).padStart(2, '0');
            return (
              <article
                key={item.id}
                className="cred-row reveal-hide relative grid grid-cols-[24px_1fr] gap-x-3 sm:grid-cols-[28px_1fr] sm:gap-x-4 md:grid-cols-[88px_40px_1fr] md:gap-x-0 items-start"
              >
                <div className="hidden md:flex flex-col items-end pr-3 pt-6 text-right">
                  <span className="font-mono text-xs text-accent tracking-widest">{num}</span>
                  <span className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-warm-light whitespace-nowrap">
                    {item.yearBadge}
                  </span>
                </div>

                <div className="pt-7 justify-self-center">
                  <div
                    ref={(el) => {
                      bulbAnchorRefs.current[idx] = el;
                    }}
                    className="timeline-node relative h-[15px] w-[15px]"
                  >
                    <span className="timeline-dot relative z-10 block h-[15px] w-[15px] rounded-full border-2 border-ink bg-[#38332D] ring-1 ring-white/20 overflow-hidden">
                      <span
                        aria-hidden="true"
                        className="timeline-bulb-core absolute inset-0 rounded-full opacity-90"
                        style={{
                          background:
                            'radial-gradient(circle at 42% 38%, #FFFDF7 0%, #FFD9A0 38%, #FF6A3D 76%, #FF4D2E 100%)',
                        }}
                      />
                    </span>
                    <span
                      aria-hidden="true"
                      className="timeline-connector absolute left-full top-[7px] hidden h-px w-[33px] origin-left bg-white/25 md:block"
                    />
                    <span
                      aria-hidden="true"
                      className="timeline-connector-glow pointer-events-none absolute left-full top-[7px] hidden h-px w-[33px] origin-left opacity-45 md:block"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(255, 122, 92, 0.95) 0%, rgba(255, 77, 46, 0.12) 100%)',
                      }}
                    />
                  </div>
                </div>

                <div className="timeline-content min-w-0 md:pl-5">
                  <div className="spotlight-card group relative overflow-hidden rounded-[1.5rem] md:rounded-[2rem] border border-white/[0.08] bg-surface-card/85 p-5 sm:p-7 md:p-8 text-left transition-all duration-300 hover:border-accent/40 hover:bg-surface-float/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_24px_60px_-34px_rgba(0,0,0,0.9)]">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-4">
                      <div className="min-w-0 flex-1">
                        <CompanyWordmark entry={item} />
                        <span className="block font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                          <span className="md:hidden text-warm-light">{num} · </span>
                          {item.company}
                          <span className="text-warm-light"> · {item.period}</span>
                        </span>
                        <h4 className="mt-2 font-display text-[clamp(1.45rem,2.8vw,2.45rem)] font-semibold tracking-[-0.035em] leading-[1.06] text-cream group-hover:text-white transition-colors">
                          {item.role}
                        </h4>
                        <p className="mt-1.5 font-mono text-xs text-gray-soft">{item.location}</p>
                      </div>

                      <button
                        type="button"
                        data-cursor="view"
                        onClick={() => setSelected(item)}
                        aria-label={`View full details for ${item.role} at ${item.company}`}
                        className="inline-flex shrink-0 self-start items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-accent transition-transform duration-300 group-hover:translate-x-1 cursor-pointer after:content-[''] after:absolute after:inset-0 after:rounded-[1.5rem] md:after:rounded-[2rem]"
                      >
                        <span>View full details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="mt-4 border-t border-white/10 pt-4 font-sans text-sm sm:text-[15px] leading-relaxed text-light/85">
                      {item.coreSummary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.coreHighlights.map((highlight) => (
                        <span
                          key={highlight}
                          className="rounded-full border border-white/10 bg-surface px-2.5 py-1 font-mono text-[11px] text-cream/90"
                        >
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="mx-auto mt-14 md:mt-20 max-w-6xl">
        <p className="mb-5 font-mono text-xs uppercase tracking-[0.24em] text-warm-light">
          Leadership, Recognition &amp; Education
        </p>
        <div data-spotlight-group className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {MILESTONES.map((item) => (
            <article
              key={item.id}
              className="spotlight-card group relative overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-surface-card/75 p-6 sm:p-7 text-left transition-all duration-300 hover:border-accent/40 hover:bg-surface-float/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_24px_60px_-34px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-start gap-3.5">
                <MilestoneIcon category={item.category} />
                <div className="min-w-0 flex-1">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                    {item.category}
                    <span className="text-warm-light"> · {item.period}</span>
                  </span>
                  <h4 className="mt-2 font-display text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-cream">
                    {item.role}
                  </h4>
                  <p className="mt-1 font-mono text-xs text-gray-soft">
                    {item.company} · {item.location}
                  </p>
                </div>
              </div>
              <p className="mt-4 border-t border-white/10 pt-4 font-sans text-sm leading-relaxed text-light/80">
                {item.coreSummary}
              </p>
              <button
                type="button"
                data-cursor="view"
                onClick={() => setSelected(item)}
                aria-label={`View full details for ${item.role}`}
                className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-accent cursor-pointer after:content-[''] after:absolute after:inset-0 after:rounded-[1.75rem]"
              >
                <span>View full details</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="work-dialog-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        className="work-dialog m-auto w-[calc(100vw-1.5rem)] max-w-3xl max-h-[88dvh] overflow-hidden rounded-[1.5rem] sm:rounded-[1.75rem] border border-white/15 bg-surface text-light p-0 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.95)]"
      >
        {selected && (
          <div data-lenis-prevent className="flex flex-col max-h-[calc(88dvh-2px)] overflow-hidden">
            <div className="shrink-0 flex items-start justify-between gap-4 border-b border-white/10 bg-surface px-5 py-4 sm:px-8 sm:py-5">
              <div className="min-w-0 group">
                {selected.logo ? (
                  <CompanyWordmark entry={selected} />
                ) : (
                  <div className="mb-3">
                    <MilestoneIcon category={selected.category} />
                  </div>
                )}
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                  {selected.category} <span className="text-warm-light">· {selected.period}</span>
                </p>
                <h1
                  id="work-dialog-title"
                  className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-cream leading-tight"
                >
                  {selected.role}
                </h1>
                <p className="mt-1 font-mono text-xs text-gray-soft">
                  {selected.company} · {selected.location}
                </p>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  autoFocus
                  aria-label="Close experience details"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-elevated-dark text-cream hover:border-accent hover:text-accent transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            <div
              ref={scrollBodyRef}
              data-lenis-prevent
              className="work-dialog-scroll flex-auto min-h-0 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-7 space-y-6 sm:space-y-7"
            >
              {selected.metrics.length > 0 && (
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-3">
                  {selected.metrics.map((metric) => (
                    <div
                      key={`${metric.value}-${metric.label}`}
                      className="rounded-2xl border border-white/[0.07] bg-surface-card p-3.5 sm:p-4"
                    >
                      <p className="font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] text-cream">
                        {metric.value}
                      </p>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-warm-light leading-snug">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {selected.comparisons && selected.comparisons.length > 0 && (
                <div>
                  <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-warm-light mb-3.5">
                    Before &rarr; After Benchmarks
                  </h2>
                  <div className="space-y-3">
                    {selected.comparisons.map((comp) => (
                      <div
                        key={comp.label}
                        className="rounded-2xl border border-white/[0.07] bg-surface-card p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                          <div className="min-w-0">
                            <p className="font-display text-sm sm:text-[15px] font-semibold text-cream leading-tight">
                              {comp.label}
                            </p>
                            {comp.detail && (
                              <p className="mt-0.5 font-mono text-[11px] text-warm-light">
                                {comp.detail}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 rounded-full border border-accent/35 bg-accent/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
                            {comp.delta}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          <div className="grid grid-cols-[54px_1fr_auto] items-center gap-2.5">
                            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-warm-light">
                              Before
                            </span>
                            <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                              <div
                                data-bar-target={comp.beforePct}
                                className="h-full rounded-full bg-warm-light/45"
                                style={{ width: `${comp.beforePct}%` }}
                              />
                            </div>
                            <span className="font-mono text-xs text-warm-light tabular-nums min-w-[4.75rem] text-right">
                              {comp.beforeLabel}
                            </span>
                          </div>

                          <div className="grid grid-cols-[54px_1fr_auto] items-center gap-2.5">
                            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                              After
                            </span>
                            <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                              <div
                                data-bar-target={comp.afterPct}
                                className="h-full rounded-full bg-gradient-to-r from-accent-deep via-accent to-accent-light shadow-[0_0_12px_rgba(255,77,46,0.35)]"
                                style={{ width: `${comp.afterPct}%` }}
                              />
                            </div>
                            <span className="font-mono text-xs font-semibold text-cream tabular-nums min-w-[4.75rem] text-right">
                              {comp.afterLabel}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-warm-light mb-4">
                  Key Responsibilities &amp; Impact
                </h2>
                <ul className="divide-y divide-white/[0.06] border-t border-b border-white/[0.06]">
                  {selected.bullets.map((bullet, idx) => (
                    <li key={idx} className="py-3.5 flex items-baseline gap-3">
                      <span aria-hidden="true" className="text-accent text-[9px] shrink-0">
                        ◆
                      </span>
                      <span className="font-sans text-sm sm:text-[15px] leading-relaxed text-light/90">
                        {bullet}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-warm-light mb-3">
                  Technologies &amp; Practices
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {selected.tech.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/[0.08] bg-surface-mid px-3 py-1 font-mono text-xs text-cream"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-surface-mid px-5 py-4 sm:px-8">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <Link
                  href="/resume"
                  onClick={closeDialog}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 font-mono text-[11px] sm:text-xs uppercase tracking-wider text-cream hover:border-white/40 transition-colors no-underline"
                >
                  <span>Full CV</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </div>
              <button
                type="button"
                onClick={closeDialog}
                className="font-mono text-xs uppercase tracking-widest text-warm-light hover:text-cream transition-colors cursor-pointer py-1.5 px-2"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
