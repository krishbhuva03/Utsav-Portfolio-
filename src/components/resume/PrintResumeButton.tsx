'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { withBasePath } from '@/lib/site';

const RESUME_PDF_PATH = '/Utsav-Mori-Resume.pdf';

export default function PrintResumeButton() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [printing, setPrinting] = useState(false);
  const pdfUrl = withBasePath(RESUME_PDF_PATH);

  const printOriginalPdf = useCallback(() => {
    setPrinting(true);

    const triggerPrint = (frame: HTMLIFrameElement) => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } catch {
        window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      } finally {
        window.setTimeout(() => setPrinting(false), 600);
      }
    };

    const existing = iframeRef.current;
    if (existing && existing.dataset.loaded === 'true') {
      triggerPrint(existing);
      return;
    }

    const frame = existing ?? document.createElement('iframe');
    frame.src = pdfUrl;
    frame.title = 'Utsav Mori Resume PDF';
    frame.setAttribute('aria-hidden', 'true');
    frame.style.position = 'fixed';
    frame.style.right = '0';
    frame.style.bottom = '0';
    frame.style.width = '1px';
    frame.style.height = '1px';
    frame.style.opacity = '0';
    frame.style.pointerEvents = 'none';
    frame.style.border = '0';

    const fallbackTimer = window.setTimeout(() => {
      if (frame.dataset.loaded !== 'true') {
        setPrinting(false);
        window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      }
    }, 6000);

    frame.onload = () => {
      window.clearTimeout(fallbackTimer);
      frame.dataset.loaded = 'true';
      window.setTimeout(() => triggerPrint(frame), 350);
    };

    frame.onerror = () => {
      window.clearTimeout(fallbackTimer);
      setPrinting(false);
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
    };

    if (!existing) {
      iframeRef.current = frame;
      document.body.appendChild(frame);
    }
  }, [pdfUrl]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        printOriginalPdf();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (iframeRef.current) {
        iframeRef.current.remove();
        iframeRef.current = null;
      }
    };
  }, [printOriginalPdf]);

  return (
    <div className="print:hidden flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={printOriginalPdf}
        disabled={printing}
        className="inline-flex items-center gap-2 rounded-full border border-ink/25 bg-cream px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-ink font-medium hover:border-ink/60 hover:bg-border/40 transition-colors cursor-pointer disabled:opacity-60"
      >
        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{printing ? 'Opening PDF...' : 'Print'}</span>
      </button>
      <a
        href={pdfUrl}
        download="Utsav-Mori-Resume.pdf"
        className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-on-accent font-medium hover:bg-accent-muted transition-colors cursor-pointer no-underline"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Download PDF</span>
      </a>
    </div>
  );
}
