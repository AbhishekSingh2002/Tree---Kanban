import { TreeNode, KanbanColumn } from "../types";

// =============================================
// UTILITY FUNCTIONS
// =============================================

/** Generate a unique ID using timestamp + random string */
export const generateId = (): string =>
  Date.now().toString(36) + Math.random().toString(36).substr(2, 5);

/** Map depth number to level letter (A, B, C, D) */
export const getLevelByDepth = (depth: number): TreeNode["level"] => {
  const levels: TreeNode["level"][] = ["A", "B", "C", "D"];
  return levels[Math.min(depth, levels.length - 1)];
};

// =============================================
// TREE VIEW - LAZY LOADING SIMULATION
// =============================================

/**
 * Simulates an API call to fetch child nodes.
 * Returns 1-3 random child nodes after an 800ms delay.
 *
 * In a real app, this would be:
 *   const response = await fetch(`/api/nodes/${parentId}/children`);
 *   return response.json();
 */
export const fetchChildNodes = (
  _parentId: string,
  depth: number
): Promise<TreeNode[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const count = Math.floor(Math.random() * 3) + 1;
      const children: TreeNode[] = Array.from({ length: count }, (_, i) => ({
        id: generateId(),
        name: `Node ${i + 1}`,
        level: getLevelByDepth(depth + 1),
        children: [],
        isExpanded: false,
        isLoaded: false,
        isLoading: false,
      }));
      resolve(children);
    }, 800);
  });
};

// =============================================
// TREE VIEW - INITIAL MOCK DATA
// Matches the reference image structure:
// A → B → C → D, C, C and B
// =============================================

export const initialTreeData: TreeNode[] = [
  {
    id: "root-1",
    name: "Level A",
    level: "A",
    isExpanded: true,
    isLoaded: true,
    isLoading: false,
    children: [
      {
        id: "child-b1",
        name: "Level A",
        level: "B",
        isExpanded: true,
        isLoaded: true,
        isLoading: false,
        children: [
          {
            id: "child-c1",
            name: "Level A",
            level: "C",
            isExpanded: true,
            isLoaded: true,
            isLoading: false,
            children: [
              {
                id: "child-d1",
                name: "Level A",
                level: "D",
                isExpanded: false,
                isLoaded: false,
                isLoading: false,
                children: [],
              },
            ],
          },
          {
            id: "child-c2",
            name: "Level A",
            level: "C",
            isExpanded: false,
            isLoaded: false,
            isLoading: false,
            children: [],
          },
          {
            id: "child-c3",
            name: "Level A",
            level: "C",
            isExpanded: false,
            isLoaded: false,
            isLoading: false,
            children: [],
          },
        ],
      },
      {
        id: "child-b2",
        name: "Level A",
        level: "B",
        isExpanded: false,
        isLoaded: false,
        isLoading: false,
        children: [],
      },
    ],
  },
];

// =============================================
// KANBAN BOARD - INITIAL MOCK DATA
// Matches the reference image with 3 columns
// =============================================

export const initialKanbanColumns: KanbanColumn[] = [
  {
    id: "todo",
    title: "Todo",
    color: "#2196F3", // Blue
    cards: [
      { id: "card-1", title: "Create initial project plan" },
      { id: "card-2", title: "Design landing page" },
      { id: "card-3", title: "Review codebase structure" },
    ],
  },
  {
    id: "inProgress",
    title: "In Progress",
    color: "#FF9800", // Orange
    cards: [
      { id: "card-4", title: "Implement authentication" },
      { id: "card-5", title: "Set up database schema" },
      { id: "card-6", title: "Fix navbar bugs" },
    ],
  },
  {
    id: "done",
    title: "Done",
    color: "#4CAF50", // Green
    cards: [
      { id: "card-7", title: "Organize project repository" },
      { id: "card-8", title: "Write API documentation" },
    ],
  },
];