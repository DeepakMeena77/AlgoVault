export function generateKnapsackSteps(
  weights = [1, 3, 4, 5],
  values = [15, 20, 30, 50],
  capacity = 7
) {
  const n = weights.length;
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));
  const steps = [];

  const clone = (m) => m.map((r) => [...r]);

  steps.push({
    table: clone(dp),
    activeCell: null,
    deps: [],
    backtrack: [],
    message: `Initialized 0/1 Knapsack DP table (${n + 1} × ${capacity + 1}) with zeros.`,
  });

  for (let i = 1; i <= n; i += 1) {
    const wt = weights[i - 1];
    const val = values[i - 1];
    for (let w = 0; w <= capacity; w += 1) {
      const skip = dp[i - 1][w];
      let take = -1;
      const deps = [[i - 1, w]];
      if (wt <= w) {
        take = val + dp[i - 1][w - wt];
        deps.push([i - 1, w - wt]);
      }
      dp[i][w] = Math.max(skip, take);
      steps.push({
        table: clone(dp),
        activeCell: [i, w],
        deps,
        backtrack: [],
        message:
          wt <= w
            ? `Item ${i} (w=${wt}, v=${val}), cap=${w}: max(skip=${skip}, take=${take}) = ${dp[i][w]}.`
            : `Item ${i} (w=${wt}) exceeds cap=${w}: carry skip=${skip}.`,
      });
    }
  }

  // Backtrack optimal items
  const backtrack = [];
  let rem = capacity;
  for (let i = n; i >= 1; i -= 1) {
    if (dp[i][rem] !== dp[i - 1][rem]) {
      backtrack.push([i, rem]);
      rem -= weights[i - 1];
    }
  }
  steps.push({
    table: clone(dp),
    activeCell: [n, capacity],
    deps: [],
    backtrack,
    message: `Optimal value = ${dp[n][capacity]} (highlighted cells show chosen items).`,
  });
  return { steps, weights, values, capacity };
}

export function generateLcsSteps(a = 'ALGO', b = 'VAULT') {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  const steps = [];
  const clone = (mat) => mat.map((r) => [...r]);

  steps.push({
    table: clone(dp),
    activeCell: null,
    deps: [],
    backtrack: [],
    message: `Initialized LCS table for "${a}" vs "${b}".`,
  });

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
        steps.push({
          table: clone(dp),
          activeCell: [i, j],
          deps: [[i - 1, j - 1]],
          backtrack: [],
          message: `Match '${a[i - 1]}' == '${b[j - 1]}': dp[${i}][${j}] = 1 + dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`,
        });
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        steps.push({
          table: clone(dp),
          activeCell: [i, j],
          deps: [
            [i - 1, j],
            [i, j - 1],
          ],
          backtrack: [],
          message: `Mismatch '${a[i - 1]}' != '${b[j - 1]}': max(up=${dp[i - 1][j]}, left=${dp[i][j - 1]}) = ${dp[i][j]}.`,
        });
      }
    }
  }

  const backtrack = [];
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      backtrack.push([i, j]);
      i -= 1;
      j -= 1;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i -= 1;
    } else {
      j -= 1;
    }
  }

  steps.push({
    table: clone(dp),
    activeCell: [m, n],
    deps: [],
    backtrack,
    message: `LCS length = ${dp[m][n]}. Backtracked matching cells highlighted.`,
  });

  return { steps, a, b };
}
