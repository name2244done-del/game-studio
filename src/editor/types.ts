export type SceneObjectType = "cube" | "sphere" | "cylinder";

export type Vector3Tuple = [number, number, number];

export interface SceneObject {
  id: string;
  name: string;
  type: SceneObjectType;
  position: Vector3Tuple;
  rotation: Vector3Tuple;
  scale: Vector3Tuple;
  color: string;
}

export interface SceneState {
  objects: SceneObject[];
  selectedObjectId: string | null;
}
