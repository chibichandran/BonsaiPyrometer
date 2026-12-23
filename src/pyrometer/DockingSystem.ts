import { SILENT_TERRACE_LAYOUT } from '@/environment/SilentTerraceLayout';
import type { LevelEnvironmentDefinition } from '@/environment/EnvironmentTypes';
import { PYROMETER_CONFIG } from './PyrometerConfig';
import type { DockingAnchor } from './PyrometerTypes';

/**
 * Builds the docking & interaction anchors dynamically from the active
 * level layout (Level 1: 2 kilns + 6 nodes; Level 2: 4 kilns + 12 nodes).
 */
export function buildDockingAnchors(
  layout: LevelEnvironmentDefinition = SILENT_TERRACE_LAYOUT,
): DockingAnchor[] {
  const anchors: DockingAnchor[] = [];

  // Central Pyrometer Home Station
  anchors.push({
    objectId: layout.pyrometer.id,
    label: 'Central Pyrometer',
    position: { ...PYROMETER_CONFIG.homePosition },
    dockable: true,
    previewText: 'CENTRAL PYROMETER — Instrument Docked',
  });

  // Kilns
  for (const kiln of layout.kilns) {
    anchors.push({
      objectId: kiln.id,
      label: kiln.name,
      position: { x: kiln.position.x, y: kiln.position.y + 12 },
      dockable: true,
      previewText: `${kiln.name.toUpperCase()} — ${kiln.previewTemperature}°C Connected`,
    });
  }

  // Filament Nodes
  for (const node of layout.filamentNodes) {
    const colorName =
      node.color === 'red' ? 'Red' : node.color === 'blue' ? 'Blue' : 'Yellow';
    anchors.push({
      objectId: node.id,
      label: `Filament ${node.id}`,
      position: { ...node.position },
      dockable: true,
      previewText: `FILAMENT ${node.id} — ${colorName} Filament Ready`,
    });
  }

  // Inspectable-only objects
  for (const bonsai of layout.bonsais) {
    anchors.push({
      objectId: bonsai.id,
      label: bonsai.name,
      position: { ...bonsai.position },
      dockable: false,
      previewText: `${bonsai.name.toUpperCase()} — Inspectable`,
    });
  }

  anchors.push({
    objectId: layout.supply.id,
    label: 'Supply Reservoir',
    position: { ...layout.supply.position },
    dockable: false,
    previewText: `SUPPLY RESERVOIR — ${layout.supply.capacity} Cores`,
  });

  for (const chute of layout.chutes) {
    anchors.push({
      objectId: chute.id,
      label: `Output Chute ${chute.label}`,
      position: { ...chute.position },
      dockable: false,
      previewText: `CHUTE ${chute.label} — 00 Output`,
    });
  }

  return anchors;
}
