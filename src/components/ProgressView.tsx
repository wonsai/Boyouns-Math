import React, { useState } from 'react';
import { Award, Calendar, RotateCcw, Star, Target } from 'lucide-react';
import type { LevelId, MathTest, TopicId, UserProgress } from '../types';
import { LEVEL_META, TOPIC_META } from '../types';

interface ProgressViewProps {
  tests: MathTest[];
  progress: UserProgress;
  onResetAll: () => void;
}

const LEVELS: LevelId[] = ['basic', 'mid-low', 'mid-high', 'advanced', 'final'];
const TOPICS: TopicId[] = ['read_clock', 'mirror_clock', 'calc_time', 'day_ampm', 'calendar'];

export const ProgressView: React.FC<ProgressViewProps> = ({
  tests,
  progress,
  onResetAll,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const allQuestions = tests.flatMap((t) => t.questions);
  const totalQ = allQuestions.length;
  const masteredQ = allQuestions.filter((q) => progress.records[q.id]?.lastCorrect).length;
  const totalAttempts = Object.values(progress.records).reduce((a, r) => a + r.attempts, 0);
  const totalCorrect = Object.values(progress.records).reduce((a, r) => a + r.correctCount, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  // Star sticker milestones (every 10 stars = 1 shiny sticker badge up to 24 badges)
  const stickerIcons = ['🌟', '🕰️', '🌈', '🦄', '🍓', '🎀', '🧸', '🚀', '🌻', '🦋', '🎈', '👑'];
  const earnedStickers = Math.min(stickerIcons.length, Math.floor(progress.totalStars / 10));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Summary Stats */}
      <section className="hero-banner" style={{ marginBottom: 0 }}>
        <div className="hero-left">
          <h1>보윤이 학습 기록장 ⭐</h1>
          <p>지금까지 차곡차곡 쌓아 올린 수학 실력을 한눈에 확인해 보세요!</p>
        </div>
        <div className="hero-stats">
          <div className="stat-chip">
            <div className="stat-chip-val num" style={{ color: '#F59E0B' }}>
              ⭐ {progress.totalStars}
            </div>
            <div className="stat-chip-label">모은 별</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-val num" style={{ color: '#10B981' }}>
              {masteredQ}/{totalQ}
            </div>
            <div className="stat-chip-label">정복한 문제</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-val num" style={{ color: '#3B82F6' }}>
              {accuracy}%
            </div>
            <div className="stat-chip-label">정답률</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-val num" style={{ color: '#FF6B4A' }}>
              {progress.studyDays.length}일
            </div>
            <div className="stat-chip-label">출석일</div>
          </div>
        </div>
      </section>

      {/* Sticker Collection Board */}
      <section className="panel-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          <h2 className="display-font" style={{ margin: 0, fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={22} color="#F59E0B" /> 보윤이 칭찬 스티커판 ({earnedStickers} / {stickerIcons.length})
          </h2>
          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#92400E', background: '#FEF9C3', padding: '5px 12px', borderRadius: 99 }}>
            별 10개마다 새 스티커 1개! (다음 스티커까지 {10 - (progress.totalStars % 10)}개)
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))', gap: 12 }}>
          {stickerIcons.map((icon, idx) => {
            const unlocked = idx < earnedStickers;
            return (
              <div
                key={idx}
                style={{
                  aspectRatio: '1',
                  borderRadius: 20,
                  border: `2.5px ${unlocked ? 'solid #FBBF24' : 'dashed #D8C8AE'}`,
                  background: unlocked ? 'linear-gradient(135deg, #FFFBEB, #FEF3C7)' : '#FAF6EC',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  opacity: unlocked ? 1 : 0.55,
                }}
              >
                <span style={{ fontSize: '2rem', filter: unlocked ? 'none' : 'grayscale(1)' }}>
                  {unlocked ? icon : '🔒'}
                </span>
                <span className="num" style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748B' }}>
                  {(idx + 1) * 10}★
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Level & Topic Breakdown */}
      <div className="lab-grid">
        <section className="panel-card">
          <h3 className="display-font" style={{ margin: '0 0 14px', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Star size={20} color="#10B981" /> 단계별 완성도
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {LEVELS.map((lvl) => {
              const meta = LEVEL_META[lvl];
              const qs = tests.filter((t) => t.level === lvl).flatMap((t) => t.questions);
              const done = qs.filter((q) => progress.records[q.id]?.lastCorrect).length;
              const pct = Math.round((done / Math.max(1, qs.length)) * 100);
              return (
                <div key={lvl}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontWeight: 700, fontSize: '0.94rem' }}>
                    <span>{meta.emoji} {meta.label}</span>
                    <span className="num" style={{ color: '#475569' }}>{done} / {qs.length} ({pct}%)</span>
                  </div>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel-card">
          <h3 className="display-font" style={{ margin: '0 0 14px', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={20} color="#3B82F6" /> 유형별 실력 분석
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {TOPICS.map((tid) => {
              const meta = TOPIC_META[tid];
              const qs = allQuestions.filter((q) => q.topic === tid);
              const done = qs.filter((q) => progress.records[q.id]?.lastCorrect).length;
              const pct = Math.round((done / Math.max(1, qs.length)) * 100);
              return (
                <div key={tid}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontWeight: 700, fontSize: '0.94rem' }}>
                    <span>{meta.emoji} {meta.short}</span>
                    <span className="num" style={{ color: '#475569' }}>{done} / {qs.length} ({pct}%)</span>
                  </div>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${pct}%`, background: meta.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Study Days & Reset */}
      <section className="panel-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Calendar size={20} color="#FF6B4A" />
          <span style={{ fontWeight: 700, color: '#475569' }}>
            학습 기록은 이 태블릿에 자동으로 저장됩니다.
          </span>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => setConfirmReset(true)}
          >
            <RotateCcw size={15} /> 학습 기록 초기화
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#B91C1C' }}>
              정말 모든 기록을 지울까요?
            </span>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              style={{ background: '#EF4444', boxShadow: '0 3px 0 #B91C1C' }}
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
              }}
            >
              네, 초기화
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => setConfirmReset(false)}
            >
              취소
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
