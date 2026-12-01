import React from 'react';
import { ArrowRight, FileText, ShieldCheck } from 'lucide-react';
import { AXES, EVALUATION_HEADER, SCORED_QUESTIONS } from '../data/evaluationData';

interface IntroSectionProps {
  hasDraft: boolean;
  answeredCount: number;
  onStartForm: () => void;
  onStartSection: (section: 'axe1' | 'axe2' | 'axe3' | 'axe4') => void;
  onResetAndStart: () => void;
}

export const IntroSection: React.FC<IntroSectionProps> = ({
  hasDraft,
  answeredCount,
  onStartForm,
  onStartSection,
  onResetAndStart,
}) => {
  return (
    <main className="mx-auto max-w-[1200px] px-6 py-12 lg:px-10 lg:py-16">
      {/* Editorial Hero Composition */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <p className="text-xs font-medium uppercase tracking-widest text-[#9A5B13]">
            {EVALUATION_HEADER.kicker}
          </p>
          <h1
            className="mt-3 font-serif text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            {EVALUATION_HEADER.title}
          </h1>

          <div className="my-6 h-px w-full bg-[#E6E0D4]" />

          <p className="max-w-2xl text-base leading-relaxed text-[#44403C] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#1E3A8A]">
            {EVALUATION_HEADER.introduction}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartForm}
              className="inline-flex items-center gap-2.5 rounded-lg bg-[#1E3A8A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#172D6B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
            >
              <span>
                {hasDraft && answeredCount > 0
                  ? `Reprendre mon évaluation (${answeredCount}/${SCORED_QUESTIONS.length})`
                  : "Commencer l'auto-évaluation"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {hasDraft && answeredCount > 0 && (
              <button
                type="button"
                onClick={onResetAndStart}
                className="rounded-lg border border-[#D6CEBE] bg-white px-5 py-3 text-sm font-medium text-[#44403C] transition-colors hover:border-[#1C1917] hover:text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
              >
                Effacer et recommencer
              </button>
            )}
          </div>
        </div>

        {/* Right Editorial Guidance Column */}
        <aside className="lg:col-span-4 rounded-lg border border-[#E6E0D4] bg-white p-6">
          <h2 className="font-serif text-lg font-medium text-[#1C1917]">
            Repères du parcours
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            {EVALUATION_HEADER.confidentialityNote}
          </p>

          <div className="my-5 h-px bg-[#E6E0D4]" />

          <dl className="space-y-4 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-[#57534E]">Structure</dt>
              <dd className="font-mono font-medium text-[#1C1917] tabular-nums text-right">
                {SCORED_QUESTIONS.length} items notés · 2 ouvertes
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-[#57534E]">Barème global</dt>
              <dd className="font-mono font-medium text-[#1C1917] tabular-nums text-right">
                100 points
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-[#57534E]">Durée estimée</dt>
              <dd className="font-mono font-medium text-[#1C1917] tabular-nums text-right">
                5 à 8 minutes
              </dd>
            </div>
          </dl>

          <div className="mt-5 rounded-md bg-[#F3EFE7] p-4 text-xs leading-relaxed text-[#44403C]">
            <div className="flex items-center gap-2 font-semibold text-[#1C1917]">
              <FileText className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
              <span>Exportation PDF automatique</span>
            </div>
            <p className="mt-1.5">
              À la validation du formulaire, votre note sur 100 s'affiche immédiatement et votre relevé PDF individuel est généré automatiquement.
            </p>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-[#57534E]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#9A5B13]" aria-hidden="true" />
            <span>Données traitées localement sur votre poste</span>
          </div>
        </aside>
      </section>

      {/* 4-Axis Ponderation Strip */}
      <section className="mt-12 border-t border-[#E6E0D4] pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-serif text-xl font-medium text-[#1C1917]">
            Architecture du barème (100 points)
          </h2>
          <p className="text-xs text-[#57534E]">
            Cliquez sur un axe pour ouvrir directement ses questions
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AXES.map((axis) => (
            <button
              key={axis.id}
              type="button"
              onClick={() => onStartSection(axis.id)}
              className="group flex flex-col justify-between rounded-lg border border-[#E6E0D4] bg-white p-5 text-left transition-colors hover:border-[#1E3A8A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs text-[#57534E]">
                  <span className="font-medium uppercase tracking-wider text-[#9A5B13]">
                    Axe {axis.number}
                  </span>
                  <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                    {axis.maxPoints} pts
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-base font-medium leading-snug text-[#1C1917] group-hover:text-[#1E3A8A]">
                  {axis.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
                  {axis.description}
                </p>
              </div>
              <div className="mt-4 space-y-2.5">
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#F3EFE7]">
                  <div
                    className="h-full bg-[#1E3A8A]"
                    style={{ width: `${axis.maxPoints}%` }}
                  />
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A]">
                  <span>Ouvrir les questions</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
};
