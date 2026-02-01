import type { GraphData, Node, Link } from '../types';

export const parseEdgeList = (input: string): GraphData => {
  const lines = input.trim().split('\n');
  const uniqueNodes = new Set<string>();
  const links: Link[] = [];

  lines.forEach(line => {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 2) return;

    const u = parts[0];
    const v = parts[1];
    // weight is optional, maybe parts[2]

    uniqueNodes.add(u);
    uniqueNodes.add(v);

    links.push({ source: u, target: v });
  });

  const nodes: Node[] = Array.from(uniqueNodes).map(id => ({ id }));
  return { nodes, links };
};
