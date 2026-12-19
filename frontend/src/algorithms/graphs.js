export const SAMPLE_GRAPH = {
  nodes: [
    { id: 'A', x: 75, y: 120 },
    { id: 'B', x: 205, y: 55 },
    { id: 'C', x: 205, y: 185 },
    { id: 'D', x: 350, y: 55 },
    { id: 'E', x: 350, y: 185 },
    { id: 'F', x: 485, y: 120 },
  ],
  edges: [
    { from: 'A', to: 'B', w: 4 },
    { from: 'A', to: 'C', w: 2 },
    { from: 'B', to: 'C', w: 1 },
    { from: 'B', to: 'D', w: 5 },
    { from: 'C', to: 'E', w: 7 },
    { from: 'C', to: 'D', w: 8 },
    { from: 'D', to: 'E', w: 2 },
    { from: 'D', to: 'F', w: 6 },
    { from: 'E', to: 'F', w: 3 },
  ],
};

function buildAdj(nodes, edges) {
  const adj = new Map(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    adj.get(e.from).push({ to: e.to, w: e.w });
    adj.get(e.to).push({ to: e.from, w: e.w });
  }
  return adj;
}

export function generateGraphSteps(algo = 'bfs', start = 'A') {
  const adj = buildAdj(SAMPLE_GRAPH.nodes, SAMPLE_GRAPH.edges);
  const steps = [];

  if (algo === 'bfs') {
    const visited = new Set([start]);
    const queue = [start];
    const order = [];
    steps.push({
      activeNode: start,
      visited: [start],
      frontier: [...queue],
      activeEdge: null,
      order: [],
      distances: null,
      message: `Initialized BFS queue with start node ${start}.`,
    });
    while (queue.length > 0) {
      const u = queue.shift();
      order.push(u);
      steps.push({
        activeNode: u,
        visited: [...visited],
        frontier: [...queue],
        activeEdge: null,
        order: [...order],
        distances: null,
        message: `Dequeued ${u}. Exploring unvisited neighbors.`,
      });
      for (const { to: v } of adj.get(u)) {
        if (!visited.has(v)) {
          visited.add(v);
          queue.push(v);
          steps.push({
            activeNode: u,
            visited: [...visited],
            frontier: [...queue],
            activeEdge: [u, v],
            order: [...order],
            distances: null,
            message: `Discovered ${v} from ${u}; pushed ${v} to queue.`,
          });
        }
      }
    }
    steps.push({
      activeNode: null,
      visited: [...visited],
      frontier: [],
      activeEdge: null,
      order: [...order],
      distances: null,
      message: `BFS complete. Order: ${order.join(' → ')}`,
    });
    return steps;
  }

  if (algo === 'dfs') {
    const visited = new Set();
    const order = [];
    const stack = [start];
    steps.push({
      activeNode: start,
      visited: [],
      frontier: [...stack],
      activeEdge: null,
      order: [],
      distances: null,
      message: `Initialized DFS stack with ${start}.`,
    });
    while (stack.length > 0) {
      const u = stack.pop();
      if (visited.has(u)) continue;
      visited.add(u);
      order.push(u);
      steps.push({
        activeNode: u,
        visited: [...visited],
        frontier: [...stack],
        activeEdge: null,
        order: [...order],
        distances: null,
        message: `Visited ${u} via DFS.`,
      });
      const neighbors = [...adj.get(u)].reverse();
      for (const { to: v } of neighbors) {
        if (!visited.has(v)) {
          stack.push(v);
          steps.push({
            activeNode: u,
            visited: [...visited],
            frontier: [...stack],
            activeEdge: [u, v],
            order: [...order],
            distances: null,
            message: `Pushed neighbor ${v} onto DFS stack.`,
          });
        }
      }
    }
    steps.push({
      activeNode: null,
      visited: [...visited],
      frontier: [],
      activeEdge: null,
      order: [...order],
      distances: null,
      message: `DFS complete. Order: ${order.join(' → ')}`,
    });
    return steps;
  }

  // Dijkstra
  const dist = Object.fromEntries(SAMPLE_GRAPH.nodes.map((n) => [n.id, Infinity]));
  dist[start] = 0;
  const settled = new Set();
  const order = [];

  steps.push({
    activeNode: start,
    visited: [],
    frontier: [start],
    activeEdge: null,
    order: [],
    distances: { ...dist },
    message: `Set dist[${start}] = 0 and all other distances = ∞.`,
  });

  while (settled.size < SAMPLE_GRAPH.nodes.length) {
    let u = null;
    for (const n of SAMPLE_GRAPH.nodes) {
      if (!settled.has(n.id) && (u === null || dist[n.id] < dist[u])) {
        u = n.id;
      }
    }
    if (u === null || dist[u] === Infinity) break;
    settled.add(u);
    order.push(u);
    steps.push({
      activeNode: u,
      visited: [...settled],
      frontier: [],
      activeEdge: null,
      order: [...order],
      distances: { ...dist },
      message: `Picked closest unsettled node ${u} (dist = ${dist[u]}).`,
    });
    for (const { to: v, w } of adj.get(u)) {
      if (!settled.has(v) && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        steps.push({
          activeNode: u,
          visited: [...settled],
          frontier: [v],
          activeEdge: [u, v],
          order: [...order],
          distances: { ...dist },
          message: `Relaxed edge ${u} → ${v} (w=${w}): dist[${v}] updated to ${dist[v]}.`,
        });
      }
    }
  }
  steps.push({
    activeNode: null,
    visited: [...settled],
    frontier: [],
    activeEdge: null,
    order: [...order],
    distances: { ...dist },
    message: `Dijkstra shortest paths finalized from ${start}.`,
  });
  return steps;
}
