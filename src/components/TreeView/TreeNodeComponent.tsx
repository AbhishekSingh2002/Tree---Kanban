import { useState, useRef, useCallback } from "react";
import { TreeNode } from "../../types";

/**
 * TreeNodeComponent
 * 
 * Renders a single node in the tree, recursively rendering its children.
 * 
 * Props:
 * - node: The TreeNode data
 * - depth: Current nesting depth (for indentation & level colors)
 * - onToggle, onAddChild, onRemove, onEdit: Action handlers
 * - onDragStart, onDragEnd, onDrop: Drag & drop handlers
 * - draggedNodeId: Currently dragged node (for visual feedback)
 */

interface TreeNodeProps {
  node: TreeNode;
  depth: number;
  index: number;
  totalSiblings: number;
  onToggle: (id: string) => void;
  onAddChild: (id: string) => void;
  onRemove: (id: string) => void;
  onEdit: (id: string, newName: string) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onDrop: (targetId: string, position: "before" | "inside" | "after") => void;
  draggedNodeId: string | null;
}

// Level colors matching the reference image
const LEVEL_COLORS: Record<string, string> = {
  A: "#2196F3", // Blue
  B: "#8BC34A", // Green
  C: "#8BC34A", // Green (lighter)
  D: "#FFC107", // Amber/Yellow
};

