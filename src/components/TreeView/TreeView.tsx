import { useState, useCallback, useRef } from "react";
import { TreeNode } from "../../types";
import { generateId, getLevelByDepth, fetchChildNodes, initialTreeData } from "../../data/mockData";
import TreeNodeComponent from "./TreeNodeComponent";

// ============================================
// TreeView Component
// ============================================
// This is the main reusable <TreeView /> component.
// It manages the entire tree state and provides
// all CRUD operations + drag-and-drop.
// ============================================

export default function TreeView() {
  const [tree, setTree] = useState<TreeNode[]>(initialTreeData);
  const draggedNodeRef = useRef<string | null>(null);

  // Helper: Recursively update a node in the tree
  const updateNode = useCallback(
    (nodes: TreeNode[], nodeId: string, updater: (node: TreeNode) => TreeNode): TreeNode[] => {
      return nodes.map((node) => {
        if (node.id === nodeId) return updater(node);
        if (node.children) {
          return { ...node, children: updateNode(node.children, nodeId, updater) };
        }
        return node;
      });
    },
    []
  );

  // Helper: Remove a node from the tree
  const removeNode = useCallback((nodes: TreeNode[], nodeId: string): TreeNode[] => {
    return nodes
      .filter((node) => node.id !== nodeId)
      .map((node) => ({
        ...node,
        children: node.children ? removeNode(node.children, nodeId) : [],
      }));
  }, []);

  // Helper: Find a node in the tree
  const findNode = useCallback((nodes: TreeNode[], nodeId: string): TreeNode | null => {
    for (const node of nodes) {
      if (node.id === nodeId) return node;
      if (node.children) {
        const found = findNode(node.children, nodeId);
        if (found) return found;
      }
    }
    return null;
  }, []);

  // Helper: Check if targetId is a descendant of sourceId
  const isDescendant = useCallback(
    (nodes: TreeNode[], sourceId: string, targetId: string): boolean => {
      const sourceNode = findNode(nodes, sourceId);
      if (!sourceNode || !sourceNode.children) return false;
      for (const child of sourceNode.children) {
        if (child.id === targetId) return true;
        if (isDescendant([child], child.id, targetId)) return true;
      }
      return false;
    },
    [findNode]
  );

  // Toggle: Expand/Collapse with LAZY LOADING
  const handleToggle = useCallback(
    async (nodeId: string) => {
      const node = findNode(tree, nodeId);
      if (!node) return;

      if (!node.isLoaded) {
        try {
          const children = await fetchChildNodes(nodeId, node.level === 'A' ? 1 : node.level === 'B' ? 2 : node.level === 'C' ? 3 : 4);
          setTree((prevTree) =>
            updateNode(prevTree, nodeId, (n) => ({
              ...n,
              children,
              isLoaded: true,
              isExpanded: true,
            }))
          );
        } catch (error) {
          console.error('Failed to fetch children:', error);
        }
      } else {
        setTree((prevTree) =>
          updateNode(prevTree, nodeId, (n) => ({ ...n, isExpanded: !n.isExpanded }))
        );
      }
    },
    [tree, findNode, updateNode]
  );

  // Add child node
  const handleAddChild = useCallback(
    (parentId: string) => {
      const name = prompt('Enter child node name:');
      if (!name) return;
      
      const newNode: TreeNode = {
        id: generateId(),
        name: name,
        level: getLevelByDepth(findNode(tree, parentId)?.level === 'A' ? 1 : findNode(tree, parentId)?.level === 'B' ? 2 : findNode(tree, parentId)?.level === 'C' ? 3 : 4),
        isLoaded: true,
        isExpanded: false,
        isLoading: false,
        children: [],
      };
      setTree((prevTree) =>
        updateNode(prevTree, parentId, (n) => ({
          ...n,
          children: [...(n.children || []), newNode],
        }))
      );
    },
    [tree, findNode, updateNode]
  );

  // Delete node
  const handleRemove = useCallback(
    (nodeId: string) => {
      setTree((prevTree) => removeNode(prevTree, nodeId));
    },
    [removeNode]
  );

  // Edit node name
  const handleEdit = useCallback(
    (nodeId: string, newName: string) => {
      setTree((prevTree) => updateNode(prevTree, nodeId, (n) => ({ ...n, name: newName })));
    },
    [updateNode]
  );

  // Drag & Drop
  const handleDragStart = useCallback((nodeId: string) => {
    draggedNodeRef.current = nodeId;
  }, []);

  const handleDragEnd = useCallback(() => {
    draggedNodeRef.current = null;
  }, []);

  const handleDrop = useCallback(
    (targetNodeId: string, position: "before" | "inside" | "after") => {
      const sourceId = draggedNodeRef.current;
      if (!sourceId) return;

      if (isDescendant(tree, sourceId, targetNodeId)) {
        alert("Cannot move a node into its own descendant!");
        return;
      }

      const sourceNode = findNode(tree, sourceId);
      if (!sourceNode) return;

      setTree((prevTree) => {
        const treeWithoutSource = removeNode(prevTree, sourceId);
        
        if (position === "inside") {
          return updateNode(treeWithoutSource, targetNodeId, (n) => ({
            ...n,
            children: [...(n.children || []), { ...sourceNode, level: getLevelByDepth(n.level === 'A' ? 1 : n.level === 'B' ? 2 : n.level === 'C' ? 3 : 4 + 1) }],
            isExpanded: true,
            isLoaded: true,
          }));
        }
        
        return treeWithoutSource;
      });
      
      draggedNodeRef.current = null;
    },
    [tree, findNode, removeNode, updateNode, isDescendant]
  );

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
        minHeight: "400px",
      }}
    >
      <div style={{ marginBottom: "20px", paddingBottom: "16px", borderBottom: "2px solid #f1f5f9" }}>
        <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#1e293b" }}>
          🌳 Tree View Component
        </h2>
        <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#94a3b8" }}>
          Click ▶ to expand • Double-click label to edit • Drag to reorder • Use ➕ to add children
        </p>
      </div>

      <div style={{ padding: "8px" }}>
        {tree.length === 0 ? (
          <p style={{ color: "#94a3b8", textAlign: "center", padding: "40px" }}>
            No nodes yet. The tree is empty.
          </p>
        ) : (
          tree.map((node, index) => (
            <TreeNodeComponent
              key={node.id}
              node={node}
              depth={0}
              index={index}
              totalSiblings={tree.length}
              onToggle={handleToggle}
              onAddChild={handleAddChild}
              onRemove={handleRemove}
              onEdit={handleEdit}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDrop={handleDrop}
              draggedNodeId={draggedNodeRef.current}
            />
          ))
        )}
      </div>

      <div style={{ marginTop: "16px", padding: "0 8px" }}>
        <button
          onClick={() => {
            const name = prompt("Enter root node name:");
            if (name?.trim()) {
              setTree((prev) => [
                ...prev,
                {
                  id: generateId(),
                  name: name.trim(),
                  level: "A",
                  isLoaded: true,
                  isExpanded: false,
                  isLoading: false,
                  children: [],
                },
              ]);
            }
          }}
          style={{
            padding: "10px 20px",
            background: "linear-gradient(135deg, #3b82f6, #2563eb)",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          + Add Root Node
        </button>
      </div>
    </div>
  );
}