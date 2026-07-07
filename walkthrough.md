# Hero Section Walkthrough — C.K. Classes

The **Hero Section** of the public landing page is fully implemented and compiled.

---

## 1. Components Created & Integrated

### Public Page Layout Layout
- **Sticky Navbar:** Declared inside [PublicLayout.jsx](file:///Users/chirayukailashpoddar/Desktop/CK-Classes/client/src/layouts/PublicLayout.jsx). Listens to the window scroll offset:
  - Scrolled offset <= 20px: Transparent background, no borders, no shadows.
  - Scrolled offset > 20px: Blurs background dynamically (`backdrop-blur-md`), renders a white background opacity layer, adds a subtle bottom divider, and casts standard elevation shadows.
  - Includes placeholder branding logotype and navigation links mapping.

### Landing Hero Section
- **Visual Design:** Implemented in [Home.jsx](file:///Users/chirayukailashpoddar/Desktop/CK-Classes/client/src/pages/public/Home.jsx). Styled with modern SaaS whitespace, thin background grids, and radial blue/orange gradient blur rings.
- **Micro-Interactions & Transitions:**
  - Headline reveal: Staggered entry transitions on mount using Framer Motion variants.
  - Action buttons: Premium mouse hover spring translates and scale triggers.
  - Counters: Built a self-contained count-up utility (`AnimatedCounter`) to count figures (e.g., `10,000+`) up from zero dynamically.
  - Metric cards: Float smoothly on hover (`-4px` translate vertical) with border gradients.

---

## 2. Compilation and Build Checks

Vite compilation builds succeeded:
```bash
vite v8.1.3 building client environment for production...
✓ 2387 modules transformed.
dist/assets/index-CtXkqQFn.css   14.11 kB
dist/assets/index-DnJlXyZZ.js   584.82 kB
✓ built in 416ms
```

---

## 3. Dev Environment Ports

The client and server systems continue to run in the background:
- **Server API URL:** `http://localhost:5050`
- **Vite Client URL:** `http://localhost:5173`
