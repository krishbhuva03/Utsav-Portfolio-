'use client';

import React, { useRef, startTransition, useEffect } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { TransitionRouter } from 'next-transition-router';
import { useLenis } from '@/components/providers/SmoothScrollProvider';
import Lenis from 'lenis';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function restoreScroll(target: number, lenisInst: React.RefObject<Lenis | null> | null) {
  const lenisObj = lenisInst?.current || (typeof window !== 'undefined' ? window.__lenis : null);
  document.documentElement.scrollTop = target;
  document.body.scrollTop = target;
  if (lenisObj) {
    lenisObj.scrollTo(target, { immediate: true });
    lenisObj.start();
  }
  requestAnimationFrame(() => {
    document.documentElement.scrollTop = target;
    document.body.scrollTop = target;
    if (lenisObj) lenisObj.scrollTo(target, { immediate: true });
    ScrollTrigger.refresh();
  });
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const firstLayer = useRef<HTMLDivElement | null>(null);
  const secondLayer = useRef<HTMLDivElement | null>(null);
  const lenis = useLenis() as React.RefObject<Lenis | null> | null;

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
  }, []);

  return (
    <TransitionRouter
      auto={true}
      leave={(next: () => void) => {
        if (lenis?.current) lenis.current.stop();

        if (prefersReducedMotion()) {
          next();
          return () => {};
        }

        const tl = gsap
          .timeline({ onComplete: next })
          .fromTo(
            firstLayer.current,
            { y: '100%' },
            { y: '0%', duration: 0.5, ease: 'circ.inOut' }
          )
          .fromTo(
            secondLayer.current,
            { y: '100%' },
            { y: '0%', duration: 0.5, ease: 'circ.inOut' },
            '<50%'
          );

        tl.add(() => {
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
          if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
        }, 0.5);

        return () => {
          tl.kill();
        };
      }}
      enter={(next: () => void) => {
        if (prefersReducedMotion()) {
          startTransition(next);
          const t = window.setTimeout(() => restoreScroll(0, lenis), 60);
          return () => window.clearTimeout(t);
        }

        let scrollLockActive = false;
        const runScrollLock = () => {
          if (!scrollLockActive) return;
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
          requestAnimationFrame(runScrollLock);
        };

        const tl = gsap
          .timeline({
            onComplete: () => {
              if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
              document.documentElement.scrollTop = 0;
              document.body.scrollTop = 0;
              setTimeout(() => {
                scrollLockActive = false;
                restoreScroll(0, lenis);
              }, 16);
            },
          })
          .fromTo(
            secondLayer.current,
            { y: '0%' },
            { y: '-100%', duration: 0.5, ease: 'circ.inOut' }
          )
          .fromTo(
            firstLayer.current,
            { y: '0%' },
            { y: '-100%', duration: 0.5, ease: 'circ.inOut' },
            '<50%'
          )
          .call(() => {
            requestAnimationFrame(() => {
              startTransition(next);
            });
          }, undefined, '<50%');

        tl.add(() => {
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
          if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
          scrollLockActive = true;
          requestAnimationFrame(runScrollLock);
        }, 0);

        return () => {
          scrollLockActive = false;
          tl.kill();
        };
      }}
    >
      <main id="main-content" tabIndex={-1} className="outline-none">{children}</main>

      <div
        ref={firstLayer}
        className="fixed inset-0 z-[9994] translate-y-full bg-accent pointer-events-none"
        style={{ willChange: 'transform' }}
      />
      <div
        ref={secondLayer}
        className="fixed inset-0 z-[9995] translate-y-full bg-ink pointer-events-none"
        style={{ willChange: 'transform' }}
      />
    </TransitionRouter>
  );
}
