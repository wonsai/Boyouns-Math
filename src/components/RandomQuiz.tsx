import React, { useMemo, useState } from 'react';
import { Dices, Play, Shuffle } from 'lucide-react';
import type { LevelId, MathTest, Question, StudyMode, TopicId, UserProgress } from '../types';
import { LEVEL_META, TOPIC_META } from '../types';
import { getConceptsForQuestion } from '../data/concepts';

interface RandomQuizProps {
  tests: MathTest[];
  progress: UserProgress;
  onStart: (questionIds: string[], title: string, mode: StudyMode) => void;
}

type Priority = 'all' | 'unsolved' | 'wrong';

const LEVELS: LevelId[] = ['basic', 'mid-low', 'mid-high', 'advanced', 'final'];
const TOPICS: TopicId[] = ['read_clock', 'mirror_clock', 'calc_time', 'day_ampm', 'calendar'];
const COUNTS = [5, 10, 15, 20];

interface PoolItem {
  q: Question;
  level: LevelId;
  testTitle: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const RandomQuiz: React.FC<RandomQuizProps> = ({ tests, progress, onStart }) => {
  const [count, setCount] = useState(10);
  const [levels, setLevels] = useState<LevelId[]>([...LEVELS]);
  const [topics, setTopics] = useState<TopicId[]>([...TOPICS]);
  const [priority, setPriority] = useState<Priority>('all');
  const [mode, setMode] = useState<StudyMode>('practice');
  const [picked, setPicked] = useState<PoolItem[]>([]);
  const [rolling, setRolling] = useState(false);

  const allItems: PoolItem[] = useMemo(
    () => tests.flatMap((t) => t.questions.map((q) => ({ q, level: t.level, testTitle: t.title }))),
    [tests]
  );

  const pool = useMemo(
    () => allItems.filter((it) => levels.includes(it.level) && topics.includes(it.q.topic)),
    [allItems, levels, topics]
  );

  const unsolvedCount = pool.filter((it) => !progress.records[it.q.id]).length;
  const wrongCount = pool.filter((it) => progress.records[it.q.id]?.needsReview).length;

  const toggle = <T,>(list: T[], v: T, set: (n: T[]) => void) => {
    if (list.includes(v)) {
      if (list.length === 1) return; // 최소 1개는 남기기
      set(list.filter((x) => x !== v));
    } else {
      set([...list, v]);
    }
  };

  const draw = () => {
    let ordered: PoolItem[];
    if (priority === 'all') {
      ordered = shuffle(pool);
    } else {
      const isPrior = (it: PoolItem) =>
        priority === 'unsolved' ? !progress.records[it.q.id] : Boolean(progress.records[it.q.id]?.needsReview);
      ordered = [...shuffle(pool.filter(isPrior)), ...shuffle(pool.filter((it) => !isPrior(it)))];
    }
    setRolling(true);
    setPicked(ordered.slice(0, Math.min(count, ordered.length)));
    window.setTimeout(() => setRolling(false), 650);
  };

  const start = () => {
    if (picked.length === 0) return;
    onStart(
      picked.map((it) => it.q.id),
      `🎲 랜덤 문제 ${picked.length}개`,
      mode
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <section className="panel-card random-hero">
        <div className={`random-dice ${rolling ? 'rolling' : ''}`} aria-hidden>
          🎲
        </div>
        <div>
          <h2 className="display-font" style={{ margin: 0, fontSize: '1.6rem' }}>
            랜덤 문제 뽑기
          </h2>
          <p style={{ margin: '6px 0 0', color: '#64748B', fontWeight: 600 }}>
            200문제 중에서 원하는 만큼 골고루 뽑아 풀어요. 매번 다른 문제가 나와요!
          </p>
        </div>
      </section>

      <section className="panel-card random-settings">
        <div className="random-row">
          <div className="random-label">몇 문제?</div>
          <div className="toggle-group">
            {COUNTS.map((c) => (
              <button
                key={c}
                type="button"
                className={`toggle-pill num ${count === c ? 'selected' : ''}`}
                onClick={() => setCount(c)}
              >
                {c}문제
              </button>
            ))}
          </div>
        </div>

        <div className="random-row">
          <div className="random-label">난이도</div>
          <div className="toggle-group">
            {LEVELS.map((lv) => (
              <button
                key={lv}
                type="button"
                className={`toggle-pill ${levels.includes(lv) ? 'selected' : ''}`}
                onClick={() => toggle(levels, lv, setLevels)}
              >
                {LEVEL_META[lv].emoji} {LEVEL_META[lv].label}
              </button>
            ))}
          </div>
        </div>

        <div className="random-row">
          <div className="random-label">주제</div>
          <div className="toggle-group">
            {TOPICS.map((tp) => (
              <button
                key={tp}
                type="button"
                className={`toggle-pill ${topics.includes(tp) ? 'selected' : ''}`}
                onClick={() => toggle(topics, tp, setTopics)}
              >
                {TOPIC_META[tp].emoji} {TOPIC_META[tp].short}
              </button>
            ))}
          </div>
        </div>

        <div className="random-row">
          <div className="random-label">먼저 뽑기</div>
          <div className="toggle-group">
            <button
              type="button"
              className={`toggle-pill ${priority === 'all' ? 'selected' : ''}`}
              onClick={() => setPriority('all')}
            >
              🎯 완전 랜덤
            </button>
            <button
              type="button"
              className={`toggle-pill ${priority === 'unsolved' ? 'selected' : ''}`}
              onClick={() => setPriority('unsolved')}
            >
              🆕 안 푼 문제 먼저 ({unsolvedCount})
            </button>
            <button
              type="button"
              className={`toggle-pill ${priority === 'wrong' ? 'selected' : ''}`}
              onClick={() => setPriority('wrong')}
            >
              ❗ 틀린 문제 먼저 ({wrongCount})
            </button>
          </div>
        </div>

        <div className="random-row">
          <div className="random-label">풀이 방식</div>
          <div className="toggle-group">
            <button
              type="button"
              className={`toggle-pill ${mode === 'practice' ? 'selected' : ''}`}
              onClick={() => setMode('practice')}
            >
              📖 학습 모드 (바로 채점 · 개념 보기)
            </button>
            <button
              type="button"
              className={`toggle-pill ${mode === 'exam' ? 'selected' : ''}`}
              onClick={() => setMode('exam')}
            >
              📝 실전 시험 (마지막에 채점)
            </button>
          </div>
        </div>

        <div className="random-actions">
          <span style={{ color: '#64748B', fontWeight: 700 }}>
            뽑을 수 있는 문제: <span className="num">{pool.length}</span>개
          </span>
          <button type="button" className="btn btn-primary" onClick={draw} disabled={pool.length === 0}>
            {picked.length > 0 ? <Shuffle size={18} /> : <Dices size={18} />}
            {picked.length > 0 ? '다시 뽑기' : '문제 뽑기!'}
          </button>
        </div>
      </section>

      {picked.length > 0 && (
        <section className={`panel-card ${rolling ? 'random-pop' : ''}`}>
          <div className="random-actions" style={{ marginBottom: 14, marginTop: 0 }}>
            <h3 className="display-font" style={{ margin: 0, fontSize: '1.3rem' }}>
              뽑힌 문제 {picked.length}개
            </h3>
            <button type="button" className="btn btn-mint" onClick={start}>
              <Play size={18} /> 바로 풀기 시작!
            </button>
          </div>
          <div className="random-list">
            {picked.map((it, i) => {
              const rec = progress.records[it.q.id];
              const concept = getConceptsForQuestion(it.q)[0];
              return (
                <div key={it.q.id} className="random-item">
                  <span className="random-item-no num">{i + 1}</span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="random-item-prompt">{it.q.prompt}</div>
                    <div className="random-item-meta">
                      <span
                        className="random-chip"
                        style={{ background: LEVEL_META[it.level].badgeBg, color: LEVEL_META[it.level].badgeText }}
                      >
                        {LEVEL_META[it.level].label}
                      </span>
                      <span className="random-chip">
                        {TOPIC_META[it.q.topic].emoji} {TOPIC_META[it.q.topic].short}
                      </span>
                      {concept && (
                        <span className="random-chip">
                          {concept.emoji} {concept.title}
                        </span>
                      )}
                      {rec?.needsReview && <span className="random-chip wrong">다시 도전</span>}
                      {!rec && <span className="random-chip new">처음</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
