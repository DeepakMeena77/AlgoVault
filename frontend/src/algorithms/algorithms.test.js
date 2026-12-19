import { describe, expect, it } from 'vitest';
import {
  generateBubbleSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
} from './sorting.js';
import { generateGraphSteps } from './graphs.js';
import { generateTreeSteps } from './trees.js';
import { generateKnapsackSteps, generateLcsSteps } from './dp.js';

describe('AlgoVault Algorithm Step Generators', () => {
  it('sorts arrays identically across Bubble, Merge, and Quick Sort', () => {
    const input = [38, 12, 54, 7, 29, 44, 19];
    const expected = [...input].sort((a, b) => a - b);
    expect(generateBubbleSortSteps(input).at(-1).array).toEqual(expected);
    expect(generateMergeSortSteps(input).at(-1).array).toEqual(expected);
    expect(generateQuickSortSteps(input).at(-1).array).toEqual(expected);
  });

  it('computes exact Dijkstra shortest distances and BFS/DFS orders', () => {
    const bfsLast = generateGraphSteps('bfs', 'A').at(-1);
    expect(bfsLast.order).toHaveLength(6);
    expect(bfsLast.order[0]).toBe('A');

    const dfsLast = generateGraphSteps('dfs', 'A').at(-1);
    expect(dfsLast.order).toHaveLength(6);

    const dijkLast = generateGraphSteps('dijkstra', 'A').at(-1);
    expect(dijkLast.distances).toEqual({
      A: 0,
      B: 3,
      C: 2,
      D: 8,
      E: 9,
      F: 12,
    });
  });

  it('produces sorted BST inorder traversal and valid level-order', () => {
    const inorder = generateTreeSteps('inorder').at(-1);
    expect(inorder.visited).toEqual([12, 24, 31, 42, 53, 65, 81]);
    const level = generateTreeSteps('levelorder').at(-1);
    expect(level.visited).toEqual([42, 24, 65, 12, 31, 53, 81]);
  });

  it('computes optimal 0/1 Knapsack and LCS DP solutions', () => {
    const ks = generateKnapsackSteps([1, 3, 4, 5], [15, 20, 30, 50], 7);
    expect(ks.steps.at(-1).table[4][7]).toBe(65);
    const lcs = generateLcsSteps('ALGO', 'VAULT');
    expect(lcs.steps.at(-1).table[4][5]).toBe(2);
  });
});
