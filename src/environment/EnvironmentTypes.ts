export interface Vector2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type RenderLayer =
  | 'sky'
  | 'mountains'
  | 'garden'
  | 'terraces'
  | 'equipment'
  | 'foreground'
  | 'hud';

export interface EnvironmentObject {
  id: string;
  position: Vector2;
  visualBounds: Rect;
  interactionBounds: Rect;
  layer: RenderLayer;
}

export interface KilnDefinition extends EnvironmentObject {
  name: string;
  side: 'left' | 'right';
  previewTemperature: number;
  gaugePosition: Vector2;
  coreDisplayPosition: Vector2;
  chimneyPosition: Vector2;
  filamentAnchors: Vector2[];
}

export interface BonsaiDefinition extends EnvironmentObject {
  name: string;
  species: 'pine' | 'maple';
  side: 'left' | 'right';
  branchAnchors: Vector2[];
}

export type FilamentColor = 'red' | 'blue' | 'yellow';
export type FilamentSymbol = 'flame' | 'snowflake' | 'stabilize';

export interface FilamentNodeDefinition extends EnvironmentObject {
  color: FilamentColor;
  symbol: FilamentSymbol;
  radius: number;
  kilnId: string;
  connectionAnchor: Vector2;
  initiallyAvailable: boolean;
}

export interface PyrometerDefinition extends EnvironmentObject {
  dialRadius: number;
  previewTemperature: number;
  socketPositions: Vector2[];
}

export interface SupplyDefinition extends EnvironmentObject {
  capacity: number;
  initialCount: number;
  deliveryAnchors: Vector2[];
}

export interface ChuteDefinition extends EnvironmentObject {
  label: 'A' | 'B';
  side: 'left' | 'right';
  initialCount: number;
  deliveryPoint: Vector2;
  outputPosition: Vector2;
}

export interface PruningZoneDefinition {
  id: string;
  treeId: string;
  bounds: Rect;
  growthAnchors: Vector2[];
  obstructionTargets: string[];
}

export interface LevelEnvironmentDefinition {
  levelId: string;
  title: string;
  kilns: KilnDefinition[];
  bonsais: BonsaiDefinition[];
  filamentNodes: FilamentNodeDefinition[];
  pyrometer: PyrometerDefinition;
  supply: SupplyDefinition;
  chutes: ChuteDefinition[];
  pruningZones: PruningZoneDefinition[];
}
