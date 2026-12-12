import { useEffect, useRef, useState, type RefObject } from 'react';
import { EDITORIAL_EASE, gsap, ScrollTrigger } from '../../lib/gsapSetup';
import { SITE_META } from '../../data/portfolio';

interface ExecomIdBadgeProps {
  sectionRef: RefObject<HTMLElement | null>;
}

export default function ExecomIdBadge({ sectionRef }: ExecomIdBadgeProps) {
  const pinWrapperRef = useRef<HTMLDivElement>(null);
  const topExtRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const pendulumRef = useRef<HTMLDivElement>(null);
  const breezeRef = useRef<HTMLDivElement>(null);
  const scrollInertiaRef = useRef<HTMLDivElement>(null);
  const hoverSwingRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const sheenFrontRef = useRef<HTMLDivElement>(null);
  const sheenBackRef = useRef<HTMLDivElement>(null);
  const cardBtnRef = useRef<HTMLButtonElement>(null);

  const [flipped, setFlipped] = useState(false);

  const idCardFrontSrc = SITE_META.idCardFront;
  const idCardBackSrc = SITE_META.idCardBack;

  // 01 & 02: ScrollTrigger pendulum drop entrance (start: 'top 75%') -> continuous 4.5s ambient breeze
  useEffect(() => {
    const container = containerRef.current;
    const dropEl = dropRef.current;
    const pendulumEl = pendulumRef.current;
    const breezeEl = breezeRef.current;
    if (!container || !dropEl || !pendulumEl || !breezeEl) return undefined;

    const sectionTrigger = sectionRef.current || container.closest('section') || container;

    const ctx = gsap.context(() => {
      gsap.set(dropEl, { y: -90, opacity: 0 });
      gsap.set(pendulumEl, { rotation: -9, transformOrigin: '50% -120px' });
      gsap.set(breezeEl, { rotation: 0, transformOrigin: '50% -120px' });

      let breezeTween: gsap.core.Tween | null = null;

      const entranceTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionTrigger,
          start: 'top 75%',
          once: true,
          fastScrollEnd: true,
          preventOverlaps: true,
        },
        onComplete: () => {
          breezeTween = gsap.fromTo(
            breezeEl,
            { rotation: -1.2 },
            {
              rotation: 1.2,
              duration: 4.5,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              transformOrigin: '50% -120px',
            }
          );
        },
      });

      entranceTl.to(
        dropEl,
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: EDITORIAL_EASE,
        },
        0
      );

      entranceTl.to(
        pendulumEl,
        {
          keyframes: [
            { rotation: 5, duration: 0.48, ease: 'sine.inOut' },
            { rotation: -2.5, duration: 0.44, ease: 'sine.inOut' },
            { rotation: 1.1, duration: 0.36, ease: 'sine.inOut' },
            { rotation: 0, duration: 0.32, ease: 'power2.out' },
          ],
          transformOrigin: '50% -120px',
        },
        0.04
      );

      return () => {
        breezeTween?.kill();
      };
    }, containerRef);

    return () => ctx.revert();
  }, [sectionRef]);

  // 04: Desktop pin (top 14% -> bottom 78%) + Top viewport lanyard extension + Scroll velocity pendulum inertia
  // Mobile (< 768px): gentle vertical scroll-follow parallax without overlap
  useEffect(() => {
    const section = sectionRef.current;
    const pinTarget = pinWrapperRef.current;
    const inertiaEl = scrollInertiaRef.current;
    const topExt = topExtRef.current;
    if (!section || !pinTarget || !inertiaEl) return undefined;

    gsap.set(inertiaEl, { transformOrigin: '50% -120px' });
    const inertiaTo = gsap.quickTo(inertiaEl, 'rotation', {
      duration: 0.7,
      ease: 'power3.out',
    });

    let settleTween: gsap.core.Tween | null = null;
    let settleTimer: number | null = null;

    const applyVelocityPendulum = (velocity: number, maxDeg: number) => {
      const targetAngle = Math.max(-maxDeg, Math.min(maxDeg, -(velocity / 210)));
      settleTween?.kill();
      inertiaTo(targetAngle);

      if (settleTimer !== null) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        settleTween = gsap.to(inertiaEl, {
          rotation: 0,
          duration: 1.05,
          ease: 'elastic.out(1, 0.35)',
          transformOrigin: '50% -120px',
          overwrite: 'auto',
        });
      }, 95);
    };

    const setExtVisible = (pinned: boolean) => {
      if (!topExt) return;
      gsap.to(topExt, {
        scaleY: pinned ? 1 : 0,
        opacity: pinned ? 1 : 0,
        duration: 0.24,
        ease: EDITORIAL_EASE,
        transformOrigin: 'bottom center',
        overwrite: 'auto',
      });
    };

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      if (topExt) {
        gsap.set(topExt, { scaleY: 0, opacity: 0, transformOrigin: 'bottom center' });
      }

      const st = ScrollTrigger.create({
        trigger: section,
        pin: pinTarget,
        pinSpacing: false,
        start: 'top 14%',
        end: 'bottom 78%',
        fastScrollEnd: true,
        preventOverlaps: true,
        onToggle: (self) => setExtVisible(self.isActive),
        onUpdate: (self) => {
          applyVelocityPendulum(self.getVelocity(), 8);
        },
      });

      return () => {
        setExtVisible(false);
        st.kill();
      };
    });

    mm.add('(max-width: 767px)', () => {
      if (topExt) {
        gsap.set(topExt, { scaleY: 0, opacity: 0 });
      }

      const tween = gsap.fromTo(
        pinTarget,
        { y: -12 },
        {
          y: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
            fastScrollEnd: true,
            preventOverlaps: true,
            onUpdate: (self) => {
              applyVelocityPendulum(self.getVelocity(), 5.5);
            },
          },
        }
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(pinTarget, { clearProps: 'y' });
      };
    });

    return () => {
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      settleTween?.kill();
      mm.revert();
    };
  }, [sectionRef]);

  // 03: Hover / touch 3D tilt, matte light reflection & spring lanyard swing
  useEffect(() => {
    const tiltEl = tiltRef.current;
    const swingEl = hoverSwingRef.current;
    const btnEl = cardBtnRef.current;
    if (!tiltEl || !swingEl || !btnEl) return undefined;

    const rotX = gsap.quickTo(tiltEl, 'rotateX', { duration: 0.7, ease: 'power3.out' });
    const rotY = gsap.quickTo(tiltEl, 'rotateY', { duration: 0.7, ease: 'power3.out' });
    const swingZ = gsap.quickTo(swingEl, 'rotation', {
      duration: 0.7,
      ease: 'power3.out',
    });
    gsap.set(swingEl, { transformOrigin: '50% -120px' });

    let pointerFrame: number | null = null;
    let pointerPoint: { x: number; y: number } | null = null;
    const updateCardLight = (localX: number, localY: number, active: boolean) => {
      const transform = `translate3d(${localX - 120}px, ${localY - 120}px, 0)`;
      if (sheenFrontRef.current) {
        sheenFrontRef.current.style.transform = transform;
        sheenFrontRef.current.style.opacity = active ? '1' : '0';
      }
      if (sheenBackRef.current) {
        sheenBackRef.current.style.transform = transform;
        sheenBackRef.current.style.opacity = active ? '1' : '0';
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerPoint = { x: event.clientX, y: event.clientY };
      if (pointerFrame !== null) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = null;
        if (!pointerPoint) return;
        const { x, y } = pointerPoint;
        const rect = btnEl.getBoundingClientRect();
        const nx = (x - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (y - rect.top) / Math.max(1, rect.height) - 0.5;
        rotY(nx * 14);
        rotX(-ny * 12);
        swingZ(-nx * 4.5);
        updateCardLight(x - rect.left, y - rect.top, true);
      });
    };

    const onPointerLeave = () => {
      pointerPoint = null;
      if (pointerFrame !== null) {
        cancelAnimationFrame(pointerFrame);
        pointerFrame = null;
      }
      rotX(0);
      rotY(0);
      swingZ(0);
      if (sheenFrontRef.current) sheenFrontRef.current.style.opacity = '0';
      if (sheenBackRef.current) sheenBackRef.current.style.opacity = '0';
    };

    btnEl.addEventListener('pointermove', onPointerMove);
    btnEl.addEventListener('pointerleave', onPointerLeave);
    return () => {
      if (pointerFrame !== null) cancelAnimationFrame(pointerFrame);
      btnEl.removeEventListener('pointermove', onPointerMove);
      btnEl.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  // Smooth 180deg flip transition on click / tap
  useEffect(() => {
    if (!flipRef.current) return;
    gsap.to(flipRef.current, {
      rotateY: flipped ? 180 : 0,
      duration: 0.72,
      ease: 'back.out(1.25)',
      overwrite: 'auto',
    });
  }, [flipped]);

  const handleToggleFlip = () => {
    setFlipped((prev) => !prev);
    if (hoverSwingRef.current) {
      gsap.fromTo(
        hoverSwingRef.current,
        { rotation: flipped ? 3.5 : -3.5 },
        {
          rotation: 0,
          duration: 1.1,
          ease: 'elastic.out(1, 0.35)',
          transformOrigin: '50% -120px',
          overwrite: 'auto',
        }
      );
    }
  };

  return (
    <div
      ref={pinWrapperRef}
      data-testid="execom-pin-wrapper"
      className="relative flex w-full flex-col items-center overflow-visible will-change-transform"
    >
      {/* Seamless upward IEEE blue lanyard strap anchored right to viewport top edge when pinned */}
      <div
        ref={topExtRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 hidden h-[20vh] w-[22px] -translate-x-1/2 border-x border-[#2F4F84] opacity-0 will-change-transform md:block"
        style={{
          backgroundColor: '#2F4F84',
          backgroundImage:
            'repeating-linear-gradient(135deg, rgba(47, 79, 132, 0.35) 0px, rgba(47, 79, 132, 0.35) 2px, transparent 2px, transparent 6px), repeating-linear-gradient(45deg, rgba(var(--ink-primary-rgb), 0.08) 0px, rgba(var(--ink-primary-rgb), 0.08) 2px, transparent 2px, transparent 6px)',
        }}
      />

      <div
        ref={containerRef}
        data-testid="execom-id-badge"
        className="relative flex w-full flex-col items-center overflow-visible select-none"
      >
        {/* Top Anchor Plate on Section Top Rule */}
        <div
          aria-hidden="true"
          className="flex h-3 w-12 items-center justify-center rounded-b-[4px] border-x border-b border-[#2F4F84] bg-[#2F4F84]"
        >
          <span className="h-1 w-5 rounded-full bg-[#2F4F84]" />
        </div>

        {/* Layer 1: Scroll Drop Wrapper */}
        <div ref={dropRef} className="flex flex-col items-center overflow-visible will-change-transform">
          {/* Layer 2: Damped Scroll Pendulum */}
          <div ref={pendulumRef} className="flex flex-col items-center overflow-visible will-change-transform">
            {/* Layer 3: Autonomous 4.5s Idle Breeze */}
            <div ref={breezeRef} className="flex flex-col items-center overflow-visible will-change-transform">
              {/* Layer 4: Scroll Velocity Pendulum Inertia (-8deg to +8deg) */}
              <div ref={scrollInertiaRef} className="flex flex-col items-center overflow-visible will-change-transform">
                {/* Layer 5: Interactive Spring Swing */}
                <div ref={hoverSwingRef} className="flex flex-col items-center overflow-visible will-change-transform">
                  {/* Woven Signature IEEE Lanyard Strap (22px wide) */}
                  <div
                    aria-hidden="true"
                    className="relative flex h-24 w-[22px] flex-col items-center justify-center overflow-hidden border-x border-[#2F4F84] sm:h-28"
                    style={{
                      backgroundColor: '#2F4F84',
                      backgroundImage:
                        'repeating-linear-gradient(135deg, rgba(47, 79, 132, 0.35) 0px, rgba(47, 79, 132, 0.35) 2px, transparent 2px, transparent 6px), repeating-linear-gradient(45deg, rgba(var(--ink-primary-rgb), 0.08) 0px, rgba(var(--ink-primary-rgb), 0.08) 2px, transparent 2px, transparent 6px)',
                    }}
                  >
                    <span
                      className="font-[var(--font-mono)] text-[7px] tracking-[0.18em] whitespace-nowrap text-[var(--text-primary)]/90 uppercase"
                      style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                    >
                      IEEE SB PRC • EXECOM ’26
                    </span>
                  </div>

                  {/* Matte Brushed Slate-Steel & IEEE Swivel Clasp Hardware */}
                  <div aria-hidden="true" className="relative z-10 -my-1 flex flex-col items-center">
                    <div
                      className="h-2.5 w-7 rounded-[2px] border border-[#2F4F84]"
                      style={{
                        background: 'linear-gradient(90deg, #2F4F84 0%, #2F4F84 50%, #2F4F84 100%)',
                      }}
                    />
                    <svg width="26" height="24" viewBox="0 0 26 24" fill="none" className="-mt-[1px]">
                      <defs>
                        <linearGradient id="ieeeCobaltClasp" x1="0" y1="0" x2="26" y2="24" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#2F4F84" />
                          <stop offset="48%" stopColor="#2F4F84" />
                          <stop offset="100%" stopColor="#2F4F84" />
                        </linearGradient>
                      </defs>
                      <rect x="9" y="0" width="8" height="5" rx="1.5" fill="url(#ieeeCobaltClasp)" stroke="var(--bg-primary)" strokeWidth="0.75" />
                      <path
                        d="M13 5 C17.5 5, 19 9, 17 13 C15.5 16, 10.5 16, 9 13 C7 9, 8.5 5, 13 5 Z"
                        stroke="url(#ieeeCobaltClasp)"
                        strokeWidth="2.4"
                        fill="none"
                      />
                      <rect x="5" y="14" width="16" height="8" rx="2" fill="url(#ieeeCobaltClasp)" stroke="var(--bg-primary)" strokeWidth="0.9" />
                      <circle cx="13" cy="18" r="1.4" fill="var(--bg-primary)" />
                    </svg>
                  </div>

                  {/* Perspective Stage for 3D Tilt & 180deg Flip */}
                  <div className="relative -mt-2" style={{ perspective: '1200px' }}>
                    <div ref={tiltRef} className="will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
                      <button
                        ref={cardBtnRef}
                        type="button"
                        data-cursor="view"
                        data-sfx="flip"
                        onClick={handleToggleFlip}
                        aria-pressed={flipped}
                        aria-label={
                          flipped
                            ? 'IEEE SB PRC Execom 26 ID Badge back view. Click to flip to front.'
                            : 'IEEE SB PRC Execom 26 ID Badge front view — Jinson James, Designer. Click to flip.'
                        }
                        className="group relative block w-[264px] touch-pan-y cursor-pointer border-0 bg-transparent p-0 text-left focus-visible:outline-offset-[6px] sm:w-[282px]"
                      >
                        <div
                          ref={flipRef}
                          className="relative aspect-[2/3] w-full will-change-transform"
                          style={{ transformStyle: 'preserve-3d' }}
                        >
                          {/* ======================== FRONT FACE (FULL-BLEED REAL PASS) ======================== */}
                          <div
                            className="absolute inset-0 overflow-hidden rounded-[10px] border border-[#2F4F84] bg-[var(--bg-elevated)] shadow-[0_28px_56px_rgba(18,16,16,0.62),0_0_28px_rgba(47,79,132,0.18)]"
                            style={{ backfaceVisibility: 'hidden' }}
                          >
                            <div
                              ref={sheenFrontRef}
                              aria-hidden="true"
                              className="pointer-events-none absolute -top-[120px] -left-[120px] z-20 h-[240px] w-[240px] rounded-full opacity-0 will-change-transform"
                              style={{
                                background:
                                  'radial-gradient(circle, rgba(var(--ink-primary-rgb), 0.16), rgba(var(--accent-secondary-rgb), 0.08) 46%, transparent 72%)',
                              }}
                            />
                            <img
                              src={idCardFrontSrc}
                              alt="IEEE SB PRC EXECOM '26 ID Card Front — Jinson James, Design Team"
                              loading="eager"
                              draggable={false}
                              className="block h-full w-full object-cover object-center select-none"
                            />
                          </div>

                          {/* ========================= BACK FACE (FULL-BLEED REAL PASS) ======================== */}
                          <div
                            className="absolute inset-0 overflow-hidden rounded-[10px] border border-[#2F4F84] bg-[var(--bg-elevated)] shadow-[0_28px_56px_rgba(18,16,16,0.62),0_0_28px_rgba(47,79,132,0.18)]"
                            style={{
                              backfaceVisibility: 'hidden',
                              transform: 'rotateY(180deg)',
                            }}
                          >
                            <div
                              ref={sheenBackRef}
                              aria-hidden="true"
                              className="pointer-events-none absolute -top-[120px] -left-[120px] z-20 h-[240px] w-[240px] rounded-full opacity-0 will-change-transform"
                              style={{
                                background:
                                  'radial-gradient(circle, rgba(var(--ink-primary-rgb), 0.16), rgba(var(--accent-secondary-rgb), 0.08) 46%, transparent 72%)',
                              }}
                            />
                            <img
                              src={idCardBackSrc}
                              alt="IEEE SB PRC EXECOM '26 ID Card Back — Jinson James, Design Team"
                              loading="eager"
                              draggable={false}
                              className="block h-full w-full object-cover object-center select-none"
                            />
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    data-sfx="flip"
                    onClick={handleToggleFlip}
                    className="micro-meta relative z-20 mt-4 inline-flex items-center gap-2 rounded-full border border-[#2F4F84] bg-[#2F4F84]/35 px-3.5 py-1.5 text-[0.66rem] text-[var(--text-primary)] transition-colors hover:border-[#2F4F84] hover:bg-[#2F4F84]/50"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#2F4F84]" aria-hidden="true" />
                    <span>{flipped ? 'Showing Back · Tap to Flip Front ↻' : 'Hover to Tilt · Tap Pass to Flip ↻'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
