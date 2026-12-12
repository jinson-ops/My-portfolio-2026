import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EDITORIAL_EASE, gsap, ScrollTrigger } from '../../lib/gsapSetup';
import { SECTION_03_EDUCATION } from '../../data/portfolio';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface SampledDot {
  cx: number;
  cy: number;
}

interface PathGeometry {
  width: number;
  height: number;
  d: string;
  dots: SampledDot[];
}

const DOT_COUNT = 28;

/** Computes element center relative to ancestor using layout offsets (immune to GSAP transforms). */
function getLayoutCenter(el: HTMLElement, ancestor: HTMLElement): { x: number; y: number } {
  let x = el.offsetWidth / 2;
  let y = el.offsetHeight / 2;
  let cur: HTMLElement | null = el;
  while (cur && cur !== ancestor) {
    x += cur.offsetLeft;
    y += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

export default function EducationJourneySection() {
  const prefersReduced = usePrefersReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const timelineWrapRef = useRef<HTMLDivElement>(null);
  const cardOneInnerRef = useRef<HTMLDivElement>(null);
  const cardOneTopRuleRef = useRef<HTMLSpanElement>(null);
  const cardTwoInnerRef = useRef<HTMLDivElement>(null);
  const startNodeRef = useRef<HTMLSpanElement>(null);
  const endNodeRef = useRef<HTMLSpanElement>(null);
  const dotElsRef = useRef<(SVGCircleElement | null)[]>([]);
  const beaconRef = useRef<SVGCircleElement>(null);
  const beaconHaloRef = useRef<SVGCircleElement>(null);
  const litOneRef = useRef<boolean>(false);
  const litTwoRef = useRef<boolean>(false);

  const [geometry, setGeometry] = useState<PathGeometry | null>(null);
  const [nodeOneLit, setNodeOneLit] = useState<boolean>(false);
  const [nodeTwoLit, setNodeTwoLit] = useState<boolean>(false);

  const computeGeometry = useCallback(() => {
    const wrap = timelineWrapRef.current;
    const startEl = startNodeRef.current;
    const endEl = endNodeRef.current;
    if (!wrap || !startEl || !endEl) return;

    const width = Math.max(1, Math.round(wrap.offsetWidth));
    const height = Math.max(1, Math.round(wrap.offsetHeight));

    const p1 = getLayoutCenter(startEl, wrap);
    const p2 = getLayoutCenter(endEl, wrap);

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;

    const isHorizontalSplit = Math.abs(dx) > 48;
    const d = isHorizontalSplit
      ? `M ${p1.x} ${p1.y} C ${p1.x + dx * 0.56} ${p1.y}, ${p2.x - dx * 0.56} ${p2.y}, ${p2.x} ${p2.y}`
      : `M ${p1.x} ${p1.y} C ${p1.x - 18} ${p1.y + dy * 0.34}, ${p2.x + 22} ${p1.y + dy * 0.66}, ${p2.x} ${p2.y}`;

    const svgNS = 'http://www.w3.org/2000/svg';
    const tempPath = document.createElementNS(svgNS, 'path');
    tempPath.setAttribute('d', d);
    const totalLen = tempPath.getTotalLength();

    const dots: SampledDot[] = [];
    for (let i = 0; i < DOT_COUNT; i++) {
      const pt = tempPath.getPointAtLength((i / (DOT_COUNT - 1)) * totalLen);
      dots.push({ cx: pt.x, cy: pt.y });
    }

    setGeometry({ width, height, d, dots });
  }, []);

  useLayoutEffect(() => {
    computeGeometry();

    const section = sectionRef.current;
    const wrap = timelineWrapRef.current;
    if (!wrap) return undefined;

    let debounceTimer: number | null = null;
    let geometryFrame: number | null = null;
    const scheduleRecalcAndRefresh = () => {
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        geometryFrame = window.requestAnimationFrame(() => {
          geometryFrame = null;
          computeGeometry();
          ScrollTrigger.refresh();
        });
      }, 110);
    };

    const ro = new ResizeObserver(scheduleRecalcAndRefresh);
    ro.observe(wrap);
    if (section) ro.observe(section);

    window.addEventListener('resize', scheduleRecalcAndRefresh, { passive: true });

    const mq = window.matchMedia('(min-width: 768px)');
    mq.addEventListener('change', scheduleRecalcAndRefresh);

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          computeGeometry();
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      cancelled = true;
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      if (geometryFrame !== null) window.cancelAnimationFrame(geometryFrame);
      ro.disconnect();
      window.removeEventListener('resize', scheduleRecalcAndRefresh);
      mq.removeEventListener('change', scheduleRecalcAndRefresh);
    };
  }, [computeGeometry]);

  // Chronological build: Header + Card 01 wipe -> 28-dot sequential scrub -> Card 02 destination unlock
  useEffect(() => {
    const section = sectionRef.current;
    const wrap = timelineWrapRef.current;
    if (!section || !wrap || !geometry) return undefined;

    const validDots = dotElsRef.current.slice(0, DOT_COUNT).filter(Boolean) as SVGCircleElement[];
    if (validDots.length === 0) return undefined;

    // Reset Card 02 to dimmed/unbuilt until Dot 28 arrives
    if (cardTwoInnerRef.current) {
      gsap.set(cardTwoInnerRef.current, { opacity: 0.15, y: 30, scale: 0.96 });
    }

    // Initialize all 28 dots invisible before scrolling
    gsap.set(validDots, {
      opacity: 0,
      scale: 0,
      transformOrigin: 'center center',
      transformBox: 'fill-box',
    });

    if (beaconRef.current) beaconRef.current.style.opacity = '0';
    if (beaconHaloRef.current) beaconHaloRef.current.style.opacity = '0';

    const ctx = gsap.context(() => {
      // 1. Card 01 chronological clipPath wipe & border draw
      const headerTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 86%',
          end: 'top 52%',
          scrub: 0.4,
          fastScrollEnd: true,
          preventOverlaps: true,
        },
      });

      if (kickerRef.current) {
        headerTl.fromTo(
          kickerRef.current,
          { opacity: 0, x: -24 },
          { opacity: 1, x: 0, duration: 0.35 },
          0
        );
      }

      if (headlineRef.current) {
        headerTl.fromTo(
          headlineRef.current,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.5 },
          0.1
        );
      }

      if (cardOneInnerRef.current) {
        headerTl.fromTo(
          cardOneInnerRef.current,
          { opacity: 0, x: -24 },
          { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' },
          0.25
        );
      }

      if (cardOneTopRuleRef.current) {
        headerTl.fromTo(
          cardOneTopRuleRef.current,
          { scaleX: 0 },
          { scaleX: 1, transformOrigin: 'left center', duration: 0.5 },
          0.35
        );
      }

      // 2. True Scroll-Driven 28-Dot One-by-One Spawn (scrub: 0.4, reversible on scroll back)
      const dotsTl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start: 'top 68%',
          end: 'bottom 66%',
          scrub: 0.4,
          fastScrollEnd: true,
          preventOverlaps: true,
          onUpdate: (self) => {
            const p = self.progress;

            const nextOne = p >= 0.02;
            if (nextOne !== litOneRef.current) {
              litOneRef.current = nextOne;
              setNodeOneLit(nextOne);
            }

            // Position lead beacon dot onto newest spawned dot
            const activeIdx = Math.min(
              DOT_COUNT - 1,
              Math.max(0, Math.round(p * (DOT_COUNT - 1)))
            );
            const targetPt = geometry.dots[activeIdx];
            const showBeacon = p > 0.01 && p < 0.985;
            if (targetPt) {
              const cx = targetPt.cx.toFixed(2);
              const cy = targetPt.cy.toFixed(2);
              if (beaconRef.current) {
                beaconRef.current.setAttribute('cx', cx);
                beaconRef.current.setAttribute('cy', cy);
                beaconRef.current.style.opacity = showBeacon ? '1' : '0';
              }
              if (beaconHaloRef.current) {
                beaconHaloRef.current.setAttribute('cx', cx);
                beaconHaloRef.current.setAttribute('cy', cy);
                beaconHaloRef.current.style.opacity = showBeacon ? '1' : '0';
              }
            }

            // Destination lock: Card 02 remains dimmed until Dot 28 reaches it
            const arrived = p >= 0.94;
            if (arrived !== litTwoRef.current) {
              litTwoRef.current = arrived;
              setNodeTwoLit(arrived);
              if (cardTwoInnerRef.current) {
                if (arrived) {
                  gsap.to(cardTwoInnerRef.current, {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.55,
                    ease: EDITORIAL_EASE,
                    overwrite: 'auto',
                  });
                } else {
                  gsap.to(cardTwoInnerRef.current, {
                    opacity: 0.15,
                    y: 30,
                    scale: 0.96,
                    duration: 0.4,
                    ease: 'power2.out',
                    overwrite: 'auto',
                  });
                }
              }
            }
          },
        },
      });

      dotsTl.to(validDots, {
        keyframes: [
          { opacity: 0.85, scale: 1.18, duration: 0.14, ease: 'sine.inOut' },
          { opacity: 1, scale: 1.0, duration: 0.14, ease: 'sine.inOut' },
        ],
        stagger: {
          each: 0.028,
          from: 'start',
        },
      });
    }, sectionRef);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [geometry]);

  // Continuous travelling light pulse along the 28 completed dots once connected
  useEffect(() => {
    if (!nodeTwoLit || !geometry || prefersReduced) return undefined;

    const validDots = dotElsRef.current.slice(0, DOT_COUNT).filter(Boolean) as SVGCircleElement[];
    if (validDots.length === 0) return undefined;

    const pulseProxy = { idx: -3 };
    const tween = gsap.to(pulseProxy, {
      idx: DOT_COUNT + 3,
      duration: 2.2,
      repeat: -1,
      repeatDelay: 0.8,
      ease: 'none',
      onUpdate: () => {
        if (!litTwoRef.current) return;
        for (let i = 0; i < validDots.length; i++) {
          const dist = Math.abs(i - pulseProxy.idx);
          const boost = dist < 2.2 ? (1 - dist / 2.2) * 0.65 : 0;
          validDots[i].style.opacity = String(0.65 + boost * 0.35);
        }
      },
    });

    return () => {
      tween.kill();
      validDots.forEach((dot) => {
        dot.style.opacity = '1';
      });
    };
  }, [nodeTwoLit, geometry, prefersReduced]);

  const [firstNode, secondNode] = SECTION_03_EDUCATION.nodes;

  return (
    <section
      ref={sectionRef}
      id="education"
      aria-labelledby="education-headline"
      className="relative overflow-x-clip border-t border-[var(--border-hairline)] px-6 py-24 sm:px-10 md:px-16 md:py-36"
    >
      {/* Background Parallax Editorial Watermark */}
      <span
        data-speed="0.82"
        aria-hidden="true"
        className="editorial-serif pointer-events-none absolute top-14 right-8 -z-10 select-none italic leading-none text-[var(--text-primary)]/[0.025] md:right-16"
        style={{ fontSize: 'clamp(7rem, 16vw, 15rem)' }}
      >
        03
      </span>

      <div data-recess-stage className="mx-auto w-full max-w-[1200px] will-change-transform">
        {/* Left-Aligned Section Heading */}
        <div data-velocity-skew className="mb-16 max-w-2xl md:mb-24">
          <p
            ref={kickerRef}
            className="mb-4 flex items-baseline gap-2.5 text-[var(--text-secondary)]"
          >
            <span className="editorial-serif text-2xl italic text-[var(--accent-primary)]">
              03
            </span>
            <span className="micro-meta">/ EDUCATION</span>
          </p>
          <h2
            ref={headlineRef}
            id="education-headline"
            className="section-display text-[var(--text-primary)]"
          >
            {SECTION_03_EDUCATION.headline}
          </h2>
        </div>

        {/* Connected Start -> Destination Timeline Canvas */}
        <div ref={timelineWrapRef} className="relative mx-auto w-full max-w-[1140px]">
          {geometry && (
            <svg
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              width={geometry.width}
              height={geometry.height}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
            >
              {/* 28 Discrete SVG Circles spawning one-by-one strictly on scroll */}
              {geometry.dots.map((pt, idx) => (
                <circle
                  key={`${idx}-${Math.round(pt.cx)}-${Math.round(pt.cy)}`}
                  ref={(el) => {
                    dotElsRef.current[idx] = el;
                  }}
                  cx={pt.cx}
                  cy={pt.cy}
                  r="3.5"
                  fill="var(--accent-primary)"
                  style={{
                    transformBox: 'fill-box',
                    transformOrigin: 'center center',
                  }}
                />
              ))}

              {/* Bright Terracotta Lead Beacon Dot riding the newest spawned dot */}
              <circle
                ref={beaconHaloRef}
                cx={geometry.dots[0]?.cx ?? 0}
                cy={geometry.dots[0]?.cy ?? 0}
                r="11"
                fill="rgba(var(--accent-rgb), 0.22)"
                stroke="var(--accent-primary)"
                strokeOpacity="0.75"
                strokeWidth="1.25"
              />
              <circle
                ref={beaconRef}
                data-testid="education-lead-beacon"
                cx={geometry.dots[0]?.cx ?? 0}
                cy={geometry.dots[0]?.cy ?? 0}
                r="6"
                fill="var(--accent-primary)"
              />
            </svg>
          )}

          {/* 12-Column Asymmetric Layout of Start & Destination Milestones */}
          <div className="relative z-20 grid grid-cols-1 gap-y-20 pl-8 md:grid-cols-12 md:gap-y-0 md:pl-0">
            {/* Milestone 01 — START (Higher Secondary School) */}
            <article data-velocity-skew className="relative md:col-span-5 md:col-start-1">
              <div
                ref={cardOneInnerRef}
                className={`architectural-panel group relative rounded-[4px] border bg-[var(--bg-elevated)] p-7 transition-colors duration-400 sm:p-9 ${
                  nodeOneLit
                    ? 'border-[var(--accent-primary)]/50 shadow-[0_18px_40px_rgba(18,16,16,0.45)]'
                    : 'border-[var(--border-hairline)]'
                }`}
              >
                <span
                  ref={cardOneTopRuleRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 left-0 h-[1.5px] bg-[var(--accent-primary)]/70"
                />

                {/* Static Exit Anchor Node */}
                <span
                  ref={startNodeRef}
                  aria-hidden="true"
                  className={`absolute top-9 -left-8 flex h-4 w-4 items-center justify-center rounded-full border transition-[border-color,background-color] duration-500 md:top-1/2 md:right-[-8px] md:left-auto md:-translate-y-1/2 ${
                    nodeOneLit
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-primary)] shadow-[0_0_0_5px_rgba(var(--accent-rgb),0.2)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-primary)]'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full transition-colors duration-500 ${
                      nodeOneLit ? 'bg-[var(--accent-primary)]' : 'bg-[var(--text-muted)]'
                    }`}
                  />
                </span>

                <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
                  <span className="editorial-serif text-3xl italic text-[var(--accent-primary)]">
                    {firstNode.step}
                  </span>
                </div>

                <h3 className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
                  {firstNode.title}
                </h3>

                <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="education-institution text-sm font-medium sm:text-base">
                    {firstNode.subtitle}
                  </p>
                  <span className="micro-meta shrink-0 text-[0.7rem] text-[var(--text-secondary)]">
                    {firstNode.period}
                  </span>
                </div>

                <p className="editorial-body mt-5 text-[0.98rem]">{firstNode.note}</p>
              </div>
            </article>

            {/* Milestone 02 — DESTINATION (Providence College of Engineering) */}
            <article
              data-velocity-skew
              className="relative md:col-span-5 md:col-start-8 md:mt-48"
            >
              {/* Static Entry Anchor Node */}
              <span
                ref={endNodeRef}
                aria-hidden="true"
                className={`absolute top-9 -left-8 z-30 flex h-4 w-4 items-center justify-center rounded-full border transition-[border-color,background-color] duration-500 md:top-1/2 md:-left-[8px] md:-translate-y-1/2 ${
                  nodeTwoLit
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-primary)] shadow-[0_0_0_6px_rgba(var(--accent-rgb),0.26)]'
                    : 'border-[var(--accent-primary)] bg-[var(--bg-primary)]'
                }`}
              >
                {nodeTwoLit && !prefersReduced && (
                  <span className="absolute inset-[-4px] animate-ping rounded-full border border-[var(--accent-primary)]/55" />
                )}
                <span
                  className="h-2 w-2 rounded-full bg-[var(--accent-primary)]"
                />
              </span>

              <div
                ref={cardTwoInnerRef}
                className={`architectural-panel group relative rounded-[4px] border bg-[var(--bg-elevated)] p-7 transition-colors duration-500 sm:p-9 ${
                  nodeTwoLit
                    ? 'border-[var(--accent-primary)]/65 shadow-[0_20px_48px_rgba(var(--accent-rgb),0.18)]'
                    : 'border-[var(--border-hairline)]'
                }`}
              >
                <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
                  <span className="editorial-serif text-3xl italic text-[var(--accent-primary)]">
                    {secondNode.step}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--accent-primary)]">
                    CURRENT
                  </span>
                </div>

                <h3 className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
                  {secondNode.title}
                </h3>

                <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="education-institution text-sm font-medium sm:text-base">
                    {secondNode.subtitle}
                  </p>
                  <span className="micro-meta shrink-0 text-[0.7rem] text-[var(--text-secondary)]">
                    {secondNode.period}
                  </span>
                </div>

                <p className="editorial-body mt-5 text-[0.98rem]">{secondNode.note}</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
