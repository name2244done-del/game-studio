
import { Canvas } from "@react-three/fiber";
import { Grid, OrbitControls } from "@react-three/drei";
import type { SceneObject } from "./types";

interface SceneViewportProps {
  objects?: SceneObject[];
  selectedObjectId?: string | null;
  onSelectObject?: (id: string) => void;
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
  onSelect
}: {
  object: SceneObject;
  selected: boolean;
  onSelect?: (id: string) => void;
}) {
  return (
    <mesh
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
}

function SceneObjects({
  objects,
  selectedObjectId,
  onSelectObject
}: Required<Pick<SceneViewportProps, "objects">> &
  Pick<SceneViewportProps, "selectedObjectId" | "onSelectObject">) {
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
  onSelectObject
}: SceneViewportProps) {
  return (
    <div className="scene-viewport">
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
