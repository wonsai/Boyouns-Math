import React, { useState } from 'react';
import { BookOpen, FlipHorizontal, RotateCcw, Sparkles } from 'lucide-react';
import { AnalogClock } from './AnalogClock';
import { ConceptModal } from './ConceptModal';
import { CONCEPT_ORDER, CONCEPTS } from '../data/concepts';

const MONTHS = [
  { m: 1, days: 31, kind: 'big', desc: '큰달 (31일)' },
  { m: 2, days: 28, kind: 'feb', desc: '평년 28일 · 윤년 29일' },
  { m: 3, days: 31, kind: 'big', desc: '큰달 (31일)' },
  { m: 4, days: 30, kind: 'small', desc: '작은달 (30일)' },
  { m: 5, days: 31, kind: 'big', desc: '큰달 (31일)' },
  { m: 6, days: 30, kind: 'small', desc: '작은달 (30일)' },
  { m: 7, days: 31, kind: 'big', desc: '큰달 (31일)' },
  { m: 8, days: 31, kind: 'big', desc: '큰달 (31일)' },
  { m: 9, days: 30, kind: 'small', desc: '작은달 (30일)' },
  { m: 10, days: 31, kind: 'big', desc: '큰달 (31일)' },
  { m: 11, days: 30, kind: 'small', desc: '작은달 (30일)' },
  { m: 12, days: 31, kind: 'big', desc: '큰달 (31일)' },
];

