import type { SimulationNodeDatum, SimulationLinkDatum } from 'd3-force';

export interface Node extends SimulationNodeDatum {
  id: string;
  group?: number;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface Link extends SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  weight?: number;
}

export interface GraphData {
  nodes: Node[];
  links: Link[];
}

export type InputMode = 'edge-list';
