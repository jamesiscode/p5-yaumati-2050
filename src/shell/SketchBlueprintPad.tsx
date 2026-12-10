import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, RotateCcw, Stamp, Trash2 } from 'lucide-react';

export interface BlueprintStamp {
  id: string;
  label: string;
  shortTag: string;
  color: string;
}

export const BLUEPRINT_STAMPS: BlueprintStamp[] = [
  { id: 'tree', label: 'Rooftop Garden', shortTag: 'ECO TREE', color: '#059669' },
  { id: 'solar', label: 'Solar Lamp', shortTag: 'SOLAR', color: '#D97706' },
  { id: 'elevator', label: 'Street Elevator', shortTag: 'LIFT', color: '#0284C7' },
  { id: 'ramp', label: 'Wide Ramp', shortTag: 'RAMP', color: '#0891B2' },
  { id: 'heritage', label: 'Heritage Arch', shortTag: '1913 ARCH', color: '#B91C1C' },
  { id: 'bench', label: 'Shaded Bench', shortTag: 'BENCH', color: '#4F46E5' },
];

const PEN_COLORS = [
  { id: 'slate', hex: '#0F172A', label: 'Ink' },
  { id: 'sky', hex: '#0284C7', label: 'Teal' },
  { id: 'emerald', hex: '#059669', label: 'Eco' },
  { id: 'amber', hex: '#D97706', label: 'Solar' },
  { id: 'crimson', hex: '#B91C1C', label: 'Heritage' },
];

interface SketchBlueprintPadProps {
  value: string;
  onChange: (dataUrl: string) => void;
  variant?: 'blueprint' | 'mini';
  readOnly?: boolean;
  printBlank?: boolean;
  spotLabel?: string;
}

function drawGridBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isBlueprint: boolean,
) {
  ctx.save();
  ctx.fillStyle = isBlueprint ? '#F8FAFC' : '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  if (isBlueprint) {
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.14)';
    ctx.lineWidth = 1;
    const step = 24;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // Horizon guide line
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(12, h - 54);
    ctx.lineTo(w - 12, h - 54);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawStampIcon(
  ctx: CanvasRenderingContext2D,
  stamp: BlueprintStamp,
  x: number,
  y: number,
) {
  ctx.save();
  ctx.translate(x, y);

  // Crisp circular badge backdrop
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = stamp.color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-28, -28, 56, 46, 10);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = stamp.color;
  ctx.fillStyle = stamp.color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (stamp.id) {
    case 'tree': {
      ctx.beginPath();
      ctx.arc(0, -11, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350F';
      ctx.fillRect(-3, -2, 6, 12);
      break;
    }
    case 'solar': {
      ctx.beginPath();
      ctx.arc(0, -10, 7, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i += 1) {
        const angle = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * 10, -10 + Math.sin(angle) * 10);
        ctx.lineTo(Math.cos(angle) * 14, -10 + Math.sin(angle) * 14);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(0, 12);
      ctx.stroke();
      break;
    }
    case 'elevator': {
      ctx.strokeRect(-11, -18, 22, 26);
      ctx.beginPath();
      ctx.moveTo(-4, -9);
      ctx.lineTo(0, -14);
      ctx.lineTo(4, -9);
      ctx.moveTo(-4, 0);
      ctx.lineTo(0, 5);
      ctx.lineTo(4, 0);
      ctx.stroke();
      break;
    }
    case 'ramp': {
      ctx.beginPath();
      ctx.moveTo(-15, 8);
      ctx.lineTo(15, 8);
      ctx.lineTo(15, -10);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, 2);
      ctx.lineTo(8, -9);
      ctx.stroke();
      break;
    }
    case 'heritage': {
      ctx.beginPath();
      ctx.moveTo(-14, 10);
      ctx.lineTo(-14, -6);
      ctx.arc(0, -6, 14, Math.PI, 0, false);
      ctx.lineTo(14, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-18, -14);
      ctx.quadraticCurveTo(0, -24, 18, -14);
      ctx.stroke();
      break;
    }
    case 'bench': {
      ctx.beginPath();
      ctx.moveTo(-15, -4);
      ctx.lineTo(15, -4);
      ctx.moveTo(-13, -11);
      ctx.lineTo(13, -11);
      ctx.moveTo(-11, -11);
      ctx.lineTo(-11, 10);
      ctx.moveTo(11, -11);
      ctx.lineTo(11, 10);
      ctx.stroke();
      break;
    }
    default:
      break;
  }

  // Label pill underneath
  ctx.fillStyle = stamp.color;
  ctx.beginPath();
  ctx.roundRect(-34, 15, 68, 15, 4);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 8.5px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stamp.shortTag, 0, 22.5);

  ctx.restore();
}

