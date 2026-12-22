import { SILENT_TERRACE_LAYOUT } from '@/environment/SilentTerraceLayout';
import type { InteractableObject } from './InteractionTypes';

/**
 * Builds the 14 selectable objects from SILENT_TERRACE_LAYOUT
 * with deterministic interaction priorities (lower = higher priority).
 */
export function buildSilentTerraceRegistry(): InteractableObject[] {
  const objects: InteractableObject[] = [];

  // Priority 2: Filament nodes (6)
  for (const node of SILENT_TERRACE_LAYOUT.filamentNodes) {
    objects.push({
      id: node.id,
      displayName: `FILAMENT ${node.id}`,
      category: 'filament',
      position: node.position,
      shape: {
        kind: 'circle',
        x: node.position.x,
        y: node.position.y,
        radius: node.radius + 4,
      },
      highlightRect: node.interactionBounds,
      priority: 2,
      hoverable: true,
      selectable: true,
    });
  }

  // Priority 3: Central Pyrometer (1)
  const pyro = SILENT_TERRACE_LAYOUT.pyrometer;
  objects.push({
    id: pyro.id,
    displayName: 'CENTRAL PYROMETER',
    category: 'pyrometer',
    position: pyro.position,
    shape: { kind: 'rect', rect: pyro.interactionBounds },
    highlightRect: pyro.interactionBounds,
    priority: 3,
    hoverable: true,
    selectable: true,
  });

  // Priority 4: Kilns (2)
  for (const kiln of SILENT_TERRACE_LAYOUT.kilns) {
    objects.push({
      id: kiln.id,
      displayName: kiln.name.toUpperCase(),
      category: 'kiln',
      position: kiln.position,
      shape: { kind: 'rect', rect: kiln.interactionBounds },
      highlightRect: kiln.interactionBounds,
      priority: 4,
      hoverable: true,
      selectable: true,
    });
  }

  // Priority 5: Supply Reservoir (1) & Output Chutes (2)
  const supply = SILENT_TERRACE_LAYOUT.supply;
  objects.push({
    id: supply.id,
    displayName: 'SUPPLY RESERVOIR',
    category: 'supply',
    position: supply.position,
    shape: { kind: 'rect', rect: supply.interactionBounds },
    highlightRect: supply.interactionBounds,
    priority: 5,
    hoverable: true,
    selectable: true,
  });

  for (const chute of SILENT_TERRACE_LAYOUT.chutes) {
    objects.push({
      id: chute.id,
      displayName: `OUTPUT CHUTE ${chute.label}`,
      category: 'chute',
      position: chute.position,
      shape: { kind: 'rect', rect: chute.interactionBounds },
      highlightRect: chute.interactionBounds,
      priority: 5,
      hoverable: true,
      selectable: true,
    });
  }

  // Priority 6: Bonsai Trees (2)
  for (const bonsai of SILENT_TERRACE_LAYOUT.bonsais) {
    objects.push({
      id: bonsai.id,
      displayName: bonsai.name.toUpperCase(),
      category: 'bonsai',
      position: bonsai.position,
      shape: { kind: 'rect', rect: bonsai.interactionBounds },
      highlightRect: bonsai.interactionBounds,
      priority: 6,
      hoverable: true,
      selectable: true,
    });
  }

  return objects;
}
