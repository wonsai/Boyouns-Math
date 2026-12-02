import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, RotateCcw } from 'lucide-react';
import type {
  ChoiceInput,
  ClockSetInput,
  ClockUserValue,
  DescriptiveInput,
  DescriptiveUserValue,
  MatchInput,
  MatchItem,
  QuestionInput,
  SlotDef,
  SlotsInput,
  UserAnswer,
} from '../types';
import { flattenSlots } from '../utils/grading';
import { AnalogClock } from './AnalogClock';
import { TabletKeypad } from './TabletKeypad';

interface WidgetProps {
  questionId: string;
  input: QuestionInput;
  value: UserAnswer | undefined;
  locked: boolean;
  showResult?: boolean;
  onChange: (val: UserAnswer) => void;
}

const MATCH_COLORS = ['#FF6B4A', '#3B82F6', '#10B981', '#8B5CF6'];

/* ==================== 1. SLOTS WIDGET ==================== */
const SlotsWidget: React.FC<{
  questionId: string;
  input: SlotsInput;
  value: Record<string, string> | undefined;
  locked: boolean;
  showResult?: boolean;
  onChange: (val: Record<string, string>) => void;
}> = ({ questionId, input, value, locked, showResult, onChange }) => {
  const rows: SlotDef[][] = input.rows ?? [input.slots ?? []];
  const allSlots = flattenSlots(input);
  const numberSlots = allSlots.filter((s) => s.kind === 'number');
  const map = value ?? {};

  const [activeSlotId, setActiveSlotId] = useState<string>(numberSlots[0]?.id ?? '');

  useEffect(() => {
    setActiveSlotId(numberSlots[0]?.id ?? '');
  }, [questionId]);

  const activeIdx = numberSlots.findIndex((s) => s.id === activeSlotId);

  const handleDigit = (d: string) => {
    if (locked || !activeSlotId) return;
    const prev = map[activeSlotId] ?? '';
    if (prev.length >= 4) return;
    onChange({ ...map, [activeSlotId]: prev + d });
  };

  const handleBackspace = () => {
    if (locked || !activeSlotId) return;
    const prev = map[activeSlotId] ?? '';
    onChange({ ...map, [activeSlotId]: prev.slice(0, -1) });
  };

  const handleNextSlot = () => {
    if (numberSlots.length <= 1) return;
    const next = numberSlots[(activeIdx + 1) % numberSlots.length];
    if (next) setActiveSlotId(next.id);
  };

  // Physical keyboard support for desktop/external tablet keyboard
  useEffect(() => {
    if (locked || numberSlots.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Tab') {
        if (numberSlots.length > 1) {
          e.preventDefault();
          handleNextSlot();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const renderSlot = (slot: SlotDef) => {
    const val = map[slot.id] ?? '';
    const isCorrectVal =
      showResult &&
      (val.trim().replace(/^0+(?=\d)/, '') === slot.answer.trim().replace(/^0+(?=\d)/, ''));

    return (
      <span
        key={slot.id}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}
      >
        {slot.labelBefore && <span>{slot.labelBefore}</span>}
        {slot.kind === 'number' ? (
          <button
            type="button"
            disabled={locked}
            onClick={() => setActiveSlotId(slot.id)}
            className={[
              'slot-box num',
              !locked && activeSlotId === slot.id ? 'active' : '',
              !val ? 'empty' : '',
              showResult && !input.unordered ? (isCorrectVal ? 'locked-correct' : 'locked-wrong') : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {val || '□'}
          </button>
        ) : (
          <div className="toggle-group">
            {(slot.toggleOptions ?? []).map((opt) => {
              const selected = val === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={locked}
                  className={`toggle-pill ${selected ? 'selected' : ''}`}
                  style={
                    showResult && selected
                      ? { background: isCorrectVal ? '#10B981' : '#EF4444' }
                      : undefined
                  }
                  onClick={() => onChange({ ...map, [slot.id]: opt })}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}
        {slot.labelAfter && <span>{slot.labelAfter}</span>}
      </span>
    );
  };

  return (
    <div className="answer-section">
      <div className="slots-rows">
        {rows.map((row, rIdx) => (
          <div key={rIdx} className="slots-line">
            {row.map(renderSlot)}
          </div>
        ))}
      </div>

      {numberSlots.length > 0 && !locked && (
        <TabletKeypad
          onDigit={handleDigit}
          onBackspace={handleBackspace}
          onNextSlot={handleNextSlot}
          hasNextSlot={numberSlots.length > 1}
          disabled={locked}
        />
      )}
    </div>
  );
};

/* ==================== 2. CHOICE WIDGET ==================== */
const ChoiceWidget: React.FC<{
  input: ChoiceInput;
  value: string[] | undefined;
  locked: boolean;
  showResult?: boolean;
  onChange: (val: string[]) => void;
}> = ({ input, value, locked, showResult, onChange }) => {
  const selected = Array.isArray(value) ? value : [];

  const toggle = (opt: string) => {
    if (locked) return;
    if (input.multi) {
      if (selected.includes(opt)) {
        onChange(selected.filter((x) => x !== opt));
      } else {
        onChange([...selected, opt]);
      }
    } else {
      onChange([opt]);
    }
  };

  return (
    <div className="answer-section">
      {input.multi && (
        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#64748B' }}>
          ✨ 정답을 모두 골라 주세요!
        </div>
      )}
      <div className="choice-grid">
        {input.options.map((opt) => {
          const isSel = selected.includes(opt);
          const isAns = input.answer.includes(opt);
          let extra = '';
          if (showResult) {
            if (isAns) extra = 'correct-show';
            else if (isSel && !isAns) extra = 'wrong-show';
          } else if (isSel) {
            extra = 'selected';
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={locked}
              className={`choice-card ${extra}`}
              onClick={() => toggle(opt)}
            >
              {isSel && <Check size={18} strokeWidth={3} />}
              <span>{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== 3. CLOCK SET WIDGET ==================== */
const ClockSetWidget: React.FC<{
  input: ClockSetInput;
  value: ClockUserValue[] | undefined;
  locked: boolean;
  onChange: (val: ClockUserValue[]) => void;
}> = ({ input, value, locked, onChange }) => {
  const current: ClockUserValue[] =
    Array.isArray(value) && value.length === input.clocks.length
      ? value
      : input.clocks.map((c) => ({
          hour: c.fixedHour ?? 12,
          minute: 0,
        }));

  const updateOne = (idx: number, h: number, m: number) => {
    if (locked) return;
    const next = current.map((c, i) =>
      i === idx
        ? {
            hour: input.clocks[idx].mode === 'minute-only' ? input.clocks[idx].fixedHour ?? h : h,
            minute: ((m % 60) + 60) % 60,
          }
        : c
    );
    onChange(next);
  };

  return (
    <div className="answer-section">
      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#475569', textAlign: 'center' }}>
        👆 시계 바늘을 손가락으로 돌리거나 아래 버튼으로 시각을 맞춰 보세요!
      </div>
      <div className="clock-set-grid">
        {input.clocks.map((cfg, idx) => {
          const val = current[idx];
          return (
            <div key={idx} className="clock-box">
              {cfg.label && (
                <div style={{ fontWeight: 800, color: '#1E293B', fontSize: '0.98rem' }}>
                  {cfg.label}
                </div>
              )}
              <AnalogClock
                hour={val.hour}
                minute={val.minute}
                size={216}
                interactive={!locked}
                mode={cfg.mode}
                borderColor="#60A5FA"
                onChange={(h, m) => updateOne(idx, h, m)}
              />
              <div
                className="display-font num"
                style={{ fontSize: '1.15rem', color: '#FF6B4A' }}
              >
                {val.hour}시 {String(val.minute).padStart(2, '0')}분
              </div>
              {!locked && (
                <div className="clock-nudge-row">
                  {cfg.mode === 'both' && (
                    <>
                      <button
                        type="button"
                        className="nudge-btn"
                        onClick={() => updateOne(idx, ((val.hour - 2 + 12) % 12) + 1, val.minute)}
                      >
                        -1시간
                      </button>
                      <button
                        type="button"
                        className="nudge-btn"
                        onClick={() => updateOne(idx, (val.hour % 12) + 1, val.minute)}
                      >
                        +1시간
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="nudge-btn"
                    onClick={() => updateOne(idx, val.hour, val.minute - 5)}
                  >
                    -5분
                  </button>
                  <button
                    type="button"
                    className="nudge-btn"
                    onClick={() => updateOne(idx, val.hour, val.minute - 1)}
                  >
                    -1분
                  </button>
                  <button
                    type="button"
                    className="nudge-btn"
                    onClick={() => updateOne(idx, val.hour, val.minute + 1)}
                  >
                    +1분
                  </button>
                  <button
                    type="button"
                    className="nudge-btn"
                    onClick={() => updateOne(idx, val.hour, val.minute + 5)}
                  >
                    +5분
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== 4. MATCH BOARD WIDGET ==================== */
const MatchBoardWidget: React.FC<{
  input: MatchInput;
  value: Record<string, string> | undefined;
  locked: boolean;
  showResult?: boolean;
  onChange: (val: Record<string, string>) => void;
}> = ({ input, value, locked, showResult, onChange }) => {
  const pairs = value ?? {};
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [lines, setLines] = useState<
    Array<{ x1: number; y1: number; x2: number; y2: number; color: string; ok?: boolean }>
  >([]);

  const computeLines = () => {
    const board = boardRef.current;
    if (!board) return;
    const bRect = board.getBoundingClientRect();
    const nextLines: typeof lines = [];
    Object.entries(pairs).forEach(([lId, rId], idx) => {
      const lEl = nodeRefs.current[lId];
      const rEl = nodeRefs.current[rId];
      if (!lEl || !rEl) return;
      const lRect = lEl.getBoundingClientRect();
      const rRect = rEl.getBoundingClientRect();
      const isOk = input.pairs[lId] === rId;
      nextLines.push({
        x1: lRect.right - bRect.left,
        y1: lRect.top + lRect.height / 2 - bRect.top,
        x2: rRect.left - bRect.left,
        y2: rRect.top + rRect.height / 2 - bRect.top,
        color: showResult ? (isOk ? '#10B981' : '#EF4444') : MATCH_COLORS[idx % MATCH_COLORS.length],
        ok: isOk,
      });
    });
    setLines(nextLines);
  };

  useLayoutEffect(() => {
    computeLines();
    const ro = new ResizeObserver(computeLines);
    if (boardRef.current) ro.observe(boardRef.current);
    return () => ro.disconnect();
  }, [pairs, showResult, input]);

  const handleLeftClick = (lId: string) => {
    if (locked) return;
    if (pairs[lId]) {
      const copy = { ...pairs };
      delete copy[lId];
      onChange(copy);
      setSelectedLeft(lId);
      return;
    }
    setSelectedLeft((prev) => (prev === lId ? null : lId));
  };

  const handleRightClick = (rId: string) => {
    if (locked) return;
    if (!selectedLeft) {
      // If right is already connected, disconnect it
      const existingLeft = Object.keys(pairs).find((k) => pairs[k] === rId);
      if (existingLeft) {
        const copy = { ...pairs };
        delete copy[existingLeft];
        onChange(copy);
      }
      return;
    }
    const copy = { ...pairs };
    // Remove any existing pair targeting rId
    for (const k of Object.keys(copy)) {
      if (copy[k] === rId) delete copy[k];
    }
    copy[selectedLeft] = rId;
    onChange(copy);
    setSelectedLeft(null);
  };

  const renderMatchItem = (item: MatchItem) => {
    if (item.type === 'analog') {
      return (
        <AnalogClock
          hour={item.hour ?? 12}
          minute={item.minute ?? 0}
          size={112}
          borderColor="#86EFAC"
        />
      );
    }
    if (item.type === 'digital') {
      return <span className="digital-display">{item.text}</span>;
    }
    return <span>{item.text}</span>;
  };

  const getColorForLeft = (lId: string) => {
    const keys = Object.keys(pairs);
    const idx = keys.indexOf(lId);
    if (idx < 0) return undefined;
    if (showResult) return input.pairs[lId] === pairs[lId] ? '#10B981' : '#EF4444';
    return MATCH_COLORS[idx % MATCH_COLORS.length];
  };

  const getColorForRight = (rId: string) => {
    const lId = Object.keys(pairs).find((k) => pairs[k] === rId);
    return lId ? getColorForLeft(lId) : undefined;
  };

  return (
    <div className="answer-section">
      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#475569' }}>
        🔗 왼쪽 카드를 먼저 누른 뒤, 같은 시각의 오른쪽 카드를 눌러 이어 보세요!
      </div>
      <div ref={boardRef} className="match-board">
        <svg className="match-svg">
          {lines.map((ln, idx) => {
            const cx = (ln.x1 + ln.x2) / 2;
            return (
              <g key={idx}>
                <path
                  d={`M ${ln.x1} ${ln.y1} C ${cx} ${ln.y1}, ${cx} ${ln.y2}, ${ln.x2} ${ln.y2}`}
                  stroke={ln.color}
                  strokeWidth="4.5"
                  fill="none"
                  strokeLinecap="round"
                />
                <circle cx={ln.x1} cy={ln.y1} r="5.5" fill={ln.color} />
                <circle cx={ln.x2} cy={ln.y2} r="5.5" fill={ln.color} />
              </g>
            );
          })}
        </svg>

        <div className="match-col">
          {input.left.map((item) => {
            const col = getColorForLeft(item.id);
            return (
              <button
                key={item.id}
                ref={(el) => {
                  nodeRefs.current[item.id] = el;
                }}
                type="button"
                disabled={locked}
                className={`match-node ${selectedLeft === item.id ? 'selected' : ''} ${col ? 'connected' : ''}`}
                style={col ? { borderColor: col } : undefined}
                onClick={() => handleLeftClick(item.id)}
              >
                {renderMatchItem(item)}
              </button>
            );
          })}
        </div>

        <div />

        <div className="match-col">
          {input.right.map((item) => {
            const col = getColorForRight(item.id);
            return (
              <button
                key={item.id}
                ref={(el) => {
                  nodeRefs.current[item.id] = el;
                }}
                type="button"
                disabled={locked}
                className={`match-node ${col ? 'connected' : ''}`}
                style={col ? { borderColor: col } : undefined}
                onClick={() => handleRightClick(item.id)}
              >
                {renderMatchItem(item)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ==================== 5. DESCRIPTIVE WIDGET ==================== */
const DescriptiveWidget: React.FC<{
  questionId: string;
  input: DescriptiveInput;
  value: DescriptiveUserValue | undefined;
  locked: boolean;
  showResult?: boolean;
  onChange: (val: DescriptiveUserValue) => void;
}> = ({ questionId, input, value, locked, showResult, onChange }) => {
  const val: DescriptiveUserValue = value ?? { note: '' };
  const [revealedSample, setRevealedSample] = useState(false);

  useEffect(() => {
    setRevealedSample(false);
  }, [questionId]);

  const showSample = showResult || revealedSample;

  return (
    <div className="answer-section">
      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#475569' }}>
        ✏️ 오른쪽 <strong>손글씨 연습장</strong>이나 아래 칸에 풀이 과정을 먼저 적어 보세요!
      </div>
      <textarea
        className="desc-textarea"
        disabled={locked}
        placeholder={input.placeholder ?? '풀이 과정이나 내 생각을 적어 보세요.'}
        value={val.note ?? ''}
        onChange={(e) => onChange({ ...val, note: e.target.value })}
      />

      {input.finalInput ? (
        <div>
          <div style={{ fontWeight: 800, marginBottom: 8, color: '#FF6B4A' }}>
            🎯 최종 정답 입력
          </div>
          <QuestionInputWidget
            questionId={`${questionId}-final`}
            input={input.finalInput}
            value={val.finalValue as UserAnswer}
            locked={locked}
            showResult={showResult}
            onChange={(fv) => onChange({ ...val, finalValue: fv })}
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {!showSample && (
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => setRevealedSample(true)}
            >
              모범 답안 확인하고 스스로 채점하기
            </button>
          )}
          {showSample && (
            <div className="explanation-box" style={{ border: '1.5px solid #BFDBFE', background: '#EFF6FF' }}>
              <div style={{ fontWeight: 800, color: '#1D4ED8', marginBottom: 6 }}>
                📘 모범 답안
              </div>
              <div>{input.sampleAnswer}</div>
              {input.rubric && (
                <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: '0.88rem', color: '#334155' }}>
                  {input.rubric.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {showSample && !locked && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                type="button"
                className={`choice-card ${val.selfChecked === 'good' ? 'correct-show' : ''}`}
                onClick={() => onChange({ ...val, selfChecked: 'good' })}
              >
                <CheckCircle2 size={20} /> 잘 썼어요! (맞았음)
              </button>
              <button
                type="button"
                className={`choice-card ${val.selfChecked === 'retry' ? 'wrong-show' : ''}`}
                onClick={() => onChange({ ...val, selfChecked: 'retry' })}
              >
                <RotateCcw size={20} /> 한 번 더 볼래요
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ==================== MAIN DISPATCHER ==================== */
export const QuestionInputWidget: React.FC<WidgetProps> = ({
  questionId,
  input,
  value,
  locked,
  showResult,
  onChange,
}) => {
  switch (input.type) {
    case 'slots':
      return (
        <SlotsWidget
          questionId={questionId}
          input={input}
          value={value as Record<string, string>}
          locked={locked}
          showResult={showResult}
          onChange={onChange}
        />
      );
    case 'choice':
      return (
        <ChoiceWidget
          input={input}
          value={value as string[]}
          locked={locked}
          showResult={showResult}
          onChange={onChange}
        />
      );
    case 'clock_set':
      return (
        <ClockSetWidget
          input={input}
          value={value as ClockUserValue[]}
          locked={locked}
          onChange={onChange}
        />
      );
    case 'match':
      return (
        <MatchBoardWidget
          input={input}
          value={value as Record<string, string>}
          locked={locked}
          showResult={showResult}
          onChange={onChange}
        />
      );
    case 'descriptive':
      return (
        <DescriptiveWidget
          questionId={questionId}
          input={input}
          value={value as DescriptiveUserValue}
          locked={locked}
          showResult={showResult}
          onChange={onChange}
        />
      );
  }
};
