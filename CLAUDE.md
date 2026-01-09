# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Holomap is a holacratic circle diagram application for visualizing organizational structures. Users can create, edit, and manage nested circles representing hierarchies (organization → department → team).

## Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run lint     # Run ESLint
```

## Tech Stack

- **Next.js 14+** with App Router and TypeScript
- **D3.js** with circle packing layout for visualization
- **Zustand** for state management
- **shadcn/ui** + Tailwind CSS for UI components

## Architecture

```
src/
├── app/
│   └── page.tsx              # Main page, wires components together
├── components/
│   ├── ui/                   # shadcn components (button, dialog, etc.)
│   ├── CircleDiagram.tsx     # D3 pack layout visualization
│   ├── CircleEditor.tsx      # Create/edit circle dialog
│   ├── Toolbar.tsx           # Top toolbar with all actions
│   └── ZoomControls.tsx      # Zoom buttons overlay
├── store/
│   └── useCircleStore.ts     # Zustand store with all state/actions
├── types/
│   └── circle.ts             # Circle interface, colors
└── lib/
    ├── utils.ts              # shadcn cn() utility
    └── export.ts             # JSON/SVG export functions
```

## Key Files

- `src/store/useCircleStore.ts` - Central state: root circle tree, selection, CRUD operations
- `src/components/CircleDiagram.tsx` - D3 rendering with zoom/pan behavior
- `src/lib/export.ts` - File export/import with validation

## Data Model

```typescript
interface Circle {
  id: string;
  name: string;
  color: string;
  children: Circle[];
}
```

Default color: `#95a5a6`
