# Lokiverse — Cinematic Minimalist 3D Portfolio

Interactive 3D alpine mountain ascent portfolio built for **Logeswar S** (UX/UI & Product Designer, 2+ Years Experience). Features custom GLSL sky/water/stone shaders, an elevation-based scroll & touch journey across 9 trail stops (`00`–`08`), live Indian Standard Time atmospheric lighting, accessible `<dialog>` case-study monographs, and machine-readable SEO/LLM metadata (`/llms.txt` & Schema.org JSON-LD).

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite 6
- **3D Engine**: Three.js (`worldShaders.ts`, `worldTerrain.ts`, `projectSculptures.ts`, `stylizedDesigner.ts`, `summitSanctuary.ts`)
- **Motion & Styling**: GSAP + SplitText, Lenis, Framer Motion, Tailwind CSS v4, Lucide React

## Trail Stops

- `00` Trailhead — Overview & atmospheric arrival
- `01` Spacira — AI-Powered Property Management Platform
- `02` Diverge AI — Lateral Thinking Trainer powered by Gemini 2.5
- `03` Zepto Empty Cart — Quick Commerce Zero-State Redesign
- `04` Mendly — Garment Repair & Restoration Atelier
- `05` Grow Up — Money Management & Financial Literacy App
- `06` Aura Residences — Architectural Hospitality & Booking Console
- `07` Two Years of Craft — Interactive 3D Logeswar avatar (`Experience & Craft` modal)
- `08` Summit Sanctuary — Nocturnal Alpine Refuge (`Contact & Links` modal)

## Getting Started

```bash
npm install
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

## Notes on Static Binary Assets

Media thumbnails (`public/images/*.png`) and the local PDF mirror (`public/docs/Logeswar_S_Resume.pdf`) should be present under `public/` when building or deploying.
