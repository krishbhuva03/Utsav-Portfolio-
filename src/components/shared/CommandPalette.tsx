'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  Code2,
  Copy,
  CornerDownLeft,
  FileText,
  Home,
  Layers,
  Mail,
  Search,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useHandleLinkClick } from '@/lib/navigation';
import { useSound } from '@/components/providers/SoundProvider';
import BrandMark from '@/components/ui/BrandMark';
import { site, socials } from '@/lib/site';

interface PaletteAction {
  id: string;
  group: 'Navigate' | 'Actions' | 'Profiles';
  label: string;
  hint?: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  external?: boolean;
  onSelect: () => void;
}

const GROUP_ORDER: Array<PaletteAction['group']> = ['Navigate', 'Actions', 'Profiles'];

export default function CommandPalette() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const handleLinkClick = useHandleLinkClick();
  const { isActive: soundActive, toggleSound } = useSound();

  const closePalette = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  const openPalette = useCallback(() => {
    const existingModal = document.querySelector('dialog:modal');
    if (existingModal && existingModal !== dialogRef.current) return;
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
  }, []);

  const actions = useMemo<PaletteAction[]>(
    () => [
      {
        id: 'nav-home',
        group: 'Navigate',
        label: 'Home',
        hint: 'Top',
        keywords: 'home top hero start',
        icon: Home,
        onSelect: () => {
          closePalette();
          handleLinkClick('/#top');
        },
      },
      {
        id: 'nav-about',
        group: 'Navigate',
        label: 'About',
        hint: '01',
        keywords: 'about bio portrait metrics kpi intro',
        icon: User,
        onSelect: () => {
          closePalette();
          handleLinkClick('/#about');
        },
      },
      {
        id: 'nav-work',
        group: 'Navigate',
        label: 'Work Experience',
        hint: '02',
        keywords: 'work experience career rocket credit suisse factset epam',
        icon: Briefcase,
        onSelect: () => {
          closePalette();
          handleLinkClick('/#experience');
        },
      },
      {
        id: 'nav-services',
        group: 'Navigate',
        label: 'Expertise',
        hint: '03',
        keywords: 'services expertise craft microservices cloud ai',
        icon: Layers,
        onSelect: () => {
          closePalette();
          handleLinkClick('/#services');
        },
      },
      {
        id: 'nav-stack',
        group: 'Navigate',
        label: 'Tech Stack',
        hint: '04',
        keywords: 'tech stack skills java go kafka kubernetes aws azure',
        icon: Code2,
        onSelect: () => {
          closePalette();
          handleLinkClick('/#tech-stack');
        },
      },
      {
        id: 'nav-contact',
        group: 'Navigate',
        label: 'Contact',
        hint: '05',
        keywords: 'contact message email hire talk',
        icon: Mail,
        onSelect: () => {
          closePalette();
          handleLinkClick('/#contact');
        },
      },
      {
        id: 'nav-resume',
        group: 'Navigate',
        label: 'Resume / CV',
        hint: '/resume',
        keywords: 'resume cv pdf print download',
        icon: FileText,
        onSelect: () => {
          closePalette();
          handleLinkClick('/resume');
        },
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        label: copiedNotice ? 'Email copied to clipboard' : 'Copy Email Address',
        hint: site.email,
        keywords: 'copy email address mail utsav yahoo',
        icon: Copy,
        onSelect: async () => {
          try {
            await navigator.clipboard.writeText(site.email);
            setCopiedNotice(true);
            window.setTimeout(() => {
              setCopiedNotice(false);
              closePalette();
            }, 650);
          } catch {
            window.location.href = `mailto:${site.email}`;
            closePalette();
          }
        },
      },
      {
        id: 'act-sound',
        group: 'Actions',
        label: soundActive ? 'Mute Interface Sound' : 'Enable Interface Sound',
        hint: soundActive ? 'On' : 'Off',
        keywords: 'sound audio mute toggle ambient',
        icon: soundActive ? VolumeX : Volume2,
        onSelect: () => {
          toggleSound();
          closePalette();
        },
      },
      {
        id: 'act-top',
        group: 'Actions',
        label: 'Scroll to Top',
        keywords: 'scroll top back up',
        icon: ArrowUp,
        onSelect: () => {
          closePalette();
          handleLinkClick('/#top');
        },
      },
      {
        id: 'ext-linkedin',
        group: 'Profiles',
        label: 'LinkedIn',
        hint: 'External',
        keywords: 'linkedin profile social network',
        icon: ArrowUpRight,
        external: true,
        onSelect: () => {
          window.open(socials.linkedin.href, '_blank', 'noopener,noreferrer');
          closePalette();
        },
      },
      {
        id: 'ext-github',
        group: 'Profiles',
        label: 'GitHub',
        hint: 'External',
        keywords: 'github code repos social',
        icon: ArrowUpRight,
        external: true,
        onSelect: () => {
          window.open(socials.github.href, '_blank', 'noopener,noreferrer');
          closePalette();
        },
      },
    ],
    [closePalette, copiedNotice, handleLinkClick, soundActive, toggleSound],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.keywords.includes(q) ||
        (a.hint && a.hint.toLowerCase().includes(q)),
    );
  }, [actions, query]);

  const grouped = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      items: filtered.filter((item) => item.group === group),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dialogRef.current?.open) {
          closePalette();
        } else {
          openPalette();
        }
      }
    };
    const onOpenEvent = () => openPalette();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onOpenEvent);
    };
  }, [closePalette, openPalette]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      document.body.classList.add('modal-open');
      if (!dialog.open) {
        window.__lenis?.stop();
        dialog.showModal();
      }
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      document.body.classList.remove('modal-open');
      setOpen(false);
      setCopiedNotice(false);
      window.__lenis?.start();
    };
    dialog.addEventListener('close', handleClose);

    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close();
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback?.();
    };
  }, []);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-palette-idx="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filtered.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      filtered[activeIndex]?.onSelect();
    }
  };

  let flatCursor = 0;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Command palette"
      {...({ closedby: 'any' } as Record<string, string>)}
      className="work-dialog mx-auto mt-[12vh] mb-auto w-[calc(100vw-1.5rem)] max-w-xl max-h-[76dvh] overflow-hidden rounded-[1.75rem] border border-white/15 bg-surface/95 backdrop-blur-2xl text-light p-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_40px_120px_-20px_rgba(0,0,0,0.95)]"
    >
      <div data-lenis-prevent className="flex flex-col max-h-[76dvh] overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 sm:px-5 py-3.5">
          <div className="flex flex-1 items-center gap-2.5 rounded-full border border-white/12 bg-surface-card/85 px-4 py-2.5 transition-all duration-200 focus-within:border-accent/65 focus-within:ring-2 focus-within:ring-accent/20">
            <Search className="w-4 h-4 shrink-0 text-accent" aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Jump to section, copy email, open resume..."
              aria-label="Search commands"
              autoComplete="off"
              spellCheck={false}
              className="flex-1 bg-transparent text-sm sm:text-[15px] text-cream placeholder:text-gray-soft focus:outline-none focus-visible:!outline-none font-sans"
            />
          </div>
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close command palette"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/12 bg-elevated-dark text-warm-light hover:border-accent/55 hover:text-cream transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div
          ref={listRef}
          data-lenis-prevent
          role="listbox"
          aria-label="Available commands"
          className="work-dialog-scroll flex-auto min-h-0 overflow-y-auto overscroll-contain p-2 sm:p-2.5"
        >
          {grouped.length === 0 ? (
            <div className="py-10 text-center font-mono text-xs uppercase tracking-[0.18em] text-warm-light">
              No matching commands
            </div>
          ) : (
            grouped.map(({ group, items }) => (
              <div key={group} className="mb-2 last:mb-0">
                <p className="px-3 pt-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-warm-light">
                  {group}
                </p>
                {items.map((item) => {
                  const idx = flatCursor++;
                  const isActive = idx === activeIndex;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      data-palette-idx={idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.onSelect}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-accent/14 text-cream'
                          : 'text-light/85 hover:bg-white/[0.04]'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-colors ${
                            isActive
                              ? 'border-accent/45 bg-accent/15 text-accent'
                              : 'border-white/[0.08] bg-surface-card text-warm-light'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <span className="truncate font-sans text-sm font-medium">
                          {item.label}
                        </span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0">
                        {item.hint && (
                          <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.14em] text-warm-light">
                            {item.hint}
                          </span>
                        )}
                        {isActive && (
                          <CornerDownLeft className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="shrink-0 flex items-center justify-between gap-3 border-t border-white/10 bg-surface-mid/90 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-warm-light">
          <div className="flex items-center gap-3 sm:gap-4">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>Esc Close</span>
          </div>
          <BrandMark variant="light" size={20} />
        </div>
      </div>
    </dialog>
  );
}
