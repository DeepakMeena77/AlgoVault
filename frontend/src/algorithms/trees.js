export const SAMPLE_BST = {
  val: 42,
  x: 280,
  y: 42,
  left: {
    val: 24,
    x: 155,
    y: 112,
    left: { val: 12, x: 90, y: 185, left: null, right: null },
    right: { val: 31, x: 220, y: 185, left: null, right: null },
  },
  right: {
    val: 65,
    x: 405,
    y: 112,
    left: { val: 53, x: 340, y: 185, left: null, right: null },
    right: { val: 81, x: 470, y: 185, left: null, right: null },
  },
};

export function flattenTree(node, outNodes = [], outEdges = []) {
  if (!node) return { nodes: outNodes, edges: outEdges };
  outNodes.push({ val: node.val, x: node.x, y: node.y });
  if (node.left) {
    outEdges.push({ from: node.val, to: node.left.val, x1: node.x, y1: node.y, x2: node.left.x, y2: node.left.y });
    flattenTree(node.left, outNodes, outEdges);
  }
  if (node.right) {
    outEdges.push({ from: node.val, to: node.right.val, x1: node.x, y1: node.y, x2: node.right.x, y2: node.right.y });
    flattenTree(node.right, outNodes, outEdges);
  }
  return { nodes: outNodes, edges: outEdges };
}

export function generateTreeSteps(mode = 'inorder') {
  const steps = [];
  const visited = [];

  function pushStep(active, msg) {
    steps.push({ active, visited: [...visited], message: msg });
  }

  if (mode === 'levelorder') {
    const queue = [SAMPLE_BST];
    pushStep(SAMPLE_BST.val, 'Started Level-Order BFS from root 42.');
    while (queue.length > 0) {
      const cur = queue.shift();
      visited.push(cur.val);
      pushStep(cur.val, `Visited node ${cur.val}; queued children.`);
      if (cur.left) queue.push(cur.left);
      if (cur.right) queue.push(cur.right);
    }
    pushStep(null, `Level-Order complete: [${visited.join(', ')}]`);
    return steps;
  }

  function dfs(node) {
    if (!node) return;
    if (mode === 'preorder') {
      visited.push(node.val);
      pushStep(node.val, `Preorder: visited ${node.val} before children.`);
    } else {
      pushStep(node.val, `Descending left from ${node.val}.`);
    }
    dfs(node.left);
    if (mode === 'inorder') {
      visited.push(node.val);
      pushStep(node.val, `Inorder: visited ${node.val} (sorted BST position).`);
    }
    dfs(node.right);
    if (mode === 'postorder') {
      visited.push(node.val);
      pushStep(node.val, `Postorder: visited ${node.val} after both subtrees.`);
    }
  }

  dfs(SAMPLE_BST);
  pushStep(null, `${mode.toUpperCase()} traversal complete: [${visited.join(', ')}]`);
  return steps;
}
