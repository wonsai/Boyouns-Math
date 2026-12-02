import type { Question, TopicId } from '../types';

export type ConceptId =
  | 'read_minute'
  | 'read_hour'
  | 'minutes_before'
  | 'mirror_clock'
  | 'elapsed_time'
  | 'time_before_after'
  | 'hour_minute_convert'
  | 'ampm'
  | 'day_24'
  | 'week'
  | 'month_days'
  | 'year_month'
  | 'fast_clock'
  | 'hand_rotation';

export interface Concept {
  id: ConceptId;
  title: string;
  emoji: string;
  color: string;
  summary: string;
  points: string[];
  example: { question: string; steps: string[]; answer: string };
  tip: string;
  demo?: { hour: number; minute: number; mirrored?: boolean; caption: string };
  facts?: { left: string; right: string }[];
}

export const CONCEPTS: Record<ConceptId, Concept> = {
  read_minute: {
    id: 'read_minute',
    title: '긴바늘로 "분" 읽기',
    emoji: '🕐',
    color: '#3B82F6',
    summary: '긴바늘은 "분"을 알려줘요. 숫자 하나는 5분, 작은 눈금 한 칸은 1분이에요.',
    points: [
      '긴바늘이 가리키는 숫자 × 5 = 분 (예: 숫자 3 → 15분)',
      '숫자와 숫자 사이에는 작은 눈금이 5칸 있어요. 한 칸 = 1분',
      '긴바늘이 12를 가리키면 "정각"(0분)이에요.',
      '숫자를 지나서 작은 눈금 몇 칸 더 갔는지 세어서 더해요.',
    ],
    facts: [
      { left: '1', right: '5분' },
      { left: '2', right: '10분' },
      { left: '3', right: '15분' },
      { left: '4', right: '20분' },
      { left: '5', right: '25분' },
      { left: '6', right: '30분' },
      { left: '7', right: '35분' },
      { left: '8', right: '40분' },
      { left: '9', right: '45분' },
      { left: '10', right: '50분' },
      { left: '11', right: '55분' },
      { left: '12', right: '0분' },
    ],
    example: {
      question: '긴바늘이 4에서 작은 눈금 3칸 더 간 곳을 가리켜요. 몇 분일까요?',
      steps: ['숫자 4 → 4 × 5 = 20분', '작은 눈금 3칸 더 → 20 + 3 = 23분'],
      answer: '23분',
    },
    tip: '5, 10, 15, 20 … 5씩 뛰어 세기를 하면 빨리 읽을 수 있어요!',
    demo: { hour: 2, minute: 23, caption: '2시 23분 — 긴바늘이 4를 지나 작은 눈금 3칸 더!' },
  },
  read_hour: {
    id: 'read_hour',
    title: '짧은바늘로 "시" 읽기',
    emoji: '⏰',
    color: '#6366F1',
    summary: '짧은바늘은 "시"를 알려줘요. 두 숫자 사이에 있으면 앞(작은) 숫자를 읽어요.',
    points: [
      '짧은바늘이 숫자를 딱 가리키면 그 숫자가 "시"예요.',
      '짧은바늘이 두 숫자 사이에 있으면 이미 지나온 숫자를 "시"로 읽어요.',
      '예) 짧은바늘이 7과 8 사이 → 7시 몇 분',
      '단, 12와 1 사이라면 12시 몇 분이에요.',
    ],
    example: {
      question: '짧은바늘이 1과 2 사이, 긴바늘이 6에서 작은 눈금 3칸 더 간 곳을 가리켜요.',
      steps: [
        '짧은바늘: 1과 2 사이 → 1시',
        '긴바늘: 6 × 5 = 30분, +3칸 → 33분',
        '합치면 1시 33분',
      ],
      answer: '1시 33분',
    },
    tip: '먼저 짧은바늘(시) → 그다음 긴바늘(분) 순서로 읽어요.',
    demo: { hour: 1, minute: 33, caption: '1시 33분 — 짧은바늘은 1과 2 사이' },
  },
  minutes_before: {
    id: 'minutes_before',
    title: '"몇 시 몇 분 전"으로 읽기',
    emoji: '⏪',
    color: '#F97316',
    summary: '다음 정각까지 몇 분 남았는지로 시각을 말하는 방법이에요.',
    points: [
      '1시간 = 60분이므로, 60에서 지금의 "분"을 빼면 남은 분이 나와요.',
      '"시"는 하나 더 큰 수(다음 정각)를 말해요.',
      '예) 6시 50분 → 7시까지 10분 남음 → 7시 10분 전',
      '거꾸로, 8시 15분 전 = 7시 45분',
    ],
    example: {
      question: '2시 55분은 몇 시 몇 분 전일까요?',
      steps: ['다음 정각은 3시', '60 − 55 = 5분 남음', '그래서 3시 5분 전'],
      answer: '3시 5분 전',
    },
    tip: '긴바늘에서 12까지 거꾸로 몇 분 남았는지 세어 보세요!',
    demo: { hour: 6, minute: 50, caption: '6시 50분 = 7시 10분 전' },
  },
  mirror_clock: {
    id: 'mirror_clock',
    title: '거울에 비친 시계',
    emoji: '🪞',
    color: '#0EA5E9',
    summary: '거울에 비치면 시계의 왼쪽과 오른쪽이 서로 바뀌어 보여요.',
    points: [
      '12와 6은 제자리, 3 ↔ 9, 2 ↔ 10, 1 ↔ 11, 4 ↔ 8, 5 ↔ 7 이 서로 바뀌어요.',
      '바늘이 가리키는 숫자를 반대쪽 숫자로 바꿔서 읽어요.',
      '쉽게 하는 법: 12시 정각에서 바늘 위치를 좌우로 뒤집어 상상해요.',
    ],
    example: {
      question: '거울에 비친 시계의 짧은바늘이 9, 긴바늘이 12를 가리켜요. 실제 시각은?',
      steps: ['긴바늘 12 → 그대로 12 → 정각', '짧은바늘 9 → 반대쪽 3', '실제 시각은 3시'],
      answer: '3시',
    },
    tip: '종이에 시계를 그리고 뒤집어 비춰 보면 바로 이해돼요!',
    demo: { hour: 3, minute: 0, mirrored: true, caption: '3시가 거울에 비친 모습' },
  },
  elapsed_time: {
    id: 'elapsed_time',
    title: '걸린 시간 구하기',
    emoji: '⏳',
    color: '#14B8A6',
    summary: '시작한 시각부터 끝난 시각까지 시간이 얼마나 흘렀는지 구해요.',
    points: [
      '긴바늘이 한 바퀴 돌면 1시간(60분)이 지나요.',
      '시작 시각에서 정각 단위로 먼저 "몇 시간"을 세고, 남은 "분"을 세어요.',
      '시간 띠(눈금 칸)를 그리면 한눈에 볼 수 있어요. 한 칸 = 10분',
      '누가 더 오래/짧게 했는지는 걸린 시간을 각각 구해서 비교해요.',
    ],
    example: {
      question: '1시 20분부터 3시 10분까지는 몇 시간 몇 분일까요?',
      steps: [
        '1시 20분 → 2시 20분 : 1시간',
        '2시 20분 → 3시 : 40분',
        '3시 → 3시 10분 : 10분',
        '1시간 + 40분 + 10분 = 1시간 50분',
      ],
      answer: '1시간 50분',
    },
    tip: '정각(○시)을 징검다리로 써서 나누어 세면 실수가 줄어요!',
    demo: { hour: 1, minute: 20, caption: '시작: 1시 20분 — 여기서부터 세어 봐요' },
  },
  time_before_after: {
    id: 'time_before_after',
    title: '몇 분 전·후의 시각 구하기',
    emoji: '🔁',
    color: '#8B5CF6',
    summary: '어떤 시각에서 시간을 더하거나 빼서 새로운 시각을 구해요.',
    points: [
      '"후" 또는 "끝난 시각" → 시간을 더해요.',
      '"전" 또는 "시작한 시각" → 시간을 빼요.',
      '시간 먼저, 분은 나중에 계산하면 쉬워요.',
      '분이 60을 넘으면 60분을 1시간으로 바꿔 올려요.',
    ],
    example: {
      question: '11시 30분에 끝난 게임을 2시간 20분 동안 했어요. 시작한 시각은?',
      steps: [
        '끝난 시각에서 빼기',
        '11시 30분 − 2시간 = 9시 30분',
        '9시 30분 − 20분 = 9시 10분',
      ],
      answer: '9시 10분',
    },
    tip: '쉬는 시간·수업 시간이 섞이면 하나씩 차례대로 더해 가요.',
    demo: { hour: 9, minute: 10, caption: '9시 10분 + 2시간 20분 = 11시 30분' },
  },
  hour_minute_convert: {
    id: 'hour_minute_convert',
    title: '1시간 = 60분',
    emoji: '🔄',
    color: '#EC4899',
    summary: '시간과 분은 서로 바꿀 수 있어요. 1시간은 60분이에요.',
    points: [
      '○시간 □분 → 분으로: ○ × 60 + □',
      '분 → ○시간 □분: 60분씩 묶어서 몇 묶음인지 세고, 남은 것이 □분',
      '예) 1시간 20분 = 60 + 20 = 80분',
      '예) 95분 = 60분 + 35분 = 1시간 35분',
    ],
    facts: [
      { left: '1시간', right: '60분' },
      { left: '2시간', right: '120분' },
      { left: '3시간', right: '180분' },
    ],
    example: {
      question: '130분은 몇 시간 몇 분일까요?',
      steps: ['130에서 60을 빼면 70 (1시간)', '70에서 60을 빼면 10 (2시간)', '남은 10분'],
      answer: '2시간 10분',
    },
    tip: '120분 = 1시간 20분이 아니에요! 120분 = 2시간이에요. 조심!',
    demo: { hour: 12, minute: 0, caption: '긴바늘이 한 바퀴 = 60분 = 1시간' },
  },
  ampm: {
    id: 'ampm',
    title: '오전과 오후',
    emoji: '☀️',
    color: '#10B981',
    summary: '전날 밤 12시부터 낮 12시까지는 오전, 낮 12시부터 밤 12시까지는 오후예요.',
    points: [
      '오전: 밤 12시 ~ 낮 12시 (아침에 일어나기, 등교, 아침 식사)',
      '오후: 낮 12시 ~ 밤 12시 (점심 이후, 하교, 저녁, 잠자기)',
      '오전 → 오후로 넘어가는 시간은 낮 12시를 기준으로 나누어 세요.',
      '예) 오전 10시 ~ 오후 3시 = (10시→12시) 2시간 + (12시→3시) 3시간 = 5시간',
    ],
    example: {
      question: '오전 11시 45분부터 오후 1시까지는 몇 시간 몇 분일까요?',
      steps: ['오전 11시 45분 → 낮 12시 : 15분', '낮 12시 → 오후 1시 : 1시간', '15분 + 1시간 = 1시간 15분'],
      answer: '1시간 15분',
    },
    tip: '헷갈리면 "낮 12시"에 깃발을 꽂고 앞뒤로 나눠서 세어 보세요!',
    demo: { hour: 12, minute: 0, caption: '낮 12시 — 오전과 오후의 경계선' },
  },
  day_24: {
    id: 'day_24',
    title: '하루 = 24시간',
    emoji: '🌗',
    color: '#0D9488',
    summary: '하루는 24시간이에요. 여러 날에 걸친 시간은 24시간씩 묶어서 계산해요.',
    points: [
      '1일 = 24시간, 2일 = 48시간',
      '○일 □시간 → 시간으로: ○ × 24 + □',
      '시간 → ○일 □시간: 24시간씩 묶고 남은 것이 □시간',
      '첫째 날 오전 7시 ~ 둘째 날 오전 7시 = 24시간, 거기서 더 간 시간을 더해요.',
    ],
    facts: [
      { left: '1일', right: '24시간' },
      { left: '2일', right: '48시간' },
      { left: '29시간', right: '1일 5시간' },
    ],
    example: {
      question: '어제 오전 8시부터 오늘 오후 8시까지는 몇 시간일까요?',
      steps: ['어제 오전 8시 → 오늘 오전 8시 : 24시간', '오늘 오전 8시 → 오후 8시 : 12시간', '24 + 12 = 36시간'],
      answer: '36시간',
    },
    tip: '같은 시각까지 하루가 지나면 24시간! 먼저 하루 단위로 묶어요.',
  },
  week: {
    id: 'week',
    title: '1주일 = 7일, 요일',
    emoji: '🗓️',
    color: '#7C3AED',
    summary: '1주일은 7일이고, 같은 요일은 7일마다 돌아와요.',
    points: [
      '일 · 월 · 화 · 수 · 목 · 금 · 토 → 7일 = 1주일',
      '같은 요일은 7일마다 반복: 3일(수) → 10일(수) → 17일(수) → 24일(수)',
      '○주일 후 = ○ × 7일 후, 요일은 그대로!',
      '달력에서 같은 세로줄은 모두 같은 요일이에요.',
    ],
    facts: [
      { left: '1주일', right: '7일' },
      { left: '2주일', right: '14일' },
      { left: '3주일', right: '21일' },
      { left: '4주일', right: '28일' },
    ],
    example: {
      question: '4월 2일 목요일부터 3주일 후는 몇 월 며칠, 무슨 요일?',
      steps: ['3주일 = 21일', '2 + 21 = 23 → 4월 23일', '주일 단위로 지나면 요일은 그대로 → 목요일'],
      answer: '4월 23일 목요일',
    },
    tip: '날짜에 7을 계속 더하면 같은 요일 날짜를 모두 찾을 수 있어요!',
  },
  month_days: {
    id: 'month_days',
    title: '달력과 각 달의 날수',
    emoji: '📅',
    color: '#9333EA',
    summary: '달마다 날수가 달라요. 30일인 달, 31일인 달, 그리고 2월!',
    points: [
      '31일인 달: 1, 3, 5, 7, 8, 10, 12월',
      '30일인 달: 4, 6, 9, 11월',
      '2월: 28일 (4년에 한 번 29일)',
      '기간 구하기: 첫날과 마지막 날을 모두 포함해서 세요!',
    ],
    facts: [
      { left: '31일', right: '1·3·5·7·8·10·12월' },
      { left: '30일', right: '4·6·9·11월' },
      { left: '28(29)일', right: '2월' },
    ],
    example: {
      question: '6월 20일부터 7월 12일까지 전시회를 해요. 모두 며칠일까요?',
      steps: ['6월은 30일까지 → 6월 20일 ~ 30일 : 11일 (20일 포함!)', '7월 1일 ~ 12일 : 12일', '11 + 12 = 23일'],
      answer: '23일',
    },
    tip: '주먹을 쥐고 손등 뼈(볼록)는 31일, 들어간 곳은 30일(2월 제외)로 외워요!',
  },
  year_month: {
    id: 'year_month',
    title: '1년 = 12개월',
    emoji: '🎂',
    color: '#DB2777',
    summary: '1년은 12개월이에요. 개월과 년을 서로 바꿀 수 있어요.',
    points: [
      '1년 = 12개월, 2년 = 24개월, 3년 = 36개월',
      '○년 □개월 → 개월로: ○ × 12 + □',
      '개월 → ○년 □개월: 12개월씩 묶고 남은 것이 □개월',
    ],
    facts: [
      { left: '1년', right: '12개월' },
      { left: '2년', right: '24개월' },
      { left: '3년', right: '36개월' },
    ],
    example: {
      question: '38개월은 몇 년 몇 개월일까요?',
      steps: ['12 × 3 = 36 → 3년', '38 − 36 = 2 → 2개월'],
      answer: '3년 2개월',
    },
    tip: '12씩 뛰어 세기: 12, 24, 36, 48 …',
  },
  fast_clock: {
    id: 'fast_clock',
    title: '빨라지는(느려지는) 시계',
    emoji: '🏃',
    color: '#EF4444',
    summary: '1시간마다 몇 분씩 빨라지는 시계는, 흐른 시간만큼 더 빨라져요.',
    points: [
      '먼저 맞춘 시각부터 확인할 시각까지 몇 시간이 흘렀는지 구해요.',
      '흐른 시간 × 1시간에 빨라지는 분 = 모두 빨라진 분',
      '빨라지는 시계 → 실제 시각 + 빨라진 분',
      '느려지는 시계 → 실제 시각 − 느려진 분',
    ],
    example: {
      question: '1시간에 2분씩 빨라지는 시계를 오전 9시에 맞췄어요. 오후 4시에 이 시계는?',
      steps: ['오전 9시 → 오후 4시 : 7시간', '7 × 2 = 14분 빨라짐', '오후 4시 + 14분 = 오후 4시 14분'],
      answer: '오후 4시 14분',
    },
    tip: '흐른 시간을 정확히 구하는 게 핵심! 오전·오후, 날짜가 바뀌는지 꼭 확인해요.',
  },
  hand_rotation: {
    id: 'hand_rotation',
    title: '시곗바늘이 한 바퀴 돌면?',
    emoji: '🎡',
    color: '#F59E0B',
    summary: '긴바늘 한 바퀴 = 1시간, 짧은바늘 한 바퀴 = 12시간이에요.',
    points: [
      '긴바늘이 한 바퀴(60칸) 돌면 → 1시간(60분)이 지나요. 짧은바늘은 숫자 1칸 이동!',
      '짧은바늘이 한 바퀴 돌면 → 12시간이 지나요. (오전 ↔ 오후가 바뀜)',
      '하루 동안 짧은바늘은 2바퀴, 긴바늘은 24바퀴 돌아요.',
    ],
    facts: [
      { left: '긴바늘 1바퀴', right: '1시간' },
      { left: '짧은바늘 1바퀴', right: '12시간' },
      { left: '하루 짧은바늘', right: '2바퀴' },
    ],
    example: {
      question: '지금은 오후 3시 14분이에요. 짧은바늘이 한 바퀴 돌면 몇 시일까요?',
      steps: ['짧은바늘 한 바퀴 = 12시간', '오후 3시 14분 + 12시간', '다음 날 오전 3시 14분'],
      answer: '오전 3시 14분',
    },
    tip: '12시간이 지나면 시계 모양은 똑같고 오전/오후만 바뀌어요!',
    demo: { hour: 3, minute: 14, caption: '12시간 뒤에도 바늘 모양은 똑같아요' },
  },
};

