import type { ActiveSession, UserProgress } from '../types';

const STORAGE_KEY = 'boyoun_math_2_2_u4_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function defaultProgress(): UserProgress {
  return {
    records: {},
    tests: {},
    totalStars: 0,
    studyDays: [],
    activeSession: null,
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      records: parsed.records ?? {},
      tests: parsed.tests ?? {},
      totalStars: parsed.totalStars ?? 0,
      studyDays: parsed.studyDays ?? [],
      activeSession: parsed.activeSession ?? null,
    };
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function recordQuestionAttempt(
  prev: UserProgress,
  questionId: string,
  isCorrect: boolean
): UserProgress {
  const existing = prev.records[questionId];
  const today = getTodayKey();
  const studyDays = prev.studyDays.includes(today)
    ? prev.studyDays
    : [...prev.studyDays, today];

  const wasAlreadyMastered = existing?.lastCorrect === true;
  const earnedStar = isCorrect && !wasAlreadyMastered ? 1 : 0;

  return {
    ...prev,
    totalStars: prev.totalStars + earnedStar,
    studyDays,
    records: {
      ...prev.records,
      [questionId]: {
        attempts: (existing?.attempts ?? 0) + 1,
        correctCount: (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0),
        lastCorrect: isCorrect,
        needsReview: !isCorrect,
        lastAnsweredAt: Date.now(),
      },
    },
  };
}

export function calcStars(score: number, total: number): number {
  if (total <= 0) return 0;
  const pct = score / total;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.4) return 1;
  return 0;
}

export function recordTestCompletion(
  prev: UserProgress,
  testId: string,
  score: number,
  total: number
): UserProgress {
  if (testId.startsWith('custom-')) return prev;
  const existing = prev.tests[testId];
  const stars = calcStars(score, total);
  const bonusStars = Math.max(0, stars - (existing?.stars ?? 0)) * 2;
  const today = getTodayKey();
  const studyDays = prev.studyDays.includes(today)
    ? prev.studyDays
    : [...prev.studyDays, today];

  return {
    ...prev,
    totalStars: prev.totalStars + bonusStars,
    studyDays,
    tests: {
      ...prev.tests,
      [testId]: {
        bestScore: Math.max(existing?.bestScore ?? 0, score),
        total,
        stars: Math.max(existing?.stars ?? 0, stars),
        completedCount: (existing?.completedCount ?? 0) + 1,
        lastCompletedAt: Date.now(),
      },
    },
  };
}

export function updateActiveSession(
  prev: UserProgress,
  session: ActiveSession | null
): UserProgress {
  return {
    ...prev,
    activeSession: session,
  };
}
