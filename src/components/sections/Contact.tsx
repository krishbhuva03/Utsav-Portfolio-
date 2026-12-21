'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import AnimatedHeading from '@/components/ui/AnimateHeading';
import ScrollWordReveal from '@/components/ui/ScrollWordReveal';
import AnimatedButton from '@/components/ui/AnimatedButton';
import FlowField from '@/components/canvas/FlowField';
import { gsap, useGSAP } from '@/lib/gsap';
import { EASE } from '@/lib/motion';
import { site, socialList } from '@/lib/site';
import { useReducedMotion } from '@/lib/useReducedMotion';

const Contact = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const headingWords = [
    { t: "Let's" },
    { t: 'talk', serif: true },
  ];

  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [copiedToast, setCopiedToast] = useState<boolean>(false);

  useEffect(() => {
    if (submitStatus) {
      const timer = setTimeout(() => setSubmitStatus(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [submitStatus]);

  useEffect(() => {
    if (copiedToast) {
      const timer = setTimeout(() => setCopiedToast(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copiedToast]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            setErrors({});
            setSubmitStatus(null);
          }
        });
      },
      { threshold: 0, rootMargin: '0px' },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      if (reduced) return;
      const card = cardRef.current;
      const cta = ctaRef.current;

      if (card) {
        gsap.fromTo(
          card,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: EASE.outCubic,
            scrollTrigger: { trigger: card, start: 'top 90%', once: true },
          },
        );
      }
      if (cta) {
        gsap.fromTo(
          cta,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: EASE.outCubic,
            scrollTrigger: { trigger: cta, start: 'top 92%', once: true },
          },
        );
      }
    },
    { scope: sectionRef, dependencies: [reduced] },
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name] || errors.server) {
      setErrors((prev) => ({ ...prev, [name]: '', server: '' }));
    }
  };

  const validateMessage = (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 30) return false;
    const words = trimmed.split(/\s+/).filter(Boolean);
    return words.length >= 5;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopiedToast(true);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Please enter your name';

    if (!formData.email.trim()) newErrors.email = 'Please enter your email';
    else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) newErrors.email = 'That email does not look right';
    }

    if (!formData.message.trim()) newErrors.message = 'Please write a message';
    else if (!validateMessage(formData.message))
      newErrors.message = 'Please add a little more detail, at least 30 characters and 5 words';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setSubmitStatus(null);

    const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;
    if (endpoint) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(formData),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        const data = await response.json().catch(() => ({}));
        if (response.ok) {
          setSubmitStatus('success');
          setSuccessMessage(data.message || 'Thanks, your message is in. I will get back to you soon.');
          setFormData({ name: '', email: '', message: '' });
          return;
        }
        setSubmitStatus('error');
        if (data?.error) setErrors({ server: data.error });
        return;
      } catch {
        clearTimeout(timeoutId);
        setSubmitStatus('error');
        return;
      } finally {
        setIsSubmitting(false);
      }
    }

    const subject = encodeURIComponent(`Portfolio inquiry from ${formData.name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\n${formData.message.trim()}`,
    );
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
    setSubmitStatus('success');
    setSuccessMessage(`Opening your mail app to send directly to ${site.email}.`);
    setIsSubmitting(false);
  };

  const isDisabled = isSubmitting;
  const wordCount = formData.message.trim() ? formData.message.trim().split(/\s+/).length : 0;

  return (
    <section ref={sectionRef} id="contact" className="bg-ink text-light pt-12 pb-16 md:pt-16 md:pb-24 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-45 [mask-image:radial-gradient(ellipse_at_center,#000_35%,transparent_90%)]"
      >
        <FlowField />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #11100E 0%, rgba(17,16,14,0.18) 20%, rgba(17,16,14,0.18) 80%, #11100E 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 md:px-12 lg:px-16 w-full">
        <div
          ref={cardRef}
          className="relative overflow-hidden rounded-3xl bg-surface/88 backdrop-blur-md text-light p-6 min-[400px]:p-8 sm:p-12 md:p-14 lg:p-16 border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_30px_90px_-40px_rgba(0,0,0,0.85)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 -right-40 h-[28rem] w-[28rem] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255, 77, 46, 0.14) 0%, transparent 70%)' }}
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 flex flex-col justify-between gap-8 lg:gap-10">
              <div>
                <AnimatedHeading
                  words={headingWords}
                  className="text-[clamp(2.5rem,6vw,5.25rem)] mb-5 text-light"
                  containerClassName="mb-6"
                />
                <ScrollWordReveal
                  text="Looking for a Software Engineering Specialist, distributed systems architecture advice, or want to discuss backend and Agentic AI roles? Send over the details and I will reply soon."
                  offset={['start 0.95', 'end 0.7']}
                  className="text-base sm:text-lg text-gray-soft font-sans leading-relaxed"
                />
              </div>

              <div ref={ctaRef} className="space-y-6 pt-6 border-t border-white/[0.08]">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-warm-light mb-2.5">
                    Direct Email
                  </p>
                  <button
                    type="button"
                    data-cursor="copy"
                    aria-label={`Copy ${site.email} to clipboard`}
                    onClick={handleCopyEmail}
                    className="group relative inline-flex items-center gap-2.5 py-1 cursor-pointer text-cream font-display font-semibold tracking-[-0.025em] text-xl sm:text-2xl hover:text-accent transition-colors duration-300 text-left break-all sm:break-normal"
                  >
                    <span>{site.email}</span>
                    {copiedToast ? (
                      <Check className="w-4 h-4 shrink-0 text-accent" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4 shrink-0 text-warm-light group-hover:text-accent transition-colors" aria-hidden="true" />
                    )}
                    <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-accent origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out" />
                  </button>
                  <div className="mt-2 flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-[0.16em] text-warm-light">
                    <span>{copiedToast ? 'Copied' : 'Click to copy'}</span>
                    <span aria-hidden="true" className="text-white/20">·</span>
                    <a
                      href={`mailto:${site.email}`}
                      className="hover:text-accent transition-colors underline underline-offset-4 py-1"
                    >
                      Open mail app
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 pt-5 border-t border-white/[0.08] font-mono text-xs">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-warm-light mb-1">Phone</p>
                    <a
                      href={`tel:${site.phone.replace(/\s+/g, '')}`}
                      className="text-cream hover:text-accent transition-colors inline-block py-0.5"
                    >
                      {site.phone}
                    </a>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-warm-light mb-1">Based In</p>
                    <p className="text-cream py-0.5 flex items-center gap-2">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                      <span>
                        {site.location} ({site.timeZoneLabel})
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  {socialList.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-surface-card/80 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-cream hover:border-accent/50 hover:text-accent transition-colors no-underline"
                    >
                      <span>{s.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 lg:border-l lg:border-white/[0.08] lg:pl-12 pt-8 lg:pt-2 border-t lg:border-t-0 border-white/[0.08] space-y-5 sm:space-y-6"
              noValidate
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="name" className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                    Name <span className="text-accent">*</span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    autoComplete="name"
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    className={`w-full px-4 py-3 text-sm sm:text-base border rounded-xl bg-surface-base/70 text-cream placeholder:text-gray-soft/70 focus:outline-none transition-all duration-300 border-white/[0.1] hover:border-white/20 focus:border-accent focus:ring-1 focus:ring-accent/30 ${
                      errors.name ? 'border-red-500 focus:border-red-500' : ''
                    }`}
                    disabled={isDisabled}
                  />
                  {errors.name && (
                    <p id="name-error" className="text-red-400 text-xs sm:text-sm" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                    Email <span className="text-accent">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className={`w-full px-4 py-3 text-sm sm:text-base border rounded-xl bg-surface-base/70 text-cream placeholder:text-gray-soft/70 focus:outline-none transition-all duration-300 border-white/[0.1] hover:border-white/20 focus:border-accent focus:ring-1 focus:ring-accent/30 ${
                      errors.email ? 'border-red-500 focus:border-red-500' : ''
                    }`}
                    disabled={isDisabled}
                  />
                  {errors.email && (
                    <p id="email-error" className="text-red-400 text-xs sm:text-sm" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="message" className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                  Message <span className="text-accent">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={6}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project, timeline, or role..."
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? 'message-error' : undefined}
                  className={`w-full px-4 py-3 text-sm sm:text-base border rounded-xl bg-surface-base/70 text-cream placeholder:text-gray-soft/70 resize-none focus:outline-none transition-all duration-300 border-white/[0.1] hover:border-white/20 focus:border-accent focus:ring-1 focus:ring-accent/30 ${
                    errors.message ? 'border-red-500 focus:border-red-500' : ''
                  }`}
                  disabled={isDisabled}
                />
                {errors.message && (
                  <p id="message-error" className="text-red-400 text-xs sm:text-sm" role="alert">
                    {errors.message}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-gray-soft tabular-nums">
                  <span>{formData.message.length} chars · {wordCount} words</span>
                  <span className="text-warm-light">Min 30 chars &amp; 5 words</span>
                </div>
              </div>

              <div role="status" aria-live="polite">
                {errors.server && (
                  <div className="p-4 bg-red-900/20 border border-red-600/40 rounded-xl mb-4">
                    <p className="text-red-400 text-sm">{errors.server}</p>
                  </div>
                )}

                {submitStatus === 'success' && (
                  <div className="p-4 bg-green-900/20 border border-green-600/40 rounded-xl mb-4">
                    <p className="text-green-400 text-sm">{successMessage}</p>
                  </div>
                )}

                {submitStatus === 'error' && !errors.server && (
                  <div className="p-4 bg-red-900/20 border border-red-600/40 rounded-xl mb-4">
                    <p className="text-red-400 text-sm">
                      Something went wrong on my end. Please try again in a bit, or email me directly.
                    </p>
                  </div>
                )}
              </div>

              <div className="w-full flex flex-wrap items-center justify-between gap-4 pt-1">
                <AnimatedButton
                  type="submit"
                  disabled={isDisabled}
                  topText={isDisabled ? 'SENDING...' : 'SEND MESSAGE'}
                  bottomText={isDisabled ? 'ONE MOMENT' : 'SEND →'}
                  variant="primary"
                  className={isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
                />
                {!process.env.NEXT_PUBLIC_CONTACT_ENDPOINT && (
                  <p className="font-mono text-[11px] text-warm-light">
                    Opens your mail app directly.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-8 right-8 z-[9998] pointer-events-none transition-all duration-300 bg-accent text-ink font-mono text-xs tracking-[0.1em] uppercase px-5 py-3 rounded-full ${
          copiedToast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        ✓ Copied to clipboard
      </div>
    </section>
  );
};

export default Contact;
