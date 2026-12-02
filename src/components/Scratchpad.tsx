import React, { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Trash2, Undo2 } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  color: string;
  width: number;
  isEraser: boolean;
  alpha: number;
}

interface ScratchpadProps {
  resetKey: string;
}

const PEN_OPTIONS = [
  { id: 'ink', label: '연필', color: '#1E293B', width: 3.2, alpha: 1 },
  { id: 'red', label: '빨강', color: '#EF4444', width: 3.2, alpha: 1 },
  { id: 'blue', label: '파랑', color: '#2563EB', width: 3.2, alpha: 1 },
  { id: 'hi', label: '형광펜', color: '#FACC15', width: 16, alpha: 0.4 },
];

export const Scratchpad: React.FC<ScratchpadProps> = ({ resetKey }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const currentStrokeRef = useRef<Stroke | null>(null);

  const [penId, setPenId] = useState<string>('ink');
  const [isEraser, setIsEraser] = useState(false);
  const [hasStrokes, setHasStrokes] = useState(false);

  const redraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    const drawList = currentStrokeRef.current
      ? [...strokesRef.current, currentStrokeRef.current]
      : strokesRef.current;

    for (const stroke of drawList) {
      if (stroke.points.length === 0) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = stroke.width;
      ctx.globalAlpha = stroke.alpha;
      if (stroke.isEraser) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = stroke.color;
      }

      ctx.beginPath();
      const pts = stroke.points;
      ctx.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 1) {
        ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
      } else {
        for (let i = 1; i < pts.length; i++) {
          const midX = (pts[i - 1].x + pts[i].x) / 2;
          const midY = (pts[i - 1].y + pts[i].y) / 2;
          ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, midX, midY);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  // Resize canvas cleanly to match container & DPR
  useEffect(() => {
    const syncSize = () => {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = wrap.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      redraw();
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  // Reset canvas when switching questions
  useEffect(() => {
    strokesRef.current = [];
    currentStrokeRef.current = null;
    setHasStrokes(false);
    redraw();
  }, [resetKey]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const activePen = PEN_OPTIONS.find((p) => p.id === penId) ?? PEN_OPTIONS[0];
    currentStrokeRef.current = {
      points: [getPoint(e)],
      color: activePen.color,
      width: isEraser ? 22 : activePen.width,
      isEraser,
      alpha: isEraser ? 1 : activePen.alpha,
    };
    setHasStrokes(true);
    redraw();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!currentStrokeRef.current) return;
    currentStrokeRef.current.points.push(getPoint(e));
    redraw();
  };

  const handlePointerUp = () => {
    if (!currentStrokeRef.current) return;
    strokesRef.current.push(currentStrokeRef.current);
    currentStrokeRef.current = null;
    redraw();
  };

  const handleUndo = () => {
    strokesRef.current.pop();
    setHasStrokes(strokesRef.current.length > 0);
    redraw();
  };

  const handleClear = () => {
    strokesRef.current = [];
    currentStrokeRef.current = null;
    setHasStrokes(false);
    redraw();
  };

  return (
    <aside className="scratchpad-card" aria-label="손글씨 연습장">
      <div className="scratchpad-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: '0.92rem' }}>
          <PenTool size={16} color="#FF6B4A" />
          <span>손글씨 연습장</span>
        </div>

        <div className="pen-colors">
          {PEN_OPTIONS.map((p) => (
            <button
              key={p.id}
              type="button"
              title={p.label}
              aria-label={p.label}
              className={`pen-dot ${!isEraser && penId === p.id ? 'active' : ''}`}
              onClick={() => {
                setPenId(p.id);
                setIsEraser(false);
              }}
            >
              <span className="pen-dot-inner" style={{ background: p.color }} />
            </button>
          ))}
          <button
            type="button"
            title="지우개"
            aria-label="지우개"
            className="btn btn-sm btn-secondary"
            style={{
              minHeight: 34,
              padding: '4px 10px',
              background: isEraser ? '#FEE2E2' : undefined,
              borderColor: isEraser ? '#EF4444' : undefined,
            }}
            onClick={() => setIsEraser((v) => !v)}
          >
            <Eraser size={16} />
          </button>
          <button
            type="button"
            title="되돌리기"
            aria-label="되돌리기"
            className="btn btn-sm btn-secondary"
            style={{ minHeight: 34, padding: '4px 10px' }}
            onClick={handleUndo}
          >
            <Undo2 size={16} />
          </button>
          <button
            type="button"
            title="모두 지우기"
            aria-label="모두 지우기"
            className="btn btn-sm btn-secondary"
            style={{ minHeight: 34, padding: '4px 10px' }}
            onClick={handleClear}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div ref={wrapRef} className="scratchpad-canvas-wrap">
        {!hasStrokes && (
          <div className="scratchpad-hint">
            펜이나 손가락으로 자유롭게<br />풀이 과정을 써 보세요 ✏️
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="scratchpad-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>
    </aside>
  );
};
