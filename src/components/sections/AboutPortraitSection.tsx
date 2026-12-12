import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from '../../lib/gsapSetup';
import { SECTION_02_ABOUT, SITE_META } from '../../data/portfolio';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

function EditorialPortraitFallback() {
  return (
    <svg
      viewBox="0 0 420 460"
      fill="none"
      role="img"
      aria-label="Editorial portrait placeholder for Jinson James"
      className="absolute inset-0 h-full w-full object-contain object-bottom select-none"
    >
      <path
        d="M210 92C176 92 151 119 151 154C151 186 171 214 202 219V236C142 246 88 286 64 356L38 460H382L356 356C332 286 278 246 218 236V219C249 214 269 186 269 154C269 119 244 92 210 92Z"
        fill="var(--text-secondary)"
        fillOpacity="0.2"
      />
      <path
        d="M64 356C88 286 142 246 202 236V219C171 214 151 186 151 154C151 119 176 92 210 92C244 92 269 119 269 154C269 186 249 214 218 219V236C278 246 332 286 356 356"
        stroke="var(--accent-primary)"
        strokeOpacity="0.6"
        strokeWidth="1.4"
      />
    </svg>
  );
}

const magazinePages = [
  { stock: 'bg-[var(--magazine-cover-stock)]', depth: 6, cover: true },
  { stock: 'bg-[var(--magazine-inner-stock-one)]', depth: 4, cover: false },
  { stock: 'bg-[var(--magazine-inner-stock-two)]', depth: 2, cover: false },
] as const;

