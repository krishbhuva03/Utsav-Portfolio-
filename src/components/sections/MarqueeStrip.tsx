'use client';

import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { hasFinePointer } from '@/lib/pointer';
import { useReducedMotion } from '@/lib/useReducedMotion';

const PRIMARY_ITEMS: Array<{ label: string; serif?: boolean }> = [
  { label: 'Java 21 & Spring Boot' },
  { label: 'Distributed Systems', serif: true },
  { label: 'Apache Kafka & Go gRPC' },
  { label: 'Cloud Native', serif: true },
  { label: 'AWS EKS & Azure AKS' },
  { label: 'Agentic AI & RAG', serif: true },
];

const METRIC_ITEMS: Array<{ value: string; label: string }> = [
  { value: '2M+', label: 'Daily Events' },
  { value: '+70%', label: 'Netty TPS' },
  { value: '300K+', label: 'Trade Events' },
  { value: '0', label: 'OOM Failures' },
  { value: '-40%', label: 'DB Latency' },
  { value: '3×', label: 'Release Cadence' },
  { value: '85%+', label: 'Test Coverage' },
  { value: '-50%', label: 'API Memory' },
];

export default function MarqueeStrip() {
  const hostRef = useRef<HTMLDivElement>(null);
  const track1Ref = useRef<HTMLDivElement>(null);
  const track2Ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const host = hostRef.current;
    const track1 = track1Ref.current;
    const track2 = track2Ref.current;
    if (!host || !track1 || !track2) return;

    let half1 = track1.scrollWidth / 2;
    let half2 = track2.scrollWidth / 2;

    const handleResize = () => {
      half1 = track1.scrollWidth / 2;
      half2 = track2.scrollWidth / 2;
      if (half1 > 0) x1 = ((x1 % half1) - half1) % half1;
      if (half2 > 0) x2 = ((x2 % half2) - half2) % half2;
    };
    window.addEventListener('resize', handleResize);

    const finePointer = hasFinePointer();

    let x1 = 0;
    let x2 = -half2;
    const speed1 = 0.72;
    const speed2 = 0.56;
    let pauseTarget = 1;
    let pauseFactor = 1;

    const onEnter = () => {
      pauseTarget = 0.15;
    };
    const onLeave = () => {
      pauseTarget = 1;
    };
    host.addEventListener('pointerenter', onEnter);
    host.addEventListener('pointerleave', onLeave);

    let currentVelocity = 0;
    let targetVelocity = 0;
    let currentSkew = 0;
    let inView = false;
    let ticking = false;

    const onTick = () => {
      if (!inView || document.hidden) return;
      const dt = gsap.ticker.deltaRatio(60);
      currentVelocity += (targetVelocity - currentVelocity) * (1 - Math.pow(1 - 0.08, dt));
      targetVelocity *= Math.pow(0.93, dt);
      pauseFactor += (pauseTarget - pauseFactor) * (1 - Math.pow(1 - 0.12, dt));

      x1 -= (speed1 + currentVelocity) * dt * pauseFactor;
      if (half1 > 0) {
        if (x1 <= -half1) x1 += half1;
        else if (x1 > 0) x1 -= half1;
      }

      x2 += (speed2 + currentVelocity * 0.75) * dt * pauseFactor;
      if (half2 > 0) {
        if (x2 >= 0) x2 -= half2;
        else if (x2 < -half2) x2 += half2;
      }

      const targetSkew = finePointer ? gsap.utils.clamp(-5, 5, currentVelocity * 0.32) : 0;
      currentSkew += (targetSkew - currentSkew) * (1 - Math.pow(1 - 0.1, dt));

      if (finePointer && Math.abs(currentSkew) > 0.01) {
        track1.style.transform = `translate3d(${x1}px, 0, 0) skewX(${currentSkew}deg)`;
        track2.style.transform = `translate3d(${x2}px, 0, 0) skewX(${-currentSkew * 0.6}deg)`;
      } else {
        track1.style.transform = `translate3d(${x1}px, 0, 0)`;
        track2.style.transform = `translate3d(${x2}px, 0, 0)`;
      }
    };

    const syncTicker = () => {
      const shouldRun = inView && !document.hidden;
      if (shouldRun && !ticking) {
        ticking = true;
        track1.style.willChange = 'transform';
        track2.style.willChange = 'transform';
        gsap.ticker.add(onTick);
      } else if (!shouldRun && ticking) {
        ticking = false;
        track1.style.willChange = '';
        track2.style.willChange = '';
        gsap.ticker.remove(onTick);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncTicker();
    });
    io.observe(host);
    document.addEventListener('visibilitychange', syncTicker);

    const trigger = ScrollTrigger.create({
      onUpdate: (self) => {
        if (!inView) return;
        const vel = self.getVelocity();
        const sign = vel >= 0 ? 1 : -1;
        const absV = Math.abs(vel);
        if (absV > 5) {
          targetVelocity = sign * Math.min(16, Math.pow(absV, 0.7) * 0.13);
        }
      },
    });

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', syncTicker);
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointerleave', onLeave);
      trigger.kill();
      if (ticking) gsap.ticker.remove(onTick);
      window.removeEventListener('resize', handleResize);
      track1.style.willChange = '';
      track1.style.transform = '';
      track2.style.willChange = '';
      track2.style.transform = '';
    };
  }, [reduced]);

  const renderPrimarySet = (copyKey: number) => (
    <div key={copyKey} className="inline-flex items-center shrink-0">
      {PRIMARY_ITEMS.map((item, idx) => (
        <span key={`${copyKey}-${idx}`} className="inline-flex items-center gap-6 sm:gap-9 pr-6 sm:pr-9">
          <span
            className={
              item.serif
                ? 'serif-accent text-[clamp(1.85rem,4.8vw,3.75rem)] leading-none text-accent-deep'
                : 'font-display font-semibold tracking-[-0.045em] text-[clamp(1.65rem,4.4vw,3.4rem)] leading-none text-ink'
            }
          >
            {item.label}
          </span>
          <span className="text-accent text-xs sm:text-sm" aria-hidden="true">
            ◆
          </span>
        </span>
      ))}
    </div>
  );

  const renderMetricSet = (copyKey: number) => (
    <div key={copyKey} className="inline-flex items-center shrink-0">
      {METRIC_ITEMS.map((item, idx) => (
        <span key={`${copyKey}-${idx}`} className="inline-flex items-center gap-5 sm:gap-7 pr-5 sm:pr-7">
          <span className="inline-flex items-baseline gap-2 font-mono text-xs sm:text-[13px] uppercase tracking-[0.18em]">
            <strong className="font-semibold text-ink tabular-nums">{item.value}</strong>
            <span className="text-warm">{item.label}</span>
          </span>
          <span className="text-accent text-[9px]" aria-hidden="true">
            ◆
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={hostRef}
      className="w-full relative z-20 overflow-hidden select-none border-t border-b border-border-dark bg-cream py-6 sm:py-8 md:py-10 [contain:layout_paint]"
      aria-hidden="true"
    >
      <div className="overflow-hidden">
        <div ref={track1Ref} className="inline-flex items-center whitespace-nowrap">
          {renderPrimarySet(0)}
          {renderPrimarySet(1)}
        </div>
      </div>

      <div className="my-4 sm:my-5 h-px w-full bg-border-dark/80" />

      <div className="overflow-hidden">
        <div ref={track2Ref} className="inline-flex items-center whitespace-nowrap">
          {renderMetricSet(0)}
          {renderMetricSet(1)}
          {renderMetricSet(2)}
          {renderMetricSet(3)}
        </div>
      </div>
    </div>
  );
}
