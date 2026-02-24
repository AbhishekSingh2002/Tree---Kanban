// =============================================
// TREE VIEW TYPES
// =============================================

export interface TreeNode {
  id: string;
  name: string;
  level: "A" | "B" | "C" | "D";  // Node depth level indicator
  children: TreeNode[];            // Child nodes array
  isExpanded: boolean;             // Whether node is expanded
  isLoaded: boolean;               // Whether children have been fetched (lazy loading)
  isLoading: boolean;              // Whether children are being fetched
}

// =============================================
// KANBAN BOARD TYPES
// =============================================

export interface KanbanCard {
  id: string;
  title: string;
}

export type ColumnId = "todo" | "inProgress" | "done";

export interface KanbanColumn {
  id: ColumnId | string;
  title: string;
  color: string;       // Column header/accent color
  cards: KanbanCard[];  // Cards in this column
}