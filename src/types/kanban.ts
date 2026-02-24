export interface KanbanCard {
  id: string;
  title: string;
}

export type ColumnId = "todo" | "inProgress" | "done";

export interface KanbanColumn {
  id: ColumnId | string;
  title: string;
  color: string;
  cards: KanbanCard[];
}
