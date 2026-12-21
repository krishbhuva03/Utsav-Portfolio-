'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useSound } from '@/components/providers/SoundProvider';
import Magnetic from '@/components/ui/Magnetic';
import { stripBasePath } from '@/lib/site';

interface SoundEqualizerProps {
  active: boolean;
  barColorClass: string;
}

const SoundEqualizer: React.FC<SoundEqualizerProps> = ({ active, barColorClass }) => {
  const bars = [
    { delay: '0ms', rest: '35%', cls: 'sound-eq-bar-1' },
    { delay: '140ms', rest: '70%', cls: 'sound-eq-bar-2' },
    { delay: '280ms', rest: '45%', cls: 'sound-eq-bar-3' },
    { delay: '90ms', rest: '60%', cls: 'sound-eq-bar-4' },
  ];

  return (
    <span aria-hidden="true" className="inline-flex items-center gap-[2.5px] h-3.5 w-4 justify-center">
      {bars.map((bar, i) => (
        <span
          key={i}
          className={`w-[2px] rounded-full transition-all duration-300 ${barColorClass} ${
            active ? `sound-eq-bar ${bar.cls}` : 'opacity-45'
          }`}
          style={{
            height: active ? '100%' : '28%',
            animationDelay: active ? bar.delay : undefined,
          }}
        />
      ))}
    </span>
  );
};

interface SoundToggleProps {
  variant?: 'nav' | 'floating' | 'menu';
}

export const SoundToggle: React.FC<SoundToggleProps> = ({ variant = 'floating' }) => {
  const { enabled, isActive, ambientEnabled, toggleSound, toggleAmbient } = useSound();
  const pathname = usePathname();
  const [preloaderReady, setPreloaderReady] = useState<boolean>(false);
  const [atTopDesktopHome, setAtTopDesktopHome] = useState<boolean>(false);

  useEffect(() => {
    if (variant !== 'floating') return;

    const markReady = () => setPreloaderReady(true);
    if (typeof window !== 'undefined' && window.__preloaderDone) {
      markReady();
    } else {
      window.addEventListener('preloaderComplete', markReady);
    }

    const cleanPath = stripBasePath(pathname || '/').replace(/\/+$/, '') || '/';
    const isHome = cleanPath === '/';
    let scrollRaf = 0;

    const computeAtTop = () => {
      scrollRaf = 0;
      const isDesktop = window.innerWidth >= 768;
      const scrollY = window.scrollY || window.pageYOffset;
      setAtTopDesktopHome(isHome && isDesktop && scrollY < 80);
    };

    const scheduleScrollCheck = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(computeAtTop);
    };

    let listeningScroll = false;
    const syncScrollListener = () => {
      const shouldListen = isHome && window.innerWidth >= 768;
      if (shouldListen && !listeningScroll) {
        listeningScroll = true;
        window.addEventListener('scroll', scheduleScrollCheck, { passive: true });
      } else if (!shouldListen && listeningScroll) {
        listeningScroll = false;
        window.removeEventListener('scroll', scheduleScrollCheck);
      }
      computeAtTop();
    };

    syncScrollListener();
    window.addEventListener('resize', syncScrollListener, { passive: true });

    return () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener('preloaderComplete', markReady);
      if (listeningScroll) window.removeEventListener('scroll', scheduleScrollCheck);
      window.removeEventListener('resize', syncScrollListener);
    };
  }, [variant, pathname]);

  if (variant === 'nav') {
    const label = isActive ? 'Sound On' : enabled ? 'Sound' : 'Muted';
    return (
      <div data-sound-toggle-wrap className="inline-block">
        <Magnetic strength={0.28}>
          <button
            type="button"
            data-sound-toggle
            aria-pressed={isActive}
            aria-label={isActive ? 'Mute interface and ambient sound' : 'Enable interface and ambient sound'}
            onClick={toggleSound}
            className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-cream/55 backdrop-blur-xl backdrop-saturate-150 px-4 py-2.5 text-[13px] font-mono uppercase tracking-[0.14em] text-charcoal shadow-[0_8px_30px_-12px_rgba(17,16,14,0.25)] hover:border-accent/40 hover:text-ink transition-colors duration-300 cursor-pointer select-none"
          >
            <SoundEqualizer
              active={isActive}
              barColorClass={isActive ? 'bg-accent' : 'bg-charcoal'}
            />
            <span>{label}</span>
          </button>
        </Magnetic>
      </div>
    );
  }

  if (variant === 'menu') {
    return (
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          data-sound-toggle
          aria-pressed={isActive}
          aria-label={isActive ? 'Mute all sounds' : 'Enable all sounds'}
          onClick={toggleSound}
          className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full border px-2.5 sm:px-3.5 py-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] transition-all duration-300 cursor-pointer whitespace-nowrap ${
            isActive
              ? 'border-accent/50 bg-accent/10 text-cream'
              : 'border-white/15 bg-elevated-dark/60 text-gray-soft hover:text-cream hover:border-white/30'
          }`}
        >
          <SoundEqualizer active={isActive} barColorClass={isActive ? 'bg-accent' : 'bg-gray-soft'} />
          <span>{isActive ? 'Sound On' : enabled ? 'Sound' : 'Sound Off'}</span>
        </button>

        <button
          type="button"
          data-sound-toggle
          aria-pressed={ambientEnabled && isActive}
          aria-label={ambientEnabled ? 'Mute ambient normal tone' : 'Enable ambient normal tone'}
          onClick={toggleAmbient}
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] transition-all duration-300 cursor-pointer whitespace-nowrap ${
            ambientEnabled && isActive
              ? 'border-white/25 bg-white/10 text-cream'
              : 'border-white/10 bg-transparent text-gray-soft hover:text-cream hover:border-white/25'
          }`}
        >
          <span
            aria-hidden="true"
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              ambientEnabled && isActive ? 'bg-accent' : 'bg-gray-soft/50'
            }`}
          />
          <span>Ambient</span>
        </button>
      </div>
    );
  }

  const shouldShow = preloaderReady && !atTopDesktopHome;

  return (
    <div
      data-sound-toggle-wrap
      className={`floating-sound-toggle fixed bottom-5 left-5 sm:bottom-6 sm:left-6 z-[9978] print:hidden transition-all duration-500 ${
        shouldShow ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <Magnetic strength={0.28}>
        <button
          type="button"
          data-sound-toggle
          tabIndex={shouldShow ? 0 : -1}
          aria-pressed={isActive}
          aria-label={isActive ? 'Mute interface and ambient sound' : 'Enable interface and ambient sound'}
          onClick={toggleSound}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-elevated-dark/90 backdrop-blur-xl px-3.5 py-2.5 text-[11px] font-mono uppercase tracking-[0.16em] text-cream shadow-[0_12px_32px_-10px_rgba(0,0,0,0.6)] hover:border-accent/60 transition-colors duration-300 cursor-pointer select-none"
        >
          <SoundEqualizer
            active={isActive && shouldShow}
            barColorClass={isActive ? 'bg-accent' : 'bg-cream'}
          />
          <span>{isActive ? 'Sound' : enabled ? 'Audio' : 'Muted'}</span>
        </button>
      </Magnetic>
    </div>
  );
};

export default SoundToggle;
