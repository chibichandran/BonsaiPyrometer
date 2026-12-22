import type { Rect, Vector2 } from '@/environment/EnvironmentTypes';

export type ObjectCategory =
  | 'filament'
  | 'pyrometer'
  | 'kiln'
  | 'supply'
  | 'chute'
  | 'bonsai';

export type InteractionShape =
  | { kind: 'rect'; rect: Rect }
  | { kind: 'circle'; x: number; y: number; radius: number };

export interface InteractableObject {
  id: string;
  displayName: string;
  category: ObjectCategory;
  position: Vector2;
  shape: InteractionShape;
  highlightRect: Rect;
  priority: number;
  hoverable: boolean;
  selectable: boolean;
}

export type InteractionPhase =
  | 'IDLE'
  | 'HOVERING'
  | 'SELECTED'
  | 'INSPECTING';

export interface InspectionProperty {
  label: string;
  value: string;
}

export interface InspectionInfo {
  id: string;
  title: string;
  category: ObjectCategory;
  icon: string;
  properties: InspectionProperty[];
}
