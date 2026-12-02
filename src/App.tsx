import { useCallback, useEffect, useState } from 'react';
import { CheatSheetDialog } from './components/CheatSheetDialog';
import { DiamondExam } from './components/DiamondExam';
import { Header } from './components/Header';
import { MathTrainer } from './components/MathTrainer';
import { PostflopTrainer } from './components/PostflopTrainer';
import { PreflopTrainer } from './components/PreflopTrainer';
import { RangeViewer } from './components/RangeViewer';
import { ReferenceHub } from './components/ReferenceHub';
import { StatsDashboard } from './components/StatsDashboard';
import {
  createInitialProgress,
  loadProgress,
  recordAttempt,
  recordExamResult,
  saveProgress,
  updateSettings,
} from './state/progressStore';
import { AppTab, ProgressState, SkillCategory } from './types/poker';

const VALID_TABS: AppTab[] = ['preflop', 'math', 'postflop', 'ranges', 'quiz', 'reference', 'stats'];

function getInitialTab(): AppTab {
  const hash = window.location.hash.replace('#', '') as AppTab;
  return VALID_TABS.includes(hash) ? hash : 'preflop';
}

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTab);
  const [progress, setProgress] = useState<ProgressState>(loadProgress);
  const [cheatOpen, setCheatOpen] = useState(false);

  const selectTab = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    window.location.hash = tab;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(getInitialTab());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) return;
      if (e.key === '?' && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        setCheatOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleRecord = useCallback(
    (category: SkillCategory, label: string, correct: boolean, examQuestionId?: string) => {
      setProgress((prev) => recordAttempt(prev, category, label, correct, examQuestionId));
    },
    []
  );

  const handleToggleFourColor = () => {
    setProgress((prev) => updateSettings(prev, { fourColorDeck: !prev.settings.fourColorDeck }));
  };

  const handleToggleTimer = () => {
    setProgress((prev) => updateSettings(prev, { timerEnabled: !prev.settings.timerEnabled }));
  };

  const handleToggleDeepMode = () => {
    setProgress((prev) =>
      updateSettings(prev, { deepStackMode: !prev.settings.deepStackMode })
    );
  };

  const handleResetProgress = () => {
    const fresh = createInitialProgress();
    saveProgress(fresh);
    setProgress(fresh);
  };

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onSelectTab={selectTab}
        progress={progress}
        onToggleFourColor={handleToggleFourColor}
        onOpenCheatSheet={() => setCheatOpen(true)}
      />

      <main className="main-container">
        {activeTab === 'preflop' && (
          <PreflopTrainer
            fourColorDeck={progress.settings.fourColorDeck}
            deepStackMode={progress.settings.deepStackMode}
            onToggleDeepMode={handleToggleDeepMode}
            onRecord={handleRecord}
          />
        )}

        {activeTab === 'math' && (
          <MathTrainer
            fourColorDeck={progress.settings.fourColorDeck}
            timerEnabled={progress.settings.timerEnabled}
            onToggleTimer={handleToggleTimer}
            onRecord={handleRecord}
          />
        )}

        {activeTab === 'postflop' && (
          <PostflopTrainer
            fourColorDeck={progress.settings.fourColorDeck}
            onRecord={handleRecord}
          />
        )}

        {activeTab === 'ranges' && <RangeViewer />}

        {activeTab === 'quiz' && (
          <DiamondExam
            bestScore={progress.bestExamScore}
            masteredIds={progress.masteredExamIds}
            failedIds={progress.failedExamIds}
            onFinishOfficial={(score) => setProgress((prev) => recordExamResult(prev, score))}
            onRecordQuestion={handleRecord}
          />
        )}

        {activeTab === 'reference' && <ReferenceHub />}

        {activeTab === 'stats' && (
          <StatsDashboard
            progress={progress}
            onResetProgress={handleResetProgress}
            onNavigate={selectTab}
          />
        )}
      </main>

      <CheatSheetDialog open={cheatOpen} onClose={() => setCheatOpen(false)} />
    </div>
  );
}

export default App;
