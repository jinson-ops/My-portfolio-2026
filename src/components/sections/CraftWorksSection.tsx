import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { EDITORIAL_EASE, gsap } from '../../lib/gsapSetup';
import { SECTION_05_CRAFT_WORKS, type ProjectShowcaseItem } from '../../data/portfolio';
import { soundEngine } from '../../lib/soundEngine';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { CloseHairlineIcon } from '../ui/HairlineIcons';

type ToolFilterId = 'all' | 'figma' | 'capcut';
type ToolkitLogoId = 'all' | 'figma' | 'capcut' | 'after-effects' | 'photoshop' | 'premiere-pro';
type VideoProject = ProjectShowcaseItem & { type: 'video' };
type ImageProject = ProjectShowcaseItem & { type: 'image' };

function usePointerTilt() {
  const pointerFrameRef = useRef<number | null>(null);
  const pointerPositionRef = useRef<{ x: number; y: number } | null>(null);
  const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const onPointerEnter = (event: ReactPointerEvent<HTMLElement>) => {
    if (canHover() && event.pointerType === 'mouse') {
      event.currentTarget.style.transition =
        'transform 140ms cubic-bezier(0.22, 1, 0.36, 1), border-color 250ms ease, box-shadow 250ms ease, opacity 300ms ease';
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!canHover() || event.pointerType !== 'mouse') return;
    pointerPositionRef.current = { x: event.clientX, y: event.clientY };
    if (pointerFrameRef.current !== null) return;

    const card = event.currentTarget;
    pointerFrameRef.current = window.requestAnimationFrame(() => {
      pointerFrameRef.current = null;
      const pointer = pointerPositionRef.current;
      if (!pointer) return;

      const bounds = card.getBoundingClientRect();
      const nx = Math.max(-0.5, Math.min(0.5, (pointer.x - bounds.left) / Math.max(1, bounds.width) - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (pointer.y - bounds.top) / Math.max(1, bounds.height) - 0.5));
      const glint = card.querySelector<HTMLElement>(
        '.craft-video-card-glint, .craft-poster-card-glint'
      );
      const glintBounds = glint?.getBoundingClientRect() ?? bounds;
      const glintX = Math.max(
        0,
        Math.min(100, ((pointer.x - glintBounds.left) / Math.max(1, glintBounds.width)) * 100)
      );
      const glintY = Math.max(
        0,
        Math.min(100, ((pointer.y - glintBounds.top) / Math.max(1, glintBounds.height)) * 100)
      );

      card.style.setProperty('--glint-x', `${glintX.toFixed(2)}%`);
      card.style.setProperty('--glint-y', `${glintY.toFixed(2)}%`);
      card.style.transition =
        'transform 140ms cubic-bezier(0.22, 1, 0.36, 1), border-color 250ms ease, box-shadow 250ms ease, opacity 300ms ease';
      card.style.transform = `perspective(1000px) rotateX(${(-ny * 7).toFixed(2)}deg) rotateY(${(nx * 7).toFixed(2)}deg) scale3d(1.015, 1.015, 1)`;
    });
  };

  const onPointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    const card = event.currentTarget;
    if (!canHover()) return;
    if (pointerFrameRef.current !== null) {
      window.cancelAnimationFrame(pointerFrameRef.current);
      pointerFrameRef.current = null;
    }
    pointerPositionRef.current = null;
    card.style.transition =
      'transform 450ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 250ms ease, box-shadow 250ms ease, opacity 300ms ease';
    card.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    card.style.setProperty('--glint-x', '50%');
    card.style.setProperty('--glint-y', '50%');
  };

  useEffect(
    () => () => {
      if (pointerFrameRef.current !== null) {
        window.cancelAnimationFrame(pointerFrameRef.current);
      }
    },
    []
  );

  return { onPointerEnter, onPointerMove, onPointerLeave };
}

