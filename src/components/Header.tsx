import {
  Award,
  BarChart3,
  BookOpen,
  Calculator,
  Diamond,
  Flame,
  Grid3X3,
  HelpCircle,
  Layers,
  Spade,
  Target,
} from 'lucide-react';
import { EXAM_BANK } from '../data/examBank';
import { AppTab, ProgressState } from '../types/poker';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  progress: ProgressState;
  onToggleFourColor: () => void;
  onOpenCheatSheet: () => void;
}

const TABS: { id: AppTab; label: string; icon: typeof Spade }[] = [
  { id: 'preflop', label: 'Preflop', icon: Spade },
  { id: 'math', label: 'Pilas & Mate 3s', icon: Calculator },
  { id: 'postflop', label: 'Mesa Post-Flop', icon: Layers },
  { id: 'ranges', label: 'Cuadrículas', icon: Grid3X3 },
  { id: 'quiz', label: `Examen (${EXAM_BANK.length})`, icon: Award },
  { id: 'reference', label: 'Manual', icon: BookOpen },
  { id: 'stats', label: 'Progreso', icon: BarChart3 },
];

export function Header({
  activeTab,
  onSelectTab,
  progress,
  onToggleFourColor,
  onOpenCheatSheet,
}: HeaderProps) {
  return (
    <header className="top-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onSelectTab('preflop')}
          aria-label="Ir al inicio de Diamante Poker"
        >
          <span className="brand-badge" aria-hidden="true">
            <Diamond size={16} />
          </span>
          <span>Diamante Poker</span>
          <span className="brand-sub">S/ 0.10–0.30 · Sin Ciegas</span>
        </button>

        <nav className="nav-tabs" aria-label="Navegación principal">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(tab.id)}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          <span className="pill-stat" title="Ejercicios de hoy">
            <Target size={14} color="var(--accent-diamond)" aria-hidden="true" />
            <span>
              Hoy <strong>{progress.todayCount}</strong>/{progress.settings.dailyGoal}
            </span>
          </span>

          <span className="pill-stat" title="Racha actual de aciertos">
            <Flame size={14} color="var(--accent-gold)" aria-hidden="true" />
            <strong>{progress.streak}</strong>
          </span>

          <button
            type="button"
            className={`icon-btn ${progress.settings.fourColorDeck ? 'active' : ''}`}
            onClick={onToggleFourColor}
            title="Alternar baraja de 4 colores"
            aria-pressed={progress.settings.fourColorDeck}
          >
            4 Colores
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenCheatSheet}
            title="Abrir Hoja Resumen (Anexo A)"
          >
            <HelpCircle size={15} aria-hidden="true" />
            <span>Hoja</span>
          </button>
        </div>
      </div>
    </header>
  );
}
