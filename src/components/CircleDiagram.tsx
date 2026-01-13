'use client';

import { useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import { useCircleStore } from '@/store/useCircleStore';
import { Circle } from '@/types/circle';

interface CircleDiagramProps {
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

interface PackedCircle extends d3.HierarchyCircularNode<Circle> {
  data: Circle;
}

// Helper function to truncate text based on available width
const getTruncatedText = (name: string, radius: number, hasChildren: boolean): string => {
  if (hasChildren) {
    // For parent circles, limit based on reasonable pill width
    const maxPillWidth = 200;
    const charWidth = 7; // approximate character width at 12px font
    const maxChars = Math.floor((maxPillWidth - 24) / charWidth);
    if (name.length > maxChars) {
      return name.slice(0, maxChars - 1) + '…';
    }
    return name;
  } else {
    // For leaf circles, limit based on circle diameter
    const fontSize = Math.min(radius / 3, 14);
    const charWidth = fontSize * 0.6; // approximate character width
    const maxWidth = radius * 1.6; // allow text to use ~80% of diameter
    const maxChars = Math.floor(maxWidth / charWidth);
    if (name.length > maxChars && maxChars > 0) {
      return name.slice(0, Math.max(maxChars - 1, 1)) + '…';
    }
    return name;
  }
};

// Helper function to calculate pill width based on text
const getPillWidth = (name: string): number => {
  const charWidth = 7; // approximate character width at 12px font
  const padding = 24;
  const maxWidth = 200;
  return Math.min(name.length * charWidth + padding, maxWidth);
};

export function CircleDiagram({ svgRef: externalSvgRef }: CircleDiagramProps) {
  const internalSvgRef = useRef<SVGSVGElement>(null);
  const svgRef = externalSvgRef || internalSvgRef;
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const {
    root,
    selectedId,
    setSelected,
    fontFamily,
    dragState,
    startDrag,
    setDragTarget,
    endDrag,
    moveCircle,
    canDropOn,
  } = useCircleStore();

  const renderDiagram = useCallback(() => {
    if (!svgRef.current || !containerRef.current || !root) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    svg.attr('width', width).attr('height', height);

    // Clear previous content
    svg.selectAll('g.diagram-content').remove();

    // Create hierarchy from root
    const hierarchy = d3.hierarchy(root).sum(() => 1);

    // Create pack layout with padding to leave room for labels
    const pack = d3.pack<Circle>().size([width - 40, height - 40]).padding(20);

    const packedRoot = pack(hierarchy) as PackedCircle;

    // Get or create main group for zooming
    let g = svg.select<SVGGElement>('g.diagram-content');
    if (g.empty()) {
      g = svg.append('g').attr('class', 'diagram-content');
    }

    // Center the diagram
    g.attr('transform', `translate(20, 20)`);

    // Create circles
    const nodes = g
      .selectAll<SVGGElement, PackedCircle>('g.node')
      .data(packedRoot.descendants(), (d) => d.data.id)
      .join(
        (enter) => {
          const nodeGroup = enter.append('g').attr('class', 'node');

          nodeGroup
            .append('circle')
            .attr('class', 'circle-bg')
            .attr('fill', (d) => d.data.color)
            .attr('fill-opacity', 0.3)
            .attr('stroke', (d) => d.data.color)
            .attr('stroke-width', 2)
            .attr('cx', (d) => d.x)
            .attr('cy', (d) => d.y)
            .attr('r', (d) => d.r)
            .style('cursor', 'pointer');

          // Add pill background for parent labels
          nodeGroup
            .filter((d) => !!(d.children && d.children.length > 0))
            .append('rect')
            .attr('class', 'label-bg')
            .attr('fill', (d) => d.data.color)
            .attr('rx', 10)
            .attr('ry', 10)
            .attr('x', (d) => {
              const truncatedName = getTruncatedText(d.data.name, d.r, true);
              return d.x - getPillWidth(truncatedName) / 2;
            })
            .attr('y', (d) => d.y - d.r - 12)
            .attr('width', (d) => {
              const truncatedName = getTruncatedText(d.data.name, d.r, true);
              return getPillWidth(truncatedName);
            })
            .attr('height', 24);

          nodeGroup
            .append('text')
            .attr('class', 'circle-label')
            .attr('text-anchor', 'middle')
            .attr('dominant-baseline', 'middle')
            .attr('font-family', `'${fontFamily}', sans-serif`)
            .attr('x', (d) => d.x)
            .attr('y', (d) => {
              const hasChildren = d.children && d.children.length > 0;
              if (hasChildren) {
                return d.y - d.r;
              }
              return d.y;
            })
            .attr('font-size', (d) => {
              const hasChildren = d.children && d.children.length > 0;
              if (hasChildren) {
                return 12;
              }
              return Math.min(d.r / 3, 14);
            })
            .attr('fill', (d) => {
              const hasChildren = d.children && d.children.length > 0;
              return hasChildren ? '#fff' : '#333';
            })
            .attr('font-weight', (d) => {
              const hasChildren = d.children && d.children.length > 0;
              return hasChildren ? '500' : 'normal';
            })
            .attr('pointer-events', 'none')
            .text((d) => {
              const hasChildren = !!(d.children && d.children.length > 0);
              return getTruncatedText(d.data.name, d.r, hasChildren);
            });

          return nodeGroup;
        },
        (update) => {
          update
            .select('circle')
            .attr('fill', (d) => d.data.color)
            .attr('stroke', (d) => d.data.color)
            .attr('cx', (d) => d.x)
            .attr('cy', (d) => d.y)
            .attr('r', (d) => d.r);

          // Update pill background
          update
            .select('rect.label-bg')
            .attr('fill', (d) => d.data.color)
            .attr('x', (d) => {
              const truncatedName = getTruncatedText(d.data.name, d.r, true);
              return d.x - getPillWidth(truncatedName) / 2;
            })
            .attr('y', (d) => d.y - d.r - 12)
            .attr('width', (d) => {
              const truncatedName = getTruncatedText(d.data.name, d.r, true);
              return getPillWidth(truncatedName);
            });

          update
            .select('text')
            .attr('font-family', `'${fontFamily}', sans-serif`)
            .attr('x', (d) => d.x)
            .attr('y', (d) => {
              const hasChildren = d.children && d.children.length > 0;
              if (hasChildren) {
                return d.y - d.r;
              }
              return d.y;
            })
            .attr('font-size', (d) => {
              const hasChildren = d.children && d.children.length > 0;
              if (hasChildren) {
                return 12;
              }
              return Math.min(d.r / 3, 14);
            })
            .attr('fill', (d) => {
              const hasChildren = d.children && d.children.length > 0;
              return hasChildren ? '#fff' : '#333';
            })
            .text((d) => {
              const hasChildren = !!(d.children && d.children.length > 0);
              return getTruncatedText(d.data.name, d.r, hasChildren);
            });

          return update;
        }
      );

    // Update selection styling
    nodes.select('circle').attr('stroke-width', (d) =>
      d.data.id === selectedId ? 4 : 2
    );

    // Add click handler
    nodes.on('click', (event, d) => {
      event.stopPropagation();
      setSelected(d.data.id);
    });

    // Add drag behavior
    const dragBehavior = d3
      .drag<SVGGElement, PackedCircle>()
      .on('start', function (event, d) {
        // Don't allow dragging root
        if (d.parent === null) return;

        event.sourceEvent.stopPropagation();
        startDrag(d.data.id);

        // Add dragging class
        d3.select(this).classed('dragging', true);
        d3.select(this).raise(); // Bring to front
      })
      .on('drag', function (event, d) {
        if (!dragState && d.parent === null) return;

        // Move the dragged element visually
        const [mouseX, mouseY] = d3.pointer(event.sourceEvent, g.node());

        d3.select(this)
          .select('circle')
          .attr('cx', mouseX)
          .attr('cy', mouseY);

        d3.select(this)
          .select('text')
          .attr('x', mouseX)
          .attr('y', mouseY);

        // Find potential drop target
        const allNodes = packedRoot.descendants();
        let targetNode: PackedCircle | null = null;

        for (const node of allNodes) {
          if (node.data.id === d.data.id) continue;

          const dx = mouseX - node.x;
          const dy = mouseY - node.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < node.r && canDropOn(node.data.id)) {
            targetNode = node;
            break;
          }
        }

        // Update visual feedback
        nodes.select('circle').classed('drop-target', (n) =>
          targetNode !== null && n.data.id === targetNode.data.id
        );

        setDragTarget(targetNode?.data.id || null);
      })
      .on('end', function (event, d) {
        if (d.parent === null) return;

        d3.select(this).classed('dragging', false);

        // Remove drop target highlight
        nodes.select('circle').classed('drop-target', false);

        // Get current drag state before ending
        const currentDragState = useCircleStore.getState().dragState;

        if (currentDragState?.targetParentId) {
          moveCircle(d.data.id, currentDragState.targetParentId);
        }

        endDrag();
      });

    // Apply drag behavior to all nodes except root
    nodes.filter((d) => d.parent !== null).call(dragBehavior);

    // Click on background to deselect
    svg.on('click', () => {
      setSelected(null);
    });

    // Setup zoom
    if (!zoomRef.current) {
      zoomRef.current = d3
        .zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.1, 4])
        .on('zoom', (event) => {
          g.attr('transform', event.transform);
        });

      svg.call(zoomRef.current);

      // Initial transform
      svg.call(
        zoomRef.current.transform,
        d3.zoomIdentity.translate(20, 20)
      );
    }

    // Attach zoom methods to SVG element for external control
    if (svgRef.current && zoomRef.current) {
      const zoomBehavior = zoomRef.current;
      (svgRef.current as SVGSVGElement & {
        zoomIn: () => void;
        zoomOut: () => void;
        resetZoom: () => void;
      }).zoomIn = () => {
        svg.transition().call(zoomBehavior.scaleBy, 1.3);
      };
      (svgRef.current as SVGSVGElement & {
        zoomIn: () => void;
        zoomOut: () => void;
        resetZoom: () => void;
      }).zoomOut = () => {
        svg.transition().call(zoomBehavior.scaleBy, 0.7);
      };
      (svgRef.current as SVGSVGElement & {
        zoomIn: () => void;
        zoomOut: () => void;
        resetZoom: () => void;
      }).resetZoom = () => {
        svg.transition().call(
          zoomBehavior.transform,
          d3.zoomIdentity.translate(20, 20)
        );
      };
    }
  }, [root, selectedId, setSelected, svgRef, fontFamily, dragState, startDrag, setDragTarget, endDrag, moveCircle, canDropOn]);

  useEffect(() => {
    renderDiagram();

    const handleResize = () => renderDiagram();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [renderDiagram]);

  return (
    <div ref={containerRef} className="w-full h-full bg-gray-50">
      <svg
        ref={svgRef}
        className="w-full h-full"
        style={{ minHeight: '400px' }}
      />
    </div>
  );
}
