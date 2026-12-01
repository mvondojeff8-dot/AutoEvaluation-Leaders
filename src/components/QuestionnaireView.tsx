import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  FileDown,
  Plus,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  AXES,
  OPEN_QUESTIONS,
  SCORED_QUESTIONS,
  formatScore,
} from '../data/evaluationData';
import { RespondentProfile } from '../types/evaluation';

export type SectionKey = 'q0' | 'axe1' | 'axe2' | 'axe3' | 'axe4' | 'open';

export interface SavedLeaderOption {
  name: string;
}

interface QuestionnaireViewProps {
  profile: RespondentProfile;
  answers: Record<string, string>;
  openResponses: Record<string, string>;
  savedLeaders: SavedLeaderOption[];
  initialScrollSection?: SectionKey | null;
  onInitialScrollHandled?: () => void;
  onUpdateProfile: (profile: RespondentProfile) => void;
  onSelectAnswer: (questionCode: string, optionId: string) => void;
  onUpdateOpenResponse: (code: string, value: string) => void;
  onAddSavedLeader: (leader: SavedLeaderOption) => void;
  onRemoveSavedLeader: (name: string) => void;
  onSubmitEvaluation: () => void;
}

const SECTIONS: { key: SectionKey; label: string; sublabel: string }[] = [
  { key: 'q0', label: '00. Identification', sublabel: 'Nom · Obligatoire' },
  { key: 'axe1', label: '01. Croissance spirituelle', sublabel: 'Items 1 à 6 · 35 pts' },
  { key: 'axe2', label: '02. Discipolat & Croissance', sublabel: 'Items 7 à 10c · 30 pts' },
  { key: 'axe3', label: '03. Dîmes & Offrandes', sublabel: 'Items 11 à 12 · 20 pts' },
  { key: 'axe4', label: '04. Leadership & Service', sublabel: 'Items 13 à 15 · 15 pts' },
  { key: 'open', label: '05. Questions ouvertes', sublabel: 'Victoire & Accompagnement' },
];

