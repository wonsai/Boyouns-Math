import React from 'react';
import { BookOpen, ClipboardCheck, Play, Star } from 'lucide-react';
import type { ActiveSession, LevelId, MathTest, StudyMode, UserProgress } from '../types';
import { LEVEL_META } from '../types';

interface HomeViewProps {
  tests: MathTest[];
  progress: UserProgress;
  onStartTest: (test: MathTest, mode: StudyMode) => void;
  onResumeSession: (session: ActiveSession) => void;
  onDiscardSession: () => void;
}

const LEVEL_ORDER: LevelId[] = ['basic', 'mid-low', 'mid-high', 'advanced', 'final'];

export const HomeView: React.FC<HomeViewProps> = ({
  tests,
  progress,
  onStartTest,
  onResumeSession,
  onDiscardSession,
}) => {
  const allQuestionCount = tests.reduce((acc, t) => acc + t.questions.length, 0);
  const masteredCount = Object.values(progress.records).filter((r) => r.lastCorrect).length;
  const wrongCount = Object.values(progress.records).filter((r) => r.needsReview).length;

  return (
    <div>
      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="hero-left">
          <h1>안녕 보윤아! 오늘도 시계 탐험 출발! 🕰️</h1>
          <p>
            초등 수학 2학년 2학기 <strong>4단원 · 시각과 시간</strong> 단원 평가 10회 (총 {allQuestionCount}문제)
          </p>
        </div>

        <div className="hero-stats">
          <div className="stat-chip">
            <div className="stat-chip-val num" style={{ color: '#10B981' }}>
              {masteredCount} / {allQuestionCount}
            </div>
            <div className="stat-chip-label">정복한 문제</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-val num" style={{ color: '#F59E0B' }}>
              ⭐ {progress.totalStars}
            </div>
            <div className="stat-chip-label">모은 별 스티커</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-val num" style={{ color: wrongCount > 0 ? '#EF4444' : '#3B82F6' }}>
              {wrongCount}개
            </div>
            <div className="stat-chip-label">오답 노트</div>
          </div>
        </div>
      </section>

      {/* Active Resume Card */}
      {progress.activeSession && !progress.activeSession.finished && (
        <section className="resume-card" aria-label="이어서 풀기">
          <div className="resume-info">
            <span className="resume-badge">풀던 시험 있음</span>
            <div>
              <div className="display-font" style={{ fontSize: '1.15rem' }}>
                {progress.activeSession.title}
              </div>
              <div style={{ fontSize: '0.86rem', color: '#64748B', fontWeight: 600 }}>
                {progress.activeSession.currentIndex + 1}번 문제까지 진행 중 ·{' '}
                {progress.activeSession.mode === 'practice' ? '학습 모드' : '실전 시험'}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={onDiscardSession}
            >
              처음부터
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => onResumeSession(progress.activeSession!)}
            >
              <Play size={16} /> 이어서 풀기
            </button>
          </div>
        </section>
      )}

      {/* Tests Grouped by Level */}
      {LEVEL_ORDER.map((lvl) => {
        const meta = LEVEL_META[lvl];
        const groupTests = tests.filter((t) => t.level === lvl);
        if (groupTests.length === 0) return null;

        return (
          <section key={lvl} className="level-section">
            <div className="level-header">
              <span
                className="level-pill"
                style={{ background: meta.badgeBg, color: meta.badgeText }}
              >
                {meta.emoji} {meta.label}
              </span>
              <span className="level-desc">{meta.desc}</span>
            </div>

            <div className="test-grid">
              {groupTests.map((test) => {
                const best = progress.tests[test.id];
                const solvedInTest = test.questions.filter(
                  (q) => progress.records[q.id]?.lastCorrect
                ).length;
                const pct = Math.round((solvedInTest / test.questions.length) * 100);
                const stars = best?.stars ?? 0;

                return (
                  <article key={test.id} className="test-card">
                    <div className="test-card-top">
                      <div>
                        <h2 className="test-card-title">{test.title}</h2>
                        <p className="test-card-sub">{test.subtitle}</p>
                      </div>
                      <div className="star-row" aria-label={`별 ${stars}개`}>
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            size={20}
                            fill={s <= stars ? '#F59E0B' : '#F1F5F9'}
                            color={s <= stars ? '#D97706' : '#CBD5E1'}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="progress-bar-track">
                        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="test-card-meta" style={{ marginTop: 6 }}>
                        <span className="num">
                          정복 {solvedInTest} / {test.questions.length}문제
                        </span>
                        <span className="num">
                          {best ? `최고 ${Math.round((best.bestScore / best.total) * 100)}점` : '도전 전'}
                        </span>
                      </div>
                    </div>

                    <div className="test-card-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => onStartTest(test, 'practice')}
                      >
                        <BookOpen size={16} /> 학습 모드
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => onStartTest(test, 'exam')}
                      >
                        <ClipboardCheck size={16} /> 실전 시험
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