function ToolkitBrandLogo({ id, muted = false }: { id: ToolkitLogoId; muted?: boolean }) {
  switch (id) {
    case 'all':
      return (
        <span
          aria-hidden="true"
          className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] border border-current/25"
        >
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <rect x="1" y="1" width="4" height="4" rx="0.8" fill="currentColor" />
            <rect x="7" y="1" width="4" height="4" rx="0.8" fill="currentColor" />
            <rect x="1" y="7" width="4" height="4" rx="0.8" fill="currentColor" />
            <rect x="7" y="7" width="4" height="4" rx="0.8" fill="currentColor" opacity="0.55" />
          </svg>
        </span>
      );

    case 'figma':
      return (
        <span
          aria-hidden="true"
          className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)]"
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0" aria-hidden="true">
            <rect width="24" height="24" rx="5.5" fill="#17171A" stroke="#2E2D32" />
            <g transform="translate(7.3, 5) scale(0.245)">
              <path d="M19 28.5A9.5 9.5 0 1 1 28.5 19 9.5 9.5 0 0 1 19 28.5Z" fill="#1ABCFE" />
              <path d="M9.5 47.5A9.5 9.5 0 0 1 19 38v9.5a9.5 9.5 0 0 1-9.5 0Z" fill="#0ACF83" />
              <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19Z" fill="#FF7262" />
              <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5Z" fill="#F24E1E" />
              <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5Z" fill="#A259FF" />
            </g>
          </svg>
        </span>
      );

    case 'capcut':
      return (
        <span
          aria-hidden="true"
          className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)]"
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0" aria-hidden="true">
            <rect width="24" height="24" rx="5.5" fill="#17171A" stroke="#2E2D32" />
            <path d="M5.5 7.2L15.4 12.7L18.5 11V8.6L15.4 10.3L5.5 4.8V7.2Z" fill="#FFFFFF" />
            <path d="M5.5 16.8L15.4 11.3L18.5 13V15.4L15.4 13.7L5.5 19.2V16.8Z" fill="#FFFFFF" />
            <path d="M5.5 6.8V17.2" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
          </svg>
        </span>
      );

    case 'after-effects':
      return (
        <span
          aria-hidden="true"
          className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] border border-[var(--accent-secondary)]/50 bg-[var(--bg-elevated)] font-[var(--font-sans)] text-[10.5px] font-bold tracking-[-0.03em] text-[var(--accent-secondary)] transition-opacity duration-200 ${
            muted ? 'opacity-55 group-hover:opacity-80' : 'opacity-100'
          }`}
        >
          Ae
        </span>
      );

    case 'photoshop':
      return (
        <span
          aria-hidden="true"
          className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] border border-[var(--accent-primary)]/50 bg-[var(--bg-elevated)] font-[var(--font-sans)] text-[10.5px] font-bold tracking-[-0.03em] text-[var(--accent-primary)] transition-opacity duration-200 ${
            muted ? 'opacity-55 group-hover:opacity-80' : 'opacity-100'
          }`}
        >
          Ps
        </span>
      );

    case 'premiere-pro':
      return (
        <span
          aria-hidden="true"
          className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] border border-[var(--accent-secondary)]/50 bg-[var(--bg-elevated)] font-[var(--font-sans)] text-[10.5px] font-bold tracking-[-0.03em] text-[var(--accent-secondary)] transition-opacity duration-200 ${
            muted ? 'opacity-55 group-hover:opacity-80' : 'opacity-100'
          }`}
        >
          Pr
        </span>
      );
  }
}

interface CapCutVideoCardProps {
  project: VideoProject;
  featured?: boolean;
  onPlay: (video: HTMLVideoElement) => void;
  onPause: (video: HTMLVideoElement) => void;
  onHoverChange: (videoId: string | null) => void;
  isNeighborDimmed: boolean;
  playbackError: boolean;
}

function CapCutVideoCard({
  project,
  featured = false,
  onPlay,
  onPause,
  onHoverChange,
  isNeighborDimmed,
  playbackError,
}: CapCutVideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pointerTiltHandlers = usePointerTilt();
  const [isMuted, setIsMuted] = useState(true);
  const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  return (
    <article
      data-video-card
      data-neighbor-dim={isNeighborDimmed ? 'true' : undefined}
      className={`craft-video-card craft-project-card group relative touch-pan-y overflow-visible rounded-[4px] border border-transparent ${
        featured ? 'craft-card-shell' : ''
      }`}
      onPointerEnter={pointerTiltHandlers.onPointerEnter}
      onPointerMove={pointerTiltHandlers.onPointerMove}
      onPointerLeave={pointerTiltHandlers.onPointerLeave}
      onMouseEnter={() => {
        if (canHover()) {
          onHoverChange(project.id);
          if (videoRef.current) onPlay(videoRef.current);
        }
      }}
      onMouseLeave={() => {
        if (canHover()) {
          onHoverChange(null);
          if (videoRef.current) onPause(videoRef.current);
        }
      }}
    >
      <div
        className={`relative w-full overflow-hidden rounded-[4px] bg-[#0D0C0C] ${
          featured
            ? 'aspect-video max-h-[420px] lg:max-h-[460px]'
            : 'aspect-[9/16]'
        }`}
      >
        <video
          ref={videoRef}
          data-project-id={project.id}
          src={`${project.src}#t=0.1`}
          muted={isMuted}
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span aria-hidden="true" className="craft-video-card-glint absolute inset-0 z-[1]" />
        <span aria-hidden="true" className="craft-video-viewfinder craft-video-viewfinder-tl" />
        <span aria-hidden="true" className="craft-video-viewfinder craft-video-viewfinder-tr" />
        <span aria-hidden="true" className="craft-video-viewfinder craft-video-viewfinder-bl" />
        <span aria-hidden="true" className="craft-video-viewfinder craft-video-viewfinder-br" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D0C0C]/95 via-[#0D0C0C]/50 to-transparent px-4 pt-16 pb-4 sm:px-5 sm:pb-5">
          <p className="font-[var(--font-mono)] text-[9px] tracking-[0.12em] text-[#FAF8F5]/70 uppercase">
            {project.number} · {project.category}
          </p>
          <h3 className="mt-1.5 text-base font-bold text-[#FAF8F5] sm:text-lg">
            {project.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            const video = videoRef.current;
            if (!video) return;
            const nextMuted = !isMuted;
            video.muted = nextMuted;
            setIsMuted(nextMuted);
          }}
          aria-label={isMuted ? `Unmute ${project.title}` : `Mute ${project.title}`}
          className="absolute top-3 right-3 z-10 rounded-sm border border-[#FAF8F5]/25 bg-[#0D0C0C]/75 px-3 py-1.5 font-mono text-[10px] tracking-widest text-[#FAF8F5] transition-colors hover:border-[#E85A2A]"
        >
          {isMuted ? 'UNMUTE' : 'MUTE'}
        </button>
        {playbackError && (
          <span
            role="status"
            className="absolute top-3 left-3 z-10 rounded-sm bg-[#0D0C0C]/75 px-2 py-1 font-mono text-[9px] tracking-widest text-[#FAF8F5]/80"
          >
            PREVIEW UNAVAILABLE
          </span>
        )}
      </div>
    </article>
  );
}

interface CapCutVideoShowcaseProps {
  videos: VideoProject[];
}

