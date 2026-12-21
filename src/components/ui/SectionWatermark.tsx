'use client';

import React, { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { useReducedMotion } from '@/lib/useReducedMotion';

interface SectionWatermarkProps {
  /** Large outlined index numeral (e.g. "01", "02"). */
  index: string;
  /** Subtle italic word layered beside the numeral. */
  word?: string;
  className?: string;
}

export default function SectionWatermark({
  index,
  word,
  className = '',
}: SectionWatermarkProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !rootRef.current) return;
      gsap.fromTo(
        rootRef.current,
        { y: -26 },
        {
          y: 34,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: rootRef.current.parentElement ?? rootRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.4,
          },
        },
      );
    },
    { scope: rootRef, dependencies: [reduced] },
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`pointer-events-none select-none absolute -top-4 sm:-top-8 md:-top-12 right-0 z-0 flex items-baseline gap-3 sm:gap-5 md:will-change-transform ${className}`}
    >
      {word && (
        <span className="hidden md:inline-block serif-accent text-[clamp(2.25rem,5vw,4.5rem)] leading-none tracking-[-0.04em] text-cream/[0.045]">
          {word}
        </span>
      )}
      <span
        className="font-display font-semibold tabular-nums leading-[0.8] tracking-[-0.06em] text-[clamp(5.5rem,17vw,14rem)]"
        style={{
          color: 'transparent',
          WebkitTextStroke: '1px rgba(243, 238, 229, 0.11)',
        }}
      >
        {index}
      </span>
    </div>
  );
}
