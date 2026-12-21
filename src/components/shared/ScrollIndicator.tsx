'use client';

import React, { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';

const HOME_SECTIONS = [
  { id: 'about', num: '01', label: 'About' },
  { id: 'experience', num: '02', label: 'Work' },
  { id: 'services', num: '03', label: 'Expertise' },
  { id: 'tech-stack', num: '04', label: 'Stack' },
  { id: 'contact', num: '05', label: 'Contact' },
] as const;

interface ScrollIndicatorProps {
  /** Show the desktop active-section pill beside the floating menu button. */
  showSectionPill?: boolean;
  /** Temporarily hide both elements during route transitions. */
  hidden?: boolean;
  /** Called when the active-section pill is clicked (e.g. opens the menu). */
  onPillClick?: () => void;
}

export default function ScrollIndicator({
  showSectionPill = false,
  hidden = false,
  onPillClick,
}: ScrollIndicatorProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [pillVisible, setPillVisible] = useState<boolean>(false);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const setScaleX = gsap.quickSetter(rail, 'scaleX');
    setScaleX(0);

    let activeIdx = 0;
    let visible = false;
    let rafId = 0;

    const computeActive = () => {
      rafId = 0;
      if (!showSectionPill) return;
      const triggerY = window.innerHeight * 0.38;
      let nextIdx = 0;

      for (let i = 0; i < HOME_SECTIONS.length; i++) {
        const el = document.getElementById(HOME_SECTIONS[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) nextIdx = i;
      }

      if (nextIdx !== activeIdx) {
        activeIdx = nextIdx;
        setActiveIndex(nextIdx);
      }

      const aboutWrapper = document.getElementById('about-section-wrapper');
      const nextVisible = aboutWrapper
        ? aboutWrapper.getBoundingClientRect().top <= 0
        : window.scrollY > 120;

      if (nextVisible !== visible) {
        visible = nextVisible;
        setPillVisible(nextVisible);
      }
    };

    const scheduleSectionCheck = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(computeActive);
    };

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        setScaleX(self.progress);
        scheduleSectionCheck();
      },
      onRefresh: (self) => {
        setScaleX(self.progress);
        computeActive();
      },
    });

    computeActive();
    window.addEventListener('resize', scheduleSectionCheck, { passive: true });

    return () => {
      trigger.kill();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleSectionCheck);
    };
  }, [showSectionPill]);

  const current = HOME_SECTIONS[activeIndex] ?? HOME_SECTIONS[0];
  const isPillShown = showSectionPill && pillVisible && !hidden;

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed top-0 left-0 right-0 h-[2px] z-[9985] pointer-events-none print:hidden transition-opacity duration-300 ${
          hidden ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          ref={railRef}
          className="scroll-progress-bar h-full w-full origin-left bg-accent shadow-[0_0_8px_rgba(255,77,46,0.55)]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {showSectionPill && (
        <button
          type="button"
          onClick={onPillClick}
          tabIndex={isPillShown ? 0 : -1}
          aria-label={`Current section: ${current.label}. Open navigation menu`}
          className={`section-indicator-pill hidden md:inline-flex fixed top-8 right-[6rem] h-11 items-center gap-2.5 px-4 rounded-full border border-white/15 bg-elevated-dark/85 backdrop-blur-xl text-xs font-mono uppercase tracking-[0.16em] text-cream shadow-[0_12px_32px_-10px_rgba(0,0,0,0.6)] hover:border-accent/60 transition-all duration-300 z-[9981] cursor-pointer select-none print:hidden ${
            isPillShown
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : 'opacity-0 -translate-y-2 scale-95 pointer-events-none'
          }`}
        >
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
          <span className="text-accent tabular-nums">{current.num}</span>
          <span aria-hidden="true" className="text-white/25">
            /
          </span>
          <span className="inline-block min-w-[5.25rem] text-left transition-opacity duration-200">
            {current.label}
          </span>
        </button>
      )}
    </>
  );
}
