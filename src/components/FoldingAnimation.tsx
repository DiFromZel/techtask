import { useState, useEffect } from 'react';
import { BoxType, BoxDimensions } from '../types';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';

interface Props {
  boxType: BoxType;
  dimensions: BoxDimensions;
}

export function FoldingAnimation({ boxType, dimensions }: Props) {
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return prev + 0.5 * speed;
      });
    }, 16);
    
    return () => clearInterval(interval);
  }, [isPlaying, speed]);

  const reset = () => {
    setProgress(0);
    setIsPlaying(false);
  };

  const skipToEnd = () => {
    setProgress(100);
    setIsPlaying(false);
  };

  return (
    <div className="p-6">
      {/* Controls */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 rounded-xl bg-gradient-to-r from-violet-500 to-purple-500 flex items-center justify-center hover:from-violet-400 hover:to-purple-400 transition-all shadow-lg shadow-violet-500/20"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>
          <button
            onClick={reset}
            className="w-10 h-10 rounded-xl bg-slate-700/50 border border-slate-600/50 flex items-center justify-center hover:bg-slate-600/50 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={skipToEnd}
            className="w-10 h-10 rounded-xl bg-slate-700/50 border border-slate-600/50 flex items-center justify-center hover:bg-slate-600/50 transition-all"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">Скорость:</span>
          {[0.5, 1, 2].map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2 py-1 rounded text-xs transition-all ${
                speed === s 
                  ? 'bg-violet-500/30 text-violet-200 border border-violet-500/40' 
                  : 'bg-slate-700/30 text-slate-400 border border-slate-600/30'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Progress bar with slider */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-slate-400">Прогресс сборки</span>
          <span className="text-xs font-mono text-violet-300">{Math.round(progress)}%</span>
        </div>
        <div className="relative">
          <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={progress}
            onChange={(e) => {
              setProgress(Number(e.target.value));
              setIsPlaying(false);
            }}
            className="absolute inset-0 w-full opacity-0 cursor-pointer"
            style={{ height: '20px', top: '-6px' }}
          />
        </div>
        {/* Step markers */}
        <div className="flex justify-between mt-2 px-1">
          {['Развёртка', 'Стенки', 'Клапаны', 'Готово'].map((step, i) => (
            <span 
              key={i}
              className={`text-[10px] transition-colors ${
                progress >= i * 30 ? 'text-violet-300' : 'text-slate-600'
              }`}
            >
              {step}
            </span>
          ))}
        </div>
      </div>

      {/* 3D Scene */}
      <div className="flex items-center justify-center min-h-[380px] perspective-[800px]">
        <div className="relative" style={{ perspective: '800px' }}>
          {boxType === 'classic-lid' && <ClassicLidFold dims={dimensions} progress={progress} />}
          {boxType === 'tuck-end' && <TuckEndFold dims={dimensions} progress={progress} />}
          {boxType === 'pillow' && <PillowFold dims={dimensions} progress={progress} />}
          {boxType === 'sleeve' && <SleeveFold dims={dimensions} progress={progress} />}
          {boxType === 'auto-bottom' && <AutoBottomFold dims={dimensions} progress={progress} />}
        </div>
      </div>

      {/* Step description */}
      <div className="mt-4 text-center">
        <p className="text-sm text-slate-300">{getStepDescription(boxType, progress)}</p>
      </div>
    </div>
  );
}

function getStepDescription(type: BoxType, progress: number): string {
  if (progress < 10) return '📋 Плоская заготовка (развёртка)';
  if (progress < 30) return '📐 Сгибание основных стенок...';
  if (progress < 50) return '📦 Формирование корпуса...';
  if (progress < 70) return '🔒 Закрытие клапанов...';
  if (progress < 90) return '✅ Финальная фиксация...';
  return '🎉 Коробка готова!';
}

// === CLASSIC LID BOX ===
function ClassicLidFold({ dims, progress }: { dims: BoxDimensions; progress: number }) {
  const scale = 0.7;
  const w = dims.width * scale;
  const h = dims.height * scale;
  const d = dims.depth * scale;
  
  const foldAngle = Math.min(progress / 50, 1) * 90;
  const flapAngle = Math.max(0, Math.min((progress - 50) / 30, 1)) * 90;
  const lidAngle = Math.max(0, Math.min((progress - 70) / 30, 1)) * 90;

  return (
    <div style={{ transformStyle: 'preserve-3d', transform: 'rotateX(-20deg) rotateY(-30deg)' }}>
      {/* Bottom */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
          border: '1px solid #b45309',
          transform: `translateZ(0px)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Front wall */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${d}px`,
          background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
          border: '1px solid #92400e',
          transformOrigin: 'bottom center',
          transform: `translateY(${h}px) rotateX(-${foldAngle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Back wall */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${d}px`,
          background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
          border: '1px solid #d97706',
          transformOrigin: 'top center',
          transform: `rotateX(${foldAngle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Left wall */}
      <div
        className="absolute"
        style={{
          width: `${d}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #b45309 0%, #92400e 100%)',
          border: '1px solid #78350f',
          transformOrigin: 'left center',
          transform: `rotateY(-${foldAngle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Right wall */}
      <div
        className="absolute"
        style={{
          width: `${d}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
          border: '1px solid #b45309',
          transformOrigin: 'right center',
          transform: `translateX(${w}px) rotateY(${foldAngle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Top flaps */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${d * 0.4}px`,
          background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
          border: '1px solid #d97706',
          transformOrigin: 'top center',
          transform: `translateY(${-d * 0.4}px) rotateX(${flapAngle}deg)`,
          opacity: 0.9,
        }}
      />
      
      {/* Lid (separate piece coming from above) */}
      <div
        className="absolute"
        style={{
          width: `${w + 4}px`,
          height: `${h + 4}px`,
          background: 'linear-gradient(135deg, rgba(251,191,36,0.8) 0%, rgba(245,158,11,0.8) 100%)',
          border: '2px solid #d97706',
          borderRadius: '2px',
          transformOrigin: 'top center',
          transform: `translate(-2px, ${-d - 10}px) rotateX(${90 - lidAngle}deg) translateZ(${d * (lidAngle / 90)}px)`,
          opacity: progress > 70 ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      />
    </div>
  );
}

// === TUCK END BOX ===
function TuckEndFold({ dims, progress }: { dims: BoxDimensions; progress: number }) {
  const scale = 0.7;
  const w = dims.width * scale;
  const h = dims.height * scale;
  const d = dims.depth * scale;
  
  const foldAngle = Math.min(progress / 40, 1) * 90;
  const tuckAngle = Math.max(0, Math.min((progress - 50) / 30, 1)) * 90;

  return (
    <div style={{ transformStyle: 'preserve-3d', transform: 'rotateX(-20deg) rotateY(-30deg)' }}>
      {/* Front panel */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          border: '1px solid #047857',
          transform: `translateZ(0px)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Right side */}
      <div
        className="absolute"
        style={{
          width: `${d}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
          border: '1px solid #065f46',
          transformOrigin: 'left center',
          transform: `translateX(${w}px) rotateY(${foldAngle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Back panel */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)',
          border: '1px solid #059669',
          transformOrigin: 'left center',
          transform: `translateX(${w + d}px) rotateY(${foldAngle * 2}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Left side */}
      <div
        className="absolute"
        style={{
          width: `${d}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #047857 0%, #065f46 100%)',
          border: '1px solid #064e3b',
          transformOrigin: 'right center',
          transform: `rotateY(-${foldAngle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Top tuck flap */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${d * 0.6}px`,
          background: 'linear-gradient(135deg, #6ee7b7 0%, #34d399 100%)',
          border: '1px solid #10b981',
          borderRadius: `${d * 0.2}px ${d * 0.2}px 0 0`,
          transformOrigin: 'top center',
          transform: `translateY(${-d * 0.6}px) rotateX(${tuckAngle}deg)`,
          opacity: progress > 50 ? 1 : 0.7,
        }}
      />
      
      {/* Bottom tuck flap */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${d * 0.6}px`,
          background: 'linear-gradient(135deg, #6ee7b7 0%, #34d399 100%)',
          border: '1px solid #10b981',
          borderRadius: `0 0 ${d * 0.2}px ${d * 0.2}px`,
          transformOrigin: 'bottom center',
          transform: `translateY(${h}px) rotateX(-${tuckAngle}deg)`,
          opacity: progress > 50 ? 1 : 0.7,
        }}
      />
    </div>
  );
}

// === PILLOW BOX ===
function PillowFold({ dims, progress }: { dims: BoxDimensions; progress: number }) {
  const scale = 0.8;
  const w = dims.width * scale;
  const h = dims.height * scale;
  const curve = dims.depth * scale * 0.5;
  
  const curveAmount = Math.min(progress / 50, 1);
  const endFold = Math.max(0, Math.min((progress - 50) / 40, 1)) * 90;

  return (
    <div style={{ transformStyle: 'preserve-3d', transform: 'rotateX(-15deg) rotateY(-25deg)' }}>
      {/* Main curved body */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
          border: '1px solid #6d28d9',
          borderRadius: `${curve * curveAmount}px`,
          transform: `rotateX(${curveAmount * 5}deg)`,
          boxShadow: `inset 0 ${curve * curveAmount * 0.3}px ${curve * curveAmount}px rgba(0,0,0,0.2)`,
        }}
      />
      
      {/* Left end */}
      <div
        className="absolute"
        style={{
          width: `${curve}px`,
          height: `${h * 0.8}px`,
          background: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)',
          border: '1px solid #7c3aed',
          borderRadius: `${curve * 0.5}px`,
          transformOrigin: 'right center',
          transform: `translateX(${-curve}px) rotateY(${90 - endFold}deg)`,
          top: `${h * 0.1}px`,
          opacity: progress > 40 ? 1 : 0,
        }}
      />
      
      {/* Right end */}
      <div
        className="absolute"
        style={{
          width: `${curve}px`,
          height: `${h * 0.8}px`,
          background: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)',
          border: '1px solid #7c3aed',
          borderRadius: `${curve * 0.5}px`,
          transformOrigin: 'left center',
          transform: `translateX(${w}px) rotateY(-${90 - endFold}deg)`,
          top: `${h * 0.1}px`,
          opacity: progress > 40 ? 1 : 0,
        }}
      />
    </div>
  );
}

// === SLEEVE BOX ===
function SleeveFold({ dims, progress }: { dims: BoxDimensions; progress: number }) {
  const scale = 0.6;
  const w = dims.width * scale;
  const h = dims.height * scale;
  const d = dims.depth * scale;
  
  const foldAngle = Math.min(progress / 40, 1) * 90;
  const slideAmount = Math.max(0, Math.min((progress - 60) / 30, 1));

  return (
    <div style={{ transformStyle: 'preserve-3d', transform: 'rotateX(-20deg) rotateY(-30deg)' }}>
      {/* Sleeve - Front */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
          border: '1px solid #be185d',
          transform: `translateZ(${d}px)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Sleeve - Top */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${d}px`,
          background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)',
          border: '1px solid #db2777',
          transformOrigin: 'top center',
          transform: `rotateX(${foldAngle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Sleeve - Bottom */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${d}px`,
          background: 'linear-gradient(135deg, #be185d 0%, #9d174d 100%)',
          border: '1px solid #831843',
          transformOrigin: 'bottom center',
          transform: `translateY(${h}px) rotateX(-${foldAngle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Sleeve - Back */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #f9a8d4 0%, #f472b6 100%)',
          border: '1px solid #ec4899',
          transform: `translateZ(0px)`,
          opacity: 0.8,
        }}
      />
      
      {/* Inner tray sliding in */}
      <div
        className="absolute"
        style={{
          width: `${w - 4}px`,
          height: `${h - 4}px`,
          background: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)',
          border: '1px solid #f9a8d4',
          transform: `translateZ(${d * 0.5}px) translateX(${(1 - slideAmount) * w * 0.8}px)`,
          opacity: progress > 60 ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      />
    </div>
  );
}

// === AUTO BOTTOM BOX ===
function AutoBottomFold({ dims, progress }: { dims: BoxDimensions; progress: number }) {
  const scale = 0.7;
  const w = dims.width * scale;
  const h = dims.height * scale;
  const d = dims.depth * scale;
  
  const sideFold = Math.min(progress / 35, 1) * 90;
  const bottomFold = Math.max(0, Math.min((progress - 30) / 25, 1)) * 90;
  const topFold = Math.max(0, Math.min((progress - 60) / 30, 1)) * 90;

  return (
    <div style={{ transformStyle: 'preserve-3d', transform: 'rotateX(-25deg) rotateY(-35deg)' }}>
      {/* Front panel */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
          border: '1px solid #0e7490',
          transform: `translateZ(${d}px)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Right side */}
      <div
        className="absolute"
        style={{
          width: `${d}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #0891b2 0%, #0e7490 100%)',
          border: '1px solid #155e75',
          transformOrigin: 'left center',
          transform: `translateX(${w}px) translateZ(${d}px) rotateY(${sideFold}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Back panel */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #22d3ee 0%, #06b6d4 100%)',
          border: '1px solid #0891b2',
          transform: `translateZ(0px)`,
          opacity: 0.9,
        }}
      />
      
      {/* Left side */}
      <div
        className="absolute"
        style={{
          width: `${d}px`,
          height: `${h}px`,
          background: 'linear-gradient(135deg, #0e7490 0%, #155e75 100%)',
          border: '1px solid #164e63',
          transformOrigin: 'right center',
          transform: `rotateY(-${sideFold}deg)`,
          transformStyle: 'preserve-3d',
        }}
      />
      
      {/* Bottom */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${d}px`,
          background: 'linear-gradient(135deg, #67e8f9 0%, #22d3ee 100%)',
          border: '1px solid #06b6d4',
          transformOrigin: 'bottom center',
          transform: `translateY(${h}px) translateZ(${d}px) rotateX(-${bottomFold}deg)`,
        }}
      />
      
      {/* Auto-bottom wings */}
      <div
        className="absolute"
        style={{
          width: `${d * 0.8}px`,
          height: `${d}px`,
          background: 'linear-gradient(135deg, #a5f3fc 0%, #67e8f9 100%)',
          border: '1px solid #22d3ee',
          transformOrigin: 'right center',
          transform: `translateX(${-d * 0.8}px) translateY(${h}px) translateZ(${d}px) rotateY(${90 - bottomFold}deg) rotateX(-${bottomFold}deg)`,
          opacity: progress > 30 ? 1 : 0,
        }}
      />
      
      <div
        className="absolute"
        style={{
          width: `${d * 0.8}px`,
          height: `${d}px`,
          background: 'linear-gradient(135deg, #a5f3fc 0%, #67e8f9 100%)',
          border: '1px solid #22d3ee',
          transformOrigin: 'left center',
          transform: `translateX(${w}px) translateY(${h}px) translateZ(${d}px) rotateY(-${90 - bottomFold}deg) rotateX(-${bottomFold}deg)`,
          opacity: progress > 30 ? 1 : 0,
        }}
      />
      
      {/* Top flaps */}
      <div
        className="absolute"
        style={{
          width: `${w}px`,
          height: `${d * 0.5}px`,
          background: 'linear-gradient(135deg, #22d3ee 0%, #06b6d4 100%)',
          border: '1px solid #0891b2',
          transformOrigin: 'top center',
          transform: `translateY(${-d * 0.5}px) translateZ(${d}px) rotateX(${topFold}deg)`,
          opacity: progress > 60 ? 1 : 0,
        }}
      />
    </div>
  );
}
