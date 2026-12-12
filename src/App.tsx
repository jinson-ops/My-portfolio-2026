import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './lib/gsapSetup';
import { PORTFOLIO_SECTIONS } from './data/portfolio';
import { soundEngine } from './lib/soundEngine';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import StudioBackdrop from './components/ui/StudioBackdrop';
import LivingStoryStage from './components/ui/LivingStoryStage';
import MagneticCursor from './components/ui/MagneticCursor';
import OpeningSlate from './components/OpeningSlate';
import OpeningFrame from './components/sections/OpeningFrame';
import AboutPortraitSection from './components/sections/AboutPortraitSection';
import EducationJourneySection from './components/sections/EducationJourneySection';
import CurrentRolesSection from './components/sections/CurrentRolesSection';
import VerticalSectionRail from './components/ui/VerticalSectionRail';

interface AppProps {
  CraftWorksSection: ComponentType;
  ContactColophonSection: ComponentType;
}

const CHAPTER_BY_SECTION_ID: Record<string, 'hero' | 'story' | 'craft' | 'contact'> = {
  welcome: 'hero',
  about: 'story',
  education: 'story',
  roles: 'story',
  craft: 'craft',
  contact: 'contact',
};

export default function App({ CraftWorksSection, ContactColophonSection }: AppProps) {
  const prefersReduced = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const [activeSectionId, setActiveSectionId] = useState<string>(PORTFOLIO_SECTIONS[0].id);

  // Sync Lenis silky exponential inertia (lerp: 0.065) + velocity skew momentum with GSAP ticker
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.065,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const skewTargets = !prefersReduced
      ? Array.from(document.querySelectorAll<HTMLElement>('[data-velocity-skew]'))
      : [];
    const skewSetters = skewTargets.map((el) =>
      gsap.quickTo(el, 'skewY', { duration: 0.7, ease: 'power3.out' })
    );

    lenis.on('scroll', (instance: Lenis) => {
      ScrollTrigger.update();
      if (skewSetters.length > 0) {
        const rawSkew = (instance.velocity || 0) * 0.065;
        const clampedSkew = Math.max(-2.5, Math.min(2.5, rawSkew));
        for (let i = 0; i < skewSetters.length; i++) {
          skewSetters[i](clampedSkew);
        }
      }
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      skewTargets.forEach((el) => gsap.set(el, { clearProps: 'skewY' }));
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReduced]);

  // Optical cinema-lens depth recession between sections (1.0 -> 0.97, opacity 1 -> 0.4, scrub: 0.8)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const stages = gsap.utils.toArray<HTMLElement>('[data-recess-stage]');
      stages.forEach((stage) => {
        const triggerSection = stage.closest('section, footer') || stage;
        gsap.fromTo(
          stage,
          { scale: 1, opacity: 1 },
          {
            scale: 0.97,
            opacity: 0.4,
            ease: 'none',
            transformOrigin: 'center top',
            scrollTrigger: {
              trigger: triggerSection,
              start: 'bottom 88%',
              end: 'bottom 18%',
              scrub: 0.8,
              fastScrollEnd: true,
              preventOverlaps: true,
            },
          }
        );
      });
    });

    return () => ctx.revert();
  }, []);

  // Multi-layer depth parallax across elements with [data-speed]
  useEffect(() => {
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      const layers = gsap.utils.toArray<HTMLElement>('[data-speed]');
      layers.forEach((el) => {
        const speed = Number.parseFloat(el.dataset.speed || '1');
        if (!Number.isFinite(speed) || speed === 1) return;
        const delta = (1 - speed) * 140;
        const triggerSection = el.closest('section, footer') || el;

        gsap.fromTo(
          el,
          { y: -delta },
          {
            y: delta,
            ease: 'none',
            scrollTrigger: {
              trigger: triggerSection,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      });
    });

    return () => ctx.revert();
  }, [prefersReduced]);

  // Track active section in viewport
  useEffect(() => {
    const elements = PORTFOLIO_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return undefined;

    const intersectionRatios = new Map<Element, number>();
    elements.forEach((element) => intersectionRatios.set(element, 0));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          intersectionRatios.set(
            entry.target,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        });

        const activeElement = [...intersectionRatios.entries()]
          .filter(([, ratio]) => ratio > 0)
          .sort(([, ratioA], [, ratioB]) => ratioB - ratioA)[0]?.[0];
        if (!activeElement?.id) return;

        setActiveSectionId(activeElement.id);
        const chapter = CHAPTER_BY_SECTION_ID[activeElement.id];
        if (chapter) document.documentElement.dataset.chapter = chapter;
      },
      {
        rootMargin: '-35% 0px -35% 0px',
        threshold: 0.05,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Global delegated ASMR SoundEngine unlock & pointerdown/keyboard tactile router
  useEffect(() => {
    const pointerPresses = new Map<
      number,
      {
        target: HTMLElement | null;
        x: number;
        y: number;
        lastX: number;
        lastY: number;
        lastAt: number;
        maxVelocity: number;
        startedAt: number;
      }
    >();
    const dispatchForElement = (el: HTMLElement | null) => {
      const targetEl = el?.closest('button, a, [role="button"], [data-sfx]') as HTMLElement | null;
      if (!targetEl) return;

      const sfxType = targetEl.getAttribute('data-sfx');
      if (sfxType === 'none' || sfxType === 'manual') return;

      if (sfxType === 'hero') soundEngine.playHeroPop();
      else if (sfxType === 'flip') soundEngine.playCardFlip();
      else if (sfxType === 'locked') soundEngine.playLockedThud();
      else if (sfxType === 'confirm') soundEngine.playConfirmChime();
      else soundEngine.playCrispClick();
    };

    const onPointerDown = (event: PointerEvent) => {
      soundEngine.unlock();
      const target = event.target instanceof Element
        ? (event.target.closest('button, a, [role="button"], [data-sfx]') as HTMLElement | null)
        : null;
      pointerPresses.set(event.pointerId, {
        target,
        x: event.clientX,
        y: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        lastAt: performance.now(),
        maxVelocity: 0,
        startedAt: performance.now(),
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      const press = pointerPresses.get(event.pointerId);
      if (!press) return;
      const now = performance.now();
      const elapsed = Math.max(1, now - press.lastAt);
      press.maxVelocity = Math.max(
        press.maxVelocity,
        Math.hypot(event.clientX - press.lastX, event.clientY - press.lastY) / elapsed
      );
      press.lastX = event.clientX;
      press.lastY = event.clientY;
      press.lastAt = now;
    };

    const onPointerUp = (event: PointerEvent) => {
      const press = pointerPresses.get(event.pointerId);
      pointerPresses.delete(event.pointerId);
      if (!press?.target) return;

      const releaseTarget = event.target instanceof Element
        ? (event.target.closest('button, a, [role="button"], [data-sfx]') as HTMLElement | null)
        : null;
      const movedX = Math.abs(event.clientX - press.x);
      const movedY = Math.abs(event.clientY - press.y);
      const pressDuration = performance.now() - press.startedAt;

      if (
        releaseTarget === press.target &&
        movedX < 10 &&
        movedY < 10 &&
        pressDuration >= 40 &&
        pressDuration <= 650 &&
        press.maxVelocity < 0.4
      ) {
        dispatchForElement(press.target);
      }
    };

    const onPointerCancel = (event: PointerEvent) => {
      pointerPresses.delete(event.pointerId);
    };

    const onClick = (event: MouseEvent) => {
      if (event.detail !== 0 || !(event.target instanceof Element)) return;
      dispatchForElement(event.target as HTMLElement);
    };

    const onKeyDown = () => soundEngine.unlock();

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel, { passive: true });
    window.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeyDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleJumpToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      setActiveSectionId(sectionId);

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { lerp: 0.065 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    },
    [prefersReduced]
  );

  return (
    <div className="relative min-h-[100dvh] text-[var(--text-primary)]">
      <OpeningSlate />

      {/* Accessible Skip Link */}
      <a
        href="#welcome"
        className="visually-hidden fixed top-4 left-4 z-[120] rounded-[4px] border border-[var(--accent-primary)] bg-[var(--bg-elevated)] px-4 py-2 font-[var(--font-mono)] text-xs text-[var(--text-primary)]"
      >
        Skip to content
      </a>

      {/* Living Autonomous Fluid & Topographic Contour Canvas */}
      <StudioBackdrop />

      {/* Section-Aware Autonomous Living Story Stage */}
      <LivingStoryStage activeSectionId={activeSectionId} />

      {/* Soft Peripheral Darkroom Vignette over Background */}
      <div aria-hidden="true" className="darkroom-vignette" />

      {/* Static 2.5% Architectural Film-Grain Overlay */}
      <div aria-hidden="true" className="film-grain" />

      {/* Contextual Viewfinder & Play Cursor (Desktop Fine Pointer Only) */}
      <MagneticCursor />

      {/* Main Narrative Sections (01 - 05) */}
      <main id="main-content" className="relative z-10">
        <OpeningFrame onJumpToWork={() => handleJumpToSection('craft')} />
        <AboutPortraitSection />
        <EducationJourneySection />
        <CurrentRolesSection />
        <CraftWorksSection />
      </main>

      {/* Section 06: Interactive Colophon & Contact */}
      <ContactColophonSection />

      {/* Compact Single-Line Right Vertical Rail */}
      <VerticalSectionRail activeSectionId={activeSectionId} onJumpTo={handleJumpToSection} />
    </div>
  );
}
