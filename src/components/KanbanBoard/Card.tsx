import { useState, useCallback } from "react";
import { KanbanCard } from "../../types";

/**
 * Card Component
 * 
 * Renders a single Kanban card with:
 * - Draggable card with visual feedback
 * - Inline title editing on double-click
 * - Delete button with trash icon
 * - Colored left border matching column color
 */

interface CardProps {
  card: KanbanCard;
  columnId: string;
  columnColor: string;
  index: number;
  onDelete: (columnId: string, cardId: string) => void;
  onEdit: (columnId: string, cardId: string, newTitle: string) => void;
  onDragStart: (cardId: string, sourceColumnId: string) => void;
  onDragEnd: () => void;
  onDragOver: (index: number) => void;
}

const Card: React.FC<CardProps> = ({
  card,
  columnId,
  columnColor,
  index,
  onDelete,
  onEdit,
  onDragStart,
  onDragEnd,
  onDragOver,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(card.title);
  const [isDragging, setIsDragging] = useState(false);

  // ============ INLINE EDITING ============
  const handleDoubleClick = useCallback(() => {
    setIsEditing(true);
    setEditValue(card.title);
  }, [card.title]);

  const handleEditSubmit = useCallback(() => {
    if (editValue.trim()) {
      onEdit(columnId, card.id, editValue);
    }
    setIsEditing(false);
  }, [editValue, columnId, card.id, onEdit]);

  const handleEditKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") handleEditSubmit();
      if (e.key === "Escape") {
        setEditValue(card.title);
        setIsEditing(false);
      }
    },
    [handleEditSubmit, card.title]
  );

  // ============ DRAG HANDLERS ============
  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      e.stopPropagation();
      setIsDragging(true);
      // Store data for HTML5 DnD
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", card.id);
      onDragStart(card.id, columnId);
    },
    [card.id, columnId, onDragStart]
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    onDragEnd();
  }, [onDragEnd]);

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onDragOver(index);
    },
    [index, onDragOver]
  );

  return (
    <div
      draggable={!isEditing}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
      style={{
        background: "#fff",
        borderRadius: 8,
        padding: "10px 12px",
        marginBottom: 8,
        borderLeft: `4px solid ${columnColor}`,
        boxShadow: isDragging
          ? `0 8px 24px ${columnColor}30`
          : "0 1px 4px rgba(0,0,0,0.06)",
        cursor: isEditing ? "text" : "grab",
        opacity: isDragging ? 0.5 : 1,
        transition: "box-shadow 0.2s, opacity 0.15s, transform 0.15s",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 8,
        transform: isDragging ? "rotate(2deg) scale(1.02)" : "none",
      }}
      onMouseEnter={(e) => {
        if (!isDragging) e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
      }}
      onMouseLeave={(e) => {
        if (!isDragging) e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.06)";
      }}
    >
      {/* Card title */}
      <div style={{ flex: 1 }}>
        {isEditing ? (
          <input
            autoFocus
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={handleEditKeyDown}
            style={{
              width: "100%",
              border: `1px solid ${columnColor}`,
              borderRadius: 4,
              padding: "4px 8px",
              fontSize: 13,
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        ) : (
          <span
            onDoubleClick={handleDoubleClick}
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: "#333",
              lineHeight: "1.4",
              cursor: "text",
              userSelect: "none",
              display: "block",
            }}
            title="Double-click to edit"
          >
            {card.title}
          </span>
        )}

        {/* Drag handle indicator */}
        <div style={{
          marginTop: 6,
          width: 24,
          height: 4,
          borderRadius: 2,
          background: "#e0e0e0",
        }} />
      </div>

      {/* Delete button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete(columnId, card.id);
        }}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: 14,
          color: "#e53935",
          padding: "2px 4px",
          borderRadius: 4,
          opacity: 0.5,
          transition: "opacity 0.15s, background 0.15s",
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = "1";
          e.currentTarget.style.background = "#fef2f2";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = "0.5";
          e.currentTarget.style.background = "none";
        }}
        title="Delete card"
      >
        🗑️
      </button>
    </div>
  );
};

export default Card;