export const CONCEPT_ORDER: ConceptId[] = [
  'read_hour',
  'read_minute',
  'minutes_before',
  'mirror_clock',
  'hand_rotation',
  'hour_minute_convert',
  'elapsed_time',
  'time_before_after',
  'fast_clock',
  'ampm',
  'day_24',
  'week',
  'month_days',
  'year_month',
];

const TOPIC_FALLBACK: Record<TopicId, ConceptId[]> = {
  read_clock: ['read_hour', 'read_minute'],
  mirror_clock: ['mirror_clock'],
  calc_time: ['elapsed_time', 'hour_minute_convert'],
  day_ampm: ['ampm', 'day_24'],
  calendar: ['month_days', 'week'],
};

const RULES: { id: ConceptId; test: (t: string, q: Question) => boolean }[] = [
  { id: 'mirror_clock', test: (t) => /거울/.test(t) },
  { id: 'fast_clock', test: (t) => /빨라지|느려지|늦어지/.test(t) },
  { id: 'hand_rotation', test: (t) => /바퀴/.test(t) },
  {
    id: 'minutes_before',
    test: (t) => /\d+시 \d+분 전(?!은)/.test(t) || /두 가지 방법|몇 분 전인지/.test(t),
  },
  {
    id: 'read_minute',
    test: (t, q) =>
      q.topic === 'read_clock' || /긴바늘|시각을 써|시각을 읽|맞추어|나타내어/.test(t),
  },
  {
    id: 'read_hour',
    test: (t, q) =>
      (q.topic === 'read_clock' && !/긴바늘이 \d+을|긴바늘이 \d+를/.test(t)) || /짧은바늘이 .*사이/.test(t),
  },
  {
    id: 'hour_minute_convert',
    test: (t) => /\d+분\s*=|=\s*\d*\s*분|시간 \d+분\s*=|\d+시간\s*=\s*\d+분/.test(t),
  },
  {
    id: 'elapsed_time',
    test: (t) => /걸린|흘렀|흐른|있었던 시간|오래|더 짧은|더 긴|동안 .*몇 시간|몇 시간 몇 분인지|탄 시간|한 시간/.test(t),
  },
  {
    id: 'time_before_after',
    test: (t) =>
      /분 전은|분 후|시간 후|전의 시각|후의 시각|시작한 시각|끝난 시각|끝나는 시각|시작하는 시각|끝낸 시각은|도착한 시각|마친 시각/.test(
        t
      ),
  },
  { id: 'ampm', test: (t) => /오전|오후|생활 계획표/.test(t) },
  {
    id: 'day_24',
    test: (t) => /\d+일 \d*□?시간|일 □시간|\d+시간\s*=|하루|첫째 날|둘째 날|어제|내일|\d+일 오전|\d+일 오후|24시간/.test(t),
  },
  { id: 'week', test: (t) => /주일|요일/.test(t) },
  { id: 'month_days', test: (t) => /달력|날수|며칠|큰달|작은달|기간|\d+월/.test(t) },
  { id: 'year_month', test: (t) => /개월|\d+년/.test(t) },
];

