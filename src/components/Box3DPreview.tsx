import { useState, useRef } from 'react';
import { BoxType, BoxDimensions } from '../types';

interface Props {
  boxType: BoxType;
  dimensions: BoxDimensions;
}

export function Box3DPreview({ boxType, dimensions }: Props) {
  const [rotation, setRotation] = useState({ x: -25, y: -35 });
  const [isDragging, setIsDragging] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    setRotation(prev => ({
      x: Math.max(-60, Math.min(10, prev.x + dy * 0.5)),
      y: prev.y + dx * 0.5,
    }));
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => setIsDragging(false);

  const scale = 0.4;
  const w = dimensions.width * scale;
  const h = dimensions.height * scale;
  const d = dimensions.depth * scale;

  return (
    <div 
      className="w-full h-48 flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ perspective: '600px' }}
    >
      <div 
        style={{ 
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transition: isDragging ? 'none' : 'transform 0.1s ease-out',
        }}
      >
        {boxType === 'classic-lid' && <Classic3D w={w} h={h} d={d} />}
        {boxType === 'tuck-end' && <TuckEnd3D w={w} h={h} d={d} />}
        {boxType === 'pillow' && <Pillow3D w={w} h={h} d={d} />}
        {boxType === 'sleeve' && <Sleeve3D w={w} h={h} d={d} />}
        {boxType === 'auto-bottom' && <AutoBottom3D w={w} h={h} d={d} />}
      </div>
    </div>
  );
}

function Face({ w, h, color, transform, label }: { w: number; h: number; color: string; transform: string; label?: string }) {
  return (
    <div
      className="absolute flex items-center justify-center"
      style={{
        width: `${w}px`,
        height: `${h}px`,
        background: color,
        border: '1px solid rgba(255,255,255,0.1)',
        transform,
        backfaceVisibility: 'hidden',
        fontSize: '8px',
        color: 'rgba(255,255,255,0.5)',
      }}
    >
      {label}
    </div>
  );
}

function Classic3D({ w, h, d }: { w: number; h: number; d: number }) {
  return (
    <div style={{ transformStyle: 'preserve-3d' }}>
      {/* Base */}
      <Face w={w} h={h} color="rgba(245,158,11,0.8)" transform={`translateZ(${d}px)`} label="Верх" />
      <Face w={w} h={h} color="rgba(180,83,9,0.8)" transform={`translateZ(0px) rotateY(180deg) translateZ(${w}px)`} />
      <Face w={w} h={d} color="rgba(217,119,6,0.8)" transform={`rotateX(90deg) translateZ(0px)`} />
      <Face w={w} h={d} color="rgba(217,119,6,0.7)" transform={`translateY(${h - d}px) rotateX(90deg)`} />
      <Face w={d} h={h} color="rgba(146,64,14,0.8)" transform={`rotateY(90deg) translateZ(0px)`} />
      <Face w={d} h={h} color="rgba(146,64,14,0.7)" transform={`translateX(${w - d}px) rotateY(90deg)`} />
      {/* Lid (slightly larger) */}
      <Face w={w + 3} h={h + 3} color="rgba(251,191,36,0.6)" transform={`translateZ(${d + 2}px) translate(-1.5px, -1.5px)`} />
    </div>
  );
}

function TuckEnd3D({ w, h, d }: { w: number; h: number; d: number }) {
  return (
    <div style={{ transformStyle: 'preserve-3d' }}>
      <Face w={w} h={h} color="rgba(16,185,129,0.8)" transform={`translateZ(${d}px)`} label="Перед" />
      <Face w={w} h={h} color="rgba(52,211,153,0.7)" transform={`translateZ(0px) rotateY(180deg) translateZ(${w}px)`} />
      <Face w={w} h={d} color="rgba(5,150,105,0.8)" transform={`rotateX(90deg)`} />
      <Face w={w} h={d} color="rgba(5,150,105,0.7)" transform={`translateY(${h - d}px) rotateX(90deg)`} />
      <Face w={d} h={h} color="rgba(4,120,87,0.8)" transform={`rotateY(90deg)`} />
      <Face w={d} h={h} color="rgba(4,120,87,0.7)" transform={`translateX(${w - d}px) rotateY(90deg)`} />
    </div>
  );
}

function Pillow3D({ w, h, d }: { w: number; h: number; d: number }) {
  return (
    <div style={{ transformStyle: 'preserve-3d' }}>
      <Face w={w} h={h} color="rgba(139,92,246,0.8)" transform={`translateZ(${d/2}px)`} label="Подушка" />
      <Face w={w} h={h} color="rgba(124,58,237,0.7)" transform={`translateZ(${-d/2}px) rotateY(180deg) translateZ(${w}px)`} />
      <Face w={w} h={d} color="rgba(109,40,217,0.6)" transform={`rotateX(90deg)`} />
      <Face w={d} h={h} color="rgba(109,40,217,0.5)" transform={`rotateY(90deg)`} />
      <Face w={d} h={h} color="rgba(109,40,217,0.5)" transform={`translateX(${w - d}px) rotateY(90deg)`} />
    </div>
  );
}

function Sleeve3D({ w, h, d }: { w: number; h: number; d: number }) {
  return (
    <div style={{ transformStyle: 'preserve-3d' }}>
      <Face w={w} h={h} color="rgba(236,72,153,0.8)" transform={`translateZ(${d}px)`} label="Рукав" />
      <Face w={w} h={h} color="rgba(244,114,182,0.5)" transform={`translateZ(0px) rotateY(180deg) translateZ(${w}px)`} />
      <Face w={w} h={d} color="rgba(219,39,119,0.8)" transform={`rotateX(90deg)`} />
      <Face w={w} h={d} color="rgba(219,39,119,0.7)" transform={`translateY(${h - d}px) rotateX(90deg)`} />
      <Face w={d} h={h} color="rgba(190,24,93,0.8)" transform={`rotateY(90deg)`} />
      <Face w={d} h={h} color="rgba(190,24,93,0.7)" transform={`translateX(${w - d}px) rotateY(90deg)`} />
    </div>
  );
}

function AutoBottom3D({ w, h, d }: { w: number; h: number; d: number }) {
  return (
    <div style={{ transformStyle: 'preserve-3d' }}>
      <Face w={w} h={h} color="rgba(6,182,212,0.8)" transform={`translateZ(${d}px)`} label="Авто-дно" />
      <Face w={w} h={h} color="rgba(34,211,238,0.7)" transform={`translateZ(0px) rotateY(180deg) translateZ(${w}px)`} />
      <Face w={w} h={d} color="rgba(8,145,178,0.8)" transform={`rotateX(90deg)`} />
      <Face w={w} h={d} color="rgba(8,145,178,0.7)" transform={`translateY(${h - d}px) rotateX(90deg)`} />
      <Face w={d} h={h} color="rgba(14,116,144,0.8)" transform={`rotateY(90deg)`} />
      <Face w={d} h={h} color="rgba(14,116,144,0.7)" transform={`translateX(${w - d}px) rotateY(90deg)`} />
    </div>
  );
}
