import React from 'react';
import { CheckCircle2, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { MathTest, Question, TopicId, UserProgress } from '../types';
import { TOPIC_META } from '../types';

interface ReviewHubProps {
  tests: MathTest[];
  progress: UserProgress;
  onStartCustomSession: (questionIds: string[], title: string) => void;
}

const TOPICS: TopicId[] = ['mirror_clock', 'read_clock', 'calc_time', 'day_ampm', 'calendar'];

export const ReviewHub: React.FC<ReviewHubProps> = ({
  tests,
  progress,
  onStartCustomSession,
}) => {
  const allQuestions: Array<{ q: Question; testTitle: string }> = tests.flatMap((t) =>
    t.questions.map((q) => ({ q, testTitle: t.title }))
  );

  const wrongList = allQuestions.filter(({ q }) => progress.records[q.id]?.needsReview);

  const launchTopicDrill = (topic: TopicId) => {
    const pool = allQuestions.filter(({ q }) => q.topic === topic).map(({ q }) => q.id);
    // Prioritize unmastered or wrong questions first, then shuffle
    const sorted = [...pool].sort((a, b) => {
      const ra = progress.records[a];
      const rb = progress.records[b];
      const scoreA = ra?.needsReview ? 0 : !ra?.lastCorrect ? 1 : 2;
      const scoreB = rb?.needsReview ? 0 : !rb?.lastCorrect ? 1 : 2;
      if (scoreA !== scoreB) return scoreA - scoreB;
      return Math.random() - 0.5;
    });
    const picked = sorted.slice(0, Math.min(10, sorted.length));
    onStartCustomSession(picked, `${TOPIC_META[topic].short} 집중 연습 (${picked.length}문제)`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Wrong Answer Notebook */}
      <section className="panel-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <h2 className="display-font" style={{ margin: 0, fontSize: '1.45rem' }}>
              📝 보윤이 오답 노트 ({wrongList.length}문제)
            </h2>
            <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.92rem', fontWeight: 600 }}>
              틀렸던 문제를 다시 맞히면 오답 노트에서 자동으로 졸업해요!
            </p>
          </div>
          {wrongList.length > 0 && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onStartCustomSession(
                  wrongList.map(({ q }) => q.id),
                  `오답 노트 정복하기 (${wrongList.length}문제)`
                )
              }
            >
              <RotateCcw size={18} /> 오답 {wrongList.length}문제 모두 다시 풀기
            </button>
          )}
        </div>

        {wrongList.length === 0 ? (
          <div
            style={{
              background: '#ECFDF5',
              border: '2px dashed #6EE7B7',
              borderRadius: 18,
              padding: '28px 20px',
              textAlign: 'center',
              color: '#065F46',
              fontWeight: 700,
            }}
          >
            <CheckCircle2 size={36} style={{ marginBottom: 8 }} />
            <div className="display-font" style={{ fontSize: '1.25rem' }}>
              오답 노트가 깨끗해요!
            </div>
            <div style={{ fontSize: '0.92rem', marginTop: 4, opacity: 0.85 }}>
              단원 평가나 아래 유형별 집중 연습을 풀면, 틀린 문제가 여기에 자동으로 모여요.
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 12 }}>
            {wrongList.map(({ q, testTitle }) => (
              <div
                key={q.id}
                style={{
                  background: '#FFFBF2',
                  border: '1.5px solid #FDBA74',
                  borderRadius: 16,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: '#9A3412', marginBottom: 6 }}>
                    <span>{testTitle} · {q.no}번</span>
                    <span>{TOPIC_META[q.topic].emoji} {TOPIC_META[q.topic].short}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#1E293B' }}>
                    {q.prompt.length > 68 ? `${q.prompt.slice(0, 68)}...` : q.prompt}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-soft"
                  onClick={() => onStartCustomSession([q.id], `${testTitle} ${q.no}번 다시 풀기`)}
                >
                  <Play size={15} /> 이 문제 다시 풀기
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Topic-Focused Drills */}
      <section className="panel-card">
        <h2 className="display-font" style={{ margin: '0 0 6px', fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={20} color="#FF6B4A" /> 주제별 10문제 집중 훈련
        </h2>
        <p style={{ margin: '0 0 18px', color: '#64748B', fontSize: '0.92rem', fontWeight: 600 }}>
          약한 유형만 골라서 10문제씩 쏙쏙 연습해 보세요! (안 푼 문제와 틀린 문제부터 먼저 나와요)
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {TOPICS.map((tid) => {
            const meta = TOPIC_META[tid];
            const pool = allQuestions.filter(({ q }) => q.topic === tid);
            const mastered = pool.filter(({ q }) => progress.records[q.id]?.lastCorrect).length;
            const pct = Math.round((mastered / Math.max(1, pool.length)) * 100);

            return (
              <article
                key={tid}
                style={{
                  background: '#FFFDF8',
                  border: '2px solid #EBE0CC',
                  borderRadius: 20,
                  padding: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>{meta.emoji}</div>
                  <h3 className="display-font" style={{ margin: '0 0 4px', fontSize: '1.18rem' }}>
                    {meta.label}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: '#64748B', lineHeight: 1.5 }}>
                    {meta.desc}
                  </p>
                </div>

                <div>
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${pct}%`, background: meta.color }}
                    />
                  </div>
                  <div className="test-card-meta" style={{ marginTop: 6 }}>
                    <span className="num">총 {pool.length}문제</span>
                    <span className="num">{mastered}문제 정복 ({pct}%)</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => launchTopicDrill(tid)}
                >
                  <Play size={15} /> 10문제 집중 연습
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
