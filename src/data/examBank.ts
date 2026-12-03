import { buildBloqueA, ExamBlock, ExamQuestion } from './examBuildersA';
import { buildBloqueB } from './examBuildersB';
import { buildBloqueC } from './examBuildersC';

export type { ExamBlock, ExamQuestion };

function hashId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffleOptions(q: ExamQuestion): ExamQuestion {
  if (q.id.startsWith('oficial-')) return q;

  const keys: ('a' | 'b' | 'c' | 'd')[] = ['a', 'b', 'c', 'd'];
  const correctText = q.options.find((o) => o.key === q.correct)?.text;
  const items = q.options.map((o) => o.text);

  let seed = hashId(q.id);
  for (let i = items.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }

  const newOptions = items.map((text, idx) => ({
    key: keys[idx],
    text,
  }));
  const newCorrectIdx = items.indexOf(correctText ?? items[0]);
  return {
    ...q,
    options: newOptions,
    correct: keys[newCorrectIdx >= 0 ? newCorrectIdx : 0],
  };
}

export const EXAM_BANK: ExamQuestion[] = [
  ...buildBloqueA(),
  ...buildBloqueB(),
  ...buildBloqueC(),
].map(shuffleOptions);
