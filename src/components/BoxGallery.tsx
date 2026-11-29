import { BoxType, BOX_TEMPLATES, BoxDimensions } from '../types';
import { ChevronRight } from 'lucide-react';
import { Box3DPreview } from './Box3DPreview';

interface Props {
  selectedBox: BoxType;
  onSelect: (type: BoxType) => void;
}

export function BoxGallery({ selectedBox, onSelect }: Props) {
  return (
    <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-4">
      <h2 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
        <span className="text-lg">🎁</span> Тип коробки
      </h2>
      <div className="space-y-2">
        {BOX_TEMPLATES.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelect(template.id)}
            className={`w-full text-left p-3 rounded-xl transition-all duration-200 group ${
              selectedBox === template.id
                ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/40 shadow-lg shadow-amber-500/5'
                : 'bg-slate-800/50 border border-slate-700/30 hover:bg-slate-700/50 hover:border-slate-600/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{template.icon}</span>
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-medium truncate ${
                  selectedBox === template.id ? 'text-amber-200' : 'text-slate-200'
                }`}>
                  {template.name}
                </div>
                <div className="text-xs text-slate-400 truncate mt-0.5">
                  {template.description}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    template.difficulty === 'simple' 
                      ? 'bg-emerald-500/20 text-emerald-300' 
                      : template.difficulty === 'medium'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-red-500/20 text-red-300'
                  }`}>
                    {template.difficulty === 'simple' ? 'Простая' : template.difficulty === 'medium' ? 'Средняя' : 'Сложная'}
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 transition-transform ${
                selectedBox === template.id 
                  ? 'text-amber-400 translate-x-0' 
                  : 'text-slate-600 -translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0'
              }`} />
            </div>
          </button>
        ))}
      </div>

      {/* 3D Preview */}
      <div className="mt-4 p-3 bg-slate-900/50 rounded-xl border border-slate-700/30">
        <div className="text-xs text-slate-400 mb-1">3D предпросмотр</div>
        <div className="text-[10px] text-slate-500 mb-2">Перетащите для вращения</div>
        <Box3DPreviewWrapper type={selectedBox} />
      </div>
      
      {/* Flat Preview SVG */}
      <div className="mt-3 p-3 bg-slate-900/50 rounded-xl border border-slate-700/30">
        <div className="text-xs text-slate-400 mb-2">Схема (вид)</div>
        <BoxPreview type={selectedBox} />
      </div>
    </div>
  );
}

function Box3DPreviewWrapper({ type }: { type: BoxType }) {
  const defaultDims: BoxDimensions = {
    width: 200,
    height: 150,
    depth: 80,
    flapSize: 20,
    materialThickness: 0.5,
  };
  return <Box3DPreview boxType={type} dimensions={defaultDims} />;
}

function BoxPreview({ type }: { type: BoxType }) {
  return (
    <svg viewBox="0 0 120 100" className="w-full h-24">
      {type === 'classic-lid' && <ClassicLidPreview />}
      {type === 'tuck-end' && <TuckEndPreview />}
      {type === 'pillow' && <PillowPreview />}
      {type === 'sleeve' && <SleevePreview />}
      {type === 'auto-bottom' && <AutoBottomPreview />}
    </svg>
  );
}

function ClassicLidPreview() {
  return (
    <g>
      {/* Base */}
      <path d="M20,60 L50,45 L90,45 L60,60 Z" fill="#f59e0b" opacity="0.8" />
      <path d="M60,60 L90,45 L90,75 L60,90 Z" fill="#d97706" opacity="0.8" />
      <path d="M20,60 L60,60 L60,90 L20,90 Z" fill="#b45309" opacity="0.8" />
      {/* Lid */}
      <path d="M18,55 L48,40 L92,40 L62,55 Z" fill="#fbbf24" opacity="0.9" />
      <path d="M18,55 L62,55 L62,62 L18,62 Z" fill="#f59e0b" opacity="0.7" />
      <path d="M62,55 L92,40 L92,47 L62,62 Z" fill="#d97706" opacity="0.7" />
    </g>
  );
}

function TuckEndPreview() {
  return (
    <g>
      <path d="M25,30 L55,20 L95,20 L65,30 Z" fill="#10b981" opacity="0.8" />
      <path d="M25,30 L65,30 L65,80 L25,80 Z" fill="#059669" opacity="0.8" />
      <path d="M65,30 L95,20 L95,70 L65,80 Z" fill="#047857" opacity="0.8" />
      {/* Top flap */}
      <path d="M25,30 L55,20 L55,15 L25,25 Z" fill="#34d399" opacity="0.6" />
    </g>
  );
}

function PillowPreview() {
  return (
    <g>
      <path d="M20,50 Q20,30 40,25 Q60,20 80,25 Q100,30 100,50 Q100,70 80,75 Q60,80 40,75 Q20,70 20,50 Z" 
        fill="#8b5cf6" opacity="0.8" />
      <path d="M30,50 Q30,35 45,32 Q60,28 75,32 Q90,35 90,50" 
        fill="none" stroke="#a78bfa" strokeWidth="1" opacity="0.5" />
    </g>
  );
}

function SleevePreview() {
  return (
    <g>
      {/* Outer sleeve */}
      <path d="M20,35 L50,25 L90,25 L60,35 Z" fill="#ec4899" opacity="0.8" />
      <path d="M20,35 L60,35 L60,75 L20,75 Z" fill="#db2777" opacity="0.8" />
      <path d="M60,35 L90,25 L90,65 L60,75 Z" fill="#be185d" opacity="0.8" />
      {/* Inner tray peeking out */}
      <path d="M25,40 L55,32 L55,70 L25,70 Z" fill="#fce7f3" opacity="0.4" />
    </g>
  );
}

function AutoBottomPreview() {
  return (
    <g>
      <path d="M25,30 L55,20 L95,20 L65,30 Z" fill="#06b6d4" opacity="0.8" />
      <path d="M25,30 L65,30 L65,80 L25,80 Z" fill="#0891b2" opacity="0.8" />
      <path d="M65,30 L95,20 L95,70 L65,80 Z" fill="#0e7490" opacity="0.8" />
      {/* Bottom cross pattern */}
      <path d="M30,78 L60,78 L60,85 L30,85 Z" fill="#22d3ee" opacity="0.4" />
      <path d="M35,80 L55,72 L58,75 L38,83 Z" fill="#22d3ee" opacity="0.3" />
    </g>
  );
}
