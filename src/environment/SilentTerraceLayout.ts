import { CANVAS_HEIGHT, CANVAS_WIDTH } from '@/config/constants';
import { LEVEL1_PREVIEW_HUD } from '@/config/level1Config';
import type { LevelEnvironmentDefinition } from './EnvironmentTypes';

export const SILENT_TERRACE_LAYOUT: LevelEnvironmentDefinition = {
  levelId: 'level-1',
  title: 'The Silent Terrace',
  kilns: [
    {
      id: 'kiln-a',
      name: 'Kiln A',
      side: 'left',
      position: { x: 265, y: 445 },
      visualBounds: { x: 185, y: 355, width: 160, height: 150 },
      interactionBounds: { x: 175, y: 345, width: 180, height: 165 },
      layer: 'equipment',
      previewTemperature: LEVEL1_PREVIEW_HUD.kilnATemp,
      gaugePosition: { x: 265, y: 392 },
      coreDisplayPosition: { x: 265, y: 452 },
      chimneyPosition: { x: 315, y: 342 },
      filamentAnchors: [
        { x: 365, y: 340 },
        { x: 385, y: 395 },
        { x: 365, y: 450 },
      ],
    },
    {
      id: 'kiln-b',
      name: 'Kiln B',
      side: 'right',
      position: { x: 1015, y: 445 },
      visualBounds: { x: 935, y: 355, width: 160, height: 150 },
      interactionBounds: { x: 925, y: 345, width: 180, height: 165 },
      layer: 'equipment',
      previewTemperature: LEVEL1_PREVIEW_HUD.kilnBTemp,
      gaugePosition: { x: 1015, y: 392 },
      coreDisplayPosition: { x: 1015, y: 452 },
      chimneyPosition: { x: 965, y: 342 },
      filamentAnchors: [
        { x: 915, y: 340 },
        { x: 895, y: 395 },
        { x: 915, y: 450 },
      ],
    },
  ],
  bonsais: [
    {
      id: 'bonsai-left',
      name: 'The Morning Pine',
      species: 'pine',
      side: 'left',
      position: { x: 235, y: 290 },
      visualBounds: { x: 135, y: 170, width: 200, height: 155 },
      interactionBounds: { x: 145, y: 180, width: 180, height: 140 },
      layer: 'equipment',
      branchAnchors: [
        { x: 195, y: 245 },
        { x: 275, y: 255 },
      ],
    },
    {
      id: 'bonsai-right',
      name: 'The Crimson Maple',
      species: 'maple',
      side: 'right',
      position: { x: 1045, y: 290 },
      visualBounds: { x: 945, y: 170, width: 200, height: 155 },
      interactionBounds: { x: 955, y: 180, width: 180, height: 140 },
      layer: 'equipment',
      branchAnchors: [
        { x: 1005, y: 250 },
        { x: 1085, y: 245 },
      ],
    },
  ],
  filamentNodes: [
    {
      id: 'A1',
      color: 'red',
      symbol: 'flame',
      position: { x: 430, y: 315 },
      radius: 22,
      visualBounds: { x: 408, y: 293, width: 44, height: 44 },
      interactionBounds: { x: 402, y: 287, width: 56, height: 56 },
      layer: 'equipment',
      kilnId: 'kiln-a',
      connectionAnchor: { x: 452, y: 315 },
      initiallyAvailable: true,
    },
    {
      id: 'A2',
      color: 'blue',
      symbol: 'snowflake',
      position: { x: 430, y: 385 },
      radius: 22,
      visualBounds: { x: 408, y: 363, width: 44, height: 44 },
      interactionBounds: { x: 402, y: 357, width: 56, height: 56 },
      layer: 'equipment',
      kilnId: 'kiln-a',
      connectionAnchor: { x: 452, y: 385 },
      initiallyAvailable: true,
    },
    {
      id: 'A3',
      color: 'yellow',
      symbol: 'stabilize',
      position: { x: 430, y: 455 },
      radius: 22,
      visualBounds: { x: 408, y: 433, width: 44, height: 44 },
      interactionBounds: { x: 402, y: 427, width: 56, height: 56 },
      layer: 'equipment',
      kilnId: 'kiln-a',
      connectionAnchor: { x: 452, y: 455 },
      initiallyAvailable: true,
    },
    {
      id: 'B1',
      color: 'red',
      symbol: 'flame',
      position: { x: 850, y: 315 },
      radius: 22,
      visualBounds: { x: 828, y: 293, width: 44, height: 44 },
      interactionBounds: { x: 822, y: 287, width: 56, height: 56 },
      layer: 'equipment',
      kilnId: 'kiln-b',
      connectionAnchor: { x: 828, y: 315 },
      initiallyAvailable: true,
    },
    {
      id: 'B2',
      color: 'blue',
      symbol: 'snowflake',
      position: { x: 850, y: 385 },
      radius: 22,
      visualBounds: { x: 828, y: 363, width: 44, height: 44 },
      interactionBounds: { x: 822, y: 357, width: 56, height: 56 },
      layer: 'equipment',
      kilnId: 'kiln-b',
      connectionAnchor: { x: 828, y: 385 },
      initiallyAvailable: true,
    },
    {
      id: 'B3',
      color: 'yellow',
      symbol: 'stabilize',
      position: { x: 850, y: 455 },
      radius: 22,
      visualBounds: { x: 828, y: 433, width: 44, height: 44 },
      interactionBounds: { x: 822, y: 427, width: 56, height: 56 },
      layer: 'equipment',
      kilnId: 'kiln-b',
      connectionAnchor: { x: 828, y: 455 },
      initiallyAvailable: true,
    },
  ],
  pyrometer: {
    id: 'central-pyrometer',
    position: { x: 640, y: 365 },
    visualBounds: { x: 545, y: 255, width: 190, height: 220 },
    interactionBounds: { x: 535, y: 245, width: 210, height: 235 },
    layer: 'equipment',
    dialRadius: 72,
    previewTemperature: LEVEL1_PREVIEW_HUD.pyrometerTemp,
    socketPositions: [
      { x: 555, y: 335 },
      { x: 555, y: 385 },
      { x: 725, y: 335 },
      { x: 725, y: 385 },
    ],
  },
  supply: {
    id: 'supply-reservoir',
    position: { x: 640, y: 565 },
    visualBounds: { x: 540, y: 510, width: 200, height: 110 },
    interactionBounds: { x: 530, y: 505, width: 220, height: 120 },
    layer: 'equipment',
    capacity: LEVEL1_PREVIEW_HUD.supplyMax,
    initialCount: LEVEL1_PREVIEW_HUD.supplyCurrent,
    deliveryAnchors: [
      { x: 540, y: 575 },
      { x: 740, y: 575 },
    ],
  },
  chutes: [
    {
      id: 'chute-a',
      label: 'A',
      side: 'left',
      position: { x: 310, y: 590 },
      visualBounds: { x: 220, y: 540, width: 180, height: 95 },
      interactionBounds: { x: 210, y: 535, width: 200, height: 105 },
      layer: 'equipment',
      initialCount: LEVEL1_PREVIEW_HUD.chuteACount,
      deliveryPoint: { x: 395, y: 565 },
      outputPosition: { x: 245, y: 615 },
    },
    {
      id: 'chute-b',
      label: 'B',
      side: 'right',
      position: { x: 970, y: 590 },
      visualBounds: { x: 880, y: 540, width: 180, height: 95 },
      interactionBounds: { x: 870, y: 535, width: 200, height: 105 },
      layer: 'equipment',
      initialCount: LEVEL1_PREVIEW_HUD.chuteBCount,
      deliveryPoint: { x: 885, y: 565 },
      outputPosition: { x: 1035, y: 615 },
    },
  ],
  pruningZones: [
    {
      id: 'pruning-zone-left',
      treeId: 'bonsai-left',
      bounds: { x: 145, y: 240, width: 180, height: 110 },
      growthAnchors: [
        { x: 195, y: 245 },
        { x: 275, y: 255 },
      ],
      obstructionTargets: ['kiln-a', 'A1'],
    },
    {
      id: 'pruning-zone-right',
      treeId: 'bonsai-right',
      bounds: { x: 955, y: 240, width: 180, height: 110 },
      growthAnchors: [
        { x: 1005, y: 250 },
        { x: 1085, y: 245 },
      ],
      obstructionTargets: ['kiln-b', 'B1'],
    },
  ],
};

