import { BoxType, BoxDimensions } from '../types';
import { RotateCcw } from 'lucide-react';

interface Props {
  boxType: BoxType;
  dimensions: BoxDimensions;
  onChange: (dims: Partial<BoxDimensions>) => void;
}

export function DimensionPanel({ boxType, dimensions, onChange }: Props) {
  const presets = getPresets(boxType);

  return (
    <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
          <span className="text-lg">📐</span> Параметры
        </h2>
        <button
          onClick={() => onChange({ width: 200, height: 150, depth: 80, flapSize: 20 })}
          className="text-xs text-slate-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Сброс
        </button>
      </div>

      {/* Dimension Inputs */}
      <div className="space-y-3">
        <DimensionInput
          label="Ширина (W)"
          value={dimensions.width}
          min={50}
          max={500}
          step={5}
          unit="мм"
          color="amber"
          onChange={(v) => onChange({ width: v })}
        />
        <DimensionInput
          label="Высота (H)"
          value={dimensions.height}
          min={30}
          max={400}
          step={5}
          unit="мм"
          color="emerald"
          onChange={(v) => onChange({ height: v })}
        />
        <DimensionInput
          label="Глубина (D)"
          value={dimensions.depth}
          min={20}
          max={300}
          step={5}
          unit="мм"
          color="violet"
          onChange={(v) => onChange({ depth: v })}
        />
        <DimensionInput
          label="Размер клапана"
          value={dimensions.flapSize}
          min={5}
          max={50}
          step={1}
          unit="мм"
          color="sky"
          onChange={(v) => onChange({ flapSize: v })}
        />
        <DimensionInput
          label="Толщина материала"
          value={dimensions.materialThickness}
          min={0.3}
          max={3}
          step={0.1}
          unit="мм"
          color="rose"
          onChange={(v) => onChange({ materialThickness: v })}
        />
      </div>

      {/* Presets */}
      <div className="mt-5">
        <h3 className="text-xs font-medium text-slate-400 mb-2">Быстрые пресеты</h3>
        <div className="grid grid-cols-2 gap-2">
          {presets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => onChange(preset.dims)}
              className="text-xs p-2 rounded-lg bg-slate-700/30 border border-slate-600/30 text-slate-300 hover:bg-slate-700/60 hover:border-amber-500/30 transition-all text-left"
            >
              <div className="font-medium">{preset.name}</div>
              <div className="text-slate-500 mt-0.5">{preset.dims.width}×{preset.dims.height}×{preset.dims.depth}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Visual dimension diagram */}
      <div className="mt-5 p-3 bg-slate-900/50 rounded-xl border border-slate-700/30">
        <div className="text-xs text-slate-400 mb-2">Схема размеров</div>
        <svg viewBox="0 0 150 100" className="w-full h-20">
          {/* 3D box wireframe */}
          <path d="M30,60 L30,30 L80,30 L80,60 Z" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3,2" />
          <path d="M80,30 L110,15 L110,45 L80,60 Z" fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="3,2" />
          <path d="M30,30 L60,15 L110,15 L80,30 Z" fill="none" stroke="#8b5cf6" strokeWidth="1" strokeDasharray="3,2" />
          
          {/* Width label */}
          <text x="55" y="72" textAnchor="middle" className="fill-amber-400 text-[8px]">
            W={dimensions.width}
          </text>
          {/* Height label */}
          <text x="18" y="48" textAnchor="middle" className="fill-emerald-400 text-[8px]">
            H={dimensions.height}
          </text>
          {/* Depth label */}
          <text x="100" y="10" textAnchor="middle" className="fill-violet-400 text-[8px]">
            D={dimensions.depth}
          </text>
        </svg>
      </div>
    </div>
  );
}

interface DimensionInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  color: string;
  onChange: (value: number) => void;
}

function DimensionInput({ label, value, min, max, step, unit, color, onChange }: DimensionInputProps) {
  const colorClasses: Record<string, string> = {
    amber: 'text-amber-300 border-amber-500/30 focus:border-amber-500/60',
    emerald: 'text-emerald-300 border-emerald-500/30 focus:border-emerald-500/60',
    violet: 'text-violet-300 border-violet-500/30 focus:border-violet-500/60',
    sky: 'text-sky-300 border-sky-500/30 focus:border-sky-500/60',
    rose: 'text-rose-300 border-rose-500/30 focus:border-rose-500/60',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs text-slate-400">{label}</label>
        <span className={`text-xs font-mono ${colorClasses[color]?.split(' ')[0]}`}>
          {value} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
      />
    </div>
  );
}

function getPresets(boxType: BoxType) {
  const basePresets = [
    { name: 'Маленькая', dims: { width: 100, height: 80, depth: 50, flapSize: 15 } },
    { name: 'Средняя', dims: { width: 200, height: 150, depth: 80, flapSize: 20 } },
    { name: 'Большая', dims: { width: 300, height: 200, depth: 120, flapSize: 25 } },
    { name: 'Подарочная', dims: { width: 250, height: 180, depth: 100, flapSize: 22 } },
  ];

  switch (boxType) {
    case 'pillow':
      return [
        { name: 'Для конфет', dims: { width: 80, height: 50, depth: 30, flapSize: 10 } },
        { name: 'Для украшений', dims: { width: 120, height: 70, depth: 40, flapSize: 12 } },
        { name: 'Для мыла', dims: { width: 100, height: 60, depth: 45, flapSize: 10 } },
        { name: 'Стандарт', dims: { width: 150, height: 90, depth: 50, flapSize: 15 } },
      ];
    case 'sleeve':
      return [
        { name: 'Для книг', dims: { width: 160, height: 220, depth: 30, flapSize: 15 } },
        { name: 'Для бутылок', dims: { width: 100, height: 320, depth: 100, flapSize: 20 } },
        { name: 'Для косметики', dims: { width: 200, height: 100, depth: 60, flapSize: 15 } },
        { name: 'Стандарт', dims: { width: 180, height: 120, depth: 70, flapSize: 18 } },
      ];
    default:
      return basePresets;
  }
}
