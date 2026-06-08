/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, MouseEvent } from 'react';
import { 
  Play, Plus, Trash2, Sliders, ChevronDown, 
  Terminal, X, Info, Sparkles, CheckCircle2, AlertTriangle, Eye, EyeOff
} from 'lucide-react';
import { InitialCondition, GraphSettings, Preset } from '../types';
import { PRESETS } from '../presets';
import { compileFormula, solveODE, validateFormula } from '../utils/odeSolver';
import { Katex } from './Katex';

const PRESETS_LIST: Preset[] = PRESETS;

const COLOR_PALETTE = [
  '#3b82f6', // Bright Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber/Gold
  '#ec4899', // Pink
  '#8b5cf6', // Indigo/Purple
  '#f43f5e', // Rose/Red
  '#06b6d4', // Cyan
  '#84cc16'  // Lime Green
];

export function OdeSandbox() {
  // Preset state
  const [selectedPresetId, setSelectedPresetId] = useState<string>(PRESETS_LIST[0].id);
  
  // Formula State
  const [formula, setFormula] = useState<string>(PRESETS_LIST[0].formula);
  const [formulaError, setFormulaError] = useState<string | null>(null);
  
  // Conditions State
  const [initialConditions, setInitialConditions] = useState<InitialCondition[]>(() => 
    PRESETS_LIST[0].initialConditions.map((ic, i) => ({
      id: `init-${i}`,
      ...ic
    }))
  );
  
  // Custom points count for generating IDs
  const [pointsCounter, setPointsCounter] = useState(PRESETS_LIST[0].initialConditions.length);

  // Settings State
  const [settings, setSettings] = useState<GraphSettings>({
    xMin: -5,
    xMax: 5,
    yMin: -5,
    yMax: 5,
    stepSize: 0.04,
    gridDensity: 24,
    solver: 'rk4',
    showVectorArrows: true,
    normalizeVectors: true,
    maxSteps: 800
  });

  // Hover state on Canvas
  const [hoverCoord, setHoverCoord] = useState<{ x: number, y: number } | null>(null);
  const [hoverSlope, setHoverSlope] = useState<number | null>(null);

  // Add Coordinate manual form state
  const [newXInput, setNewXInput] = useState<string>('1.0');
  const [newYInput, setNewYInput] = useState<string>('1.0');

  // Canvas Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 600, height: 600 });

  // Handle preset loading
  const handleLoadPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = PRESETS_LIST.find(p => p.id === presetId);
    if (preset) {
      setFormula(preset.formula);
      setFormulaError(null);
      // Create new conditions with fresh React keys
      const newConds = preset.initialConditions.map((c, idx) => ({
        id: `init-p-${idx}-${Date.now()}`,
        ...c
      }));
      setInitialConditions(newConds);
      setPointsCounter(newConds.length);
      
      if (preset.settings) {
        setSettings(prev => ({
          ...prev,
          ...preset.settings
        }));
      }
    }
  };

  // Compile expression once when formula changes for validation
  useEffect(() => {
    const error = validateFormula(formula);
    setFormulaError(error);
  }, [formula]);

  // Track canvas container resize
  useEffect(() => {
    if (!containerRef.current) return;
    
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        // Keep it square and responsive
        const side = Math.max(320, Math.min(width, 700));
        setCanvasSize({ width: side, height: side });
      }
    });
    
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Solve all curves for current formula
  const compiledF = compileFormula(formula);

  // Main drawing engine
  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvasSize;
    const { xMin, xMax, yMin, yMax, gridDensity, stepSize, solver, showVectorArrows, normalizeVectors, maxSteps } = settings;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Apply high-DPI scaling if needed, but simple drawing is fine for dashboard
    // Convert math coordination to pixel positioning
    const toPxX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
    const toPxY = (y: number) => (1 - (y - yMin) / (yMax - yMin)) * height;

    // Draw Grid Lines
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)'; // light slate
    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas';

    // X-axis grid lines & numbers
    const xRange = xMax - xMin;
    const xStep = getGridIncrement(xRange);
    const startGridX = Math.ceil(xMin / xStep) * xStep;

    for (let x = startGridX; x <= xMax; x += xStep) {
      if (Math.abs(x) < 0.0001) continue; // skip 0 for main axes
      const px = toPxX(x);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();

      // Labels shadow
      ctx.fillStyle = 'rgba(100, 116, 139, 0.7)';
      ctx.fillText(x.toFixed(xStep < 1 ? 1 : 0), px - 10, height - 8);
    }

    // Y-axis grid lines & numbers
    const yRange = yMax - yMin;
    const yStep = getGridIncrement(yRange);
    const startGridY = Math.ceil(yMin / yStep) * yStep;

    for (let y = startGridY; y <= yMax; y += yStep) {
      if (Math.abs(y) < 0.0001) continue; // skip 0
      const py = toPxY(y);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();

      ctx.fillStyle = 'rgba(100, 116, 139, 0.7)';
      ctx.fillText(y.toFixed(yStep < 1 ? 1 : 0), 8, py + 4);
    }

    // Draw Primary Axes (X and Y axis lines)
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
    const zeroX = toPxX(0);
    const zeroY = toPxY(0);

    // DRAW Y AXIS
    if (zeroX >= 0 && zeroX <= width) {
      ctx.beginPath();
      ctx.moveTo(zeroX, 0);
      ctx.lineTo(zeroX, height);
      ctx.stroke();
    }

    // DRAW X AXIS
    if (zeroY >= 0 && zeroY <= height) {
      ctx.beginPath();
      ctx.moveTo(0, zeroY);
      ctx.lineTo(width, zeroY);
      ctx.stroke();
    }

    // 1. Draw Direction Field (slope field vectors)
    if (compiledF) {
      ctx.lineWidth = 1.2;
      const xGridSize = (xMax - xMin) / gridDensity;
      const yGridSize = (yMax - yMin) / gridDensity;

      for (let i = 0; i <= gridDensity; i++) {
        const x = xMin + i * xGridSize;
        const px = toPxX(x);

        for (let j = 0; j <= gridDensity; j++) {
          const y = yMin + j * yGridSize;
          const py = toPxY(y);

          const slope = compiledF(x, y);
          if (isNaN(slope) || !isFinite(slope)) continue;

          // Compute slope angle
          const angle = Math.atan(slope);
          
          // Vector magnitude / length
          // Standard vector length in pixels
          const maxSegmentLen = Math.min(width, height) / (gridDensity * 1.6);
          const pxLen = maxSegmentLen;

          const dx = pxLen * Math.cos(angle);
          const dy = pxLen * Math.sin(angle); // Screen coordinates: negative dy is upwards

          const xStart = px - dx / 2;
          const yStart = py + dy / 2; // invert because screen Y increases downwards
          const xEnd = px + dx / 2;
          const yEnd = py - dy / 2;

          // Aesthetic color-coding based on slope
          // Highly positive: Warm orange/red; Flat: light gray/teal; Negative: cold blue/purple
          const slopeIntensity = Math.atan(slope) / (Math.PI / 2); // standardizes is in [-1, 1] range
          
          let vectorStrokeColor = '';
          if (slopeIntensity > 0) {
            // blend between Gray/Green and Red/Amber
            const r = Math.round(100 + slopeIntensity * 140);
            const g = Math.round(100 - slopeIntensity * 40);
            const b = Math.round(180 - slopeIntensity * 120);
            vectorStrokeColor = `rgba(${r}, ${g}, ${b}, 0.55)`;
          } else {
            // blend between Teal and deep blue/indigo
            const absIntensity = Math.abs(slopeIntensity);
            const r = Math.round(80 - absIntensity * 40);
            const g = Math.round(120 - absIntensity * 60);
            const b = Math.round(160 + absIntensity * 95);
            vectorStrokeColor = `rgba(${r}, ${g}, ${b}, 0.55)`;
          }

          ctx.strokeStyle = vectorStrokeColor;

          // Draw Segment
          ctx.beginPath();
          ctx.moveTo(xStart, yStart);
          ctx.lineTo(xEnd, yEnd);
          ctx.stroke();

          // Optionally, draw a little tiny dot representing direction source
          if (showVectorArrows) {
            ctx.fillStyle = vectorStrokeColor;
            ctx.beginPath();
            ctx.arc(xEnd, yEnd, 1.5, 0, 2 * Math.PI);
            ctx.fill();
          }
        }
      }
    }

    // 2. Draw Cauchy Integral Curves
    if (compiledF) {
      initialConditions.forEach((ic) => {
        const points = solveODE(
          compiledF,
          ic.x,
          ic.y,
          xMin,
          xMax,
          yMin,
          yMax,
          solver,
          stepSize,
          maxSteps
        );

        if (points.length < 2) return;

        ctx.lineWidth = 3.5;
        ctx.strokeStyle = ic.color;
        
        // Glow effect
        ctx.shadowColor = ic.color;
        ctx.shadowBlur = 4;

        ctx.beginPath();
        let isFirst = true;

        points.forEach((pt) => {
          const px = toPxX(pt.x);
          const py = toPxY(pt.y);

          // Prevent canvas trace overflow
          if (isFinite(px) && isFinite(py)) {
            if (isFirst) {
              ctx.moveTo(px, py);
              isFirst = false;
            } else {
              ctx.lineTo(px, py);
            }
          }
        });

        ctx.stroke();
        
        // Reset Shadow for next items
        ctx.shadowBlur = 0;
      });

      // 3. Draw Initial conditions orbits (glowing circles)
      initialConditions.forEach((ic) => {
        const px = toPxX(ic.x);
        const py = toPxY(ic.y);

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          // outer glow ring
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.strokeStyle = ic.color;
          ctx.lineWidth = 2.5;

          ctx.beginPath();
          ctx.arc(px, py, 6, 0, 2 * Math.PI);
          ctx.fill();
          ctx.stroke();

          // inner iris
          ctx.fillStyle = ic.color;
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, 2 * Math.PI);
          ctx.fill();
        }
      });
    }

    // 4. Draw Cursor Hover Realtime preview element
    if (hoverCoord && compiledF) {
      const hpx = toPxX(hoverCoord.x);
      const hpy = toPxY(hoverCoord.y);

      if (hpx >= 0 && hpx <= width && hpy >= 0 && hpy <= height) {
        const slope = hoverSlope !== null ? hoverSlope : compiledF(hoverCoord.x, hoverCoord.y);

        if (!isNaN(slope) && isFinite(slope)) {
          const angle = Math.atan(slope);
          const previewLen = Math.min(width, height) / 15; // larger line

          const dx = previewLen * Math.cos(angle);
          const dy = previewLen * Math.sin(angle);

          const startX = hpx - dx;
          const startY = hpy + dy; // invert for screen coord
          const endX = hpx + dx;
          const endY = hpy - dy;

          // Draw real-time tangent
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#a855f7'; // purple glow
          ctx.shadowColor = '#c084fc';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(endX, endY);
          ctx.stroke();

          // central cursor orbit dot
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#a855f7';
          ctx.beginPath();
          ctx.arc(hpx, hpy, 4, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    }
  };

  useEffect(() => {
    drawCanvas();
  }, [canvasSize, settings, initialConditions, formula, formulaError, hoverCoord, hoverSlope]);

  // Helper routine to adaptively select grid spacing numbers based on limits
  const getGridIncrement = (range: number): number => {
    if (range <= 2) return 0.2;
    if (range <= 5) return 0.5;
    if (range <= 14) return 1.0;
    if (range <= 30) return 2.0;
    return 5.0;
  };

  // Canvas Coordinate Mapping Helpers
  const handleCanvasMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !compiledF) return;

    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const { xMin, xMax, yMin, yMax } = settings;
    const { width, height } = canvasSize;

    // Convert pixel coordinate to mathematical grid values
    const mathX = xMin + (px / width) * (xMax - xMin);
    const mathY = yMin + (1 - py / height) * (yMax - yMin);

    setHoverCoord({ x: mathX, y: mathY });

    const computedSlope = compiledF(mathX, mathY);
    setHoverSlope(isNaN(computedSlope) || !isFinite(computedSlope) ? null : computedSlope);
  };

  const handleCanvasMouseLeave = () => {
    setHoverCoord(null);
    setHoverSlope(null);
  };

  // Click on Canvas adds initial condition!
  const handleCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
    if (formulaError || !hoverCoord || !compiledF) return;

    // pick color sequentially based on point size
    const color = COLOR_PALETTE[initialConditions.length % COLOR_PALETTE.length];
    const newId = `init-click-${Date.now()}`;
    
    const newIc: InitialCondition = {
      id: newId,
      x: parseFloat(hoverCoord.x.toFixed(3)),
      y: parseFloat(hoverCoord.y.toFixed(3)),
      color
    };

    setInitialConditions((prev) => [...prev, newIc]);
    setPointsCounter((prev) => prev + 1);
  };

  // Manual Addition via control field
  const handleAddManualPoint = () => {
    const x = parseFloat(newXInput);
    const y = parseFloat(newYInput);
    if (isNaN(x) || isNaN(y)) return;

    const color = COLOR_PALETTE[initialConditions.length % COLOR_PALETTE.length];
    const newId = `init-manual-${Date.now()}`;

    const newIc: InitialCondition = {
      id: newId,
      x,
      y,
      color
    };

    setInitialConditions((prev) => [...prev, newIc]);
    setPointsCounter((prev) => prev + 1);
  };

  // Delete individual point
  const handleDeletePoint = (id: string) => {
    setInitialConditions((prev) => prev.filter(ic => ic.id !== id));
  };

  // Clear all points
  const handleClearAllPoints = () => {
    setInitialConditions([]);
  };

  // Set coordinate values dynamically in initialPoints text inputs
  const handlePointCoordChange = (id: string, field: 'x' | 'y', value: string) => {
    const parsed = parseFloat(value);
    setInitialConditions(prev => prev.map(ic => {
      if (ic.id === id) {
        return {
          ...ic,
          [field]: isNaN(parsed) ? ic[field] : parsed
        };
      }
      return ic;
    }));
  };

  // Redraw whenever canvas size or dependencies change
  useEffect(() => {
    drawCanvas();
  }, [canvasSize, settings, initialConditions, formula, hoverCoord, hoverSlope]);

  return (
    <div id="ode-sandbox-container" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* LEFT COLUMN: Editor and controls (occupies 5 columns) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* PRESET CHIPS */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            Шаблоны Уравнений (Пресеты)
          </label>
          <div id="presets-chips" className="flex flex-wrap gap-2">
            {PRESETS_LIST.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handleLoadPreset(preset.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-xl transition border text-left ${
                  selectedPresetId === preset.id
                    ? 'bg-blue-600 text-white border-blue-600 dark:bg-blue-600 dark:border-blue-600 shadow-sm shadow-blue-500/10'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:bg-slate-850 dark:hover:border-slate-700'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* SleeK VS Code Theme IDE Compiler Editor */}
        <div id="ide-editor-card" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-300 overflow-hidden shadow-xl font-mono text-sm">
          
          {/* Header Bar */}
          <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Terminal className="h-4 w-4 text-blue-400" />
              <span className="text-xs font-bold text-slate-300 uppercase tracking-widest font-sans">
                Редактор ОДУ
              </span>
            </div>
            
            <div className="flex items-center space-x-1.5 text-[10px] text-slate-500 font-sans">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>JS COMPILE: READY</span>
            </div>
          </div>

          {/* Actual Code Space */}
          <div className="p-4 space-y-1 bg-slate-950 font-mono select-none">
            {/* line 1 */}
            <div className="flex text-slate-600 gap-3">
              <span className="w-5 text-right select-none">1</span>
              <span className="text-blue-400">/**</span>
            </div>
            {/* line 2 */}
            <div className="flex text-slate-600 gap-3">
              <span className="w-5 text-right select-none">2</span>
              <span> * Описание: dy/dx = f(x, y)</span>
            </div>
            {/* line 3 */}
            <div className="flex text-slate-600 gap-3">
              <span className="w-5 text-right select-none">3</span>
              <span> * Введите выражение, используя математические операторы и переменные x, y.</span>
            </div>
            {/* line 4 */}
            <div className="flex text-slate-600 gap-3">
              <span className="w-5 text-right">4</span>
              <span className="text-blue-400"> */</span>
            </div>
            {/* line 5 (The Input function definition) */}
            <div className="flex text-slate-300 gap-3 items-center pt-2">
              <span className="w-5 text-right text-slate-600">5</span>
              <div className="flex flex-wrap items-center gap-1 leading-normal w-full overflow-hidden text-slate-400">
                <span className="text-pink-500 font-semibold">function</span>
                <span className="text-blue-400">f</span>
                <span>(</span>
                <span className="text-orange-400 font-medium">x</span>
                <span>,</span>
                <span className="text-orange-400 font-medium">y</span>
                <span>) &#123;</span>
              </div>
            </div>
            
            {/* line 6 (The actual input field) */}
            <div className="flex text-slate-300 gap-3 items-center py-1">
              <span className="w-5 text-right text-slate-600">6</span>
              <div className="flex items-center gap-2 pl-4 w-full">
                <span className="text-pink-500 font-semibold">return</span>
                
                {/* Mathematical expression writer input */}
                <input
                  id="formula-editor-input"
                  type="text"
                  value={formula}
                  onChange={(e) => setFormula(e.target.value)}
                  className={`flex-1 bg-slate-900 border ${
                    formulaError ? 'border-rose-500/80 focus:ring-rose-500/30' : 'border-blue-500/40 focus:ring-blue-500/20'
                  } text-white font-mono rounded-lg px-3 py-1.5 focus:outline-none focus:ring-4 transition duration-250`}
                  placeholder="y - x"
                  autoComplete="off"
                  spellCheck="false"
                />
                
                <span className="text-slate-400">;</span>
              </div>
            </div>

            {/* line 7 (The closure) */}
            <div className="flex text-slate-300 gap-3 items-center">
              <span className="w-5 text-right text-slate-600">7</span>
              <div className="pl-0 text-slate-400">
                <span>&#125;</span>
              </div>
            </div>
          </div>

          {/* Compilation Feedback log */}
          <div className="bg-slate-900 border-t border-slate-800 px-4 py-2.5 flex items-center justify-between text-xs font-sans">
            {formulaError ? (
              <div id="compiler-error-msg" className="flex items-center space-x-2 text-rose-400">
                <AlertTriangle className="h-4 w-4 text-rose-400 flex-shrink-0" />
                <span className="truncate">{formulaError}</span>
              </div>
            ) : (
              <div id="compiler-success-msg" className="flex items-center space-x-2 text-emerald-400">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span>Компиляция успешна! dy/dx = f(x, y) готов.</span>
              </div>
            )}
          </div>
        </div>

        {/* Preset Description */}
        {PRESETS_LIST.find(p => p.id === selectedPresetId)?.formula === formula && (
          <div className="p-4 rounded-2xl bg-blue-50/40 dark:bg-slate-950/20 border border-blue-100/30 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
            <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Info className="h-4 w-4 text-blue-500" />
              О пресете: "{PRESETS_LIST.find(p => p.id === selectedPresetId)?.name}"
            </p>
            <p className="leading-relaxed">
              {PRESETS_LIST.find(p => p.id === selectedPresetId)?.description}
            </p>
          </div>
        )}

        {/* PARAMETERS AND PRESETS ADJUSTMENTS (Sliders) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 space-y-5 shadow-sm">
          <div className="flex items-center space-x-2">
            <Sliders className="h-4 w-4 text-blue-500" />
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Параметры симуляции
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Solver type selector */}
            <div className="col-span-2 sm:col-span-1 space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Метод численного решения</label>
              <select
                id="solver-type-selector"
                value={settings.solver}
                onChange={(e) => setSettings(prev => ({ ...prev, solver: e.target.value as any }))}
                className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 cursor-pointer"
              >
                <option value="rk4">Рунге-Кутта 4-го порядка (RK4)</option>
                <option value="euler">Метод Эйлера (I порядок)</option>
              </select>
            </div>

            {/* Grid density selector */}
            <div className="col-span-2 sm:col-span-1 space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Плотность поля направлений</label>
              <select
                id="grid-density-selector"
                value={settings.gridDensity}
                onChange={(e) => setSettings(prev => ({ ...prev, gridDensity: parseInt(e.target.value) }))}
                className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 cursor-pointer"
              >
                <option value="16">Редкое (16 x 16)</option>
                <option value="24">Обычное (24 x 24)</option>
                <option value="32">Плотное (32 x 32)</option>
                <option value="40">Сверхплотное (40 x 40)</option>
              </select>
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            {/* Step size */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Шаг численного интегрирования (h)</span>
                <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-blue-500 text-xs font-bold">{settings.stepSize}</span>
              </div>
              <input
                id="step-size-slider"
                type="range"
                min="0.005"
                max="0.2"
                step="0.005"
                value={settings.stepSize}
                onChange={(e) => setSettings(prev => ({ ...prev, stepSize: parseFloat(e.target.value) }))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
            
            {/* View Limits adjustment bounds */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block pb-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                Пределы отображения графика
              </span>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-mono block">xMin</span>
                  <input
                    type="number"
                    step="1"
                    value={settings.xMin}
                    onChange={(e) => setSettings(prev => ({ ...prev, xMin: parseInt(e.target.value) || -5 }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-lg py-1 px-2 text-xs font-mono text-center"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-mono block">xMax</span>
                  <input
                    type="number"
                    step="1"
                    value={settings.xMax}
                    onChange={(e) => setSettings(prev => ({ ...prev, xMax: parseInt(e.target.value) || 5 }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-lg py-1 px-2 text-xs font-mono text-center"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-mono block">yMin</span>
                  <input
                    type="number"
                    step="1"
                    value={settings.yMin}
                    onChange={(e) => setSettings(prev => ({ ...prev, yMin: parseInt(e.target.value) || -5 }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-lg py-1 px-2 text-xs font-mono text-center"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-mono block">yMax</span>
                  <input
                    type="number"
                    step="1"
                    value={settings.yMax}
                    onChange={(e) => setSettings(prev => ({ ...prev, yMax: parseInt(e.target.value) || 5 }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-lg py-1 px-2 text-xs font-mono text-center"
                  />
                </div>
              </div>
            </div>

            {/* Checkbox options */}
            <div className="flex flex-wrap items-center gap-4 text-xs select-none">
              <label className="flex items-center space-x-2 text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showVectorArrows}
                  onChange={(e) => setSettings(prev => ({ ...prev, showVectorArrows: e.target.checked }))}
                  className="rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 accent-blue-500"
                />
                <span>Показывать направление векторов</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Interactive plotting canvas and point managers (occupies 7 columns) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* INTERACTIVE COORDINATE GRID */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm overflow-hidden flex flex-col transition-all duration-300">
          
          {/* Chart title bar */}
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">
                Интерактивная фазовая плоскость
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                <Sparkles className="h-3 w-3 text-blue-500 animate-bounce" />
                Кликните в любой точке плоскости для построения интегральной кривой
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                id="clear-all-curves"
                onClick={handleClearAllPoints}
                className="text-xs px-2.5 py-1.5 font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/10 rounded-xl transition cursor-pointer"
                title="Очистить все начальные условия"
              >
                Очистить кривые
              </button>
            </div>
          </div>

          {/* MAIN CANVAS ELEMENT CONTAINER */}
          <div 
            ref={containerRef} 
            className="flex-1 min-h-[350px] relative bg-slate-950 flex items-center justify-center p-2"
          >
            <canvas
              ref={canvasRef}
              width={canvasSize.width}
              height={canvasSize.height}
              onMouseMove={handleCanvasMouseMove}
              onMouseLeave={handleCanvasMouseLeave}
              onClick={handleCanvasClick}
              className="bg-slate-950 rounded-2xl cursor-crosshair border border-slate-800 shadow-inner"
            />

            {/* Float Coordinates Indicator popup info */}
            {hoverCoord && compiledF && (
              <div 
                id="canvas-coordinates-indicator"
                className="absolute top-4 right-4 bg-slate-900/95 border border-blue-500/20 backdrop-blur text-white text-xs py-2 px-3.5 rounded-xl font-mono space-y-1 pointer-events-none shadow-xl border-t-blue-400/30"
              >
                <div className="flex justify-between gap-5 leading-none">
                  <span className="text-slate-400">x:</span>
                  <span className="font-semibold">{hoverCoord.x.toFixed(3)}</span>
                </div>
                <div className="flex justify-between gap-5 leading-none">
                  <span className="text-slate-400">y:</span>
                  <span className="font-semibold">{hoverCoord.y.toFixed(3)}</span>
                </div>
                <hr className="border-slate-800" />
                <div className="flex justify-between gap-5 leading-none pt-0.5">
                  <span className="text-blue-400">dy/dx:</span>
                  <span className="font-semibold text-blue-300">
                    {hoverSlope !== null ? hoverSlope.toFixed(3) : 'NaN'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Bottom helper stats bar */}
          <div className="bg-slate-50/50 dark:bg-slate-950/20 px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 flex justify-between gap-6 overflow-x-auto text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="shrink-0 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
              Шаг: <strong className="text-slate-700 dark:text-slate-300 font-mono">{settings.stepSize}</strong>
            </span>
            <span className="shrink-0 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              Задействовано кривых: <strong className="text-slate-700 dark:text-slate-300">{initialConditions.length}</strong>
            </span>
            <span className="shrink-0 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
              Интервал X: <strong className="text-slate-700 dark:text-slate-300 font-mono">[{settings.xMin}, {settings.xMax}]</strong>
            </span>
            <span className="shrink-0 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-pink-500"></span>
              Интервал Y: <strong className="text-slate-700 dark:text-slate-300 font-mono">[{settings.yMin}, {settings.yMax}]</strong>
            </span>
          </div>
        </div>

        {/* CAUCHY PROBLEMS MANAGER */}
        <div id="points-manager-card" className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-4 transition-all duration-300">
          
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-blue-500" />
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Начальные точки задачи Коши
              </h3>
            </div>
            
            <span className="text-xs font-semibold text-slate-400 font-mono">
              Count: {initialConditions.length}
            </span>
          </div>

          {/* Coordinates grid lists */}
          {initialConditions.length === 0 ? (
            <div id="no-conditions-state" className="p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-slate-400 dark:text-slate-500 text-xs space-y-2">
              <p>Начальные условия ещё не добавлены.</p>
              <p>Кликните в любом месте выше по интерактивной плоскости или воспользуйтесь формой ниже для ручного ввода!</p>
            </div>
          ) : (
            <div id="conditions-scroller" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3 max-h-[220px] overflow-y-auto pr-1">
              {initialConditions.map((ic) => (
                <div 
                  key={ic.id}
                  className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/20 hover:border-slate-200 dark:hover:border-slate-700 transition"
                >
                  <div className="flex items-center space-x-3 w-full">
                    {/* Color indicator bulb */}
                    <div 
                      className="h-3 w-3 rounded-full flex-shrink-0 border border-white"
                      style={{ backgroundColor: ic.color, boxShadow: `0 0 8px ${ic.color}` }}
                    />
                    
                    {/* X input field wrapper */}
                    <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                      <span className="font-mono">X₀:</span>
                      <input 
                        type="number"
                        step="0.1"
                        value={ic.x}
                        onChange={(e) => handlePointCoordChange(ic.id, 'x', e.target.value)}
                        className="w-16 px-1.5 py-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-lg text-xs font-mono text-center"
                      />
                    </div>
                    
                    {/* Y input field wrapper */}
                    <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                      <span className="font-mono">Y₀:</span>
                      <input 
                        type="number"
                        step="0.1"
                        value={ic.y}
                        onChange={(e) => handlePointCoordChange(ic.id, 'y', e.target.value)}
                        className="w-16 px-1.5 py-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-lg text-xs font-mono text-center"
                      />
                    </div>
                  </div>

                  {/* Remove Point action */}
                  <button
                    onClick={() => handleDeletePoint(ic.id)}
                    className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 p-1.5 rounded-lg transition"
                    title="Удалить это начальное условие"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Quick Manual Point Adder Form */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block w-full">
              Добавить точку вручную
            </span>

            {/* add coordinates inputs definition */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono text-slate-400">X₀:</span>
              <input
                id="manual-add-x"
                type="text"
                value={newXInput}
                onChange={(e) => setNewXInput(e.target.value)}
                className="w-[70px] bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-xl px-2 py-1.5 text-xs font-mono text-center"
                placeholder="1.0"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono text-slate-400">Y₀:</span>
              <input
                id="manual-add-y"
                type="text"
                value={newYInput}
                onChange={(e) => setNewYInput(e.target.value)}
                className="w-[70px] bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-xl px-2 py-1.5 text-xs font-mono text-center"
                placeholder="1.0"
              />
            </div>

            <button
              id="add-manual-point-btn"
              onClick={handleAddManualPoint}
              className="px-3.5 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition flex items-center space-x-1.5 shadow-sm shadow-blue-500/10 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Добавить точку</span>
            </button>
          </div>
        </div>

        {/* Sleek Theme Numerical Status Console */}
        <div id="numerical-status-console" className="bg-slate-900 rounded-2xl p-5 flex flex-col sm:flex-row gap-6 border border-slate-800 shadow-xl text-slate-300">
          <div className="flex-1 flex flex-col justify-center">
            <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1 font-mono">
              Numerical Status — Консоль численного анализа
            </span>
            <div className="text-slate-100 text-sm font-medium">
              Интеграция: Метод {settings.solver === 'rk4' ? 'Рунге-Кутты 4-го порядка (RK4)' : 'Эйлера'} • Стабильно
            </div>
            {/* Progress bar */}
            <div className="mt-2.5 w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${initialConditions.length > 0 ? Math.min(100, 30 + initialConditions.length * 15) : 0}%` }}
              ></div>
            </div>
          </div>
          
          <div className="hidden sm:block w-px bg-slate-800"></div>
          
          <div className="flex items-center justify-between sm:justify-start gap-8">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-sans">Итераций</span>
              <span className="text-white font-mono text-lg font-bold">{(settings.maxSteps).toLocaleString()}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-sans">Шаг h</span>
              <span className="text-white font-mono text-lg font-bold">{settings.stepSize}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
