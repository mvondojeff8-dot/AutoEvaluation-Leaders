import React from 'react';
import { Lock } from 'lucide-react';
import { IccLogo } from './IccLogo';

export type AppView = 'intro' | 'form' | 'results' | 'history';

interface TopBarProps {
  currentView: AppView;
  historyCount: number;
  isHistoryUnlocked: boolean;
  onNavigate: (view: AppView) => void;
  onStartNew: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  historyCount,
  isHistoryUnlocked,
  onNavigate,
  onStartNew,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-3.5 lg:px-10">
        {/* Zone 1: Single-line ICC brand lockup */}
        <button
          type="button"
          onClick={() => onNavigate('intro')}
          className="inline-flex items-center gap-3 font-display text-base font-bold tracking-tight text-[#0F294A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F294A]"
        >
          <IccLogo variant="compact" />
          <span>Je fais mon évaluation</span>
        </button>

        {/* Zone 2: Clean single-line navigation links (Questionnaire & Historique) */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-8 font-display text-sm font-semibold text-slate-600"
        >
          <button
            type="button"
            onClick={() => onNavigate('form')}
            className={`whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer hover:text-[#0F294A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F294A] ${
              currentView === 'form' || currentView === 'results'
                ? 'text-[#0F294A] underline underline-offset-8 decoration-2 decoration-[#C6922C]'
                : ''
            }`}
          >
            Questionnaire
          </button>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer hover:text-[#0F294A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F294A] ${
              currentView === 'history'
                ? 'text-[#0F294A] underline underline-offset-8 decoration-2 decoration-[#C6922C]'
                : ''
            }`}
          >
            {!isHistoryUnlocked && <Lock className="h-3.5 w-3.5 text-[#9A6B16]" aria-hidden="true" />}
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
            className="rounded-lg bg-[#0F294A] px-4 py-2 font-display text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#163A66] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            Nouvelle évaluation
          </button>
        </div>
      </div>

      {/* Compact mobile nav strip */}
      <nav
        aria-label="Navigation mobile"
        className="flex md:hidden items-center gap-6 border-t border-slate-200 px-6 py-2.5 font-display text-xs font-semibold text-slate-600"
      >
        <button
          type="button"
          onClick={() => onNavigate('form')}
          className={`whitespace-nowrap shrink-0 ${
            currentView === 'form' || currentView === 'results'
              ? 'text-[#0F294A] font-bold'
              : ''
          }`}
        >
          Questionnaire
        </button>
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
            currentView === 'history' ? 'text-[#0F294A] font-bold' : ''
          }`}
        >
          {!isHistoryUnlocked && <Lock className="h-3 w-3 text-[#9A6B16]" aria-hidden="true" />}
          <span>
            Historique
            {isHistoryUnlocked && historyCount > 0 ? ` (${historyCount})` : ''}
          </span>
        </button>
      </nav>
    </header>
  );
};
