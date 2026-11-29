
import { useState } from "react";
import SceneViewport from "./editor/SceneViewport";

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

          <SceneViewport />

          <section className="bottom-panel">
            <div>
              <h3>Scene Hierarchy</h3>
              <p>Scene</p>
              <p>└ Cube</p>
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
