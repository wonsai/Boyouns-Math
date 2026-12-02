import type {
  ChoiceInput,
  ClockSetInput,
  ClockUserValue,
  DescriptiveInput,
  DescriptiveUserValue,
  MatchInput,
  QuestionInput,
  SlotDef,
  SlotsInput,
  UserAnswer,
} from '../types';

export function flattenSlots(input: SlotsInput): SlotDef[] {
  if (input.rows) {
    return input.rows.flat();
  }
  return input.slots ?? [];
}

function normVal(v: string | undefined): string {
  const s = (v ?? '').trim();
  if (/^\d+$/.test(s)) {
    return String(parseInt(s, 10));
  }
  return s;
}

export function isAnswerFilled(input: QuestionInput, ans: UserAnswer | undefined): boolean {
  if (!ans) return false;
  switch (input.type) {
    case 'slots': {
      const map = ans as Record<string, string>;
      const all = flattenSlots(input);
      return all.length > 0 && all.every((s) => (map[s.id] ?? '').trim().length > 0);
    }
    case 'choice': {
      const arr = ans as string[];
      return Array.isArray(arr) && arr.length > 0;
    }
    case 'clock_set': {
      const arr = ans as ClockUserValue[];
      return Array.isArray(arr) && arr.length === input.clocks.length;
    }
    case 'match': {
      const map = ans as Record<string, string>;
      const expectedCount = Object.keys(input.pairs).length;
      return Object.keys(map).length >= expectedCount;
    }
    case 'descriptive': {
      const val = ans as DescriptiveUserValue;
      if (input.finalInput) {
        return isAnswerFilled(input.finalInput, val.finalValue as UserAnswer);
      }
      return Boolean(val.selfChecked) || (val.note ?? '').trim().length > 0;
    }
  }
}

export function gradeSlots(input: SlotsInput, ans: Record<string, string> | undefined): boolean {
  if (!ans) return false;
  const all = flattenSlots(input);
  if (input.unordered) {
    const expected = all.map((s) => normVal(s.answer)).sort();
    const got = all.map((s) => normVal(ans[s.id])).sort();
    return expected.length === got.length && expected.every((v, i) => v === got[i]);
  }
  return all.every((s) => normVal(ans[s.id]) === normVal(s.answer));
}

export function gradeChoice(input: ChoiceInput, ans: string[] | undefined): boolean {
  if (!Array.isArray(ans)) return false;
  const expected = [...input.answer].sort();
  const got = [...ans].sort();
  return expected.length === got.length && expected.every((v, i) => v === got[i]);
}

export function gradeClockSet(input: ClockSetInput, ans: ClockUserValue[] | undefined): boolean {
  if (!Array.isArray(ans) || ans.length !== input.clocks.length) return false;
  return input.clocks.every((target, idx) => {
    const user = ans[idx];
    if (!user) return false;
    const minOk = ((user.minute % 60) + 60) % 60 === ((target.targetMinute % 60) + 60) % 60;
    if (target.mode === 'minute-only') {
      return minOk;
    }
    const uH = ((user.hour % 12) + 12) % 12 || 12;
    const tH = ((target.targetHour % 12) + 12) % 12 || 12;
    return minOk && uH === tH;
  });
}

export function gradeMatch(input: MatchInput, ans: Record<string, string> | undefined): boolean {
  if (!ans) return false;
  const expectedKeys = Object.keys(input.pairs);
  const gotKeys = Object.keys(ans);
  if (gotKeys.length !== expectedKeys.length) return false;
  return expectedKeys.every((k) => ans[k] === input.pairs[k]);
}

export function gradeDescriptive(
  input: DescriptiveInput,
  ans: DescriptiveUserValue | undefined
): boolean {
  if (!ans) return false;
  if (input.finalInput) {
    return gradeAnswer(input.finalInput, ans.finalValue as UserAnswer);
  }
  return ans.selfChecked === 'good';
}

export function gradeAnswer(input: QuestionInput, ans: UserAnswer | undefined): boolean {
  switch (input.type) {
    case 'slots':
      return gradeSlots(input, ans as Record<string, string>);
    case 'choice':
      return gradeChoice(input, ans as string[]);
    case 'clock_set':
      return gradeClockSet(input, ans as ClockUserValue[]);
    case 'match':
      return gradeMatch(input, ans as Record<string, string>);
    case 'descriptive':
      return gradeDescriptive(input, ans as DescriptiveUserValue);
  }
}
