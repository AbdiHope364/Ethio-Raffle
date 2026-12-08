# Highland Vault — Design System

---
name: Highland Vault
colors:
  surface: '#0c1324'
  surface-dim: '#0c1324'
  surface-bright: '#33394c'
  surface-container-lowest: '#070d1f'
  surface-container-low: '#151b2d'
  surface-container: '#191f31'
  surface-container-high: '#23293c'
  surface-container-highest: '#2e3447'
  on-surface: '#dce1fb'
  on-surface-variant: '#bccac0'
  inverse-surface: '#dce1fb'
  inverse-on-surface: '#2a3043'
  outline: '#87948b'
  outline-variant: '#3d4a42'
  surface-tint: '#68dba9'
  primary: '#68dba9'
  on-primary: '#003825'
  primary-container: '#25a475'
  on-primary-container: '#00311f'
  inverse-primary: '#006c4a'
  secondary: '#95d3ba'
  on-secondary: '#003829'
  secondary-container: '#0b513d'
  on-secondary-container: '#83c2a9'
  tertiary: '#ffb95f'
  on-tertiary: '#472a00'
  tertiary-container: '#ca8100'
  on-tertiary-container: '#3e2400'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#85f8c4'
  primary-fixed-dim: '#68dba9'
  on-primary-fixed: '#002114'
  on-primary-fixed-variant: '#005137'
  secondary-fixed: '#b0f0d6'
  secondary-fixed-dim: '#95d3ba'
  on-secondary-fixed: '#002117'
  on-secondary-fixed-variant: '#0b513d'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#0c1324'
  on-background: '#dce1fb'
  surface-variant: '#2e3447'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 3.5rem
    fontWeight: '800'
    lineHeight: 4rem
    letterSpacing: -0.025em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 2.25rem
    fontWeight: '800'
    lineHeight: 2.75rem
    letterSpacing: -0.02em
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 2.25rem
    fontWeight: '700'
    lineHeight: 2.75rem
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.75rem
    fontWeight: '700'
    lineHeight: 2.25rem
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.5rem
    fontWeight: '700'
    lineHeight: 2rem
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.25rem
    fontWeight: '600'
    lineHeight: 1.75rem
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.125rem
    fontWeight: '400'
    lineHeight: 1.75rem
    letterSpacing: -0.005em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 1rem
    fontWeight: '400'
    lineHeight: 1.5rem
    letterSpacing: 0em
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 0.875rem
    fontWeight: '400'
    lineHeight: 1.25rem
    letterSpacing: 0em
  label-numeric-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.5rem
    fontWeight: '700'
    lineHeight: 1.75rem
    letterSpacing: -0.01em
  label-numeric-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.125rem
    fontWeight: '600'
    lineHeight: 1.5rem
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 0.75rem
    fontWeight: '600'
    lineHeight: 1rem
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-md: 1.5rem
  gutter-lg: 2rem
  margin: 1rem
  margin-md: 2rem
  margin-lg: 4rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

The design system projects trust, aspiration, and institutional credibility for an Ethiopian digital raffle marketplace. It reconciles the excitement of high-value prize acquisition (automobiles, modern homes, gold bullion, and electronics) with the rigor and security of a tier-one financial portal.

The aesthetic blends **Dark-Mode Modern Precision** with **Subtle Luminescence**:
- Grounded, architectural surfaces built from deep slates give stability and eliminate visual fatigue during sustained ticket browsing.
- Measured, focused glows in emerald and warm amber evoke prosperity without succumbing to casino-style visual noise or gaudy skeumorphism.
- Tactile, high-density selection matrices designed for fast mobile validation, immediate state feedback, and frictionless checkout via Ethiopian payment rails (Telebirr, CBE Birr, Chapa).
- Transparent state communication: Availability, reservation holds, and locked transactions are communicated with zero ambiguity.

## Colors

The palette leverages a dark-first system calibrated for OLED clarity, high visual hierarchy, and instant cognitive recognition of ticket ownership states.

