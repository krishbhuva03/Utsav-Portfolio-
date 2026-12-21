'use client';

import { useEffect } from 'react';
import { hasFinePointer } from '@/lib/pointer';

const GLOW_REACH_PX = 240;

export default function SpotlightTracker() {
  useEffect(() => {
    if (!hasFinePointer()) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const litCards = new Set<HTMLElement>();
    let rafId = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let activeGroup: HTMLElement | null = null;
    let pendingTarget: EventTarget | null = null;

    const clearLit = (keep?: Set<HTMLElement>) => {
      litCards.forEach((card) => {
        if (keep && keep.has(card)) return;
        card.style.setProperty('--spot-opacity', '0');
        litCards.delete(card);
      });
    };

    const flush = () => {
      rafId = 0;

      if (document.querySelector('dialog:modal') || document.body.classList.contains('menu-open')) {
        clearLit();
        activeGroup = null;
        return;
      }

      const targetEl = pendingTarget instanceof HTMLElement ? pendingTarget : null;
      const group = targetEl?.closest<HTMLElement>('[data-spotlight-group]') ?? null;

      if (!group) {
        clearLit();
        activeGroup = null;
        return;
      }

      activeGroup = group;
      const cards = activeGroup.querySelectorAll<HTMLElement>('.spotlight-card');
      const nextLit = new Set<HTMLElement>();

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const dx = Math.max(rect.left - pointerX, 0, pointerX - rect.right);
        const dy = Math.max(rect.top - pointerY, 0, pointerY - rect.bottom);
        const dist = Math.hypot(dx, dy);

        if (dist <= GLOW_REACH_PX) {
          const x = pointerX - rect.left;
          const y = pointerY - rect.top;
          const intensity = dist === 0 ? 1 : Math.max(0, 1 - dist / GLOW_REACH_PX);
          card.style.setProperty('--mx', `${x.toFixed(1)}px`);
          card.style.setProperty('--my', `${y.toFixed(1)}px`);
          card.style.setProperty('--spot-opacity', intensity.toFixed(3));
          nextLit.add(card);
          litCards.add(card);
        }
      });

      clearLit(nextLit);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pendingTarget = e.target;
      if (!rafId) rafId = requestAnimationFrame(flush);
    };

    const onLeave = () => {
      pendingTarget = null;
      activeGroup = null;
      clearLit();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearLit();
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, []);

  return null;
}
