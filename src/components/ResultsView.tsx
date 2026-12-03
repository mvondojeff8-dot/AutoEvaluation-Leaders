import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Download,
  Loader2,
  Printer,
  RefreshCw,
} from 'lucide-react';
import {
  AXES,
  OPEN_QUESTIONS,
  SCORED_QUESTIONS,
  formatScore,
} from '../data/evaluationData';
import { CompletedEvaluation } from '../types/evaluation';
import { generateEvaluationPdf } from '../utils/pdfExport';
import { IccLogo } from './IccLogo';

export type CloudSaveStatus = 'idle' | 'saving' | 'saved' | 'needs-auth' | 'error';

interface ResultsViewProps {
  evaluation: CompletedEvaluation;
  autoExportPending: boolean;
  cloudSaveStatus: CloudSaveStatus;
  cloudErrorMessage?: string | null;
  onAutoExportHandled: () => void;
  onSaveToCloud: (evaluation: CompletedEvaluation) => Promise<unknown>;
  onStartNewEvaluation: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  evaluation,
  autoExportPending,
  cloudSaveStatus,
  cloudErrorMessage,
  onAutoExportHandled,
  onSaveToCloud,
  onStartNewEvaluation,
}) => {
  const [exportedFilename, setExportedFilename] = useState<string | null>(null);
  const [exportFailed, setExportFailed] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const raf = window.requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      heroRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [evaluation.id]);

  useEffect(() => {
    if (autoExportPending) {
      const timer = window.setTimeout(() => {
        const result = generateEvaluationPdf(evaluation, { autoSave: true });
        setExportedFilename(result.filename);
        setExportFailed(!result.success);
        onAutoExportHandled();
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [autoExportPending, evaluation, onAutoExportHandled]);

  const handleManualDownload = () => {
    const result = generateEvaluationPdf(evaluation, { autoSave: true });
    setExportedFilename(result.filename);
    setExportFailed(!result.success);
  };

  const formattedDate = new Date(evaluation.submittedAt).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.max(0, Math.min(100, evaluation.totalScore));
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  const sortedByPct = [...evaluation.axisScores].sort(
    (a, b) => b.percentage - a.percentage
  );
  const strongestAxis = sortedByPct[0];
  const growthAxis = sortedByPct[sortedByPct.length - 1];

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 sm:py-10 lg:px-10 lg:py-12">
      {/* Dominant Score Hero — First above the fold on mobile & desktop */}
      <section
        ref={heroRef}
        className="scroll-mt-28 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,41,74,0.06)]"
      >
        {/* Prominent Cloud Sync Banner right at the top so mobile users see save state immediately */}
        <div
          role="status"
          aria-live="polite"
          className={`no-print flex flex-col justify-between gap-2.5 border-b px-5 py-3 text-xs sm:flex-row sm:items-center sm:px-10 ${
            cloudSaveStatus === 'saved'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : cloudSaveStatus === 'saving'
              ? 'border-amber-200 bg-amber-50 text-amber-950'
              : cloudSaveStatus === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-slate-200 bg-slate-100/80 text-slate-700'
          }`}
        >
          <div className="flex items-start gap-2.5 sm:items-center">
            {cloudSaveStatus === 'saved' && (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 sm:mt-0" aria-hidden="true" />
            )}
            {cloudSaveStatus === 'saving' && (
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-amber-700 sm:mt-0" aria-hidden="true" />
            )}
            {cloudSaveStatus === 'error' && (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700 sm:mt-0" aria-hidden="true" />
            )}
            {(cloudSaveStatus === 'idle' || cloudSaveStatus === 'needs-auth') && (
              <Cloud className="mt-0.5 h-4 w-4 shrink-0 text-[#0F294A] sm:mt-0" aria-hidden="true" />
            )}

            <span className="font-medium leading-snug">
              {cloudSaveStatus === 'saved' &&
                'Évaluation enregistrée dans la base de données. Vous pouvez consulter votre bilan.'}
              {cloudSaveStatus === 'saving' &&
                'Enregistrement dans la base de données en cours… Veuillez patienter un instant avant de quitter la page.'}
              {cloudSaveStatus === 'error' &&
                (cloudErrorMessage ||
                  "Connexion interrompue : une nouvelle tentative automatique aura lieu dès que le réseau sera disponible.")}
              {cloudSaveStatus === 'needs-auth' &&
                'Bilan prêt à être synchronisé dans la base de données en ligne.'}
              {cloudSaveStatus === 'idle' &&
                'Sauvegarde locale active sur cet appareil.'}
            </span>
          </div>

          {(cloudSaveStatus === 'error' ||
            cloudSaveStatus === 'idle' ||
            cloudSaveStatus === 'needs-auth') && (
            <button
              type="button"
              onClick={() => void onSaveToCloud(evaluation)}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 font-display text-xs font-semibold transition-colors sm:w-auto sm:whitespace-nowrap shrink-0 cursor-pointer ${
                cloudSaveStatus === 'error'
                  ? 'border-red-300 bg-white text-red-800 hover:bg-red-700 hover:text-white'
                  : 'border-[#0F294A] bg-white text-[#0F294A] hover:bg-[#0F294A] hover:text-white'
              }`}
            >
              <CloudUpload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {cloudSaveStatus === 'error'
                  ? 'Réessayer maintenant'
                  : 'Enregistrer dans la base de données'}
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-10 sm:py-5">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-widest text-[#9A6B16]">
              Bilan individuel · Année {evaluation.profile.year}
            </p>
            <h1 className="mt-1 font-display text-xl font-bold text-[#0F294A] sm:text-3xl">
              {evaluation.profile.fullName}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">Édité le {formattedDate}</p>
          </div>
          <IccLogo className="hidden sm:inline-flex" />
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 sm:gap-8 sm:p-10 md:grid-cols-12 md:items-center">
          {/* Score Radial Gauge on ICC Midnight Navy */}
          <div className="md:col-span-4 flex flex-col items-center justify-center rounded-xl bg-[#0F294A] py-6 px-4 text-white sm:py-8">
            <div className="relative h-32 w-32 sm:h-36 sm:w-36">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="10"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#E5B85C"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-extrabold text-white tabular-nums sm:text-4xl">
                  {formatScore(evaluation.totalScore)}
                </span>
                <span className="font-display text-xs font-semibold text-slate-300 tabular-nums">
                  sur {evaluation.maxTotalScore}
                </span>
              </div>
            </div>
            <p className="mt-2.5 font-display text-xs font-bold uppercase tracking-widest text-[#E5B85C] sm:mt-3">
              Note globale
            </p>
          </div>

          {/* Pastoral Tier & Guidance */}
          <div className="md:col-span-8 space-y-4">
            <div className="font-display text-xs font-bold uppercase tracking-wider text-[#9A6B16]">
              Appréciation du bilan
            </div>
            <h2 className="font-display text-xl font-bold text-[#0F294A] sm:text-2xl">
              {evaluation.tier.label}
            </h2>
            <p className="text-sm leading-relaxed text-slate-700">
              {evaluation.tier.summary}
            </p>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
              <span className="font-display font-bold text-[#0F294A]">
                Orientation d'accompagnement :{' '}
              </span>
              {evaluation.tier.pastoralGuidance}
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="font-display text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Point d'ancrage principal
                </p>
                <p className="mt-1 font-display text-sm font-bold text-slate-900">
                  Axe {strongestAxis.axis.number} · {strongestAxis.axis.shortTitle}
                </p>
                <p className="mt-0.5 font-display text-xs font-semibold text-slate-500 tabular-nums">
                  {formatScore(strongestAxis.score)} / {strongestAxis.maxPoints} pts ({strongestAxis.percentage} %)
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="font-display text-xs font-bold uppercase tracking-wider text-[#9A6B16]">
                  Priorité de croissance &amp; prière
                </p>
                <p className="mt-1 font-display text-sm font-bold text-slate-900">
                  Axe {growthAxis.axis.number} · {growthAxis.axis.shortTitle}
                </p>
                <p className="mt-0.5 font-display text-xs font-semibold text-slate-500 tabular-nums">
                  {formatScore(growthAxis.score)} / {growthAxis.maxPoints} pts ({growthAxis.percentage} %)
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Automatic PDF Export Notice & Actions */}
      <div className="no-print mt-5 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,41,74,0.04)] sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-slate-900">
              {exportFailed
                ? 'Le téléchargement automatique a été bloqué par le navigateur.'
                : 'Relevé PDF généré et exporté automatiquement'}
            </p>
            <p className="mt-0.5 break-all text-xs text-slate-600">
              {exportedFilename
                ? `Fichier : ${exportedFilename}`
                : 'Utilisez le bouton ci-contre pour enregistrer votre relevé individuel au format PDF.'}
            </p>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center justify-center gap-2.5 sm:w-auto sm:justify-end sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleManualDownload}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2.5 font-display text-xs font-semibold text-white transition-colors hover:bg-[#163A66] whitespace-nowrap sm:flex-initial sm:py-2 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 shrink-0 text-[#E5B85C]" aria-hidden="true" />
            <span>Télécharger le PDF</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-display text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap sm:flex-initial sm:py-2 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Imprimer</span>
          </button>
        </div>
      </div>

      {/* 4-Axis Breakdown Strip */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {evaluation.axisScores.map((item) => (
          <div
            key={item.axis.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,41,74,0.04)]"
          >
            <div className="flex items-baseline justify-between gap-2 font-display text-xs">
              <span className="font-bold uppercase tracking-wider text-[#9A6B16]">
                Axe {item.axis.number}
              </span>
              <span className="font-bold text-[#0F294A] tabular-nums">
                {item.percentage} %
              </span>
            </div>
            <h3 className="mt-2 font-display text-sm font-bold text-slate-900">
              {item.axis.shortTitle}
            </h3>
            <p className="mt-2 font-display text-2xl font-extrabold text-[#0F294A] tabular-nums">
              {formatScore(item.score)}
              <span className="text-sm font-semibold text-slate-400">
                {' '}
                / {item.maxPoints}
              </span>
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-[#0F294A]"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </section>

      {/* Detailed Breakdown by Question */}
      <section className="mt-10 space-y-6">
        <h2 className="font-display text-xl font-bold text-[#0F294A] sm:text-2xl">
          Détail des réponses ({SCORED_QUESTIONS.length} items notés)
        </h2>

        {AXES.map((axis) => {
          const questions = SCORED_QUESTIONS.filter((q) => q.axisId === axis.id);
          const axisSummary = evaluation.axisScores.find((a) => a.axis.id === axis.id);

          return (
            <div
              key={axis.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,41,74,0.04)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-4">
                <h3 className="font-display text-base font-bold text-[#0F294A]">
                  Axe {axis.number} — {axis.title}
                </h3>
                {axisSummary && (
                  <span className="font-display text-sm font-bold text-[#0F294A] tabular-nums">
                    {formatScore(axisSummary.score)} / {axisSummary.maxPoints} pts
                  </span>
                )}
              </div>

              <div className="divide-y divide-slate-200">
                {questions.map((q) => {
                  const opt = q.options.find((o) => o.id === evaluation.answers[q.code]);
                  const inlineVal = q.inlineTextQuestion
                    ? (evaluation.openResponses[q.inlineTextQuestion.code] || '').trim()
                    : '';

                  return (
                    <div
                      key={q.code}
                      className="flex flex-col justify-between gap-2 px-6 py-4 sm:flex-row sm:items-center sm:gap-6"
                    >
                      <div className="min-w-0">
                        <div className="font-display text-sm font-bold text-slate-900">
                          <span className="mr-2 text-xs font-bold text-[#9A6B16]">
                            {q.code}
                          </span>
                          {q.title}
                        </div>
                        <p className="mt-0.5 text-sm text-slate-600">
                          {opt ? opt.label : 'Non renseigné'}
                        </p>
                        {inlineVal && (
                          <p className="mt-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700">
                            <span className="font-display font-semibold text-[#0F294A]">
                              Précision :{' '}
                            </span>
                            {inlineVal}
                          </p>
                        )}
                      </div>
                      <div className="font-display text-sm font-bold text-[#0F294A] tabular-nums shrink-0">
                        {opt ? formatScore(opt.points) : '0'} / {formatScore(q.maxPoints)} pts
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Open Responses */}
      <section className="mt-10 space-y-4">
        <h2 className="font-display text-xl font-bold text-[#0F294A] sm:text-2xl">
          Questions ouvertes finales
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {OPEN_QUESTIONS.map((oq) => {
            const text = (evaluation.openResponses[oq.code] || '').trim();
            return (
              <div
                key={oq.code}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(15,41,74,0.04)]"
              >
                <div className="font-display text-xs font-bold uppercase tracking-wider text-[#9A6B16]">
                  {oq.code} · {oq.title}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {text || (
                    <span className="italic text-slate-400">
                      Aucune précision renseignée.
                    </span>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Action Bar */}
      <div className="no-print mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 text-center sm:flex-row sm:text-left">
        <p className="text-sm text-slate-600">
          Ce bilan est conservé localement et peut être synchronisé en ligne.
        </p>
        <button
          type="button"
          onClick={onStartNewEvaluation}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F294A] px-5 py-3 text-center font-display text-sm font-semibold text-white transition-colors hover:bg-[#163A66] sm:w-auto sm:whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4 shrink-0 text-[#E5B85C]" aria-hidden="true" />
          <span>Nouvelle auto-évaluation (utilisateur suivant)</span>
        </button>
      </div>
    </main>
  );
};
