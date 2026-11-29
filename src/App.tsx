
import { useState } from "react";

function App() {
  const [activeTab, setActiveTab] = useState("World");

  const tabs = [
    "World",
    "Terrain",
    "Assets",
    "Characters",
    "Vehicles",
    "Logic",
    "UI"
  ];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">G</span>
          <span>Game Studio</span>
        </div>

        <div className="topbar-actions">
          <span className="project-name">Untitled Project</span>
          <button className="save-button">Save Project</button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <h3>EDITOR</h3>

          {tabs.map((tab) => (
            <button
              key={tab}
              className={`sidebar-item ${
                activeTab === tab ? "active" : ""
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </aside>

        <main className="main-content">
          <div className="editor-heading">
            <div>
              <h1>{activeTab} Editor</h1>
              <p>Build your world. Create your game.</p>
            </div>

            <span className="status">Development Mode</span>
          </div>

          <section className="viewport">
            <div className="viewport-content">
              <div className="viewport-icon">◇</div>
              <h2>3D Viewport</h2>
              <p>Your game world will appear here.</p>
              <span>3D Engine — Initializing Soon</span>
            </div>

            <div className="viewport-label">PERSPECTIVE</div>
          </section>

          <section className="bottom-panel">
            <div>
              <h3>Scene Hierarchy</h3>
              <p>No objects in the scene yet.</p>
            </div>

            <div>
              <h3>Inspector</h3>
              <p>Select an object to inspect its properties.</p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
