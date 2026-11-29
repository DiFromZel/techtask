import { useMemo } from 'react';
import { BoxType, BoxDimensions } from '../types';

interface Props {
  boxType: BoxType;
  dimensions: BoxDimensions;
  showDimensions: boolean;
}

export function DielineView({ boxType, dimensions, showDimensions }: Props) {
  const scale = 0.8;
  const padding = 60;

  const { paths, viewBox, totalWidth, totalHeight } = useMemo(() => {
    return generateDieline(boxType, dimensions, scale, padding);
  }, [boxType, dimensions, scale, padding]);

  return (
    <div className="p-6 flex items-center justify-center min-h-[500px] bg-white/[0.02]">
      <svg
        id="dieline-svg"
        viewBox={viewBox}
        className="w-full max-w-[600px] h-auto"
        style={{ maxHeight: '480px' }}
      >
        {/* Grid background */}
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="0.5" />
          </pattern>
          <pattern id="grid-large" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={totalWidth + padding * 2} height={totalHeight + padding * 2} fill="url(#grid)" />
        <rect x="0" y="0" width={totalWidth + padding * 2} height={totalHeight + padding * 2} fill="url(#grid-large)" />

        {/* Dieline paths */}
        <g transform={`translate(${padding}, ${padding})`}>
          {paths.map((path, i) => (
            <g key={i}>
              <path
                d={path.d}
                fill={path.fill || 'none'}
                stroke={path.color}
                strokeWidth={path.strokeWidth || 1}
                strokeDasharray={path.dasharray || 'none'}
                opacity={path.opacity || 1}
              />
              {showDimensions && path.label && (
                <text
                  x={path.labelX || 0}
                  y={path.labelY || 0}
                  textAnchor="middle"
                  className="fill-slate-300"
                  fontSize="8"
                  fontFamily="monospace"
                >
                  {path.label}
                </text>
              )}
            </g>
          ))}

          {/* Legend */}
          <g transform={`translate(0, ${totalHeight + 15})`}>
            <line x1="0" y1="0" x2="20" y2="0" stroke="#ef4444" strokeWidth="1.5" />
            <text x="25" y="3" className="fill-slate-400" fontSize="7">Линия реза</text>
            
            <line x1="80" y1="0" x2="100" y2="0" stroke="#3b82f6" strokeWidth="1" strokeDasharray="4,2" />
            <text x="105" y="3" className="fill-slate-400" fontSize="7">Линия сгиба (биговка)</text>
            
            <line x1="190" y1="0" x2="210" y2="0" stroke="#22c55e" strokeWidth="1" strokeDasharray="2,2" />
            <text x="215" y="3" className="fill-slate-400" fontSize="7">Перфорация</text>
          </g>
        </g>
      </svg>
    </div>
  );
}

interface DielinePath {
  d: string;
  color: string;
  fill?: string;
  strokeWidth?: number;
  dasharray?: string;
  opacity?: number;
  label?: string;
  labelX?: number;
  labelY?: number;
}

function generateDieline(
  type: BoxType, 
  dims: BoxDimensions, 
  scale: number, 
  padding: number
): { paths: DielinePath[]; viewBox: string; totalWidth: number; totalHeight: number } {
  const w = dims.width * scale;
  const h = dims.height * scale;
  const d = dims.depth * scale;
  const f = dims.flapSize * scale;

  switch (type) {
    case 'classic-lid':
      return generateClassicLid(w, h, d, f, dims);
    case 'tuck-end':
      return generateTuckEnd(w, h, d, f, dims);
    case 'pillow':
      return generatePillow(w, h, d, f, dims);
    case 'sleeve':
      return generateSleeve(w, h, d, f, dims);
    case 'auto-bottom':
      return generateAutoBottom(w, h, d, f, dims);
    default:
      return generateClassicLid(w, h, d, f, dims);
  }
}

