# Holomap

A holacratic circle diagram application for visualizing organizational structures. Create, edit, and manage nested circles representing hierarchies (organization → department → team).

**Live Demo:** https://vitale-arbeitskultur.github.io/holomap

## Features

- Create, edit, and delete circles with custom names and colors
- Unlimited nesting depth with D3 circle packing layout
- Zoom and pan navigation
- Export diagrams as JSON (data) or SVG (graphics)
- Import JSON to restore diagrams
- Web font selection (Inter, Plus Jakarta Sans, DM Sans, Outfit, Sora)
- Responsive design

## Tech Stack

- **Next.js 14+** with App Router and TypeScript
- **D3.js** for circle packing visualization
- **Zustand** for state management
- **shadcn/ui** + Tailwind CSS for UI components

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

Open http://localhost:3000 to view the app.

## License

This project is licensed under the GPL-3.0 License - see the [LICENSE](LICENSE) file for details.

---

Created with [Claude Code](https://claude.ai/code)
