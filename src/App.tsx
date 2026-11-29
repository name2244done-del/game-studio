import { useCallback, useEffect, useState } from "react";
import SceneViewport from "./editor/SceneViewport";
import type { SceneObject, SceneObjectType, Vector3Tuple } from "./editor/types";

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

type TransformField = "position" | "rotation" | "scale";
type TransformMode = "translate" | "rotate" | "scale";

function App() {
  const [activeTab, setActiveTab] = useState("World");
  const [objects, setObjects] = useState<SceneObject[]>(initialObjects);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>("cube-1");
  const [past, setPast] = useState<SceneObject[][]>([]);
  const [future, setFuture] = useState<SceneObject[][]>([]);
  const [transformMode, setTransformMode] =
    useState<TransformMode>("translate");

  const tabs = [
    "World", "Terrain", "Assets", "Characters",
    "Vehicles", "Logic", "UI"
  ];

  const commitObjects = (next: SceneObject[]) => {
    setPast((previous) => [...previous, objects].slice(-50));
    setFuture([]);
    setObjects(next);
  };

  const addObject = (type: SceneObjectType) => {
    const count = objects.filter((object) => object.type === type).length + 1;
    const name = `${type.charAt(0).toUpperCase()}${type.slice(1)} ${count}`;
    const id = `${type}-${Date.now()}-${objects.length}`;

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

    commitObjects([...objects, newObject]);
    setSelectedObjectId(id);
  };

  const selectedObject = objects.find(
    (object) => object.id === selectedObjectId
  );

  const updateSelected = (changes: Partial<SceneObject>) => {
    if (!selectedObject) return;

    commitObjects(
      objects.map((object) =>
        object.id === selectedObject.id
          ? { ...object, ...changes }
          : object
      )
    );
  };

  const updateTransform = (
    field: TransformField,
    axis: number,
    value: number
  ) => {
    if (!selectedObject) return;

    const vector = [...selectedObject[field]] as Vector3Tuple;
    vector[axis] = value;

    updateSelected({ [field]: vector });
  };

  const handleViewportTransform = (
    id: string,
    transform: Pick<SceneObject, "position" | "rotation" | "scale">
  ) => {
    const next = objects.map((object) =>
      object.id === id ? { ...object, ...transform } : object
    );

    commitObjects(next);
  };

  const renameObject = (name: string) => {
    updateSelected({ name });
  };

  const duplicateObject = () => {
    if (!selectedObject) return;

    const copy: SceneObject = {
      ...selectedObject,
      id: `${selectedObject.type}-${Date.now()}-${objects.length}`,
      name: `${selectedObject.name} Copy`,
      position: [
        selectedObject.position[0] + 1.5,
        selectedObject.position[1],
        selectedObject.position[2]
      ],
      rotation: [...selectedObject.rotation],
      scale: [...selectedObject.scale]
    };

    commitObjects([...objects, copy]);
    setSelectedObjectId(copy.id);
  };

  const deleteObject = useCallback(() => {
    if (!selectedObject) return;

    const next = objects.filter(
      (object) => object.id !== selectedObject.id
    );

    commitObjects(next);
    setSelectedObjectId(next.length ? next[next.length - 1].id : null);
  }, [selectedObject, objects]);

  const undo = useCallback(() => {
    if (!past.length) return;

    const previous = past[past.length - 1];

    setPast(past.slice(0, -1));
    setFuture((current) => [...current, objects]);
    setObjects(previous);

    if (
      selectedObjectId &&
      !previous.some((item) => item.id === selectedObjectId)
    ) {
      setSelectedObjectId(previous.length ? previous[previous.length - 1].id : null);
    }
  }, [past, objects, selectedObjectId]);

  const redo = useCallback(() => {
    if (!future.length) return;

    const next = future[future.length - 1];

    setFuture(future.slice(0, -1));
    setPast((current) => [...current, objects]);
    setObjects(next);

    if (
      selectedObjectId &&
      !next.some((item) => item.id === selectedObjectId)
    ) {
      setSelectedObjectId(next.length ? next[next.length - 1].id : null);
    }
  }, [future, objects, selectedObjectId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;

      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      const modifier = event.ctrlKey || event.metaKey;

      if (modifier && key === "z") {
        event.preventDefault();
        undo();
        return;
      }

      if (modifier && key === "y") {
        event.preventDefault();
        redo();
        return;
      }

      if (modifier) return;

      if (key === "w") {
        setTransformMode("translate");
      } else if (key === "e") {
        setTransformMode("rotate");
      } else if (key === "r") {
        setTransformMode("scale");
      } else if (key === "delete") {
        event.preventDefault();
        deleteObject();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [undo, redo, deleteObject]);

  const renderTransform = (field: TransformField, label: string) => (
    <div className="transform-section">
      <h4>{label}</h4>
      <div className="transform-inputs">
        {(["X", "Y", "Z"] as const).map((axis, index) => (
          <label key={axis} className="transform-axis">
            <span>{axis}</span>
            <input
              type="number"
              step="0.1"
              value={selectedObject?.[field][index] ?? 0}
              onChange={(event) =>
                updateTransform(field, index, Number(event.target.value))
              }
            />
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">G</span>
          <span>Game Studio</span>
        </div>

        <div className="topbar-actions">
          <button onClick={undo} disabled={!past.length}>Undo</button>
          <button onClick={redo} disabled={!future.length}>Redo</button>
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
              className={`sidebar-item ${activeTab === tab ? "active" : ""}`}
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
            <button onClick={() => addObject("cube")}>+ Cube</button>
            <button onClick={() => addObject("sphere")}>+ Sphere</button>
            <button onClick={() => addObject("cylinder")}>+ Cylinder</button>
          </section>

          <SceneViewport
            objects={objects}
            selectedObjectId={selectedObjectId}
            onSelectObject={setSelectedObjectId}
            onTransformChange={handleViewportTransform}
            transformMode={transformMode}
            onTransformModeChange={setTransformMode}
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
                  <label className="inspector-name">
                    Object Name
                    <input
                      type="text"
                      value={selectedObject.name}
                      onChange={(event) => renameObject(event.target.value)}
                    />
                  </label>

                  <p><strong>Type:</strong> {selectedObject.type}</p>

                  {renderTransform("position", "Position")}
                  {renderTransform("rotation", "Rotation (Radians)")}
                  {renderTransform("scale", "Scale")}

                  <div className="object-actions">
                    <button onClick={duplicateObject}>Duplicate</button>
                    <button className="delete-object" onClick={deleteObject}>
                      Delete
                    </button>
                  </div>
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
