'use client';

import { useRef } from 'react';
import { CircleDiagram } from '@/components/CircleDiagram';
import { Toolbar } from '@/components/Toolbar';
import { ZoomControls } from '@/components/ZoomControls';
import { Legend } from '@/components/Legend';

export default function Home() {
  const svgRef = useRef<SVGSVGElement>(null);

  return (
    <div className="flex flex-col h-screen">
      <Toolbar svgRef={svgRef} />
      <div className="flex-1 relative overflow-hidden">
        <CircleDiagram svgRef={svgRef} />
        <ZoomControls svgRef={svgRef} />
        <Legend />
      </div>
      <footer
        className="flex items-center justify-center gap-1 py-2 text-sm text-white/80"
        style={{ backgroundColor: '#21474d' }}
      >
        <span>Made with</span>
        <span style={{ color: '#a63634' }}>♥</span>
        <span>by</span>
        <a
          href="https://vitale-arbeitskultur.de"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium hover:underline"
          style={{ color: '#efb708' }}
        >
          Vitale Arbeitskultur GmbH
        </a>
      </footer>
    </div>
  );
}
