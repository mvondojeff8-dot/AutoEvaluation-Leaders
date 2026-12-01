import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudUpload,
  Download,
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

export type CloudSaveStatus = 'idle' | 'saving' | 'saved' | 'needs-auth' | 'error';

interface ResultsViewProps {
  evaluation: CompletedEvaluation;
  autoExportPending: boolean;
  cloudSaveStatus: CloudSaveStatus;
  cloudErrorMessage?: string | null;
  onAutoExportHandled: () => void;
  onSaveToCloud: (evaluation: CompletedEvaluation) => Promise<void>;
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

  useEffect(() => {
    if (autoExportPending) {
      const result = generateEvaluationPdf(evaluation, { autoSave: true });
      setExportedFilename(result.filename);
      setExportFailed(!result.success);
      onAutoExportHandled();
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

  // SVG Radial gauge math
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
    <main className="mx-auto max-w-[1200px] px-6 py-10 lg:px-10 lg:py-12">
      {/* Automatic PDF Export Notice */}
      <div className="no-print mb-4 flex flex-col justify-between gap-4 rounded-lg border border-[#E6E0D4] bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-[#1C1917]">
              {exportFailed
                ? 'Le téléchargement automatique a été bloqué par le navigateur.'
                : 'Relevé PDF généré et exporté automatiquement'}
            </p>
            <p className="mt-0.5 text-xs text-[#57534E]">
              {exportedFilename
                ? `Fichier : ${exportedFilename}`
                : 'Utilisez le bouton ci-contre pour enregistrer votre relevé individuel au format PDF.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleManualDownload}
            className="inline-flex items-center gap-2 rounded-md bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172D6B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Télécharger le PDF</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-md border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE7] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Imprimer</span>
          </button>
        </div>
      </div>

      {/* Firestore Cloud Sync Strip */}
      <div className="no-print mb-8 flex flex-col justify-between gap-3 rounded-lg border border-[#E6E0D4] bg-[#FBF9F5] px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5 text-xs text-[#44403C]">
          <Cloud className="h-4 w-4 shrink-0 text-[#1E3A8A]" aria-hidden="true" />
          {cloudSaveStatus === 'saved' && (
            <span>
              Bilan enregistré dans la base de données Firestore.
            </span>
          )}
          {cloudSaveStatus === 'saving' && (
            <span>Enregistrement en cours dans la base de données...</span>
          )}
          {cloudSaveStatus === 'needs-auth' && (
            <span>
              Connectez-vous avec Google pour enregistrer ce bilan dans la base de données en ligne.
            </span>
          )}
          {cloudSaveStatus === 'error' && (
            <span className="text-[#9A3412]">
              {cloudErrorMessage || "Impossible d'enregistrer dans la base de données pour le moment."}
            </span>
          )}
          {cloudSaveStatus === 'idle' && (
            <span>Sauvegarde locale active sur cet appareil.</span>
          )}
        </div>

        {(cloudSaveStatus === 'needs-auth' || cloudSaveStatus === 'error') && (
          <button
            type="button"
            onClick={() => void onSaveToCloud(evaluation)}
            className="inline-flex items-center gap-2 rounded-md border border-[#1E3A8A] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {cloudSaveStatus === 'needs-auth'
                ? 'Connexion Google & Sauvegarder'
                : 'Réessayer la sauvegarde'}
            </span>
          </button>
        )}
      </div>

      {/* Dominant Score Hero */}
      <section className="rounded-lg border border-[#E6E0D4] bg-white p-6 sm:p-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E6E0D4] pb-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#9A5B13]">
              Bilan individuel · Année {evaluation.profile.year}
            </p>
            <h1 className="mt-1 font-serif text-2xl font-medium text-[#1C1917] sm:text-3xl">
              {evaluation.profile.fullName}
            </h1>
            <p className="mt-1 text-sm text-[#57534E]">
              Édité le {formattedDate}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
          {/* Score Radial Gauge */}
          <div className="md:col-span-4 flex flex-col items-center justify-center rounded-lg bg-[#FBF9F5] border border-[#E6E0D4] py-7 px-4">
            <div className="relative h-36 w-36">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#E6E0D4"
                  strokeWidth="10"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#1E3A8A"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-4xl font-semibold text-[#1C1917] tabular-nums">
                  {formatScore(evaluation.totalScore)}
                </span>
                <span className="font-mono text-xs text-[#57534E] tabular-nums">
                  sur {evaluation.maxTotalScore}
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs font-medium uppercase tracking-wider text-[#57534E]">
              Note globale
            </p>
          </div>

          {/* Pastoral Tier & Guidance */}
          <div className="md:col-span-8 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
              Appréciation du bilan
            </div>
            <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
              {evaluation.tier.label}
            </h2>
            <p className="text-sm leading-relaxed text-[#44403C]">
              {evaluation.tier.summary}
            </p>
            <div className="rounded-md bg-[#F3EFE7] p-4 text-sm leading-relaxed text-[#1C1917]">
              <span className="font-semibold">Orientation d'accompagnement : </span>
              {evaluation.tier.pastoralGuidance}
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div className="rounded-md border border-[#E6E0D4] p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-[#14532D]">
                  Point d'ancrage principal
                </p>
                <p className="mt-1 text-sm font-semibold text-[#1C1917]">
                  Axe {strongestAxis.axis.number} · {strongestAxis.axis.shortTitle}
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#57534E] tabular-nums">
                  {formatScore(strongestAxis.score)} / {strongestAxis.maxPoints} pts ({strongestAxis.percentage} %)
                </p>
              </div>
              <div className="rounded-md border border-[#E6E0D4] p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-[#9A5B13]">
                  Priorité de croissance & prière
                </p>
                <p className="mt-1 text-sm font-semibold text-[#1C1917]">
                  Axe {growthAxis.axis.number} · {growthAxis.axis.shortTitle}
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#57534E] tabular-nums">
                  {formatScore(growthAxis.score)} / {growthAxis.maxPoints} pts ({growthAxis.percentage} %)
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Axis Breakdown Strip */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {evaluation.axisScores.map((item) => (
          <div
            key={item.axis.id}
            className="rounded-lg border border-[#E6E0D4] bg-white p-5"
          >
            <div className="flex items-baseline justify-between gap-2 text-xs text-[#57534E]">
              <span className="font-medium uppercase tracking-wider text-[#9A5B13]">
                Axe {item.axis.number}
              </span>
              <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                {item.percentage} %
              </span>
            </div>
            <h3 className="mt-2 font-serif text-base font-medium text-[#1C1917]">
              {item.axis.shortTitle}
            </h3>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#1C1917] tabular-nums">
              {formatScore(item.score)}
              <span className="text-sm font-normal text-[#57534E]">
                {' '}
                / {item.maxPoints}
              </span>
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#F3EFE7]">
              <div
                className="h-full bg-[#1E3A8A]"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </section>

      {/* Detailed Breakdown by Question */}
      <section className="mt-10 space-y-6">
        <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
          Détail des réponses ({SCORED_QUESTIONS.length} items notés)
        </h2>

        {AXES.map((axis) => {
          const questions = SCORED_QUESTIONS.filter((q) => q.axisId === axis.id);
          const axisSummary = evaluation.axisScores.find((a) => a.axis.id === axis.id);

          return (
            <div
              key={axis.id}
              className="overflow-hidden rounded-lg border border-[#E6E0D4] bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E0D4] bg-[#FBF9F5] px-6 py-4">
                <h3 className="font-serif text-lg font-medium text-[#1C1917]">
                  Axe {axis.number} — {axis.title}
                </h3>
                {axisSummary && (
                  <span className="font-mono text-sm font-semibold text-[#1E3A8A] tabular-nums">
                    {formatScore(axisSummary.score)} / {axisSummary.maxPoints} pts
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#E6E0D4]">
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
                        <div className="text-sm font-semibold text-[#1C1917]">
                          <span className="font-mono text-xs font-semibold text-[#1E3A8A] mr-2">
                            {q.code}
                          </span>
                          {q.title}
                        </div>
                        <p className="mt-0.5 text-sm text-[#57534E]">
                          {opt ? opt.label : 'Non renseigné'}
                        </p>
                        {inlineVal && (
                          <p className="mt-1.5 text-xs text-[#44403C] bg-[#FBF9F5] border border-[#E6E0D4] rounded px-3 py-1.5">
                            <span className="font-semibold">Précision : </span>
                            {inlineVal}
                          </p>
                        )}
                      </div>
                      <div className="font-mono text-sm font-medium text-[#1C1917] tabular-nums shrink-0">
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
        <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
          Questions ouvertes finales
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {OPEN_QUESTIONS.map((oq) => {
            const text = (evaluation.openResponses[oq.code] || '').trim();
            return (
              <div
                key={oq.code}
                className="rounded-lg border border-[#E6E0D4] bg-white p-6"
              >
                <div className="text-xs font-mono font-semibold text-[#1E3A8A]">
                  {oq.code} · {oq.title}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#44403C]">
                  {text || (
                    <span className="italic text-[#A8A29E]">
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
      <div className="no-print mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E0D4] pt-8">
        <p className="text-sm text-[#57534E]">
          Ce bilan est conservé localement et peut être synchronisé en ligne.
        </p>
        <button
          type="button"
          onClick={onStartNewEvaluation}
          className="inline-flex items-center gap-2 rounded-md bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#44403C] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Nouvelle auto-évaluation (utilisateur suivant)</span>
        </button>
      </div>
    </main>
  );
};