/**
 * Generates a neat Teacher Demo 2050 Blueprint PNG data URL for WS 4 demo mode.
 */
export function generateDemoBlueprintDataUrl(): string {
  if (typeof document === 'undefined') return '';
  const w = 560;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  drawGridBackground(ctx, w, h, true);

  // Draw a sample 2050 Fruit Market Eco + Caring + Heritage blueprint
  // Ground pedestrian walkway
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, h - 54, w, 54);
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h - 54);
  ctx.lineTo(w, h - 54);
  ctx.stroke();

  // Historic 1913 Brick Market Arch building
  ctx.fillStyle = '#FEE2E2';
  ctx.strokeStyle = '#B91C1C';
  ctx.lineWidth = 2.5;
  ctx.fillRect(46, 130, 170, 136);
  ctx.strokeRect(46, 130, 170, 136);

  // Rooftop garden canopy on top of market
  ctx.fillStyle = '#DCFCE7';
  ctx.strokeStyle = '#059669';
  ctx.fillRect(38, 104, 186, 26);
  ctx.strokeRect(38, 104, 186, 26);

  // Modern Glass Community Hub & Vertical Forest tower
  ctx.fillStyle = '#E0F2FE';
  ctx.strokeStyle = '#0284C7';
  ctx.fillRect(285, 68, 165, 198);
  ctx.strokeRect(285, 68, 165, 198);

  // Connecting shaded sky-walk
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#D97706';
  ctx.fillRect(216, 148, 69, 20);
  ctx.strokeRect(216, 148, 69, 20);

  // Place crisp stamps
  drawStampIcon(ctx, BLUEPRINT_STAMPS[0], 130, 82); // Rooftop Garden
  drawStampIcon(ctx, BLUEPRINT_STAMPS[4], 130, 205); // 1913 Arch
  drawStampIcon(ctx, BLUEPRINT_STAMPS[1], 250, 114); // Solar
  drawStampIcon(ctx, BLUEPRINT_STAMPS[2], 368, 142); // Street Elevator
  drawStampIcon(ctx, BLUEPRINT_STAMPS[3], 492, 232); // Wide Ramp
  drawStampIcon(ctx, BLUEPRINT_STAMPS[5], 252, 240); // Shaded Bench

  // Title caption
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 12px "Outfit", sans-serif';
  ctx.fillText('DEMO MODEL: 2050 Fruit Market Eco & Heritage Hub', 16, 24);

  return canvas.toDataURL('image/png');
}

