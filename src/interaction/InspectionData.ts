import { SILENT_TERRACE_LAYOUT } from '@/environment/SilentTerraceLayout';
import type { InspectionInfo } from './InteractionTypes';

const FILAMENT_DESC: Record<string, { color: string; symbol: string; fn: string }> = {
  red: { color: 'Red', symbol: '▲ Flame', fn: 'Increases kiln temperature (Planned)' },
  blue: { color: 'Blue', symbol: '❄ Snowflake', fn: 'Reduces kiln temperature (Planned)' },
  yellow: { color: 'Yellow', symbol: '◆ Stabilize', fn: 'Stabilizes fluctuations (Planned)' },
};

export function getInspectionInfo(objectId: string): InspectionInfo | null {
  const kiln = SILENT_TERRACE_LAYOUT.kilns.find((k) => k.id === objectId);
  if (kiln) {
    const nodes = SILENT_TERRACE_LAYOUT.filamentNodes
      .filter((f) => f.kilnId === kiln.id)
      .map((f) => f.id)
      .join(', ');
    return {
      id: kiln.id,
      title: kiln.name,
      category: 'kiln',
      icon: '🔥',
      properties: [
        { label: 'Preview Temperature', value: `${kiln.previewTemperature}°C` },
        { label: 'Optimal Range', value: '600–750°C' },
        { label: 'Core Condition', value: 'Intact (Preview)' },
        { label: 'Associated Filaments', value: nodes },
        { label: 'Operating Status', value: 'Inactive' },
      ],
    };
  }

  const bonsai = SILENT_TERRACE_LAYOUT.bonsais.find((b) => b.id === objectId);
  if (bonsai) {
    const zone = SILENT_TERRACE_LAYOUT.pruningZones.find((z) => z.treeId === bonsai.id);
    return {
      id: bonsai.id,
      title: bonsai.name,
      category: 'bonsai',
      icon: '🌿',
      properties: [
        { label: 'Tree Type', value: bonsai.species === 'pine' ? 'Morning Pine' : 'Crimson Maple' },
        { label: 'Pruning Region', value: zone?.id ?? 'None' },
        { label: 'Branch Condition', value: 'Trimmed (Preview)' },
        { label: 'Growth Status', value: 'Inactive' },
      ],
    };
  }

  if (objectId === SILENT_TERRACE_LAYOUT.pyrometer.id) {
    return {
      id: objectId,
      title: 'Central Pyrometer',
      category: 'pyrometer',
      icon: '🧭',
      properties: [
        { label: 'Measurement Range', value: '0–1000°C' },
        { label: 'Current Mode', value: 'Preview' },
        { label: 'Calibration Status', value: 'Unavailable' },
        {
          label: 'Connections',
          value: `${SILENT_TERRACE_LAYOUT.pyrometer.socketPositions.length} brass sockets`,
        },
      ],
    };
  }

  const filament = SILENT_TERRACE_LAYOUT.filamentNodes.find((f) => f.id === objectId);
  if (filament) {
    const meta = FILAMENT_DESC[filament.color];
    return {
      id: filament.id,
      title: `Filament ${filament.id}`,
      category: 'filament',
      icon: meta.symbol.split(' ')[0],
      properties: [
        { label: 'Node ID', value: filament.id },
        { label: 'Filament Color', value: meta.color },
        { label: 'Filament Symbol', value: meta.symbol },
        { label: 'Associated Kiln', value: filament.kilnId.toUpperCase() },
        { label: 'Planned Function', value: meta.fn },
        { label: 'Matching Status', value: 'Inactive' },
      ],
    };
  }

  if (objectId === SILENT_TERRACE_LAYOUT.supply.id) {
    const s = SILENT_TERRACE_LAYOUT.supply;
    return {
      id: s.id,
      title: 'Ceramic Supply Reservoir',
      category: 'supply',
      icon: '🏺',
      properties: [
        { label: 'Capacity', value: `${s.capacity}` },
        { label: 'Available Cores', value: `${s.initialCount} (Preview)` },
        { label: 'Dispensing Status', value: 'Inactive' },
      ],
    };
  }

  const chute = SILENT_TERRACE_LAYOUT.chutes.find((c) => c.id === objectId);
  if (chute) {
    return {
      id: chute.id,
      title: `Output Chute ${chute.label}`,
      category: 'chute',
      icon: '📥',
      properties: [
        { label: 'Chute ID', value: chute.id },
        { label: 'Output Count', value: `${chute.initialCount} (Preview)` },
        { label: 'Distribution Status', value: 'Inactive' },
      ],
    };
  }

  return null;
}
