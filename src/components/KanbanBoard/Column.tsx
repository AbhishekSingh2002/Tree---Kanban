import { useState, useCallback } from "react";
import { KanbanColumn } from "../../types";
import Card from "./Card";

/**
 * Column Component
 * 
 * Renders a single Kanban column with:
 * - Header with title, card count, and add button
 * - Add card button
 * - List of draggable cards
 * - Drop zone for receiving cards from other columns
 */

interface ColumnProps {
  column: KanbanColumn;
  onAddCard: (columnId: string) => void;
  onDeleteCard: (columnId: string, cardId: string) => void;
  onEditCard: (columnId: string, cardId: string, newTitle: string) => void;
  onDragStart: (cardId: string, sourceColumnId: string) => void;
  onDragEnd: () => void;
  onDrop: (targetColumnId: string, targetIndex?: number) => void;
  isDragActive: boolean;
  dragSourceColumnId: string | null;
}

const Column: React.FC<ColumnProps> = ({
  column,
  onAddCard,
  onDeleteCard,
  onEditCard,
  onDragStart,
  onDragEnd,
  onDrop,
  isDragActive,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  // Handle drag over the column (for dropping into empty area)
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
    setDropIndex(null);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      setDropIndex(null);
      onDrop(column.id, dropIndex ?? undefined);
    },
    [column.id, dropIndex, onDrop]
  );

  // Handle card-level drop index
  const handleCardDragOver = useCallback((index: number) => {
    setDropIndex(index);
  }, []);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        background: isDragOver && isDragActive ? `${column.color}08` : "#f8f9fa",
        borderRadius: 12,
        border: isDragOver && isDragActive
          ? `2px dashed ${column.color}`
          : "2px solid transparent",
        transition: "all 0.2s",
        overflow: "hidden",
      }}
    >
      {/* Column Header */}
      <div
        style={{
          background: column.color,
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>
            {column.title}
          </span>
          <span
            style={{
              background: "rgba(255,255,255,0.3)",
              color: "#fff",
              padding: "1px 8px",
              borderRadius: 4,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {column.cards.length}
          </span>
        </div>
        <button
          onClick={() => onAddCard(column.id)}
          style={{
            background: "rgba(255,255,255,0.25)",
            border: "none",
            color: "#fff",
            width: 28,
            height: 28,
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 18,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.4)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.25)")}
          title="Add card"
        >
          +
        </button>
      </div>

      {/* Add Card Button */}
      <div style={{ padding: "8px 12px 0" }}>
        <button
          onClick={() => onAddCard(column.id)}
          style={{
            width: "100%",
            padding: "8px 12px",
            background: "#fff",
            border: "1px dashed #ddd",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 13,
            color: "#888",
            display: "flex",
            alignItems: "center",
            gap: 6,
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = column.color;
            e.currentTarget.style.color = column.color;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "#ddd";
            e.currentTarget.style.color = "#888";
          }}
        >
          + Add Card
        </button>
      </div>

      {/* Cards list */}
      <div style={{ padding: "8px 12px 12px", minHeight: 60 }}>
        {column.cards.map((card, index) => (
          <Card
            key={card.id}
            card={card}
            columnId={column.id}
            columnColor={column.color}
            index={index}
            onDelete={onDeleteCard}
            onEdit={onEditCard}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDragOver={handleCardDragOver}
          />
        ))}

        {/* Empty state */}
        {column.cards.length === 0 && (
          <div style={{
            textAlign: "center",
            padding: "24px 0",
            color: "#bbb",
            fontSize: 13,
          }}>
            No cards yet
          </div>
        )}
      </div>
    </div>
  );
};

export default Column;