export interface LayoutValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates that all environment objects have unique IDs, valid bounds
 * within the 1280x720 canvas, and expected Phase 3 object counts.
 */
export function validateLevelEnvironment(
  env: LevelEnvironmentDefinition,
): LayoutValidationResult {
  const errors: string[] = [];
  const ids = new Set<string>();

  const checkObj = (id: string, x: number, y: number, w: number, h: number) => {
    if (ids.has(id)) {
      errors.push(`Duplicate object ID: ${id}`);
    }
    ids.add(id);

    if (w <= 0 || h <= 0) {
      errors.push(`Invalid dimensions for ${id}`);
    }
    if (x < 0 || y < 0 || x + w > CANVAS_WIDTH || y + h > CANVAS_HEIGHT) {
      errors.push(`Bounds out of 1280x720 canvas for ${id}`);
    }
  };

  env.kilns.forEach((k) =>
    checkObj(
      k.id,
      k.visualBounds.x,
      k.visualBounds.y,
      k.visualBounds.width,
      k.visualBounds.height,
    ),
  );
  env.bonsais.forEach((b) =>
    checkObj(
      b.id,
      b.visualBounds.x,
      b.visualBounds.y,
      b.visualBounds.width,
      b.visualBounds.height,
    ),
  );
  env.filamentNodes.forEach((f) =>
    checkObj(
      f.id,
      f.visualBounds.x,
      f.visualBounds.y,
      f.visualBounds.width,
      f.visualBounds.height,
    ),
  );
  checkObj(
    env.pyrometer.id,
    env.pyrometer.visualBounds.x,
    env.pyrometer.visualBounds.y,
    env.pyrometer.visualBounds.width,
    env.pyrometer.visualBounds.height,
  );
  checkObj(
    env.supply.id,
    env.supply.visualBounds.x,
    env.supply.visualBounds.y,
    env.supply.visualBounds.width,
    env.supply.visualBounds.height,
  );
  env.chutes.forEach((c) =>
    checkObj(
      c.id,
      c.visualBounds.x,
      c.visualBounds.y,
      c.visualBounds.width,
      c.visualBounds.height,
    ),
  );

  if (env.kilns.length !== 2) errors.push(`Expected 2 kilns, got ${env.kilns.length}`);
  if (env.bonsais.length !== 2) errors.push(`Expected 2 bonsais, got ${env.bonsais.length}`);
  if (env.filamentNodes.length !== 6) {
    errors.push(`Expected 6 filament nodes, got ${env.filamentNodes.length}`);
  }
  if (env.chutes.length !== 2) errors.push(`Expected 2 chutes, got ${env.chutes.length}`);
  if (env.pruningZones.length !== 2) {
    errors.push(`Expected 2 pruning zones, got ${env.pruningZones.length}`);
  }

  return { valid: errors.length === 0, errors };
}
