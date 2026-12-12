import { useEffect, useRef, useState } from 'react';
import { EDITORIAL_EASE, gsap } from '../../lib/gsapSetup';

type CursorMode = 'default' | 'play' | 'viewfinder' | 'pull';

export default function MagneticCursor() {
  const followerRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [visible, setVisible] = useState(false);

  // Strictly isolate custom cursor to true hover + fine mouse pointer devices
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => {
      setEnabled(mq.matches);
      if (!mq.matches) setVisible(false);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled || !followerRef.current) return undefined;

    const el = followerRef.current;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' });

    let pointerFrame: number | null = null;
    let pointerPoint: {
      pointerType: string;
      x: number;
      y: number;
      target: EventTarget | null;
    } | null = null;

    const onMove = (event: PointerEvent) => {
      pointerPoint = {
        pointerType: event.pointerType,
        x: event.clientX,
        y: event.clientY,
        target: event.target,
      };
      if (pointerFrame !== null) return;

      pointerFrame = window.requestAnimationFrame(() => {
        pointerFrame = null;
        const point = pointerPoint;
        if (!point) return;
        if (point.pointerType !== 'mouse') {
          setVisible(false);
          return;
        }

        setVisible(true);
        const target = point.target instanceof Element ? point.target : null;
        const cursorZone = target?.closest('[data-cursor]') as HTMLElement | null;
        const interactive = target?.closest('a, button') as HTMLElement | null;

        if (cursorZone) {
          const attr = cursorZone.getAttribute('data-cursor');
          if (attr === 'click' || attr === 'play') {
            setMode('play');
            xTo(point.x);
            yTo(point.y);
            return;
          }
          if (attr === 'view' || attr === 'viewfinder') {
            setMode('viewfinder');
            xTo(point.x);
            yTo(point.y);
            return;
          }
          if (attr === 'pull') {
            setMode('pull');
            const rect = cursorZone.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            xTo(point.x + (cx - point.x) * 0.2);
            yTo(point.y + (cy - point.y) * 0.2);
            return;
          }
        }

        if (interactive) {
          setMode('pull');
        } else {
          setMode('default');
        }

        xTo(point.x);
        yTo(point.y);
      });
    };

    const hideCursor = () => {
      pointerPoint = null;
      if (pointerFrame !== null) {
        window.cancelAnimationFrame(pointerFrame);
        pointerFrame = null;
      }
      setVisible(false);
    };

    const onTouchStart = hideCursor;
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') hideCursor();
    };
    const onLeave = () => {
      hideCursor();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      if (pointerFrame !== null) window.cancelAnimationFrame(pointerFrame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  useEffect(() => {
    if (!followerRef.current || !enabled) return;
    gsap.to(followerRef.current, {
      scale: mode === 'pull' ? 1.15 : 1,
      duration: 0.24,
      ease: EDITORIAL_EASE,
    });
  }, [mode, enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={followerRef}
      data-testid="contextual-cursor"
      data-cursor-mode={mode}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[140] -translate-x-1/2 -translate-y-1/2 will-change-transform"
      style={{
        opacity: visible ? 1 : 0,
        transition: 'opacity 160ms ease',
      }}
    >
      {mode === 'play' ? (
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--text-primary)]/90 bg-[var(--bg-elevated)]/95">
          <span className="font-[var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[var(--text-primary)] uppercase">
            PLAY
          </span>
        </div>
      ) : mode === 'viewfinder' ? (
        <div className="relative flex h-12 w-12 items-center justify-center">
          <span className="absolute top-0 left-0 h-3 w-3 border-t-[1.5px] border-l-[1.5px] border-[var(--text-primary)]" />
          <span className="absolute top-0 right-0 h-3 w-3 border-t-[1.5px] border-r-[1.5px] border-[var(--text-primary)]" />
          <span className="absolute bottom-0 left-0 h-3 w-3 border-b-[1.5px] border-l-[1.5px] border-[var(--text-primary)]" />
          <span className="absolute right-0 bottom-0 h-3 w-3 border-r-[1.5px] border-b-[1.5px] border-[var(--text-primary)]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
        </div>
      ) : mode === 'pull' ? (
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--accent-primary)]/85 bg-[var(--accent-primary)]/12">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
        </div>
      ) : (
        <div className="flex h-[10px] w-[10px] items-center justify-center rounded-full bg-[var(--accent-primary)] shadow-[0_0_12px_rgba(var(--accent-rgb),0.45)]" />
      )}
    </div>
  );
}
