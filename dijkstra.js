// Nodes and Edges
const nodes = [
  {id: 0}, {id: 1}, {id: 2}, {id: 3}, {id: 4}
];

const edges = [
  {source: 0, target: 1, weight: 2},
  {source: 1, target: 2, weight: 3},
  {source: 0, target: 3, weight: 6},
  {source: 1, target: 3, weight: 8},
  {source: 1, target: 4, weight: 5},
  {source: 2, target: 4, weight: 7}
];

let currentStep = 0;
let pathEdges = [];

// Dijkstra's Algorithm: Shortest Path Tree from source=0
function dijkstra() {
  const dist = Array(nodes.length).fill(Infinity);
  const prev = Array(nodes.length).fill(null);
  dist[0] = 0;

  const visited = new Set();

  while (visited.size < nodes.length) {
    // Pick node with smallest distance
    let u = null;
    let minDist = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      if (!visited.has(i) && dist[i] < minDist) {
        u = i;
        minDist = dist[i];
      }
    }

    if (u === null) break;
    visited.add(u);

    // Relax edges
    for (let e of edges) {
      if (e.source === u && !visited.has(e.target)) {
        if (dist[u] + e.weight < dist[e.target]) {
          dist[e.target] = dist[u] + e.weight;
          prev[e.target] = u;
        }
      }
      if (e.target === u && !visited.has(e.source)) {
        if (dist[u] + e.weight < dist[e.source]) {
          dist[e.source] = dist[u] + e.weight;
          prev[e.source] = u;
        }
      }
    }
  }

  // Convert prev[] to path edges
  const path = [];
  for (let i = 1; i < nodes.length; i++) {
    if (prev[i] !== null) {
      const idx = edges.findIndex(
        e =>
          (e.source === i && e.target === prev[i]) ||
          (e.source === prev[i] && e.target === i)
      );
      if (idx !== -1) path.push(idx);
    }
  }
  return path;
}

// SVG Setup
const svg = d3.select("#graph");

const link = svg.selectAll("line")
  .data(edges)
  .enter()
  .append("line")
  .attr("stroke", "#aaa")
  .attr("stroke-width", 2);

const node = svg.selectAll("circle")
  .data(nodes)
  .enter()
  .append("circle")
  .attr("r", 20)
  .attr("fill", "lightblue");

const labels = svg.selectAll(".node-label")
  .data(nodes)
  .enter()
  .append("text")
  .attr("class", "node-label")
  .attr("dy", 5)
  .attr("text-anchor", "middle")
  .text(d => d.id);

const edgeLabels = svg.selectAll(".edge-label")
  .data(edges)
  .enter()
  .append("text")
  .attr("class", "edge-label")
  .attr("dy", -5)
  .attr("text-anchor", "middle")
  .text(d => d.weight);

// Static positions
const positions = [
  {x: 100, y: 300},
  {x: 300, y: 150},
  {x: 500, y: 150},
  {x: 500, y: 400},
  {x: 300, y: 400}
];

nodes.forEach((n, i) => { n.x = positions[i].x; n.y = positions[i].y; });

function updatePositions() {
  link
    .attr("x1", d => nodes[d.source].x)
    .attr("y1", d => nodes[d.source].y)
    .attr("x2", d => nodes[d.target].x)
    .attr("y2", d => nodes[d.target].y);

  node
    .attr("cx", d => d.x)
    .attr("cy", d => d.y);

  labels
    .attr("x", d => d.x)
    .attr("y", d => d.y);

  edgeLabels
    .attr("x", d => (nodes[d.source].x + nodes[d.target].x) / 2)
    .attr("y", d => (nodes[d.source].y + nodes[d.target].y) / 2);
}

updatePositions();

// Highlight Edge by Index
function highlightEdge(edgeIndex) {
  link.filter((_, i) => i === edgeIndex)
    .attr("stroke", "orange")
    .attr("stroke-width", 4);
}

// Controls
function startDijkstra() {
  pathEdges = dijkstra();
  currentStep = 0;
  const interval = setInterval(() => {
    if (currentStep >= pathEdges.length) {
      clearInterval(interval);
    } else {
      highlightEdge(pathEdges[currentStep]);
      currentStep++;
    }
  }, 1000);
}

function nextStep() {
  if (currentStep < pathEdges.length) {
    highlightEdge(pathEdges[currentStep]);
    currentStep++;
  }
}

function resetGraph() {
  link.attr("stroke", "#aaa").attr("stroke-width", 2);
  currentStep = 0;
}