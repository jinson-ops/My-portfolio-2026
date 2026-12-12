import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_SECTIONS } from '../../data/portfolio';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface VerticalSectionRailProps {
  activeSectionId: string;
  onJumpTo: (sectionId: string) => void;
}

export default function VerticalSectionRail({
  activeSectionId,
  onJumpTo,
}: VerticalSectionRailProps) {
  const prefersReduced = usePrefersReducedMotion();
  const navRef = useRef<HTMLElement>(null);

  const [railExpanded, setRailExpanded] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const activeItem =
    PORTFOLIO_SECTIONS.find((item) => item.id === activeSectionId) ?? PORTFOLIO_SECTIONS[0];

  useEffect(() => {
    if (!railExpanded) return undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setRailExpanded(false);
        setHoveredIndex(null);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setRailExpanded(false);
        setHoveredIndex(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [railExpanded]);

  const handleSelect = (id: string) => {
    onJumpTo(id);
    if (window.matchMedia('(hover: none)').matches) {
      setRailExpanded(false);
    }
  };

  return (
    <nav
      ref={navRef}
      aria-label="Section navigation"
      onMouseEnter={() => setRailExpanded(true)}
      onMouseLeave={() => {
        setRailExpanded(false);
        setHoveredIndex(null);
      }}
      className="fixed top-1/2 right-3 z-50 -translate-y-1/2 sm:right-5 md:right-6"
    >
      {/* Compact Single-Line Vertical Spine */}
      <div className="relative flex flex-col items-end py-1">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 right-[3px] bottom-2 w-[1px] bg-[var(--border-hairline)]"
        />

        <ul className="relative flex flex-col items-end gap-1">
          {PORTFOLIO_SECTIONS.map((item, idx) => {
            const isActive = item.id === activeItem.id;
            const isHovered = hoveredIndex === idx;
            const isNeighbor = hoveredIndex !== null && Math.abs(hoveredIndex - idx) === 1;

            const labelTranslateX = prefersReduced
              ? 0
              : !railExpanded
                ? 10
                : isHovered
                  ? -8
                  : isNeighbor
                    ? -3
                    : 0;

            const tickScaleX = isHovered ? 1.5 : isActive ? 1.15 : isNeighbor ? 0.9 : 0.65;

            return (
              <li key={item.id} className="relative flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  onMouseEnter={() => {
                    setRailExpanded(true);
                    setHoveredIndex(idx);
                  }}
                  onFocus={() => {
                    setRailExpanded(true);
                    setHoveredIndex(idx);
                  }}
                  onBlur={(e) => {
                    if (!navRef.current?.contains(e.relatedTarget as Node)) {
                      setRailExpanded(false);
                      setHoveredIndex(null);
                    }
                  }}
                  aria-label={`${item.label} (${item.number})`}
                  aria-current={isActive ? 'location' : undefined}
                  className="group relative flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-end focus-visible:outline-offset-2"
                >
                  {/* Floating Label (absolute so resting hitbox stays strictly single-line compact) */}
                  <span
                    className={`absolute top-1/2 right-7 inline-flex items-center gap-2 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1 whitespace-nowrap shadow-[0_10px_24px_rgba(18,16,16,0.6)] ${
                      railExpanded
                        ? 'pointer-events-auto will-change-[transform,opacity]'
                        : 'pointer-events-none'
                    }`}
                    style={{
                      opacity: railExpanded ? (isHovered || isActive ? 1 : 0.85) : 0,
                      transform: `translate3d(${labelTranslateX}px, -50%, 0)`,
                      transition: prefersReduced
                        ? 'opacity 150ms ease'
                        : `transform 300ms cubic-bezier(0.16, 1, 0.3, 1) ${
                            railExpanded ? idx * 20 : 0
                          }ms, opacity 220ms ease ${railExpanded ? idx * 16 : 0}ms`,
                    }}
                  >
                    <span
                      className="font-[var(--font-sans)] text-[0.8rem] font-semibold transition-colors duration-200"
                      style={{
                        color:
                          isHovered || isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      className="editorial-serif text-[0.9rem] italic leading-none"
                      style={{
                        color:
                          isHovered || isActive
                            ? 'var(--accent-primary)'
                            : 'var(--text-secondary)',
                      }}
                    >
                      {item.number}
                    </span>
                  </span>

                  {/* Compact Single-Line Tick & Active Dot */}
                  <span
                    aria-hidden="true"
                    className="relative flex h-4 w-5 shrink-0 items-center justify-end"
                  >
                    <span
                      className={`block h-[1.5px] w-3.5 origin-right ${
                        isHovered || isActive ? 'will-change-transform' : ''
                      }`}
                      style={{
                        backgroundColor:
                          isHovered || isActive
                            ? 'var(--accent-primary)'
                            : 'rgba(var(--ink-primary-rgb), 0.36)',
                        transform: `scaleX(${tickScaleX})`,
                        transition: prefersReduced
                          ? 'background-color 200ms ease'
                          : 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1), background-color 200ms ease',
                      }}
                    />
                    <span
                      className={`absolute right-[0.5px] h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)] ${
                        isHovered || isActive ? 'will-change-transform' : ''
                      }`}
                      style={{
                        opacity: isActive || isHovered ? 1 : 0,
                        transform: isActive || isHovered ? 'scale(1)' : 'scale(0.35)',
                        transition: prefersReduced
                          ? 'opacity 180ms ease'
                          : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease',
                      }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
