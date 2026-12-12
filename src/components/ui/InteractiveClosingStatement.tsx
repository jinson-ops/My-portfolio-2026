import { Fragment, useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

const words = ['Thanks', 'for', 'scrolling.'];
const wordOffsets = [0, words[0].length, words[0].length + words[1].length];
const effects = ['sparkle', 'fire', 'cut'] as const;
const particleColors = ['var(--accent-primary)', 'var(--text-primary)', 'var(--accent-secondary)'];
const particleShapes = ['anchor', 'plus', 'diamond', 'square', 'circle'] as const;
const baseParticleLifetime = 850;

type Effect = (typeof effects)[number];
type ParticleKind = Effect;

interface Particle {
  velocityX: number;
  velocityY: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  shape: (typeof particleShapes)[number];
}

interface ParticleBurst {
  id: number;
  x: number;
  y: number;
  lifetime: number;
  intensity: number;
  kind: ParticleKind;
  particles: Particle[];
}

interface CutStrike {
  id: number;
  x: number;
  y: number;
  intensity: number;
  phase: 'impact' | 'settle';
}

type BlastIcon = 'pen' | 'clapper' | 'anchor' | 'keyframe' | 'star' | 'ember';

interface BlastParticle {
  directionX: number;
  directionY: number;
  distance: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  icon: BlastIcon;
  size: number;
}

interface BalloonBlast {
  id: number;
  originX: number;
  originY: number;
  particles: BlastParticle[];
}

const blastDuration = 2200;
const balloonHoldDuration = 720;
const blastIcons: BlastIcon[] = ['pen', 'clapper', 'anchor', 'keyframe', 'star', 'ember'];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function intensityForCount(count: number): number {
  if (count > 30) return 1.9;
  if (count > 15) return 1.55;
  if (count > 5) return 1.25;
  return 1;
}

function createParticles(kind: ParticleKind, intensity: number): Particle[] {
  const count = Math.min(24, Math.round(12 * intensity));
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const speed = (64 + (index % 4) * 17) * intensity;
    return {
      velocityX: Math.cos(angle) * speed,
      velocityY:
        kind === 'fire'
          ? (-54 - (index % 4) * 13) * intensity
          : Math.sin(angle) * speed - 12,
      rotation: index * 19,
      rotationSpeed: (index % 2 === 0 ? 190 : -155) * intensity,
      color: particleColors[index % particleColors.length] ?? 'var(--text-primary)',
      shape: particleShapes[index % particleShapes.length] ?? 'square',
    };
  });
}

function createBlastParticles(width: number, height: number): BlastParticle[] {
  const maxDistance = Math.hypot(width, height);
  return Array.from({ length: 32 }, (_, index) => {
    const angle = (index / 32) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
    return {
      directionX: Math.cos(angle),
      directionY: Math.sin(angle),
      distance: maxDistance * (0.52 + Math.random() * 0.4),
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 260,
      color: particleColors[index % particleColors.length] ?? 'var(--text-primary)',
      icon: blastIcons[index % blastIcons.length] ?? 'star',
      size: 15 + Math.random() * 15,
    };
  });
}

function renderBlastIcon(icon: BlastIcon) {
  if (icon === 'pen') {
    return (
      <>
        <path d="m5 19 2.2-5.8L16.8 3.6a2 2 0 0 1 2.8 2.8L10 16l-5 3Z" />
        <circle cx="7.2" cy="13.2" r="1.25" />
        <circle cx="16.8" cy="5.6" r="1.25" />
      </>
    );
  }
  if (icon === 'clapper') {
    return (
      <>
        <path d="M3.5 9h17v11h-17zM3.5 9l1.3-5h17l-1.3 5M8 4l3 5m3-5 3 5" />
        <path d="M7 13h2m3 0h2m3 0h2" />
      </>
    );
  }
  if (icon === 'anchor') {
    return (
      <>
        <rect x="8" y="8" width="8" height="8" />
        <path d="M12 8V3m-2 2 2-2 2 2M8 12H3m2-2-2 2 2 2m11-2h5m-2-2 2 2-2 2M12 16v5m-2-2 2 2 2-2" />
        <circle cx="12" cy="12" r="1.25" />
      </>
    );
  }
  if (icon === 'keyframe') {
    return (
      <>
        <path d="m12 3 8 9-8 9-8-9 8-9Z" />
        <path d="M12 1v22m-3-3 3 3 3-3" />
        <circle cx="12" cy="12" r="1.5" />
      </>
    );
  }
  if (icon === 'ember') {
    return (
      <>
        <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
        <path d="M12 2v3m0 14v3M2 12h3m14 0h3m-17-7 2 2m12 12 2 2m0-16-2 2M7 17l-2 2" />
      </>
    );
  }
  return <path d="M12 2.5 14.5 9.5 21.5 12l-7 2.5-2.5 7-2.5-7L2.5 12l7-2.5 2.5-7Z" />;
}

