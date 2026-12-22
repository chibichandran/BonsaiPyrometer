import { THERMAL_CONFIG } from '@/thermal/ThermalConfig';
import type { TemperatureSample } from '@/thermal/ThermalTypes';

interface TemperatureGraphProps {
  samples: readonly TemperatureSample[];
}

export function TemperatureGraph({ samples }: TemperatureGraphProps) {
  const width = 420;
  const height = 110;
  const minT = THERMAL_CONFIG.minTemperature;
  const maxT = THERMAL_CONFIG.maxTemperature;

  const toY = (t: number) =>
    height - ((Math.min(Math.max(t, minT), maxT) - minT) / (maxT - minT)) * height;

  const optTop = toY(THERMAL_CONFIG.optimalMax);
  const optBottom = toY(THERMAL_CONFIG.optimalMin);
  const warnY = toY(THERMAL_CONFIG.warningThreshold);
  const critY = toY(THERMAL_CONFIG.criticalThreshold);

  const buildPath = (getter: (s: TemperatureSample) => number) => {
    if (samples.length === 0) return '';
    return samples
      .map((s, i) => {
        const x =
          samples.length === 1 ? width : (i / (samples.length - 1)) * width;
        const y = toY(getter(s));
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="thermal-graph"
      aria-label="Live Temperature History Graph"
    >
      <rect width={width} height={height} fill="#081713" />
      {/* Shaded optimal range 600-750°C */}
      <rect
        x={0}
        y={optTop}
        width={width}
        height={optBottom - optTop}
        fill="rgba(100, 185, 106, 0.16)"
      />
      {/* Warning & Critical markers */}
      <line x1={0} y1={warnY} x2={width} y2={warnY} stroke="#F4A340" strokeDasharray="3 3" strokeOpacity="0.6" />
      <line x1={0} y1={critY} x2={width} y2={critY} stroke="#E45535" strokeDasharray="3 3" strokeOpacity="0.6" />

      {/* Core temperature (ivory/blue) */}
      <path
        d={buildPath((s) => s.coreTemperature)}
        fill="none"
        stroke="#69A7D6"
        strokeWidth="1.6"
      />
      {/* Kiln temperature (orange) */}
      <path
        d={buildPath((s) => s.kilnTemperature)}
        fill="none"
        stroke="#E76F32"
        strokeWidth="2.2"
      />
    </svg>
  );
}
