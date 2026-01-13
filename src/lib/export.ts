import { Circle } from '@/types/circle';

export interface HolomapExport {
  root: Circle;
  colorLabels: Record<string, string>;
  showLegend: boolean;
}

export function exportJSON(data: HolomapExport): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'holomap-diagram.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importJSON(file: File): Promise<HolomapExport> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);

        // Check if it's the new format with root property
        if (data.root && validateCircle(data.root)) {
          resolve({
            root: data.root,
            colorLabels: data.colorLabels || {},
            showLegend: data.showLegend ?? false,
          });
          return;
        }

        // Backwards compatibility: old format was just Circle
        if (validateCircle(data)) {
          resolve({
            root: data,
            colorLabels: {},
            showLegend: false,
          });
          return;
        }

        reject(new Error('Invalid JSON structure'));
      } catch {
        reject(new Error('Invalid JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

function validateCircle(data: unknown): data is Circle {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as Record<string, unknown>;
  if (typeof obj.name !== 'string') return false;
  if (typeof obj.color !== 'string') return false;
  if (!Array.isArray(obj.children)) return false;
  for (const child of obj.children) {
    if (!validateCircle(child)) return false;
  }
  // Add id if missing (for backwards compatibility)
  if (!obj.id) {
    obj.id = Math.random().toString(36).substring(2, 11);
  }
  return true;
}

export interface LegendEntryForExport {
  color: string;
  label: string;
}

export function exportSVG(
  svgElement: SVGSVGElement,
  fontFamily: string,
  legendEntries?: LegendEntryForExport[]
): void {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;

  // Create style element with Google Font import
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  const fontUrl = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(/ /g, '+')}:wght@400;500;600&display=swap`;
  style.textContent = `@import url('${fontUrl}');`;
  clone.insertBefore(style, clone.firstChild);

  // Ensure all text elements have font-family
  clone.querySelectorAll('text').forEach(text => {
    text.setAttribute('font-family', `'${fontFamily}', sans-serif`);
  });

  // Add legend if entries provided
  if (legendEntries && legendEntries.length > 0) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const legendGroup = document.createElementNS(svgNS, 'g');

    // Get SVG dimensions
    const viewBox = clone.getAttribute('viewBox');
    const [, , , height] = viewBox?.split(' ').map(Number) || [0, 0, 800, 600];

    // Legend dimensions
    const padding = 12;
    const itemHeight = 24;
    const colorBoxSize = 16;
    const legendWidth = 180;
    const headerHeight = 28;
    const legendHeight = headerHeight + legendEntries.length * itemHeight + padding;

    // Position legend in bottom-left
    const legendX = 16;
    const legendY = height - legendHeight - 16;

    legendGroup.setAttribute('transform', `translate(${legendX}, ${legendY})`);

    // Background rectangle with shadow effect
    const shadow = document.createElementNS(svgNS, 'rect');
    shadow.setAttribute('x', '2');
    shadow.setAttribute('y', '2');
    shadow.setAttribute('width', String(legendWidth));
    shadow.setAttribute('height', String(legendHeight));
    shadow.setAttribute('rx', '8');
    shadow.setAttribute('fill', 'rgba(0,0,0,0.1)');
    legendGroup.appendChild(shadow);

    const bgRect = document.createElementNS(svgNS, 'rect');
    bgRect.setAttribute('x', '0');
    bgRect.setAttribute('y', '0');
    bgRect.setAttribute('width', String(legendWidth));
    bgRect.setAttribute('height', String(legendHeight));
    bgRect.setAttribute('rx', '8');
    bgRect.setAttribute('fill', 'white');
    bgRect.setAttribute('stroke', '#e5e7eb');
    bgRect.setAttribute('stroke-width', '1');
    legendGroup.appendChild(bgRect);

    // Header text
    const header = document.createElementNS(svgNS, 'text');
    header.setAttribute('x', String(padding));
    header.setAttribute('y', String(padding + 14));
    header.setAttribute('font-family', `'${fontFamily}', sans-serif`);
    header.setAttribute('font-size', '14');
    header.setAttribute('font-weight', '500');
    header.setAttribute('fill', '#374151');
    header.textContent = 'Legende';
    legendGroup.appendChild(header);

    // Legend entries
    legendEntries.forEach((entry, index) => {
      const entryY = headerHeight + index * itemHeight + padding / 2;

      // Color box
      const colorBox = document.createElementNS(svgNS, 'rect');
      colorBox.setAttribute('x', String(padding));
      colorBox.setAttribute('y', String(entryY));
      colorBox.setAttribute('width', String(colorBoxSize));
      colorBox.setAttribute('height', String(colorBoxSize));
      colorBox.setAttribute('rx', '3');
      colorBox.setAttribute('fill', entry.color);
      legendGroup.appendChild(colorBox);

      // Label text
      const label = document.createElementNS(svgNS, 'text');
      label.setAttribute('x', String(padding + colorBoxSize + 8));
      label.setAttribute('y', String(entryY + 12));
      label.setAttribute('font-family', `'${fontFamily}', sans-serif`);
      label.setAttribute('font-size', '13');
      label.setAttribute('fill', '#374151');
      label.textContent = entry.label;
      legendGroup.appendChild(label);
    });

    clone.appendChild(legendGroup);
  }

  // Add XML declaration and doctype
  const serializer = new XMLSerializer();
  let svgString = serializer.serializeToString(clone);

  // Add XML declaration
  svgString = '<?xml version="1.0" encoding="UTF-8"?>\n' + svgString;

  const blob = new Blob([svgString], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'holomap-diagram.svg';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
