import { useState, useCallback } from 'react';
import { Box, Ruler, Eye, Download, RotateCcw, ChevronRight, Package, Scissors, Info } from 'lucide-react';
import { BoxGallery } from './components/BoxGallery';
import { DimensionPanel } from './components/DimensionPanel';
import { DielineView } from './components/DielineView';
import { FoldingAnimation } from './components/FoldingAnimation';
import { BoxType, BoxDimensions } from './types';

type Unit = 'mm' | 'cm';

export default function App() {
  const [selectedBox, setSelectedBox] = useState<BoxType>('classic-lid');
  const [dimensions, setDimensions] = useState<BoxDimensions>({
    width: 200,
    height: 150,
    depth: 80,
    flapSize: 20,
    materialThickness: 0.5,
  });
  const [activeTab, setActiveTab] = useState<'dieline' | 'folding'>('dieline');
  const [showDimensions, setShowDimensions] = useState(true);
  const [unit, setUnit] = useState<Unit>('mm');

  const handleBoxSelect = useCallback((type: BoxType) => {
    setSelectedBox(type);
    setActiveTab('dieline');
  }, []);

  const handleDimensionsChange = useCallback((newDims: Partial<BoxDimensions>) => {
    setDimensions((prev: BoxDimensions) => ({ ...prev, ...newDims }));
  }, []);

  const handleExportSVG = useCallback(() => {
    const svgElement = document.getElementById('dieline-svg');
    if (svgElement) {
      const svgData = new XMLSerializer().serializeToString(svgElement);
      const blob = new Blob([svgData], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dieline-${selectedBox}-${dimensions.width}x${dimensions.height}x${dimensions.depth}.svg`;
      a.click();
      URL.revokeObjectURL(url);
    }
  }, [selectedBox, dimensions]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-amber-200 to-orange-300 bg-clip-text text-transparent">
                BoxForge
              </h1>
              <p className="text-xs text-slate-400">Генератор чертежей подарочных коробок</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-slate-600/30 overflow-hidden">
              <button
                onClick={() => setUnit('mm')}
                className={`px-2.5 py-2 text-xs transition-all ${
                  unit === 'mm' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700/30 text-slate-500'
                }`}
              >
                мм
              </button>
              <button
                onClick={() => setUnit('cm')}
                className={`px-2.5 py-2 text-xs transition-all ${
                  unit === 'cm' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700/30 text-slate-500'
                }`}
              >
                см
              </button>
            </div>
            <button
              onClick={() => setShowDimensions(!showDimensions)}
              className={`px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-all ${
                showDimensions 
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                  : 'bg-slate-700/50 text-slate-400 border border-slate-600/30'
              }`}
            >
              <Ruler className="w-4 h-4" />
              Размеры
            </button>
            <button
              onClick={handleExportSVG}
              className="px-3 py-2 rounded-lg text-sm bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-2 hover:bg-emerald-500/30 transition-all"
            >
              <Download className="w-4 h-4" />
              Экспорт SVG
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Panel - Box Selection */}
          <div className="lg:col-span-3">
            <BoxGallery selectedBox={selectedBox} onSelect={handleBoxSelect} />
          </div>

          {/* Center - Main View */}
          <div className="lg:col-span-6">
            {/* Tab Switcher */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setActiveTab('dieline')}
                className={`flex-1 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'dieline'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/20'
                    : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50'
                }`}
              >
                <Scissors className="w-4 h-4" />
                Чертёж / Развёртка
              </button>
              <button
                onClick={() => setActiveTab('folding')}
                className={`flex-1 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                  activeTab === 'folding'
                    ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-lg shadow-violet-500/20'
                    : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50'
                }`}
              >
                <Box className="w-4 h-4" />
                Анимация сборки
              </button>
            </div>

            {/* Main Content Area */}
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl overflow-hidden">
              {activeTab === 'dieline' ? (
                <DielineView 
                  boxType={selectedBox} 
                  dimensions={dimensions} 
                  showDimensions={showDimensions}
                />
              ) : (
                <FoldingAnimation 
                  boxType={selectedBox} 
                  dimensions={dimensions} 
                />
              )}
            </div>

            {/* Info Bar */}
            <div className="mt-4 bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                <div>
                  <div className="text-xs text-slate-400">Площадь материала</div>
                  <div className="text-sm font-mono text-amber-300 mt-1">
                    {unit === 'mm' 
                      ? `${calculateMaterialArea(selectedBox, dimensions)} см²`
                      : `${(calculateMaterialArea(selectedBox, dimensions) / 100).toFixed(1)} дм²`
                    }
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Периметр реза</div>
                  <div className="text-sm font-mono text-emerald-300 mt-1">
                    {unit === 'mm'
                      ? `${(calculateCutLength(selectedBox, dimensions) * 10).toFixed(0)} мм`
                      : `${calculateCutLength(selectedBox, dimensions)} см`
                    }
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Длина сгиба</div>
                  <div className="text-sm font-mono text-violet-300 mt-1">
                    {unit === 'mm'
                      ? `${(calculateFoldLength(selectedBox, dimensions) * 10).toFixed(0)} мм`
                      : `${calculateFoldLength(selectedBox, dimensions)} см`
                    }
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Объём</div>
                  <div className="text-sm font-mono text-sky-300 mt-1">
                    {((dimensions.width * dimensions.height * dimensions.depth) / 1000).toFixed(1)} см³
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 flex items-center justify-center gap-1">
                    <Info className="w-3 h-3" /> Материал
                  </div>
                  <div className="text-sm font-mono text-rose-300 mt-1">
                    {dimensions.materialThickness} мм картон
                  </div>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="mt-4 bg-slate-800/20 border border-slate-700/30 rounded-xl p-4">
              <h3 className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-2">
                <span>💡</span> Как использовать
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-500">
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
                  <span>Выберите тип коробки из списка слева и настройте размеры справа</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
                  <span>Изучите развёртку — красные линии это рез, синие — сгиб (биговка)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-violet-500/20 text-violet-300 flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
                  <span>Экспортируйте SVG для передачи в производство или посмотрите анимацию сборки</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Dimensions */}
          <div className="lg:col-span-3">
            <DimensionPanel 
              boxType={selectedBox}
              dimensions={dimensions} 
              onChange={handleDimensionsChange} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function calculateMaterialArea(type: BoxType, dims: BoxDimensions): number {
  const w = dims.width / 10;
  const h = dims.height / 10;
  const d = dims.depth / 10;
  const f = dims.flapSize / 10;
  
  switch (type) {
    case 'classic-lid':
      return ((w + 2 * f) * (h + 2 * f) + (w + 2 * d + 2 * f) * (h + 2 * d + 2 * f)) * 1.1;
    case 'tuck-end':
      return (w * 2 + d * 2 + 4 * f) * (h + d + f);
    case 'pillow':
      return (w + Math.PI * d / 2) * (h + d);
    case 'sleeve':
      return (2 * w + 2 * d + 2 * f) * (h + f);
    case 'auto-bottom':
      return (w + 2 * d) * (h + 2 * d) + w * d * 2;
    default:
      return (w + 2 * f) * (h + 2 * f);
  }
}

function calculateCutLength(type: BoxType, dims: BoxDimensions): number {
  const w = dims.width / 10;
  const h = dims.height / 10;
  const d = dims.depth / 10;
  const f = dims.flapSize / 10;
  
  switch (type) {
    case 'classic-lid':
      return 2 * (2 * (w + h + 2 * f) + 2 * (w + h + 2 * d + 2 * f));
    case 'tuck-end':
      return 2 * (2 * w + 2 * d + 4 * f) + 2 * (h + d + f);
    case 'pillow':
      return 2 * (w + Math.PI * d / 2) + 2 * (h + d);
    case 'sleeve':
      return 2 * (2 * w + 2 * d + 2 * f) + 2 * (h + f);
    case 'auto-bottom':
      return 2 * (w + 2 * d) + 2 * (h + 2 * d) + 4 * (w + d);
    default:
      return 2 * (w + h);
  }
}

function calculateFoldLength(type: BoxType, dims: BoxDimensions): number {
  const w = dims.width / 10;
  const h = dims.height / 10;
  const d = dims.depth / 10;
  
  switch (type) {
    case 'classic-lid':
      return 2 * (2 * w + 2 * h + 2 * d);
    case 'tuck-end':
      return 2 * w + 2 * h + 2 * d;
    case 'pillow':
      return 2 * w + 2 * h;
    case 'sleeve':
      return 2 * w + 2 * h;
    case 'auto-bottom':
      return 2 * w + 2 * h + 4 * d;
    default:
      return 2 * (w + h);
  }
}
