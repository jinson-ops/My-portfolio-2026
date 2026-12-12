import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/gsapSetup';
import { SECTION_04_ROLES } from '../../data/portfolio';
import ExecomIdBadge from '../ui/ExecomIdBadge';

export default function CurrentRolesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const sectionHeadingRef = useRef<HTMLHeadingElement>(null);
  const cardTopRuleRef = useRef<HTMLSpanElement>(null);
  const statusBadgeRef = useRef<HTMLSpanElement>(null);
  const roleTitleRef = useRef<HTMLHeadingElement>(null);
  const orgRef = useRef<HTMLParagraphElement>(null);
  const kineticRuleRef = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const pillarsRef = useRef<HTMLUListElement>(null);
  const spotlightCardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const [spotlightActive, setSpotlightActive] = useState(false);
  const [figmaGuideActive, setFigmaGuideActive] = useState(false);

  // Sequential scroll-driven card & role assembly (scrub: 0.45)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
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
        tl.fromTo(kickerRef.current, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.25 }, 0);
      }

      if (sectionHeadingRef.current) {
        tl.fromTo(
          sectionHeadingRef.current,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.4 },
          0.08
        );
      }

      if (cardTopRuleRef.current) {
        tl.fromTo(
          cardTopRuleRef.current,
          { scaleX: 0 },
          { scaleX: 1, transformOrigin: 'left center', duration: 0.35 },
          0.16
        );
      }

      if (roleTitleRef.current) {
        tl.fromTo(
          roleTitleRef.current,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.4 },
          0.22
        );
      }

      if (statusBadgeRef.current && orgRef.current) {
        tl.fromTo(
          [statusBadgeRef.current, orgRef.current],
          { opacity: 0, scale: 0.86, y: 12 },
          { opacity: 1, scale: 1, y: 0, duration: 0.35, stagger: 0.08, ease: 'back.out(1.6)' },
          0.32
        );
      }

      if (kineticRuleRef.current) {
        tl.fromTo(
          kineticRuleRef.current,
          { scaleX: 0 },
          { scaleX: 1, transformOrigin: 'left center', duration: 0.35 },
          0.42
        );
      }

      if (descRef.current) {
        tl.fromTo(descRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35 }, 0.46);
      }

      if (pillarsRef.current) {
        const items = pillarsRef.current.querySelectorAll('li');
        if (items.length > 0) {
          tl.fromTo(
            items,
            { opacity: 0, x: -20, y: 14 },
            { opacity: 1, x: 0, y: 0, duration: 0.35, stagger: 0.14 },
            0.54
          );
        }
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const updateSpotlightCoords = (clientX: number, clientY: number) => {
    const el = spotlightCardRef.current;
    if (!el) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${clientX - rect.left}px`);
      el.style.setProperty('--spot-y', `${clientY - rect.top}px`);
      el.style.setProperty('--spot-opacity', '1');
    });
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    setSpotlightActive(true);
    updateSpotlightCoords(event.clientX, event.clientY);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    updateSpotlightCoords(event.clientX, event.clientY);
  };

  const handlePointerLeave = () => {
    setSpotlightActive(false);
    setFigmaGuideActive(false);
    const el = spotlightCardRef.current;
    if (el) el.style.setProperty('--spot-opacity', '0');
  };

  const { primaryRole, designHighlights } = SECTION_04_ROLES;

  return (
    <section
      ref={sectionRef}
      id="roles"
      aria-labelledby="roles-headline"
      className="relative overflow-x-clip border-t border-[var(--border-hairline)] px-6 py-24 sm:px-10 md:px-16 md:py-28"
    >
      {/* Background Parallax Editorial Watermark */}
      <span
        data-speed="0.82"
        aria-hidden="true"
        className="editorial-serif pointer-events-none absolute top-14 left-6 -z-10 select-none italic leading-none text-[var(--text-primary)]/[0.025] sm:left-12"
        style={{ fontSize: 'clamp(7rem, 16vw, 15rem)' }}
      >
        04
      </span>

      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-start gap-12 overflow-visible md:grid-cols-12 md:gap-10 lg:gap-14">
        {/* Left Column (Cols 1–7): Section Index, Headline & Pure Graphic Design Role Spotlight */}
        <div
          data-velocity-skew
          data-recess-stage
          className="overflow-visible will-change-transform md:col-span-7"
        >
          <div className="mb-10">
            <p
              ref={kickerRef}
              className="mb-5 flex items-baseline gap-2.5 text-[var(--text-secondary)]"
            >
              <span className="editorial-serif text-2xl italic text-[var(--accent-primary)]">
                04
              </span>
              <span className="micro-meta">/ CURRENT ROLES</span>
            </p>

            <h2
              ref={sectionHeadingRef}
              id="roles-headline"
              className="section-display text-[var(--text-primary)]"
            >
              {SECTION_04_ROLES.headline}
            </h2>

            <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
              <span className="micro-meta text-[0.72rem] text-[var(--text-secondary)]">
                Designer — IEEE SB PRC EXECOM ’26
              </span>
            </div>
          </div>

          <div
            ref={spotlightCardRef}
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onFocus={() => setSpotlightActive(true)}
            onBlur={() => setSpotlightActive(false)}
            className={`spotlight-surface architectural-panel relative rounded-[4px] border bg-[var(--bg-elevated)] p-7 transition-colors duration-300 sm:p-10 md:p-11 ${
              figmaGuideActive
                ? 'border-[var(--accent-primary)]/75'
                : 'border-[var(--border-hairline)] hover:border-[var(--accent-primary)]/40'
            }`}
          >
            {/* Top Border Draw */}
            <span
              ref={cardTopRuleRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 left-0 h-[1.5px] bg-[var(--accent-primary)]/70"
            />

            {/* Figma Poster Grid & Alignment Guides Preview */}
            {figmaGuideActive && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
                <span className="absolute -top-[4px] -left-[4px] h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
                <span className="absolute -top-[4px] -right-[4px] h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
                <span className="absolute -bottom-[4px] -left-[4px] h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
                <span className="absolute -right-[4px] -bottom-[4px] h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
                <span className="absolute top-1/2 right-0 left-0 h-[1px] border-t border-dashed border-[var(--accent-primary)]/25" />
                <span className="absolute top-0 bottom-0 left-1/2 w-[1px] border-l border-dashed border-[var(--accent-primary)]/25" />
                <span className="micro-meta absolute -top-6 right-2 rounded-[2px] bg-[var(--accent-primary)] px-2 py-0.5 text-[0.62rem] text-[var(--bg-primary)]">
                  FIGMA • PRINT GRID
                </span>
              </div>
            )}

            {/* Status & Poster Grid Inspect Toggle */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
              <span
                ref={statusBadgeRef}
                className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--accent-primary)]/45 bg-[var(--bg-surface-subtle)] px-3 py-1.5"
              >
                <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" aria-hidden="true" />
                <span className="micro-meta text-[0.7rem] text-[var(--text-primary)]">
                  {primaryRole.statusBadge}
                </span>
              </span>

              <button
                type="button"
                onMouseEnter={() => setFigmaGuideActive(true)}
                onFocus={() => setFigmaGuideActive(true)}
                onClick={() => setFigmaGuideActive((prev) => !prev)}
                aria-pressed={figmaGuideActive}
                className={`micro-meta cursor-pointer rounded-[3px] border px-3 py-1 text-[0.66rem] transition-colors ${
                  figmaGuideActive
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--bg-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/60 hover:text-[var(--text-primary)]'
                }`}
              >
                Figma Grid Guides
              </button>
            </div>

            {/* Role + Organization Lockup */}
            <div className="relative z-10 mt-10">
              <h3
                ref={roleTitleRef}
                className="font-[var(--font-display)] text-[clamp(2rem,1.4rem+2.2vw,3.15rem)] leading-[1.04] font-extrabold tracking-[-0.025em] text-[var(--text-primary)]"
              >
                {primaryRole.roleTitle}
              </h3>

              <p
                ref={orgRef}
                className="editorial-serif mt-2 text-[clamp(1.65rem,1.25rem+1.4vw,2.3rem)] leading-[1.1] italic text-[var(--accent-primary)]"
              >
                {primaryRole.organization}
              </p>

              <span
                ref={kineticRuleRef}
                aria-hidden="true"
                className="mt-7 block h-[1px] w-full bg-[var(--border-hairline)]"
              />

              <div ref={descRef}>
                <p className="micro-meta mt-5 text-[0.75rem] text-[var(--accent-secondary)]">
                  {primaryRole.organizationFull}
                </p>
                <p className="editorial-body mt-5 text-[1.03rem]">{primaryRole.description}</p>
              </div>
            </div>

            {/* Pure Graphic & Poster Design Highlights */}
            <div className="relative z-10 mt-10 border-t border-[var(--border-hairline)] pt-7">
              <p className="micro-meta mb-4 text-[0.7rem] text-[var(--text-secondary)]">
                GRAPHIC &amp; POSTER DESIGN FOCUS
              </p>

              <ul ref={pillarsRef} className="grid grid-cols-1 gap-3.5">
                {designHighlights.map((item, index) => (
                  <li
                    key={item.title}
                    className={`rounded-[4px] border bg-[var(--bg-surface-subtle)] px-4 py-4 transition-[transform,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[var(--accent-primary)]/50 ${
                      spotlightActive
                        ? '-translate-y-0.5 border-[var(--accent-secondary)]/35'
                        : 'translate-y-0 border-[var(--border-hairline)]'
                    }`}
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="micro-meta shrink-0 text-[0.72rem] text-[var(--accent-primary)]">
                        0{index + 1}
                      </span>
                      <span className="font-[var(--font-display)] text-[1.02rem] font-bold text-[var(--text-primary)]">
                        {item.title}
                      </span>
                    </div>
                    <p className="mt-1.5 pl-7 font-[var(--font-sans)] text-[0.92rem] leading-[1.58] text-[var(--text-secondary)]">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column (Cols 8–12): Pinned Scroll-Follow Hanging EXECOM '26 ID Card */}
        <div className="relative z-10 mb-12 flex flex-col items-center justify-start overflow-visible pt-4 md:mb-16 md:-mt-28 md:col-span-5 md:pt-0">
          <div className="w-full overflow-visible border-t border-[var(--border-hairline)] md:border-t-0">
            <ExecomIdBadge sectionRef={sectionRef} />
          </div>
        </div>
      </div>
    </section>
  );
}
