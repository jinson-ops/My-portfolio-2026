import { useEffect, useId, useRef, useState } from 'react';
import { EDITORIAL_EASE, gsap, ScrollTrigger } from '../../lib/gsapSetup';
import { SECTION_01_OPENING, SITE_META } from '../../data/portfolio';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import BlurText from '../ui/BlurText';

const JINSON_CHARS = Array.from(SECTION_01_OPENING.headlineAccent);
const ROLE_RIBBONS = SECTION_01_OPENING.roleRibbons;

interface OpeningFrameProps {
  onJumpToWork?: () => void;
}

export default function OpeningFrame({ onJumpToWork }: OpeningFrameProps = {}) {
  const prefersReduced = usePrefersReducedMotion();
  const uid = useId().replace(/:/g, '');
  const sealPathId = `opening-seal-circle-${uid}`;

  const sectionRef = useRef<HTMLElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const indexBarRef = useRef<HTMLDivElement>(null);
  const topHairlineRef = useRef<HTMLSpanElement>(null);
  const kickerRef = useRef<HTMLDivElement>(null);
  const jinsonWrapRef = useRef<HTMLSpanElement>(null);
  const jinsonButtonRef = useRef<HTMLButtonElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ambientGlowRef = useRef<HTMLSpanElement>(null);
  const bracketsRef = useRef<HTMLSpanElement>(null);
  const underlinePathRef = useRef<SVGPathElement>(null);
  const underlineSvgRef = useRef<SVGSVGElement>(null);
  const hintPillRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const roleRibbonRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const scrollLineRef = useRef<HTMLSpanElement>(null);
  const sealSpinRef = useRef<SVGSVGElement>(null);
  const sealTweenRef = useRef<gsap.core.Tween | null>(null);

  const [hintDismissed, setHintDismissed] = useState(false);
  const [roleIdx, setRoleIdx] = useState(0);
  const [isWordFocused, setIsWordFocused] = useState(false);

  const activeRibbon = ROLE_RIBBONS[roleIdx];
  const [statementLead, statementBody] = SECTION_01_OPENING.subCaption.split(' — ', 2);

  // Opening choreography:
  // 1. Top hairline draws across (scaleX: 0 -> 1)
  // 3. 'Hi there, I'm ' rises warmly via BlurText
  // 4. 'Jinson.' pops in 0.12s later with back.out(1.6) & draws terracotta underline curve
  // 5. 'Step in and get to know my story.' fades up 0.18s later in Instrument Serif Italic (var(--text-secondary))
  // 6. 'Tap Jinson to play' hint + interactive role ribbon settle cleanly
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const validChars = charRefs.current.filter(Boolean);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: EDITORIAL_EASE } });

      if (topHairlineRef.current) {
        tl.fromTo(
          topHairlineRef.current,
          { scaleX: 0 },
          { scaleX: 1, transformOrigin: 'left center', duration: 0.85 },
          0.02
        );
      }

      if (indexBarRef.current) {
        tl.fromTo(
          indexBarRef.current,
          { opacity: 0, y: prefersReduced ? 0 : -10 },
          { opacity: 1, y: 0, duration: 0.6 },
          0.06
        );
      }

      if (kickerRef.current) {
        tl.fromTo(
          kickerRef.current,
          { opacity: 0, y: prefersReduced ? 0 : 10 },
          { opacity: 1, y: 0, duration: 0.6 },
          0.1
        );
      }

      if (validChars.length > 0) {
        tl.fromTo(
          validChars,
          {
            opacity: 0,
            y: prefersReduced ? 0 : 34,
            scale: prefersReduced ? 1 : 0.88,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.72,
            stagger: 0.04,
            ease: prefersReduced ? EDITORIAL_EASE : 'back.out(1.6)',
            clearProps: 'transform',
          },
          0.26
        );
      }

      if (underlinePathRef.current) {
        const len = underlinePathRef.current.getTotalLength();
        gsap.set(underlinePathRef.current, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
        tl.to(
          underlinePathRef.current,
          { strokeDashoffset: 0, duration: 0.78, ease: EDITORIAL_EASE },
          0.34
        );
      }

      // Gentle idle breathing glow on underline curve once drawn
      if (underlineSvgRef.current) {
        gsap.to(underlineSvgRef.current, {
          opacity: 0.74,
          scaleY: 0.94,
          duration: 2.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 1.25,
        });
      }

      if (captionRef.current) {
        tl.fromTo(
          captionRef.current,
          { opacity: 0, y: prefersReduced ? 0 : 16 },
          { opacity: 1, y: 0, duration: 0.72 },
          0.44
        );
      }

      if (roleRibbonRef.current) {
        tl.fromTo(
          roleRibbonRef.current,
          { opacity: 0, y: prefersReduced ? 0 : 12, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.65 },
          0.54
        );
      }

      if (hintPillRef.current) {
        tl.fromTo(
          hintPillRef.current,
          { opacity: 0, y: prefersReduced ? 0 : 8, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1, duration: 0.55 },
          0.62
        );
      }

      if (scrollLineRef.current) {
        tl.fromTo(
          scrollLineRef.current,
          { scaleY: 0, transformOrigin: 'top center' },
          { scaleY: 1, duration: 0.8 },
          0.72
        );
      }
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReduced]);

  // Persistent ScrollTrigger hooks (seal spin acceleration, optical depth recession & scroll cue fade)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
      // Autonomous slow-rotating editorial seal that accelerates on scroll
      if (sealSpinRef.current) {
        const spinTween = gsap.to(sealSpinRef.current, {
          rotation: 360,
          duration: 24,
          repeat: -1,
          ease: 'none',
        });
        sealTweenRef.current = spinTween;

        let settleTimer: gsap.core.Tween | null = null;
        ScrollTrigger.create({
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const v = Math.abs(self.getVelocity());
            if (v < 25) return;
            const boost = Math.min(4.5, 1 + v / 500);
            spinTween.timeScale(boost);
            settleTimer?.kill();
            settleTimer = gsap.to(spinTween, {
              timeScale: 1,
              duration: 0.9,
              ease: EDITORIAL_EASE,
            });
          },
        });
      }

      // Optical depth recession as Section 02 rises
      if (heroStageRef.current) {
        gsap.to(heroStageRef.current, {
          scale: 0.97,
          opacity: 0.4,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'bottom 88%',
            end: 'bottom 18%',
            scrub: 0.8,
            fastScrollEnd: true,
            preventOverlaps: true,
          },
        });
      }

      if (scrollCueRef.current) {
        gsap.to(scrollCueRef.current, {
          opacity: 0,
          y: prefersReduced ? 0 : 12,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=180',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => {
      sealTweenRef.current = null;
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, [prefersReduced]);

  // Magnetic hover proximity + corner registration brackets + radial glow around 'Jinson.'
  useEffect(() => {
    const section = sectionRef.current;
    const btn = jinsonButtonRef.current;
    const wrap = jinsonWrapRef.current;
    if (!section || !btn || !wrap) return undefined;
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;

    const btnX = gsap.quickTo(btn, 'x', { duration: 0.7, ease: 'power3.out' });
    const btnY = gsap.quickTo(btn, 'y', { duration: 0.7, ease: 'power3.out' });
    const rotX = gsap.quickTo(btn, 'rotateX', { duration: 0.7, ease: 'power3.out' });
    const rotY = gsap.quickTo(btn, 'rotateY', { duration: 0.7, ease: 'power3.out' });
    const glowOp = ambientGlowRef.current
      ? gsap.quickTo(ambientGlowRef.current, 'opacity', { duration: 0.7, ease: 'power3.out' })
      : null;
    const glowScale = ambientGlowRef.current
      ? gsap.quickTo(ambientGlowRef.current, 'scale', { duration: 0.7, ease: 'power3.out' })
      : null;
    const charSetters = charRefs.current.map((charEl) =>
      charEl
        ? {
            el: charEl,
            yTo: gsap.quickTo(charEl, 'y', { duration: 0.7, ease: 'power3.out' }),
            sTo: gsap.quickTo(charEl, 'scale', { duration: 0.7, ease: 'power3.out' }),
          }
        : null
    );

    let pointerFrame: number | null = null;
    let pointerPoint: { x: number; y: number } | null = null;

    const processPointerMove = () => {
      pointerFrame = null;
      if (!pointerPoint) return;
      const { x, y } = pointerPoint;
      const rect = wrap.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const zone = Math.max(rect.width, 260);

      if (dist < zone) {
        const pull = 1 - dist / zone;
        const nx = dx / (rect.width * 0.65);
        const ny = dy / (rect.height * 0.65);
        btnX(Math.max(-18, Math.min(18, dx * 0.14 * pull)));
        btnY(Math.max(-12, Math.min(12, dy * 0.14 * pull)));
        if (!prefersReduced) {
          rotX(Math.max(-6, Math.min(6, -ny * 5 * pull)));
          rotY(Math.max(-7, Math.min(7, nx * 6 * pull)));
        }

        glowOp?.(0.45 + pull * 0.55);
        glowScale?.(1 + pull * 0.16);

        // Direct hover or tight proximity shows Figma selection brackets
        const insideTight =
          x >= rect.left - 24 &&
          x <= rect.right + 24 &&
          y >= rect.top - 20 &&
          y <= rect.bottom + 20;

        setIsWordFocused(insideTight);

        if (insideTight && !prefersReduced) {
          charSetters.forEach((setter) => {
            if (!setter) return;
            const cr = setter.el.getBoundingClientRect();
            const cd = Math.abs(x - (cr.left + cr.width / 2));
            const prox = Math.max(0, 1 - cd / 120);
            setter.yTo(-prox * 7);
            setter.sTo(1 + prox * 0.055);
          });
        }
      } else {
        btnX(0);
        btnY(0);
        rotX(0);
        rotY(0);
        setIsWordFocused(false);
        glowOp?.(0.38);
        glowScale?.(1);
        charSetters.forEach((setter) => {
          setter?.yTo(0);
          setter?.sTo(1);
        });
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointerPoint = { x: event.clientX, y: event.clientY };
      if (pointerFrame === null) {
        pointerFrame = window.requestAnimationFrame(processPointerMove);
      }
    };

    const onPointerLeave = () => {
      pointerPoint = null;
      if (pointerFrame !== null) {
        window.cancelAnimationFrame(pointerFrame);
        pointerFrame = null;
      }
      btnX(0);
      btnY(0);
      rotX(0);
      rotY(0);
      setIsWordFocused(false);
      glowOp?.(0.38);
      glowScale?.(1);
      charSetters.forEach((setter) => {
        setter?.yTo(0);
        setter?.sTo(1);
      });
    };

    section.addEventListener('pointermove', onPointerMove);
    section.addEventListener('pointerleave', onPointerLeave);
    return () => {
      if (pointerFrame !== null) window.cancelAnimationFrame(pointerFrame);
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [prefersReduced]);

  // Animate registration brackets smoothly when hovered/focused
  useEffect(() => {
    if (!bracketsRef.current) return;
    gsap.to(bracketsRef.current, {
      opacity: isWordFocused ? 1 : 0,
      scale: isWordFocused ? 1 : 0.96,
      duration: 0.28,
      ease: EDITORIAL_EASE,
      overwrite: 'auto',
    });
  }, [isWordFocused]);

  const handleClickJinson = () => {
    const btn = jinsonButtonRef.current;

    // 1. Tactile spring pop: 0.94 -> 1.05 -> 1.0
    if (btn) {
      gsap.killTweensOf(btn, 'scale');
      gsap.fromTo(
        btn,
        { scale: 0.94 },
        {
          keyframes: [
            { scale: 1.05, duration: 0.16, ease: 'power2.out' },
            { scale: 1.0, duration: 0.36, ease: 'back.out(2)' },
          ],
        }
      );

      // 2. Dispatch subtle warm ripple wave into StudioBackdrop canvas
      const rect = btn.getBoundingClientRect();
      window.dispatchEvent(
        new CustomEvent('studio-ripple', {
          detail: {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          },
        })
      );
    }

    // Flash ambient glow warmly on click/tap
    if (ambientGlowRef.current) {
      gsap.fromTo(
        ambientGlowRef.current,
        { opacity: 0.95, scale: 1.24 },
        { opacity: 0.48, scale: 1.02, duration: 0.75, ease: EDITORIAL_EASE }
      );
    }

    // 3. Permanently dismiss 'Tap Jinson to play' badge on very first click/tap
    if (!hintDismissed && hintPillRef.current) {
      gsap.to(hintPillRef.current, {
        opacity: 0,
        y: -8,
        scale: 0.9,
        duration: 0.3,
        ease: 'power2.out',
        onComplete: () => setHintDismissed(true),
      });
    } else if (!hintDismissed) {
      setHintDismissed(true);
    }

    // 4. Cycle interactive role ribbon smoothly + give letters a crisp joyful ripple
    setRoleIdx((prev) => (prev + 1) % ROLE_RIBBONS.length);

    const validChars = charRefs.current.filter(Boolean);
    if (validChars.length > 0 && !prefersReduced) {
      gsap.fromTo(
        validChars,
        { y: 0 },
        {
          keyframes: [
            { y: -8, duration: 0.15, ease: 'power2.out' },
            { y: 0, duration: 0.35, ease: 'back.out(2.2)' },
          ],
          stagger: 0.025,
          overwrite: 'auto',
        }
      );
    }

    if (roleRibbonRef.current) {
      gsap.fromTo(
        roleRibbonRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.35, ease: EDITORIAL_EASE, clearProps: 'transform' }
      );
    }
  };

  const handleScrollToWork = () => {
    if (onJumpToWork) {
      onJumpToWork();
      return;
    }
    document.getElementById('craft')?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      id="welcome"
      aria-labelledby="opening-headline"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip px-6 pt-5 pb-5 sm:px-10 sm:pt-6 sm:pb-6"
    >
      {/* Background Parallax Editorial Watermark */}
      <span
        data-speed="0.82"
        aria-hidden="true"
        className="editorial-serif pointer-events-none absolute top-16 left-6 -z-10 select-none italic leading-none text-[var(--text-primary)]/[0.025] sm:left-12"
        style={{ fontSize: 'clamp(7rem, 16vw, 15rem)' }}
      >
        01
      </span>

      {/* Top metadata bar with the rotating studio seal */}
      <header ref={indexBarRef} className="relative mx-auto w-full max-w-6xl shrink-0 pt-8 sm:pt-0">
          <div className="flex min-h-[52px] flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-5 sm:flex-initial">
              <span className="hero-index-meta micro-meta min-w-0 truncate text-[var(--text-secondary)]">{SITE_META.indexLeft}</span>
              <div
                className="relative hidden shrink-0 cursor-default items-center justify-center sm:flex"
                onMouseEnter={() => {
                  if (sealTweenRef.current) {
                    gsap.to(sealTweenRef.current, {
                      timeScale: 3.4,
                      duration: 0.4,
                      ease: EDITORIAL_EASE,
                    });
                  }
                }}
                onMouseLeave={() => {
                  if (sealTweenRef.current) {
                    gsap.to(sealTweenRef.current, {
                      timeScale: 1,
                      duration: 0.6,
                      ease: EDITORIAL_EASE,
                    });
                  }
                }}
                aria-hidden="true"
              >
                <svg
                  ref={sealSpinRef}
                  width="64"
                  height="64"
                  viewBox="0 0 100 100"
                  className="will-change-transform"
                >
                  <defs>
                    <path
                      id={sealPathId}
                      d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                    />
                  </defs>
                  <circle
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke="rgba(var(--ink-primary-rgb), 0.08)"
                    strokeWidth="0.75"
                  />
                  <text
                    fill="var(--text-secondary)"
                    fontSize="7.4"
                    fontFamily="JetBrains Mono, monospace"
                    letterSpacing="2.3"
                  >
                    <textPath href={`#${sealPathId}`} startOffset="0%">
                      VISUAL DESIGNER • MOTION EDITOR • KERALA •
                    </textPath>
                  </text>
                </svg>
                <span className="absolute h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
              </div>
            </div>
            <span className="hero-index-meta micro-meta shrink-0 text-[var(--text-secondary)]">{SITE_META.indexRight}</span>
          </div>
          <span
            ref={topHairlineRef}
            aria-hidden="true"
            className="absolute right-0 bottom-0 left-0 block h-[1px] bg-[var(--border-hairline)]"
          />
        </header>

      {/* Centered editorial welcome stage */}
      <div
        ref={heroStageRef}
        data-velocity-skew
        className="mx-auto my-auto flex w-full max-w-6xl shrink-0 -translate-y-3 flex-col items-center justify-center py-0 text-center will-change-transform sm:-translate-y-5"
      >
          <div
            ref={kickerRef}
            className="mb-3 flex w-full flex-col items-center text-center sm:mb-4"
          >
            <p className="mx-auto flex items-center justify-center gap-2.5 font-mono text-[11px] tracking-[0.28em] text-center uppercase sm:text-xs">
              <span className="text-[#E85A2A]">01</span>
              <span className="text-[var(--text-secondary)]">/ WELCOME</span>
            </p>
          </div>

          <h1
            id="opening-headline"
            className="mx-auto flex w-full flex-col items-center overflow-visible text-center text-[var(--text-primary)]"
          >
            <BlurText
              as="span"
              text={SECTION_01_OPENING.headlineLead}
              effect="blur"
              animateBy="words"
              direction="bottom"
              staggerFrom="start"
              trigger="load"
              delay={110}
              stepDuration={0.34}
              distance={26}
              className="mx-auto mb-1 justify-center whitespace-normal font-[var(--font-sans)] text-[clamp(2rem,4.8vw,3.75rem)] leading-[1.05] font-semibold tracking-[-0.025em] text-[var(--text-primary)] opacity-80 sm:mb-1.5 sm:whitespace-nowrap"
            />

            <span
              ref={jinsonWrapRef}
              className="relative mx-auto inline-flex flex-col items-center overflow-visible"
              style={{
                padding: '0.14em 0.16em 0.18em 0.06em',
                margin: '-0.14em -0.16em -0.18em -0.06em',
                perspective: '850px',
              }}
            >
              <span
                ref={ambientGlowRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-44 w-[124%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 will-change-transform"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(var(--accent-rgb), 0.11) 0%, rgba(var(--accent-secondary-rgb), 0.04) 45%, transparent 72%)',
                }}
              />

              <button
                ref={jinsonButtonRef}
                type="button"
                data-cursor="click"
                data-sfx="hero"
                aria-label={`Jinson. — ${activeRibbon.replace(/^✦\s*/, '')}. Tap Jinson to play`}
                onClick={handleClickJinson}
                onFocus={() => setIsWordFocused(true)}
                onBlur={() => setIsWordFocused(false)}
                className="relative mx-auto inline-flex cursor-pointer flex-col items-center overflow-visible border-0 bg-transparent px-4 py-1 text-center focus-visible:outline-offset-[8px] will-change-transform"
              >
                <span
                  ref={bracketsRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-2 -inset-y-0.5 rounded-[2px] border border-[var(--accent-primary)]/[0.18] opacity-0 will-change-transform"
                >
                  <span className="absolute -top-1 -left-1 h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
                  <span className="absolute -top-1 -right-1 h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
                  <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
                  <span className="absolute -right-1 -bottom-1 h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
                </span>

                <span className="relative mx-auto inline-flex items-baseline justify-center overflow-visible font-[var(--font-syne)] text-[clamp(4rem,10.5vw,8rem)] leading-[0.9] font-bold tracking-[-0.04em] text-[#E85A2A] will-change-transform">
                  {JINSON_CHARS.map((char, idx) => (
                    <span
                      key={idx}
                      ref={(el) => {
                        charRefs.current[idx] = el;
                      }}
                      className="jinson-shimmer-text inline-block px-[0.04em] -mx-[0.04em] pt-[0.06em] pb-[0.1em] will-change-transform"
                    >
                      {char}
                    </span>
                  ))}
                </span>

                <svg
                  ref={underlineSvgRef}
                  viewBox="0 0 320 22"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="mx-auto mt-2 mb-4 h-auto w-[210px] overflow-visible will-change-transform sm:mt-3 sm:mb-6 sm:w-[320px] md:w-[380px]"
                >
                  <path
                    ref={underlinePathRef}
                    d="M 6 15 Q 92 4, 182 11 T 314 8"
                    stroke="#E85A2A"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </button>
            </span>
          </h1>

          <p
            ref={captionRef}
            data-speed="1.05"
            className="mx-auto max-w-[540px] text-center font-[var(--font-sans)] text-sm leading-[1.6] text-[var(--text-secondary)] not-italic opacity-85 sm:text-base md:text-lg"
          >
            <strong className="font-semibold text-[var(--text-primary)]">{statementLead}</strong>
            {' — '}
            {statementBody}
          </p>

          {!hintDismissed && (
            <div
              ref={hintPillRef}
              aria-hidden="true"
              className="pointer-events-none mt-2 inline-flex items-center justify-center gap-2 font-mono text-[9px] tracking-[0.16em] text-[var(--text-secondary)] uppercase sm:text-[10px]"
            >
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent-primary)]" />
              <span>{SECTION_01_OPENING.tapHint}</span>
            </div>
          )}
        </div>

      <div
        ref={scrollCueRef}
        className="absolute bottom-[80px] left-1/2 flex -translate-x-1/2 justify-center sm:bottom-[69px]"
      >
        <button
          type="button"
          onClick={handleScrollToWork}
          aria-label="Scroll to selected work"
          className="hero-scroll-cue group mx-auto inline-flex cursor-pointer items-center justify-center gap-3 font-mono text-[10px] tracking-[0.18em] text-[var(--text-secondary)] uppercase transition-colors hover:text-[var(--text-primary)] sm:text-[11px]"
        >
          <span>{SECTION_01_OPENING.scrollCueLabel}</span>
          <span className="relative flex h-8 w-4 items-center justify-center">
            <span
              ref={scrollLineRef}
              aria-hidden="true"
              className="absolute top-0 block h-6 w-px origin-top bg-[var(--border-hairline)]"
            />
            <span
              aria-hidden="true"
              className="hero-scroll-arrow absolute bottom-0 text-[var(--accent-primary)]"
            >
              ↓
            </span>
          </span>
        </button>
      </div>

      {/* Bottom anchor: discipline badge */}
      <div className="mx-auto flex w-full max-w-6xl shrink-0 justify-center text-center">
        <div
          ref={roleRibbonRef}
          role="status"
          aria-live="polite"
          data-testid="hero-role-ribbon"
          className="mx-auto inline-flex max-w-full shrink-0 items-center justify-center gap-2 rounded-full border border-current/15 bg-[var(--bg-elevated)]/45 px-4 py-2 text-center text-[11px] tracking-[0.16em] text-[var(--text-primary)] backdrop-blur-sm"
        >
          <span className="max-w-full whitespace-normal text-center font-[var(--font-mono)] leading-snug uppercase">
            {activeRibbon}
          </span>
        </div>
      </div>
    </section>
  );
}