### Core Swatches
- **Primary (`#059669` - Emerald 600):** The core brand color. Signals positive action, active selection, success confirmations, and active ticket selection states.
- **Secondary / Deep Emerald (`#064E3B` - Emerald 900):** Used for solid container backgrounds, layered surfaces, and active badge backgrounds. Provides a stable, rich foundation under emerald highlights.
- **Accent / Prize Gold (`#F59E0B` - Amber 500 & `#D97706` - Amber 600):** Reserved strictly for grand prize indicators, jackpot value callouts, VIP raffles, and dynamic "Reserved / In-Cart" ticket states.
- **Canvas Base (`#020617` - Slate 950 / `#0c1324`):** The fundamental background tone. Absolute deep cold slate that maximizes contrast for overlays.
- **Surface Layer 1 (`#0F172A` - Slate 900 / `#151b2d`):** Default container and card fill color.
- **Surface Layer 2 & Structural Borders (`#1E293B` - Slate 800 / `#191f31`):** Elevated sub-containers, inactive button outlines, table headers, and structural dividing rules.

### Typography & Content Tokens
- **Text Primary (`#F8FAFC` - Slate 50 / `#dce1fb`):** 98% contrast against surfaces; reserved for main headlines, prices, ticket numbers, and active control labels.
- **Text Secondary (`#94A3B8` - Slate 400):** Secondary metadata, progress labels, currency unit markers (ETB), and timestamps.
- **Text Muted (`#64748B` - Slate 500):** Placeholder text, legal disclaimers, and sold-out metadata.

### Marketplace State Logic
- **Available:** Surface `#1E293B` (Slate 800) with a 1px border of `#334155` (Slate 700). Neutral, clean, inviting interaction.
- **Selected:** Vibrant `#059669` (Emerald) background with white bold figures and a focused inner stroke.
- **Reserved / In-Cart Hold:** `#F59E0B` (Amber) border with `rgba(245, 158, 11, 0.12)` ambient fill and amber label text.
- **Sold Out:** Background `#0F172A` (Slate 900) at 50% opacity, border `#1E293B`, with strikethrough or diagonal slash line indicator; non-interactive.

## Typography

The type system relies on **Plus Jakarta Sans** across all hierarchies, capitalizing on its geometric authority, wide counter-spaces, and legible tabular numerals.

### Number Rendering & Tabular Figures
Financial transparency and raffle integrity require unambiguous numeric readability:
- Apply CSS `font-variant-numeric: tabular-nums lining-nums;` to ticket grids, count-down timers, live progress percentages, and Ethiopian Birr (ETB) figures.
- Currency presentations must pair a subdued prefix (`body-sm` or `label-sm` for "ETB") with prominent, high-contrast numerals (`label-numeric-lg` or `headline-md`).

---

## Implemented Reusable Components in `@ethioluck/ui`

1. **`TicketCell`** (`packages/ui/src/components/TicketCell.tsx`): 48px × 48px touch targets with all 4 states (`available`, `selected`, `reserved`, `sold`) and inward spring click animation.
2. **`Button`** (`packages/ui/src/components/Button.tsx`): Supports `primary` (Emerald with edge glow), `secondary` (Slate border), `vip` (Amber gradient), `danger`, and `ethiopian`.
3. **`RaffleProgressBar`** (`packages/ui/src/components/RaffleProgressBar.tsx`): 6px track, gradient fill, automatic shift to Amber 500 when >85% capacity, meta row with tickets left and tabular percentage.
4. **`RaffleCard`** (`packages/ui/src/components/RaffleCard.tsx`): 16:9 media window, floating live badges, countdown pill, 24px rounded corners, and action bar.
5. **`PhoneInput`** (`packages/ui/src/components/PhoneInput.tsx`): 48px height, hardcoded `+251` flag prefix, vertical divider, zero layout shift focus ring.
6. **`QuickPurchaseDrawer`** (`packages/ui/src/components/QuickPurchaseDrawer.tsx`): Fixed mobile bottom sheet, +1, +5, +20, Max quantity controls, and one-tap checkout button.
