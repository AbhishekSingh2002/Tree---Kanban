import { useState, useCallback, useRef } from "react";
import { KanbanColumn } from "../../types";
import { initialKanbanColumns } from "../../data/mockData";
import Column from "./Column";

// ============================================
// KanbanBoard Component
// ============================================
// Main reusable <KanbanBoard /> component.
// Structure: Board → Column → Card
// ============================================

export default function KanbanBoard() {
  const [columns, setColumns] = useState<KanbanColumn[]>(initialKanbanColumns);
  const [isDragActive, setIsDragActive] = useState(false);
  const [dragSourceColumnId, setDragSourceColumnId] = useState<string | null>(null);

  const dragInfoRef = useRef<{
    cardId: string;
    sourceColumnId: string;
  } | null>(null);

  // Add a new card to a column
  const handleAddCard = useCallback((columnId: string) => {
    const title = prompt('Enter card title:');
    if (!title) return;
    
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? { ...col, cards: [...col.cards, { id: Date.now().toString(), title }] }
          : col
      )
    );
  }, []);

  // Delete a card from a column
  const handleDeleteCard = useCallback((columnId: string, cardId: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? { ...col, cards: col.cards.filter((c: { id: string }) => c.id !== cardId) }
          : col
      )
    );
  }, []);

  // Edit a card title
  const handleEditCard = useCallback((columnId: string, cardId: string, newTitle: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              cards: col.cards.map((c: { id: string; title: string }) =>
                c.id === cardId ? { ...c, title: newTitle } : c
              ),
            }
          : col
      )
    );
  }, []);

  // Drag start
  const handleDragStart = useCallback(
    (cardId: string, sourceColumnId: string) => {
      dragInfoRef.current = { cardId, sourceColumnId };
      setIsDragActive(true);
      setDragSourceColumnId(sourceColumnId);
    },
    []
  );

  // Drag end
  const handleDragEnd = useCallback(() => {
    setIsDragActive(false);
    setDragSourceColumnId(null);
    dragInfoRef.current = null;
  }, []);

  // Drop card on column
  const handleDrop = useCallback((targetColumnId: string) => {
    const dragInfo = dragInfoRef.current;
    if (!dragInfo) return;

    const { cardId, sourceColumnId } = dragInfo;
    if (sourceColumnId === targetColumnId) {
      dragInfoRef.current = null;
      return;
    }

    setColumns((prev) => {
      const sourceCol = prev.find((c: { id: string }) => c.id === sourceColumnId);
      const card = sourceCol?.cards.find((c: { id: string }) => c.id === cardId);
      if (!card) return prev;

      return prev.map((col) => {
        if (col.id === sourceColumnId) {
          return { ...col, cards: col.cards.filter((c: { id: string }) => c.id !== cardId) };
        }
        if (col.id === targetColumnId) {
          return { ...col, cards: [...col.cards, card] };
        }
        return col;
      });
    });

    dragInfoRef.current = null;
  }, []);

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
      }}
    >
      <div style={{ marginBottom: "20px", paddingBottom: "16px", borderBottom: "2px solid #f1f5f9" }}>
        <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#1e293b" }}>
          📋 Kanban Board
        </h2>
        <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#94a3b8" }}>
          Drag cards between columns • Double-click to edit • Click + to add new cards
        </p>
      </div>

      <div
        style={{
          display: "flex",
          gap: "16px",
          overflowX: "auto",
          paddingBottom: "8px",
          flexWrap: "wrap",
        }}
      >
        {columns.map((column) => (
          <Column
            key={column.id}
            column={column}
            onAddCard={handleAddCard}
            onDeleteCard={handleDeleteCard}
            onEditCard={handleEditCard}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDrop={handleDrop}
            isDragActive={isDragActive}
            dragSourceColumnId={dragSourceColumnId}
          />
        ))}
      </div>
    </div>
  );
}