const TreeNodeComponent: React.FC<TreeNodeProps> = ({
  node,
  depth,
  index,
  totalSiblings,
  onToggle,
  onAddChild,
  onRemove,
  onEdit,
  onDragStart,
  onDragEnd,
  onDrop,
  draggedNodeId,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(node.name);
  const [dropPosition, setDropPosition] = useState<"before" | "inside" | "after" | null>(null);
  const nodeRef = useRef<HTMLDivElement>(null);

  const isDragged = draggedNodeId === node.id;
  const levelColor = LEVEL_COLORS[node.level] || "#999";
  const hasChildren = node.children.length > 0 || !node.isLoaded;

  // ============ INLINE EDITING ============
  const handleDoubleClick = useCallback(() => {
    setIsEditing(true);
    setEditValue(node.name);
  }, [node.name]);

  const handleEditSubmit = useCallback(() => {
    if (editValue.trim()) {
      onEdit(node.id, editValue);
    }
    setIsEditing(false);
  }, [editValue, node.id, onEdit]);

  const handleEditKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") handleEditSubmit();
      if (e.key === "Escape") setIsEditing(false);
    },
    [handleEditSubmit]
  );

  // ============ DRAG & DROP HANDLERS ============
  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      e.stopPropagation();
      e.dataTransfer.effectAllowed = "move";
      onDragStart(node.id);
    },
    [node.id, onDragStart]
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!nodeRef.current || draggedNodeId === node.id) return;

      const rect = nodeRef.current.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const height = rect.height;

      // Determine drop position based on mouse position
      if (y < height * 0.25) {
        setDropPosition("before");
      } else if (y > height * 0.75) {
        setDropPosition("after");
      } else {
        setDropPosition("inside");
      }
    },
    [draggedNodeId, node.id]
  );

  const handleDragLeave = useCallback(() => {
    setDropPosition(null);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (dropPosition) {
        onDrop(node.id, dropPosition);
      }
      setDropPosition(null);
    },
    [dropPosition, node.id, onDrop]
  );

  // ============ CONNECTOR LINES (matching reference image) ============
  const connectorStyle: React.CSSProperties = {
    position: "relative",
    marginLeft: depth > 0 ? 32 : 0,
    paddingLeft: depth > 0 ? 24 : 0,
  };

  // Vertical + horizontal dashed lines connecting parent to children
  const lineStyle: React.CSSProperties = depth > 0 ? {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: index < totalSiblings - 1 ? 0 : "50%",
    width: 24,
    borderLeft: "2px dashed #ccc",
    borderBottom: "none",
  } : {};

  const horizontalLineStyle: React.CSSProperties = depth > 0 ? {
    position: "absolute",
    left: 0,
    top: "20px",
    width: 24,
    borderTop: "2px dashed #ccc",
  } : {};

  return (
    <div style={connectorStyle}>
      {/* Connector lines */}
      {depth > 0 && <div style={lineStyle} />}
      {depth > 0 && <div style={horizontalLineStyle} />}

      {/* Node card */}
      <div
        ref={nodeRef}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={onDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "6px 12px",
          margin: "8px 0",
          background: isDragged ? "#f0f0f0" : "#fff",
          border: `1.5px solid ${dropPosition === "inside" ? levelColor : "#e0e0e0"}`,
          borderRadius: 8,
          cursor: "grab",
          opacity: isDragged ? 0.4 : 1,
          transition: "all 0.15s ease",
          boxShadow: dropPosition ? `0 0 0 2px ${levelColor}40` : "0 1px 4px rgba(0,0,0,0.06)",
          position: "relative",
        }}
      >
        {/* Drop indicators */}
        {dropPosition === "before" && (
          <div style={{
            position: "absolute", top: -3, left: 0, right: 0,
            height: 3, background: levelColor, borderRadius: 2,
          }} />
        )}
        {dropPosition === "after" && (
          <div style={{
            position: "absolute", bottom: -3, left: 0, right: 0,
            height: 3, background: levelColor, borderRadius: 2,
          }} />
        )}

        {/* Expand/Collapse arrow */}
        {hasChildren && (
          <button
            onClick={(e) => { e.stopPropagation(); onToggle(node.id); }}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              color: "#888",
              padding: "2px 4px",
              borderRadius: 4,
              transition: "transform 0.2s",
              transform: node.isExpanded ? "rotate(90deg)" : "rotate(0deg)",
            }}
            title={node.isExpanded ? "Collapse" : "Expand"}
          >
            ▶
          </button>
        )}

        {/* Level badge (colored circle) */}
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: levelColor,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 700,
            flexShrink: 0,
            boxShadow: `0 2px 6px ${levelColor}40`,
          }}
        >
          {node.level}
        </div>

        {/* Node name (editable) */}
        {isEditing ? (
          <input
            autoFocus
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={handleEditKeyDown}
            style={{
              border: "1px solid #2196F3",
              borderRadius: 4,
              padding: "2px 6px",
              fontSize: 13,
              outline: "none",
              width: 100,
            }}
          />
        ) : (
          <span
            onDoubleClick={handleDoubleClick}
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: "#333",
              cursor: "text",
              userSelect: "none",
            }}
            title="Double-click to edit"
          >
            {node.name}
          </span>
        )}

        {/* Add child button */}
        <button
          onClick={(e) => { e.stopPropagation(); onAddChild(node.id); }}
          style={{
            background: "#f5f5f5",
            border: "1px solid #ddd",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 14,
            color: "#666",
            padding: "1px 6px",
            lineHeight: "18px",
            transition: "all 0.15s",
          }}
          title="Add child node"
        >
          +
        </button>

        {/* Delete button */}
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(node.id); }}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: 12,
            color: "#e53935",
            padding: "2px 4px",
            opacity: 0.6,
            transition: "opacity 0.15s",
          }}
          title="Delete node"
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.6")}
        >
          ✕
        </button>
      </div>

      {/* Loading indicator */}
      {node.isLoading && (
        <div style={{ marginLeft: depth > 0 ? 56 : 56, padding: "8px 0", color: "#999", fontSize: 12 }}>
          <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⏳</span>
          {" "}Loading children...
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Render children recursively */}
      {node.isExpanded && node.children.length > 0 && (
        <div>
          {node.children.map((child, i) => (
            <TreeNodeComponent
              key={child.id}
              node={child}
              depth={depth + 1}
              index={i}
              totalSiblings={node.children.length}
              onToggle={onToggle}
              onAddChild={onAddChild}
              onRemove={onRemove}
              onEdit={onEdit}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onDrop={onDrop}
              draggedNodeId={draggedNodeId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TreeNodeComponent;