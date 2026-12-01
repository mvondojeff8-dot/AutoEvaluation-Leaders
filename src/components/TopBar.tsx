import React from 'react';
import { Lock } from 'lucide-react';

export type AppView = 'intro' | 'form' | 'results' | 'history';

interface TopBarProps {
  currentView: AppView;
  hasActiveResult: boolean;
  historyCount: number;
  isHistoryUnlocked: boolean;
  onNavigate: (view: AppView) => void;
  onStartNew: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  hasActiveResult,
  historyCount,
  isHistoryUnlocked,
  onNavigate,
  onStartNew,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E6E0D4] bg-[#FBF9F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4 lg:px-10">
        {/* Zone 1: Single-line wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('intro')}
          className="font-serif text-lg font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
        >
          Je fais mon évaluation
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          <button
            type="button"
            onClick={() => onNavigate('intro')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] ${
              currentView === 'intro'
                ? 'text-[#1E3A8A] underline underline-offset-8 decoration-2'
                : ''
            }`}
          >
            Présentation
          </button>
          <button
            type="button"
            onClick={() => onNavigate('form')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] ${
              currentView === 'form'
                ? 'text-[#1E3A8A] underline underline-offset-8 decoration-2'
                : ''
            }`}
          >
            Questionnaire
          </button>
          {hasActiveResult && (
            <button
              type="button"
              onClick={() => onNavigate('results')}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] ${
                currentView === 'results'
                  ? 'text-[#1E3A8A] underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Résultats
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] ${
              currentView === 'history'
                ? 'text-[#1E3A8A] underline underline-offset-8 decoration-2'
                : ''
            }`}
          >
            {!isHistoryUnlocked && <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>
              Historique
              {isHistoryUnlocked && historyCount > 0 ? ` (${historyCount})` : ''}
            </span>
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartNew}
            className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172D6B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            Nouvelle évaluation
          </button>
        </div>
      </div>

      {/* Compact mobile nav strip */}
      <nav
        aria-label="Navigation mobile"
        className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-[#E6E0D4] px-6 py-2.5 text-xs font-medium text-[#57534E]"
      >
        <button
          type="button"
          onClick={() => onNavigate('intro')}
          className={`whitespace-nowrap shrink-0 ${
            currentView === 'intro' ? 'text-[#1E3A8A] font-semibold' : ''
          }`}
        >
          Présentation
        </button>
        <button
          type="button"
          onClick={() => onNavigate('form')}
          className={`whitespace-nowrap shrink-0 ${
            currentView === 'form' ? 'text-[#1E3A8A] font-semibold' : ''
          }`}
        >
          Questionnaire
        </button>
        {hasActiveResult && (
          <button
            type="button"
            onClick={() => onNavigate('results')}
            className={`whitespace-nowrap shrink-0 ${
              currentView === 'results' ? 'text-[#1E3A8A] font-semibold' : ''
            }`}
          >
            Résultats
          </button>
        )}
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
            currentView === 'history' ? 'text-[#1E3A8A] font-semibold' : ''
          }`}
        >
          {!isHistoryUnlocked && <Lock className="h-3 w-3" aria-hidden="true" />}
          <span>
            Historique
            {isHistoryUnlocked && historyCount > 0 ? ` (${historyCount})` : ''}
          </span>
        </button>
      </nav>
    </header>
  );
};
