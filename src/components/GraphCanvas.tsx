import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3-force';
import * as d3Selection from 'd3-selection';
import * as d3Zoom from 'd3-zoom';
// d3-drag is not needed if we are implementing drag manually using pointer events, remove import or use it.
// We are using manual pointer controls, so we don't need d3-drag.
// However, to use 'event.active' we need to track it manually or use d3-drag's logic.
// Simpler: Just rely on "isDragging" boolean or similar if we wanted. 
// But "event.active" does not exist on React.PointerEvent.
// We should check if we are dragging.
import { motion } from 'framer-motion';
import type { GraphData, Node, Link } from '../types';

interface GraphCanvasProps {
  data: GraphData;
  isDirected: boolean;
}

export function GraphCanvas({ data, isDirected }: GraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const transformRef = useRef<SVGGElement>(null); // Group to apply zoom to
  
  // We keep a ref to nodes/links for D3 to mutate without causing excessive re-renders during internal physics steps if we used ref only.
  // But we want to render with React, so we sync state on tick.
  const [nodes, setNodes] = useState<Node[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const simulation = useRef<d3.Simulation<Node, Link> | null>(null);

  // Initialize Zoom
  useEffect(() => {
    if (!svgRef.current || !transformRef.current) return;

    const zoom = d3Zoom.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        if (transformRef.current) {
          d3Selection.select(transformRef.current).attr('transform', event.transform);
        }
      });

    d3Selection.select(svgRef.current).call(zoom);
  }, []);

  // Initialize Simulation and Bind Drag
  useEffect(() => {
    // Clone data to avoid mutating props
    const mutableNodes: Node[] = data.nodes.map(n => ({ ...n }));
    const mutableLinks: Link[] = data.links.map(l => ({ ...l }));

    setNodes(mutableNodes);
    setLinks(mutableLinks);

    simulation.current = d3.forceSimulation<Node, Link>(mutableNodes)
      .force('link', d3.forceLink<Node, Link>(mutableLinks).id(d => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-400)) // Increased repulsion
      .force('center', d3.forceCenter(0, 0))
      .force('collide', d3.forceCollide().radius(40));

    simulation.current.on('tick', () => {
      setNodes([...mutableNodes]);
      setLinks([...mutableLinks]);
    });

    // Re-bind drag behavior to the new nodes
    // We select the nodes after they are rendered by React, which is tricky in purely declarative React.
    // Instead of selecting d3 nodes, we will use a ref-callback approach purely in the mapped elements?
    // Actually, properly integrating d3-drag with React elements is easier if we just use pointer events.
    // BUT d3-drag handles text selection, touch, etc very well.
    // Let's use a simpler custom drag handler for React that mimics d3-drag's effect on simulation.
    
    return () => {
      simulation.current?.stop();
    };
  }, [data]);

  // Drag Handlers
  // We track active drags count to manage alphaTarget.
  const activeDrags = useRef(0);

  const handleDragStart = useCallback((event: React.PointerEvent, node: Node) => {
    if (!simulation.current) return;
    
    // Restart simulation if it's the first active drag interaction
    if (activeDrags.current === 0) {
        simulation.current.alphaTarget(0.3).restart();
    }
    activeDrags.current += 1;

    node.fx = node.x;
    node.fy = node.y;
    
    (event.target as Element).setPointerCapture(event.pointerId);
  }, []);

  const handleDrag = useCallback((event: React.PointerEvent, node: Node) => {
    // Basic check: if fx/fy are null, we aren't dragging.
    // However, they are set in start, so we are good.
    // Also check event.buttons to ensure primary button is down.
    if (event.buttons !== 1) return; 

    // node.fx/fy might be undefined if not initialized, but we set them in DragStart.
    // Typescript might complain, so safe check.
    if (node.fx === undefined || node.fy === undefined || node.fx === null || node.fy === null) return; 
    
    // Zoom transform correction
    const transform = d3Zoom.zoomTransform(svgRef.current!);
    const k = transform.k;
    
    node.fx += event.movementX / k;
    node.fy += event.movementY / k;
  }, []);

  const handleDragEnd = useCallback((event: React.PointerEvent, node: Node) => {
    if (!simulation.current) return;
    
    activeDrags.current -= 1;
    if (activeDrags.current === 0) {
        simulation.current.alphaTarget(0);
    }

    node.fx = null;
    node.fy = null;
    (event.target as Element).releasePointerCapture(event.pointerId);
  }, []);


  return (
    <div className="w-full h-full flex items-center justify-center bg-dot-pattern overflow-hidden">
      <svg
        ref={svgRef}
        viewBox="-400 -300 800 600"
        className="w-full h-full cursor-move"
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="6"
            markerHeight="4"
            refX="22"
            refY="2"
            orient="auto"
          >
            <polygon points="0 0, 6 2, 0 4" fill="#6366f1" />
          </marker>
        </defs>

        <g ref={transformRef}>
            <g className="links">
            {links.map((link, i) => {
                const source = link.source as Node;
                const target = link.target as Node;
                const isSelfLoop = source.id === target.id;

                if (isSelfLoop) {
                    const x = source.x ?? 0;
                    const y = source.y ?? 0;
                    const cp1x = x - 50;
                    const cp1y = y - 70;
                    const cp2x = x + 50;
                    const cp2y = y - 70;
                    const arrowX = x;
                    const arrowY = y - 52.5;

                    return (
                    <g key={`${source.id}-${target.id}-${i}`}>
                        <path
                            d={`M ${x},${y} C ${cp1x},${cp1y} ${cp2x},${cp2y} ${x},${y}`}
                            fill="none"
                            stroke="#4b5563"
                            strokeWidth="2"
                        />
                        {isDirected && (
                            <path
                                d="M -3,-2 L 3,0 L -3,2 Z"
                                fill="#6366f1"
                                transform={`translate(${arrowX}, ${arrowY})`}
                            />
                        )}
                    </g>
                    )
                }

                return (
                    <line
                        key={`${source.id}-${target.id}-${i}`}
                        x1={source.x}
                        y1={source.y}
                        x2={target.x}
                        y2={target.y}
                        stroke="#4b5563"
                        strokeWidth="2"
                        markerEnd={isDirected ? "url(#arrowhead)" : undefined}
                        className="transition-colors"
                    />
                );
            })}
            </g>

            <g className="nodes">
            {nodes.map((node) => (
                <g
                    key={node.id}
                    transform={`translate(${node.x || 0}, ${node.y || 0})`}
                    className="cursor-pointer"
                    onPointerDown={(e) => handleDragStart(e, node)}
                    onPointerMove={(e) => handleDrag(e, node)}
                    onPointerUp={(e) => handleDragEnd(e, node)}
                >
                <motion.circle
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    r="20"
                    fill="#1e1e2e"
                    stroke="#6366f1"
                    strokeWidth="2"
                    className="hover:stroke-indigo-400 transition-colors"
                />
                <motion.text
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    textAnchor="middle"
                    dy=".35em"
                    fill="#fff"
                    fontSize="12"
                    fontWeight="bold"
                    pointerEvents="none"
                    style={{ userSelect: 'none' }}
                >
                    {node.id}
                </motion.text>
                </g>
            ))}
            </g>
        </g>
      </svg>
    </div>
  );
}

