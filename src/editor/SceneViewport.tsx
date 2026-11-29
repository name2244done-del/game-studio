
import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { Grid, OrbitControls, TransformControls } from "@react-three/drei";
import type { Mesh } from "three";
import type { SceneObject, Vector3Tuple } from "./types";

type TransformMode = "translate" | "rotate" | "scale";

type ObjectTransform = Pick<
  SceneObject,
  "position" | "rotation" | "scale"
>;

interface SceneViewportProps {
  objects?: SceneObject[];
  selectedObjectId?: string | null;
  onSelectObject?: (id: string) => void;
  onTransformChange?: (id: string, transform: ObjectTransform) => void;
    transformMode?: TransformMode;
  onTransformModeChange?: (mode: TransformMode) => void;
}

const defaultObjects: SceneObject[] = [
  {
    id: "default-cube",
    name: "Cube",
    type: "cube",
    position: [0, 0.5, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: "#4388ff"
  }
];

function SceneObjectMesh({
  object,
  selected,
  onSelect,
  transformMode,
  onTransformChange
}: {
  object: SceneObject;
  selected: boolean;
  onSelect?: (id: string) => void;
  transformMode: TransformMode;
  onTransformChange?: (id: string, transform: ObjectTransform) => void;
}) {
  const meshRef = useRef<Mesh>(null);

  const mesh = (
    <mesh
      ref={meshRef}
      position={object.position}
      rotation={object.rotation}
      scale={object.scale}
      castShadow
      receiveShadow
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.(object.id);
      }}
    >
      {object.type === "cube" && (
        <boxGeometry args={[1, 1, 1]} />
      )}

      {object.type === "sphere" && (
        <sphereGeometry args={[0.5, 32, 32]} />
      )}

      {object.type === "cylinder" && (
        <cylinderGeometry args={[0.5, 0.5, 1, 32]} />
      )}

      <meshStandardMaterial
        color={object.color}
        emissive={selected ? object.color : "#000000"}
        emissiveIntensity={selected ? 0.18 : 0}
      />
    </mesh>
  );

  if (!selected) return mesh;

  return (
    <TransformControls
      mode={transformMode}
      onMouseUp={() => {
        const current = meshRef.current;
        if (!current) return;

        onTransformChange?.(object.id, {
          position: current.position.toArray() as Vector3Tuple,
          rotation: current.rotation.toArray().slice(0, 3) as Vector3Tuple,
          scale: current.scale.toArray() as Vector3Tuple
        });
      }}
    >
      {mesh}
    </TransformControls>
  );
}

function SceneObjects({
  objects,
  selectedObjectId,
  onSelectObject,
  transformMode,
  onTransformChange
}: {
  objects: SceneObject[];
  selectedObjectId: string | null;
  onSelectObject?: (id: string) => void;
  transformMode: TransformMode;
  onTransformChange?: (id: string, transform: ObjectTransform) => void;
}) {
  return (
    <>
      <ambientLight intensity={0.7} />

      <directionalLight
        position={[8, 12, 6]}
        intensity={1.5}
        castShadow
      />

      {objects.map((object) => (
        <SceneObjectMesh
          key={object.id}
          object={object}
          selected={selectedObjectId === object.id}
          onSelect={onSelectObject}
          transformMode={transformMode}
          onTransformChange={onTransformChange}
        />
      ))}

      <Grid
        infiniteGrid
        cellSize={1}
        sectionSize={10}
        fadeDistance={80}
        fadeStrength={1}
        cellColor="#35445c"
        sectionColor="#6683ad"
      />

      <axesHelper args={[3]} />
    </>
  );
}

export default function SceneViewport({
  objects = defaultObjects,
  selectedObjectId = null,
  onSelectObject,
  onTransformChange
}: SceneViewportProps) {
  const [transformMode, setTransformMode] =
    useState<TransformMode>("translate");

  return (
    <div className="scene-viewport">
      <div className="gizmo-toolbar">
        <span>TRANSFORM</span>

        <button
          className={transformMode === "translate" ? "active" : ""}
          onClick={() => setTransformMode("translate")}
        >
          Move
        </button>

        <button
          className={transformMode === "rotate" ? "active" : ""}
          onClick={() => setTransformMode("rotate")}
        >
          Rotate
        </button>

        <button
          className={transformMode === "scale" ? "active" : ""}
          onClick={() => setTransformMode("scale")}
        >
          Scale
        </button>
      </div>

      <Canvas
        shadows
        camera={{
          position: [8, 7, 8],
          fov: 50,
          near: 0.1,
          far: 1000
        }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: false
        }}
      >
        <color attach="background" args={["#0b1423"]} />

        <SceneObjects
          objects={objects}
          selectedObjectId={selectedObjectId}
          onSelectObject={onSelectObject}
          transformMode={transformMode}
          onTransformChange={onTransformChange}
        />

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={2}
          maxDistance={100}
          maxPolarAngle={Math.PI / 2 - 0.02}
        />
      </Canvas>

      <div className="viewport-label">
        PERSPECTIVE · 3D
      </div>
    </div>
  );
}
