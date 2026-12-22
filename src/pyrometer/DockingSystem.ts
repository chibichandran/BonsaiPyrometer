import { SILENT_TERRACE_LAYOUT } from '@/environment/SilentTerraceLayout';
import { PYROMETER_CONFIG } from './PyrometerConfig';
import type { DockingAnchor } from './PyrometerTypes';

/**
 * Builds the docking & interaction anchors for all 9 dockable objects
 * (Kiln A, Kiln B, Central Pyrometer, and 6 Filament Nodes) plus
 * inspectable-only objects.
 */
export function buildDockingAnchors(): DockingAnchor[] {
  const anchors: DockingAnchor[] = [];

  // Central Pyrometer Home Station
  anchors.push({
    objectId: SILENT_TERRACE_LAYOUT.pyrometer.id,
    label: 'Central Pyrometer',
    position: { ...PYROMETER_CONFIG.homePosition },
    dockable: true,
    previewText: 'CENTRAL PYROMETER — Instrument Docked',
  });

  // Kilns
  for (const kiln of SILENT_TERRACE_LAYOUT.kilns) {
    anchors.push({
      objectId: kiln.id,
      label: kiln.name,
      position: { x: kiln.position.x, y: kiln.position.y + 12 },
      dockable: true,
      previewText: `${kiln.name.toUpperCase()} — ${kiln.previewTemperature}°C Connected`,
    });
  }

  // Filament Nodes (6)
  for (const node of SILENT_TERRACE_LAYOUT.filamentNodes) {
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
  for (const bonsai of SILENT_TERRACE_LAYOUT.bonsais) {
    anchors.push({
      objectId: bonsai.id,
      label: bonsai.name,
      position: { ...bonsai.position },
      dockable: false,
      previewText: `${bonsai.name.toUpperCase()} — Inspectable`,
    });
  }

  anchors.push({
    objectId: SILENT_TERRACE_LAYOUT.supply.id,
    label: 'Supply Reservoir',
    position: { ...SILENT_TERRACE_LAYOUT.supply.position },
    dockable: false,
    previewText: 'SUPPLY RESERVOIR — 20 / 20 Cores',
  });

  for (const chute of SILENT_TERRACE_LAYOUT.chutes) {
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
