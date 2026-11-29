import { Canvas } from "@react-three/fiber";
import { Grid, OrbitControls } from "@react-three/drei";

function SceneObjects() {
  return (
    <>
      <ambientLight intensity={0.7} />

      <directionalLight
        position={[8, 12, 6]}
        intensity={1.5}
        castShadow
      />

      <mesh
        position={[0, 0.5, 0]}
        castShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#4388ff" />
      </mesh>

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

export default function SceneViewport() {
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

        <SceneObjects />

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
