import type { ThermalZoneInfo } from './ThermalTypes';

const ZONES: Record<ThermalZoneInfo['id'], ThermalZoneInfo> = {
  UNDERHEATED: {
    id: 'UNDERHEATED',
    label: 'UNDERHEATED',
    color: '#69A7D6',
    icon: '❄',
  },
  HEATING: {
    id: 'HEATING',
    label: 'HEATING',
    color: '#E5B85C',
    icon: '▲',
  },
  OPTIMAL: {
    id: 'OPTIMAL',
    label: 'OPTIMAL',
    color: '#64B96A',
    icon: '◆',
  },
  WARNING: {
    id: 'WARNING',
    label: 'WARNING',
    color: '#F4A340',
    icon: '⚠',
  },
  CRITICAL: {
    id: 'CRITICAL',
    label: 'CRITICAL',
    color: '#E45535',
    icon: '🔥',
  },
  MELTDOWN_THRESHOLD: {
    id: 'MELTDOWN_THRESHOLD',
    label: 'MELTDOWN THRESHOLD',
    color: '#C62828',
    icon: '☢',
  },
};

export function classifyTemperatureZone(temp: number): ThermalZoneInfo {
  if (!Number.isFinite(temp) || temp < 400) {
    return ZONES.UNDERHEATED;
  }
  if (temp < 600) {
    return ZONES.HEATING;
  }
  if (temp <= 750) {
    return ZONES.OPTIMAL;
  }
  if (temp <= 850) {
    return ZONES.WARNING;
  }
  if (temp < 950) {
    return ZONES.CRITICAL;
  }
  return ZONES.MELTDOWN_THRESHOLD;
}
