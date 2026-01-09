'use client';

import { Button } from '@/components/ui/button';

interface ExtendedSVGElement extends SVGSVGElement {
  zoomIn?: () => void;
  zoomOut?: () => void;
  resetZoom?: () => void;
}

interface ZoomControlsProps {
  svgRef: React.RefObject<ExtendedSVGElement | null>;
}

export function ZoomControls({ svgRef }: ZoomControlsProps) {
  const handleZoomIn = () => {
    svgRef.current?.zoomIn?.();
  };

  const handleZoomOut = () => {
    svgRef.current?.zoomOut?.();
  };

  const handleReset = () => {
    svgRef.current?.resetZoom?.();
  };

  return (
    <div className="absolute bottom-4 right-4 flex flex-col gap-2 bg-white rounded-lg shadow-lg p-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleZoomIn}
        className="w-8 h-8 p-0"
        title="Vergrößern"
      >
        +
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleZoomOut}
        className="w-8 h-8 p-0"
        title="Verkleinern"
      >
        −
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleReset}
        className="w-8 h-8 p-0 text-xs"
        title="Zurücksetzen"
      >
        ⟲
      </Button>
    </div>
  );
}
