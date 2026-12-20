'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ClickVariant, HoverVariant, soundEngine } from '@/lib/sound';
import { safeLocalStorage } from '@/utils/storage';

const SOUND_STORAGE_KEY = 'utsav-portfolio-sound';
const AMBIENT_STORAGE_KEY = 'utsav-portfolio-ambient';

interface SoundContextValue {
  enabled: boolean;
  unlocked: boolean;
  isActive: boolean;
  ambientEnabled: boolean;
  toggleSound: () => void;
  toggleAmbient: () => void;
  playHover: (variant?: HoverVariant) => void;
  playClick: (variant?: ClickVariant) => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-cursor], [data-sound]';

function isElementDisabled(el: HTMLElement): boolean {
  return (
    el.hasAttribute('disabled') ||
    el.getAttribute('aria-disabled') === 'true' ||
    el.getAttribute('data-sound') === 'none'
  );
}

function getHoverVariant(el: HTMLElement): HoverVariant {
  if (
    el.getAttribute('data-sound') === 'cta' ||
    el.hasAttribute('data-cursor') ||
    el.tagName === 'BUTTON' ||
    el.getAttribute('role') === 'button'
  ) {
    return 'button';
  }
  return 'nav';
}

function getClickVariant(el: HTMLElement): ClickVariant {
  const explicit = el.getAttribute('data-sound');
  if (explicit === 'cta' || el.hasAttribute('data-cursor')) return 'cta';
  if (explicit === 'pill' || el.closest('[role="group"]')) return 'pill';
  return 'soft';
}

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState<boolean>(true);
  const [ambientEnabled, setAmbientEnabled] = useState<boolean>(true);
  const [unlocked, setUnlocked] = useState<boolean>(false);

  const enabledRef = useRef(enabled);
  const ambientEnabledRef = useRef(ambientEnabled);
  const currentHoverRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    ambientEnabledRef.current = ambientEnabled;
  }, [ambientEnabled]);

  useEffect(() => {
    const storedSound = safeLocalStorage.getItem(SOUND_STORAGE_KEY);
    const storedAmbient = safeLocalStorage.getItem(AMBIENT_STORAGE_KEY);

    const initialEnabled = storedSound !== 'off';
    const initialAmbient = storedAmbient !== 'off';

    enabledRef.current = initialEnabled;
    ambientEnabledRef.current = initialAmbient;
    setEnabled(initialEnabled);
    setAmbientEnabled(initialAmbient);

    soundEngine.setEnabled(initialEnabled);
    soundEngine.setAmbientEnabled(initialAmbient);

    if (soundEngine.isRunning()) {
      setUnlocked(true);
    }

    // If the user has already interacted on this tab/origin, start audio immediately on mount
    const hasActivation =
      typeof navigator !== 'undefined' &&
      Boolean((navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }).userActivation?.hasBeenActive);
    if (initialEnabled && hasActivation && !soundEngine.isRunning()) {
      void soundEngine.unlock().then((ok) => {
        if (ok) setUnlocked(true);
      });
    }
  }, []);

  useEffect(() => {
    const syncFocusState = () => {
      const active = !document.hidden && document.hasFocus();
      if (!active) {
        currentHoverRef.current = null;
      }
      soundEngine.setPageActive(active);
    };

    const handleBlurOrHide = () => {
      currentHoverRef.current = null;
      soundEngine.setPageActive(false);
    };

    syncFocusState();
    document.addEventListener('visibilitychange', syncFocusState);
    window.addEventListener('focus', syncFocusState);
    window.addEventListener('pageshow', syncFocusState);
    window.addEventListener('blur', handleBlurOrHide);
    window.addEventListener('pagehide', handleBlurOrHide);

    return () => {
      document.removeEventListener('visibilitychange', syncFocusState);
      window.removeEventListener('focus', syncFocusState);
      window.removeEventListener('pageshow', syncFocusState);
      window.removeEventListener('blur', handleBlurOrHide);
      window.removeEventListener('pagehide', handleBlurOrHide);
    };
  }, []);

  useEffect(() => {
    const isFineHoverDevice = () =>
      window.matchMedia('(hover: hover)').matches && !window.matchMedia('(pointer: coarse)').matches;

    const unlockFromGesture = async (): Promise<boolean> => {
      soundEngine.setPageActive(!document.hidden && document.hasFocus());
      if (soundEngine.isRunning()) {
        setUnlocked(true);
        return true;
      }
      if (soundEngine.isUnlocked()) {
        const resumed = await soundEngine.resumeIfNeeded();
        setUnlocked(true);
        return resumed;
      }
      const ok = await soundEngine.unlock();
      if (ok) setUnlocked(true);
      return ok;
    };

    const handleMouseOver = (e: MouseEvent) => {
      if (!isFineHoverDevice() || !enabledRef.current || !soundEngine.isRunning()) return;
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(INTERACTIVE_SELECTOR);
      if (!target || target === currentHoverRef.current) return;
      if (isElementDisabled(target)) return;

      currentHoverRef.current = target;
      soundEngine.playHover(getHoverVariant(target));
    };

    const handleMouseOut = (e: MouseEvent) => {
      const current = currentHoverRef.current;
      if (!current) return;
      const related = e.relatedTarget as Node | null;
      if (!related || !current.contains(related)) {
        currentHoverRef.current = null;
      }
    };

    const handleMouseLeaveDoc = () => {
      currentHoverRef.current = null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const rawTarget = e.target as HTMLElement | null;
      if (!rawTarget) return;
      if (rawTarget.closest('[data-sound-toggle], [data-sound-toggle-wrap]')) return;

      const interactive = rawTarget.closest<HTMLElement>(INTERACTIVE_SELECTOR);
      const variant = interactive && !isElementDisabled(interactive) ? getClickVariant(interactive) : null;

      if (!enabledRef.current) return;

      if (!soundEngine.isRunning()) {
        void unlockFromGesture().then((ok) => {
          if (ok && variant && enabledRef.current) {
            soundEngine.playClick(variant);
          }
        });
        return;
      }

      if (variant) {
        soundEngine.playClick(variant);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const rawTarget = e.target as HTMLElement | null;
      if (!rawTarget) return;
      if (rawTarget.closest('[data-sound-toggle], [data-sound-toggle-wrap]')) return;
      if (!enabledRef.current) return;

      if (!soundEngine.isRunning()) {
        void unlockFromGesture();
        return;
      }

      if (e.key === 'Enter' || e.key === ' ') {
        const isInput =
          rawTarget.tagName === 'INPUT' ||
          rawTarget.tagName === 'TEXTAREA' ||
          rawTarget.isContentEditable;
        if (isInput) return;

        const interactive = rawTarget.closest<HTMLElement>(INTERACTIVE_SELECTOR);
        if (interactive && !isElementDisabled(interactive)) {
          soundEngine.playClick(getClickVariant(interactive));
        }
      }
    };

    const handleUnlockFallback = (e: Event) => {
      const rawTarget = e.target as HTMLElement | null;
      if (rawTarget?.closest('[data-sound-toggle], [data-sound-toggle-wrap]')) return;
      if (!enabledRef.current || soundEngine.isRunning()) return;
      void unlockFromGesture();
    };

    window.addEventListener('mouseover', handleMouseOver, { passive: true });
    window.addEventListener('mouseout', handleMouseOut, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeaveDoc);
    window.addEventListener('pointerdown', handlePointerDown, { capture: true, passive: true });
    window.addEventListener('click', handleUnlockFallback, { capture: true, passive: true });
    window.addEventListener('touchend', handleUnlockFallback, { capture: true, passive: true });
    window.addEventListener('keydown', handleKeyDown, { capture: true, passive: true });

    return () => {
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('mouseleave', handleMouseLeaveDoc);
      window.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      window.removeEventListener('click', handleUnlockFallback, { capture: true });
      window.removeEventListener('touchend', handleUnlockFallback, { capture: true });
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, []);

  const toggleSound = useCallback(() => {
    const currentlyUnlocked = soundEngine.isUnlocked();

    if (!currentlyUnlocked) {
      if (!enabledRef.current) {
        safeLocalStorage.setItem(SOUND_STORAGE_KEY, 'on');
        enabledRef.current = true;
        setEnabled(true);
        soundEngine.setEnabled(true);
        void soundEngine.unlock().then((ok) => {
          setUnlocked(ok);
          if (ok) soundEngine.playToggle(true);
        });
        return;
      }

      // If sound was still waiting on unlock and user tapped the toggle button while audio
      // was running from an earlier interaction or if user wants to mute, check running state:
      if (soundEngine.isRunning()) {
        enabledRef.current = false;
        setEnabled(false);
        safeLocalStorage.setItem(SOUND_STORAGE_KEY, 'off');
        soundEngine.setEnabled(false);
        return;
      }

      safeLocalStorage.setItem(SOUND_STORAGE_KEY, 'on');
      enabledRef.current = true;
      setEnabled(true);
      soundEngine.setEnabled(true);
      void soundEngine.unlock().then((ok) => {
        setUnlocked(ok);
        if (ok) {
          soundEngine.playToggle(true);
        }
      });
      return;
    }

    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    safeLocalStorage.setItem(SOUND_STORAGE_KEY, next ? 'on' : 'off');
    soundEngine.setEnabled(next, { playCue: true });
  }, []);

  const toggleAmbient = useCallback(() => {
    const next = !ambientEnabledRef.current;
    ambientEnabledRef.current = next;
    setAmbientEnabled(next);
    safeLocalStorage.setItem(AMBIENT_STORAGE_KEY, next ? 'on' : 'off');
    soundEngine.setAmbientEnabled(next);

    if (!soundEngine.isUnlocked()) {
      safeLocalStorage.setItem(SOUND_STORAGE_KEY, 'on');
      enabledRef.current = true;
      setEnabled(true);
      soundEngine.setEnabled(true);
      void soundEngine.unlock().then((ok) => {
        setUnlocked(ok);
        if (ok) soundEngine.playClick('pill');
      });
    } else if (enabledRef.current) {
      void soundEngine.resumeIfNeeded().then((running) => {
        if (running) soundEngine.playClick('pill');
      });
    }
  }, []);

  const playHover = useCallback((v?: HoverVariant) => soundEngine.playHover(v), []);
  const playClick = useCallback((v?: ClickVariant) => soundEngine.playClick(v), []);

  const value = useMemo<SoundContextValue>(
    () => ({
      enabled,
      unlocked,
      isActive: enabled && unlocked,
      ambientEnabled,
      toggleSound,
      toggleAmbient,
      playHover,
      playClick,
    }),
    [enabled, unlocked, ambientEnabled, toggleSound, toggleAmbient, playHover, playClick]
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    throw new Error('useSound must be used inside a SoundProvider');
  }
  return ctx;
}