function CapCutVideoShowcase({ videos }: CapCutVideoShowcaseProps) {
  const showcaseRef = useRef<HTMLDivElement>(null);
  const activeVideoRef = useRef<HTMLVideoElement | null>(null);
  const visibilityRatiosRef = useRef(new Map<HTMLVideoElement, number>());
  const [playbackErrorId, setPlaybackErrorId] = useState<string | null>(null);
  const [hoveredVideoId, setHoveredVideoId] = useState<string | null>(null);

  const pauseVideo = useCallback((video: HTMLVideoElement) => {
    video.pause();
    if (activeVideoRef.current === video) activeVideoRef.current = null;
  }, []);

  const playVideo = useCallback((video: HTMLVideoElement) => {
    const showcase = showcaseRef.current;
    if (!showcase || document.hidden) return;

    showcase.querySelectorAll('video').forEach((otherVideo) => {
      if (otherVideo !== video) otherVideo.pause();
    });
    activeVideoRef.current = video;
    void video.play().then(
      () => setPlaybackErrorId(null),
      () => setPlaybackErrorId(video.dataset.projectId ?? null)
    );
  }, []);

  const pauseAllVideos = useCallback(() => {
    showcaseRef.current?.querySelectorAll('video').forEach((video) => video.pause());
    activeVideoRef.current = null;
  }, []);

  useEffect(() => {
    const showcase = showcaseRef.current;
    if (!showcase) return undefined;

    const hoverPointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const cards = showcase.querySelectorAll<HTMLElement>('[data-video-card]');
    const observer = hoverPointerQuery.matches
      ? null
      : new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const video = entry.target.querySelector('video');
              if (video) {
                visibilityRatiosRef.current.set(
                  video,
                  entry.isIntersecting ? entry.intersectionRatio : 0
                );
              }
            });

            const centeredVideo = [...visibilityRatiosRef.current.entries()]
              .filter(([video, ratio]) => video.isConnected && ratio >= 0.4)
              .sort(([, ratioA], [, ratioB]) => ratioB - ratioA)[0]?.[0];
            if (centeredVideo) {
              if (activeVideoRef.current !== centeredVideo || centeredVideo.paused) {
                playVideo(centeredVideo);
              }
            } else if (activeVideoRef.current) {
              pauseVideo(activeVideoRef.current);
            }
          },
          {
            rootMargin: '-30% 0px -30% 0px',
            threshold: [0.4, 0.6],
          }
        );

    if (observer) {
      cards.forEach((card) => {
        const video = card.querySelector('video');
        if (video) {
          visibilityRatiosRef.current.set(video, 0);
          observer.observe(card);
        }
      });
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseAllVideos();
      } else if (observer) {
        observer.disconnect();
        cards.forEach((card) => observer.observe(card));
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      visibilityRatiosRef.current.clear();
      pauseAllVideos();
    };
  }, [pauseAllVideos, pauseVideo, playVideo]);

  return (
    <div ref={showcaseRef} data-testid="capcut-video-showcase" className="w-full">
      {videos[0] && (
        <CapCutVideoCard
          project={videos[0]}
          featured
          onPlay={playVideo}
          onPause={pauseVideo}
          onHoverChange={setHoveredVideoId}
          isNeighborDimmed={hoveredVideoId !== null && hoveredVideoId !== videos[0].id}
          playbackError={playbackErrorId === videos[0].id}
        />
      )}
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {videos.slice(1).map((project) => (
          <CapCutVideoCard
            key={project.id}
            project={project}
            onPlay={playVideo}
            onPause={pauseVideo}
            onHoverChange={setHoveredVideoId}
            isNeighborDimmed={hoveredVideoId !== null && hoveredVideoId !== project.id}
            playbackError={playbackErrorId === project.id}
          />
        ))}
      </div>
    </div>
  );
}

interface BentoCardProps {
  project: ImageProject;
  spanClass: string;
  aspectClass: string;
  mediaFitClass: string;
  mediaBackgroundClass?: string;
  onOpen: (projectId: string, triggerBtn: HTMLButtonElement) => void;
}