export const SketchBlueprintPad: React.FC<SketchBlueprintPadProps> = ({
  value,
  onChange,
  variant = 'blueprint',
  readOnly = false,
  printBlank = false,
  spotLabel,
}) => {
  const isBlueprint = variant === 'blueprint';
  const width = isBlueprint ? 560 : 240;
  const height = isBlueprint ? 320 : 128;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<string[]>([]);

  const [tool, setTool] = useState<'pen' | 'eraser' | 'stamp'>('pen');
  const [penColor, setPenColor] = useState<string>('#0F172A');
  const [penSize, setPenSize] = useState<number>(isBlueprint ? 3 : 2.5);
  const [activeStampId, setActiveStampId] = useState<string>('tree');
  const [historyLen, setHistoryLen] = useState<number>(0);

  const renderCanvasFromValue = useCallback(
    (imgUrl: string) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      drawGridBackground(ctx, width, height, isBlueprint);

      if (!imgUrl) return;
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
      };
      img.src = imgUrl;
    },
    [width, height, isBlueprint],
  );

  useEffect(() => {
    renderCanvasFromValue(value);
  }, [value, renderCanvasFromValue]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * width,
      y: ((e.clientY - rect.top) / rect.height) * height,
    };
  };

  const pushHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    historyRef.current = [...historyRef.current.slice(-14), canvas.toDataURL('image/png')];
    setHistoryLen(historyRef.current.length);
  };

  const commitCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange(canvas.toDataURL('image/png'));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const pt = getCoords(e);
    pushHistory();

    if (tool === 'stamp' && isBlueprint) {
      const stamp = BLUEPRINT_STAMPS.find((s) => s.id === activeStampId) || BLUEPRINT_STAMPS[0];
      drawStampIcon(ctx, stamp, pt.x, pt.y);
      commitCanvas();
      return;
    }

    drawingRef.current = true;
    lastPointRef.current = pt;

    // Draw initial dot
    ctx.beginPath();
    ctx.fillStyle = tool === 'eraser' ? (isBlueprint ? '#F8FAFC' : '#FFFFFF') : penColor;
    const radius = tool === 'eraser' ? 9 : penSize / 2;
    ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || readOnly) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !lastPointRef.current) return;

    const pt = getCoords(e);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = tool === 'eraser' ? (isBlueprint ? '#F8FAFC' : '#FFFFFF') : penColor;
    ctx.lineWidth = tool === 'eraser' ? 18 : penSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    commitCanvas();
  };

  const handleUndo = () => {
    if (historyRef.current.length === 0) return;
    const prev = historyRef.current.pop() || '';
    setHistoryLen(historyRef.current.length);
    onChange(prev);
  };

  const handleClear = () => {
    pushHistory();
    onChange('');
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) drawGridBackground(ctx, width, height, isBlueprint);
    }
  };

  if (printBlank) {
    return (
      <div
        className={`w-full rounded-lg border-2 border-dashed border-slate-500 bg-white flex flex-col justify-between p-3 ${
          isBlueprint ? 'min-h-[250px]' : 'min-h-[82px]'
        }`}
      >
        <span className="text-xs font-semibold text-slate-600">
          {isBlueprint
            ? `Draw & Label Your 2050 Design Here${spotLabel ? ` (${spotLabel})` : ''} — Include Eco, Caring & Heritage features:`
            : 'Quick sketch:'}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Drawing Toolbar (Hidden in print and readOnly) */}
      {!readOnly && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTool('pen')}
              className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                tool === 'pen'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Draw</span>
            </button>

            {isBlueprint && (
              <button
                type="button"
                onClick={() => setTool('stamp')}
                className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  tool === 'stamp'
                    ? 'bg-sky-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Stamp className="w-3.5 h-3.5" />
                <span>2050 Stamps</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setTool('eraser')}
              className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                tool === 'eraser'
                  ? 'bg-rose-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              {isBlueprint && <span>Erase</span>}
            </button>

            {tool === 'pen' && (
              <div className="flex items-center gap-1 pl-1.5 border-l border-slate-300">
                {PEN_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={c.label}
                    onClick={() => setPenColor(c.hex)}
                    className={`w-5 h-5 rounded-full cursor-pointer transition-transform ${
                      penColor === c.hex ? 'ring-2 ring-offset-1 ring-slate-900 scale-110' : ''
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                {isBlueprint && (
                  <button
                    type="button"
                    onClick={() => setPenSize((s) => (s >= 6 ? 2 : s + 2))}
                    className="ml-1 px-1.5 py-0.5 rounded bg-white border border-slate-300 font-mono text-[10px] font-bold text-slate-700 cursor-pointer"
                  >
                    {penSize}px
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyLen === 0}
              aria-label="Undo stroke"
              className="p-1.5 rounded bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear drawing"
              className="p-1.5 rounded bg-white border border-slate-300 text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Stamp Picker Row when Stamp tool is active */}
      {!readOnly && isBlueprint && tool === 'stamp' && (
        <div className="no-print flex flex-wrap items-center gap-1.5 bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-1.5">
          <span className="text-[11px] font-semibold text-sky-900 mr-1">Tap canvas to place:</span>
          {BLUEPRINT_STAMPS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setActiveStampId(st.id)}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer border transition-colors ${
                activeStampId === st.id
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-sky-400'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      )}

      {/* Canvas Surface */}
      <div className="relative rounded-lg border-2 border-slate-800 overflow-hidden bg-white">
        {isBlueprint && spotLabel && (
          <div className="absolute top-2 right-2 pointer-events-none px-2 py-0.5 rounded bg-slate-900/85 text-white font-mono text-[10px] font-semibold">
            Zone: {spotLabel}
          </div>
        )}
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`block w-full h-auto touch-none ${
            readOnly ? 'cursor-default' : tool === 'stamp' ? 'cursor-crosshair' : 'cursor-crosshair'
          }`}
        />
      </div>
    </div>
  );
};
