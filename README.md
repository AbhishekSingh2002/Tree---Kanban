# Frontend Developer Test - React + TypeScript

## 📂 Project Directory Structure

```
frontend-test/
├── public/
│   └── index.html
├── src/
│   ├── types/                          # TypeScript type definitions
│   │   ├── tree.ts                     # TreeNode interface
│   │   └── kanban.ts                   # KanbanCard, KanbanColumn interfaces
│   │
│   ├── data/                           # Mock data & simulated APIs
│   │   ├── treeData.ts                 # Initial tree + fetchChildren() lazy loader
│   │   └── kanbanData.ts              # Initial columns + cards
│   │
│   ├── components/
│   │   ├── TreeView/                   # Question 1: Tree View Component
│   │   │   ├── TreeView.tsx            # Main <TreeView /> component (state management)
│   │   │   └── TreeNodeItem.tsx        # Recursive <TreeNodeItem /> (UI + interactions)
│   │   │
│   │   └── KanbanBoard/               # Question 2: Kanban Board Component
│   │       ├── KanbanBoard.tsx         # Main <KanbanBoard /> component (Board level)
│   │       ├── KanbanColumn.tsx        # <KanbanColumn /> component (Column level)
│   │       └── KanbanCardItem.tsx      # <KanbanCardItem /> component (Card level)
│   │
│   ├── App.tsx                         # Root app with tab navigation
│   └── main.tsx                        # Entry point
│
├── package.json
├── tsconfig.json
└── README.md
```

## 🌳 Question 1: Tree View Component

### Features Implemented

| Feature | Status | How It Works |
|---------|--------|-------------|
| **Expand/Collapse** | ✅ | Click ▶ arrow to toggle. Icon rotates on expand. |
| **Add New Node** | ✅ | Click ➕ button → inline input field appears → type name → press Enter or click Add |
| **Remove Node** | ✅ | Click 🗑️ → confirmation dialog → deletes node + entire subtree |
| **Drag & Drop** | ✅ | HTML5 Drag and Drop API. Drag nodes to reorder or move across parents. Prevents circular references. |
| **Lazy Loading** | ✅ | First expand triggers `fetchChildren()` which simulates 500-1000ms API call with loading spinner (⏳) |
| **Edit Node Name** | ✅ | Double-click label OR click ✏️ → inline input → Enter to save, Escape to cancel |
| **Add Root Node** | ✅ | Button at bottom to add new root-level nodes |

### Data Model

```typescript
interface TreeNode {
  id: string;        // Unique identifier
  label: string;     // Display name
  level: number;     // Depth level (determines color: A=blue, B=green, C=light green, D=yellow)
  children?: TreeNode[];
  isLoaded: boolean; // Whether children have been fetched (lazy loading)
  isExpanded: boolean; // Current expand/collapse state
}
```

### Key Design Decisions

1. **Recursive rendering**: `TreeNodeItem` renders itself for each child, creating the tree structure naturally
2. **Immutable state updates**: All tree modifications use pure functions (`updateNode`, `removeNode`, `findNode`) that return new tree arrays
3. **Lazy loading simulation**: `fetchChildren()` returns a Promise with a random delay (500-1000ms), mimicking a real API
4. **Circular reference prevention**: Before drag-drop, `isDescendant()` checks if target is inside the dragged node's subtree

---

## 📋 Question 2: Kanban Board Component

### Features Implemented

| Feature | Status | How It Works |
|---------|--------|-------------|
| **Add Cards** | ✅ | Click "+ Add Card" or "+" in header → inline input → Enter or click Add |
| **Delete Cards** | ✅ | Click 🗑️ on card → confirmation → card removed |
| **Move Cards (Drag & Drop)** | ✅ | HTML5 DnD. Drag card from one column → drop on another column. Visual feedback with dashed border. |
| **Editable Card Title** | ✅ | Double-click card text → inline input → Enter to save, Escape to cancel |
| **Responsive Layout** | ✅ | `flex-wrap: wrap` — columns stack vertically on small screens |
| **Card Count Badge** | ✅ | Each column header shows live card count |

### Component Hierarchy

```
<KanbanBoard />           ← State management, drag-drop coordination
  ├── <KanbanColumn />    ← Column UI, add card, drop zone
  │     ├── <KanbanCardItem />  ← Card UI, edit, delete, drag source
  │     ├── <KanbanCardItem />
  │     └── ...
  ├── <KanbanColumn />
  └── <KanbanColumn />
```

### Data Model

```typescript
interface KanbanCard {
  id: string;
  title: string;
}

interface KanbanColumn {
  id: string;        // "todo" | "inProgress" | "done"
  title: string;     // Display name
  color: string;     // Header color (blue, amber, green)
  cards: KanbanCard[];
}
```

---

## 🛠️ Technical Details

### State Management
- **React `useState`** for all component state (no external libraries needed for this scale)
- **`useCallback`** to memoize event handlers and prevent unnecessary re-renders
- **`useRef`** for drag-drop tracking (doesn't trigger re-renders)

### Drag and Drop
- **HTML5 Drag and Drop API** (native, no external library)
- Visual feedback: dragged element becomes semi-transparent, drop targets show dashed blue border
- Tree: prevents dropping a parent into its own child (circular reference check)

### Performance Considerations
- Lazy loading in TreeView prevents loading the entire tree upfront
- `useCallback` prevents unnecessary child re-renders
- Minimal DOM updates through React's virtual DOM diffing

### Styling
- Inline CSS (no external CSS library for simplicity)
- Nunito font family for a clean, modern look
- Color-coded levels in tree (A=blue, B=green, C=light-green, D=yellow-green)
- Color-coded columns in Kanban (Todo=blue, In Progress=amber, Done=green)

---

## 🚀 How to Run

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## 📦 Dependencies

- **React 18** — UI library
- **TypeScript** — Type safety
- **Vite** — Build tool (fast dev server)
- No external drag-and-drop library (uses HTML5 DnD API)
- No external state management library (uses React hooks)