'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { hasFinePointer } from '@/lib/pointer';

export default function HeroAurora() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const amberRef = useRef<HTMLDivElement>(null);
  const roseRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const host = root?.parentElement;
    if (!root || !host) return;

    let paused = false;
    let covered = false;
    let inView = true;

    const syncPaused = () => {
      const next = covered || !inView || document.hidden;
      if (paused === next) return;
      paused = next;
      root.classList.toggle('ha-paused', paused);
    };

    const onPause = () => {
      covered = true;
      syncPaused();
    };
    const onResume = () => {
      covered = false;
      syncPaused();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncPaused();
      },
      { threshold: 0 },
    );
    io.observe(host);

    window.addEventListener('pause-ambient-geometry', onPause);
    window.addEventListener('resume-ambient-geometry', onResume);
    document.addEventListener('visibilitychange', syncPaused);

    if (reduced || !hasFinePointer()) {
      return () => {
        io.disconnect();
        window.removeEventListener('pause-ambient-geometry', onPause);
        window.removeEventListener('resume-ambient-geometry', onResume);
        document.removeEventListener('visibilitychange', syncPaused);
      };
    }

    const sun = sunRef.current;
    const amber = amberRef.current;
    const rose = roseRef.current;

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    let rect: DOMRect | null = null;
    const invalidateRect = () => { rect = null; };

    const tick = () => {
      if (paused) {
        raf = 0;
        return;
      }
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      if (sun) sun.style.transform = `translate3d(${(cx * -40).toFixed(2)}px, ${(cy * -24).toFixed(2)}px, 0)`;
      if (amber) amber.style.transform = `translate3d(${(cx * 60).toFixed(2)}px, ${(cy * 30).toFixed(2)}px, 0)`;
      if (rose) rose.style.transform = `translate3d(${(cx * 80).toFixed(2)}px, ${(cy * 40).toFixed(2)}px, 0)`;
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: MouseEvent) => {
      if (paused) return;
      if (!rect) rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      tx = (e.clientX - rect.left) / rect.width - 0.5;
      ty = (e.clientY - rect.top) / rect.height - 0.5;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    host.addEventListener('mouseenter', invalidateRect, { passive: true });
    host.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('resize', invalidateRect, { passive: true });
    window.addEventListener('scroll', invalidateRect, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('pause-ambient-geometry', onPause);
      window.removeEventListener('resume-ambient-geometry', onResume);
      document.removeEventListener('visibilitychange', syncPaused);
      host.removeEventListener('mouseenter', invalidateRect);
      host.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', invalidateRect);
      window.removeEventListener('scroll', invalidateRect);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div ref={rootRef} aria-hidden="true" className="hero-aurora absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <div ref={sunRef} className="ha-blob ha-sun" />
      <div ref={amberRef} className="ha-blob ha-amber" />
      <div ref={roseRef} className="ha-blob ha-rose" />
      <div className="ha-grid" />
      <div className="ha-grain film-grain-static" />
    </div>
  );
}
