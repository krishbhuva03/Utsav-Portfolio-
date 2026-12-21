import React from 'react';

interface BrandMarkProps {
  /** Color theme matching the surface behind the mark. */
  variant?: 'dark' | 'light';
  /** Square pixel size (width and height). */
  size?: number;
  className?: string;
}

export default function BrandMark({
  variant = 'dark',
  size = 28,
  className = '',
}: BrandMarkProps) {
  const isDark = variant === 'dark';
  const bg = isDark ? 'var(--color-ink)' : 'var(--color-cream)';
  const fg = isDark ? 'var(--color-cream)' : 'var(--color-ink)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect x="0" y="0" width="64" height="64" rx="16" fill={bg} />
      <path
        d="M12.5 16.5H27.2V18.1C24.3 18.4 23.3 19.3 23.3 22V34.9C23.3 40.9 25.9 43.9 30.8 43.9C35.5 43.9 37.9 41 37.9 34.9V22C37.9 19.3 36.9 18.4 33.6 18.1V16.5H45V18.1C42 18.4 41 19.3 41 22V34.5C41 42.4 36.5 46.9 29.1 46.9C21 46.9 16.7 42.5 16.7 34.6V22C16.7 19.3 15.6 18.4 12.5 18.1V16.5Z"
        fill={fg}
      />
      <circle
        cx="47.4"
        cy="41.8"
        r="5.0"
        fill="var(--color-accent)"
        className="transition-transform duration-300 ease-out origin-[47.4px_41.8px] group-hover:scale-[1.18]"
      />
    </svg>
  );
}