export default function InteractiveClosingStatement() {
  const stageRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLButtonElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const burstLayerRef = useRef<HTMLDivElement>(null);
  const balloonBlastLayerRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const effectRef = useRef<Effect>('sparkle');
  const effectCycleIndexRef = useRef(-1);
  const interactionCountRef = useRef(0);
  const fireActiveRef = useRef(false);
  const scrubTriggeredRef = useRef(false);
  const scrubOriginRef = useRef<{ x: number; y: number } | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const trailPointsRef = useRef<{ x: number; y: number }[]>([]);
  const pointerFrameRef = useRef<number | null>(null);
  const scrollFrameRef = useRef<number | null>(null);
  const burstFrameRef = useRef<number | null>(null);
  const burstIdRef = useRef(0);
  const balloonBlastFrameRef = useRef<number | null>(null);
  const balloonBlastIdRef = useRef(0);
  const cutIdRef = useRef(0);
  const cutFrameRef = useRef<number | null>(null);
  const balloonChargeFrameRef = useRef<number | null>(null);
  const balloonHoldStartedRef = useRef(0);
  const balloonHoldPendingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const balloonPopTimersRef = useRef<number[]>([]);
  const promptFadeTimerRef = useRef<number | null>(null);
  const fireTimerRef = useRef<number | null>(null);
  const cutTimerRef = useRef<number | null>(null);

  const [isNearViewport, setIsNearViewport] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [influences, setInfluences] = useState<number[]>(
    () => Array.from({ length: words.join('').length }, () => 0)
  );
  const [trailPoints, setTrailPoints] = useState<{ x: number; y: number }[]>([]);
  const [activeEffect, setActiveEffect] = useState<Effect>('sparkle');
  const [fireActive, setFireActive] = useState(false);
  const [interactions, setInteractions] = useState(0);
  const [burst, setBurst] = useState<ParticleBurst | null>(null);
  const [balloonBlast, setBalloonBlast] = useState<BalloonBlast | null>(null);
  const [balloonCharge, setBalloonCharge] = useState(0);
  const [isBalloonCharging, setIsBalloonCharging] = useState(false);
  const [balloonPopPhase, setBalloonPopPhase] = useState<'pop' | 'recoil' | null>(null);
  const [hasBlasted, setHasBlasted] = useState(false);
  const [holdPromptMounted, setHoldPromptMounted] = useState(true);
  const [cut, setCut] = useState<CutStrike | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsNearViewport(entry.isIntersecting),
      { rootMargin: '15% 0px' }
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isNearViewport) return undefined;

    let revealComplete = false;

    const updateScrollMotion = () => {
      scrollFrameRef.current = null;
      if (revealComplete) return;

      const stage = stageRef.current;
      if (stage) {
        const top = stage.getBoundingClientRect().top;
        const revealStart = window.innerHeight * 0.85;
        const revealEnd = window.innerHeight * 0.5;
        const progress = clamp((revealStart - top) / (revealStart - revealEnd), 0, 1);
        setScrollProgress((current) => Math.max(current, progress));
        if (progress === 1) {
          revealComplete = true;
          window.removeEventListener('scroll', scheduleScrollUpdate);
          window.removeEventListener('resize', scheduleScrollUpdate);
        }
      }
    };

    const scheduleScrollUpdate = () => {
      if (scrollFrameRef.current !== null) return;
      scrollFrameRef.current = window.requestAnimationFrame(updateScrollMotion);
    };

    scheduleScrollUpdate();
    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', scheduleScrollUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleScrollUpdate);
      window.removeEventListener('resize', scheduleScrollUpdate);
      if (scrollFrameRef.current !== null) window.cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = null;
    };
  }, [isNearViewport]);

  useEffect(() => {
    return () => {
      if (pointerFrameRef.current !== null) window.cancelAnimationFrame(pointerFrameRef.current);
      if (scrollFrameRef.current !== null) window.cancelAnimationFrame(scrollFrameRef.current);
      if (burstFrameRef.current !== null) window.cancelAnimationFrame(burstFrameRef.current);
      if (balloonBlastFrameRef.current !== null) window.cancelAnimationFrame(balloonBlastFrameRef.current);
      if (balloonChargeFrameRef.current !== null) window.cancelAnimationFrame(balloonChargeFrameRef.current);
      if (cutFrameRef.current !== null) window.cancelAnimationFrame(cutFrameRef.current);
      if (fireTimerRef.current !== null) window.clearTimeout(fireTimerRef.current);
      if (cutTimerRef.current !== null) window.clearTimeout(cutTimerRef.current);
      if (promptFadeTimerRef.current !== null) window.clearTimeout(promptFadeTimerRef.current);
      balloonPopTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    if (!burst) return undefined;
    const id = burst.id;
    const startedAt = performance.now();
    const layer = burstLayerRef.current;
    if (!layer) return undefined;
    const shockwave = layer.querySelector<HTMLElement>('[data-burst-shockwave]');
    const particleElements = layer.querySelectorAll<HTMLElement>('[data-burst-particle]');

    const animate = (now: number) => {
      const elapsed = Math.min(now - startedAt, burst.lifetime);
      const progress = clamp(elapsed / burst.lifetime, 0, 1);
      const seconds = elapsed / 1000;
      const gravity = 190 * burst.intensity;

      if (shockwave) {
        shockwave.style.transform = `translate(-50%, -50%) scale(${0.3 + progress * (2.5 + burst.intensity * 0.9)})`;
        shockwave.style.opacity = String(1 - progress);
      }

      particleElements.forEach((element, index) => {
        const particle = burst.particles[index];
        if (!particle) return;
        const x = particle.velocityX * seconds;
        const y =
          particle.velocityY * seconds +
          (burst.kind === 'fire' ? -0.5 : 0.5) * gravity * seconds ** 2;
        const rotation = particle.rotation + particle.rotationSpeed * seconds;
        element.style.opacity = String(1 - progress);
        element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${rotation}deg) scale(${1 - progress * 0.45})`;
      });

      if (elapsed >= burst.lifetime) {
        setBurst((current) => (current?.id === id ? null : current));
        burstFrameRef.current = null;
        return;
      }
      burstFrameRef.current = window.requestAnimationFrame(animate);
    };

    burstFrameRef.current = window.requestAnimationFrame(animate);
    return () => {
      if (burstFrameRef.current !== null) {
        window.cancelAnimationFrame(burstFrameRef.current);
        burstFrameRef.current = null;
      }
    };
  }, [burst]);

  useEffect(() => {
    if (!balloonBlast) return undefined;
    const id = balloonBlast.id;
    const startedAt = performance.now();
    const layer = balloonBlastLayerRef.current;
    if (!layer) return undefined;
    const particleElements = layer.querySelectorAll<HTMLElement>('[data-blast-particle]');

    const animate = (now: number) => {
      const progress = clamp((now - startedAt) / blastDuration, 0, 1);
      const expansionProgress = clamp(progress / 0.42, 0, 1);
      const expansion = expansionProgress * expansionProgress * (3 - 2 * expansionProgress);
      const returnProgress = clamp((progress - 0.42) / 0.58, 0, 1);
      const returnEase = returnProgress * returnProgress * (3 - 2 * returnProgress);
      const distanceFactor = progress < 0.42 ? expansion : 1 - returnEase;

      particleElements.forEach((element, index) => {
        const particle = balloonBlast.particles[index];
        if (!particle) return;
        const drift = Math.sin(progress * Math.PI * 8 + index) * 10 * (1 - progress);
        const x = particle.directionX * particle.distance * distanceFactor + drift;
        const y = particle.directionY * particle.distance * distanceFactor - drift * 0.45;
        const rotation =
          particle.rotation + particle.rotationSpeed * (progress * blastDuration / 1000);
        element.style.opacity = String(1 - progress);
        element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${rotation}deg) scale(${1 - progress * 0.3})`;
      });

      if (progress >= 1) {
        setBalloonBlast((current) => (current?.id === id ? null : current));
        balloonBlastFrameRef.current = null;
        return;
      }
      balloonBlastFrameRef.current = window.requestAnimationFrame(animate);
    };

    balloonBlastFrameRef.current = window.requestAnimationFrame(animate);
    return () => {
      if (balloonBlastFrameRef.current !== null) {
        window.cancelAnimationFrame(balloonBlastFrameRef.current);
        balloonBlastFrameRef.current = null;
      }
    };
  }, [balloonBlast]);

  const setEffect = (effect: Effect) => {
    effectRef.current = effect;
    setActiveEffect(effect);
    if (effect !== 'sparkle') {
      setInfluences((current) => current.map(() => 0));
      setTrailPoints([]);
    }
  };

  const updatePointer = (clientX: number, clientY: number) => {
    lastPointerRef.current = { x: clientX, y: clientY };
    if (pointerFrameRef.current !== null) return;

    pointerFrameRef.current = window.requestAnimationFrame(() => {
      pointerFrameRef.current = null;
      const stage = stageRef.current;
      const point = lastPointerRef.current;
      if (!stage || !point) return;

      const stageBounds = stage.getBoundingClientRect();
      if (stageBounds.width === 0 || stageBounds.height === 0) return;
      const localX = point.x - stageBounds.left;
      const localY = point.y - stageBounds.top;
      const nextTrailPoint = {
        x: (localX / stageBounds.width) * 100,
        y: (localY / stageBounds.height) * 100,
      };
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${localX - 360}px, ${localY - 200}px, 0)`;
        spotlightRef.current.style.opacity = '1';
      }

      trailPointsRef.current = [...trailPointsRef.current.slice(-3), nextTrailPoint];
      setTrailPoints((current) => [...current.slice(-3), nextTrailPoint]);

      const effect = effectRef.current;
      if (effect !== 'sparkle' && !(effect === 'fire' && fireActiveRef.current)) {
        setInfluences((current) => current.map(() => 0));
        return;
      }

      setInfluences(
        letterRefs.current.map((letter) => {
          if (!letter) return 0;
          const bounds = letter.getBoundingClientRect();
          const distance = Math.hypot(
            bounds.left + bounds.width / 2 - point.x,
            bounds.top + bounds.height / 2 - point.y
          );
          return clamp(1 - distance / 112, 0, 1);
        })
      );
    });
  };

  const startBurst = (
    kind: ParticleKind,
    clientX: number,
    clientY: number,
    intensity: number
  ) => {
    const stage = stageRef.current;
    if (!stage) return;

    if (burstFrameRef.current !== null) window.cancelAnimationFrame(burstFrameRef.current);
    const bounds = stage.getBoundingClientRect();
    const id = ++burstIdRef.current;
    const lifetime = baseParticleLifetime / intensity;
    setBurst({
      id,
      x: clientX - bounds.left,
      y: clientY - bounds.top,
      lifetime,
      intensity,
      kind,
      particles: createParticles(kind, intensity),
    });
  };

  const ignite = (clientX: number, clientY: number, intensity: number) => {
    setEffect('fire');
    fireActiveRef.current = true;
    setFireActive(true);
    updatePointer(clientX, clientY);
    if (fireTimerRef.current !== null) window.clearTimeout(fireTimerRef.current);
    startBurst('fire', clientX, clientY, intensity);
    fireTimerRef.current = window.setTimeout(() => {
      fireActiveRef.current = false;
      setFireActive(false);
    }, 720 / intensity);
  };

  const strike = (clientX: number, clientY: number, intensity: number) => {
    const headline = headlineRef.current;
    if (!headline) return;

    setEffect('cut');
    const bounds = headline.getBoundingClientRect();
    const id = ++cutIdRef.current;
    setCut({
      id,
      x: clientX - bounds.left,
      y: clientY - bounds.top,
      intensity,
      phase: 'impact',
    });
    if (cutFrameRef.current !== null) window.cancelAnimationFrame(cutFrameRef.current);
    if (cutTimerRef.current !== null) window.clearTimeout(cutTimerRef.current);
    cutFrameRef.current = window.requestAnimationFrame(() => {
      setCut((current) => (current?.id === id ? { ...current, phase: 'settle' } : current));
      cutFrameRef.current = null;
    });
    cutTimerRef.current = window.setTimeout(() => setCut(null), 280);
    startBurst('cut', clientX, clientY, intensity);
  };

  const triggerEffect = (
    effect: Effect,
    clientX: number,
    clientY: number,
    intensity: number
  ) => {
    if (effect === 'sparkle') {
      setEffect(effect);
      updatePointer(clientX, clientY);
      startBurst('sparkle', clientX, clientY, intensity);
    } else if (effect === 'fire') {
      ignite(clientX, clientY, intensity);
    } else {
      strike(clientX, clientY, intensity);
    }
  };

  const registerInteraction = (clientX: number, clientY: number) => {
    const nextCount = interactionCountRef.current + 1;
    interactionCountRef.current = nextCount;
    setInteractions(nextCount);
    effectCycleIndexRef.current = (effectCycleIndexRef.current + 1) % effects.length;
    triggerEffect(
      effects[effectCycleIndexRef.current] ?? 'sparkle',
      clientX,
      clientY,
      intensityForCount(nextCount)
    );
  };

  const completeBalloonBlast = () => {
    const headline = headlineRef.current;
    if (!headline || !balloonHoldPendingRef.current) return;

    balloonHoldPendingRef.current = false;
    suppressClickRef.current = true;
    setIsBalloonCharging(false);
    setBalloonCharge(0);
    setBalloonPopPhase('pop');
    setHasBlasted(true);

    const nextCount = interactionCountRef.current + 5;
    interactionCountRef.current = nextCount;
    setInteractions(nextCount);

    const bounds = headline.getBoundingClientRect();
    const id = ++balloonBlastIdRef.current;
    if (balloonBlastFrameRef.current !== null) {
      window.cancelAnimationFrame(balloonBlastFrameRef.current);
      balloonBlastFrameRef.current = null;
    }
    setBalloonBlast({
      id,
      originX: bounds.left + bounds.width / 2,
      originY: bounds.top + bounds.height / 2,
      particles: createBlastParticles(window.innerWidth, window.innerHeight),
    });

    balloonPopTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    balloonPopTimersRef.current = [
      window.setTimeout(() => setBalloonPopPhase('recoil'), 100),
      window.setTimeout(() => setBalloonPopPhase(null), 300),
    ];
    if (promptFadeTimerRef.current !== null) window.clearTimeout(promptFadeTimerRef.current);
    promptFadeTimerRef.current = window.setTimeout(() => setHoldPromptMounted(false), 520);
  };

  const handleBalloonChargeFrame = (now: number) => {
    if (!balloonHoldPendingRef.current) return;
    const progress = clamp(
      (now - balloonHoldStartedRef.current) / balloonHoldDuration,
      0,
      1
    );
    setBalloonCharge(progress);
    if (progress >= 1) {
      balloonChargeFrameRef.current = null;
      completeBalloonBlast();
      return;
    }
    balloonChargeFrameRef.current = window.requestAnimationFrame(handleBalloonChargeFrame);
  };

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    scrubOriginRef.current = { x: event.clientX, y: event.clientY };
    updatePointer(event.clientX, event.clientY);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    updatePointer(event.clientX, event.clientY);
    if (balloonHoldPendingRef.current) return;
    if (scrubTriggeredRef.current) return;

    const currentPoint = { x: event.clientX, y: event.clientY };
    const origin = scrubOriginRef.current ?? currentPoint;
    scrubOriginRef.current = origin;
    const threshold = clamp(event.currentTarget.clientWidth * 0.18, 32, 72);
    if (Math.hypot(currentPoint.x - origin.x, currentPoint.y - origin.y) < threshold) return;

    scrubTriggeredRef.current = true;
    registerInteraction(event.clientX, event.clientY);
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const point = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    scrubOriginRef.current = point;
    scrubTriggeredRef.current = false;
    suppressClickRef.current = false;
    updatePointer(point.x, point.y);
    balloonHoldPendingRef.current = true;
    balloonHoldStartedRef.current = performance.now();
    setBalloonCharge(0);
    setBalloonPopPhase(null);
    setIsBalloonCharging(true);
    if (balloonChargeFrameRef.current !== null) {
      window.cancelAnimationFrame(balloonChargeFrameRef.current);
    }
    balloonChargeFrameRef.current = window.requestAnimationFrame(handleBalloonChargeFrame);
  };

  const handlePointerUp = () => {
    if (balloonHoldPendingRef.current) {
      balloonHoldPendingRef.current = false;
      if (balloonChargeFrameRef.current !== null) {
        window.cancelAnimationFrame(balloonChargeFrameRef.current);
        balloonChargeFrameRef.current = null;
      }
      setBalloonCharge(0);
      setIsBalloonCharging(false);
    }
    if (fireActiveRef.current) {
      fireActiveRef.current = false;
      setFireActive(false);
      if (fireTimerRef.current !== null) {
        window.clearTimeout(fireTimerRef.current);
        fireTimerRef.current = null;
      }
    }
    scrubOriginRef.current = null;
  };

  const handlePointerCancel = () => {
    scrubTriggeredRef.current = false;
    scrubOriginRef.current = null;
    balloonHoldPendingRef.current = false;
    setBalloonCharge(0);
    setIsBalloonCharging(false);
    fireActiveRef.current = false;
    setFireActive(false);
    if (balloonChargeFrameRef.current !== null) {
      window.cancelAnimationFrame(balloonChargeFrameRef.current);
      balloonChargeFrameRef.current = null;
    }
    if (fireTimerRef.current !== null) {
      window.clearTimeout(fireTimerRef.current);
      fireTimerRef.current = null;
    }
  };

  const handleHeadlineClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      scrubTriggeredRef.current = false;
      return;
    }
    if (scrubTriggeredRef.current) {
      scrubTriggeredRef.current = false;
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const clientX = event.detail === 0 ? bounds.left + bounds.width / 2 : event.clientX;
    const clientY = event.detail === 0 ? bounds.top + bounds.height / 2 : event.clientY;
    registerInteraction(clientX, clientY);
  };

  const renderWords = (dynamic: boolean) =>
    words.map((word, wordIndex) => (
      <Fragment key={word}>
        <span className="inline-flex whitespace-nowrap">
          {Array.from(word).map((character, characterIndex) => {
            const index = wordOffsets[wordIndex] + characterIndex;
            const influence = dynamic ? (influences[index] ?? 0) : 0;
            const boostedInfluence = influence * intensityForCount(interactions);
            const isSparkle = activeEffect === 'sparkle' && boostedInfluence > 0.22;
            const isFire = activeEffect === 'fire' && fireActive && boostedInfluence > 0.02;
            const displacement =
              activeEffect === 'sparkle'
                ? -10 * boostedInfluence
                : isFire
                  ? -2.5 * boostedInfluence
                  : 0;
            const scale =
              activeEffect === 'sparkle'
                ? 1 + 0.12 * boostedInfluence
                : isFire
                  ? 1 + 0.035 * boostedInfluence
                  : 1;
            const rotation =
              activeEffect === 'sparkle'
                ? (index % 2 === 0 ? -6 : 6) * boostedInfluence
                : 0;
            return (
              <span
                key={`${wordIndex}-${characterIndex}`}
                ref={
                  dynamic
                    ? (element) => {
                        letterRefs.current[index] = element;
                      }
                    : undefined
                }
                aria-hidden="true"
                className="relative inline-block text-[var(--closing-headline)] transition-transform duration-300 ease-[cubic-bezier(0.2,0.85,0.25,1.2)] will-change-transform"
                style={{
                  color: dynamic && cut ? 'transparent' : 'var(--closing-headline)',
                  WebkitTextFillColor: dynamic && cut ? 'transparent' : 'var(--closing-headline)',
                  opacity: 1,
                  transform:
                    dynamic && !cut && boostedInfluence > 0
                      ? `translateY(${displacement}px) scale(${scale}) rotate(${rotation}deg)`
                      : undefined,
                }}
              >
                {character}
                {isSparkle && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 10 10"
                    className="pointer-events-none absolute -top-2 -right-1 h-2.5 w-2.5"
                    style={{
                      color: index % 2 === 0 ? 'var(--text-primary)' : 'var(--accent-secondary)',
                      transform: `scale(${0.65 + boostedInfluence * 0.65}) rotate(${boostedInfluence * 45}deg)`,
                    }}
                  >
                    <path
                      d="M5 0 6.2 3.8 10 5 6.2 6.2 5 10 3.8 6.2 0 5 3.8 3.8Z"
                      fill="currentColor"
                    />
                  </svg>
                )}
              </span>
            );
          })}
        </span>
        {wordIndex < words.length - 1 ? ' ' : null}
      </Fragment>
    ));

  const scrollSkew = (1 - scrollProgress) * 2.5;
  const scrollScaleX = 1 + (1 - scrollProgress) * 0.015;
  const chargeJitter = balloonCharge > 0
    ? Math.sin(balloonCharge * 54) * balloonCharge * 1.15
    : 0;
  const headlineScale = balloonPopPhase === 'pop'
    ? 1.28
    : balloonPopPhase === 'recoil'
      ? 0.92
      : 1 + balloonCharge * 0.22;

  return (
    <div
      ref={stageRef}
      className="relative w-full touch-pan-y py-16 md:py-24"
      onPointerLeave={() => {
        scrubOriginRef.current = null;
        lastPointerRef.current = null;
        trailPointsRef.current = [];
        if (spotlightRef.current) spotlightRef.current.style.opacity = '0';
        setInfluences((current) => current.map(() => 0));
        setTrailPoints([]);
      }}
      onPointerCancel={handlePointerCancel}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          ref={spotlightRef}
          className="absolute -top-[200px] -left-[360px] h-[400px] w-[720px] rounded-full opacity-0 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(var(--accent-rgb),0.11), transparent 70%)',
          }}
        />
      </div>

      {activeEffect === 'sparkle' && trailPoints.length > 1 && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          <polyline
            points={trailPoints.map((point) => `${point.x},${point.y}`).join(' ')}
            fill="none"
            stroke="var(--text-primary)"
            strokeWidth="0.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      <div className="relative z-20 w-full text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-0 h-56 -translate-y-1/2"
          style={{
            opacity: balloonCharge * 0.9,
            transform: `translateY(-50%) scale(${0.72 + balloonCharge * 0.5})`,
            background: 'radial-gradient(ellipse at center, rgba(var(--ink-primary-rgb),0.2) 0%, rgba(var(--accent-rgb),0.34) 28%, rgba(var(--accent-rgb),0.12) 52%, transparent 76%)',
          }}
        />
        <button
          ref={headlineRef}
          type="button"
          data-sfx="none"
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={(event) => {
            scrubOriginRef.current = null;
            if (event.pointerType === 'mouse') scrubTriggeredRef.current = false;
            if (effectRef.current !== 'fire') {
              setInfluences((current) => current.map(() => 0));
              setTrailPoints([]);
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onClick={handleHeadlineClick}
          aria-label="Thanks for scrolling. Activate the finale."
          className="relative z-10 block w-full cursor-pointer touch-pan-y text-center font-[var(--font-display)] text-[clamp(2.3rem,7.5vw,6rem)] leading-[1.05] font-bold tracking-[-0.03em] text-[var(--closing-headline)] opacity-100 focus-visible:outline-offset-4"
          style={{
            transform: `skewY(${scrollSkew}deg) scaleX(${scrollScaleX}) translateY(${-balloonCharge * 5 + chargeJitter}px) rotate(${chargeJitter * 0.35}deg) scale(${headlineScale})`,
            transformOrigin: 'center center',
            transition: isBalloonCharging
              ? 'none'
              : 'transform 260ms cubic-bezier(0.2, 0.85, 0.25, 1.2)',
          }}
        >
          {renderWords(true)}

          {cut && (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden text-center text-[var(--closing-headline)] transition-transform duration-200 ease-[cubic-bezier(0.16,1.18,0.3,1)]"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 100% 48%, 0 54%)',
                  transform:
                    cut.phase === 'impact'
                      ? `translate(${-10 * cut.intensity}px, ${-4 * cut.intensity}px)`
                      : 'translate(0, 0)',
                }}
              >
                {renderWords(false)}
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden text-center text-[var(--closing-headline)] transition-transform duration-200 ease-[cubic-bezier(0.16,1.18,0.3,1)]"
                style={{
                  clipPath: 'polygon(0 54%, 100% 48%, 100% 100%, 0 100%)',
                  transform:
                    cut.phase === 'impact'
                      ? `translate(${10 * cut.intensity}px, ${4 * cut.intensity}px)`
                      : 'translate(0, 0)',
                }}
              >
                {renderWords(false)}
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-30 h-full w-full"
              >
                <line
                  x1="0"
                  y1="54"
                  x2="100"
                  y2="48"
                  stroke="var(--accent-primary)"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  opacity={cut.phase === 'impact' ? 0.9 : 0.35}
                />
                <line
                  x1="0"
                  y1="54"
                  x2="100"
                  y2="48"
                  stroke="var(--text-primary)"
                  strokeWidth="0.45"
                  strokeLinecap="round"
                  opacity={cut.phase === 'impact' ? 1 : 0.45}
                />
              </svg>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute z-30 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--text-primary)] transition-transform duration-200"
                style={{
                  left: cut.x,
                  top: cut.y,
                  transform:
                    cut.phase === 'impact'
                      ? 'translate(-50%, -50%) scale(1.25)'
                      : 'translate(-50%, -50%) scale(0.75)',
                  boxShadow: `0 0 ${14 * cut.intensity}px ${4 * cut.intensity}px rgba(var(--accent-rgb),0.55)`,
                }}
              />
            </>
          )}
        </button>
      </div>

      {burst && (
        <div
          ref={burstLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          <span
            data-burst-shockwave
            className="absolute h-7 w-7 rounded-full border border-[var(--accent-primary)]/80"
            style={{
              left: burst.x,
              top: burst.y,
              transform: 'translate(-50%, -50%) scale(0.3)',
              opacity: 1,
              willChange: 'transform, opacity',
            }}
          />
          {burst.particles.map((particle, index) => {
            const shapeClass =
              particle.shape === 'diamond'
                ? 'rotate-45'
                : particle.shape === 'circle'
                  ? 'rounded-full'
                  : particle.shape === 'anchor'
                    ? 'border border-current bg-transparent'
                    : particle.shape === 'plus'
                      ? 'flex items-center justify-center font-[var(--font-mono)] text-[15px] leading-none'
                      : 'rounded-[1px]';

            return (
              <span
                key={`${burst.id}-${index}`}
                data-burst-particle
                className={`absolute left-0 top-0 h-2.5 w-2.5 will-change-[transform,opacity] ${shapeClass}`}
                style={{
                  color: particle.color,
                  backgroundColor:
                    particle.shape === 'anchor' || particle.shape === 'plus'
                      ? 'transparent'
                      : particle.color,
                  left: burst.x,
                  top: burst.y,
                  opacity: 1,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {particle.shape === 'plus' ? '+' : null}
                {particle.shape === 'anchor' && (
                  <span className="absolute -top-1 -left-1 h-1 w-1 bg-current" />
                )}
              </span>
            );
          })}
        </div>
      )}

      {balloonBlast && (
        <div
          ref={balloonBlastLayerRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[50] overflow-hidden"
        >
          {balloonBlast.particles.map((particle, index) => {
            return (
              <span
                key={`${balloonBlast.id}-${index}`}
                data-blast-particle
                className="absolute left-0 top-0 block"
                style={{
                  left: balloonBlast.originX,
                  top: balloonBlast.originY,
                  width: particle.size,
                  height: particle.size,
                  color: particle.color,
                  opacity: 1,
                  transform: 'translate(-50%, -50%)',
                  willChange: 'transform, opacity',
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-full w-full overflow-visible"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {renderBlastIcon(particle.icon)}
                </svg>
              </span>
            );
          })}
        </div>
      )}

      <p className="relative z-40 mt-4 w-full text-center font-[var(--font-mono)] text-[0.62rem] tracking-[0.14em] text-[var(--text-secondary)]">
        INTERACTIONS: {String(interactions).padStart(2, '0')}
      </p>
      {holdPromptMounted && (
        <p
          aria-hidden={hasBlasted}
          className="relative z-40 mt-2 w-full text-center font-[var(--font-mono)] text-[0.58rem] tracking-[0.14em] text-[var(--text-secondary)] transition-[opacity,transform] duration-500 ease-out"
          style={{
            opacity: hasBlasted ? 0 : 0.72,
            transform: hasBlasted ? 'translateY(-3px)' : 'translateY(0)',
          }}
        >
          PRESS &amp; HOLD FOR A BLAST
        </p>
      )}
    </div>
  );
}
