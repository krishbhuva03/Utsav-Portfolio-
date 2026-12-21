'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { usePathname } from 'next/navigation';
import { useReducedMotion } from '@/lib/useReducedMotion';

export default function CustomCursor() {
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorOutlineRef = useRef<HTMLDivElement>(null);
  const cursorTextRef = useRef<HTMLDivElement>(null);
  const [cursorText, setCursorText] = useState<string>('');
  const [enabled, setEnabled] = useState<boolean>(false);
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const mouse = useRef({ x: 0, y: 0 });
  const delayedMouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch || reduced) return;
    setEnabled(true);
  }, [reduced]);

  useEffect(() => {
    if (!enabled) return;
    document.body.classList.add('custom-cursor-active');
    return () => {
      document.body.classList.remove('custom-cursor-active');
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    document.body.classList.remove('cursor-disabled');

    const cursorDot = cursorDotRef.current;
    const cursorOutline = cursorOutlineRef.current;
    const cursorTextEl = cursorTextRef.current;
    if (!cursorDot || !cursorOutline || !cursorTextEl) return;

    setCursorText('');
    gsap.to(cursorDot, { scale: 1, duration: 0.3 });
    gsap.to(cursorOutline, { scale: 1, backgroundColor: 'transparent', duration: 0.4 });
    gsap.to(cursorTextEl, { opacity: 0, duration: 0.2 });
  }, [pathname, enabled]);

  useEffect(() => {
    if (!enabled) return;

    const cursorDot = cursorDotRef.current;
    const cursorOutline = cursorOutlineRef.current;
    const cursorTextEl = cursorTextRef.current;
    if (!cursorDot || !cursorOutline || !cursorTextEl) return;

    gsap.set([cursorDot, cursorOutline, cursorTextEl], {
      xPercent: -50,
      yPercent: -50,
    });
    gsap.set([cursorDot, cursorOutline], { autoAlpha: 0 });
    const setDotX = gsap.quickSetter(cursorDot, 'x', 'px');
    const setDotY = gsap.quickSetter(cursorDot, 'y', 'px');
    const setOutlineX = gsap.quickSetter(cursorOutline, 'x', 'px');
    const setOutlineY = gsap.quickSetter(cursorOutline, 'y', 'px');
    const setTextX = gsap.quickSetter(cursorTextEl, 'x', 'px');
    const setTextY = gsap.quickSetter(cursorTextEl, 'y', 'px');

    let hasMoved = false;
    let ticking = false;
    let dotDirty = false;

    const tick = () => {
      const targetX = mouse.current.x;
      const targetY = mouse.current.y;

      if (dotDirty) {
        dotDirty = false;
        setDotX(targetX);
        setDotY(targetY);
      }

      const dx = targetX - delayedMouse.current.x;
      const dy = targetY - delayedMouse.current.y;
      const dt = gsap.ticker.deltaRatio(60);
      const factor = 1 - Math.pow(1 - 0.15, dt);
      delayedMouse.current.x += dx * factor;
      delayedMouse.current.y += dy * factor;
      setOutlineX(delayedMouse.current.x);
      setOutlineY(delayedMouse.current.y);
      setTextX(delayedMouse.current.x);
      setTextY(delayedMouse.current.y);

      if (Math.abs(targetX - delayedMouse.current.x) < 0.05 && Math.abs(targetY - delayedMouse.current.y) < 0.05) {
        delayedMouse.current.x = targetX;
        delayedMouse.current.y = targetY;
        setOutlineX(targetX);
        setOutlineY(targetY);
        setTextX(targetX);
        setTextY(targetY);
        gsap.ticker.remove(tick);
        ticking = false;
      }
    };

    const startTick = () => {
      if (ticking) return;
      ticking = true;
      gsap.ticker.add(tick);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      dotDirty = true;
      if (!hasMoved) {
        hasMoved = true;
        delayedMouse.current.x = e.clientX;
        delayedMouse.current.y = e.clientY;
        setDotX(e.clientX);
        setDotY(e.clientY);
        setOutlineX(e.clientX);
        setOutlineY(e.clientY);
        setTextX(e.clientX);
        setTextY(e.clientY);
        dotDirty = false;
        gsap.to([cursorDot, cursorOutline], { autoAlpha: 1, duration: 0.3 });
      }
      startTick();
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let currentHoveredEl: HTMLElement | null = null;

    const cursorLeave = () => {
      setCursorText('');
      gsap.to(cursorDot, { scale: 1, duration: 0.3 });
      gsap.to(cursorOutline, { scale: 1, backgroundColor: 'transparent', duration: 0.4 });
      gsap.to(cursorTextEl, { opacity: 0, duration: 0.2 });
    };

    const cursorEnter = (target: HTMLElement) => {
      const type = target.getAttribute('data-cursor');

      setCursorText('');

      if (type === 'view' || type === 'drag' || type === 'copy') {
        setCursorText(type.toUpperCase());
        gsap.to(cursorOutline, {
          scale: type === 'drag' ? 4 : type === 'copy' ? 3 : 2,
          backgroundColor: 'rgba(255, 77, 46,0.12)',
          duration: 0.4,
        });
        gsap.to(cursorTextEl, { opacity: 1, duration: 0.2 });
      } else {
        gsap.to(cursorOutline, { scale: 2, backgroundColor: 'rgba(255, 77, 46,0.18)', duration: 0.4 });
      }

      gsap.to(cursorDot, { scale: 0, duration: 0.3 });
    };

    const handleMouseOver = (e: MouseEvent) => {
      if (document.querySelector('dialog:modal')) {
        if (currentHoveredEl) {
          cursorLeave();
          currentHoveredEl = null;
        }
        return;
      }
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        'a, button, [data-cursor], [role="button"]'
      );
      if (target && target !== currentHoveredEl) {
        if (currentHoveredEl) cursorLeave();
        currentHoveredEl = target;
        cursorEnter(target);
      } else if (!target && currentHoveredEl) {
        cursorLeave();
        currentHoveredEl = null;
      }
    };

    const handleMouseLeavePage = () => {
      if (currentHoveredEl) {
        cursorLeave();
        currentHoveredEl = null;
      }
    };

    const checkElementUnderCursor = () => {
      if (document.querySelector('dialog:modal')) {
        if (currentHoveredEl) {
          cursorLeave();
          currentHoveredEl = null;
        }
        return;
      }
      if (mouse.current.x === 0 && mouse.current.y === 0) return;
      const elAtPoint = document.elementFromPoint(mouse.current.x, mouse.current.y) as HTMLElement | null;
      const target = elAtPoint?.closest<HTMLElement>(
        'a, button, [data-cursor], [role="button"]'
      );
      if (target !== currentHoveredEl) {
        if (currentHoveredEl) cursorLeave();
        currentHoveredEl = target || null;
        if (target) cursorEnter(target);
      }
    };

    const handleDialogClose = () => {
      if (currentHoveredEl) {
        cursorLeave();
        currentHoveredEl = null;
      }
      requestAnimationFrame(checkElementUnderCursor);
    };

    let lastScrollCheck = 0;
    let scrollSettleTimer: number | null = null;
    const scheduleCheckElementUnderCursor = () => {
      if (!hasMoved) return;
      const now = performance.now();
      if (now - lastScrollCheck >= 100) {
        lastScrollCheck = now;
        checkElementUnderCursor();
      }
      if (scrollSettleTimer !== null) window.clearTimeout(scrollSettleTimer);
      scrollSettleTimer = window.setTimeout(() => {
        scrollSettleTimer = null;
        lastScrollCheck = performance.now();
        checkElementUnderCursor();
      }, 140);
    };

    window.addEventListener('mouseover', handleMouseOver, { passive: true });
    window.addEventListener('close', handleDialogClose, true);
    document.addEventListener('mouseleave', handleMouseLeavePage);
    window.addEventListener('scroll', scheduleCheckElementUnderCursor, { passive: true });

    const lenis = window.__lenis;
    if (lenis) {
      lenis.on('scroll', scheduleCheckElementUnderCursor);
    }

    return () => {
      if (ticking) gsap.ticker.remove(tick);
      if (scrollSettleTimer !== null) window.clearTimeout(scrollSettleTimer);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('close', handleDialogClose, true);
      document.removeEventListener('mouseleave', handleMouseLeavePage);
      window.removeEventListener('scroll', scheduleCheckElementUnderCursor);
      if (lenis) {
        lenis.off('scroll', scheduleCheckElementUnderCursor);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={cursorDotRef}
        className="custom-cursor-layer pointer-events-none fixed top-0 left-0 z-[10000]"
        style={{ mixBlendMode: 'difference' }}
      >
        <div className="w-2 h-2 bg-white rounded-full" />
      </div>

      <div
        ref={cursorOutlineRef}
        className="custom-cursor-layer pointer-events-none fixed top-0 left-0 z-[10000] w-12 h-12 border-2 border-accent rounded-full"
      />

      <div
        ref={cursorTextRef}
        className="custom-cursor-layer pointer-events-none fixed top-0 left-0 z-[10001] opacity-0"
      >
        <span className="text-accent-light text-[11px] font-bold tracking-[0.15em]">
          {cursorText}
        </span>
      </div>
    </>
  );
}