const cache = new Map<string, ConceptId[]>();

/** 문제 문구/보기/정답을 바탕으로 관련 개념을 최대 3개까지 찾아줍니다. */
export function getConceptsForQuestion(q: Question): Concept[] {
  let ids = cache.get(q.id);
  if (!ids) {
    const text = [q.prompt, ...(q.boxLines ?? []), q.answerText].join(' ');
    const found = new Set<ConceptId>();
    for (const r of RULES) {
      if (r.test(text, q)) found.add(r.id);
    }
    // 같은 계열 중복을 줄이기: 시계 읽기 문제에서 날짜 개념은 제외
    if (q.topic === 'read_clock') {
      found.delete('month_days');
      found.delete('day_24');
    }
    if (found.has('hand_rotation')) {
      found.delete('read_minute');
      found.delete('read_hour');
    }
    if (/다음 날/.test(text)) found.add('day_24');
    if (found.size === 0) TOPIC_FALLBACK[q.topic].forEach((id) => found.add(id));
    ids = CONCEPT_ORDER.filter((id) => found.has(id)).slice(0, 3);
    // 문제 주제의 대표 개념이 빠졌으면 앞에 넣어줌
    const primary = TOPIC_FALLBACK[q.topic][0];
    if (
      !ids.some((id) => TOPIC_FALLBACK[q.topic].includes(id)) &&
      q.topic !== 'calc_time' &&
      !found.has('hand_rotation') &&
      !found.has('fast_clock')
    ) {
      ids = [primary, ...ids].slice(0, 3);
    }
    cache.set(q.id, ids);
  }
  return ids.map((id) => CONCEPTS[id]);
}
