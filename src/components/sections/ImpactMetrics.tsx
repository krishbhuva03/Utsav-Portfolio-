'use client';

import React, { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { useReducedMotion } from '@/lib/useReducedMotion';

interface KpiItem {
  index: string;
  prefix?: string;
  target: number;
  suffix?: string;
  animateCount?: boolean;
  label: string;
  meta: string;
}

const KPIS: KpiItem[] = [
  {
    index: '01',
    target: 8,
    suffix: '+',
    animateCount: true,
    label: 'Years in Production',
    meta: 'Banking & enterprise Java',
  },
  {
    index: '02',
    target: 2,
    suffix: 'M+',
    animateCount: true,
    label: 'Daily Market Events',
    meta: 'FactSet microservices',
  },
  {
    index: '03',
    prefix: '+',
    target: 70,
    suffix: '%',
    animateCount: true,
    label: 'Throughput Gain',
    meta: '70 → 120 TPS on Netty',
  },
  {
    index: '04',
    target: 0,
    animateCount: false,
    label: 'Recurring OOMs',
    meta: 'Eliminated via JVM tuning',
  },
];

export default function ImpactMetrics() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !rootRef.current) return;

      const items = gsap.utils.toArray<HTMLElement>('.kpi-item', rootRef.current);
      if (!items.length) return;

      gsap.fromTo(
        items,
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top 88%',
            once: true,
          },
        },
      );

      const counters = rootRef.current.querySelectorAll<HTMLElement>('[data-kpi-target]');
      counters.forEach((el, idx) => {
        const target = Number(el.dataset.kpiTarget ?? 0);
        if (!Number.isFinite(target) || el.dataset.kpiAnimate !== 'true') return;

        const state = { value: 0 };
        el.textContent = '0';
        gsap.to(state, {
          value: target,
          duration: 1.25,
          delay: idx * 0.08,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = String(Math.round(state.value));
          },
          onComplete: () => {
            el.textContent = String(target);
          },
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      });
    },
    { scope: rootRef, dependencies: [reduced] },
  );

  return (
    <div
      ref={rootRef}
      aria-label="Key career metrics"
      className="border-t border-white/10 pt-10 pb-12 md:pt-14 md:pb-16"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-6 lg:gap-x-0 lg:divide-x lg:divide-white/[0.08]">
        {KPIS.map((kpi) => (
          <div
            key={kpi.index}
            className="kpi-item flex flex-col lg:px-8 lg:first:pl-0 lg:last:pr-0"
          >
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-warm-light">
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent" />
              <span className="tabular-nums">{kpi.index}</span>
            </div>

            <p
              className="font-display font-semibold tracking-[-0.05em] leading-[0.95] tabular-nums text-cream"
              style={{ fontSize: 'var(--text-stat)' }}
            >
              {kpi.prefix && (
                <span className="text-accent">{kpi.prefix}</span>
              )}
              <span
                data-kpi-target={kpi.target}
                data-kpi-animate={kpi.animateCount ? 'true' : 'false'}
              >
                {kpi.target}
              </span>
              {kpi.suffix && (
                <span className="text-accent">{kpi.suffix}</span>
              )}
            </p>

            <p className="mt-3 font-sans text-sm sm:text-[15px] font-medium text-light/90 leading-snug">
              {kpi.label}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-warm-light leading-snug">
              {kpi.meta}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
