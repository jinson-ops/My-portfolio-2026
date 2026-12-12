export interface SectionNavItem {
  number: string;
  id: string;
  label: string;
}

export interface EducationNode {
  step: string;
  period: string;
  title: string;
  subtitle: string;
  note: string;
}

export interface CraftToolFilter {
  id: 'all' | 'figma' | 'capcut';
  label: string;
  subtitle: string;
}

export interface ProjectShowcaseItem {
  id: string;
  number: string;
  type: 'video' | 'image';
  tool: 'Figma' | 'CapCut';
  badgeLabel: string;
  orientation: 'horizontal' | 'vertical';
  title: string;
  category: string;
  src: string;
  caption: string;
}

export const PORTFOLIO_SECTIONS: SectionNavItem[] = [
  { number: '01', id: 'welcome', label: 'Home' },
  { number: '02', id: 'about', label: 'About Me' },
  { number: '03', id: 'education', label: 'Education' },
  { number: '04', id: 'roles', label: 'Current Roles' },
  { number: '05', id: 'craft', label: 'Craft & Works' },
  { number: '06', id: 'contact', label: 'Contact' },
];

export const SITE_META = {
  indexLeft: 'JINSON JAMES — PORTFOLIO / 2026',
  indexRight: 'KERALA, INDIA',
  portraitSources: ['/posters/me.png', '/me.png', '/jinson.png'],
  idCardFront: '/posters/id%20front%20sb.png',
  idCardBack: '/posters/id%20back%20SB.png',
  portraitAlt: 'Portrait of Jinson James, Visual Designer and Video Editor',
} as const;

export const SECTION_01_OPENING = {
  kicker: '01 / WELCOME',
  headlineLead: 'Hi there, I’m',
  headlineAccent: 'Jinson.',
  hoverTag: 'Visual Designer & Video Editor',
  subCaption:
    'Visual Designer & Video Editor — crafting minimalist interfaces, posters, and rhythm-driven cuts.',
  roleRibbons: [
    '✦ Visual Designer & Video Editor — Figma & CapCut',
    '✦ Minimalist Interfaces, Posters & Editorial Layouts',
    '✦ Rhythm-Driven Video Cuts & Color Grading',
  ] as const,
  tapHint: 'Tap Jinson to play',
  scrollCueLabel: 'Scroll to work',
} as const;

export const SECTION_02_ABOUT = {
  sectionNumber: '02',
  sectionLabel: '02 / ABOUT ME',
  headline: 'About Me',
  leadLine:
    'I’m Jinson James — a minimalist design lover and visual editor obsessed with restraint, clean geometry, and the quiet rhythm between frames.',
  bioParagraphs: [
    'Whether I’m structuring a clean interface in Figma or pacing a cut in CapCut, I believe great visual work never shouts. Every margin, typeface, and transition exists to guide the eye naturally and let the mood breathe.',
    'Based in Kerala and currently pursuing my B.Tech in Computer Science, I spend my time turning blank canvases into calm, intentional visual stories — balancing structured design systems by day with atmospheric video edits by night.',
  ] as const,
} as const;

export const SECTION_03_EDUCATION = {
  sectionNumber: '03',
  sectionLabel: '03 / EDUCATION',
  headline: 'Education',
  nodes: [
    {
      step: '01',
      period: '2013 — 2025',
      title: 'Higher Secondary Education',
      subtitle: 'Bethany Central School',
      note: 'Class I to Class XII • Built early discipline, visual curiosity, and creative foundations.',
    },
    {
      step: '02',
      period: '2025 — 2029',
      title: 'B.Tech in Computer Science & Engineering',
      subtitle: 'Providence College of Engineering, Chengannur',
      note: 'B.Tech in Computer Science & Engineering (KTU) • Blending engineering logic with visual design.',
    },
  ] satisfies EducationNode[],
} as const;

export const SECTION_04_ROLES = {
  sectionNumber: '04',
  sectionLabel: '04 / CURRENT ROLES',
  headline: 'Where I’m building right now.',
  primaryRole: {
    roleTitle: 'Designer — IEEE SB PRC EXECOM ’26',
    organization: 'IEEE SB PRC',
    organizationFull: 'IEEE Student Branch — Providence College of Engineering',
    statusBadge: 'ACTIVE ROLE',
    description:
      'Dedicated graphic and poster designer for IEEE SB PRC — translating campus initiatives and technical events into crisp, uncluttered editorial visuals and institutional print communication.',
  },
  designHighlights: [
    {
      title: 'Visual Identity & Event Posters',
      detail:
        'Crafting clean, high-contrast posters, announcements, and campaign visuals in Figma for IEEE SB PRC events.',
    },
    {
      title: 'Typographic Restraint & Layout Systems',
      detail:
        'Translating event briefs into structured, print-grade editorial compositions.',
    },
    {
      title: 'Branch Design Direction',
      detail:
        'Maintaining a cohesive, uncluttered visual standard across student branch communications.',
    },
  ] as const,
} as const;

