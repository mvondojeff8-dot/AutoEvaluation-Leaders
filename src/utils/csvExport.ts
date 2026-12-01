import {
  OPEN_QUESTIONS,
  SCORED_QUESTIONS,
  formatScore,
} from '../data/evaluationData';
import { CompletedEvaluation } from '../types/evaluation';

function escapeCsvCell(value: string): string {
  const clean = value.replace(/"/g, '""');
  return `"${clean}"`;
}

export function exportEvaluationsToCsv(evaluations: CompletedEvaluation[]): void {
  if (evaluations.length === 0) return;

  const headers = [
    'Date',
    'Année',
    'Q0_Responsable',
    'Note_Globale_100',
    'Axe1_Croissance_35',
    'Axe2_Discipolat_30',
    'Axe3_Finances_20',
    'Axe4_Leadership_15',
    ...SCORED_QUESTIONS.map((q) => `${q.code}_${q.title}`),
    '10_Titres_livres_lus',
    '10b_Formations_camps_suivis',
    ...OPEN_QUESTIONS.map((oq) => `${oq.code}_${oq.title}`),
  ];

  const rows = evaluations.map((ev) => {
    const dateStr = new Date(ev.submittedAt).toLocaleDateString('fr-FR');
    const axisMap = Object.fromEntries(
      ev.axisScores.map((a) => [a.axis.id, formatScore(a.score)])
    );

    const questionCells = SCORED_QUESTIONS.map((q) => {
      const opt = q.options.find((o) => o.id === ev.answers[q.code]);
      return opt ? `${opt.label} (${formatScore(opt.points)} pts)` : '';
    });

    const inlineCells = [
      (ev.openResponses['10_titres'] || '').trim(),
      (ev.openResponses['10b_formations'] || '').trim(),
    ];

    const openCells = OPEN_QUESTIONS.map((oq) => (ev.openResponses[oq.code] || '').trim());

    return [
      dateStr,
      ev.profile.year,
      ev.profile.fullName,
      formatScore(ev.totalScore),
      axisMap.axe1 || '0',
      axisMap.axe2 || '0',
      axisMap.axe3 || '0',
      axisMap.axe4 || '0',
      ...questionCells,
      ...inlineCells,
      ...openCells,
    ]
      .map(escapeCsvCell)
      .join(';');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(';'), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Compilation_AutoEvaluations_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