export const ClockLab: React.FC = () => {
  const [totalMin, setTotalMin] = useState(8 * 60 + 45); // 8:45
  const [mirrored, setMirrored] = useState(false);
  const [showMinGuide, setShowMinGuide] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(4);
  const [conceptIdx, setConceptIdx] = useState<number | null>(null);

  const normTotal = ((totalMin % 720) + 720) % 720;
  const hour = Math.floor(normTotal / 60) || 12;
  const minute = normTotal % 60;

  const nextHour = (hour % 12) + 1;
  const minsBefore = minute === 0 ? 0 : 60 - minute;

  const setHM = (h: number, m: number) => {
    const h0 = h % 12;
    setTotalMin(h0 * 60 + (((m % 60) + 60) % 60));
  };

  const addMinutes = (delta: number) => {
    setTotalMin((prev) => prev + delta);
  };

  const activeMonth = MONTHS.find((x) => x.m === selectedMonth) ?? MONTHS[3];

  const shortHandDesc =
    minute === 0
      ? `짧은바늘은 ${hour}을(를) 정확히 가리켜요.`
      : `짧은바늘은 ${hour}와(과) ${nextHour} 사이를 가리켜요.`;

  const bigNum = Math.floor(minute / 5) || 12;
  const remTicks = minute % 5;
  const longHandDesc =
    minute === 0
      ? '긴바늘은 12를 가리켜요 (정각).'
      : remTicks === 0
        ? `긴바늘은 ${bigNum}을(를) 가리켜요 (5 × ${bigNum} = ${minute}분).`
        : `긴바늘은 ${bigNum}에서 작은 눈금 ${remTicks}칸 더 갔어요 (${minute}분).`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="lab-grid">
        {/* Left: Giant Interactive Clock */}
        <section className="panel-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 className="display-font" style={{ margin: 0, fontSize: '1.4rem' }}>
              🕰️ 움직이는 시계 놀이터
            </h2>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`btn btn-sm ${showMinGuide ? 'btn-soft' : 'btn-secondary'}`}
                onClick={() => setShowMinGuide((v) => !v)}
              >
                5분 눈금
              </button>
              <button
                type="button"
                className={`btn btn-sm ${mirrored ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMirrored((v) => !v)}
              >
                <FlipHorizontal size={16} /> 거울 시계
              </button>
            </div>
          </div>

          {mirrored && (
            <div
              style={{
                width: '100%',
                background: '#FDF2F8',
                border: '1.5px solid #F9A8D4',
                color: '#9D174D',
                padding: '10px 14px',
                borderRadius: 12,
                fontSize: '0.9rem',
                fontWeight: 700,
                textAlign: 'center',
              }}
            >
              🪞 거울에 비친 시계 모드예요! 바늘과 숫자가 좌우로 뒤집혀 보이지만 시각은 똑같아요.
            </div>
          )}

          <AnalogClock
            hour={hour}
            minute={minute}
            size={280}
            interactive
            mode="both"
            mirrored={mirrored}
            showMinuteHelper={showMinGuide}
            borderColor={mirrored ? '#F472B6' : '#60A5FA'}
            onChange={setHM}
          />

          {/* Quick Jump Controls */}
          <div className="clock-nudge-row">
            <button type="button" className="nudge-btn" onClick={() => addMinutes(-60)}>-1시간</button>
            <button type="button" className="nudge-btn" onClick={() => addMinutes(-15)}>-15분</button>
            <button type="button" className="nudge-btn" onClick={() => addMinutes(-5)}>-5분</button>
            <button type="button" className="nudge-btn" onClick={() => addMinutes(1)}>+1분</button>
            <button type="button" className="nudge-btn" onClick={() => addMinutes(5)}>+5분</button>
            <button type="button" className="nudge-btn" onClick={() => addMinutes(15)}>+15분</button>
            <button type="button" className="nudge-btn" onClick={() => addMinutes(30)}>+30분</button>
            <button type="button" className="nudge-btn" onClick={() => addMinutes(60)}>+1시간</button>
            <button
              type="button"
              className="nudge-btn"
              onClick={() => {
                setTotalMin(8 * 60 + 45);
                setMirrored(false);
              }}
            >
              <RotateCcw size={14} /> 초기화
            </button>
          </div>

          {/* Live Readout */}
          <div className="readout-pills" style={{ width: '100%' }}>
            <div className="readout-box">
              <div className="readout-label">시각 읽기 ①</div>
              <div className="readout-val num" style={{ color: '#FF6B4A' }}>
                {hour}시 {minute === 0 ? '정각' : `${minute}분`}
              </div>
            </div>
            <div className="readout-box">
              <div className="readout-label">시각 읽기 ② (몇 분 전)</div>
              <div className="readout-val num" style={{ color: '#2563EB' }}>
                {minute === 0 ? `${hour}시 정각` : `${nextHour}시 ${minsBefore}분 전`}
              </div>
            </div>
          </div>

          <div
            style={{
              width: '100%',
              background: '#F8FAFC',
              border: '1.5px solid #E2E8F0',
              borderRadius: 14,
              padding: '12px 16px',
              fontSize: '0.94rem',
              fontWeight: 600,
              color: '#334155',
              lineHeight: 1.7,
            }}
          >
            <div>🟢 {shortHandDesc}</div>
            <div>🩷 {longHandDesc}</div>
          </div>
        </section>

        {/* Right: 4단원 핵심 개념 쏙쏙 */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="panel-card">
            <h2 className="display-font" style={{ margin: '0 0 12px', fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={20} color="#F59E0B" /> 4단원 핵심 공식 쏙쏙!
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { k: '1시간', v: '= 60분', sub: '긴바늘 1바퀴', bg: '#FFF7ED', col: '#C2410C' },
                { k: '1일 (하루)', v: '= 24시간', sub: '짧은바늘 2바퀴', bg: '#ECFDF5', col: '#047857' },
                { k: '1주일', v: '= 7일', sub: '같은 요일 7일마다 반복', bg: '#EFF6FF', col: '#1D4ED8' },
                { k: '1년', v: '= 12개월', sub: '1월 ~ 12월', bg: '#FAF5FF', col: '#7E22CE' },
              ].map((item) => (
                <div
                  key={item.k}
                  style={{
                    background: item.bg,
                    borderRadius: 16,
                    padding: '14px 16px',
                    border: '1.5px solid rgba(0,0,0,0.05)',
                  }}
                >
                  <div className="display-font" style={{ fontSize: '1.18rem', color: item.col }}>
                    {item.k} {item.v}
                  </div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#475569', marginTop: 4 }}>
                    {item.sub}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 14,
                background: '#FFFBEB',
                border: '1.5px solid #FDE68A',
                borderRadius: 14,
                padding: '12px 16px',
                fontSize: '0.92rem',
                lineHeight: 1.65,
              }}
            >
              <strong>☀️ 오전과 오후 구별하기</strong>
              <br />• <strong>오전</strong>: 전날 밤 12시 ~ 낮 12시 (새벽, 아침)
              <br />• <strong>오후</strong>: 낮 12시 ~ 밤 12시 (점심 이후, 저녁, 밤)
            </div>
          </div>

          {/* Interactive 12-Month Days Explorer */}
          <div className="panel-card">
            <h3 className="display-font" style={{ margin: '0 0 6px', fontSize: '1.25rem' }}>
              📅 큰달(31일) · 작은달(30일) 눌러보기
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748B', fontWeight: 600 }}>
              달을 눌러서 며칠까지 있는지 확인해 보세요! (작은달: 4·6·9·11월)
            </p>

            <div className="month-grid">
              {MONTHS.map((m) => (
                <button
                  key={m.m}
                  type="button"
                  className={`month-btn ${m.kind}`}
                  style={{
                    outline: selectedMonth === m.m ? '3px solid #1E293B' : undefined,
                  }}
                  onClick={() => setSelectedMonth(m.m)}
                >
                  <div className="num" style={{ fontSize: '1.05rem' }}>{m.m}월</div>
                  <div className="num" style={{ fontSize: '0.78rem', opacity: 0.85 }}>
                    {m.days}일{m.m === 2 ? '·29일' : ''}
                  </div>
                </button>
              ))}
            </div>

            <div
              style={{
                marginTop: 12,
                padding: '12px 16px',
                borderRadius: 12,
                background: '#F8FAFC',
                border: '1.5px solid #E2E8F0',
                fontWeight: 700,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>선택한 달: {activeMonth.m}월</span>
              <span style={{ color: '#FF6B4A' }}>{activeMonth.desc}</span>
            </div>
          </div>
        </section>
      </div>

      {/* 4단원 개념 사전 */}
      <section className="panel-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <BookOpen size={22} color="#3B82F6" />
          <h3 className="display-font" style={{ margin: 0, fontSize: '1.35rem' }}>
            4단원 개념 사전 (눌러서 배워요!)
          </h3>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: '#64748B', fontWeight: 600 }}>
          궁금한 개념을 누르면 그림과 예제로 차근차근 설명해 줘요.
        </p>
        <div className="concept-dict-grid">
          {CONCEPT_ORDER.map((id, i) => {
            const c = CONCEPTS[id];
            return (
              <button
                key={id}
                type="button"
                className="concept-dict-btn"
                style={{ ['--c' as string]: c.color }}
                onClick={() => setConceptIdx(i)}
              >
                <span className="concept-dict-emoji">{c.emoji}</span>
                <span className="concept-dict-title">{c.title}</span>
              </button>
            );
          })}
        </div>
      </section>

      {conceptIdx !== null && (
        <ConceptModal
          concepts={CONCEPT_ORDER.map((id) => CONCEPTS[id])}
          initialIndex={conceptIdx}
          heading="4단원 개념 사전"
          onClose={() => setConceptIdx(null)}
        />
      )}
    </div>
  );
};
