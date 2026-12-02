import React from 'react';
import { Delete, ArrowRight } from 'lucide-react';

interface TabletKeypadProps {
  onDigit: (d: string) => void;
  onBackspace: () => void;
  onNextSlot?: () => void;
  hasNextSlot?: boolean;
  disabled?: boolean;
}

export const TabletKeypad: React.FC<TabletKeypadProps> = ({
  onDigit,
  onBackspace,
  onNextSlot,
  hasNextSlot = false,
  disabled = false,
}) => {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

  return (
    <div className="keypad-wrap" aria-label="숫자 키패드">
      <div className="keypad-grid">
        {digits.map((d) => (
          <button
            key={d}
            type="button"
            className="key-btn num"
            disabled={disabled}
            onClick={() => onDigit(d)}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          className="key-btn action"
          disabled={disabled}
          onClick={onBackspace}
          aria-label="한 글자 지우기"
        >
          <Delete size={20} />
        </button>
        {hasNextSlot && onNextSlot ? (
          <button
            type="button"
            className="key-btn action next-slot"
            disabled={disabled}
            onClick={onNextSlot}
          >
            다음 <ArrowRight size={15} />
          </button>
        ) : (
          <button
            type="button"
            className="key-btn action"
            disabled={disabled}
            onClick={() => onBackspace()}
          >
            지우기
          </button>
        )}
      </div>
    </div>
  );
};
