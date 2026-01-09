'use client';

import { useRef } from 'react';
import { CircleDiagram } from '@/components/CircleDiagram';
import { Toolbar } from '@/components/Toolbar';
import { ZoomControls } from '@/components/ZoomControls';

export default function Home() {
  const svgRef = useRef<SVGSVGElement>(null);

  return (
    <div className="flex flex-col h-screen">
      <Toolbar svgRef={svgRef} />
      <div className="flex-1 relative overflow-hidden">
        <CircleDiagram svgRef={svgRef} />
        <ZoomControls svgRef={svgRef} />
      </div>
    </div>
  );
}
