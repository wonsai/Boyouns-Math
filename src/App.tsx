import { useEffect, useMemo, useState } from 'react';
import { Award, BookMarked, Clock, Dices, Home, RotateCcw, Star } from 'lucide-react';
import testsRaw from './data/tests.json';
import type { ActiveSession, MathTest, Question, StudyMode, UserProgress } from './types';
import {
  defaultProgress,
  loadProgress,
  recordQuestionAttempt,
  recordTestCompletion,
  saveProgress,
  updateActiveSession,
} from './utils/storage';
import { HomeView } from './components/HomeView';
import { ClockLab } from './components/ClockLab';
import { ReviewHub } from './components/ReviewHub';
import { ProgressView } from './components/ProgressView';
import { RandomQuiz } from './components/RandomQuiz';
import { TestRunner } from './components/TestRunner';

type TabId = 'home' | 'random' | 'clock' | 'review' | 'progress';

const TESTS = testsRaw as MathTest[];

export function App() {
  const [tab, setTab] = useState<TabId>('home');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [runningSession, setRunningSession] = useState<ActiveSession | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const questionMap = useMemo(() => {
    const map: Record<string, Question> = {};
    for (const t of TESTS) {
      for (const q of t.questions) {
        map[q.id] = q;
      }
    }
    return map;
  }, []);

  const wrongCount = useMemo(
    () => Object.values(progress.records).filter((r) => r.needsReview).length,
    [progress.records]
  );

  const startTest = (test: MathTest, mode: StudyMode) => {
    const session: ActiveSession = {
      sessionId: `${test.id}-${Date.now()}`,
      testId: test.id,
      title: test.title,
      mode,
      questionIds: test.questions.map((q) => q.id),
      currentIndex: 0,
      answers: {},
      checked: {},
      results: {},
      startedAt: Date.now(),
      finished: false,
    };
    setRunningSession(session);
    setProgress((prev) => updateActiveSession(prev, session));
  };

  const startCustomSession = (questionIds: string[], title: string, mode: StudyMode = 'practice') => {
    if (questionIds.length === 0) return;
    const session: ActiveSession = {
      sessionId: `custom-${Date.now()}`,
      testId: `custom-${Date.now()}`,
      title,
      mode,
      questionIds,
      currentIndex: 0,
      answers: {},
      checked: {},
      results: {},
      startedAt: Date.now(),
      finished: false,
    };
    setRunningSession(session);
    setProgress((prev) => updateActiveSession(prev, session));
  };

  const handleUpdateSession = (next: ActiveSession) => {
    setRunningSession(next);
    setProgress((prev) => updateActiveSession(prev, next.finished ? null : next));
  };

  const handleRecordAnswer = (questionId: string, isCorrect: boolean) => {
    setProgress((prev) => recordQuestionAttempt(prev, questionId, isCorrect));
  };

  const handleCompleteTest = (testId: string, score: number, total: number) => {
    setProgress((prev) => recordTestCompletion(prev, testId, score, total));
  };

  const handleExitRunner = () => {
    setRunningSession(null);
  };

  if (runningSession) {
    const sessionQuestions = runningSession.questionIds
      .map((id) => questionMap[id])
      .filter((q): q is Question => Boolean(q));

    return (
      <TestRunner
        session={runningSession}
        questions={sessionQuestions}
        onUpdateSession={handleUpdateSession}
        onRecordAnswer={handleRecordAnswer}
        onCompleteTest={handleCompleteTest}
        onRetryWrong={(wrongIds, title) => startCustomSession(wrongIds, title)}
        onExit={handleExitRunner}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="top-nav-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => setTab('home')}
          >
            <div className="brand-icon">
              <Clock size={24} strokeWidth={2.5} />
            </div>
            <div>
              <div className="brand-title">보윤이 수학 2-2</div>
              <div className="brand-sub">4단원 · 시각과 시간</div>
            </div>
          </button>

          <nav className="nav-tabs" aria-label="주요 메뉴">
            <button
              type="button"
              className={`nav-tab ${tab === 'home' ? 'active' : ''}`}
              onClick={() => setTab('home')}
            >
              <Home size={18} />
              <span>단원 평가</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${tab === 'random' ? 'active' : ''}`}
              onClick={() => setTab('random')}
            >
              <Dices size={18} />
              <span>랜덤 문제</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${tab === 'clock' ? 'active' : ''}`}
              onClick={() => setTab('clock')}
            >
              <BookMarked size={18} />
              <span>시계 놀이터</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${tab === 'review' ? 'active' : ''}`}
              onClick={() => setTab('review')}
            >
              <RotateCcw size={18} />
              <span>오답 · 연습</span>
              {wrongCount > 0 && <span className="nav-badge num">{wrongCount}</span>}
            </button>
            <button
              type="button"
              className={`nav-tab ${tab === 'progress' ? 'active' : ''}`}
              onClick={() => setTab('progress')}
            >
              <Award size={18} />
              <span>내 기록</span>
            </button>
          </nav>

          <div className="star-pill num" aria-label={`별 ${progress.totalStars}개`}>
            <Star size={18} fill="#F59E0B" color="#D97706" />
            <span>{progress.totalStars}</span>
          </div>
        </div>
      </header>

      <main className="main-container">
        {tab === 'home' && (
          <HomeView
            tests={TESTS}
            progress={progress}
            onStartTest={startTest}
            onResumeSession={(sess) => setRunningSession(sess)}
            onDiscardSession={() => setProgress((prev) => updateActiveSession(prev, null))}
          />
        )}
        {tab === 'random' && (
          <RandomQuiz
            tests={TESTS}
            progress={progress}
            onStart={startCustomSession}
          />
        )}
        {tab === 'clock' && <ClockLab />}
        {tab === 'review' && (
          <ReviewHub
            tests={TESTS}
            progress={progress}
            onStartCustomSession={startCustomSession}
          />
        )}
        {tab === 'progress' && (
          <ProgressView
            tests={TESTS}
            progress={progress}
            onResetAll={() => setProgress(defaultProgress())}
          />
        )}
      </main>
    </div>
  );
}

export default App;
