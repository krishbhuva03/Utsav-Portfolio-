'use client';

import { Printer } from 'lucide-react';

export default function PrintResumeButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-on-accent font-medium hover:bg-accent-muted transition-colors cursor-pointer"
    >
      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Print / Save PDF</span>
    </button>
  );
}
