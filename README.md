# 🌳 Tree View & 📋 Kanban Board - React + TypeScript

A complete frontend implementation of two interactive components built with React, TypeScript, and Vite.

## 🚀 Live Demo

**🌐 Primary Deployment (Vercel):** https://tree-kanban.vercel.app/
**🌐 GitHub Pages:** https://abhisheksingh2002.github.io/Tree---Kanban

## 📂 Project Directory Structure

```
Tree-&-Kanban/
├── public/
│   └── index.html
├── src/
│   ├── types/                          # TypeScript type definitions
│   │   └── index.ts                    # TreeNode, KanbanCard, KanbanColumn interfaces
│   │
│   ├── data/                           # Mock data & simulated APIs
│   │   └── mockData.ts                 # Initial tree + kanban data + lazy loading
│   │
│   ├── components/
│   │   ├── TreeView/                   # Tree View Component
│   │   │   ├── TreeView.tsx            # Main <TreeView /> component (state management)
│   │   │   └── TreeNodeComponent.tsx   # Recursive <TreeNodeComponent /> (UI + interactions)
│   │   │
│   │   └── KanbanBoard/               # Kanban Board Component
│   │       ├── KanbanBoard.tsx         # Main <KanbanBoard /> component (Board level)
│   │       ├── Column.tsx              # <Column /> component (Column level)
│   │       └── Card.tsx                # <Card /> component (Card level)
│   │
│   ├── App.tsx                         # Root app with tab navigation
│   └── main.tsx                        # Entry point
│
├── package.json
├── tsconfig.json
├── vite.config.ts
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
  id: string;           // Unique identifier
  name: string;         // Display name
  level: "A" | "B" | "C" | "D";  // Node depth level indicator
  children: TreeNode[]; // Child nodes array
  isExpanded: boolean;  // Whether node is expanded
  isLoaded: boolean;    // Whether children have been fetched (lazy loading)
  isLoading: boolean;   // Whether children are being fetched
}
```

### Key Design Decisions

1. **Recursive rendering**: `TreeNodeComponent` renders itself for each child, creating the tree structure naturally
2. **Immutable state updates**: All tree modifications use pure functions (`updateNode`, `removeNode`, `findNode`) that return new tree arrays
3. **Lazy loading simulation**: `fetchChildNodes()` returns a Promise with an 800ms delay, mimicking a real API call
4. **Circular reference prevention**: Before drag-drop, `isDescendant()` checks if target is inside the dragged node's subtree
5. **Level-based coloring**: A=blue, B=green, C=green, D=amber for visual hierarchy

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
  ├── <Column />          ← Column UI, add card, drop zone
  │     ├── <Card />      ← Card UI, edit, delete, drag source
  │     ├── <Card />
  │     └── ...
  ├── <Column />
  └── <Column />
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

# Deploy to GitHub Pages
npm run deploy
```

## 🚀 Deployment

The project is deployed to multiple platforms:

### Vercel (Primary)
- **Live URL:** https://tree-kanban.vercel.app/
- **Benefits:** Fast CDN, automatic deployments, global edge network
- **Setup:** Connected to GitHub repository for automatic deployments

### GitHub Pages (Backup)
- **Live URL:** https://abhisheksingh2002.github.io/Tree---Kanban
- **Command:** `npm run deploy`
- **Automatic:** Builds and deploys to gh-pages branch

### Other Deployment Options
```bash
# Netlify
npm i -g netlify-cli
npm run build
netlify deploy --prod --dir=dist

# Surge.sh
npm install -g surge
npm run build
surge dist
```

## �� Dependencies

- **React 18.3.1** — UI library
- **TypeScript 5.5.3** — Type safety
- **Vite 5.3.4** — Build tool (fast dev server)
- **gh-pages 6.3.0** — GitHub Pages deployment
- No external drag-and-drop library (uses HTML5 DnD API)
- No external state management library (uses React hooks)