export function generateBubbleSortSteps(input) {
  const arr = [...input];
  const steps = [];
  const sorted = new Set();
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: [],
    comparisons,
    swaps,
    line: 0,
    message: 'Starting Bubble Sort on initial array.',
  });

  for (let i = 0; i < arr.length - 1; i += 1) {
    let swappedAny = false;
    for (let j = 0; j < arr.length - 1 - i; j += 1) {
      comparisons += 1;
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapped: [],
        sorted: [...sorted],
        comparisons,
        swaps,
        line: 2,
        message: `Comparing arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]}).`,
      });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps += 1;
        swappedAny = true;
        steps.push({
          array: [...arr],
          comparing: [],
          swapped: [j, j + 1],
          sorted: [...sorted],
          comparisons,
          swaps,
          line: 3,
          message: `Swapped ${arr[j + 1]} and ${arr[j]}.`,
        });
      }
    }
    sorted.add(arr.length - 1 - i);
    if (!swappedAny) break;
  }
  for (let k = 0; k < arr.length; k += 1) sorted.add(k);
  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: [...sorted],
    comparisons,
    swaps,
    line: 5,
    message: 'Array is completely sorted.',
  });
  return steps;
}

export function generateMergeSortSteps(input) {
  const arr = [...input];
  const steps = [];
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: [],
    comparisons,
    swaps,
    line: 0,
    message: 'Starting Merge Sort (divide & conquer).',
  });

  function merge(l, mid, r) {
    const left = arr.slice(l, mid + 1);
    const right = arr.slice(mid + 1, r + 1);
    let i = 0;
    let j = 0;
    let k = l;
    while (i < left.length && j < right.length) {
      comparisons += 1;
      steps.push({
        array: [...arr],
        comparing: [l + i, mid + 1 + j],
        swapped: [],
        sorted: [],
        comparisons,
        swaps,
        line: 3,
        message: `Merging range [${l}..${r}]: comparing ${left[i]} vs ${right[j]}.`,
      });
      if (left[i] <= right[j]) {
        arr[k] = left[i];
        i += 1;
      } else {
        arr[k] = right[j];
        j += 1;
      }
      swaps += 1;
      steps.push({
        array: [...arr],
        comparing: [],
        swapped: [k],
        sorted: [],
        comparisons,
        swaps,
        line: 4,
        message: `Placed ${arr[k]} at index ${k}.`,
      });
      k += 1;
    }
    while (i < left.length) {
      arr[k] = left[i];
      swaps += 1;
      steps.push({
        array: [...arr],
        comparing: [],
        swapped: [k],
        sorted: [],
        comparisons,
        swaps,
        line: 4,
        message: `Copied remaining ${left[i]} to index ${k}.`,
      });
      i += 1;
      k += 1;
    }
    while (j < right.length) {
      arr[k] = right[j];
      swaps += 1;
      steps.push({
        array: [...arr],
        comparing: [],
        swapped: [k],
        sorted: [],
        comparisons,
        swaps,
        line: 4,
        message: `Copied remaining ${right[j]} to index ${k}.`,
      });
      j += 1;
      k += 1;
    }
  }

  function sort(l, r) {
    if (l >= r) return;
    const mid = Math.floor((l + r) / 2);
    sort(l, mid);
    sort(mid + 1, r);
    merge(l, mid, r);
  }

  sort(0, arr.length - 1);
  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: arr.map((_, idx) => idx),
    comparisons,
    swaps,
    line: 5,
    message: 'Merge Sort complete.',
  });
  return steps;
}

export function generateQuickSortSteps(input) {
  const arr = [...input];
  const steps = [];
  const sorted = new Set();
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: [],
    pivot: null,
    comparisons,
    swaps,
    line: 0,
    message: 'Starting Quick Sort (Lomuto partition).',
  });

  function partition(low, high) {
    const pivotVal = arr[high];
    let i = low;
    for (let j = low; j < high; j += 1) {
      comparisons += 1;
      steps.push({
        array: [...arr],
        comparing: [j, high],
        swapped: [],
        sorted: [...sorted],
        pivot: high,
        comparisons,
        swaps,
        line: 2,
        message: `Pivot=${pivotVal} at [${high}]. Comparing arr[${j}]=${arr[j]}.`,
      });
      if (arr[j] < pivotVal) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        swaps += 1;
        steps.push({
          array: [...arr],
          comparing: [],
          swapped: [i, j],
          sorted: [...sorted],
          pivot: high,
          comparisons,
          swaps,
          line: 3,
          message: `Moved ${arr[i]} left of pivot boundary (index ${i}).`,
        });
        i += 1;
      }
    }
    [arr[i], arr[high]] = [arr[high], arr[i]];
    swaps += 1;
    sorted.add(i);
    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [i, high],
      sorted: [...sorted],
      pivot: i,
      comparisons,
      swaps,
      line: 4,
      message: `Pivot ${arr[i]} settled at final sorted index ${i}.`,
    });
    return i;
  }

  function qs(low, high) {
    if (low < high) {
      const pi = partition(low, high);
      qs(low, pi - 1);
      qs(pi + 1, high);
    } else if (low === high && low >= 0 && low < arr.length) {
      sorted.add(low);
    }
  }

  qs(0, arr.length - 1);
  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: arr.map((_, idx) => idx),
    pivot: null,
    comparisons,
    swaps,
    line: 5,
    message: 'Quick Sort complete.',
  });
  return steps;
}

export const SORT_PSEUDOCODE = {
  bubble: [
    'for i = 0 .. n-2:',
    '  for j = 0 .. n-2-i:',
    '    if arr[j] > arr[j+1]:',
    '      swap(arr[j], arr[j+1])',
    '  mark arr[n-1-i] sorted',
    'return arr',
  ],
  merge: [
    'mergeSort(l, r): if l >= r return',
    'mid = (l + r) >> 1',
    'mergeSort(l, mid); mergeSort(mid+1, r)',
    'compare left[i] vs right[j]',
    'write smaller element into arr[k]',
    'return sorted arr',
  ],
  quick: [
    'quickSort(low, high):',
    '  pivot = arr[high], i = low',
    '  for j = low .. high-1: if arr[j] < pivot',
    '    swap(arr[i], arr[j]); i++',
    '  swap(arr[i], arr[high]) // pivot settled',
    'return arr',
  ],
};
