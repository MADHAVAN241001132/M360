---
name: "M360 Monochrome Intelligence"
description: "Tesla-inspired monochrome personal operating system with adaptive light, OLED black, and soft dark surfaces, modular Bento geometry, and four-tier technical typography."
---

## Overview

M360 is a private, single-owner Personal Life Operating System designed for Madhavan — a college student, founder, tuition educator, and aspiring software engineer. Its visual language, **Monochrome Intelligence**, combines Tesla-inspired futuristic minimalism with the precision of modern professional command centres.

- **Brand Identity:** Clean, angular, geometric monochrome authority (`M360 — Your Life. In Every Dimension.`).
- **Aesthetic Direction:** High-contrast black-and-white surfaces, modular Bento grid architecture, 1px hairline structural borders, and purposeful use of color strictly for status, active selection, and meaningful data visualization.
- **Restraint:** Avoid excessive gradients, neon glows, glassmorphism (`backdrop-blur`), decorative illustrations, oversized display headings, and repetitive card grids.

## Colors

M360 supports four appearance modes: **Premium Light Mode** (default desktop), **OLED Black Mode** (pure `#000000` canvas for mobile and high-focus sessions), **Soft Dark Mode** (low-strain `#18181B` zinc surfaces), and **System Appearance**. The default visual experience remains strictly monochrome, using optional accents purposefully for status indicators, active states, and data visualization.

```yaml
colors:
  accent-blue: "#2563EB"
  accent-purple: "#8B5CF6"
  accent-green: "#10B981"
  accent-amber: "#F59E0B"
  accent-pink: "#EC4899"
  accent-cyan: "#06B6D4"
  accent-red: "#EF4444"
  accent-neutral: "#737373"
  light:
    background: "#F5F5F7"
    surface: "#FFFFFF"
    surface-secondary: "#F0F0F2"
    primary: "#171717"
    on-primary: "#FFFFFF"
    on-surface: "#171717"
    on-surface-muted: "#686868"
    border: "#E5E5E5"
    border-subtle: "#EBEBED"
    success: "#0B7C57"
    warning: "#935E06"
    error: "#D83D3D"
    info: "#2563EB"
  dark:
    background: "#000000"
    surface: "#101010"
    surface-secondary: "#181818"
    soft-background: "#18181B"
    soft-surface: "#242427"
    soft-surface-secondary: "#27272A"
    soft-border: "#3F3F46"
    primary: "#FFFFFF"
    on-primary: "#101010"
    on-surface: "#FFFFFF"
    on-surface-muted: "#A3A3A3"
    soft-on-surface: "#FAFAFA"
    soft-on-surface-muted: "#A1A1AA"
    border: "#262626"
    success: "#10B981"
    warning: "#F59E0B"
    error: "#EF4444"
    info: "#3E75ED"
```

## Typography

A four-family typographic system balances geometric brand presence with dense operational legibility. All numeric metrics, timestamps, financial figures, and table columns must use `tabular-nums`.

- **Space Grotesk:** Brand wordmark, major display headings, and key numeric KPIs.
- **Manrope:** Page titles, section headings, and Bento card titles.
- **Inter:** Body copy, navigation labels, forms, tables, and metadata.
- **JetBrains Mono:** Code snippets, DSA identifiers, keyboard shortcuts, and system diagnostics.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.15px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

M360 uses a strict **4px-based spacing scale** (`4px, 8px, 12px, 16px, 20px, 24px, 32px, 40px, 48px`) across all viewports.

- **Desktop & Laptop (1280px–1920px):** Adaptive Hybrid Navigation featuring a slim 68px Primary Navigation Rail, a collapsible 240px Secondary Contextual Sidebar, a compact 56px Global Header, and a fluid 12-column Bento grid main workspace.
- **Tablet (768px–1024px):** Collapsible rail with contextual drawer and 2-to-3 column adaptive Bento grids.
- **Mobile (390px–430px):** Native-style shell with safe-area padding, a Floating Bottom Navigation Dock (5 destinations: Home, Planner, Modules, AI, Profile), bottom sheets for forms/filters, and single-column record cards instead of wide tables.

```yaml
spacing:
  unit-1: 4px
  unit-2: 8px
  unit-3: 12px
  unit-4: 16px
  unit-5: 20px
  unit-6: 24px
  unit-8: 32px
  unit-10: 40px
  unit-12: 48px
```

## Elevation & Depth

Hierarchy is established through **tonal surface contrast** and **1px hairline structural borders** rather than heavy drop shadows or frosted glass.

- **Light Mode:** Cards sit on `#FFFFFF` above a `#F5F5F7` canvas, bounded by `1px solid #E5E5E5` and subtle `0 1px 2px rgba(0, 0, 0, 0.03)` elevation.
- **OLED Black Mode:** Cards sit on `#101010` and `#181818` above a `#000000` canvas, separated by `1px solid #262626` borders.
- **Soft Dark Mode:** Cards sit on `#242427` above `#18181B`, separated by `1px solid #3F3F46`.
- **Prohibition:** Never use `backdrop-blur` glassmorphism, neon glow shadows, or `border-l-4` accent stripes.

## Shapes

Component geometry follows a crisp, technical progression from small controls to floating mobile docks.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  dock: 28px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, immediate, and functional. Interactive state changes land within 120ms, while drawer and panel transitions decelerate smoothly over 220ms. Continuous decorative loops are prohibited, and `prefers-reduced-motion` is respected across all views.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  progress-fill:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Calm, intelligent, direct, and executive. No exclamation marks, no generic SaaS buzzwords ("Seamlessly", "Elevate", "Unlock").
- **Capitalisation:** Sentence case for UI labels, navigation items, and section headers; Title Case only for proper module names (e.g., `ZENTRO Networks`, `RM Tuition Center`, `EduSpark`).
- **Action Labels:** Use clear verb-noun pairs (`Quick Capture`, `Plan My Day`, `Review Schedule`, `Open AI Assistant`).
- **Data Integrity:** Use realistic, domain-authentic sample data for Madhavan's life (DSA problems, RM Tuition batches, ZENTRO client deliverables, College semester attendance). Keep business finance strictly separate from personal finance.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`

## Do's and Don'ts

- **Do:** Keep the interface predominantly monochrome, reserving color for semantic status, active focus, and chart series.
- **Do:** Maintain 44–48px touch targets on mobile and clear keyboard focus rings on desktop.
- **Don't:** Use `backdrop-blur`, neon borders, purple-blue gradients, or oversized hero text that wastes workspace density.
- **Don't:** Compress wide desktop tables onto mobile viewports; use structured mobile record cards instead.