export const SECTION_05_CRAFT_WORKS = {
  sectionNumber: '05',
  sectionLabel: '05 / CRAFT & SELECTED WORKS',
  headline: 'Tools I trust. Stories I’ve shaped.',
  filters: [
    { id: 'all', label: 'All', subtitle: '7 Selected Works' },
    { id: 'figma', label: 'Figma', subtitle: 'UI/UX & Visual Systems' },
    { id: 'capcut', label: 'CapCut', subtitle: 'Motion, Pacing & Edits' },
  ] satisfies CraftToolFilter[],
  lockedTools: [
    { id: 'after-effects', name: 'After Effects' },
    { id: 'photoshop', name: 'Photoshop' },
    { id: 'premiere-pro', name: 'Premiere Pro' },
  ] as const,
  projects: [
    {
      id: 'capcut-01',
      number: '01',
      type: 'video',
      tool: 'CapCut',
      badgeLabel: 'Cut in CapCut',
      orientation: 'horizontal',
      title: 'The Silent of the Seaside',
      category: 'Color Grading • Restraint • Timed Captions',
      src: '/videos/pause-this-moment.mp4',
      caption:
        'Minimalist live-action visual piece built around atmospheric stillness, natural wave pacing, and warm teal-and-amber cinematic color grading. Edited with clean widescreen framing, subtle narrative subtitles, and unhurried cuts that let the mood breathe without visual clutter.',
    },
    {
      id: 'capcut-02',
      number: '02',
      type: 'video',
      tool: 'CapCut',
      badgeLabel: 'Cut in CapCut',
      orientation: 'vertical',
      title: 'World Ablaze — Dramatic AMV & Quality Enhancement',
      category: 'Upscaled Clarity • Emotional Pacing • Kinetic Typography',
      src: '/videos/worldablaze.mp4',
      caption:
        'Story-driven Demon Slayer AMV focused on crisp visual upscaling, fiery tonal grading, and vocal-synced pacing. Pairs sharp, dramatic scene cuts with clean, timed lyric typography to build tension from quiet dread to full explosion.',
    },
    {
      id: 'capcut-03',
      number: '03',
      type: 'video',
      tool: 'CapCut',
      badgeLabel: 'Cut in CapCut',
      orientation: 'vertical',
      title: 'Flashpoint — High-Impact Power & Transition Edit',
      category: 'Aggressive Transitions • Speed-Ramping • Beat Impact',
      src: '/videos/flashpoint.mp4',
      caption:
        'High-octane action edit engineered around rapid whip-pan transitions, directional motion blurs, and frame-accurate beat drops. Designed to maximize kinetic momentum and raw impact through tight velocity curves and explosive visual flow.',
    },
    {
      id: 'capcut-04',
      number: '04',
      type: 'video',
      tool: 'CapCut',
      badgeLabel: 'Cut in CapCut',
      orientation: 'vertical',
      title: 'Katen Kyōkotsu — Live-Action to AMV Match Cut',
      category: 'Concept Direction • Physical Match-Cuts • Hybrid Editing',
      src: '/videos/katenkyokutsu.mp4',
      caption:
        'Hybrid concept reel blending raw live-action framing with high-speed anime transitions. Planned around physical posture and katana movement—locking real-world camera motion directly into Shunsui Kyōraku’s Bankai release on the exact audio drop.',
    },
    {
      id: 'figma-01',
      number: '05',
      type: 'image',
      tool: 'Figma',
      badgeLabel: 'Built in Figma',
      orientation: 'horizontal',
      title: 'Coffee Espacio — Mobile Cafe Ordering UI',
      category: 'UI/UX Prototyping • Design Systems • Mobile Flow',
      src: '/posters/coffee-espacio-ui.png',
      caption:
        'End-to-end mobile coffee ordering experience crafted in Figma, spanning splash, authentication, menu discovery, user profile, and cart checkout. Built around warm espresso and parchment tones, textured card surfaces, and intuitive thumb-friendly navigation.',
    },
    {
      id: 'figma-02',
      number: '06',
      type: 'image',
      tool: 'Figma',
      badgeLabel: 'Built in Figma',
      orientation: 'vertical',
      title: 'Happy Children’s Day — IEEE SB PRC Visual Poster',
      category: 'Visual Storytelling • Depth Composition • Color',
      src: '/posters/childrensday.jpg',
      caption:
        'Commemorative visual poster designed for IEEE SB PRC celebrating childhood curiosity and imagination. Built in Figma using layered architectural window framing, warm directional sunlight shadows, and playful foreground props to create depth and nostalgia.',
    },
    {
      id: 'figma-03',
      number: '07',
      type: 'image',
      tool: 'Figma',
      badgeLabel: 'Built in Figma',
      orientation: 'vertical',
      title: 'Design Patent Milestone — IEEE SB PRC Recognition',
      category: 'Institutional Branding • Typographic Hierarchy',
      src: '/posters/patent-congrats.png',
      caption:
        'Official congratulations poster designed for IEEE SB PRC honoring Dr. Sumod Sundar (Branch Counselor & HOD, Dept. of CSE) on being awarded a design patent for an IoT wearable device. Structured around bold typographic contrast, clean portrait masking, and balanced institutional branding.',
    },
  ] satisfies ProjectShowcaseItem[],
} as const;

export const SECTION_06_CONTACT = {
  sectionNumber: '06',
  sectionLabel: '06 / CONTACT',
  headline: 'Have an idea, a frame, or a project worth building?',
  ctaEyebrow: 'Say Hello to Jinson',
  ctaButton: 'Start a Conversation',
  email: 'jinsonjames787@gmail.com',
  linkedinUrl:
    'https://www.linkedin.com/in/jinson-james-356555375?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  marqueeText: 'DESIGNED WITH INTENT • JINSON JAMES • 2026',
} as const;
