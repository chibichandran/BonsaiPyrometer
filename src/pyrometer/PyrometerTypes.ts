import type { Vector2 } from '@/environment/EnvironmentTypes';

export type PyrometerState =
  | 'AT_HOME'
  | 'IDLE'
  | 'MOVING'
  | 'APPROACHING'
  | 'IN_RANGE'
  | 'DOCKING'
  | 'DOCKED'
  | 'RETURNING'
  | 'BLOCKED';

export type RangeStatus =
  | 'OUT_OF_RANGE'
  | 'APPROACHING'
  | 'IN_RANGE'
  | 'DOCKABLE'
  | 'DOCKED';

export interface DockingAnchor {
  objectId: string;
  label: string;
  position: Vector2;
  dockable: boolean;
  previewText: string;
}

export interface PyrometerHudStatus {
  state: PyrometerState;
  rangeStatus: RangeStatus;
  targetName: string;
  distancePx: number | null;
  precisionMode: boolean;
  dockedId: string | null;
  hint: string;
}
