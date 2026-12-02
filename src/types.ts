export type TopicId =
  | 'read_clock'
  | 'mirror_clock'
  | 'calc_time'
  | 'day_ampm'
  | 'calendar';

export type LevelId = 'basic' | 'mid-low' | 'mid-high' | 'advanced' | 'final';

export interface QuestionImage {
  src: string;
  caption?: string;
}

export interface QuestionTable {
  headers: string[];
  rows: string[][];
}

export interface SlotDef {
  id: string;
  kind: 'number' | 'toggle';
  labelBefore?: string;
  labelAfter?: string;
  toggleOptions?: string[];
  answer: string;
}

export interface SlotsInput {
  type: 'slots';
  slots?: SlotDef[];
  rows?: SlotDef[][];
  unordered?: boolean;
}

export interface ChoiceInput {
  type: 'choice';
  options: string[];
  answer: string[];
  multi?: boolean;
}

export interface ClockTarget {
  label?: string;
  fixedHour?: number;
  targetHour: number;
  targetMinute: number;
  mode: 'minute-only' | 'both';
}

export interface ClockSetInput {
  type: 'clock_set';
  clocks: ClockTarget[];
}

export interface MatchItem {
  id: string;
  type: 'analog' | 'digital' | 'text';
  hour?: number;
  minute?: number;
  text?: string;
}

export interface MatchInput {
  type: 'match';
  left: MatchItem[];
  right: MatchItem[];
  pairs: Record<string, string>;
}

export interface DescriptiveInput {
  type: 'descriptive';
  placeholder?: string;
  rubric?: string[];
  finalInput?: SlotsInput | ChoiceInput;
  sampleAnswer?: string;
}

export type QuestionInput =
  | SlotsInput
  | ChoiceInput
  | ClockSetInput
  | MatchInput
  | DescriptiveInput;

export interface Question {
  id: string;
  no: number;
  topic: TopicId;
  prompt: string;
  isDescriptive?: boolean;
  images?: QuestionImage[];
  boxLines?: string[];
  table?: QuestionTable;
  input: QuestionInput;
  answerText: string;
  explanation: string;
  hint?: string;
}

export interface MathTest {
  id: string;
  level: LevelId;
  levelLabel: string;
  round: number;
  title: string;
  subtitle: string;
  source: string;
  questions: Question[];
}

export interface ClockUserValue {
  hour: number;
  minute: number;
}

export interface DescriptiveUserValue {
  note: string;
  finalValue?: unknown;
  selfChecked?: 'good' | 'retry';
}

export type UserAnswer =
  | Record<string, string>
  | string[]
  | ClockUserValue[]
  | DescriptiveUserValue;

export type StudyMode = 'practice' | 'exam';

export interface QuestionRecord {
  attempts: number;
  correctCount: number;
  lastCorrect: boolean;
  needsReview: boolean;
  lastAnsweredAt: number;
}

export interface TestBestRecord {
  bestScore: number;
  total: number;
  stars: number; // 0..3
  completedCount: number;
  lastCompletedAt: number;
}

export interface ActiveSession {
  sessionId: string;
  testId: string;
  title: string;
  mode: StudyMode;
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, UserAnswer>;
  checked: Record<string, boolean>;
  results: Record<string, boolean>;
  startedAt: number;
  finished?: boolean;
}

export interface UserProgress {
  records: Record<string, QuestionRecord>;
  tests: Record<string, TestBestRecord>;
  totalStars: number;
  studyDays: string[]; // YYYY-MM-DD
  activeSession: ActiveSession | null;
}

export const TOPIC_META: Record<
  TopicId,
  { label: string; short: string; emoji: string; color: string; desc: string }
> = {
  read_clock: {
    label: '시계 읽기 · 몇 시 몇 분 전',
    short: '시계 읽기',
    emoji: '🕐',
    color: '#3B82F6',
    desc: '짧은바늘과 긴바늘을 읽고 두 가지 방법으로 시각을 나타내요',
  },
  mirror_clock: {
    label: '거울에 비친 시계',
    short: '거울 시계',
    emoji: '🪞',
    color: '#EC4899',
    desc: '거울 속에 좌우가 바뀐 시계의 진짜 시각을 찾아내요',
  },
  calc_time: {
    label: '시각과 시간 계산',
    short: '시간 계산',
    emoji: '⏱️',
    color: '#F97316',
    desc: '몇 시간 몇 분 전·후의 시각과 걸린 시간을 구해요',
  },
  day_ampm: {
    label: '오전·오후와 하루의 시간',
    short: '오전·오후',
    emoji: '☀️',
    color: '#10B981',
    desc: '하루는 24시간! 오전과 오후를 넘나드는 시간을 계산해요',
  },
  calendar: {
    label: '달력 · 일주일 · 1년',
    short: '달력과 1년',
    emoji: '📅',
    color: '#8B5CF6',
    desc: '7일 = 1주일, 12개월 = 1년, 큰달 31일과 작은달 30일을 익혀요',
  },
};

export const LEVEL_META: Record<
  LevelId,
  { label: string; emoji: string; badgeBg: string; badgeText: string; desc: string }
> = {
  basic: {
    label: '기본',
    emoji: '🌱',
    badgeBg: '#E0F2FE',
    badgeText: '#0369A1',
    desc: '기초 개념 확인',
  },
  'mid-low': {
    label: '실력 下',
    emoji: '🌿',
    badgeBg: '#DCFCE7',
    badgeText: '#15803D',
    desc: '탄탄한 실력 다지기',
  },
  'mid-high': {
    label: '실력 上',
    emoji: '🌳',
    badgeBg: '#FEF3C7',
    badgeText: '#B45309',
    desc: '응용 문제 도전',
  },
  advanced: {
    label: '심화',
    emoji: '🌟',
    badgeBg: '#FCE7F3',
    badgeText: '#BE185D',
    desc: '사고력 완성',
  },
  final: {
    label: '총정리',
    emoji: '🏆',
    badgeBg: '#FFEDD5',
    badgeText: '#C2410C',
    desc: '실전 단원 마무리',
  },
};
