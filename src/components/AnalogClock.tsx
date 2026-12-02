import React, { useRef, useState } from 'react';

interface AnalogClockProps {
  hour: number;
  minute: number;
  size?: number;
  interactive?: boolean;
  mode?: 'minute-only' | 'both';
  mirrored?: boolean;
  showMinuteHelper?: boolean;
  borderColor?: string;
  onChange?: (hour: number, minute: number) => void;
}

export const AnalogClock: React.FC<AnalogClockProps> = ({
  hour,
  minute,
  size = 220,
  interactive = false,
  mode = 'minute-only',
  mirrored = false,
  showMinuteHelper = false,
  borderColor = '#60A5FA',
  onChange,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<'minute' | 'hour' | null>(null);
  const [activeHand, setActiveHand] = useState<'minute' | 'hour'>('minute');

  const normH = ((hour % 12) + 12) % 12 || 12;
  const normM = ((minute % 60) + 60) % 60;

  const minuteAngle = normM * 6;
  const hourAngle = ((normH % 12) + normM / 60) * 30;

  const getAngleFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    const dy = clientY - cy;
    if (mirrored) dx = -dx;
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    return deg;
  };

  const applyPointer = (clientX: number, clientY: number, hand: 'minute' | 'hour') => {
    if (!onChange) return;
    const deg = getAngleFromPointer(clientX, clientY);
    if (hand === 'minute') {
      const newMin = Math.round(deg / 6) % 60;
      onChange(normH, newMin);
    } else {
      const rawH = Math.round(deg / 30) % 12;
      const newH = rawH === 0 ? 12 : rawH;
      onChange(newH, normM);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || !onChange) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const hand = mode === 'both' ? activeHand : 'minute';
    setDragging(hand);
    applyPointer(e.clientX, e.clientY, hand);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !interactive) return;
    applyPointer(e.clientX, e.clientY, dragging);
  };

  const handlePointerUp = () => {
    setDragging(null);
  };

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const isMajor = i % 5 === 0;
    const rad = ((i * 6 - 90) * Math.PI) / 180;
    const rOuter = 88;
    const rInner = isMajor ? 77 : 82;
    return {
      i,
      isMajor,
      x1: 100 + rInner * Math.cos(rad),
      y1: 100 + rInner * Math.sin(rad),
      x2: 100 + rOuter * Math.cos(rad),
      y2: 100 + rOuter * Math.sin(rad),
    };
  });

  const numbers = Array.from({ length: 12 }, (_, idx) => {
    const n = idx === 0 ? 12 : idx;
    const rad = ((idx * 30 - 90) * Math.PI) / 180;
    const r = 64;
    return {
      n,
      x: 100 + r * Math.cos(rad),
      y: 100 + r * Math.sin(rad),
    };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      {interactive && mode === 'both' && (
        <div className="toggle-group" role="group" aria-label="움직일 바늘 선택">
          <button
            type="button"
            className={`toggle-pill ${activeHand === 'hour' ? 'selected' : ''}`}
            onClick={() => setActiveHand('hour')}
            style={activeHand === 'hour' ? { background: '#10B981' } : undefined}
          >
            짧은바늘 (시)
          </button>
          <button
            type="button"
            className={`toggle-pill ${activeHand === 'minute' ? 'selected' : ''}`}
            onClick={() => setActiveHand('minute')}
            style={activeHand === 'minute' ? { background: '#EC4899' } : undefined}
          >
            긴바늘 (분)
          </button>
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox="0 0 200 200"
        width={size}
        height={size}
        className={interactive ? 'clock-svg' : undefined}
        style={{
          transform: mirrored ? 'scaleX(-1)' : undefined,
          transition: 'transform 0.35s ease',
          display: 'block',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label={`시계 ${normH}시 ${normM}분`}
      >
        {/* Outer rim */}
        <circle cx="100" cy="100" r="95" fill={borderColor} />
        <circle cx="100" cy="100" r="89" fill="#FFFFFF" />

        {/* Ticks */}
        {ticks.map((t) => (
          <line
            key={t.i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.isMajor ? '#1E293B' : '#94A3B8'}
            strokeWidth={t.isMajor ? 2.4 : 1.2}
            strokeLinecap="round"
          />
        ))}

        {/* Numbers */}
        {numbers.map((num) => (
          <text
            key={num.n}
            x={num.x}
            y={num.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#1E293B"
            fontSize="16"
            fontWeight="800"
            fontFamily="'Noto Sans KR', sans-serif"
          >
            {num.n}
          </text>
        ))}

        {/* Optional 5-min outer helper labels */}
        {showMinuteHelper &&
          numbers.map((num) => {
            const minVal = (num.n % 12) * 5;
            const rad = (((num.n % 12) * 30 - 90) * Math.PI) / 180;
            const r = 45;
            return (
              <text
                key={`m-${num.n}`}
                x={100 + r * Math.cos(rad)}
                y={100 + r * Math.sin(rad)}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#EC4899"
                fontSize="8.5"
                fontWeight="700"
              >
                {minVal === 0 ? '00' : minVal}
              </text>
            );
          })}

        {/* Hour Hand (Green - matches 비상교육 textbook!) */}
        <g transform={`rotate(${hourAngle} 100 100)`}>
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="54"
            stroke="#059669"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <polygon points="100,44 93,57 107,57" fill="#059669" />
        </g>

        {/* Minute Hand (Magenta/Pink - matches 비상교육 textbook!) */}
        <g transform={`rotate(${minuteAngle} 100 100)`}>
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="30"
            stroke="#EC4899"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <polygon points="100,20 94.5,33 105.5,33" fill="#EC4899" />
          {interactive && (
            <circle
              cx="100"
              cy="30"
              r="11"
              fill="rgba(236, 72, 153, 0.16)"
              stroke="#EC4899"
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
          )}
        </g>

        {/* Center Pivot */}
        <circle cx="100" cy="100" r="6.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
    </div>
  );
};
