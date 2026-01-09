import { Circle } from '@/types/circle';

export function exportJSON(data: Circle): void {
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

export function importJSON(file: File): Promise<Circle> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (!validateCircle(data)) {
          reject(new Error('Invalid JSON structure'));
          return;
        }
        resolve(data);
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

export function exportSVG(svgElement: SVGSVGElement, fontFamily: string): void {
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
