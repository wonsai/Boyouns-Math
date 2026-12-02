import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Concept } from '../data/concepts';
import { AnalogClock } from './AnalogClock';

interface ConceptModalProps {
  concepts: Concept[];
  initialIndex?: number;
  heading?: string;
  onClose: () => void;
}

/** 개념 카드 한 장 (모달·개념 사전 공용) */
export const ConceptCard: React.FC<{ concept: Concept }> = ({ concept }) => {
  const [step, setStep] = useState(0);
  const total = concept.example.steps.length;

  useEffect(() => {
    setStep(0);
  }, [concept.id]);

  return (
    <div className="concept-card" style={{ ['--c' as string]: concept.color }}>
      <div className="concept-head">
        <span className="concept-emoji">{concept.emoji}</span>
        <div>
          <div className="concept-title display-font">{concept.title}</div>
          <div className="concept-summary">{concept.summary}</div>
        </div>
      </div>

      <div className={`concept-body ${concept.demo ? 'with-demo' : ''}`}>
        <div>
          <div className="concept-section-label">🔑 꼭 기억해요</div>
          <ul className="concept-points">
            {concept.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>

          {concept.facts && (
            <div className="concept-facts">
              {concept.facts.map((f, i) => (
                <div key={i} className="concept-fact">
                  <span className="num">{f.left}</span>
                  <span className="concept-fact-arrow">→</span>
                  <strong className="num">{f.right}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        {concept.demo && (
          <div className="concept-demo">
            <AnalogClock
              hour={concept.demo.hour}
              minute={concept.demo.minute}
              mirrored={concept.demo.mirrored}
              size={190}
              showMinuteHelper
              borderColor={concept.color}
            />
            <div className="concept-demo-cap">{concept.demo.caption}</div>
          </div>
        )}
      </div>

      <div className="concept-example">
        <div className="concept-section-label">✏️ 예제로 연습해요</div>
        <div className="concept-ex-q">{concept.example.question}</div>
        <ol className="concept-steps">
          {concept.example.steps.slice(0, step).map((s, i) => (
            <li key={i} className="concept-step">
              {s}
            </li>
          ))}
        </ol>
        {step < total ? (
          <button type="button" className="btn btn-sm btn-soft" onClick={() => setStep((v) => v + 1)}>
            👉 {step === 0 ? '풀이 1단계 보기' : `다음 단계 보기 (${step + 1}/${total})`}
          </button>
        ) : (
          <div className="concept-answer">
            정답: <strong>{concept.example.answer}</strong> 🎉
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              style={{ marginLeft: 10 }}
              onClick={() => setStep(0)}
            >
              처음부터
            </button>
          </div>
        )}
      </div>

      <div className="concept-tip">💡 {concept.tip}</div>
    </div>
  );
};

export const ConceptModal: React.FC<ConceptModalProps> = ({
  concepts,
  initialIndex = 0,
  heading = '개념 배우기',
  onClose,
}) => {
  const [idx, setIdx] = useState(initialIndex);
  const current = concepts[idx];
  if (!current) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="concept-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={heading}>
        <div className="concept-modal-top">
          <div className="concept-modal-heading display-font">
            <BookOpen size={22} /> {heading}
          </div>
          <button type="button" className="btn btn-sm btn-secondary" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        {concepts.length > 1 && (
          <div className="concept-tabs">
            {concepts.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className={`toggle-pill ${i === idx ? 'selected' : ''}`}
                onClick={() => setIdx(i)}
              >
                {c.emoji} {c.title}
              </button>
            ))}
          </div>
        )}

        <div className="concept-modal-scroll">
          <ConceptCard concept={current} />
        </div>

        <div className="concept-modal-foot">
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            disabled={idx === 0}
            onClick={() => setIdx((v) => v - 1)}
          >
            <ChevronLeft size={16} /> 이전 개념
          </button>
          {idx < concepts.length - 1 ? (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setIdx((v) => v + 1)}>
              다음 개념 <ChevronRight size={16} />
            </button>
          ) : (
            <button type="button" className="btn btn-sm btn-mint" onClick={onClose}>
              알겠어요! 문제 풀러 가기 ✨
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
