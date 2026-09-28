# Knowra Design & Architecture Rules

## 1. Design Philosophy
- **Core Identity:** Intelligent, calm, focused, elegant, modern, premium, trustworthy, and lightweight.
- **Aesthetics:** Avoid neon cyberpunk, excessive gradients, thick glassmorphism, heavy drop shadows, and oversized decorative graphics.
- **Goal:** The UI should recede, letting the educational content shine. It must feel like a serious learning product, not an AI chatbot or a generic SaaS dashboard.

## 2. Color System
- Use **Semantic Tokens** instead of raw hex values or arbitrary Tailwind colors.
- Custom tokens implemented in `globals.css`:
  - `surface`, `surface-muted`
  - `success`, `warning`, `info`
- Do not mix raw colors (e.g., `text-red-500`) into components. Use `text-destructive`, `text-warning`, etc.
- The accent identity should rely on subtle blues/indigos or premium greys (Zinc/Slate base), keeping the interface calm.

## 3. Typography
- Base font: **Inter** (via `next/font`).
- Prioritize readability and high contrast.
- Hierarchy:
  - Display (h1): `text-4xl` to `text-6xl`, tight tracking, bold.
  - Heading 2: `text-3xl`.
  - Heading 3: `text-2xl`.
  - Body: `text-base` (16px) with generous line height (`leading-relaxed` for long-form content).
  - Small / Caption: `text-sm`, `text-xs`.

## 4. Spacing & Layout
- Adhere strictly to the Tailwind spacing scale (e.g., `p-4`, `gap-6`, `my-8`).
- Avoid arbitrary values (`w-[325px]`). Use container queries, grid gaps, or standard fractional widths.
- Ensure generous whitespace to create a calm atmosphere.

## 5. Shapes & Elevation
- **Radius:** `--radius` is set to `0.5rem` (8px). Soft, but not pill-shaped for standard cards and containers.
- **Elevation:** Rely on borders (`border-border`) and tonal contrast (`bg-surface` vs `bg-background`) rather than shadows. Shadows should be subtle and reserved for popovers, dialogs, and tooltips.

## 6. Motion & Animation
- **Animations:** Restrained and purposeful. Use to indicate state changes, reveals, and context shifts.
- **Accessibility:** All animations must respect `prefers-reduced-motion`. Use `useReducedMotion` from `framer-motion` in complex components.
- **Library:** `framer-motion` is the standard for complex orchestration; use standard Tailwind transitions for simple hover states.

## 7. Architecture & Code Quality
- **Server Components:** Maximize use of Next.js React Server Components (RSC) for data fetching and layout shells.
- **Client Components:** Use `"use client"` only for interactivity at the leaves of the component tree.
- **State Management:** Avoid local storage for persistent application state; rely on server state/mocked APIs until PostgreSQL is integrated.
- **UI Primitives:** Use the encapsulated components in `src/components/ui/` (powered by shadcn/ui). Do not invent new base primitives unnecessarily.
- **Security:** Do not implement fake authentication or hardcode secrets in the frontend.