export const QuestionnaireView: React.FC<QuestionnaireViewProps> = ({
  profile,
  answers,
  openResponses,
  savedLeaders,
  initialScrollSection,
  onInitialScrollHandled,
  onUpdateProfile,
  onSelectAnswer,
  onUpdateOpenResponse,
  onAddSavedLeader,
  onRemoveSavedLeader,
  onSubmitEvaluation,
}) => {
  const [activeSection, setActiveSection] = useState<SectionKey>('q0');
  const [showRubricPoints, setShowRubricPoints] = useState(false);
  const [showLeaderManager, setShowLeaderManager] = useState(false);
  const [newLeaderName, setNewLeaderName] = useState('');
  const [validationAttempted, setValidationAttempted] = useState(false);

  const scrollToElementId = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (initialScrollSection) {
      setActiveSection(initialScrollSection);
      const timer = window.setTimeout(() => {
        scrollToElementId(`section-${initialScrollSection}`);
        onInitialScrollHandled?.();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [initialScrollSection, onInitialScrollHandled]);

  const missingItems = useMemo(() => {
    const missing: { code: string; label: string; elementId: string }[] = [];

    if (!profile.fullName.trim()) {
      missing.push({
        code: 'Q0',
        label: 'Nom et prénom du responsable',
        elementId: 'section-q0',
      });
    }

    for (const q of SCORED_QUESTIONS) {
      if (!answers[q.code]) {
        missing.push({
          code: q.code,
          label: q.title,
          elementId: `question-${q.code}`,
        });
      }
    }

    return missing;
  }, [profile.fullName, answers]);

  const totalAnswered = SCORED_QUESTIONS.filter((q) => Boolean(answers[q.code])).length;
  const isProfileComplete = Boolean(profile.fullName.trim());

  const getSectionCompletion = (key: SectionKey): { done: number; total: number } => {
    if (key === 'q0') {
      return { done: isProfileComplete ? 1 : 0, total: 1 };
    }
    if (key === 'open') {
      const filled = OPEN_QUESTIONS.filter(
        (oq) => (openResponses[oq.code] || '').trim().length > 0
      ).length;
      return { done: filled, total: OPEN_QUESTIONS.length };
    }
    const questions = SCORED_QUESTIONS.filter((q) => q.axisId === key);
    const done = questions.filter((q) => Boolean(answers[q.code])).length;
    return { done, total: questions.length };
  };

  const handleJumpToSection = (key: SectionKey) => {
    setActiveSection(key);
    scrollToElementId(`section-${key}`);
  };

  const handleAddLeaderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeaderName.trim()) return;
    onAddSavedLeader({ name: newLeaderName.trim() });
    setNewLeaderName('');
  };

  const handleFinalSubmit = () => {
    setValidationAttempted(true);
    if (missingItems.length > 0) {
      scrollToElementId(missingItems[0].elementId);
      return;
    }
    onSubmitEvaluation();
  };

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-8 lg:px-10 lg:py-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Sticky Section Rail */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-lg border border-[#E6E0D4] bg-white p-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#9A5B13]">
                Progression globale
              </span>
              <span className="font-mono text-sm font-semibold text-[#1E3A8A] tabular-nums">
                {totalAnswered} / {SCORED_QUESTIONS.length}
              </span>
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F3EFE7]">
              <div
                className="h-full bg-[#1E3A8A] transition-transform duration-200 origin-left"
                style={{
                  transform: `scaleX(${totalAnswered / SCORED_QUESTIONS.length})`,
                }}
              />
            </div>

            <nav aria-label="Accès rapide aux sections" className="mt-5 space-y-1">
              {SECTIONS.map((sec) => {
                const { done, total } = getSectionCompletion(sec.key);
                const isActive = activeSection === sec.key;
                const isComplete = sec.key !== 'open' && done === total;

                return (
                  <button
                    key={sec.key}
                    type="button"
                    onClick={() => handleJumpToSection(sec.key)}
                    className={`flex w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] ${
                      isActive
                        ? 'bg-[#1E3A8A] text-white'
                        : 'text-[#1C1917] hover:bg-[#F3EFE7]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{sec.label}</div>
                      <div
                        className={`text-xs ${
                          isActive ? 'text-blue-100' : 'text-[#57534E]'
                        }`}
                      >
                        {sec.sublabel}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 font-mono text-xs tabular-nums">
                      {isComplete ? (
                        <Check
                          className={`h-4 w-4 ${isActive ? 'text-white' : 'text-[#14532D]'}`}
                          aria-label="Complet"
                        />
                      ) : (
                        <span className={isActive ? 'text-blue-100' : 'text-[#57534E]'}>
                          {done}/{total}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </nav>

            <div className="my-5 h-px bg-[#E6E0D4]" />

            <label className="flex items-center justify-between gap-3 text-xs text-[#57534E] cursor-pointer select-none">
              <span>Afficher les points du barème</span>
              <input
                type="checkbox"
                checked={showRubricPoints}
                onChange={(e) => setShowRubricPoints(e.target.checked)}
                className="h-4 w-4 accent-[#1E3A8A] rounded cursor-pointer"
              />
            </label>
          </div>
        </aside>

        {/* Right Main Form Canvas — All Questions Immediately Open */}
        <div className="lg:col-span-8 space-y-10">
          {/* Validation Alert Banner if incomplete on submit */}
          {validationAttempted && missingItems.length > 0 && (
            <div
              role="alert"
              className="rounded-lg border border-[#9A3412]/40 bg-[#FEF2F2] p-5 text-sm text-[#7F1D1D]"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#9A3412]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#7F1D1D]">
                    Il reste {missingItems.length} élément{missingItems.length > 1 ? 's' : ''} obligatoire{missingItems.length > 1 ? 's' : ''} à compléter avant de calculer votre note sur 100 :
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {missingItems.map((item, idx) => (
                      <button
                        key={`${item.code}-${idx}`}
                        type="button"
                        onClick={() => scrollToElementId(item.elementId)}
                        className="rounded-md border border-[#9A3412]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#7F1D1D] transition-colors hover:bg-[#9A3412] hover:text-white cursor-pointer"
                      >
                        {item.code} · {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 0: Q0 IDENTIFICATION */}
          <section
            id="section-q0"
            className={`scroll-mt-24 rounded-lg border bg-white p-6 sm:p-8 ${
              validationAttempted && !profile.fullName.trim()
                ? 'border-[#9A3412]'
                : 'border-[#E6E0D4]'
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#57534E]">
              <span className="font-medium uppercase tracking-wider text-[#9A5B13]">
                Q0 · Identification
              </span>
              <span>Obligatoire</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-medium text-[#1C1917]">
              Nom du responsable
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
              Renseignez votre nom complet afin qu'il figure sur votre bilan et votre export PDF.
            </p>

            {savedLeaders.length > 0 && (
              <div className="mt-5 rounded-md border border-[#E6E0D4] bg-[#FBF9F5] p-4">
                <label
                  htmlFor="q0-preset-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#57534E]"
                >
                  Liste déroulante des responsables enregistrés
                </label>
                <select
                  id="q0-preset-select"
                  value={
                    savedLeaders.some((l) => l.name === profile.fullName)
                      ? profile.fullName
                      : ''
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      onUpdateProfile({ ...profile, fullName: e.target.value });
                    }
                  }}
                  className="mt-2 w-full rounded-md border border-[#D6CEBE] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                >
                  <option value="">-- Sélectionner un responsable dans la liste --</option>
                  {savedLeaders.map((leader) => (
                    <option key={leader.name} value={leader.name}>
                      {leader.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="q0-fullname"
                  className="block text-sm font-semibold text-[#1C1917]"
                >
                  Nom et prénom <span className="text-[#9A3412]">*</span>
                </label>
                <input
                  id="q0-fullname"
                  type="text"
                  value={profile.fullName}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, fullName: e.target.value })
                  }
                  placeholder="Ex. : Jean-Marc Kouassi"
                  className="mt-2 w-full rounded-md border border-[#D6CEBE] bg-white px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="q0-year"
                  className="block text-sm font-semibold text-[#1C1917]"
                >
                  Année du bilan
                </label>
                <input
                  id="q0-year"
                  type="text"
                  value={profile.year}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, year: e.target.value })
                  }
                  placeholder="2026"
                  className="mt-2 w-full rounded-md border border-[#D6CEBE] bg-white px-4 py-2.5 font-mono text-sm text-[#1C1917] tabular-nums focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
            </div>

            {/* Optional Saved Leaders Roster */}
            <div className="mt-6 border-t border-[#E6E0D4] pt-4">
              <button
                type="button"
                onClick={() => setShowLeaderManager((prev) => !prev)}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#57534E] hover:text-[#1E3A8A] cursor-pointer"
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {showLeaderManager
                    ? 'Masquer la liste des responsables'
                    : 'Gérer une liste de responsables (optionnel)'}
                </span>
              </button>

              {showLeaderManager && (
                <div className="mt-4 rounded-md border border-[#E6E0D4] bg-[#FBF9F5] p-4">
                  <form
                    onSubmit={handleAddLeaderSubmit}
                    className="flex flex-col gap-2.5 sm:flex-row"
                  >
                    <input
                      type="text"
                      value={newLeaderName}
                      onChange={(e) => setNewLeaderName(e.target.value)}
                      placeholder="Ajouter un nom de responsable..."
                      className="flex-1 rounded-md border border-[#D6CEBE] bg-white px-3 py-2 text-xs text-[#1C1917]"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#1C1917] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#44403C] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ajouter</span>
                    </button>
                  </form>

                  {savedLeaders.length > 0 && (
                    <ul className="mt-3 divide-y divide-[#E6E0D4] border-t border-[#E6E0D4]">
                      {savedLeaders.map((leader) => (
                        <li
                          key={leader.name}
                          className="flex items-center justify-between gap-3 py-2 text-xs"
                        >
                          <span className="font-medium text-[#1C1917]">
                            {leader.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveSavedLeader(leader.name)}
                            aria-label={`Retirer ${leader.name}`}
                            className="text-[#57534E] hover:text-[#9A3412] cursor-pointer p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* SECTIONS 1-4: ALL 18 SCORED QUESTIONS OPEN & VISIBLE */}
          {AXES.map((axis) => {
            const axisQuestions = SCORED_QUESTIONS.filter(
              (q) => q.axisId === axis.id
            );

            return (
              <section
                key={axis.id}
                id={`section-${axis.id}`}
                className="scroll-mt-24 space-y-5"
              >
                <div className="rounded-lg border border-[#E6E0D4] bg-white p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#57534E]">
                    <span className="font-medium uppercase tracking-wider text-[#9A5B13]">
                      Axe {axis.number} · {axisQuestions.length} questions
                    </span>
                    <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                      Barème : {axis.maxPoints} points max
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-medium text-[#1C1917]">
                    {axis.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#57534E]">
                    {axis.description}
                  </p>
                </div>

                {axisQuestions.map((question) => {
                  const selectedId = answers[question.code];
                  const isMissing = validationAttempted && !selectedId;

                  return (
                    <fieldset
                      key={question.code}
                      id={`question-${question.code}`}
                      className={`scroll-mt-24 rounded-lg border bg-white p-6 transition-colors ${
                        isMissing ? 'border-[#9A3412]' : 'border-[#E6E0D4]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="text-xs text-[#57534E]">
                          <span className="font-mono font-semibold text-[#1E3A8A]">
                            {question.code}
                          </span>
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          <span>Choix unique (obligatoire)</span>
                        </div>
                        {showRubricPoints && (
                          <span className="font-mono text-xs font-medium text-[#57534E] tabular-nums">
                            Max {formatScore(question.maxPoints)} pts
                          </span>
                        )}
                      </div>

                      <legend className="mt-2 text-base font-semibold text-[#1C1917]">
                        {question.title}
                      </legend>
                      <p className="mt-1 text-sm leading-relaxed text-[#44403C]">
                        {question.prompt}
                      </p>

                      <div className="mt-4 space-y-2.5">
                        {question.options.map((option) => {
                          const isSelected = selectedId === option.id;
                          return (
                            <label
                              key={option.id}
                              className={`flex min-h-[44px] items-center justify-between gap-3 rounded-md border px-4 py-3 text-sm transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-[#1E3A8A] bg-[#1E3A8A]/[0.05] text-[#1C1917]'
                                  : 'border-[#E6E0D4] bg-[#FBF9F5]/60 text-[#44403C] hover:border-[#C7BFA9] hover:bg-white'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <input
                                  type="radio"
                                  name={question.code}
                                  value={option.id}
                                  checked={isSelected}
                                  onChange={() => {
                                    setActiveSection(axis.id);
                                    onSelectAnswer(question.code, option.id);
                                  }}
                                  className="h-4 w-4 shrink-0 accent-[#1E3A8A] cursor-pointer"
                                />
                                <span
                                  className={
                                    isSelected ? 'font-medium text-[#1C1917]' : ''
                                  }
                                >
                                  {option.label}
                                </span>
                              </div>

                              {showRubricPoints && (
                                <span className="font-mono text-xs text-[#57534E] tabular-nums shrink-0">
                                  {formatScore(option.points)} pt
                                  {option.points > 1 ? 's' : ''}
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>

                      {question.inlineTextQuestion && (
                        <div className="mt-5 border-t border-[#E6E0D4] pt-4">
                          <label
                            htmlFor={`inline-${question.inlineTextQuestion.code}`}
                            className="block text-xs font-semibold text-[#1C1917]"
                          >
                            {question.inlineTextQuestion.label}
                          </label>
                          <textarea
                            id={`inline-${question.inlineTextQuestion.code}`}
                            rows={2}
                            value={openResponses[question.inlineTextQuestion.code] || ''}
                            onFocus={() => setActiveSection(axis.id)}
                            onChange={(e) =>
                              onUpdateOpenResponse(
                                question.inlineTextQuestion!.code,
                                e.target.value
                              )
                            }
                            placeholder={question.inlineTextQuestion.placeholder}
                            className="mt-2 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5]/60 px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                          />
                        </div>
                      )}
                    </fieldset>
                  );
                })}
              </section>
            );
          })}

          {/* SECTION 5: OPEN QUESTIONS (O1, O2) */}
          <section id="section-open" className="scroll-mt-24 space-y-5">
            <div className="rounded-lg border border-[#E6E0D4] bg-white p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#57534E]">
                <span className="font-medium uppercase tracking-wider text-[#9A5B13]">
                  Questions ouvertes finales · Non notées
                </span>
                <span>Paragraphes facultatifs</span>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-medium text-[#1C1917]">
                Victoire, reconnaissance et accompagnement
              </h2>
              <p className="mt-1.5 text-sm text-[#57534E]">
                Ces espaces libres permettent de célébrer ce que Dieu a accompli et de préciser vos besoins pour l'année prochaine.
              </p>
            </div>

            {OPEN_QUESTIONS.map((oq, idx) => (
              <div
                key={oq.code}
                className="rounded-lg border border-[#E6E0D4] bg-white p-6"
              >
                <div className="flex items-baseline justify-between gap-2 text-xs text-[#57534E]">
                  <span className="font-mono font-semibold text-[#1E3A8A]">
                    Question ouverte {idx + 1}
                  </span>
                  <span>Facultatif</span>
                </div>
                <label
                  htmlFor={`open-${oq.code}`}
                  className="mt-2 block text-base font-semibold text-[#1C1917]"
                >
                  {oq.title}
                </label>
                <p className="mt-1 text-sm text-[#44403C]">{oq.prompt}</p>
                <textarea
                  id={`open-${oq.code}`}
                  rows={3}
                  value={openResponses[oq.code] || ''}
                  onFocus={() => setActiveSection('open')}
                  onChange={(e) => onUpdateOpenResponse(oq.code, e.target.value)}
                  placeholder={oq.placeholder}
                  className="mt-3 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5]/60 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                />
              </div>
            ))}
          </section>

          {/* Bottom Final Submission Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E6E0D4] bg-white px-6 py-5">
            <div className="text-sm text-[#57534E]">
              <span className="font-mono font-semibold text-[#1C1917] tabular-nums">
                {totalAnswered} / {SCORED_QUESTIONS.length}
              </span>{' '}
              questions notées complétées
            </div>

            <button
              type="button"
              onClick={handleFinalSubmit}
              className="inline-flex items-center gap-2 rounded-md bg-[#1E3A8A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#172D6B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>Calculer ma note (/100) et exporter le PDF</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
