
import { useState } from "react";
import SceneViewport from "./editor/SceneViewport";
import type { SceneObject, SceneObjectType } from "./editor/types";

const initialObjects: SceneObject[] = [
  {
    id: "cube-1",
    name: "Cube",
    type: "cube",
    position: [0, 0.5, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: "#4388ff"
  }
];

function App() {
  const [activeTab, setActiveTab] = useState("World");
  const [objects, setObjects] = useState<SceneObject[]>(initialObjects);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>("cube-1");

  const tabs = [
    "World",
    "Terrain",
    "Assets",
    "Characters",
    "Vehicles",
    "Logic",
    "UI"
  ];

  const addObject = (type: SceneObjectType) => {
    const count = objects.filter((object) => object.type === type).length + 1;
    const name = `${type.charAt(0).toUpperCase()}${type.slice(1)} ${count}`;
    const id = `${type}-${Date.now()}`;

    const newObject: SceneObject = {
      id,
      name,
      type,
      position: [objects.length * 1.5, 0.5, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: type === "cube" ? "#4388ff" :
        type === "sphere" ? "#36c99a" : "#f0a43c"
    };

    setObjects((previous) => [...previous, newObject]);
    setSelectedObjectId(id);
  };

  const selectedObject = objects.find(
    (object) => object.id === selectedObjectId
  );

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

          <section className="object-toolbar">
            <span className="toolbar-label">ADD OBJECT</span>

            <button onClick={() => addObject("cube")}>
              + Cube
            </button>

            <button onClick={() => addObject("sphere")}>
              + Sphere
            </button>

            <button onClick={() => addObject("cylinder")}>
              + Cylinder
            </button>
          </section>

          <SceneViewport
            objects={objects}
            selectedObjectId={selectedObjectId}
            onSelectObject={setSelectedObjectId}
          />

          <section className="bottom-panel">
            <div className="hierarchy-panel">
              <h3>Scene Hierarchy</h3>
              <p className="hierarchy-root">Scene ({objects.length} objects)</p>

              {objects.map((object) => (
                <button
                  key={object.id}
                  className={`hierarchy-item ${
                    selectedObjectId === object.id ? "selected" : ""
                  }`}
                  onClick={() => setSelectedObjectId(object.id)}
                >
                  <span>
                    {object.type === "cube" ? "◼" :
                      object.type === "sphere" ? "●" : "▰"}
                  </span>
                  {object.name}
                </button>
              ))}
            </div>

            <div className="inspector-panel">
              <h3>Inspector</h3>

              {selectedObject ? (
                <>
                  <p><strong>Name:</strong> {selectedObject.name}</p>
                  <p><strong>Type:</strong> {selectedObject.type}</p>
                  <p>
                    <strong>Position:</strong>{" "}
                    {selectedObject.position.join(", ")}
                  </p>
                  <p>
                    <strong>Rotation:</strong>{" "}
                    {selectedObject.rotation.join(", ")}
                  </p>
                  <p>
                    <strong>Scale:</strong>{" "}
                    {selectedObject.scale.join(", ")}
                  </p>
                </>
              ) : (
                <p>Select an object to inspect its properties.</p>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