function BentoWorkCard({
  project,
  spanClass,
  aspectClass,
  mediaFitClass,
  mediaBackgroundClass = 'bg-[var(--bg-primary)]',
  onOpen,
}: BentoCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const topRuleRef = useRef<HTMLSpanElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const pointerTiltHandlers = usePointerTilt();
  const hoverAnimationsRef = useRef<{ enter: () => void; leave: () => void } | null>(null);
  // Continuous 0.7s power3.out GSAP quickTo spring physics
  useEffect(() => {
    const card = cardRef.current;
    const preview = previewWrapRef.current;
    const rule = topRuleRef.current;
    const badge = badgeRef.current;
    if (!card || !preview || !rule || !badge) return undefined;

    gsap.set(rule, { scaleX: 0, transformOrigin: 'left center' });
    gsap.set(badge, { y: 4, opacity: 0.9 });

    const zoomTo = gsap.quickTo(preview, 'scale', { duration: 0.7, ease: 'power3.out' });
    const ruleScaleTo = gsap.quickTo(rule, 'scaleX', { duration: 0.7, ease: 'power3.out' });
    const badgeY = gsap.quickTo(badge, 'y', { duration: 0.7, ease: 'power3.out' });
    const badgeOp = gsap.quickTo(badge, 'opacity', { duration: 0.7, ease: 'power3.out' });

    hoverAnimationsRef.current = {
      enter: () => {
        zoomTo(1.03);
        ruleScaleTo(1);
        badgeY(0);
        badgeOp(1);
      },
      leave: () => {
        zoomTo(1);
        ruleScaleTo(0);
        badgeY(4);
        badgeOp(0.9);
      },
    };
    return () => {
      hoverAnimationsRef.current = null;
    };
  }, []);

  return (
    <article
      ref={cardRef}
      data-project-card={project.id}
      data-orientation={project.orientation}
      data-cursor="view"
      className={`craft-pointer-card group relative flex h-full touch-pan-y flex-col justify-between overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)]/94 hover:border-[var(--accent-primary)]/75 ${spanClass}`}
      onPointerEnter={(event) => {
        pointerTiltHandlers.onPointerEnter(event);
        if (
          event.pointerType === 'mouse' &&
          window.matchMedia('(hover: hover) and (pointer: fine)').matches
        ) {
          hoverAnimationsRef.current?.enter();
        }
      }}
      onPointerMove={pointerTiltHandlers.onPointerMove}
      onPointerLeave={(event) => {
        pointerTiltHandlers.onPointerLeave(event);
        hoverAnimationsRef.current?.leave();
      }}
    >
      <button
        type="button"
        data-cursor="view"
        data-sfx="flip"
        aria-label={`Open ${project.title}`}
        onClick={(e) => onOpen(project.id, e.currentTarget)}
        className="craft-card-shell craft-project-card flex h-full w-full cursor-pointer flex-col justify-between text-left focus-visible:outline-offset-[-2px]"
      >
        {/* Continuous GSAP Top Terracotta Hairline */}
        <span
          ref={topRuleRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 left-0 z-20 h-[1.5px] bg-[var(--accent-primary)]"
        />

        {/* Adaptive Media Container */}
        <div
          className={`relative w-full overflow-hidden border-b border-[var(--border-hairline)] ${mediaBackgroundClass} ${aspectClass}`}
        >
          <div className="relative h-full w-full">
            <div
              ref={previewWrapRef}
              className="relative h-full w-full"
            >
                <img
                  src={project.src}
                  alt={project.title}
                  loading="lazy"
                  className={`pointer-events-none h-full w-full ${mediaFitClass}`}
                />
            </div>
          </div>
          <span aria-hidden="true" className="craft-poster-card-glint pointer-events-none absolute inset-0 z-[1]" />
          <span aria-hidden="true" className="craft-video-viewfinder craft-video-viewfinder-tl" />
          <span aria-hidden="true" className="craft-video-viewfinder craft-video-viewfinder-tr" />
          <span aria-hidden="true" className="craft-video-viewfinder craft-video-viewfinder-bl" />
          <span aria-hidden="true" className="craft-video-viewfinder craft-video-viewfinder-br" />

          <span className="micro-meta pointer-events-none absolute top-3.5 left-3.5 z-10 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)]/85 px-2.5 py-1 text-[0.62rem] text-[var(--text-secondary)]">
            {project.number} · {project.tool}
          </span>

          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center justify-between gap-1.5">
            <span
              ref={badgeRef}
              className="micro-meta relative inline-flex items-center gap-2 whitespace-nowrap rounded-[3px] bg-[#E85A2A] px-2.5 py-1 text-[10px] tracking-wider text-[#FAF8F5]"
            >
              {project.badgeLabel}
            </span>
          </div>
        </div>

        {/* Equal-Height Narrative Footer */}
        <div className="pointer-events-none flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <p className="font-[var(--font-mono)] text-[10px] tracking-[0.11em] text-[var(--accent-secondary)] uppercase">
              {project.category}
            </p>
            <h3 className="mt-2 font-[var(--font-display)] text-lg font-bold tracking-[-0.02em] text-[var(--text-primary)] transition-colors duration-300 group-hover:text-[var(--accent-primary)] sm:text-xl">
              {project.title}
            </h3>
            <p className="editorial-body mt-2.5 line-clamp-3 text-[0.92rem] leading-[1.6]">
              {project.caption}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3.5">
            <span className="font-[var(--font-mono)] text-[10.5px] tracking-[0.12em] text-[var(--text-secondary)] uppercase">
              Design Piece
            </span>
            <span className="font-[var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--accent-primary)] uppercase">
              Inspect →
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}

function LockedStayTunedCard() {
  const cardRef = useRef<HTMLButtonElement>(null);

  const handleLockedInteract = () => {
    const el = cardRef.current;
    if (!el) return;
    gsap.killTweensOf(el, 'x');
    gsap.fromTo(
      el,
      { x: 0 },
      {
        keyframes: [
          { x: -4, duration: 0.07, ease: 'power2.out' },
          { x: 4, duration: 0.08, ease: 'power2.inOut' },
          { x: -2.5, duration: 0.07, ease: 'power2.inOut' },
          { x: 0, duration: 0.06, ease: 'power2.out' },
        ],
      }
    );
  };

  return (
    <article
      data-testid="stay-tuned-locked-card"
      className="craft-card-shell craft-project-card relative flex h-full flex-col overflow-hidden rounded-[4px] border border-dashed border-[var(--accent-primary)]/35 bg-[var(--bg-elevated)] md:col-span-4"
    >
      <button
        ref={cardRef}
        type="button"
        aria-disabled="true"
        data-sfx="locked"
        aria-label="Stay tuned — Next design drop locked"
        onClick={handleLockedInteract}
        onPointerEnter={handleLockedInteract}
        className="group flex h-full w-full cursor-not-allowed flex-col justify-between text-left will-change-transform"
      >
        {/* Upper Portrait Stage with Crossed Diagonal Caution Hazard Belts */}
        <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]/90">
          {/* Diagonal Hazard Belt 1 (-18deg) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -left-12 h-9 -rotate-[18deg] border-y border-[var(--accent-primary)]/45 opacity-45 shadow-[0_6px_18px_rgba(18,16,16,0.45)]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, var(--accent-primary), var(--accent-primary) 12px, var(--bg-primary) 12px, var(--bg-primary) 24px)',
            }}
          />

          {/* Crossed Diagonal Hazard Belt 2 (+18deg) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -left-12 h-9 rotate-[18deg] border-y border-[var(--accent-primary)]/35 opacity-38 shadow-[0_6px_18px_rgba(18,16,16,0.45)]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, var(--accent-primary), var(--accent-primary) 12px, var(--bg-primary) 12px, var(--bg-primary) 24px)',
            }}
          />

          {/* Central Crisp Padlock & 'STAY TUNED // NEXT DROP LOCKED' Badge */}
          <div className="relative z-10 mx-4 flex flex-col items-center gap-3 rounded-[4px] border border-[var(--accent-primary)]/55 bg-[var(--bg-elevated)]/92 px-5 py-4 text-center shadow-[0_18px_40px_rgba(18,16,16,0.75)] transition-colors duration-200 group-hover:border-[var(--accent-primary)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-primary)]/50 bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.35" />
                <path
                  d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="font-[var(--font-mono)] text-[10.5px] leading-[1.45] font-medium tracking-[0.14em] text-[var(--text-primary)] uppercase">
              STAY TUNED // NEXT DROP LOCKED
            </span>
          </div>
        </div>

        {/* Matching Equal-Height Bottom Block */}
        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <p className="font-[var(--font-mono)] text-[10px] tracking-[0.11em] text-[var(--accent-primary)]/80 uppercase">
              UPCOMING DROP • FIGMA
            </p>
            <h3 className="mt-2 font-[var(--font-display)] text-lg font-bold tracking-[-0.02em] text-[var(--text-primary)]/60 sm:text-xl">
              Next Case Study in Progress
            </h3>
            <p className="mt-2.5 text-[0.92rem] leading-[1.6] text-[var(--text-secondary)]">
              New interface explorations and visual systems are currently being assembled inside Figma.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3.5">
            <span className="font-[var(--font-mono)] text-[10.5px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
              Darkroom Slot 04
            </span>
            <span className="font-[var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--accent-primary)]/80 uppercase">
              Locked
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}

export default function CraftWorksSection() {
  const prefersReduced = usePrefersReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const toolkitBarRef = useRef<HTMLDivElement>(null);
  const stageRevealRef = useRef<HTMLDivElement>(null);
  const hasMountedFilterRef = useRef(false);
  const lightboxBackdropRef = useRef<HTMLDivElement>(null);
  const lightboxDialogRef = useRef<HTMLDivElement>(null);
  const lightboxBodyRef = useRef<HTMLDivElement>(null);
  const swipeStageRef = useRef<HTMLDivElement>(null);
  const lightboxCloseBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const navDirectionRef = useRef<1 | -1>(1);
  const swipeGestureRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastAt: number;
    deltaX: number;
    velocityX: number;
    horizontal: boolean;
  } | null>(null);
  const swipeWidthRef = useRef(1);
  const swipeCommitTimerRef = useRef<number | null>(null);
  const lockedRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [activeFilter, setActiveFilter] = useState<ToolFilterId>('all');
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);
  const [modalOrientation, setModalOrientation] = useState<'horizontal' | 'vertical'>('horizontal');
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [swipeRotation, setSwipeRotation] = useState(0);
  const [isSwipeDragging, setIsSwipeDragging] = useState(false);

  const triggerLockFeedback = useCallback((toolId: string) => {
    const btn = lockedRefs.current[toolId];
    if (!btn) return;

    const lockIcon = btn.querySelector('.locked-slot-icon');
    const lockTag = btn.querySelector('.locked-slot-tag');

    gsap.killTweensOf(btn, 'x');
    gsap.fromTo(
      btn,
      { x: 0 },
      {
        keyframes: [
          { x: -3, duration: 0.07, ease: 'power2.out' },
          { x: 3, duration: 0.08, ease: 'power2.inOut' },
          { x: -2, duration: 0.07, ease: 'power2.inOut' },
          { x: 0, duration: 0.06, ease: 'power2.out' },
        ],
      }
    );

    if (lockIcon) {
      gsap.fromTo(
        lockIcon,
        { opacity: 0.75, scale: 1 },
        {
          keyframes: [
            { opacity: 1, scale: 1.12, duration: 0.14, ease: 'power2.out' },
            { opacity: 0.75, scale: 1, duration: 0.28, ease: EDITORIAL_EASE },
          ],
        }
      );
    }

    if (lockTag) {
      gsap.fromTo(
        lockTag,
        { scale: 1 },
        {
          keyframes: [
            { scale: 1.06, duration: 0.14, ease: 'power2.out' },
            { scale: 1, duration: 0.28, ease: EDITORIAL_EASE },
          ],
        }
      );
    }
  }, []);

  const capcutProjects = useMemo(
    () =>
      SECTION_05_CRAFT_WORKS.projects.filter(
        (project): project is VideoProject =>
          project.tool === 'CapCut' && project.type === 'video'
      ),
    []
  );
  const figmaProjects = useMemo(
    () =>
      SECTION_05_CRAFT_WORKS.projects.filter(
        (project): project is ImageProject =>
          project.tool === 'Figma' && project.type === 'image'
      ),
    []
  );

  const figmaHero = figmaProjects[0];
  const figmaVerticals = figmaProjects.slice(1);

  const lightboxPool = figmaProjects;

  const openIndex = openProjectId
    ? lightboxPool.findIndex((item) => item.id === openProjectId)
    : -1;
  const activeProject = openIndex >= 0 ? lightboxPool[openIndex] : null;

  const handleOpenProject = useCallback(
    (projectId: string, triggerBtn: HTMLButtonElement) => {
      lastTriggerRef.current = triggerBtn;
      setOpenProjectId(projectId);
    },
    []
  );

  useEffect(() => {
    if (activeProject) {
      setModalOrientation(activeProject.orientation);
    }
  }, [activeProject]);

  const handleCloseLightbox = useCallback(() => {
    setOpenProjectId(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const handleNavigateLightbox = useCallback(
    (direction: 1 | -1) => {
      if (openIndex < 0 || lightboxPool.length <= 1) return;
      navDirectionRef.current = direction;
      const nextIdx = (openIndex + direction + lightboxPool.length) % lightboxPool.length;
      setOpenProjectId(lightboxPool[nextIdx].id);
    },
    [openIndex, lightboxPool]
  );

  const handleLightboxSwipeStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      window.innerWidth >= 768 ||
      event.pointerType !== 'touch' ||
      !activeProject ||
      !event.isPrimary
    ) {
      return;
    }

    if (swipeCommitTimerRef.current !== null) {
      window.clearTimeout(swipeCommitTimerRef.current);
      swipeCommitTimerRef.current = null;
    }
    swipeWidthRef.current = Math.max(1, event.currentTarget.clientWidth);
    swipeGestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastAt: performance.now(),
      deltaX: 0,
      velocityX: 0,
      horizontal: false,
    };
  };

  const handleLightboxSwipeMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = swipeGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;
    if (!gesture.horizontal && Math.abs(deltaY) > 10 && Math.abs(deltaY) > Math.abs(deltaX)) {
      swipeGestureRef.current = null;
      return;
    }
    if (!gesture.horizontal && Math.abs(deltaX) > 8 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15) {
      gesture.horizontal = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsSwipeDragging(true);
    }
    if (!gesture.horizontal) return;

    const now = performance.now();
    gesture.velocityX = (event.clientX - gesture.lastX) / Math.max(1, now - gesture.lastAt);
    gesture.deltaX = deltaX;
    gesture.lastX = event.clientX;
    gesture.lastAt = now;

    const width = swipeWidthRef.current;
    const resisted = Math.sign(deltaX) * Math.min(Math.abs(deltaX) * 0.82, width * 0.72);
    setSwipeOffset(resisted);
    setSwipeRotation(
      Math.max(-8, Math.min(8, (deltaX / width) * 12 + gesture.velocityX * 4))
    );
  };

  const settleLightboxSwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = swipeGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    swipeGestureRef.current = null;
    setIsSwipeDragging(false);

    if (!gesture.horizontal) {
      setSwipeOffset(0);
      setSwipeRotation(0);
      return;
    }

    const width = swipeWidthRef.current;
    const shouldNavigate =
      Math.abs(gesture.deltaX) > width * 0.3 || Math.abs(gesture.velocityX) > 0.55;
    if (!shouldNavigate) {
      setSwipeOffset(0);
      setSwipeRotation(0);
      return;
    }

    const direction: 1 | -1 = gesture.deltaX < 0 ? 1 : -1;
    const exitDistance = Math.min(
      width * 0.86,
      Math.max(Math.abs(gesture.deltaX), width * 0.34) +
        Math.min(Math.abs(gesture.velocityX) * 180, width * 0.32)
    );
    setSwipeOffset(Math.sign(gesture.deltaX) * exitDistance);
    setSwipeRotation(
      Math.max(-9, Math.min(9, (gesture.deltaX / width) * 10 + gesture.velocityX * 5))
    );
    swipeCommitTimerRef.current = window.setTimeout(() => {
      navDirectionRef.current = direction;
      setSwipeOffset(0);
      setSwipeRotation(0);
      handleNavigateLightbox(direction);
      swipeCommitTimerRef.current = null;
    }, 130);
  };

  const cancelLightboxSwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (swipeGestureRef.current?.pointerId !== event.pointerId) return;
    swipeGestureRef.current = null;
    setIsSwipeDragging(false);
    setSwipeOffset(0);
    setSwipeRotation(0);
  };

  useEffect(() => {
    return () => {
      if (swipeCommitTimerRef.current !== null) {
        window.clearTimeout(swipeCommitTimerRef.current);
      }
    };
  }, []);

  // Lightbox entrance choreography and keyboard shortcuts
  useEffect(() => {
    if (!activeProject) return undefined;

    if (lightboxBackdropRef.current) {
      gsap.fromTo(
        lightboxBackdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: 'power2.out' }
      );
    }

    if (lightboxDialogRef.current) {
      gsap.fromTo(
        lightboxDialogRef.current,
        { opacity: 0, y: 24, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: EDITORIAL_EASE }
      );
    }

    window.requestAnimationFrame(() => {
      lightboxCloseBtnRef.current?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        soundEngine.playCardFlip();
        handleCloseLightbox();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        soundEngine.playCrispClick();
        handleNavigateLightbox(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        soundEngine.playCrispClick();
        handleNavigateLightbox(-1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [Boolean(activeProject), handleCloseLightbox, handleNavigateLightbox]);

  // Smooth GSAP slide when the active image lightbox project switches
  useEffect(() => {
    if (!activeProject || !lightboxBodyRef.current) return;
    gsap.fromTo(
      lightboxBodyRef.current,
      { opacity: 0, x: navDirectionRef.current * 24 },
      { opacity: 1, x: 0, duration: 0.34, ease: EDITORIAL_EASE }
    );
  }, [activeProject?.id]);

  // Initial Scroll Choreography: Header -> Toolkit pills stagger (y: 24 -> 0) -> Bento stage unmask
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 84%',
          end: 'top 25%',
          scrub: 0.45,
          fastScrollEnd: true,
          preventOverlaps: true,
        },
      });

      if (kickerRef.current) {
        tl.fromTo(
          kickerRef.current,
          { opacity: 0, x: -22 },
          { opacity: 1, x: 0, duration: 0.25, ease: 'power2.out' },
          0
        );
      }

      if (headlineRef.current) {
        tl.fromTo(
          headlineRef.current,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: 'power3.out',
          },
          0.08
        );
      }

      if (toolkitBarRef.current) {
        const pills = toolkitBarRef.current.querySelectorAll('.toolkit-pill-anim');
        if (pills.length > 0) {
          tl.fromTo(
            pills,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.35,
              stagger: 0.08,
              ease: 'power2.out',
            },
            0.2
          );
        }
      }

      if (stageRevealRef.current) {
        const cards = stageRevealRef.current.querySelectorAll('.craft-card-shell');
        if (cards.length > 0) {
          tl.fromTo(
            cards,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.1,
              ease: 'power3.out',
            },
            0.34
          );
        }
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Smooth GSAP filter transition when switching tabs
  useEffect(() => {
    if (!hasMountedFilterRef.current) {
      hasMountedFilterRef.current = true;
      return;
    }
    const stage = stageRevealRef.current;
    if (!stage) return;

    const cards = stage.querySelectorAll('.craft-project-card');
    if (cards.length === 0) return;

    gsap.fromTo(
      cards,
      {
        opacity: 0,
        y: prefersReduced ? 0 : 18,
        scale: prefersReduced ? 1 : 0.98,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.44,
        stagger: 0.07,
        ease: EDITORIAL_EASE,
        clearProps: 'transform',
      }
    );
  }, [activeFilter, prefersReduced]);

  const showCapcut = activeFilter === 'all' || activeFilter === 'capcut';
  const showFigma = activeFilter === 'all' || activeFilter === 'figma';

  return (
    <section
      ref={sectionRef}
      id="craft"
      aria-labelledby="craft-headline"
      className="relative overflow-x-clip border-t border-[var(--border-hairline)] px-6 py-24 sm:px-10 md:px-16 md:py-36"
    >
      {/* Background Parallax Section Numeral */}
      <span
        data-speed="0.82"
        aria-hidden="true"
        className="editorial-serif pointer-events-none absolute top-14 right-8 -z-10 select-none italic leading-none text-[var(--text-primary)]/[0.025] md:right-16"
        style={{ fontSize: 'clamp(7rem, 16vw, 15rem)' }}
      >
        05
      </span>

      <div data-recess-stage className="mx-auto w-full max-w-[1200px] will-change-transform">
        {/* Section Header */}
        <div data-velocity-skew className="max-w-[780px]">
          <p
            ref={kickerRef}
            className="mb-5 flex items-baseline gap-2.5 text-[var(--text-secondary)]"
          >
            <span className="editorial-serif text-2xl italic text-[var(--accent-primary)]">
              05
            </span>
            <span className="micro-meta">/ CRAFT &amp; SELECTED WORKS</span>
          </p>

          <h2
            ref={headlineRef}
            id="craft-headline"
            className="section-display text-[var(--text-primary)]"
          >
            {SECTION_05_CRAFT_WORKS.headline}
          </h2>
        </div>

        {/* Unified Interactive Toolkit Bar (All, Figma, CapCut + Locked Slots) */}
        <div ref={toolkitBarRef} className="mt-12 border-y border-[var(--border-hairline)] py-5">
          <div
            role="group"
            aria-label="Filter projects by tool"
            className="flex flex-wrap items-stretch gap-3"
          >
            {SECTION_05_CRAFT_WORKS.filters.map((filter) => {
              const isSelected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  data-cursor="pull"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setActiveFilter(filter.id);
                    setOpenProjectId(null);
                  }}
                  className={`toolkit-pill-anim group relative inline-flex min-h-[52px] cursor-pointer items-center gap-3 rounded-[4px] border px-4 py-2.5 text-left transition-colors duration-300 ${
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--bg-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)]/85 text-[var(--text-primary)] hover:border-[var(--accent-primary)]/60'
                  }`}
                >
                  <ToolkitBrandLogo id={filter.id} />
                  <span className="font-[var(--font-display)] text-sm font-bold tracking-[-0.01em]">
                    {filter.label}
                  </span>
                  <span
                    className={`hidden font-[var(--font-mono)] text-[10px] tracking-[0.11em] uppercase sm:inline ${
                      isSelected ? 'text-[var(--bg-primary)]/85' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {filter.subtitle}
                  </span>
                </button>
              );
            })}

            {SECTION_05_CRAFT_WORKS.lockedTools.map((tool) => (
              <button
                key={tool.id}
                ref={(el) => {
                  lockedRefs.current[tool.id] = el;
                }}
                type="button"
                aria-disabled="true"
                data-sfx="locked"
                data-locked-tool={tool.id}
                aria-label={`${tool.name} — Leveling up soon (locked)`}
                onPointerEnter={() => triggerLockFeedback(tool.id)}
                onClick={() => triggerLockFeedback(tool.id)}
                className="toolkit-pill-anim group relative inline-flex min-h-[52px] cursor-not-allowed items-center justify-between gap-3 overflow-hidden rounded-[4px] border border-dashed border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2.5 text-left will-change-transform"
              >
                <span className="relative z-0 inline-flex items-center gap-2.5">
                  <ToolkitBrandLogo id={tool.id} muted />
                  <span className="font-[var(--font-mono)] text-[11.5px] font-medium tracking-[0.12em] whitespace-nowrap text-[var(--text-primary)]/38 uppercase">
                    {tool.name}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[1px] z-[1] rounded-[3px] bg-[var(--bg-elevated)]/25"
                />

                <span className="relative z-10 inline-flex items-center gap-2">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className="locked-slot-icon shrink-0 text-[var(--accent-primary)] opacity-75 transition-opacity duration-200 group-hover:opacity-100"
                  >
                    <rect
                      x="3"
                      y="7"
                      width="10"
                      height="7"
                      rx="1.5"
                      stroke="currentColor"
                      strokeWidth="1.25"
                    />
                    <path
                      d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="locked-slot-tag rounded-[2px] border border-[var(--accent-primary)]/30 bg-[var(--bg-elevated)]/90 px-1.5 py-0.5 font-[var(--font-mono)] text-[9.5px] leading-none tracking-[0.14em] whitespace-nowrap text-[var(--accent-secondary)] uppercase transition-colors duration-200 group-hover:border-[var(--accent-primary)]/65 group-hover:text-[var(--accent-primary)]">
                    LEVELING UP SOON
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Symmetrical Gap-Free 12-Column Bento Showcases */}
        <div ref={stageRevealRef} data-testid="craft-projects-grid" className="mt-14 space-y-16 md:mt-16">
          {/* GROUP 01 — CAPCUT DIRECTOR PREVIEW & FILMSTRIP */}
          {showCapcut && capcutProjects.length > 0 && (
            <div data-testid="bento-group-capcut">
              <div className="mb-6 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <span className="micro-meta text-[0.72rem] text-[var(--accent-primary)]">
                  01 • CAPCUT — VIDEO EDITS &amp; COLOR GRADING
                </span>
                <span className="micro-meta hidden text-[0.66rem] text-[var(--text-muted)] sm:inline">
                  4 Motion Reels
                </span>
              </div>

              <CapCutVideoShowcase videos={capcutProjects} />
            </div>
          )}

          {/* GROUP 02 — FIGMA (12-col Full Panoramic UI + 2 x 4-col Posters + 4-col Locked 'STAY TUNED' Card) */}
          {showFigma && figmaHero && (
            <div data-testid="bento-group-figma">
              <div className="mb-6 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <span className="micro-meta text-[0.72rem] text-[var(--accent-primary)]">
                  02 • FIGMA — INTERFACES &amp; VISUAL POSTERS
                </span>
                <span className="micro-meta hidden text-[0.66rem] text-[var(--text-muted)] sm:inline">
                  3 Works + 1 Upcoming Drop
                </span>
              </div>

              <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-12">
                <BentoWorkCard
                  project={figmaHero}
                  spanClass="md:col-span-12"
                  aspectClass="aspect-[16/7] md:aspect-[21/9]"
                  mediaFitClass="object-contain"
                  onOpen={handleOpenProject}
                />

                {figmaVerticals.map((project) => (
                  <BentoWorkCard
                    key={project.id}
                    project={project}
                    spanClass="md:col-span-4"
                    aspectClass="aspect-[4/5]"
                    mediaFitClass="object-cover"
                    mediaBackgroundClass="bg-transparent"
                    onOpen={handleOpenProject}
                  />
                ))}

                <LockedStayTunedCard />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Adaptive Editorial Full-Screen Lightbox Modal */}
      {activeProject && (
        <div
          ref={lightboxBackdropRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-project-title"
          data-testid="project-lightbox"
          onClick={(event) => {
            if (event.target === event.currentTarget) handleCloseLightbox();
          }}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-[#121010]/90 p-4 sm:p-8"
        >
          <div
            ref={lightboxDialogRef}
            className="relative flex max-h-[92dvh] w-full max-w-[1080px] flex-col overflow-y-auto rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] shadow-[0_28px_80px_rgba(18,16,16,0.8)] will-change-transform"
          >
            {/* Lightbox Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-6 py-4 sm:px-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="editorial-serif text-lg italic text-[var(--accent-primary)]">
                  {activeProject.number}
                </span>
                <span className="rounded-[2px] border border-[var(--accent-primary)]/45 bg-[var(--bg-elevated)] px-2 py-0.5 font-[var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--accent-primary)] uppercase">
                  {activeProject.tool}
                </span>
                <span className="micro-meta text-[0.7rem] text-[var(--text-secondary)]">
                  {activeProject.category}
                </span>
              </div>

              <button
                ref={lightboxCloseBtnRef}
                type="button"
                data-sfx="flip"
                onClick={handleCloseLightbox}
                aria-label="Close project lightbox"
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)]/70 px-3 py-1.5 text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)]/60 hover:text-[var(--text-primary)]"
              >
                <span className="micro-meta text-[0.65rem]">Esc</span>
                <CloseHairlineIcon />
              </button>
            </div>

            {/* Adaptive Lightbox Content Stage */}
            <div ref={lightboxBodyRef} className="p-6 will-change-transform sm:p-8">
              <div
                className={`relative mx-auto w-full ${
                  modalOrientation === 'horizontal'
                    ? 'max-w-5xl aspect-video'
                    : 'max-w-md aspect-[4/5] max-h-[66dvh]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] shadow-[0_12px_28px_rgba(18,16,16,0.12)] transition-transform duration-300 ease-out md:hidden"
                  style={{
                    transform: `translate3d(${-swipeOffset * 0.035}px, ${8 + Math.abs(swipeOffset) * 0.02}px, 0) scale(${0.96 - Math.min(Math.abs(swipeOffset) / swipeWidthRef.current * 0.025, 0.025)})`,
                  }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[1] rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] shadow-[0_8px_20px_rgba(18,16,16,0.1)] transition-transform duration-300 ease-out md:hidden"
                  style={{
                    transform: `translate3d(${-swipeOffset * 0.02}px, ${4 + Math.abs(swipeOffset) * 0.012}px, 0) scale(${0.98 - Math.min(Math.abs(swipeOffset) / swipeWidthRef.current * 0.012, 0.012)})`,
                  }}
                />
                <div
                  ref={swipeStageRef}
                  data-lightbox-orientation={modalOrientation}
                  onPointerDown={handleLightboxSwipeStart}
                  onPointerMove={handleLightboxSwipeMove}
                  onPointerUp={settleLightboxSwipe}
                  onPointerCancel={cancelLightboxSwipe}
                  className="absolute inset-0 z-10 touch-pan-y overflow-hidden rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-primary)]"
                  style={{
                    transform: `translate3d(${swipeOffset}px, ${Math.abs(swipeOffset) * -0.015}px, 0) rotate(${swipeRotation}deg) scale(${1 - Math.min(Math.abs(swipeOffset) / swipeWidthRef.current * 0.035, 0.035)})`,
                    transition: isSwipeDragging
                      ? 'none'
                      : 'transform 420ms cubic-bezier(0.2, 0.85, 0.25, 1.2)',
                  }}
                >
                  <img
                    key={activeProject.id}
                    src={activeProject.src}
                    alt={activeProject.title}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                        setModalOrientation(
                          img.naturalWidth > img.naturalHeight ? 'horizontal' : 'vertical'
                        );
                      }
                    }}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              {/* Title & Full Custom Caption */}
              <div className="mx-auto mt-7 max-w-5xl border-t border-[var(--border-hairline)] pt-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3
                    id="lightbox-project-title"
                    className="font-[var(--font-display)] text-2xl font-extrabold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl"
                  >
                    {activeProject.title}
                  </h3>
                  <span className="font-[var(--font-mono)] text-xs tracking-[0.1em] text-[var(--accent-primary)] uppercase">
                    {activeProject.badgeLabel}
                  </span>
                </div>
                <p className="editorial-body mt-4 max-w-[78ch] text-[1.02rem] leading-[1.72] text-[var(--text-secondary)]">
                  {activeProject.caption}
                </p>
              </div>
            </div>

            {/* Bottom Prev / Next Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)]/65 px-6 py-4 sm:px-8">
              <button
                type="button"
                onClick={() => handleNavigateLightbox(-1)}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 font-[var(--font-mono)] text-xs tracking-[0.1em] text-[var(--text-primary)] uppercase transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                ← Previous
              </button>

              <span className="font-[var(--font-mono)] text-[11px] tracking-[0.14em] text-[var(--text-muted)] tabular-nums uppercase">
                0{openIndex + 1} / 0{lightboxPool.length}
              </span>

              <button
                type="button"
                onClick={() => handleNavigateLightbox(1)}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 font-[var(--font-mono)] text-xs tracking-[0.1em] text-[var(--text-primary)] uppercase transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
