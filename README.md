# AlgoVault — DSA Progress Tracker & Algorithm Visualizer

A full-stack Data Structures & Algorithms progress dashboard and interactive step-by-step visualizer built with **React, TailwindCSS, Node.js, Express, and MongoDB** (with automatic local JSON persistence fallback).

## Features
- **Live LeetCode Analytics (`POST https://leetcode.com/graphql`):** Fetches real solved counts by difficulty (`Easy` / `Medium` / `Hard`), current/max streak, total active days, 20-week submission calendar heatmap, and top topic tags for any LeetCode handle (default: `Deepakmeena011`).
- **Animated Step-by-Step Algorithm Visualizers:** Play, pause, step forward/back, and adjust playback speed across:
  - **Sorting:** Quick Sort, Merge Sort, Bubble Sort (with live pseudocode line highlighting & comparison/write counters)
  - **Graphs:** Dijkstra Shortest Path, BFS, and DFS on weighted graphs
  - **Trees (BST):** Inorder, Preorder, Postorder, and Level-Order traversals
  - **Dynamic Programming:** 0/1 Knapsack and Longest Common Subsequence (LCS) with dependency & backtracking highlights
- **Personal Problem Vault:** Create, filter (topic, difficulty, search), cycle solve/review status, and delete DSA notes stored in MongoDB (`MONGODB_URI`) or local JSON (`backend/data/problems.json`).

## Quick Start

### 1. Backend API
```powershell
cd backend
npm install
npm test
npm start
```

### 2. Frontend UI
```powershell
cd frontend
npm install
npm test
npm run dev
```

### 3. Docker Compose (API + MongoDB)
```powershell
docker compose up --build
```