function generateClassicLid(w: number, h: number, d: number, f: number, dims: BoxDimensions): { paths: DielinePath[]; viewBox: string; totalWidth: number; totalHeight: number } {
  const paths: DielinePath[] = [];
  const gap = 30;
  
  // === BASE BOX ===
  const baseX = 0;
  const baseY = 0;
  
  // Main panels (cut lines - red)
  // Bottom
  paths.push({
    d: `M${baseX + d},${baseY + d} L${baseX + d + w},${baseY + d} L${baseX + d + w},${baseY + d + h} L${baseX + d},${baseY + d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(239,68,68,0.05)',
    strokeWidth: 1.5,
    label: `Дно ${dims.width}×${dims.height}`,
    labelX: baseX + d + w / 2,
    labelY: baseY + d + h / 2,
  });
  
  // Front wall
  paths.push({
    d: `M${baseX + d},${baseY + d + h} L${baseX + d + w},${baseY + d + h} L${baseX + d + w},${baseY + 2 * d + h} L${baseX + d},${baseY + 2 * d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(239,68,68,0.03)',
    strokeWidth: 1.5,
    label: `Перед ${dims.width}×${dims.depth}`,
    labelX: baseX + d + w / 2,
    labelY: baseY + 2 * d + h / 2,
  });
  
  // Back wall
  paths.push({
    d: `M${baseX + d},${baseY} L${baseX + d + w},${baseY} L${baseX + d + w},${baseY + d} L${baseX + d},${baseY + d} Z`,
    color: '#ef4444',
    fill: 'rgba(239,68,68,0.03)',
    strokeWidth: 1.5,
    label: `Зад ${dims.width}×${dims.depth}`,
    labelX: baseX + d + w / 2,
    labelY: baseY + d / 2,
  });
  
  // Left wall
  paths.push({
    d: `M${baseX},${baseY + d} L${baseX + d},${baseY + d} L${baseX + d},${baseY + d + h} L${baseX},${baseY + d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(239,68,68,0.03)',
    strokeWidth: 1.5,
    label: `Лев ${dims.depth}×${dims.height}`,
    labelX: baseX + d / 2,
    labelY: baseY + d + h / 2,
  });
  
  // Right wall
  paths.push({
    d: `M${baseX + d + w},${baseY + d} L${baseX + 2 * d + w},${baseY + d} L${baseX + 2 * d + w},${baseY + d + h} L${baseX + d + w},${baseY + d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(239,68,68,0.03)',
    strokeWidth: 1.5,
    label: `Прав ${dims.depth}×${dims.height}`,
    labelX: baseX + d + w + d / 2,
    labelY: baseY + d + h / 2,
  });
  
  // Top flaps (fold lines - blue)
  // Front flap
  paths.push({
    d: `M${baseX + d},${baseY + 2 * d + h} L${baseX + d + w},${baseY + 2 * d + h} L${baseX + d + w},${baseY + 2 * d + h + f} L${baseX + d},${baseY + 2 * d + h + f} Z`,
    color: '#ef4444',
    fill: 'rgba(239,68,68,0.02)',
    strokeWidth: 1.5,
  });
  // Back flap
  paths.push({
    d: `M${baseX + d},${baseY - f} L${baseX + d + w},${baseY - f} L${baseX + d + w},${baseY} L${baseX + d},${baseY} Z`,
    color: '#ef4444',
    fill: 'rgba(239,68,68,0.02)',
    strokeWidth: 1.5,
  });
  
  // Fold lines (blue dashed)
  paths.push({
    d: `M${baseX + d},${baseY + d} L${baseX + d + w},${baseY + d}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  paths.push({
    d: `M${baseX + d},${baseY + d + h} L${baseX + d + w},${baseY + d + h}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  paths.push({
    d: `M${baseX + d},${baseY + d} L${baseX + d},${baseY + d + h}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  paths.push({
    d: `M${baseX + d + w},${baseY + d} L${baseX + d + w},${baseY + d + h}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  // Flap fold lines
  paths.push({
    d: `M${baseX + d},${baseY + 2 * d + h} L${baseX + d + w},${baseY + 2 * d + h}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  paths.push({
    d: `M${baseX + d},${baseY} L${baseX + d + w},${baseY}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });

  // === LID (offset to the right) ===
  const lidX = 2 * d + w + gap;
  const lidY = -f;
  const lw = w + 4; // slightly larger for lid
  const lh = h + 4;
  const ld = d + 4;
  
  // Lid top
  paths.push({
    d: `M${lidX + ld},${lidY + ld} L${lidX + ld + lw},${lidY + ld} L${lidX + ld + lw},${lidY + ld + lh} L${lidX + ld},${lidY + ld + lh} Z`,
    color: '#ef4444',
    fill: 'rgba(251,191,36,0.05)',
    strokeWidth: 1.5,
    label: `Крышка ${dims.width + 4}×${dims.height + 4}`,
    labelX: lidX + ld + lw / 2,
    labelY: lidY + ld + lh / 2,
  });
  
  // Lid front
  paths.push({
    d: `M${lidX + ld},${lidY + ld + lh} L${lidX + ld + lw},${lidY + ld + lh} L${lidX + ld + lw},${lidY + ld + lh + f} L${lidX + ld},${lidY + ld + lh + f} Z`,
    color: '#ef4444',
    fill: 'rgba(251,191,36,0.03)',
    strokeWidth: 1.5,
  });
  
  // Lid back
  paths.push({
    d: `M${lidX + ld},${lidY} L${lidX + ld + lw},${lidY} L${lidX + ld + lw},${lidY + ld} L${lidX + ld},${lidY + ld} Z`,
    color: '#ef4444',
    fill: 'rgba(251,191,36,0.03)',
    strokeWidth: 1.5,
  });
  
  // Lid left
  paths.push({
    d: `M${lidX},${lidY + ld} L${lidX + ld},${lidY + ld} L${lidX + ld},${lidY + ld + lh} L${lidX},${lidY + ld + lh} Z`,
    color: '#ef4444',
    fill: 'rgba(251,191,36,0.03)',
    strokeWidth: 1.5,
  });
  
  // Lid right
  paths.push({
    d: `M${lidX + ld + lw},${lidY + ld} L${lidX + 2 * ld + lw},${lidY + ld} L${lidX + 2 * ld + lw},${lidY + ld + lh} L${lidX + ld + lw},${lidY + ld + lh} Z`,
    color: '#ef4444',
    fill: 'rgba(251,191,36,0.03)',
    strokeWidth: 1.5,
  });
  
  // Lid fold lines
  paths.push({
    d: `M${lidX + ld},${lidY + ld} L${lidX + ld + lw},${lidY + ld}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  paths.push({
    d: `M${lidX + ld},${lidY + ld + lh} L${lidX + ld + lw},${lidY + ld + lh}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  paths.push({
    d: `M${lidX + ld},${lidY + ld} L${lidX + ld},${lidY + ld + lh}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  paths.push({
    d: `M${lidX + ld + lw},${lidY + ld} L${lidX + ld + lw},${lidY + ld + lh}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });

  // Dimension annotations
  const totalWidth = 2 * (2 * d + w) + gap;
  const totalHeight = 2 * d + h + 2 * f;

  // Add dimension lines
  paths.push({
    d: `M${baseX + d},${baseY + 2 * d + h + f + 15} L${baseX + d + w},${baseY + 2 * d + h + f + 15}`,
    color: '#fbbf24',
    strokeWidth: 0.5,
    label: `${dims.width} мм`,
    labelX: baseX + d + w / 2,
    labelY: baseY + 2 * d + h + f + 25,
  });
  paths.push({
    d: `M${baseX + 2 * d + w + 10},${baseY + d} L${baseX + 2 * d + w + 10},${baseY + d + h}`,
    color: '#fbbf24',
    strokeWidth: 0.5,
    label: `${dims.height} мм`,
    labelX: baseX + 2 * d + w + 30,
    labelY: baseY + d + h / 2,
  });

  return {
    paths,
    viewBox: `${-10} ${-f - 10} ${totalWidth + 80} ${totalHeight + 60}`,
    totalWidth: totalWidth + 60,
    totalHeight: totalHeight + 40,
  };
}

function generateTuckEnd(w: number, h: number, d: number, f: number, dims: BoxDimensions): { paths: DielinePath[]; viewBox: string; totalWidth: number; totalHeight: number } {
  const paths: DielinePath[] = [];
  
  // Main body - front
  paths.push({
    d: `M${d},${d} L${d + w},${d} L${d + w},${d + h} L${d},${d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(16,185,129,0.05)',
    strokeWidth: 1.5,
    label: `Перед ${dims.width}×${dims.height}`,
    labelX: d + w / 2,
    labelY: d + h / 2,
  });
  
  // Back panel
  paths.push({
    d: `M${d + w},${d} L${2 * d + w},${d} L${2 * d + w},${d + h} L${d + w},${d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(16,185,129,0.03)',
    strokeWidth: 1.5,
    label: `Зад ${dims.depth}×${dims.height}`,
    labelX: d + w + d / 2,
    labelY: d + h / 2,
  });
  
  // Side panel left
  paths.push({
    d: `M${0},${d} L${d},${d} L${d},${d + h} L${0},${d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(16,185,129,0.03)',
    strokeWidth: 1.5,
    label: `Бок ${dims.depth}×${dims.height}`,
    labelX: d / 2,
    labelY: d + h / 2,
  });
  
  // Side panel right
  paths.push({
    d: `M${2 * d + w},${d} L${3 * d + w},${d} L${3 * d + w},${d + h} L${2 * d + w},${d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(16,185,129,0.03)',
    strokeWidth: 1.5,
    label: `Бок ${dims.depth}×${dims.height}`,
    labelX: 2 * d + w + d / 2,
    labelY: d + h / 2,
  });
  
  // Top tuck flaps
  for (let i = 0; i < 4; i++) {
    const x = i === 0 ? 0 : i === 1 ? d : i === 2 ? d + w : 2 * d + w;
    const panelW = i === 0 || i === 3 ? d : w;
    paths.push({
      d: `M${x},${d} L${x + panelW},${d} L${x + panelW},${0} L${x},${0} Z`,
      color: '#ef4444',
      fill: 'rgba(16,185,129,0.02)',
      strokeWidth: 1,
    });
    // Tuck ear
    paths.push({
      d: `M${x + panelW * 0.2},${0} Q${x + panelW * 0.5},${-f * 0.7} ${x + panelW * 0.8},${0}`,
      color: '#ef4444',
      strokeWidth: 1,
    });
  }
  
  // Bottom tuck flaps
  for (let i = 0; i < 4; i++) {
    const x = i === 0 ? 0 : i === 1 ? d : i === 2 ? d + w : 2 * d + w;
    const panelW = i === 0 || i === 3 ? d : w;
    paths.push({
      d: `M${x},${d + h} L${x + panelW},${d + h} L${x + panelW},${d + h + f} L${x},${d + h + f} Z`,
      color: '#ef4444',
      fill: 'rgba(16,185,129,0.02)',
      strokeWidth: 1,
    });
  }
  
  // Glue tab
  paths.push({
    d: `M${3 * d + w},${d} L${3 * d + w + f},${d + 5} L${3 * d + w + f},${d + h - 5} L${3 * d + w},${d + h} Z`,
    color: '#22c55e',
    fill: 'rgba(34,197,94,0.05)',
    strokeWidth: 1,
    dasharray: '2,2',
    label: 'Клей',
    labelX: 3 * d + w + f / 2,
    labelY: d + h / 2,
  });
  
  // Fold lines
  paths.push({ d: `M${d},${d} L${d},${d + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d + w},${d} L${d + w},${d + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${2 * d + w},${d} L${2 * d + w},${d + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d},${d} L${2 * d + w},${d}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d},${d + h} L${2 * d + w},${d + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });

  const totalWidth = 3 * d + w + f;
  const totalHeight = h + 2 * d + 2 * f;

  return {
    paths,
    viewBox: `${-10} ${-f - 15} ${totalWidth + 50} ${totalHeight + 50}`,
    totalWidth: totalWidth + 40,
    totalHeight: totalHeight + 30,
  };
}

function generatePillow(w: number, h: number, d: number, f: number, dims: BoxDimensions): { paths: DielinePath[]; viewBox: string; totalWidth: number; totalHeight: number } {
  const paths: DielinePath[] = [];
  const curve = d * 0.8;
  
  // Main body with curved sides
  const bodyPath = `
    M${f},${curve} 
    Q${w / 2 + f},${-curve * 0.3} ${w + f},${curve}
    L${w + f},${h - curve}
    Q${w / 2 + f},${h + curve * 0.3} ${f},${h - curve}
    Z
  `;
  
  paths.push({
    d: bodyPath,
    color: '#ef4444',
    fill: 'rgba(139,92,246,0.05)',
    strokeWidth: 1.5,
    label: `Основа ${dims.width}×${dims.height}`,
    labelX: w / 2 + f,
    labelY: h / 2,
  });
  
  // Left end flap
  paths.push({
    d: `M${f},${curve} Q${-d * 0.3},${h / 2} ${f},${h - curve} L${-f * 0.5},${h / 2} Z`,
    color: '#ef4444',
    fill: 'rgba(139,92,246,0.03)',
    strokeWidth: 1.5,
  });
  
  // Right end flap
  paths.push({
    d: `M${w + f},${curve} Q${w + f + d * 0.3},${h / 2} ${w + f},${h - curve} L${w + f + f * 0.5},${h / 2} Z`,
    color: '#ef4444',
    fill: 'rgba(139,92,246,0.03)',
    strokeWidth: 1.5,
  });
  
  // Fold lines (curved)
  paths.push({
    d: `M${f},${curve} Q${w / 2 + f},${-curve * 0.3} ${w + f},${curve}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  paths.push({
    d: `M${f},${h - curve} Q${w / 2 + f},${h + curve * 0.3} ${w + f},${h - curve}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  
  // End fold lines
  paths.push({
    d: `M${f},${curve} L${f},${h - curve}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });
  paths.push({
    d: `M${w + f},${curve} L${w + f},${h - curve}`,
    color: '#3b82f6',
    strokeWidth: 1,
    dasharray: '4,2',
  });

  const totalWidth = w + 2 * f;
  const totalHeight = h + curve;

  return {
    paths,
    viewBox: `${-f - 10} ${-curve - 10} ${totalWidth + 2 * f + 20} ${totalHeight + curve + 30}`,
    totalWidth: totalWidth + 2 * f + 20,
    totalHeight: totalHeight + curve + 20,
  };
}

function generateSleeve(w: number, h: number, d: number, f: number, dims: BoxDimensions): { paths: DielinePath[]; viewBox: string; totalWidth: number; totalHeight: number } {
  const paths: DielinePath[] = [];
  const gap = 30;
  
  // === OUTER SLEEVE ===
  // Front
  paths.push({
    d: `M${d},${0} L${d + w},${0} L${d + w},${h} L${d},${h} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.05)',
    strokeWidth: 1.5,
    label: `Перед ${dims.width}×${dims.height}`,
    labelX: d + w / 2,
    labelY: h / 2,
  });
  
  // Top
  paths.push({
    d: `M${d},${0} L${d + w},${0} L${d + w},${-d} L${d},${-d} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.03)',
    strokeWidth: 1.5,
    label: `Верх ${dims.width}×${dims.depth}`,
    labelX: d + w / 2,
    labelY: -d / 2,
  });
  
  // Back
  paths.push({
    d: `M${d},${-d} L${d + w},${-d} L${d + w},${-d - h} L${d},${-d - h} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.03)',
    strokeWidth: 1.5,
    label: `Зад ${dims.width}×${dims.height}`,
    labelX: d + w / 2,
    labelY: -d - h / 2,
  });
  
  // Bottom
  paths.push({
    d: `M${d},${h} L${d + w},${h} L${d + w},${h + d} L${d},${h + d} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.03)',
    strokeWidth: 1.5,
    label: `Низ ${dims.width}×${dims.depth}`,
    labelX: d + w / 2,
    labelY: h + d / 2,
  });
  
  // Left side
  paths.push({
    d: `M${0},${-d} L${d},${-d} L${d},${h} L${0},${h} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.03)',
    strokeWidth: 1.5,
    label: `${dims.depth}×${dims.height + 2 * dims.depth}`,
    labelX: d / 2,
    labelY: h / 2 - d / 2,
  });
  
  // Right side
  paths.push({
    d: `M${d + w},${-d} L${2 * d + w},${-d} L${2 * d + w},${h} L${d + w},${h} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.03)',
    strokeWidth: 1.5,
    label: `${dims.depth}×${dims.height + 2 * dims.depth}`,
    labelX: d + w + d / 2,
    labelY: h / 2 - d / 2,
  });
  
  // Fold lines for sleeve
  paths.push({ d: `M${d},${0} L${d + w},${0}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d},${-d} L${d + w},${-d}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d},${h} L${d + w},${h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d},${-d - h} L${d + w},${-d - h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d},${-d} L${d},${h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d + w},${-d} L${d + w},${h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });

  // === INNER TRAY (offset) ===
  const trayX = 2 * d + w + gap;
  
  // Tray bottom
  paths.push({
    d: `M${trayX + d},${d} L${trayX + d + w},${d} L${trayX + d + w},${d + h} L${trayX + d},${d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.04)',
    strokeWidth: 1.5,
    label: `Лоток дно`,
    labelX: trayX + d + w / 2,
    labelY: d + h / 2,
  });
  
  // Tray walls
  paths.push({
    d: `M${trayX + d},${0} L${trayX + d + w},${0} L${trayX + d + w},${d} L${trayX + d},${d} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.02)',
    strokeWidth: 1,
  });
  paths.push({
    d: `M${trayX + d},${d + h} L${trayX + d + w},${d + h} L${trayX + d + w},${d + h + d} L${trayX + d},${d + h + d} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.02)',
    strokeWidth: 1,
  });
  paths.push({
    d: `M${trayX},${d} L${trayX + d},${d} L${trayX + d},${d + h} L${trayX},${d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.02)',
    strokeWidth: 1,
  });
  paths.push({
    d: `M${trayX + d + w},${d} L${trayX + 2 * d + w},${d} L${trayX + 2 * d + w},${d + h} L${trayX + d + w},${d + h} Z`,
    color: '#ef4444',
    fill: 'rgba(236,72,153,0.02)',
    strokeWidth: 1,
  });
  
  // Tray fold lines
  paths.push({ d: `M${trayX + d},${d} L${trayX + d + w},${d}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${trayX + d},${d + h} L${trayX + d + w},${d + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${trayX + d},${d} L${trayX + d},${d + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${trayX + d + w},${d} L${trayX + d + w},${d + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });

  const totalWidth = 2 * (2 * d + w) + gap;
  const totalHeight = h + 2 * d;

  return {
    paths,
    viewBox: `${-10} ${-d - 15} ${totalWidth + 50} ${totalHeight + 50}`,
    totalWidth: totalWidth + 40,
    totalHeight: totalHeight + 30,
  };
}

function generateAutoBottom(w: number, h: number, d: number, f: number, dims: BoxDimensions): { paths: DielinePath[]; viewBox: string; totalWidth: number; totalHeight: number } {
  const paths: DielinePath[] = [];
  
  // Main front panel
  paths.push({
    d: `M${d},${d * 2} L${d + w},${d * 2} L${d + w},${d * 2 + h} L${d},${d * 2 + h} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.05)',
    strokeWidth: 1.5,
    label: `Перед ${dims.width}×${dims.height}`,
    labelX: d + w / 2,
    labelY: d * 2 + h / 2,
  });
  
  // Back panel
  paths.push({
    d: `M${d + w},${d * 2} L${2 * d + w},${d * 2} L${2 * d + w},${d * 2 + h} L${d + w},${d * 2 + h} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.03)',
    strokeWidth: 1.5,
    label: `Зад ${dims.depth}×${dims.height}`,
    labelX: d + w + d / 2,
    labelY: d * 2 + h / 2,
  });
  
  // Left side
  paths.push({
    d: `M${0},${d * 2} L${d},${d * 2} L${d},${d * 2 + h} L${0},${d * 2 + h} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.03)',
    strokeWidth: 1.5,
    label: `${dims.depth}×${dims.height}`,
    labelX: d / 2,
    labelY: d * 2 + h / 2,
  });
  
  // Right side (glue tab)
  paths.push({
    d: `M${2 * d + w},${d * 2} L${2 * d + w + f},${d * 2 + 5} L${2 * d + w + f},${d * 2 + h - 5} L${2 * d + w},${d * 2 + h} Z`,
    color: '#22c55e',
    fill: 'rgba(34,197,94,0.05)',
    strokeWidth: 1,
    dasharray: '2,2',
    label: 'Клей',
    labelX: 2 * d + w + f / 2,
    labelY: d * 2 + h / 2,
  });
  
  // === AUTO BOTTOM ===
  // Bottom main panel
  paths.push({
    d: `M${d},${d * 2 + h} L${d + w},${d * 2 + h} L${d + w},${d * 2 + h + d} L${d},${d * 2 + h + d} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.04)',
    strokeWidth: 1.5,
    label: `Дно ${dims.width}×${dims.depth}`,
    labelX: d + w / 2,
    labelY: d * 2 + h + d / 2,
  });
  
  // Auto-bottom left wing
  paths.push({
    d: `M${0},${d * 2 + h} L${d},${d * 2 + h} L${d},${d * 2 + h + d} L${d * 0.3},${d * 2 + h + d * 1.5} L${-d * 0.3},${d * 2 + h + d * 0.5} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.03)',
    strokeWidth: 1,
  });
  
  // Auto-bottom right wing
  paths.push({
    d: `M${d + w},${d * 2 + h} L${2 * d + w},${d * 2 + h} L${2 * d + w + d * 0.3},${d * 2 + h + d * 0.5} L${d + w + d * 0.7},${d * 2 + h + d * 1.5} L${d + w},${d * 2 + h + d} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.03)',
    strokeWidth: 1,
  });
  
  // Auto-bottom center tab
  paths.push({
    d: `M${d + w * 0.2},${d * 2 + h + d} L${d + w * 0.8},${d * 2 + h + d} L${d + w * 0.7},${d * 2 + h + d * 1.8} L${d + w * 0.3},${d * 2 + h + d * 1.8} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.03)',
    strokeWidth: 1,
  });
  
  // === TOP ===
  // Top panel
  paths.push({
    d: `M${d},${d} L${d + w},${d} L${d + w},${0} L${d},${0} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.03)',
    strokeWidth: 1.5,
    label: `Верх ${dims.width}×${dims.depth}`,
    labelX: d + w / 2,
    labelY: d / 2,
  });
  
  // Top tuck
  paths.push({
    d: `M${d + w * 0.1},${0} L${d + w * 0.9},${0} L${d + w * 0.85},${-f} L${d + w * 0.15},${-f} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.02)',
    strokeWidth: 1,
  });
  
  // Side top flaps
  paths.push({
    d: `M${0},${d * 2} L${d},${d * 2} L${d},${d} L${0},${d} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.02)',
    strokeWidth: 1,
  });
  paths.push({
    d: `M${d + w},${d * 2} L${2 * d + w},${d * 2} L${2 * d + w},${d} L${d + w},${d} Z`,
    color: '#ef4444',
    fill: 'rgba(6,182,212,0.02)',
    strokeWidth: 1,
  });
  
  // Fold lines
  paths.push({ d: `M${d},${d * 2} L${d},${d * 2 + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d + w},${d * 2} L${d + w},${d * 2 + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${2 * d + w},${d * 2} L${2 * d + w},${d * 2 + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d},${d} L${2 * d + w},${d}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d},${d * 2} L${2 * d + w},${d * 2}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d},${d * 2 + h} L${2 * d + w},${d * 2 + h}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  
  // Auto bottom fold lines
  paths.push({ d: `M${d},${d * 2 + h + d} L${d + w},${d * 2 + h + d}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d},${d * 2 + h} L${d},${d * 2 + h + d}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });
  paths.push({ d: `M${d + w},${d * 2 + h} L${d + w},${d * 2 + h + d}`, color: '#3b82f6', strokeWidth: 1, dasharray: '4,2' });

  const totalWidth = 2 * d + w + f;
  const totalHeight = h + 3 * d + f;

  return {
    paths,
    viewBox: `${-d - 10} ${-f - 15} ${totalWidth + d + 50} ${totalHeight + f + 50}`,
    totalWidth: totalWidth + d + 30,
    totalHeight: totalHeight + f + 30,
  };
}
