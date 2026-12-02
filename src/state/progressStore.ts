import { ProgressState, RecentActivityItem, SkillCategory, UserSettings } from '../types/poker';

const STORAGE_KEY = 'diamante_poker_v2';

const getTodayIso = (): string => new Date().toISOString().slice(0, 10);

export const SKILL_LABELS: Record<SkillCategory, string> = {
  rfi_early: 'Apertura Inicio (1.º y 2.º)',
  rfi_mid: 'Apertura Medio (3.º–6.º)',
  rfi_late: 'Apertura Final (Súper-BTN)',
  preflop_response: 'Respuesta a S/ 0.10 y S/ 0.30',
  positions: 'Orden Horario (3–8 Jugadores)',
  stacks_asymmetric: 'Pilas Asimétricas y Side Pot',
  math_outs: 'Outs y Regla del 2 y 4',
  math_pot_odds: 'Pot Odds en Soles',
  postflop_multiway: 'Pozos Multiway y Sándwich',
  postflop_draws: 'Proyectos Nuts vs Dominados',
  postflop_value: 'Bola de Nieve y Donk-Bet',
  postflop_archetypes: 'River, Arquetipos y Tilt',
};

const createEmptyCategories = (): Record<SkillCategory, { attempts: number; correct: number }> => ({
  rfi_early: { attempts: 0, correct: 0 },
  rfi_mid: { attempts: 0, correct: 0 },
  rfi_late: { attempts: 0, correct: 0 },
  preflop_response: { attempts: 0, correct: 0 },
  positions: { attempts: 0, correct: 0 },
  stacks_asymmetric: { attempts: 0, correct: 0 },
  math_outs: { attempts: 0, correct: 0 },
  math_pot_odds: { attempts: 0, correct: 0 },
  postflop_multiway: { attempts: 0, correct: 0 },
  postflop_draws: { attempts: 0, correct: 0 },
  postflop_value: { attempts: 0, correct: 0 },
  postflop_archetypes: { attempts: 0, correct: 0 },
});

export const createInitialProgress = (): ProgressState => ({
  todayDate: getTodayIso(),
  todayCount: 0,
  streak: 0,
  bestStreak: 0,
  totalAttempts: 0,
  totalCorrect: 0,
  bestExamScore: null,
  lastExamScore: null,
  masteredExamIds: [],
  failedExamIds: [],
  categories: createEmptyCategories(),
  recentActivity: [],
  settings: {
    fourColorDeck: false,
    timerEnabled: false,
    deepStackMode: true,
    dailyGoal: 20,
  },
});

export const loadProgress = (): ProgressState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const base = createInitialProgress();
    const today = getTodayIso();
    const sameDay = parsed.todayDate === today;

    return {
      ...base,
      ...parsed,
      todayDate: today,
      todayCount: sameDay ? (parsed.todayCount ?? 0) : 0,
      masteredExamIds: Array.isArray(parsed.masteredExamIds) ? parsed.masteredExamIds : [],
      failedExamIds: Array.isArray(parsed.failedExamIds) ? parsed.failedExamIds : [],
      categories: { ...base.categories, ...(parsed.categories ?? {}) },
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      recentActivity: Array.isArray(parsed.recentActivity) ? parsed.recentActivity.slice(0, 25) : [],
    };
  } catch {
    return createInitialProgress();
  }
};

export const saveProgress = (state: ProgressState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
};

export const recordAttempt = (
  prev: ProgressState,
  category: SkillCategory,
  label: string,
  correct: boolean,
  examQuestionId?: string
): ProgressState => {
  const today = getTodayIso();
  const isSameDay = prev.todayDate === today;
  const nextStreak = correct ? prev.streak + 1 : 0;
  const prevCat = prev.categories[category] ?? { attempts: 0, correct: 0 };

  let masteredExamIds = prev.masteredExamIds;
  let failedExamIds = prev.failedExamIds;

  if (examQuestionId) {
    if (correct) {
      if (!masteredExamIds.includes(examQuestionId)) {
        masteredExamIds = [...masteredExamIds, examQuestionId];
      }
      failedExamIds = failedExamIds.filter((id) => id !== examQuestionId);
    } else {
      if (!failedExamIds.includes(examQuestionId)) {
        failedExamIds = [...failedExamIds, examQuestionId];
      }
    }
  }

  const item: RecentActivityItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    category,
    label,
    correct,
  };

  const next: ProgressState = {
    ...prev,
    todayDate: today,
    todayCount: (isSameDay ? prev.todayCount : 0) + 1,
    streak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
    totalAttempts: prev.totalAttempts + 1,
    totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
    masteredExamIds,
    failedExamIds,
    categories: {
      ...prev.categories,
      [category]: {
        attempts: prevCat.attempts + 1,
        correct: prevCat.correct + (correct ? 1 : 0),
      },
    },
    recentActivity: [item, ...prev.recentActivity].slice(0, 25),
  };

  saveProgress(next);
  return next;
};

export const updateSettings = (
  prev: ProgressState,
  patch: Partial<UserSettings>
): ProgressState => {
  const next: ProgressState = {
    ...prev,
    settings: { ...prev.settings, ...patch },
  };
  saveProgress(next);
  return next;
};

export const recordExamResult = (prev: ProgressState, score: number): ProgressState => {
  const next: ProgressState = {
    ...prev,
    lastExamScore: score,
    bestExamScore: prev.bestExamScore === null ? score : Math.max(prev.bestExamScore, score),
  };
  saveProgress(next);
  return next;
};
