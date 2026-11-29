
import React, { useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  Grid,
  OrbitControls,
  TransformControls
} from "@react-three/drei";
import type { Mesh, Vector3 } from "three";
import type { SceneObject, Vector3Tuple } from "./types";

type TransformMode = "translate" | "rotate" | "scale";

type ObjectTransform = Pick<
  SceneObject,
  "position" | "rotation" | "scale"
>;

type CameraCommandType =
  | "focus"
  | "reset"
  | "zoom-in"
  | "zoom-out"
  | "front"
  | "back"
  | "left"
  | "right"
  | "top"
  | "bottom";

interface CameraCommand {
  id: number;
  type: CameraCommandType;
}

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

const toolbarButtonStyle: React.CSSProperties = {
  padding: "8px 10px",
  border: "1px solid #34517b",
  borderRadius: "7px",
  color: "#dce8ff",
  background: "#1a2b45",
  fontSize: "11px",
  fontWeight: 600,
  whiteSpace: "nowrap"
};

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
      name={object.id}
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

function CameraController({
  command,
  selectedObjectId
}: {
  command: CameraCommand | null;
  selectedObjectId: string | null;
}) {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const controls = useThree((state) => state.controls) as unknown as
  | { target: Vector3; update: () => void }
  | undefined;

  useEffect(() => {
    if (!command || !controls) return;

    const target = controls.target;

    if (command.type === "focus") {
      const selected = selectedObjectId
        ? scene.getObjectByName(selectedObjectId)
        : null;

      if (selected) {
        selected.getWorldPosition(target);
      } else {
        target.set(0, 0, 0);
      }

      camera.position.set(
        target.x + 8,
        target.y + 7,
        target.z + 8
      );
    }

    if (command.type === "reset") {
      target.set(0, 0, 0);
      camera.position.set(8, 7, 8);
      camera.up.set(0, 1, 0);
    }

    if (
      command.type === "zoom-in" ||
      command.type === "zoom-out"
    ) {
      const direction = camera.position.clone().sub(target);
      const distance = direction.length();

      const nextDistance = command.type === "zoom-in"
        ? Math.max(2, distance * 0.8)
        : Math.min(100, distance * 1.25);

      direction.normalize().multiplyScalar(nextDistance);
      camera.position.copy(target).add(direction);
    }

    const viewDistance = 12;

    if (command.type === "front") {
      camera.up.set(0, 1, 0);
      camera.position.set(target.x, target.y, target.z + viewDistance);
    }

    if (command.type === "back") {
      camera.up.set(0, 1, 0);
      camera.position.set(target.x, target.y, target.z - viewDistance);
    }

    if (command.type === "left") {
      camera.up.set(0, 1, 0);
      camera.position.set(target.x - viewDistance, target.y, target.z);
    }

    if (command.type === "right") {
      camera.up.set(0, 1, 0);
      camera.position.set(target.x + viewDistance, target.y, target.z);
    }

    if (command.type === "top") {
      camera.up.set(0, 0, -1);
      camera.position.set(target.x, target.y + viewDistance, target.z);
    }

    if (command.type === "bottom") {
      camera.up.set(0, 0, 1);
      camera.position.set(target.x, target.y - viewDistance, target.z);
    }

    camera.lookAt(target);
    camera.updateProjectionMatrix();
    controls.update();
  }, [command, selectedObjectId, camera, scene, controls]);

  return null;
}

export default function SceneViewport({
  objects = defaultObjects,
  selectedObjectId = null,
  onSelectObject,
  onTransformChange,
  transformMode = "translate",
  onTransformModeChange
}: SceneViewportProps) {
  const [cameraCommand, setCameraCommand] =
    React.useState<CameraCommand | null>(null);

  const commandCounter = useRef(0);

  const runCameraCommand = (type: CameraCommandType) => {
    commandCounter.current += 1;

    setCameraCommand({
      id: commandCounter.current,
      type
    });
  };

  const toolButton = (
    label: string,
    type: CameraCommandType
  ) => (
    <button
      key={type}
      style={toolbarButtonStyle}
      onClick={() => runCameraCommand(type)}
    >
      {label}
    </button>
  );

  return (
    <div className="scene-viewport">
      <div
        style={{
          position: "absolute",
          zIndex: 5,
          top: 10,
          left: 10,
          right: 10,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          pointerEvents: "none"
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            pointerEvents: "auto"
          }}
        >
          <button
            style={{
              ...toolbarButtonStyle,
              background: transformMode === "translate" ? "#28569b" : "#1a2b45"
            }}
            onClick={() => onTransformModeChange?.("translate")}
          >
            Move (W)
          </button>

          <button
            style={{
              ...toolbarButtonStyle,
              background: transformMode === "rotate" ? "#28569b" : "#1a2b45"
            }}
            onClick={() => onTransformModeChange?.("rotate")}
          >
            Rotate (E)
          </button>

          <button
            style={{
              ...toolbarButtonStyle,
              background: transformMode === "scale" ? "#28569b" : "#1a2b45"
            }}
            onClick={() => onTransformModeChange?.("scale")}
          >
            Scale (R)
          </button>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            pointerEvents: "auto"
          }}
        >
          {toolButton("Focus", "focus")}
          {toolButton("Reset", "reset")}
          {toolButton("＋", "zoom-in")}
          {toolButton("－", "zoom-out")}
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            pointerEvents: "auto"
          }}
        >
          {toolButton("Front", "front")}
          {toolButton("Back", "back")}
          {toolButton("Left", "left")}
          {toolButton("Right", "right")}
          {toolButton("Top", "top")}
          {toolButton("Bottom", "bottom")}
        </div>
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

        <CameraController
          command={cameraCommand}
          selectedObjectId={selectedObjectId}
        />
      </Canvas>

      <div className="viewport-label">
        PERSPECTIVE · 3D
      </div>
    </div>
  );
}
