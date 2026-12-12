import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { EDITORIAL_EASE, gsap, ScrollTrigger } from '../../lib/gsapSetup';
import { SECTION_06_CONTACT } from '../../data/portfolio';
import { soundEngine } from '../../lib/soundEngine';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import {
  ArrowUpRightIcon,
  CloseHairlineIcon,
  PauseHairlineIcon,
  PlayHairlineIcon,
} from '../ui/HairlineIcons';
import InteractiveClosingStatement from '../ui/InteractiveClosingStatement';

interface FormErrors {
  name: string;
  note: string;
}

const socialCardClassName =
  'group flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-5 font-sans text-sm font-medium tracking-[-0.01em] text-[var(--text-primary)] transition-[color,border-color,background-color,transform] duration-200 ease-out will-change-transform hover:-translate-y-0.5 hover:border-[var(--accent-primary)]/60 hover:text-[var(--accent-primary)]';
const socialIconClassName =
  'h-[15px] w-[15px] shrink-0 text-[var(--text-secondary)] transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-primary)]';

export default function ContactColophonSection() {
  const prefersReduced = usePrefersReducedMotion();
  const uid = useId().replace(/:/g, '');
  const drawerId = `quick-message-drawer-${uid}`;
  const nameId = `contact-name-${uid}`;
  const noteId = `contact-note-${uid}`;
  const nameErrId = `contact-name-err-${uid}`;
  const noteErrId = `contact-note-err-${uid}`;

  const footerRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const orbWrapRef = useRef<HTMLDivElement>(null);
  const orbitRingRef = useRef<HTMLSpanElement>(null);
  const magnetBtnRef = useRef<HTMLButtonElement>(null);
  const socialsWrapRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const noteInputRef = useRef<HTMLTextAreaElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const marqueeTweenRef = useRef<gsap.core.Tween | null>(null);
  const announceTimerRef = useRef<number | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FormErrors>({ name: '', note: '' });
  const [touched, setTouched] = useState<{ name: boolean; note: boolean }>({
    name: false,
    note: false,
  });
  const [liveStatus, setLiveStatus] = useState('');
  const [submittedNote, setSubmittedNote] = useState<{ name: string; note: string } | null>(null);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const headlineWords = useMemo(() => SECTION_06_CONTACT.headline.split(' '), []);

  // Scroll-driven closing reveal: word-by-word headline -> scaling magnetic orb -> socials slide-in
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return undefined;

    const ctx = gsap.context(() => {
      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: footer,
          start: 'top 85%',
          end: 'top 50%',
          scrub: true,
          once: true,
        },
      });

      if (headlineRef.current) {
        const words = headlineRef.current.querySelectorAll('.contact-h-word');
        if (words.length > 0) {
          revealTl.fromTo(
            words,
            { opacity: 0, y: prefersReduced ? 0 : 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              stagger: 0.05,
              ease: 'power3.out',
            },
            0
          );
        }
      }

      if (orbWrapRef.current) {
        revealTl.fromTo(
          orbWrapRef.current,
          { opacity: 0, scale: prefersReduced ? 1 : 0.6 },
          { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.6)' },
          0.25
        );
      }

      if (socialsWrapRef.current) {
        revealTl.fromTo(
          socialsWrapRef.current,
          { opacity: 0, y: prefersReduced ? 0 : 24 },
          { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
          0.45
        );
      }

      // Autonomous continuously orbiting hairline ring around CTA orb
      if (orbitRingRef.current) {
        gsap.to(orbitRingRef.current, {
          rotation: 360,
          duration: 14,
          repeat: -1,
          ease: 'none',
        });
      }
    }, footerRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  // Magnetic pull on 'Start a Conversation' orb
  useEffect(() => {
    const btn = magnetBtnRef.current;
    if (!btn) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    const xTo = gsap.quickTo(btn, 'x', { duration: 0.7, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.7, ease: 'power3.out' });
    const scaleTo = gsap.quickTo(btn, 'scale', { duration: 0.7, ease: 'power3.out' });

    let pointerFrame: number | null = null;
    let pointerPoint: { x: number; y: number } | null = null;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointerPoint = { x: event.clientX, y: event.clientY };
      if (pointerFrame !== null) return;
      pointerFrame = window.requestAnimationFrame(() => {
        pointerFrame = null;
        if (!pointerPoint) return;
        const rect = btn.getBoundingClientRect();
        const nx = (pointerPoint.x - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (pointerPoint.y - rect.top) / Math.max(1, rect.height) - 0.5;
        xTo(nx * 20);
        yTo(ny * 14);
        scaleTo(1.04);
      });
    };

    const onLeave = () => {
      pointerPoint = null;
      if (pointerFrame !== null) {
        window.cancelAnimationFrame(pointerFrame);
        pointerFrame = null;
      }
      xTo(0);
      yTo(0);
      scaleTo(1);
    };

    btn.addEventListener('pointermove', onMove);
    btn.addEventListener('pointerleave', onLeave);
    return () => {
      if (pointerFrame !== null) window.cancelAnimationFrame(pointerFrame);
      btn.removeEventListener('pointermove', onMove);
      btn.removeEventListener('pointerleave', onLeave);
    };
  }, [prefersReduced]);

  // Kinetic Marquee Sign-Off + Scroll Velocity Reversal
  useEffect(() => {
    const track = marqueeTrackRef.current;
    if (!track || prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      const tween = gsap.to(track, {
        xPercent: -50,
        duration: 28,
        ease: 'none',
        repeat: -1,
      });
      marqueeTweenRef.current = tween;

      let baseDirection = 1;
      let resetSpeedCall: gsap.core.Tween | null = null;

      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          if (marqueePaused || !marqueeTweenRef.current) return;
          const velocity = self.getVelocity();
          if (Math.abs(velocity) < 18) return;

          baseDirection = velocity >= 0 ? 1 : -1;
          const boost = Math.min(2.4, 1 + Math.abs(velocity) / 1400);
          marqueeTweenRef.current.timeScale(baseDirection * boost);

          resetSpeedCall?.kill();
          resetSpeedCall = gsap.to(marqueeTweenRef.current, {
            timeScale: baseDirection,
            duration: 0.75,
            ease: EDITORIAL_EASE,
          });
        },
      });
    }, marqueeTrackRef);

    return () => {
      marqueeTweenRef.current = null;
      ctx.revert();
    };
  }, [prefersReduced, marqueePaused]);

  useEffect(() => {
    if (!marqueeTweenRef.current || prefersReduced) return;
    if (marqueePaused) marqueeTweenRef.current.pause();
    else marqueeTweenRef.current.resume();
  }, [marqueePaused, prefersReduced]);

  useEffect(() => {
    return () => {
      if (announceTimerRef.current !== null) window.clearTimeout(announceTimerRef.current);
    };
  }, []);

  const validateField = useCallback((field: 'name' | 'note', value: string): string => {
    const trimmed = value.trim();
    if (field === 'name') {
      return trimmed.length < 2 ? 'Please enter your name (at least 2 characters).' : '';
    }
    return trimmed.length < 6 ? 'Please add a brief note (at least 6 characters).' : '';
  }, []);

  const announcePolite = useCallback((message: string, delayMs = 0) => {
    if (announceTimerRef.current !== null) window.clearTimeout(announceTimerRef.current);
    setLiveStatus('');
    if (!message) return;
    if (delayMs === 0) {
      setLiveStatus(message);
      return;
    }
    announceTimerRef.current = window.setTimeout(() => {
      setLiveStatus(message);
    }, delayMs);
  }, []);

  const handleToggleDrawer = () => {
    setDrawerOpen((prev) => {
      const next = !prev;
      if (next) {
        window.requestAnimationFrame(() => {
          nameInputRef.current?.focus();
        });
      }
      return next;
    });
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    window.requestAnimationFrame(() => {
      magnetBtnRef.current?.focus();
    });
  };

  const handleFieldBlur = (field: 'name' | 'note', label: string, val: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const msg = validateField(field, val);
    const el = field === 'name' ? nameInputRef.current : noteInputRef.current;
    if (el) {
      el.classList.toggle('user-invalid-fallback', Boolean(msg));
      el.classList.toggle('user-valid-fallback', !msg);
    }
    setErrors((prev) => ({ ...prev, [field]: msg }));
    if (msg) announcePolite(`${label}: ${msg}`, 420);
  };

  const handleFieldChange = (field: 'name' | 'note', nextVal: string) => {
    if (field === 'name') setName(nextVal);
    else setNote(nextVal);

    const err = validateField(field, nextVal);
    if (!err) {
      const el = field === 'name' ? nameInputRef.current : noteInputRef.current;
      el?.classList.remove('user-invalid-fallback');
      el?.classList.add('user-valid-fallback');
      setErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nameErr = validateField('name', name);
    const noteErr = validateField('note', note);

    setTouched({ name: true, note: true });
    setErrors({ name: nameErr, note: noteErr });

    if (nameInputRef.current) {
      nameInputRef.current.classList.toggle('user-invalid-fallback', Boolean(nameErr));
      nameInputRef.current.classList.toggle('user-valid-fallback', !nameErr);
    }
    if (noteInputRef.current) {
      noteInputRef.current.classList.toggle('user-invalid-fallback', Boolean(noteErr));
      noteInputRef.current.classList.toggle('user-valid-fallback', !noteErr);
    }

    if (nameErr) {
      nameInputRef.current?.focus();
      announcePolite(`Name: ${nameErr}`);
      soundEngine.playLockedThud();
      return;
    }
    if (noteErr) {
      noteInputRef.current?.focus();
      announcePolite(`Note: ${noteErr}`);
      soundEngine.playLockedThud();
      return;
    }

    const cleanName = name.trim();
    const cleanNote = note.trim();
    setSubmittedNote({ name: cleanName, note: cleanNote });
    soundEngine.playConfirmChime();
    announcePolite(`Note prepared for ${SECTION_06_CONTACT.email}.`);
  };

  const mailtoHref = submittedNote
    ? `mailto:${SECTION_06_CONTACT.email}?subject=${encodeURIComponent(
        `Portfolio Inquiry from ${submittedNote.name}`
      )}&body=${encodeURIComponent(submittedNote.note)}`
    : `mailto:${SECTION_06_CONTACT.email}`;

  const marqueeItems = Array.from({ length: 6 }, (_, idx) => idx);

  return (
    <footer
      ref={footerRef}
      id="contact"
      aria-labelledby="contact-headline"
      className="relative z-10 overflow-x-clip border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)]/52"
    >
      {/* Background Parallax Editorial Watermark */}
      <span
        data-speed="0.82"
        aria-hidden="true"
        className="editorial-serif pointer-events-none absolute top-14 right-8 -z-10 select-none italic leading-none text-[var(--text-primary)]/[0.025] md:right-16"
        style={{ fontSize: 'clamp(7rem, 16vw, 15rem)' }}
      >
        06
      </span>

      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </div>

      <div>
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-6 px-5 pt-16 pb-24 text-center sm:gap-8 sm:px-10 sm:pt-24 sm:pb-28 md:px-14">
          <p className="mb-0 flex items-baseline justify-center gap-2.5 text-[var(--text-secondary)]">
            <span className="editorial-serif text-2xl italic text-[var(--accent-primary)]">
              06
            </span>
            <span className="micro-meta">/ CONTACT</span>
          </p>

          {/* Asymmetric Closing Monograph Spread */}
          <div className="flex w-full flex-col items-center gap-0 text-center">
            <div data-velocity-skew className="flex w-full flex-col items-center text-center">
              <h2
                ref={headlineRef}
                id="contact-headline"
                className="section-display mx-auto flex max-w-[18ch] flex-wrap justify-center gap-x-[0.26em] text-center text-[var(--text-primary)]"
              >
                {headlineWords.map((word, idx) => (
                  <span
                    key={`${word}-${idx}`}
                    className="contact-h-word inline-block will-change-transform"
                  >
                    {word}
                  </span>
                ))}
              </h2>

              <p className="micro-meta mt-8 text-center text-[0.75rem] text-[var(--accent-secondary)]">
                {SECTION_06_CONTACT.ctaEyebrow}
              </p>

              {/* Action Strip: Orbiting Magnetic CTA */}
              <div ref={orbWrapRef} className="mt-6 flex flex-wrap items-center justify-center gap-5 will-change-transform">
                <div className="relative inline-flex items-center justify-center">
                  {/* Orbiting Hairline Ring with Terracotta Satellite Dot */}
                  <span
                    ref={orbitRingRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2.5 rounded-full border border-[var(--accent-primary)]/35 will-change-transform"
                  >
                    <span className="absolute -top-[3px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[var(--accent-primary)]" />
                  </span>

                  <button
                    ref={magnetBtnRef}
                    type="button"
                    data-cursor="pull"
                    aria-expanded={drawerOpen}
                    aria-controls={drawerId}
                    onClick={handleToggleDrawer}
                    className="relative inline-flex min-h-[54px] cursor-pointer items-center gap-3.5 rounded-full border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-7 py-3.5 font-[var(--font-display)] text-base font-bold tracking-[-0.01em] text-[var(--bg-primary)] transition-colors duration-300 hover:border-[var(--accent-secondary)] hover:bg-[var(--accent-secondary)] will-change-transform"
                  >
                    <span>{SECTION_06_CONTACT.ctaButton}</span>
                    <span
                      aria-hidden="true"
                      className={`inline-block h-2 w-2 rounded-full bg-[var(--bg-primary)] transition-transform duration-300 ${
                        drawerOpen ? 'scale-125' : 'scale-100'
                      }`}
                    />
                  </button>
                </div>

              </div>
            </div>

            {/* Direct Email Channel */}
            <div className="mt-4 mb-7 w-full max-w-full text-center sm:mt-5 sm:mb-8">
              <p className="micro-meta text-[0.7rem] text-[var(--text-secondary)]">
                DIRECT CHANNEL
              </p>
              <a
                href={`mailto:${SECTION_06_CONTACT.email}`}
                className="mx-auto mt-2 inline-flex max-w-full items-center justify-center gap-2 whitespace-nowrap font-sans text-lg leading-snug font-medium tracking-[-0.015em] text-[var(--text-primary)] transition-[color,text-decoration-color] duration-200 hover:text-[var(--accent-primary)] hover:underline hover:decoration-[#E85A2A] hover:underline-offset-8 sm:text-xl md:text-2xl"
              >
                <span>{SECTION_06_CONTACT.email}</span>
                <ArrowUpRightIcon className="shrink-0 text-[var(--accent-primary)]" />
              </a>
            </div>
          </div>

          {/* Inline Quick-Message Drawer */}
          <div
            id={drawerId}
            hidden={!drawerOpen}
            className="mt-10 w-full rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 md:p-10"
          >
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <p className="micro-meta text-[0.7rem] text-[var(--accent-primary)]">
                  QUICK DISPATCH
                </p>
                <h3 className="mt-1 font-[var(--font-display)] text-xl font-bold text-[var(--text-primary)]">
                  Leave a direct note for Jinson
                </h3>
              </div>

              <button
                type="button"
                onClick={handleCloseDrawer}
                aria-label="Close message drawer"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)]/50 hover:text-[var(--text-primary)]"
              >
                <CloseHairlineIcon />
              </button>
            </div>

            {submittedNote ? (
              <div className="space-y-5 py-2">
                <p className="editorial-serif text-3xl italic text-[var(--accent-primary)]">
                  Note staged for {submittedNote.name}.
                </p>
                <p className="editorial-body text-sm">
                  Your message is ready to send straight from your email app, or you can copy{' '}
                  <span className="text-[var(--text-primary)]">{SECTION_06_CONTACT.email}</span>{' '}
                  above.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={mailtoHref}
                    data-sfx="confirm"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:bg-[var(--accent-secondary)]"
                  >
                    <span>Open in Mail App</span>
                    <ArrowUpRightIcon />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedNote(null);
                      setName('');
                      setNote('');
                      setErrors({ name: '', note: '' });
                      setTouched({ name: false, note: false });
                      window.requestAnimationFrame(() => nameInputRef.current?.focus());
                    }}
                    className="inline-flex min-h-[48px] cursor-pointer items-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/50"
                  >
                    Write another note
                  </button>
                </div>
              </div>
            ) : (
              <form
                noValidate
                onSubmit={handleSubmit}
                className="grid grid-cols-1 gap-6 md:grid-cols-12"
              >
                <div className="md:col-span-4">
                  <label
                    htmlFor={nameId}
                    className="mb-2 block font-[var(--font-mono)] text-xs tracking-[0.12em] text-[var(--text-secondary)] uppercase"
                  >
                    Name <span aria-hidden="true" className="text-[var(--accent-primary)]">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id={nameId}
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    placeholder="Your name"
                    value={name}
                    data-error={nameErrId}
                    aria-invalid={touched.name && errors.name ? 'true' : 'false'}
                    aria-describedby={touched.name && errors.name ? nameErrId : undefined}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    onBlur={(e) => handleFieldBlur('name', 'Name', e.target.value)}
                    className="editorial-field-input"
                  />
                  {touched.name && errors.name && (
                    <p
                      id={nameErrId}
                      className="mt-2 text-xs font-medium text-[var(--accent-primary)]"
                    >
                      Error: {errors.name}
                    </p>
                  )}
                </div>

                <div className="md:col-span-6">
                  <label
                    htmlFor={noteId}
                    className="mb-2 block font-[var(--font-mono)] text-xs tracking-[0.12em] text-[var(--text-secondary)] uppercase"
                  >
                    Note <span aria-hidden="true" className="text-[var(--accent-primary)]">*</span>
                  </label>
                  <textarea
                    ref={noteInputRef}
                    id={noteId}
                    name="note"
                    rows={2}
                    required
                    enterKeyHint="send"
                    placeholder="Tell me about the project, cut, or frame..."
                    value={note}
                    data-error={noteErrId}
                    aria-invalid={touched.note && errors.note ? 'true' : 'false'}
                    aria-describedby={touched.note && errors.note ? noteErrId : undefined}
                    onChange={(e) => handleFieldChange('note', e.target.value)}
                    onBlur={(e) => handleFieldBlur('note', 'Note', e.target.value)}
                    className="editorial-field-input min-h-[52px] resize-y"
                  />
                  {touched.note && errors.note && (
                    <p
                      id={noteErrId}
                      className="mt-2 text-xs font-medium text-[var(--accent-primary)]"
                    >
                      Error: {errors.note}
                    </p>
                  )}
                </div>

                <div className="flex items-end md:col-span-2">
                  <button
                    type="submit"
                    data-sfx="manual"
                    className="min-h-[52px] w-full cursor-pointer rounded-[4px] border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-6 py-3 font-[var(--font-display)] text-sm font-bold tracking-[0.04em] text-[var(--bg-primary)] uppercase transition-colors duration-300 hover:border-[var(--accent-secondary)] hover:bg-[var(--accent-secondary)]"
                  >
                    Send
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Responsive Editorial Social Links */}
          <div ref={socialsWrapRef} className="w-full border-t border-[var(--border-hairline)] pt-6 text-center sm:pt-8">
            <ul className="mx-auto grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              <li className="relative">
                <div
                  role="img"
                  aria-label="Instagram"
                  className={socialCardClassName}
                >
                  <span>Instagram</span>
                  <ArrowUpRightIcon aria-hidden="true" className={socialIconClassName} />
                </div>
              </li>

              <li>
                <a
                  href="https://github.com/jinson-ops"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="pull"
                  className={`${socialCardClassName} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]`}
                >
                  <span>GitHub</span>
                  <ArrowUpRightIcon aria-hidden="true" className={socialIconClassName} />
                </a>
              </li>

              <li>
                <a
                  href={SECTION_06_CONTACT.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="pull"
                  className={`${socialCardClassName} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]`}
                >
                  <span>LinkedIn</span>
                  <ArrowUpRightIcon aria-hidden="true" className={socialIconClassName} />
                </a>
              </li>
            </ul>
            <InteractiveClosingStatement />
            <div className="mt-8 w-full border-t border-current/10 pt-8 text-center sm:mt-10 sm:pt-10">
              <p className="micro-meta text-[0.65rem] text-[var(--text-secondary)]">
                © 2026 Jinson James. All rights reserved.
              </p>
            </div>
          </div>
        </div>

        {/* Kinetic Typographic Colophon Marquee */}
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)]/90 py-5">
          <div className="mx-auto flex max-w-[1200px] items-center gap-4 px-6 sm:px-10 md:px-16">
            <div className="min-w-0 flex-1 overflow-hidden">
              {prefersReduced ? (
                <p className="micro-meta text-[0.75rem] text-[var(--text-secondary)]">
                  {SECTION_06_CONTACT.marqueeText}
                </p>
              ) : (
                <div
                  ref={marqueeTrackRef}
                  aria-label={SECTION_06_CONTACT.marqueeText}
                  className="flex w-max items-center will-change-transform"
                >
                  {marqueeItems.map((idx) => (
                    <span
                      key={idx}
                      aria-hidden={idx > 0}
                      className="micro-meta shrink-0 pr-10 text-[0.75rem] text-[var(--text-secondary)]"
                    >
                      {SECTION_06_CONTACT.marqueeText}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {!prefersReduced && (
              <button
                type="button"
                onClick={() => setMarqueePaused((prev) => !prev)}
                aria-label={marqueePaused ? 'Play colophon marquee' : 'Pause colophon marquee'}
                className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-secondary)]/45 hover:text-[var(--text-primary)]"
              >
                {marqueePaused ? <PlayHairlineIcon /> : <PauseHairlineIcon />}
                <span className="micro-meta text-[0.65rem]">
                  {marqueePaused ? 'Play' : 'Pause'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
