import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Lightbulb,
  PenTool,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import type { ActiveSession, Question, UserAnswer } from '../types';
import { TOPIC_META } from '../types';
import { gradeAnswer, isAnswerFilled } from '../utils/grading';
import { calcStars } from '../utils/storage';
import { QuestionInputWidget } from './QuestionInputWidget';
import { Scratchpad } from './Scratchpad';
import { ConceptModal } from './ConceptModal';
import { getConceptsForQuestion } from '../data/concepts';

interface TestRunnerProps {
  session: ActiveSession;
  questions: Question[];
  onUpdateSession: (next: ActiveSession) => void;
  onRecordAnswer: (questionId: string, isCorrect: boolean) => void;
  onCompleteTest: (testId: string, score: number, total: number) => void;
  onRetryWrong: (wrongIds: string[], title: string) => void;
  onExit: () => void;
}

const PRAISE = [
  '정답이에요! 보윤이 최고! 🌟',
  '와! 정확하게 풀었어요! 🎉',
  '대단해요! 시계 박사 보윤이! 👏',
  '완벽해요! 척척 잘 푸네요! ✨',
  '딩동댕! 너무 잘했어요! 🏆',
];

export const TestRunner: React.FC<TestRunnerProps> = ({
  session,
  questions,
  onUpdateSession,
  onRecordAnswer,
  onCompleteTest,
  onRetryWrong,
  onExit,
}) => {
  const [showPad, setShowPad] = useState<boolean>(() => window.innerWidth >= 960);
  const [showHint, setShowHint] = useState(false);
  const [zoomImg, setZoomImg] = useState<{ src: string; caption?: string } | null>(null);
  const [showConcept, setShowConcept] = useState(false);

  const currentQ = questions[session.currentIndex];
  const total = questions.length;

  const answeredCount = useMemo(
    () => questions.filter((q) => isAnswerFilled(q.input, session.answers[q.id])).length,
    [questions, session.answers]
  );

  const isCurrentChecked = Boolean(session.checked[currentQ?.id ?? '']);
  const isCurrentCorrect = Boolean(session.results[currentQ?.id ?? '']);
  const currentAns = currentQ ? session.answers[currentQ.id] : undefined;
  const canCheckCurrent = currentQ ? isAnswerFilled(currentQ.input, currentAns) : false;

  const setIndex = (idx: number) => {
    setShowHint(false);
    onUpdateSession({ ...session, currentIndex: Math.max(0, Math.min(total - 1, idx)) });
  };

  const handleAnswerChange = (val: UserAnswer) => {
    if (!currentQ) return;
    onUpdateSession({
      ...session,
      answers: {
        ...session.answers,
        [currentQ.id]: val,
      },
    });
  };

  const handleCheckPractice = () => {
    if (!currentQ) return;
    const ok = gradeAnswer(currentQ.input, currentAns);
    onRecordAnswer(currentQ.id, ok);
    const nextChecked = { ...session.checked, [currentQ.id]: true };
    const nextResults = { ...session.results, [currentQ.id]: ok };
    onUpdateSession({
      ...session,
      checked: nextChecked,
      results: nextResults,
    });
  };

  const handleRetryCurrent = () => {
    if (!currentQ) return;
    const nextChecked = { ...session.checked };
    const nextResults = { ...session.results };
    delete nextChecked[currentQ.id];
    delete nextResults[currentQ.id];
    onUpdateSession({
      ...session,
      checked: nextChecked,
      results: nextResults,
    });
  };

  const handleFinishSession = () => {
    const nextChecked: Record<string, boolean> = { ...session.checked };
    const nextResults: Record<string, boolean> = { ...session.results };
    let score = 0;

    for (const q of questions) {
      if (!nextChecked[q.id]) {
        const ok = gradeAnswer(q.input, session.answers[q.id]);
        nextChecked[q.id] = true;
        nextResults[q.id] = ok;
        onRecordAnswer(q.id, ok);
      }
      if (nextResults[q.id]) score += 1;
    }

    onCompleteTest(session.testId, score, total);
    onUpdateSession({
      ...session,
      checked: nextChecked,
      results: nextResults,
      finished: true,
    });
  };

  // ==================== RESULTS SUMMARY SCREEN ====================
  if (session.finished) {
    const score = questions.filter((q) => session.results[q.id]).length;
    const pct = Math.round((score / Math.max(1, total)) * 100);
    const stars = calcStars(score, total);
    const wrongQuestions = questions.filter((q) => !session.results[q.id]);

    return (
      <div className="runner-shell">
        <header className="runner-header">
          <div className="runner-header-top">
            <button type="button" className="btn btn-sm btn-secondary" onClick={onExit}>
              <ChevronLeft size={18} /> 목록으로
            </button>
            <div className="runner-title">{session.title} 결과</div>
            <div style={{ width: 84 }} />
          </div>
        </header>

        <main className="main-container">
          <div className="result-card">
            <div className="star-row" style={{ justifyContent: 'center', marginBottom: 8 }}>
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  size={40}
                  fill={s <= stars ? '#F59E0B' : '#E2E8F0'}
                  color={s <= stars ? '#D97706' : '#CBD5E1'}
                />
              ))}
            </div>
            <h1 className="display-font" style={{ margin: '4px 0', fontSize: '2rem' }}>
              {pct >= 90
                ? '보윤이 완전 최고예요! 🏆'
                : pct >= 70
                  ? '참 잘했어요! 조금만 더 힘내요! 🎉'
                  : '끝까지 풀어낸 보윤이 멋져요! 💪'}
            </h1>
            <p style={{ color: '#64748B', margin: 0, fontWeight: 600 }}>{session.title}</p>

            <div className="score-circle">
              <div className="score-big num">{pct}점</div>
              <div className="num" style={{ fontWeight: 800, color: '#92400E', marginTop: 4 }}>
                {score} / {total} 문제
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 20 }}>
              {wrongQuestions.length > 0 && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    onRetryWrong(
                      wrongQuestions.map((q) => q.id),
                      `${session.title} 오답 다시 풀기`
                    )
                  }
                >
                  <RotateCcw size={18} /> 틀린 {wrongQuestions.length}문제 다시 풀기
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onUpdateSession({ ...session, finished: false, currentIndex: 0 })}
              >
                풀이 하나씩 보기
              </button>
              <button type="button" className="btn btn-mint" onClick={onExit}>
                <Trophy size={18} /> 홈으로 돌아가기
              </button>
            </div>

            <div style={{ marginTop: 28, textAlign: 'left' }}>
              <h3 className="display-font" style={{ fontSize: '1.2rem', marginBottom: 12 }}>
                문항별 채점 결과
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 10 }}>
                {questions.map((q, i) => {
                  const ok = Boolean(session.results[q.id]);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() =>
                        onUpdateSession({ ...session, finished: false, currentIndex: i })
                      }
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        borderRadius: 14,
                        border: `2px solid ${ok ? '#6EE7B7' : '#FCA5A5'}`,
                        background: ok ? '#ECFDF5' : '#FEF2F2',
                        fontWeight: 700,
                      }}
                    >
                      <span>{i + 1}번</span>
                      <span style={{ fontSize: '0.84rem', color: ok ? '#047857' : '#B91C1C' }}>
                        {ok ? '정답 ⭕' : `답: ${q.answerText.slice(0, 12)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!currentQ) return null;

  const topicInfo = TOPIC_META[currentQ.topic];
  const praiseMsg = PRAISE[session.currentIndex % PRAISE.length];
  const isLocked = session.mode === 'practice' ? isCurrentChecked : isCurrentChecked;
  const qConcepts = getConceptsForQuestion(currentQ);
  // 실전 시험에서는 채점 전 개념 보기를 숨겨요(힌트가 되지 않도록)
  const canSeeConcept = qConcepts.length > 0 && (session.mode === 'practice' || isCurrentChecked);

  return (
    <div className="runner-shell">
      {/* Top Bar */}
      <header className="runner-header">
        <div className="runner-header-top">
          <div className="runner-title-wrap">
            <button type="button" className="btn btn-sm btn-secondary" onClick={onExit}>
              <ChevronLeft size={18} /> 나가기
            </button>
            <span className="runner-title">{session.title}</span>
            <span className={`mode-chip ${session.mode}`}>
              {session.mode === 'practice' ? '학습 모드' : '실전 시험'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className={`btn btn-sm ${showPad ? 'btn-soft' : 'btn-secondary'}`}
              onClick={() => setShowPad((v) => !v)}
            >
              <PenTool size={16} />
              <span>{showPad ? '연습장 닫기' : '연습장 열기'}</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-mint"
              onClick={handleFinishSession}
            >
              <Trophy size={16} />
              <span>{session.mode === 'exam' ? `채점하기 (${answeredCount}/${total})` : '결과 보기'}</span>
            </button>
          </div>
        </div>

        {/* Question Jump Strip */}
        <div className="q-strip" role="navigation" aria-label="문항 이동">
          {questions.map((q, idx) => {
            const isCurr = idx === session.currentIndex;
            const checked = Boolean(session.checked[q.id]);
            const ok = Boolean(session.results[q.id]);
            const filled = isAnswerFilled(q.input, session.answers[q.id]);
            const cls = [
              'q-dot num',
              isCurr ? 'current' : '',
              checked ? (ok ? 'correct' : 'wrong') : filled ? 'answered' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button key={q.id} type="button" className={cls} onClick={() => setIndex(idx)}>
                {idx + 1}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className={`runner-body ${showPad ? 'with-pad' : ''}`}>
        <section className="question-card" aria-label={`${session.currentIndex + 1}번 문제`}>
          <div className="q-meta-row">
            <span className="q-num-badge num">
              {session.currentIndex + 1}번 / {total}
              {currentQ.isDescriptive && (
                <span style={{ fontSize: '0.78rem', background: '#FF6B4A', color: '#fff', padding: '2px 8px', borderRadius: 99 }}>
                  서술형
                </span>
              )}
            </span>
            <span className="q-topic-tag">
              {topicInfo.emoji} {topicInfo.short}
            </span>
            {canSeeConcept && (
              <button
                type="button"
                className="btn btn-sm concept-open-btn"
                onClick={() => setShowConcept(true)}
                title={qConcepts.map((c) => c.title).join(', ')}
              >
                <BookOpen size={16} /> 개념 배우기
              </button>
            )}
          </div>

          <h2 className="q-prompt">{currentQ.prompt}</h2>

          {/* Images */}
          {currentQ.images && currentQ.images.length > 0 && (
            <div className="q-images">
              {currentQ.images.map((im, idx) => (
                <figure
                  key={idx}
                  className="q-image-figure"
                  onClick={() => setZoomImg(im)}
                  title="눌러서 크게 보기"
                >
                  <img src={`./${im.src}`} alt={im.caption ?? `${currentQ.no}번 문제 그림`} />
                  {im.caption && <figcaption>{im.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}

          {/* Callout Box */}
          {currentQ.boxLines && currentQ.boxLines.length > 0 && (
            <div className="q-box-lines">
              {currentQ.boxLines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          )}

          {/* Table */}
          {currentQ.table && (
            <div className="q-table-wrap">
              <table className="q-table">
                <thead>
                  <tr>
                    {currentQ.table.headers.map((h, i) => (
                      <th key={i}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentQ.table.rows.map((row, rI) => (
                    <tr key={rI}>
                      {row.map((cell, cI) => (
                        <td key={cI}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Interactive Answer Widget */}
          <QuestionInputWidget
            questionId={currentQ.id}
            input={currentQ.input}
            value={currentAns}
            locked={isLocked}
            showResult={isCurrentChecked}
            onChange={handleAnswerChange}
          />

          {/* Hint in practice mode */}
          {session.mode === 'practice' && !isCurrentChecked && currentQ.hint && (
            <div>
              {showHint ? (
                <div className="hint-box">💡 힌트: {currentQ.hint}</div>
              ) : (
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setShowHint(true)}
                >
                  <Lightbulb size={16} color="#D97706" /> 힌트 살짝 보기
                </button>
              )}
            </div>
          )}

          {/* Feedback Banner */}
          {isCurrentChecked && (
            <div className={`feedback-banner ${isCurrentCorrect ? 'correct' : 'wrong'}`}>
              <div className="feedback-title">
                {isCurrentCorrect ? (
                  <>
                    <CheckCircle2 size={24} />
                    <span>{praiseMsg}</span>
                  </>
                ) : (
                  <>
                    <XCircle size={24} />
                    <span>아쉬워요! 풀이를 보고 다시 도전해 볼까요?</span>
                  </>
                )}
              </div>
              <div style={{ fontWeight: 800, fontSize: '1.02rem' }}>
                정답: <span style={{ textDecoration: 'underline' }}>{currentQ.answerText}</span>
              </div>
              <div className="explanation-box">
                <strong>📘 풀이:</strong> {currentQ.explanation}
              </div>
              {(!isCurrentCorrect || canSeeConcept) && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {!isCurrentCorrect && session.mode === 'practice' && (
                    <button type="button" className="btn btn-sm btn-secondary" onClick={handleRetryCurrent}>
                      <RotateCcw size={16} /> 이 문제 다시 풀어보기
                    </button>
                  )}
                  {canSeeConcept && (
                    <button type="button" className="btn btn-sm concept-open-btn" onClick={() => setShowConcept(true)}>
                      <BookOpen size={16} /> {isCurrentCorrect ? '개념 한 번 더 정리하기' : '개념 다시 공부하기'}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="runner-footer">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={session.currentIndex === 0}
              onClick={() => setIndex(session.currentIndex - 1)}
            >
              <ArrowLeft size={18} /> 이전 문제
            </button>

            <div style={{ display: 'flex', gap: 10 }}>
              {session.mode === 'practice' && !isCurrentChecked && (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!canCheckCurrent}
                  onClick={handleCheckPractice}
                >
                  <Sparkles size={18} /> 정답 확인
                </button>
              )}

              {session.currentIndex < total - 1 ? (
                <button
                  type="button"
                  className={`btn ${isCurrentChecked || session.mode === 'exam' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setIndex(session.currentIndex + 1)}
                >
                  다음 문제 <ArrowRight size={18} />
                </button>
              ) : (
                <button type="button" className="btn btn-mint" onClick={handleFinishSession}>
                  <Trophy size={18} /> 결과 확인하기
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Live Tablet Scratchpad */}
        {showPad && <Scratchpad resetKey={currentQ.id} />}
      </main>

      {/* Concept Learning Modal */}
      {showConcept && (
        <ConceptModal
          key={currentQ.id}
          concepts={qConcepts}
          heading={`${session.currentIndex + 1}번 문제 개념 배우기`}
          onClose={() => setShowConcept(false)}
        />
      )}

      {/* Image Zoom Lightbox */}
      {zoomImg && (
        <div className="modal-backdrop" onClick={() => setZoomImg(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={`./${zoomImg.src}`} alt={zoomImg.caption ?? '확대된 그림'} />
            {zoomImg.caption && <div style={{ fontWeight: 800 }}>{zoomImg.caption}</div>}
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setZoomImg(null)}>
              <X size={16} /> 닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
