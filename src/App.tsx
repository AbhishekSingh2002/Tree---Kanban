import { useState } from "react";
import TreeView from "./components/TreeView/TreeView";
import KanbanBoard from "./components/KanbanBoard/KanbanBoard";

type Tab = "tree" | "kanban";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("tree");

  return (
    <div style={{ minHeight: "100vh", background: "#f0f2f5", fontFamily: "'Nunito', sans-serif" }}>
      {/* Navigation Header */}
      <header
        style={{
          background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
          padding: "16px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#fff", letterSpacing: "-0.5px" }}>
          ⚡ Frontend Developer Test
        </h1>
        <nav style={{ display: "flex", gap: "8px" }}>
          {(["tree", "kanban"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: "10px 24px",
                border: "none",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.25s ease",
                fontFamily: "inherit",
                background:
                  activeTab === tab
                    ? "linear-gradient(135deg, #e94560, #c23152)"
                    : "rgba(255,255,255,0.08)",
                color: activeTab === tab ? "#fff" : "rgba(255,255,255,0.7)",
              }}
            >
              {tab === "tree" ? "🌳 Tree View" : "📋 Kanban Board"}
            </button>
          ))}
        </nav>
      </header>

      <main style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
        {activeTab === "tree" ? <TreeView /> : <KanbanBoard />}
      </main>
    </div>
  );
}