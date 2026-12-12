# Jinson James — Editorial Portfolio

A scroll-driven, five-section Warm Editorial Dark "About Me" portfolio built with **React + TypeScript + Vite**, **Tailwind CSS**, **GSAP (ScrollTrigger + CustomEase)**, and **Lenis** smooth scrolling.

## Structure

```text
├── public/
│   ├── jinson.png                         # Place Jinson's transparent cutout portrait here
│   ├── favicon.svg
│   └── og-cover.svg
├── src/
│   ├── data/portfolio.ts                  # Typed copy & links for all 5 sections
│   ├── hooks/usePrefersReducedMotion.ts
│   ├── lib/gsapSetup.ts                   # GSAP ScrollTrigger + CustomEase registration
│   ├── components/
│   │   ├── sections/
│   │   │   ├── OpeningFrame.tsx           # 01 / Introduction
│   │   │   ├── AboutPortraitSection.tsx   # 02 / Identity, Craft & Unboxed Portrait
│   │   │   ├── EducationJourneySection.tsx# 03 / Scroll-drawn SVG dotted path
│   │   │   ├── CurrentRolesSection.tsx    # 04 / IEEE SB PRC & Creative Pillars
│   │   │   └── ContactColophonSection.tsx # 05 / Curtain reveal, Drawer & Kinetic Marquee
│   │   └── ui/
│   │       ├── HairlineIcons.tsx          # Minimal 1.25px SVG icons
│   │       └── VerticalSectionRail.tsx    # Right-edge vertical section toolbar with Lenis jump
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css                          # Warm Editorial Dark tokens & typography
└── index.html
```

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```
