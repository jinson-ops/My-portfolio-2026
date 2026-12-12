import { useEffect, useMemo, useRef } from 'react';

interface LivingStoryStageProps {
  activeSectionId: string;
}

type ArtifactKind =
  | 'pen-bezier'
  | 'playhead-cut'
  | 'welcome-monogram'
  | 'about-identity'
  | 'figma-logo'
  | 'capcut-logo'
  | 'lightroom-logo'
  | 'canva-logo'
  | 'compass-arc'
  | 'academy-cap'
  | 'route-nodes'
  | 'figma-bounds'
  | 'paper-plane'
  | 'signal-rings'
  | 'envelope-frame'
  | 'particle-diamond'
  | 'particle-square'
  | 'particle-cross'
  | 'particle-ring'
  | 'particle-dot';

interface ArtifactSpec {
  id: string;
  kind: ArtifactKind;
  sections: string[];
  radius: number;
  mass: number;
  baseSpeed: number;
  isParticle?: boolean;
}

interface PhysicsBody {
  spec: ArtifactSpec;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  radius: number;
  phase: number;
  wanderFreq: number;
  visibility: number;
  energyBoost: number;
}

const ARTIFACT_SPECS: ArtifactSpec[] = [
  // --- Section 01: Welcome (Introduction / Craft Prelude) ---
  {
    id: 'icon-pen-bezier',
    kind: 'pen-bezier',
    sections: ['welcome'],
    radius: 64,
    mass: 2.6,
    baseSpeed: 13,
  },
  {
    id: 'icon-playhead-cut',
    kind: 'playhead-cut',
    sections: ['welcome'],
    radius: 62,
    mass: 2.5,
    baseSpeed: 14,
  },
  {
    id: 'icon-welcome-monogram',
    kind: 'welcome-monogram',
    sections: ['welcome'],
    radius: 56,
    mass: 2.4,
    baseSpeed: 12,
  },

  // --- Section 02: About Me (Purely Personal Identity) ---
  {
    id: 'icon-about-identity',
    kind: 'about-identity',
    sections: ['about'],
    radius: 64,
    mass: 2.7,
    baseSpeed: 12,
  },
  {
    id: 'icon-about-monogram',
    kind: 'welcome-monogram',
    sections: ['about'],
    radius: 56,
    mass: 2.4,
    baseSpeed: 11.5,
  },

  // --- Section 04 & 05: Creative Apps Suite (Figma, CapCut, Lightroom, Canva) ---
  {
    id: 'icon-figma',
    kind: 'figma-logo',
    sections: ['roles', 'craft'],
    radius: 62,
    mass: 2.6,
    baseSpeed: 13,
  },
  {
    id: 'icon-capcut',
    kind: 'capcut-logo',
    sections: ['roles', 'craft'],
    radius: 62,
    mass: 2.6,
    baseSpeed: 14,
  },
  {
    id: 'icon-lightroom',
    kind: 'lightroom-logo',
    sections: ['craft'],
    radius: 60,
    mass: 2.5,
    baseSpeed: 12.5,
  },
  {
    id: 'icon-canva',
    kind: 'canva-logo',
    sections: ['craft'],
    radius: 60,
    mass: 2.5,
    baseSpeed: 13.5,
  },

  // --- Section 03: Education (Academic Journey & Analytical Foundations) ---
  {
    id: 'icon-compass',
    kind: 'compass-arc',
    sections: ['education'],
    radius: 66,
    mass: 2.8,
    baseSpeed: 11.5,
  },
  {
    id: 'icon-academy',
    kind: 'academy-cap',
    sections: ['education'],
    radius: 60,
    mass: 2.5,
    baseSpeed: 13,
  },
  {
    id: 'icon-route',
    kind: 'route-nodes',
    sections: ['education'],
    radius: 62,
    mass: 2.5,
    baseSpeed: 12.5,
  },

  // --- Section 04 & 05: Extra Craft Selection Marker ---
  {
    id: 'icon-bounds',
    kind: 'figma-bounds',
    sections: ['roles', 'craft'],
    radius: 58,
    mass: 2.4,
    baseSpeed: 13,
  },

  // --- Section 05: Contact & Connection ---
  {
    id: 'icon-plane',
    kind: 'paper-plane',
    sections: ['contact'],
    radius: 58,
    mass: 2.3,
    baseSpeed: 15,
  },
  {
    id: 'icon-signal',
    kind: 'signal-rings',
    sections: ['contact'],
    radius: 62,
    mass: 2.5,
    baseSpeed: 12,
  },
  {
    id: 'icon-envelope',
    kind: 'envelope-frame',
    sections: ['contact'],
    radius: 58,
    mass: 2.4,
    baseSpeed: 13.5,
  },

  // --- Calm Ambient Micro-Particles (quiet film dust across all pages) ---
  {
    id: 'p-diamond',
    kind: 'particle-diamond',
    sections: ['welcome', 'about', 'education', 'roles', 'craft', 'contact'],
    radius: 26,
    mass: 0.75,
    baseSpeed: 19,
    isParticle: true,
  },
  {
    id: 'p-square',
    kind: 'particle-square',
    sections: ['welcome', 'about', 'education', 'roles', 'craft', 'contact'],
    radius: 26,
    mass: 0.75,
    baseSpeed: 17,
    isParticle: true,
  },
  {
    id: 'p-cross',
    kind: 'particle-cross',
    sections: ['welcome', 'about', 'education', 'roles', 'craft', 'contact'],
    radius: 28,
    mass: 0.8,
    baseSpeed: 16,
    isParticle: true,
  },
  {
    id: 'p-ring',
    kind: 'particle-ring',
    sections: ['welcome', 'about', 'education', 'roles', 'craft', 'contact'],
    radius: 28,
    mass: 0.8,
    baseSpeed: 18,
    isParticle: true,
  },
  {
    id: 'p-dot-1',
    kind: 'particle-dot',
    sections: ['welcome', 'about', 'education', 'roles', 'craft', 'contact'],
    radius: 22,
    mass: 0.6,
    baseSpeed: 21,
    isParticle: true,
  },
  {
    id: 'p-dot-2',
    kind: 'particle-dot',
    sections: ['welcome', 'about', 'roles', 'craft', 'contact'],
    radius: 22,
    mass: 0.6,
    baseSpeed: 20,
    isParticle: true,
  },
];