export default function AboutPortraitSection() {
  const prefersReduced = usePrefersReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bioContainerRef = useRef<HTMLDivElement>(null);
  const narrativeNoteRef = useRef<HTMLDivElement>(null);
  const portraitStageRef = useRef<HTMLDivElement>(null);
  const portraitTiltRef = useRef<HTMLDivElement>(null);
  const pageSheetRefs = useRef<Array<HTMLDivElement | null>>([]);
  const foldShadowRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [sourceIndex, setSourceIndex] = useState(0);

  const headlineWords = useMemo(() => SECTION_02_ABOUT.headline.split(' '), []);
  const leadWords = useMemo(() => SECTION_02_ABOUT.leadLine.split(' '), []);
  const paragraphWordLists = useMemo(
    () => SECTION_02_ABOUT.bioParagraphs.map((paragraph) => paragraph.split(' ')),
    []
  );
  const activePortraitSrc =
    sourceIndex < SITE_META.portraitSources.length
      ? SITE_META.portraitSources[sourceIndex]
      : null;
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
      // Scroll-scrubbed sequential assembly for the editorial narrative.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 84%',
          end: 'center 52%',
          scrub: 0.45,
          fastScrollEnd: true,
          preventOverlaps: true,
        },
      });

      if (kickerRef.current) {
        tl.fromTo(
          kickerRef.current,
          { opacity: 0, x: -24 },
          { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out' },
          0
        );
      }

      if (headlineRef.current) {
        const hWords = headlineRef.current.querySelectorAll('.about-h-word');
        if (hWords.length > 0) {
          tl.fromTo(
            hWords,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.08,
              ease: 'power3.out',
            },
            0.08
          );
        }
      }

      if (bioContainerRef.current) {
        tl.fromTo(
          bioContainerRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.42 },
          0.2
        );
      }

      if (narrativeNoteRef.current) {
        tl.fromTo(
          narrativeNoteRef.current,
          { opacity: 0, x: -20 },
          { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out' },
          0.42
        );
      }

      // 2. Word-by-word scroll illumination across both personal narrative paragraphs
      if (bioContainerRef.current) {
        const wordSpans = bioContainerRef.current.querySelectorAll('.bio-scrub-word');
        if (wordSpans.length > 0) {
          gsap.fromTo(
            wordSpans,
            { opacity: 0.62 },
            {
              opacity: 1,
              stagger: 0.035,
              ease: 'none',
              scrollTrigger: {
                trigger: bioContainerRef.current,
                start: 'top 86%',
                end: 'bottom 52%',
                scrub: 0.5,
                fastScrollEnd: true,
                preventOverlaps: true,
              },
            }
          );
        }
      }

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const stage = portraitStageRef.current;
    if (!stage) return undefined;

    const pagePhases = [
      { start: 0, end: 0.45, depth: 6 },
      { start: 0.25, end: 0.72, depth: 4 },
      { start: 0.5, end: 0.95, depth: 2 },
    ];
    let frame: number | null = null;
    const updatePages = () => {
      frame = null;
      const rect = stage.getBoundingClientRect();
      const startY = window.innerHeight * 0.85;
      const endY = window.innerHeight * 0.3;
      const progress = prefersReduced
        ? 1
        : Math.max(0, Math.min(1, (startY - rect.top) / (startY - endY)));

      pagePhases.forEach((phase, index) => {
        const sheet = pageSheetRefs.current[index];
        if (!sheet) return;
        const phaseProgress = Math.max(
          0,
          Math.min(1, (progress - phase.start) / (phase.end - phase.start))
        );
        const angle = -165 * phaseProgress;
        const fade = Math.max(0, Math.min(1, (Math.abs(angle) - 95) / 70));
        sheet.style.transform = `rotateY(${angle}deg) translateZ(${phase.depth}px)`;
        sheet.style.opacity = String(1 - fade);

        const foldShadow = foldShadowRefs.current[index];
        if (foldShadow) foldShadow.style.opacity = String(phaseProgress * 0.5);
      });
    };
    const scheduleUpdate = () => {
      if (frame === null) frame = window.requestAnimationFrame(updatePages);
    };

    scheduleUpdate();
    if (!prefersReduced) {
      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate, { passive: true });
    }

    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [prefersReduced]);

  // Batch desktop pointer tilt updates without adding touch listeners.
  useEffect(() => {
    const tiltTarget = portraitTiltRef.current;
    if (!tiltTarget) return undefined;

    const rotX = gsap.quickTo(tiltTarget, 'rotateX', { duration: 0.5, ease: 'power3.out' });
    const rotY = gsap.quickTo(tiltTarget, 'rotateY', { duration: 0.5, ease: 'power3.out' });

    let pointerFrame: number | null = null;
    let pointerPoint: { x: number; y: number } | null = null;

    const processPointerMove = () => {
      pointerFrame = null;
      if (!pointerPoint) return;
      const { x, y } = pointerPoint;
      const portraitRect = tiltTarget.getBoundingClientRect();
      if (!window.matchMedia('(min-width: 768px)').matches) return;

      const portraitX = (x - portraitRect.left) / Math.max(1, portraitRect.width) - 0.5;
      const portraitY = (y - portraitRect.top) / Math.max(1, portraitRect.height) - 0.5;
      if (!prefersReduced) {
        rotY(portraitX * 8);
        rotX(-portraitY * 8);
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
      rotX(0);
      rotY(0);
    };

    tiltTarget.addEventListener('pointermove', onPointerMove, { passive: true });
    tiltTarget.addEventListener('pointerleave', onPointerLeave);
    return () => {
      if (pointerFrame !== null) window.cancelAnimationFrame(pointerFrame);
      tiltTarget.removeEventListener('pointermove', onPointerMove);
      tiltTarget.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [prefersReduced]);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-headline"
      className="relative overflow-x-clip border-t border-[var(--border-hairline)] px-6 pt-24 pb-20 sm:px-10 md:px-16 md:py-24"
    >
      <div
        data-recess-stage
        className="mx-auto grid min-h-[85vh] w-full max-w-[1200px] grid-cols-1 items-center gap-14 will-change-transform lg:grid-cols-12 lg:gap-12"
      >
        {/* Columns 1–6: Purely Human Personal Narrative */}
        <div data-velocity-skew className="lg:col-span-6">
          <p
            ref={kickerRef}
            className="mb-5 flex items-baseline gap-2.5 text-[var(--text-secondary)]"
          >
            <span className="editorial-serif text-2xl italic text-[var(--accent-primary)]">
              02
            </span>
            <span className="micro-meta">/ ABOUT ME</span>
          </p>

          <h2
            ref={headlineRef}
            id="about-headline"
            className="section-display flex flex-wrap gap-x-[0.26em] text-[var(--text-primary)]"
          >
            {headlineWords.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="about-h-word inline-block will-change-[transform,opacity]"
              >
                {word}
              </span>
            ))}
          </h2>

          <div ref={bioContainerRef} data-speed="1.05" className="mt-8 space-y-5">
            <p className="max-w-[50ch] font-[var(--font-sans)] text-[clamp(1.16rem,1.04rem+0.62vw,1.48rem)] font-medium leading-[1.48] tracking-[-0.015em]">
              {leadWords.map((word, wIdx) => (
                <span
                  key={`lead-${wIdx}-${word}`}
                  className="bio-scrub-word inline-block text-[var(--text-primary)]"
                >
                  {word}&nbsp;
                </span>
              ))}
            </p>

            {paragraphWordLists.map((words, pIdx) => (
              <p
                key={pIdx}
                className="editorial-body text-[clamp(1rem,0.94rem+0.35vw,1.18rem)] leading-[1.68]"
              >
                {words.map((word, wIdx) => (
                  <span
                    key={`${pIdx}-${wIdx}-${word}`}
                    className="bio-scrub-word inline-block text-[var(--text-primary)]"
                  >
                    {word}&nbsp;
                  </span>
                ))}
              </p>
            ))}
          </div>

          <div
            ref={narrativeNoteRef}
            className="mt-10 flex items-center gap-4 border-t border-[var(--border-hairline)] pt-5"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" aria-hidden="true" />
            <span className="micro-meta text-[0.72rem] text-[var(--text-secondary)]">
              Kerala, India · Minimalist Design &amp; Visual Editing
            </span>
          </div>
        </div>

        {/* Columns 7–12: Editorial magazine portrait */}
        <div className="relative flex items-center justify-center lg:col-span-6">
          <div
            data-cursor="view"
            className="relative flex w-full max-w-[500px] items-center justify-center py-10 sm:py-12"
          >
            <div
              ref={portraitStageRef}
              className="relative mx-auto aspect-[3/4] w-full max-w-[300px] select-none touch-pan-y overflow-visible sm:max-w-[340px] md:max-w-[360px]"
              style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
            >
              <div
                ref={portraitTiltRef}
                className="relative h-full w-full transform-gpu will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 rounded-r-lg rounded-l-[2px] border-r border-b border-[#E85A2A]/25 bg-[var(--magazine-paper-edge)]"
                  style={{ transform: 'translate3d(4px, 4px, -2px)' }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[1] rounded-r-lg rounded-l-[2px] border-r border-b border-[#E85A2A]/25 bg-[var(--magazine-paper-edge)]"
                  style={{ transform: 'translate3d(2px, 2px, -1px)' }}
                />

                <article
                  aria-label="Jinson James — Visual Designer and Video Editor"
                  className="relative z-10 h-full w-full overflow-hidden rounded-r-lg rounded-l-[2px] border border-[#E85A2A]/25 bg-[var(--bg-elevated)] shadow-xl"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  {activePortraitSrc ? (
                    <img
                      src={activePortraitSrc}
                      alt={SITE_META.portraitAlt}
                      width={460}
                      height={540}
                      loading="eager"
                      draggable={false}
                      onError={() => setSourceIndex((prev) => prev + 1)}
                      className="absolute inset-0 h-full w-full object-cover object-bottom select-none"
                    />
                  ) : (
                    <EditorialPortraitFallback />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#121010]/70 via-transparent to-[#121010]/65"
                  />
                  <header className="absolute inset-x-5 top-5 z-10 flex items-start justify-between gap-3 text-[#FAF8F5]">
                    <h3 className="font-[var(--font-instrument)] text-[1.65rem] leading-none tracking-[0.08em] text-[#E85A2A]">
                      JINSON
                    </h3>
                    <p className="pt-1 text-right font-[var(--font-mono)] text-[9px] tracking-[0.14em] uppercase">
                      ISSUE 01 • 2026
                    </p>
                  </header>
                  <p className="absolute bottom-5 left-5 z-10 font-[var(--font-mono)] text-[9px] tracking-[0.16em] text-[#FAF8F5]/90 uppercase">
                    DESIGNER &amp; EDITOR
                  </p>
                </article>

                {magazinePages.map((page, index) => (
                  <div
                    key={page.stock}
                    ref={(element) => {
                      pageSheetRefs.current[index] = element;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 origin-left rounded-r-lg rounded-l-[2px] will-change-[transform,opacity]"
                    style={{
                      zIndex: 20 + magazinePages.length - index,
                      transform: `rotateY(0deg) translateZ(${page.depth}px)`,
                      transformStyle: 'preserve-3d',
                      opacity: 1,
                    }}
                  >
                    <div
                      className={`absolute inset-0 rounded-r-lg rounded-l-[2px] border border-[#E85A2A]/15 ${page.stock}`}
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      {page.cover ? (
                        <div className="absolute inset-x-6 top-7">
                          <p className="font-[var(--font-mono)] text-[9px] tracking-[0.2em] text-[var(--text-secondary)] uppercase">
                            PORTFOLIO // 2026
                          </p>
                          <span className="mt-3 block h-px w-full bg-[#E85A2A]/20" />
                        </div>
                      ) : (
                        <div className="absolute inset-x-7 top-8 bottom-8">
                          <span className="absolute top-0 left-0 h-px w-full bg-[#E85A2A]/20" />
                          <span className="absolute top-3 bottom-10 left-0 w-px bg-[#E85A2A]/15" />
                          <span className="absolute top-1 right-0 h-1 w-12 bg-[#E85A2A]/15" />
                          <span className="absolute bottom-0 left-0 h-px w-full bg-[#E85A2A]/15" />
                        </div>
                      )}
                    </div>
                    <div
                      className="absolute inset-0 rounded-r-lg rounded-l-[2px] border border-[#E85A2A]/15 bg-[var(--magazine-inner-stock-one)]"
                      style={{
                        transform: 'rotateY(180deg) translateZ(0.5px)',
                        backfaceVisibility: 'hidden',
                      }}
                    >
                      <div className="absolute inset-x-7 top-8 bottom-8">
                        <span className="absolute top-0 left-0 h-px w-full bg-[#E85A2A]/15" />
                        <span className="absolute top-3 bottom-10 left-0 w-px bg-[#E85A2A]/10" />
                        <span className="absolute bottom-0 left-0 h-px w-full bg-[#E85A2A]/15" />
                      </div>
                    </div>
                    <div
                      ref={(element) => {
                        foldShadowRefs.current[index] = element;
                      }}
                      className="pointer-events-none absolute inset-0"
                      style={{
                        opacity: 0,
                        background:
                          'linear-gradient(90deg, rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.12) 10%, transparent 36%)',
                      }}
                    />
                  </div>
                ))}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-30 w-3 bg-gradient-to-r from-black/35 via-white/10 to-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
