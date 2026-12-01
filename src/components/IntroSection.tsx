import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EVALUATION_HEADER } from '../data/evaluationData';
import { IccLogo } from './IccLogo';

interface IntroSectionProps {
  onStartForm: () => void;
}

export const IntroSection: React.FC<IntroSectionProps> = ({ onStartForm }) => {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-12 lg:px-10 lg:py-20">
      <section className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,41,74,0.06)]">
        {/* Top ICC Navy & Gold Accent Bar */}
        <div className="bg-[#0F294A] px-5 py-5 sm:px-12 sm:py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-3 sm:gap-3.5">
              <IccLogo variant="compact" onDark />
              <div className="min-w-0">
                <div className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#E5B85C]">
                  Impact Centre Chrétien
                </div>
                <div className="mt-0.5 text-xs text-slate-300">
                  {EVALUATION_HEADER.kicker}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="h-1 w-full bg-[#C6922C]" />

        <div className="px-5 py-7 sm:px-12 sm:py-12">
          <h1
            className="font-display text-xl font-bold tracking-tight text-[#0F294A] sm:text-3xl lg:text-[2.1rem] lg:leading-[1.2]"
            style={{ textWrap: 'balance' }}
          >
            {EVALUATION_HEADER.title}
          </h1>

          <div className="my-5 h-px w-full bg-slate-200 sm:my-6" />

          <p className="text-[14px] leading-[1.75] text-slate-700 sm:text-[15px] sm:leading-[1.8]">
            {EVALUATION_HEADER.introduction}
          </p>

          <div className="mt-7 flex justify-center sm:mt-9">
            <button
              type="button"
              onClick={onStartForm}
              className="inline-flex w-full items-center justify-center gap-3 rounded-lg bg-[#0F294A] px-6 py-3.5 text-center font-display text-sm font-semibold tracking-wide text-white shadow-sm transition-colors hover:bg-[#163A66] sm:w-auto sm:px-7 sm:whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
            >
              <span>Commencer l'auto-évaluation</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#E5B85C]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