function renderArtifactVisual(kind: ArtifactKind) {
  switch (kind) {
    case 'figma-logo':
      return (
        <svg width="58" height="82" viewBox="0 0 80 120" fill="none" className="block">
          <path
            d="M22 14 H40 A18 18 0 0 1 40 50 H22 A18 18 0 0 1 22 14 Z"
            stroke="var(--text-primary)"
            strokeWidth="1.65"
            fill="rgba(var(--ink-primary-rgb), 0.04)"
          />
          <path
            d="M40 14 H58 A18 18 0 0 1 58 50 H40 V14 Z"
            stroke="var(--accent-primary)"
            strokeWidth="1.75"
            fill="rgba(var(--accent-rgb), 0.08)"
          />
          <path
            d="M22 50 H40 V86 H22 A18 18 0 0 1 22 50 Z"
            stroke="var(--text-primary)"
            strokeWidth="1.65"
            fill="rgba(var(--ink-primary-rgb), 0.04)"
          />
          <circle
            cx="58"
            cy="68"
            r="18"
            stroke="var(--text-primary)"
            strokeWidth="1.65"
            fill="rgba(var(--ink-primary-rgb), 0.04)"
          />
          <path
            d="M22 86 H40 V104 A18 18 0 1 1 22 86 Z"
            stroke="var(--accent-primary)"
            strokeWidth="1.75"
            fill="rgba(var(--accent-rgb), 0.08)"
          />
        </svg>
      );

    case 'capcut-logo':
      return (
        <svg width="68" height="64" viewBox="0 0 96 96" fill="none" className="block">
          {/* Outer rounded square app silhouette */}
          <rect
            x="10"
            y="10"
            width="76"
            height="76"
            rx="18"
            stroke="var(--text-primary)"
            strokeWidth="1.35"
            opacity="0.55"
          />
          {/* CapCut opposing crossed motion ribbons */}
          <path
            d="M24 30 H58 L70 43 L56 43 L46 37 H24 V30 Z"
            stroke="var(--text-primary)"
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="rgba(var(--ink-primary-rgb), 0.06)"
          />
          <path
            d="M24 66 H58 L70 53 L56 53 L46 59 H24 V66 Z"
            stroke="var(--accent-primary)"
            strokeWidth="1.7"
            strokeLinejoin="round"
            fill="rgba(var(--accent-rgb), 0.1)"
          />
          <path
            d="M24 37 L68 59 M24 59 L68 37"
            stroke="var(--text-primary)"
            strokeWidth="1.45"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'lightroom-logo':
      return (
        <svg width="64" height="64" viewBox="0 0 88 88" fill="none" className="block">
          <rect
            x="10"
            y="10"
            width="68"
            height="68"
            rx="16"
            stroke="var(--accent-primary)"
            strokeWidth="1.65"
            fill="rgba(var(--accent-rgb), 0.08)"
          />
          <rect
            x="15"
            y="15"
            width="58"
            height="58"
            rx="12"
            stroke="var(--text-primary)"
            strokeWidth="0.9"
            opacity="0.45"
          />
          <text
            x="44"
            y="53"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="27"
            letterSpacing="-0.5"
          >
            Lr
          </text>
        </svg>
      );

    case 'canva-logo':
      return (
        <svg width="66" height="66" viewBox="0 0 88 88" fill="none" className="block">
          <circle
            cx="44"
            cy="44"
            r="34"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
            fill="rgba(var(--accent-rgb), 0.06)"
          />
          <circle
            cx="44"
            cy="44"
            r="28"
            stroke="var(--accent-primary)"
            strokeWidth="1"
            strokeDasharray="3 4"
            opacity="0.8"
          />
          {/* Calligraphic Canva-inspired 'C' curve */}
          <path
            d="M55 32 C49 26, 37 28, 32 37 C27 46, 30 58, 41 60 C50 61, 56 55, 58 49"
            stroke="var(--accent-primary)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="56" cy="31" r="2.2" fill="var(--text-primary)" />
        </svg>
      );

    case 'about-identity':
      return (
        <svg width="64" height="78" viewBox="0 0 84 104" fill="none" className="block">
          {/* Architectural portrait arch + minimal identity bust */}
          <path
            d="M14 92 V44 A28 28 0 0 1 70 44 V92 Z"
            stroke="var(--text-primary)"
            strokeWidth="1.35"
            fill="rgba(var(--accent-rgb), 0.05)"
          />
          <circle cx="42" cy="40" r="10.5" stroke="var(--accent-primary)" strokeWidth="1.6" />
          <path
            d="M24 80 C25 65, 34 59, 42 59 C50 59, 59 65, 60 80"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'welcome-monogram':
      return (
        <svg width="64" height="64" viewBox="0 0 84 84" fill="none" className="block">
          <circle cx="42" cy="42" r="32" stroke="var(--text-primary)" strokeWidth="1.15" strokeDasharray="3 5" />
          <text
            x="42"
            y="51"
            textAnchor="middle"
            fill="var(--accent-primary)"
            fontFamily="Instrument Serif, Georgia, serif"
            fontStyle="italic"
            fontSize="30"
          >
            Jj
          </text>
        </svg>
      );

    case 'pen-bezier':
      return (
        <svg width="78" height="62" viewBox="0 0 120 96" fill="none" className="block">
          <line
            x1="16"
            y1="74"
            x2="48"
            y2="24"
            stroke="var(--text-primary)"
            strokeWidth="1.1"
            strokeDasharray="3 4"
            opacity="0.7"
          />
          <line
            x1="72"
            y1="72"
            x2="104"
            y2="22"
            stroke="var(--text-primary)"
            strokeWidth="1.1"
            strokeDasharray="3 4"
            opacity="0.7"
          />
          <path
            d="M 16 74 C 48 24, 72 72, 104 22"
            stroke="var(--accent-primary)"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <circle cx="48" cy="24" r="3.5" stroke="var(--text-primary)" strokeWidth="1.15" fill="var(--bg-primary)" />
          <circle cx="72" cy="72" r="3.5" stroke="var(--text-primary)" strokeWidth="1.15" fill="var(--bg-primary)" />
          <rect x="12" y="70" width="8" height="8" fill="var(--accent-primary)" stroke="var(--text-primary)" strokeWidth="1" />
          <rect x="100" y="18" width="8" height="8" fill="var(--accent-primary)" stroke="var(--text-primary)" strokeWidth="1" />
        </svg>
      );

    case 'playhead-cut':
      return (
        <svg width="78" height="50" viewBox="0 0 120 76" fill="none" className="block">
          <line x1="8" y1="38" x2="112" y2="38" stroke="var(--text-primary)" strokeWidth="1.25" opacity="0.7" />
          <line x1="22" y1="30" x2="22" y2="46" stroke="var(--text-primary)" strokeWidth="1.1" opacity="0.55" />
          <line x1="42" y1="32" x2="42" y2="44" stroke="var(--text-primary)" strokeWidth="1.1" opacity="0.55" />
          <line x1="82" y1="32" x2="82" y2="44" stroke="var(--text-primary)" strokeWidth="1.1" opacity="0.55" />
          <line x1="100" y1="30" x2="100" y2="46" stroke="var(--text-primary)" strokeWidth="1.1" opacity="0.55" />
          <line x1="60" y1="14" x2="60" y2="66" stroke="var(--accent-primary)" strokeWidth="1.6" />
          <polygon
            points="60,8 66,14 60,20 54,14"
            stroke="var(--accent-primary)"
            strokeWidth="1.3"
            fill="rgba(var(--accent-rgb), 0.28)"
          />
        </svg>
      );

    case 'compass-arc':
      return (
        <svg width="82" height="82" viewBox="0 0 110 110" fill="none" className="block">
          <circle
            cx="55"
            cy="55"
            r="44"
            stroke="var(--text-primary)"
            strokeWidth="1.15"
            strokeDasharray="3 6"
          />
          <path
            d="M 55 11 A 44 44 0 0 1 99 55"
            stroke="var(--accent-primary)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="55" cy="55" r="24" stroke="var(--text-primary)" strokeWidth="0.95" opacity="0.65" />
          <path d="M47 55 H63 M55 47 V63" stroke="var(--accent-primary)" strokeWidth="1.35" />
        </svg>
      );

    case 'academy-cap':
      return (
        <svg width="72" height="58" viewBox="0 0 96 76" fill="none" className="block">
          <polygon
            points="48,14 86,32 48,50 10,32"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
            strokeLinejoin="round"
            fill="rgba(var(--accent-rgb), 0.07)"
          />
          <path
            d="M26 40 V56 C26 61, 70 61, 70 56 V40"
            stroke="var(--accent-primary)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line x1="80" y1="35" x2="80" y2="56" stroke="var(--accent-primary)" strokeWidth="1.4" />
          <circle cx="80" cy="59" r="3" fill="var(--accent-primary)" />
        </svg>
      );

    case 'route-nodes':
      return (
        <svg width="76" height="54" viewBox="0 0 110 74" fill="none" className="block">
          <path
            d="M16 54 C 40 54, 46 20, 94 20"
            stroke="var(--accent-primary)"
            strokeWidth="1.4"
            strokeDasharray="3 6"
            strokeLinecap="round"
          />
          <circle cx="16" cy="54" r="5" stroke="var(--text-primary)" strokeWidth="1.4" fill="var(--bg-primary)" />
          <circle cx="94" cy="20" r="6" stroke="var(--accent-primary)" strokeWidth="1.5" fill="rgba(var(--accent-rgb), 0.25)" />
        </svg>
      );

    case 'figma-bounds':
      return (
        <div className="relative flex h-[54px] w-[72px] items-center justify-center border border-dashed border-[var(--accent-primary)]/[0.18]">
          <span className="absolute -top-1 -left-1 h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
          <span className="absolute -top-1 -right-1 h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
          <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[var(--accent-primary)] bg-[var(--bg-primary)]" />
          <span className="absolute -right-1 -bottom-1 h-2 w-2 border border-[var(--accent-primary)] bg-[var(--accent-primary)]" />
          <span className="font-[var(--font-mono)] text-[8.5px] tracking-[0.14em] text-[var(--accent-primary)] uppercase">
            FRAME
          </span>
        </div>
      );

    case 'paper-plane':
      return (
        <svg width="58" height="58" viewBox="0 0 48 48" fill="none" className="block">
          <path
            d="M42 6 L20 28 M42 6 L28 42 L20 28 L6 20 L42 6 Z"
            stroke="var(--text-primary)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="36" r="6" stroke="var(--accent-primary)" strokeWidth="1.15" strokeDasharray="2 3" />
        </svg>
      );

    case 'signal-rings':
      return (
        <svg width="66" height="66" viewBox="0 0 80 80" fill="none" className="block">
          <circle cx="40" cy="40" r="32" stroke="var(--text-primary)" strokeWidth="1" strokeDasharray="3 5" opacity="0.65" />
          <circle cx="40" cy="40" r="20" stroke="var(--accent-primary)" strokeWidth="1.25" opacity="0.85" />
          <circle cx="40" cy="40" r="5" stroke="var(--text-primary)" strokeWidth="1.4" fill="rgba(var(--accent-rgb), 0.25)" />
        </svg>
      );

    case 'envelope-frame':
      return (
        <svg width="66" height="48" viewBox="0 0 88 64" fill="none" className="block">
          <rect x="8" y="10" width="72" height="44" rx="4" stroke="var(--text-primary)" strokeWidth="1.35" />
          <path d="M10 14 L44 38 L78 14" stroke="var(--accent-primary)" strokeWidth="1.45" strokeLinecap="round" />
        </svg>
      );

    case 'particle-diamond':
      return (
        <svg width="14" height="14" viewBox="0 0 18 18" fill="none" className="block">
          <polygon
            points="9,2 16,9 9,16 2,9"
            stroke="var(--accent-primary)"
            strokeWidth="1.3"
            fill="rgba(var(--accent-rgb), 0.18)"
          />
        </svg>
      );

    case 'particle-square':
      return <span className="block h-2.5 w-2.5 border border-[var(--text-primary)]/70 bg-[var(--bg-primary)]/60" />;

    case 'particle-cross':
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="block">
          <path d="M8 2 V14 M2 8 H14" stroke="var(--accent-secondary)" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'particle-ring':
      return <span className="block h-3.5 w-3.5 rounded-full border border-[var(--accent-primary)]/75" />;

    case 'particle-dot':
      return <span className="block h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />;
  }
}

export default function LivingStoryStage({ activeSectionId }: LivingStoryStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeSectionRef = useRef<string>(activeSectionId);
  activeSectionRef.current = activeSectionId;

  const specs = useMemo(() => ARTIFACT_SPECS, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isCompact = width < 640;

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
      lastX: -9999,
      lastY: -9999,
    };

    const initialSection = activeSectionRef.current || 'welcome';

    // Initialize every body cleanly spread across the viewport with slow, relaxed velocity
    const bodies: PhysicsBody[] = specs.map((spec, idx) => {
      const cols = Math.ceil(Math.sqrt(specs.length * (width / Math.max(1, height))));
      const rows = Math.ceil(specs.length / Math.max(1, cols));
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cellW = width / Math.max(1, cols);
      const cellH = height / Math.max(1, rows);

      const radius = isCompact ? spec.radius * 0.72 : spec.radius;
      const jitterX = (((idx * 73) % 100) / 100 - 0.5) * cellW * 0.36;
      const jitterY = (((idx * 47) % 100) / 100 - 0.5) * cellH * 0.36;

      const x = Math.max(radius + 22, Math.min(width - radius - 22, (col + 0.5) * cellW + jitterX));
      const y = Math.max(radius + 22, Math.min(height - radius - 22, (row + 0.5) * cellH + jitterY));

      const heading = ((idx * 137.5) % 360) * (Math.PI / 180);
      const speed = spec.baseSpeed * (isCompact ? 0.8 : 1);
      const startsVisible = spec.sections.includes(initialSection);

      return {
        spec,
        x,
        y,
        vx: Math.cos(heading) * speed,
        vy: Math.sin(heading) * speed,
        angle: ((idx * 19) % 16) - 8,
        vAngle: (idx % 2 === 0 ? 1 : -1) * (1.8 + (idx % 3) * 0.7),
        radius,
        phase: idx * 1.15,
        wanderFreq: 0.22 + (idx % 5) * 0.05,
        visibility: startsVisible ? 1 : 0,
        energyBoost: 0,
      };
    });

    // Relaxation passes so all initial positions have zero overlap
    for (let pass = 0; pass < 14; pass++) {
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const minDist = a.radius + b.radius + 18;
          if (dist < minDist) {
            const push = (minDist - dist) * 0.52;
            const nx = dx / dist;
            const ny = dy / dist;
            a.x -= nx * push;
            a.y -= ny * push;
            b.x += nx * push;
            b.y += ny * push;
          }
        }
      }
    }

    let prevScrollY = window.scrollY;
    let scrollVelocityImpulse = 0;
    let lastTime = performance.now();
    let rafId: number | null = null;
    let inputFrameId: number | null = null;
    let scrollUpdatePending = false;
    let pendingTouchPoint: { x: number; y: number } | null = null;

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isCompact = width < 640;
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        b.radius = isCompact ? b.spec.radius * 0.72 : b.spec.radius;
        b.x = Math.max(b.radius + 18, Math.min(width - b.radius - 18, b.x));
        b.y = Math.max(b.radius + 18, Math.min(height - b.radius - 18, b.y));
      }
    };

    const flushInputFrame = () => {
      inputFrameId = null;
      if (scrollUpdatePending) {
        scrollUpdatePending = false;
        const currentY = window.scrollY;
        const dy = currentY - prevScrollY;
        prevScrollY = currentY;
        scrollVelocityImpulse = Math.max(-28, Math.min(28, scrollVelocityImpulse - dy * 0.045));
      }

      if (pendingTouchPoint) {
        pointer.x = pendingTouchPoint.x;
        pointer.y = pendingTouchPoint.y;
        pointer.active = true;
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

    const onPointerMove = (event: PointerEvent) => {
      const nx = event.clientX;
      const ny = event.clientY;
      if (pointer.lastX > -5000) {
        pointer.vx = (nx - pointer.lastX) * 0.8;
        pointer.vy = (ny - pointer.lastY) * 0.8;
      }
      pointer.lastX = nx;
      pointer.lastY = ny;
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onTouchMove = (event: TouchEvent) => {
      const t = event.touches[0];
      if (!t) return;
      pendingTouchPoint = { x: t.clientX, y: t.clientY };
      scheduleInputFrame();
    };

    const onStudioRipple = (event: Event) => {
      const customEvent = event as CustomEvent<{ x?: number; y?: number }>;
      const rx = customEvent.detail?.x ?? width * 0.5;
      const ry = customEvent.detail?.y ?? height * 0.45;
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (b.visibility < 0.05) continue;
        const dx = b.x - rx;
        const dy = b.y - ry;
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Math.max(width, height) * 0.65;
        if (dist < reach) {
          const kick = (1 - dist / reach) * 32;
          b.vx += (dx / dist) * kick;
          b.vy += (dy / dist) * kick;
          b.energyBoost = Math.min(0.6, b.energyBoost + 0.35);
        }
      }
    };

    const step = (now: number) => {
      if (document.hidden) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now * 0.001;
      const currentSection = activeSectionRef.current || 'welcome';

      // Smoothly apply gentle scroll buoyancy
      if (Math.abs(scrollVelocityImpulse) > 0.1) {
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          b.vy += scrollVelocityImpulse * dt * 0.9;
        }
        scrollVelocityImpulse *= 0.9;
      } else {
        scrollVelocityImpulse = 0;
      }

      // 1. Update section-driven visibility evolution + slow relaxed drift
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        const belongsToPage = b.spec.sections.includes(currentSection);
        if (b.visibility <= 0.005 && !belongsToPage) {
          const el = itemRefs.current[i];
          if (el && el.style.display !== 'none') el.style.display = 'none';
          continue;
        }
        const targetVis = belongsToPage ? 1 : 0;

        // Silky, unhurried crossfade (~1.4s ease) as visitor moves across pages
        const fadeRate = belongsToPage ? 2.4 : 1.9;
        b.visibility += (targetVis - b.visibility) * Math.min(1, dt * fadeRate);
        if (Math.abs(targetVis - b.visibility) < 0.004) b.visibility = targetVis;

        // Calm wandering steering so every element curves organically across the room
        const steerAngle = elapsed * b.wanderFreq + b.phase;
        const steerForce = b.spec.isParticle ? 5.2 : 3.4;
        b.vx += Math.cos(steerAngle) * steerForce * dt;
        b.vy += Math.sin(steerAngle * 1.13) * steerForce * dt;

        // Gentle cursor / touch part-the-waters response
        if (pointer.active && b.visibility > 0.05) {
          const pdx = b.x - pointer.x;
          const pdy = b.y - pointer.y;
          const pdist = Math.hypot(pdx, pdy);
          const playRadius = b.radius + (b.spec.isParticle ? 110 : 140);
          if (pdist < playRadius && pdist > 0.1) {
            const strength = Math.pow(1 - pdist / playRadius, 1.6);
            const push = strength * 68 * dt;
            b.vx += (pdx / pdist) * push + pointer.vx * strength * 0.015;
            b.vy += (pdy / pdist) * push + pointer.vy * strength * 0.015;
            b.energyBoost = Math.min(0.6, b.energyBoost + strength * 0.1);
          }
        }

        // Regulate relaxed cruising speed
        const targetSpeed = b.spec.baseSpeed * (isCompact ? 0.8 : 1);
        const speed = Math.hypot(b.vx, b.vy) || 1;
        const maxSpeed = targetSpeed * 1.85;
        const minSpeed = targetSpeed * 0.72;

        if (speed > maxSpeed) {
          const damp = 1 - (1 - maxSpeed / speed) * 0.1;
          b.vx *= damp;
          b.vy *= damp;
        } else if (speed < minSpeed) {
          const boost = minSpeed / speed;
          b.vx *= 1 + (boost - 1) * 0.06;
          b.vy *= 1 + (boost - 1) * 0.06;
        }

        // Integrate relaxed position & gentle rotation
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += b.vAngle * dt;
        b.vAngle *= 0.995;
        if (Math.abs(b.vAngle) < 1.4) {
          b.vAngle += (b.phase % 2 > 1 ? 1 : -1) * 0.8 * dt;
        }
        b.energyBoost *= 0.94;

        // Soft cushioned bounce off viewport margins
        const pad = isCompact ? 16 : 26;
        const minX = b.radius + pad;
        const maxX = Math.max(minX + 10, width - b.radius - pad);
        const minY = b.radius + pad;
        const maxY = Math.max(minY + 10, height - b.radius - pad);

        if (b.x < minX) {
          b.x = minX;
          b.vx = Math.abs(b.vx) * 0.9;
        } else if (b.x > maxX) {
          b.x = maxX;
          b.vx = -Math.abs(b.vx) * 0.9;
        }

        if (b.y < minY) {
          b.y = minY;
          b.vy = Math.abs(b.vy) * 0.9;
        } else if (b.y > maxY) {
          b.y = maxY;
          b.vy = -Math.abs(b.vy) * 0.9;
        }
      }

      // 2. Collision separation among active/emerging bodies so icons NEVER collide or stack
      const extraGap = isCompact ? 14 : 24;
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        if (a.visibility < 0.02 && !a.spec.sections.includes(currentSection)) continue;

        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          if (b.visibility < 0.02 && !b.spec.sections.includes(currentSection)) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.radius + b.radius + extraGap;

          if (dist < minDist) {
            const nx = dist > 0.001 ? dx / dist : 1;
            const ny = dist > 0.001 ? dy / dist : 0;
            const overlap = minDist - dist;

            const invMassA = 1 / a.spec.mass;
            const invMassB = 1 / b.spec.mass;
            const invMassSum = invMassA + invMassB;

            a.x -= nx * overlap * (invMassA / invMassSum);
            a.y -= ny * overlap * (invMassA / invMassSum);
            b.x += nx * overlap * (invMassB / invMassSum);
            b.y += ny * overlap * (invMassB / invMassSum);

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;

            if (velAlongNormal < 0) {
              const restitution = 0.72;
              const jImpulse = (-(1 + restitution) * velAlongNormal) / invMassSum;
              const ix = jImpulse * nx;
              const iy = jImpulse * ny;

              a.vx -= ix * invMassA;
              a.vy -= iy * invMassA;
              b.vx += ix * invMassB;
              b.vy += iy * invMassB;

              a.vAngle += (ny - nx) * 2.2;
              b.vAngle -= (ny - nx) * 2.2;
            }
          }
        }
      }

      // 3. Apply silky crossfaded GPU transforms directly to DOM nodes
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        const el = itemRefs.current[i];
        if (!el) continue;

        const display = b.visibility <= 0.005 ? 'none' : 'flex';
        if (el.style.display !== display) {
          el.style.display = display;
        }
        if (display === 'none') {
          continue;
        }

        const peakOpacity = b.spec.isParticle ? 0.2 : 0.22;
        const opacity = (peakOpacity + b.energyBoost * 0.1) * b.visibility;
        const enterScale = 0.88 + 0.12 * b.visibility;
        const iconScale = (isCompact ? 0.78 : 1) * enterScale * (1 + b.energyBoost * 0.05);

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${b.angle.toFixed(2)}deg) scale(${iconScale.toFixed(3)})`;
      }

      pointer.vx *= 0.82;
      pointer.vy *= 0.82;
      rafId = requestAnimationFrame(step);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
      } else if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('studio-ripple', onStudioRipple);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (inputFrameId !== null) cancelAnimationFrame(inputFrameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('studio-ripple', onStudioRipple);
    };
  }, [specs]);

  return (
    <div
      ref={stageRef}
      data-testid="living-story-stage"
      data-active-section={activeSectionId}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {specs.map((spec, idx) => (
        <div
          key={spec.id}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          data-physics-body={spec.id}
          data-physics-kind={spec.kind}
          data-physics-sections={spec.sections.join(',')}
          className="absolute top-0 left-0 flex items-center justify-center select-none will-change-transform"
          style={{ display: 'none', opacity: 0 }}
        >
          {renderArtifactVisual(spec.kind)}
        </div>
      ))}
    </div>
  );
}
