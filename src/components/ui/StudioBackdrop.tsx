import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsapSetup';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import SfxTogglePill from './SfxTogglePill';
import ThemeTogglePill from './ThemeTogglePill';

interface WakePoint {
  x: number;
  y: number;
  born: number;
}

interface RippleWave {
  x: number;
  y: number;
  born: number;
}

export default function StudioBackdrop() {
  const prefersReduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const timecodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let dpr = width < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    const pointer = {
      x: width * 0.5,
      y: height * 0.4,
      tx: width * 0.5,
      ty: height * 0.4,
      vx: 0,
      vy: 0,
      energy: 0,
      targetEnergy: 0,
    };

    const wake: WakePoint[] = [];
    const ripples: RippleWave[] = [];
    let targetScrollProgress = 0;
    let time = 0;
    let rafId: number | null = null;
    let inputFrameId: number | null = null;
    let scrollUpdatePending = false;
    let pendingTouchPoint: { x: number; y: number } | null = null;
    let lastFormattedFrame = -1;

    const recalcScrollBounds = () => {
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = width < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      recalcScrollBounds();
    };

    resize();

    const bodyResizeObserver = new ResizeObserver(recalcScrollBounds);
    bodyResizeObserver.observe(document.body);

    const updateScrollProgress = () => {
      targetScrollProgress = Math.max(0, Math.min(1, window.scrollY / cachedMaxScroll));

      // Live cinema timecode synced cleanly without unnecessary DOM writes or layout reads
      if (timecodeRef.current) {
        const totalFrames = Math.round(targetScrollProgress * 1440);
        if (totalFrames !== lastFormattedFrame) {
          lastFormattedFrame = totalFrames;
          const ff = totalFrames % 24;
          const totalSeconds = Math.floor(totalFrames / 24);
          const ss = totalSeconds % 60;
          const mm = Math.floor(totalSeconds / 60) % 60;
          const hh = Math.floor(totalSeconds / 3600);
          const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
          timecodeRef.current.textContent = `TC ${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
        }
      }
    };

    updateScrollProgress();

    const flushInputFrame = () => {
      inputFrameId = null;
      if (scrollUpdatePending) {
        scrollUpdatePending = false;
        updateScrollProgress();
      }

      if (pendingTouchPoint) {
        pointer.tx = pendingTouchPoint.x;
        pointer.ty = pendingTouchPoint.y;
        pointer.targetEnergy = 1;
        pushWake(pendingTouchPoint.x, pendingTouchPoint.y);
        pendingTouchPoint = null;
      }
    };

    const scheduleInputFrame = () => {
      if (inputFrameId !== null) return;
      inputFrameId = window.requestAnimationFrame(flushInputFrame);
    };

    const onScroll = () => {
      scrollUpdatePending = true;
      scheduleInputFrame();
    };

    const render = () => {
      if (document.hidden) {
        rafId = null;
        return;
      }

      time += prefersReduced ? 0.008 : 0.015;
      const isLightTheme = document.documentElement.dataset.theme === 'light';
      const accentRgb: [number, number, number] = [232, 90, 42];
      const backgroundRgb = isLightTheme ? '250, 248, 245' : '18, 16, 16';
      const surfaceRgb = isLightTheme ? '242, 239, 233' : '27, 23, 22';
      const inkRgb = isLightTheme ? '18, 16, 16' : '250, 248, 245';

      // Spring-interpolated pointer coordinates
      const ax = (pointer.tx - pointer.x) * 0.14;
      const ay = (pointer.ty - pointer.y) * 0.14;
      pointer.vx = (pointer.vx + ax) * 0.72;
      pointer.vy = (pointer.vy + ay) * 0.72;
      pointer.x += pointer.vx;
      pointer.y += pointer.vy;
      pointer.energy += (pointer.targetEnergy - pointer.energy) * 0.08;
      pointer.targetEnergy *= 0.975;

      const primaryRgb = accentRgb;

      ctx.clearRect(0, 0, width, height);

      // 1. Autonomous Liquid Silk Darkroom Waves (3 overlapping drifting radial washes)
      const w1x = width * (0.28 + Math.sin(time * 0.42) * 0.16);
      const w1y = height * (0.28 + Math.cos(time * 0.35) * 0.14);
      const g1 = ctx.createRadialGradient(w1x, w1y, 0, w1x, w1y, Math.max(width, height) * 0.58);
      g1.addColorStop(0, `rgba(${primaryRgb[0]}, ${primaryRgb[1]}, ${primaryRgb[2]}, 0.11)`);
      g1.addColorStop(0.45, `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.045)`);
      g1.addColorStop(1, `rgba(${backgroundRgb}, 0)`);
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const w2x = width * (0.74 + Math.cos(time * 0.31) * 0.15);
      const w2y = height * (0.68 + Math.sin(time * 0.39) * 0.14);
      const g2 = ctx.createRadialGradient(w2x, w2y, 0, w2x, w2y, Math.max(width, height) * 0.52);
      g2.addColorStop(0, `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.1)`);
      g2.addColorStop(0.5, `rgba(${surfaceRgb}, 0.25)`);
      g2.addColorStop(1, `rgba(${backgroundRgb}, 0)`);
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // 2. Pointer Thermal Light Bloom
      const bloomRadius = 380 + pointer.energy * 90;
      const gBloom = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        bloomRadius
      );
      gBloom.addColorStop(
        0,
        `rgba(${primaryRgb[0]}, ${primaryRgb[1]}, ${primaryRgb[2]}, ${(0.11 + pointer.energy * 0.08).toFixed(3)})`
      );
      gBloom.addColorStop(0.5, `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.035)`);
      gBloom.addColorStop(1, `rgba(${backgroundRgb}, 0)`);
      ctx.fillStyle = gBloom;
      ctx.fillRect(0, 0, width, height);

      // 3. Animated Topographic Contour Lines (1px stroke at 6% bone opacity, bent by pointer)
      const contourCount = width < 640 ? 7 : height < 700 ? 8 : 11;
      const xStep = width < 640 ? 36 : 28;
      const bendRadius = 220;

      ctx.lineWidth = 1;
      for (let c = 0; c < contourCount; c++) {
        const baseY = ((c + 0.6) / contourCount) * height;
        const phase = c * 0.72;
        ctx.strokeStyle =
          c % 3 === 0
            ? `rgba(${primaryRgb[0]}, ${primaryRgb[1]}, ${primaryRgb[2]}, 0.085)`
            : `rgba(${inkRgb}, 0.06)`;

        ctx.beginPath();
        for (let x = -xStep; x <= width + xStep; x += xStep) {
          const nx = x * 0.0032;
          const wave =
            Math.sin(nx + time * 0.55 + phase) * 20 +
            Math.cos(nx * 1.9 - time * 0.4 + phase * 1.3) * 11;
          let y = baseY + wave;

          // Bend contour smoothly around pointer thermal ripple
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < bendRadius && dist > 0.1) {
            const force = Math.pow(1 - dist / bendRadius, 1.8) * (28 + pointer.energy * 18);
            y += (dy / dist) * force;
          }

          if (x === -xStep) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // 4. Fading Warm Wake Trail Behind Pointer
      const now = performance.now();
      while (wake.length > 0 && now - wake[0].born > 620) {
        wake.shift();
      }
      if (wake.length > 1) {
        for (let i = 1; i < wake.length; i++) {
          const p0 = wake[i - 1];
          const p1 = wake[i];
          const age = (now - p1.born) / 620;
          const alpha = Math.max(0, (1 - age) * 0.28);
          ctx.strokeStyle = `rgba(${primaryRgb[0]}, ${primaryRgb[1]}, ${primaryRgb[2]}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.6, (1 - age) * 2.2);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      // 5. Interactive Click / Tap Warm Ripple Waves (triggered by hero 'Jinson.' interaction)
      while (ripples.length > 0 && now - ripples[0].born > 1400) {
        ripples.shift();
      }
      for (let i = 0; i < ripples.length; i++) {
        const rp = ripples[i];
        const age = (now - rp.born) / 1400;
        if (age >= 1) continue;
        const ease = 1 - Math.pow(1 - age, 3);
        const radius = 32 + ease * Math.max(width, height) * 0.42;
        const alpha = (1 - age) * 0.32;
        ctx.strokeStyle = `rgba(${primaryRgb[0]}, ${primaryRgb[1]}, ${primaryRgb[2]}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.75, (1 - age) * 2.1);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        if (age > 0.14) {
          const innerEase = 1 - Math.pow(1 - (age - 0.14) / 0.86, 3);
          const innerRadius = 18 + innerEase * Math.max(width, height) * 0.28;
          ctx.strokeStyle = `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, ${(alpha * 0.65).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.5, (1 - age) * 1.4);
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, innerRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    const pushWake = (x: number, y: number) => {
      const last = wake[wake.length - 1];
      if (!last || Math.hypot(x - last.x, y - last.y) > 8) {
        wake.push({ x, y, born: performance.now() });
        if (wake.length > 22) wake.shift();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.targetEnergy = 1;
      pushWake(event.clientX, event.clientY);
    };

    const onTouchMove = (event: TouchEvent) => {
      const t = event.touches[0];
      if (!t) return;
      pendingTouchPoint = { x: t.clientX, y: t.clientY };
      scheduleInputFrame();
    };

    const onPointerDown = (event: PointerEvent) => {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.targetEnergy = 1.3;
      pushWake(event.clientX, event.clientY);
    };

    const onStudioRipple = (event: Event) => {
      const customEvent = event as CustomEvent<{ x?: number; y?: number }>;
      const rx = customEvent.detail?.x ?? width * 0.5;
      const ry = customEvent.detail?.y ?? height * 0.45;
      ripples.push({ x: rx, y: ry, born: performance.now() });
      pointer.tx = rx;
      pointer.ty = ry;
      pointer.targetEnergy = 1.45;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
      } else if (rafId === null) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('studio-ripple', onStudioRipple);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (inputFrameId !== null) cancelAnimationFrame(inputFrameId);
      bodyResizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('studio-ripple', onStudioRipple);
    };
  }, [prefersReduced]);

  // Top Scroll Progress Hairline
  useEffect(() => {
    if (!progressBarRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        progressBarRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* Fixed 2px Terracotta Timeline Scrubber Bar */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-[98] h-[2px] origin-left bg-[var(--accent-primary)] will-change-transform"
      />

      {/* Top-Right Metadata Controls: SFX, theme and live cinema timecode */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[97] flex w-full flex-nowrap items-center justify-end gap-1.5 whitespace-nowrap px-4 pt-3 pb-2 sm:inset-x-auto sm:top-3 sm:right-6 sm:w-auto sm:gap-2 sm:px-0 sm:pt-0 sm:pb-0">
        <SfxTogglePill />
        <ThemeTogglePill />

        <div
          aria-hidden="true"
          data-testid="cinema-timecode"
          className="inline-flex items-center gap-2 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)]/95 px-2 py-1 text-[10px] sm:px-2.5 sm:text-[11px]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
          <span
            ref={timecodeRef}
            className="font-[var(--font-mono)] text-[10px] leading-none tracking-[0.12em] text-[var(--text-primary)]/90 tabular-nums sm:text-[11px]"
          >
            TC 00:00:00:00
          </span>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 block h-full w-full touch-pan-y"
      />
    </>
  );
}
